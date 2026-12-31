/** Plays real lessons the way a learner on a phone does: by tapping. */
import { globSync, readFileSync } from 'node:fs';
import type { Locator, Page } from '@playwright/test';
import type { Expr, Lesson, LessonStep, MistakeFeedback } from '../../src/contracts/curriculum.ts';
import { gradeSlider } from '../../src/services/grading.ts';
import { evaluate } from '../../src/services/math.ts';
import { expect } from './test.ts';

const read = (path: string) => JSON.parse(readFileSync(`src/content/${path}`, 'utf8'));
const byId = new Map(
  globSync('lessons/**/*.json', { cwd: 'src/content' }).map(path => {
    const lesson: Lesson = read(path);
    return [lesson.id as string, lesson];
  }),
);
/** Every lesson, in the order of the map. */
export const lessons: readonly Lesson[] = read('manifest.json').nodes.flatMap((node: { content: { lessonId?: string } }) =>
  node.content.lessonId ? [byId.get(node.content.lessonId)!] : [],
);

/** What the app has to handle in a lesson: its units, kinds of steps, kinds of pictures and ways to type. */
const featuresOf = (lesson: Lesson): string[] => [
  lesson.unitId,
  ...lesson.steps.flatMap(step => [
    step.type,
    step.visual?.kind ?? 'no picture',
    ...(step.type === 'fill-number' ? [step.notation ?? 'plain', evaluate(step.answer) < 0 ? 'negative' : 'positive'] : []),
    ...(step.type === 'fill-number' && step.notation === undefined && !Number.isInteger(evaluate(step.answer)) ? ['fraction'] : []),
  ]),
];

/**
 * A few lessons that together contain everything above. Playing all of them would take too long, and
 * the content of the others is checked by the validator, the app tests and the 320 pixel test.
 */
export const sample: readonly Lesson[] = (() => {
  const missing = new Set(lessons.flatMap(featuresOf));
  const chosen: Lesson[] = [];
  while (missing.size > 0) {
    const gain = (lesson: Lesson) => new Set(featuresOf(lesson).filter(feature => missing.has(feature))).size;
    const best = lessons.reduce((most, lesson) => (gain(lesson) > gain(most) ? lesson : most));
    chosen.push(best);
    featuresOf(best).forEach(feature => missing.delete(feature));
  }
  return chosen;
})();

export const mainButton = (page: Page) => page.getByTestId('main-button');
export const openLesson = (page: Page, lesson: Lesson) => page.goto(`/lesson/${lesson.id.replace('lesson.', '')}`);

/** One thing a learner can enter, and what the app should then say. */
interface Entry {
  readonly enter: () => Promise<void>;
  readonly feedback?: MistakeFeedback;
}

const repeat = async (times: number, action: () => Promise<void>) => {
  for (let count = 0; count < times; count++) await action();
};

async function type(page: Page, value: Expr, notation?: 'decimal') {
  const keys = page.getByRole('group', { name: 'Number keys' });
  // After a wrong answer the field is away until the learner touches "Try again". The button ignores a tap that comes too soon.
  if (!(await keys.isVisible())) {
    await page.waitForTimeout(420);
    await mainButton(page).tap();
  }
  while ((await page.getByRole('textbox', { name: 'Your answer' }).inputValue()) !== '') await keys.getByLabel('Delete last digit').tap();
  if (value.op !== 'rat') throw new Error('An answer to type must be a plain number');
  const text = notation === 'decimal' ? String(value.num / value.den) : `${value.num}${value.den === 1 ? '' : `/${value.den}`}`;
  for (const key of text) {
    const name = { '-': 'minus', '/': 'divided by', '.': 'decimal point' }[key] ?? key;
    await keys.getByRole('button', { name, exact: true }).tap();
  }
}

/** The controls of the picture, in the order of the parameters. */
const nudge = (page: Page, direction: 'less' | 'more') => page.getByRole('button', { name: new RegExp(`: ${direction}$`) });

