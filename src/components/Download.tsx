import { createEffect, createMemo, onSettled, Show } from 'solid-js';
import { ofAll, inWords, type Trouble } from '../services/downloads.ts';
import { offline } from '../state/offline.ts';
import { Icon } from './Icon.tsx';

const WHY: Readonly<Record<Trouble, string>> = {
  connection: 'The connection was lost. The files that have arrived are stored, and the download continues from there.',
  storage: 'There is not enough free storage on this device. Free some storage, then try again. Your progress is not affected.',
  server: 'The server did not send all files. Try again later. If you see “Update available”, update the app first.',
  app: 'The app itself is not stored on this device yet. Close it, open it again while you are online, and try again.',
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
  /** For screen readers: every change of the state, and every quarter. More would never stop talking. */
  const said = () => {
    if (phase() === 'loading') return `Downloading, ${Math.floor(percent() / 25) * 25} percent`;
    if (phase() === 'failed') return `The download has stopped. ${WHY[now().trouble]}`;
    if (phase() === 'ready') return 'Ready to use offline';
    return isBusy() ? title() : '';
  };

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
    <div ref={element => (root = element)} class="min-w-0 flex-1" onFocusIn={event => (focused = event.target)}>
      <p role="status" class="sr-only">
        {said()}
      </p>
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
              Cancel<span class="sr-only"> download</span>
            </button>
          </div>
          <p class="text-base text-muted">
            {phase() === 'waiting' ? 'The download continues when you are online.' : 'You can continue learning.'}
          </p>
        </div>
      </Show>
      <Show when={phase() === 'failed'}>
        <div class={{ 'py-3': props.isRow }}>
          <p class="rounded-card bg-hint-soft p-4 text-base">
            <strong class="block">The download has stopped</strong>
            {WHY[now().trouble]}
          </p>
          <button type="button" class="button mt-3 w-full" onClick={() => offline.start()}>
            Try again
          </button>
        </div>
      </Show>
      <Show when={phase() === 'ready'}>
        <p tabindex="-1" class="flex min-h-11 items-center gap-2 text-right-ink">
          <Icon name="check" /> Ready to use offline
        </p>
      </Show>
    </div>
  );
}
