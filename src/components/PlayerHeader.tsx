import type { JSX } from '@solidjs/web';
import { Show } from 'solid-js';
import type { LessonId } from '../contracts/curriculum.ts';
import { links } from '../services/links.ts';
import { Icon } from './Icon.tsx';
import { Pieces } from './Pieces.tsx';
import { SaveNotice } from './SaveNotice.tsx';

/** The bar above a lesson, a review or the placement test: close and how far, and below it storage problems. */
export function PlayerHeader(props: {
  readonly closeLabel: string;
  /** Today, unless it says otherwise. */
  readonly closeTo?: string;
  /** From 0 to 1. The page before and after the questions has no bar, so there it is 1. */
  readonly share: number;
  /** A lesson shows its own pieces of glass instead of a plain bar. */
  readonly pieces?: { readonly lessonId: LessonId; readonly total: number; readonly lit: number; readonly isRight: boolean } | undefined;
  readonly children?: JSX.Element;
}) {
  return (
    <>
      <header class={['sticky top-0 z-10 pt-[env(safe-area-inset-top)]', { 'player-head bg-ground': props.share < 1 }]}>
        <div class="player-bar flex h-16 items-center gap-3 px-3">
          <a href={props.closeTo ?? links.home} class={['icon-button', { 'bg-ground': props.share === 1 }]} aria-label={props.closeLabel}>
            <Icon name="close" />
          </a>
          <Show
            when={props.pieces}
            fallback={
              <Show when={props.share < 1}>
                <div class="h-2.5 flex-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
                  <div class="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${props.share * 100}%` }} />
                </div>
              </Show>
            }
          >
            {pieces => <Pieces lessonId={pieces().lessonId} total={pieces().total} lit={pieces().lit} isRight={pieces().isRight} />}
          </Show>
          {props.children}
        </div>
      </header>
      {/* Not in the bar: it would cover the question that stays below it. */}
      <SaveNotice />
    </>
  );
}
