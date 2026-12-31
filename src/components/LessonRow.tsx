import { Show, useContext } from 'solid-js';
import type { LessonInfo } from '../services/content.ts';
import { lessonState, type LessonState } from '../services/journey.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';
import { Icon, type IconName } from './Icon.tsx';
import { RichText } from './RichText.tsx';

const ACTION: Readonly<Record<LessonState, string>> = {
  done: 'Repeat lesson',
  started: 'Continue',
  skipped: 'Open',
  open: 'Start',
};
const ICON: Readonly<Record<LessonState, IconName>> = { done: 'check', started: 'started', skipped: 'skipped', open: 'open' };

/** A lesson in a list. Every one can be opened: its state is only advice. */
export function LessonRow(props: { readonly lesson: LessonInfo; readonly href: string; readonly isNext: boolean }) {
  const { lessons } = useContext(CurriculumContext);
  const { progress } = useContext(ProgressContext);
  const state = () => lessonState(progress(), lessons, props.lesson);
  return (
    <li>
      <a href={props.href} class="list-row flex min-h-14 items-center gap-3 py-2">
        <span class={state() === 'done' ? 'text-right-ink' : props.isNext ? 'text-primary' : 'text-muted'}>
          <Icon name={ICON[state()]} isOn={state() !== 'open'} />
        </span>
        <span class="flex-1 leading-snug">
          <Show when={props.isNext}>
            <span class="sr-only">Next lesson: </span>
          </Show>
          <span class={{ 'font-bold': props.isNext }}>{props.lesson.metadata.title}</span>
          <span class="block text-base text-muted">
            {state() === 'skipped' && 'Optional. '}
            <RichText text={props.lesson.metadata.summary} />
          </span>
        </span>
        <span class={['text-base font-semibold', state() === 'done' ? 'text-right-ink' : 'text-primary']}>
          <Show when={state() === 'done'}>
            <span class="sr-only">Finished. </span>
          </Show>
          <Show when={state() === 'done'} fallback={props.isNext || state() !== 'open' ? ACTION[state()] : <><span class="sr-only">{ACTION.open}</span><Icon name="right" /></>}>
            <span class="sr-only">{ACTION.done}</span>
            <Icon name="practice" />
          </Show>
        </span>
      </a>
    </li>
  );
}
