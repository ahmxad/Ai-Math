import { For, Show, useContext } from 'solid-js';
import { Icon, levelIcon, type IconName } from '../components/Icon.tsx';
import { Row } from '../components/Row.tsx';
import { Title } from '../components/Title.tsx';
import type { Badge } from '../contracts/curriculum.ts';
import { doneIn, goalOf } from '../services/journey.ts';
import { links } from '../services/links.ts';
import { badgeState, daysInARow, localDate, type BadgeState } from '../services/rewards.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';

/** How many abilities stand open. The others wait behind one line. */
const SHOWN = 3;

const iconOf = ({ criterion }: Badge): IconName => {
  if (criterion.kind === 'unit-completed') return levelIcon(criterion.unitId);
  if (criterion.kind === 'lessons-completed') return criterion.count < 10 ? 'shard' : criterion.count < 50 ? 'shards' : criterion.count < 100 ? 'pile' : 'hoard';
  return criterion.kind === 'days-learned' ? 'today' : 'papers';
};

/** What the learner can do now, in plain words. The numbers stand below it. */
export function Progress() {
  const { lessons, badges, map } = useContext(CurriculumContext);
  const { progress } = useContext(ProgressContext);
  const row = () => daysInARow(progress().streak, localDate(new Date()));
  const states = () => badges.map(badge => badgeState(badge, progress(), lessons));
  const earned = () => states().filter(({ isEarned }) => isEarned);
  const open = () => states().filter(({ isEarned }) => !isEarned);
  /** The finished units, the last one of the course first. */
  const able = () =>
    map.parts.filter(part => doneIn(progress(), { lessons: lessons.filter(({ id }) => part.lessonIds.includes(id)) }) === part.lessonIds.length).reverse();
  const done = () => doneIn(progress(), { lessons });
  const days = () => progress().streak.daysLearned;
  return (
    <>
      <Title page="Progress" />
      <p class="text-base text-muted">Progress</p>
      <h1 class="text-title">
        {done()} {done() === 1 ? 'lesson' : 'lessons'} finished
      </h1>
      <p class="mt-1 text-muted">
        {progress().xp} {progress().xp === 1 ? 'point' : 'points'}, {days()} {days() === 1 ? 'day' : 'days'} of learning
        <Show when={row() > 1}>, {row()} days in a row</Show>
      </p>
      <div class="columns-two">
        <div>
          <h2 class="mt-7 text-xl">You can now</h2>
          <Show when={able().length > 0} fallback={<p class="mt-2 text-muted">Finish your first unit, and it will appear here.</p>}>
            <Abilities parts={able().slice(0, SHOWN)} />
            <Show when={able().length > SHOWN}>
              <details class="group">
                <summary class="flex min-h-11 cursor-pointer items-center gap-4 text-primary">
                  <span class="flex-1 font-semibold">Show {able().length - SHOWN} more</span>
                  <span class="text-2xl group-open:rotate-45" aria-hidden="true">
                    +
                  </span>
                </summary>
                <Abilities parts={able().slice(SHOWN)} />
              </details>
            </Show>
          </Show>
        </div>
        <div>
          <h2 class="mt-7 text-xl">Badges</h2>
          <Show when={earned().length > 0} fallback={<p class="mt-2 text-muted">Finish your first lesson to earn a badge.</p>}>
            <Badges states={earned()} />
          </Show>
          <Show when={open().length > 0}>
            <details class="group mt-2">
              <summary class="flex min-h-11 cursor-pointer items-center gap-4 text-primary">
                <span class="flex-1 font-semibold">Show next badges</span>
                <span class="text-2xl group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <Badges states={open()} />
            </details>
          </Show>
        </div>
      </div>
      <ul class="mt-7 divide-y divide-line border-y border-line lg:grid lg:grid-cols-2 lg:gap-x-12 lg:divide-y-0">
        <Row href={links.goals} name="Goal" icon="goal">
          {goalOf(progress(), { map })?.title ?? 'Finish the whole course'}
        </Row>
        <Row href={links.backup} name="Backup" icon="backup">
          Your progress is saved only on this device
        </Row>
        <Row href={links.downloads} name="Downloads" icon="download">
          What works offline
        </Row>
        <Row href={links.settings} name="Settings" icon="settings">
          Appearance, graphics and reset
        </Row>
      </ul>
    </>
  );
}

function Abilities(props: { readonly parts: readonly { readonly id: string; readonly purpose: string }[] }) {
  return (
    <ul class="mt-2 grid gap-2">
      <For each={props.parts} keyed={({ id }) => id}>
        {part => (
          <li class="flex gap-3">
            <span class="mt-0.5 text-right-ink">
              <Icon name="check" />
            </span>
            {part().purpose}
          </li>
        )}
      </For>
    </ul>
  );
}

function Badges(props: { readonly states: readonly BadgeState[] }) {
  return (
    <ul class="mt-3 grid grid-cols-3 gap-x-2 gap-y-5 md:max-lg:grid-cols-5 xl:grid-cols-4">
      <For each={props.states} keyed={({ badge }) => badge.id}>
        {state => (
          <li class="flex flex-col items-center text-center">
            <span class={['grid size-16 place-items-center rounded-card', state().isEarned ? 'bg-primary-soft text-primary' : 'border border-edge text-muted']}>
              <Icon name={iconOf(state().badge)} isOn={state().isEarned} size="large" />
            </span>
            <h3 class="mt-2 text-base leading-tight">{state().badge.title}</h3>
            <p class="mt-0.5 text-sm leading-tight text-muted">
              {state().isEarned ? <span class="sr-only">Earned. {state().badge.description}</span> : `${state().current} of ${state().target}`}
            </p>
          </li>
        )}
      </For>
    </ul>
  );
}
