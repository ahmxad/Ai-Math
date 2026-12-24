import { createMemo, createSignal, For, Loading, onSettled, Show, useContext } from 'solid-js';
import { Title } from '../components/Title.tsx';
import type { LearnerProgress, ProgressImportResult } from '../contracts/progress.ts';
import { chooseGraphics, savedGraphics, type Graphics as Choice } from '../services/graphics.ts';
import { exportProgress, importProgress } from '../services/backup.ts';
import { links } from '../services/links.ts';
import { startAt } from '../services/progress.ts';
import { chooseTheme, savedTheme, type Theme } from '../services/theme.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';

const THEMES: readonly { readonly id: Theme; readonly label: string }[] = [
  { id: 'dark', label: 'Night' },
  { id: 'light', label: 'Day' },
  { id: 'system', label: 'Same as my device' },
];
const GRAPHICS: readonly { readonly id: Choice; readonly label: string; readonly detail: string }[] = [
  { id: 'auto', label: 'Automatic', detail: 'Starts simple and shows more if this device is fast enough.' },
  { id: 'full', label: 'Full', detail: 'Everything: thick glass that bends the light, glow and dust.' },
  { id: 'simple', label: 'Simple', detail: 'The same flight with plainer glass. Uses less battery.' },
  { id: 'still', label: 'Still', detail: 'Finished pictures. Nothing moves.' },
];

const finishedLessons = (progress: LearnerProgress) => {
  const count = Object.values(progress.nodes).filter(node => node?.status === 'completed').length;
  return `${count} ${count === 1 ? 'lesson' : 'lessons'} finished`;
};

export function Settings() {
  return (
    <>
      <Title page="Settings" />
      <h1 class="text-title">Settings</h1>
      <Appearance />
      <GraphicsChoice />
      <Start />
      <Backup />
      <section class="mt-8">
        <h2 class="text-xl">Offline and private</h2>
        <p class="mt-2">
          After the first visit the app works without the internet. Nothing you do here is sent anywhere, and there is no
          account.
        </p>
        <a href={links.install} class="button button-quiet mt-4">
          Put the app on your phone
        </a>
      </section>
    </>
  );
}

function Appearance() {
  const [theme, setTheme] = createSignal(savedTheme());
  return (
    <fieldset class="mt-6">
      <legend class="mb-3 text-xl font-bold">Colours</legend>
      <div class="grid gap-3">
        <For each={THEMES}>
          {({ id, label }) => (
            <label class="choice">
              <input
                type="radio"
                class="choice-dot"
                name="theme"
                value={id}
                checked={theme() === id}
                onChange={() => {
                  setTheme(id);
                  chooseTheme(id);
                }}
              />
              {label}
            </label>
          )}
        </For>
      </div>
    </fieldset>
  );
}

function GraphicsChoice() {
  const [graphics, setGraphics] = createSignal(savedGraphics());
  return (
    <fieldset class="mt-10">
      <legend class="mb-1 text-xl font-bold">Graphics</legend>
      <p class="mb-3 text-muted">Lessons and answers are the same with every choice. If your device asks for less motion, it is always still.</p>
      <div class="grid gap-3">
        <For each={GRAPHICS}>
          {({ id, label, detail }) => (
            <label class="choice">
              <input
                type="radio"
                class="choice-dot"
                name="graphics"
                value={id}
                checked={graphics() === id}
                onChange={() => {
                  setGraphics(id);
                  chooseGraphics(id);
                }}
              />
              <span class="leading-snug">
                {label}
                <span class="block text-base text-muted">{detail}</span>
              </span>
            </label>
          )}
        </For>
      </div>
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
      <section class="mt-10">
        <h2 class="text-xl">Where you start</h2>
        <p class="mt-2">
          <Show when={chosen()} fallback="You start with the first lesson.">
            {lesson => (
              <>
                You start with <strong>{lesson().metadata.title}</strong>.
              </>
            )}
          </Show>{' '}
          Every lesson stays open, and finished lessons stay finished.
        </p>
        <div class="mt-4 grid gap-3">
          <a href={links.placement} class="button button-quiet">
            Find my start with a short test
          </a>
          <Show when={chosen()}>
            <button type="button" class="button button-quiet" onClick={() => void change(saved => startAt(saved, null, new Date()))}>
              Suggest the first lesson again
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

  const save = async () => {
    const newest = await refresh();
    const now = new Date();
    const url = URL.createObjectURL(new Blob([exportProgress(newest, now)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `ai-math-quest-${now.toISOString().slice(0, 10)}.json`;
    link.click();
    // Safari starts the download a moment after the click.
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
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
    <section class="mt-10">
      <h2 class="text-xl">Your progress</h2>
      <p class="mt-2">
        {finishedLessons(progress())}. Progress is kept only on this device, and a browser may delete it, for example when
        space runs out. A backup file keeps it safe and moves it to another device.
      </p>
      <Loading>
        <StorageState />
      </Loading>
      <div class="mt-4 grid gap-3">
        <button type="button" class="button" onClick={() => void save()}>
          Save a backup file
        </button>
        <label class="button button-quiet cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-primary">
          Restore from a backup file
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
          <div class="card mt-4 p-5">
            <p>
              The backup has <strong>{finishedLessons(saved())}</strong>. Using it replaces the progress on this device, which
              has <strong>{finishedLessons(progress())}</strong>.
            </p>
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
                Replace with the backup
              </button>
              <button type="button" class="button button-quiet" onClick={() => setFound(null)}>
                Keep what I have
              </button>
            </div>
          </div>
        )}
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
        <p class="mt-3 rounded-card bg-hint-soft p-5">This device is almost out of space. Save a backup file now.</p>
      </Show>
      <Show when={state().isKept}>
        <p class="mt-3 text-muted">This browser has agreed to keep your progress unless you delete it yourself.</p>
      </Show>
    </>
  );
}