/** The right answer of a step and all wrong ones the content knows, as actions. */
function entries(page: Page, step: LessonStep): { right: Entry; wrong: Entry[] } | null {
  const main = page.locator('main');
  const option = (id: string): Locator => main.locator(`label:has(input[value="${id}"])`);
  switch (step.type) {
    case 'story':
      return null;
    case 'mcq':
      return {
        right: { enter: () => option(step.choices.find(({ correct }) => correct)!.id).tap() },
        wrong: step.choices.flatMap(choice =>
          choice.correct ? [] : [{ enter: () => option(choice.id).tap(), feedback: choice.feedback }],
        ),
      };
    case 'spot-error':
      return {
        right: { enter: () => option(step.lines.find(({ isError }) => isError)!.id).tap() },
        wrong: step.lines.flatMap(line => (line.isError ? [] : [{ enter: () => option(line.id).tap(), feedback: line.feedback }])),
      };
    case 'fill-number':
      return {
        right: { enter: () => type(page, step.answer, step.notation) },
        wrong: step.mistakes.map(({ value, feedback }) => ({ enter: () => type(page, value, step.notation), feedback })),
      };
    case 'tap-build': {
      const build = async (order: readonly string[]) => {
        const answer = page.getByRole('group', { name: 'Your answer' }).getByRole('button');
        while ((await answer.count()) > 0) await answer.last().tap();
        for (const id of order) await page.getByRole('group', { name: 'Parts' }).locator(`button[value="${id}"]`).tap();
      };
      return {
        right: { enter: () => build(step.answers[0]) },
        wrong: [
          ...step.mistakes.map(({ order, feedback }) => ({ enter: () => build(order), feedback })),
          { enter: () => build([step.answers[0][0]!]), feedback: step.fallbackFeedback },
        ],
      };
    }
    case 'match-pairs': {
      const pick = async (left: string, right: string) => {
        await page.getByRole('group', { name: 'First column' }).locator(`button[value="${left}"]`).tap();
        await page.getByRole('group', { name: 'Second column' }).locator(`button[value="${right}"]`).tap();
      };
      return {
        right: {
          enter: async () => {
            for (const { id } of step.pairs) await pick(id, id);
          },
        },
        wrong: step.mistakes.map(({ leftPairId, rightPairId, feedback }) => ({ enter: () => pick(leftPairId, rightPairId), feedback })),
      };
    }
    case 'slider-lab': {
      const { goal } = step;
      if (!goal) return null;
      const at = new Map(step.parameters.map(({ id, initial }) => [id, evaluate(initial)]));
      const feedbackAt = (values: Readonly<Record<string, number>>) => {
        const grade = gradeSlider(goal, values);
        return grade.correct ? undefined : grade.feedback;
      };
      const move = async (values: Readonly<Record<string, Expr>>) => {
        for (const [index, parameter] of step.parameters.entries()) {
          const wanted = values[parameter.id];
          if (!wanted) continue;
          const steps = Math.round((evaluate(wanted) - at.get(parameter.id)!) / evaluate(parameter.step));
          await repeat(Math.abs(steps), () => nudge(page, steps < 0 ? 'less' : 'more').nth(index).tap());
          at.set(parameter.id, evaluate(wanted));
        }
      };
      return {
        right: { enter: () => move(Object.fromEntries(goal.targets.map(({ parameterId, target }) => [parameterId, target]))) },
        wrong: [
          { enter: async () => {}, feedback: feedbackAt(Object.fromEntries(at)) },
          ...goal.mistakes.map(({ values, feedback }) => ({ enter: () => move(values), feedback })),
        ],
      };
    }
  }
}

/** The first words of a text that has no formula in them: enough to recognise it on the page. */
const opening = (text: string) =>
  text
    .split('$')
    .filter((_, index) => index % 2 === 0)
    .map(part => part.trim())
    .reduce((longest, part) => (part.length > longest.length ? part : longest), '');

/** Gives the first wrong answer that the content knows. */
export async function answerWrong(page: Page, step: LessonStep) {
  await entries(page, step)!.wrong[0]!.enter();
  if (step.type !== 'match-pairs') await mainButton(page).tap();
  await expect(page.locator('main [role=status]').last()).toContainText('Not correct');
}

/** Gives the right answer. A step without a question stays as it is. */
export async function answerRight(page: Page, step: LessonStep) {
  const known = entries(page, step);
  if (!known) return;
  await known.right.enter();
  if (step.type !== 'match-pairs') await mainButton(page).tap();
  await expect(page.locator('main [role=status]').last()).toContainText('Correct');
}

/** Goes through one step. With `mistakes`, first gives every wrong answer and reads what the app says. */
export async function playStep(page: Page, step: LessonStep, mistakes: boolean, onAnswered?: () => Promise<void>) {
  await expect(page.locator('h1')).toBeVisible();
  const known = entries(page, step);
  const check = mainButton(page);
  if (known) {
    const status = page.locator('main [role=status]').last();
    const submit = async () => {
      if (step.type !== 'match-pairs') await check.tap();
    };
    for (const { enter, feedback } of mistakes ? known.wrong : []) {
      await enter();
      await submit();
      await expect(status).toContainText('Not correct');
      // In a review the hint waits. Once opened, it stays open for the next wrong answer.
      const closed = status.locator('details:not([open]) summary');
      if ((await closed.count()) > 0) await closed.tap();
      if (feedback) for (const text of Object.values(feedback)) await expect(status).toContainText(opening(text));
    }
    if ('help' in step && step.help) {
      await page.getByText('Show help').tap();
      await expect(page.locator('main')).toContainText(opening(step.help));
    }
    await known.right.enter();
    await submit();
    await expect(status).toContainText('Correct');
    await expect(status).toContainText(opening('whyCorrect' in step ? step.whyCorrect : step.type === 'slider-lab' ? step.goal!.whyCorrect : ''));
  }
  await expect(check).toHaveText('Continue');
  await onAnswered?.();
  // The button ignores a second tap that comes too soon after the first.
  if (known) await page.waitForTimeout(420);
  const before = await page.locator('h1').textContent();
  await check.tap();
  await expect(page.locator('h1')).not.toHaveText(before!);
}
