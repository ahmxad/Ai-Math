import { createMemo, createSignal, For, Loading, onSettled, Show, useContext } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { ResetProgress } from '../components/ResetProgress.tsx';
import { Title } from '../components/Title.tsx';
import type { LearnerProgress, ProgressImportResult } from '../contracts/progress.ts';
import { chooseGraphics, savedGraphics, type Graphics as Choice } from '../services/graphics.ts';
import { downloadBackup, importProgress } from '../services/backup.ts';
import { links } from '../services/links.ts';
import { startAt } from '../services/progress.ts';
import { chooseTheme, savedTheme, type Theme } from '../services/theme.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';

const THEMES: readonly { readonly id: Theme; readonly label: string }[] = [
  { id: 'dark', label: 'Dark' },
  { id: 'light', label: 'Light' },
  { id: 'system', label: 'System' },
];
const GRAPHICS: readonly { readonly id: Choice; readonly label: string; readonly detail: string }[] = [
  { id: 'auto', label: 'Automatic', detail: 'The best graphics that run smoothly on this device.' },
  { id: 'full', label: 'Full', detail: 'All 3D effects.' },
  { id: 'simple', label: 'Simple', detail: 'Fewer 3D effects and lower battery use.' },
  { id: 'still', label: 'No motion', detail: 'No 3D and no motion.' },
];

const finishedLessons = (progress: LearnerProgress) => {
  const count = Object.values(progress.nodes).filter(node => node?.status === 'completed').length;
  return `${count} ${count === 1 ? 'lesson' : 'lessons'} finished`;
};

export function Settings() {
  const [theme, setTheme] = createSignal(savedTheme());
  const [graphics, setGraphics] = createSignal(savedGraphics());
  return (
    <>
      <Title page="Settings" />
      <h1 class="text-title">Settings</h1>
      <Choices
        name="Appearance"
        options={THEMES}
        chosen={theme()}
        class="grid-cols-3"
        onChoose={id => {
          setTheme(id);
          chooseTheme(id);
        }}
      />
      <Choices
        name="Graphics"
        options={GRAPHICS}
        chosen={graphics()}
        class="grid-cols-2 min-[400px]:grid-cols-4"
        onChoose={id => {
          setGraphics(id);
          chooseGraphics(id);
        }}
      >
        <p class="mt-3 text-base text-muted">
          {GRAPHICS.find(({ id }) => id === graphics())!.detail} The lessons are the same with every setting. If reduced motion is on in your
          device settings, the app shows no motion.
        </p>
      </Choices>
      <Start />
      <Backup />
      <Reset />
      <section class="card mt-3 p-5">
        <h2 class="text-xl">App</h2>
        <p class="mt-1 text-base text-muted">
          After the first visit, the app works offline. Your data stays on this device. This course was made with AI assistance. Software checks the
          calculations, but mistakes are possible.
        </p>
        <a href={links.install} class="button button-quiet mt-4 w-full">
          Install app
        </a>
      </section>
    </>
  );
}

/** One of a few settings, as native radio buttons in one row. */
function Choices<T extends string>(props: {
  readonly name: string;
  readonly options: readonly { readonly id: T; readonly label: string }[];
  readonly chosen: T;
  readonly class: string;
  readonly onChoose: (id: T) => void;
  readonly children?: JSX.Element;
}) {
  return (
    <fieldset class="card mt-3 p-5">
      <legend class="float-left mb-3 w-full text-xl font-[340]">{props.name}</legend>
      <div class={['clear-both grid gap-2', props.class]}>
        <For each={props.options}>
          {({ id, label }) => (
            <label class="segment">
              <input type="radio" class="absolute inset-0 cursor-pointer opacity-0" name={props.name} value={id} checked={props.chosen === id} onChange={() => props.onChoose(id)} />
              {label}
            </label>
          )}
        </For>
      </div>
      {props.children}
    </fieldset>
  );
}

/** Where the learner starts. Changes only which lesson is suggested next. */
function Start() {
  const { lessons, placement } = useContext(CurriculumContext);
  const { progress, change } = useContext(ProgressContext);
  const chosen = () => lessons.find(({ nodeId }) => nodeId === progress().startNodeId);
  return (
    <Show when={placement}>
      <section class="card mt-3 p-5">
        <h2 class="text-xl">Starting point</h2>
        <p class="mt-1 text-base text-muted">{chosen()?.metadata.title ?? 'First lesson'}</p>
        <div class="mt-4 grid gap-3">
          <a href={links.placement} class="button button-quiet">
            Take placement test
          </a>
          <Show when={chosen()}>
            <button type="button" class="button button-quiet" onClick={() => void change(saved => startAt(saved, null, new Date()))}>
              Start from beginning
            </button>
          </Show>
        </div>
      </section>
    </Show>
  );
}

