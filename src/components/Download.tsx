import { createEffect, createMemo, onSettled, Show } from 'solid-js';
import { ofAll, inWords, type Trouble } from '../services/downloads.ts';
import { offline } from '../state/offline.ts';
import { update } from '../state/update.ts';
import { Icon } from './Icon.tsx';

const WHY: Readonly<Record<Trouble, () => string>> = {
  connection: () => 'The connection was lost. When you try again, only the missing files are downloaded.',
  storage: () => `There is not enough free storage on this device. The download needs ${inWords(offline.now().room)}. Free some storage, then try again. Your progress is not affected.`,
  // The files of an old version can be gone.
  server: () => `The server did not send all files. ${update.isReady() ? 'Update the app, then try again.' : 'Try again later.'}`,
  app: () => 'The app itself is not stored on this device yet. Close it, open it again while you are online, and try again.',
};

/** The one button that downloads the course, and everything it turns into: a bar, a reason why it failed, or the word that it is done. */
export function Download(props: { /** One line in a list. */ readonly isRow?: boolean }) {
  let root!: HTMLDivElement;
  const now = offline.now;
  const phase = createMemo(() => now().phase);
  const isBusy = () => ['loading', 'waiting', 'checking'].includes(phase());
  /** Never 100 before the last byte. */
  const percent = () => Math.min(100, Math.floor((100 * now().done) / Math.max(1, now().total)));
  const size = () => ofAll(Math.min(now().done, now().total), now().total);
  const title = () => ({ waiting: 'Waiting for a connection', checking: 'Checking the files' })[phase() as 'waiting'] ?? 'Downloading';
  /** For screen readers: every quarter. More would never stop talking. */
  const said = () => (phase() === 'loading' ? `Downloading, ${Math.floor(percent() / 25) * 25} percent` : title());

  onSettled(() => void offline.refresh());
  /** The control of this part that had the focus. It can disappear, and the focus must not be lost with it. */
  let focused: Element | null = null;
  createEffect(
    phase,
    () => {
      if (focused && !focused.isConnected && document.activeElement === document.body) root.querySelector<HTMLElement>('button, [tabindex]')?.focus({ preventScroll: true });
      if (!focused?.isConnected) focused = null;
    },
    { defer: true },
  );

  return (
    <div ref={element => (root = element)} class={['min-w-0', { 'flex-1': props.isRow }]} onFocusIn={event => (focused = event.target)}>
      {/* Always here, so that a screen reader says what appears in it. */}
      <div role="status">
        <Show when={isBusy()}>
          <p class="sr-only">{said()}</p>
        </Show>
        <Show when={phase() === 'failed'}>
          <p tabindex="-1" class={['rounded-card bg-hint-soft p-4 text-base', { 'mt-3': props.isRow }]}>
            <strong class="block">The download has stopped</strong>
            {WHY[now().trouble]()}
          </p>
        </Show>
        <Show when={phase() === 'ready'}>
          <p tabindex="-1" class="flex min-h-11 items-center gap-2 text-right-ink">
            <Icon name="check" /> Ready to use offline
          </p>
        </Show>
      </div>
      <Show when={phase() === 'idle'}>
        <Show
          when={props.isRow}
          fallback={
            <button type="button" class="button w-full" onClick={() => offline.start()}>
              <span>
                Download for offline use <span class="font-normal whitespace-nowrap">{inWords(now().left)}</span>
              </span>
            </button>
          }
        >
          <button type="button" class="flex min-h-16 w-full items-center gap-4 py-2.5 text-left" onClick={() => offline.start()}>
            <span class="text-primary">
              <Icon name="download" />
            </span>
            <span class="min-w-0 flex-1 leading-snug">
              Download for offline use
              <span class="block text-base text-muted">{inWords(now().left)}</span>
            </span>
          </button>
        </Show>
      </Show>
      <Show when={isBusy()}>
        <div class={{ 'py-3': props.isRow }}>
          <p class="flex items-baseline justify-between gap-3">
            {title()}
            <span class="tabular-nums">{percent()} %</span>
          </p>
          <div
            role="progressbar"
            aria-label="Download for offline use"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow={percent()}
            aria-valuetext={`${percent()} percent, ${size()}`}
            class="download-bar mt-1"
          >
            <span style={{ width: `${percent()}%` }} />
          </div>
          <div class="flex items-center justify-between gap-3">
            <p class="text-base text-muted tabular-nums">{size()}</p>
            <button type="button" class="-mr-2 min-h-11 px-2 font-semibold text-primary" onClick={() => void offline.cancel()}>
              Cancel download
            </button>
          </div>
          <p class="text-base text-muted">
            {phase() === 'waiting' ? 'The download continues by itself when you are online.' : 'The download continues while you learn.'}
          </p>
        </div>
      </Show>
      <Show when={phase() === 'failed'}>
        <button type="button" class={['button mt-3 w-full', { 'mb-3': props.isRow }]} onClick={() => offline.start()}>
          Try again
        </button>
      </Show>
    </div>
  );
}