function Backup() {
  const { progress, change, refresh } = useContext(ProgressContext);
  // Another tab may have saved something since this one was opened.
  onSettled(() => void refresh());
  const [found, setFound] = createSignal<ProgressImportResult | null>(null);
  const [isRestored, setRestored] = createSignal(false);
  const backup = () => {
    const result = found();
    return result?.ok ? result.progress : undefined;
  };
  const problem = () => {
    const result = found();
    return result && !result.ok ? result.detail : undefined;
  };

  const read = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    if (!file) return;
    setRestored(false);
    setFound(importProgress(await file.text(), new Date()));
    // So that choosing the same file again is noticed.
    input.value = '';
  };

  return (
    <section class="card mt-3 p-5">
      <h2 class="text-xl">Backup</h2>
      <p class="mt-1 text-base text-muted">
        Your progress is saved only on this device, and the browser can delete it, for example when storage is full. Download a backup to
        keep your progress safe or to move it to another device.
      </p>
      <Loading>
        <StorageState />
      </Loading>
      <div class="mt-4 grid gap-3">
        <button type="button" class="button" onClick={async () => downloadBackup(await refresh(), new Date())}>
          Download backup
        </button>
        <label class="button button-quiet cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-primary">
          Restore backup
          <input
            type="file"
            accept=".json,application/json"
            class="sr-only"
            onChange={event => void read(event.currentTarget)}
          />
        </label>
      </div>
      <div role="status">
        <Show when={problem()}>{detail => <p class="mt-4 rounded-card bg-hint-soft p-5">{detail()}</p>}</Show>
        <Show when={isRestored()}>
          <p class="mt-4 rounded-card bg-right-soft p-5">Your progress was restored.</p>
        </Show>
      </div>
      <Show when={backup()}>
        {saved => (
          <div class="mt-4 rounded-card bg-primary-soft p-5">
            <p>
              Backup: <strong>{finishedLessons(saved())}</strong>
            </p>
            <p>
              This device: <strong>{finishedLessons(progress())}</strong>
            </p>
            <p class="mt-2">The backup will replace the progress on this device.</p>
            <div class="mt-4 grid gap-3">
              <button
                type="button"
                class="button"
                onClick={async () => {
                  const chosen = saved();
                  setFound(null);
                  // If saving fails, the notice at the top of the page says so.
                  setRestored(await change(() => chosen));
                }}
              >
                Replace progress
              </button>
              <button type="button" class="button button-quiet" onClick={() => setFound(null)}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </Show>
    </section>
  );
}

function Reset() {
  const [isOpen, setOpen] = createSignal(false);
  const [isDone, setDone] = createSignal(false);
  return (
    <section class="card mt-3 p-5">
      <h2 class="text-xl">Reset progress</h2>
      <p class="mt-1 text-base text-muted">Delete all progress on this device and start again.</p>
      <button
        type="button"
        class="button button-quiet mt-4 w-full"
        onClick={() => {
          setDone(false);
          setOpen(true);
        }}
      >
        Reset progress
      </button>
      <div role="status">
        <Show when={isDone()}>
          <p class="mt-4 rounded-card bg-right-soft p-5">Your progress was deleted.</p>
        </Show>
      </div>
      <Show when={isOpen()}>
        <ResetProgress onClose={() => setOpen(false)} onDone={() => setDone(true)} />
      </Show>
    </section>
  );
}

const LOW_SPACE = 5_000_000;

/** What the browser says about keeping the data. Says nothing when it cannot tell. */
function StorageState() {
  const state = createMemo(async () => {
    const [isKept, space] = await Promise.all([
      navigator.storage?.persisted?.().catch(() => false),
      navigator.storage?.estimate?.().catch(() => null),
    ]);
    const isLow = space?.quota !== undefined && space.quota - (space.usage ?? 0) < LOW_SPACE;
    return { isKept, isLow };
  });
  return (
    <>
      <Show when={state().isLow}>
        <p class="mt-3 rounded-card bg-hint-soft p-5">Storage on this device is almost full. Download a backup now.</p>
      </Show>
      <Show when={state().isKept}>
        <p class="mt-3 text-base text-muted">This browser will not delete your progress automatically.</p>
      </Show>
    </>
  );
}
