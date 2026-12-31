import { createSignal, For, Show, useContext } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { ResetProgress } from '../components/ResetProgress.tsx';
import { Row } from '../components/Row.tsx';
import { Title } from '../components/Title.tsx';
import { chooseGraphics, savedGraphics, type Graphics as Choice } from '../services/graphics.ts';
import { links, reportLink } from '../services/links.ts';
import { startAt } from '../services/progress.ts';
import { chooseTheme, savedTheme, type Theme } from '../services/theme.ts';
import { VERSION } from '../services/version.ts';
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

/** What this device looks like, and the way to everything else that is about the app and not about learning. */
export function Settings() {
  const { lessons, placement } = useContext(CurriculumContext);
  const { progress, change } = useContext(ProgressContext);
  const [theme, setTheme] = createSignal(savedTheme());
  const [graphics, setGraphics] = createSignal(savedGraphics());
  const start = () => lessons.find(({ nodeId }) => nodeId === progress().startNodeId);
  let rows!: HTMLUListElement;
  return (
    <>
      <Title page="Settings" />
      <h1 class="text-title">Settings</h1>
      <div class="columns-two">
        <div>
          <Choices
            name="Appearance"
            options={THEMES}
            chosen={theme()}
            class="grid-cols-[repeat(3,minmax(max-content,1fr))]"
            onChoose={id => {
              setTheme(id);
              chooseTheme(id);
            }}
          />
          <Choices
            name="Graphics"
            options={GRAPHICS}
            chosen={graphics()}
            class="grid-cols-2 @md:grid-cols-4"
            onChoose={id => {
              setGraphics(id);
              chooseGraphics(id);
            }}
          >
            <p class="mt-3 text-base text-muted">
              {GRAPHICS.find(({ id }) => id === graphics())!.detail} The lessons are the same with every setting. If reduced motion is on in your device
              settings, the app shows no motion.
            </p>
          </Choices>
        </div>
        <div>
          <ul ref={element => (rows = element)} class="mt-6 divide-y divide-line border-y border-line">
            <Row href={links.backup} name="Backup" icon="backup">
              Download or restore your progress
            </Row>
            <Row href={links.downloads} name="Downloads" icon="download">
              What works offline
            </Row>
            <Row href={links.install} name="Install app" icon="phone">
              Open the app from your Home Screen
            </Row>
            <Show when={placement}>
              <Row href={links.placement} name="Placement test" icon="skipped">
                Starting point: {start()?.metadata.title ?? 'first lesson'}
              </Row>
            </Show>
          </ul>
          <Show when={start()}>
            <button
              type="button"
              class="button button-quiet mt-4 w-full"
              onClick={() => {
                void change(saved => startAt(saved, null, new Date()));
                // This button disappears. The last row says the new starting point.
                rows.querySelector<HTMLElement>('li:last-child a')?.focus();
              }}
            >
              Start from beginning
            </button>
          </Show>
          <Reset />
          <p class="mt-8 text-base text-muted">
            Your data stays on this device. This course was made with AI assistance. Software checks the calculations, but mistakes are possible.
          </p>
          <p class="mt-2">
            <a href={reportLink()} target="_blank" rel="noopener noreferrer" class="inline-flex min-h-11 items-center text-base font-semibold text-primary underline">
              Report a mistake
              <span class="sr-only"> on GitHub</span>
            </a>
          </p>
          <p class="text-base text-muted">Version {VERSION}</p>
        </div>
      </div>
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
    <fieldset class="@container mt-5">
      <legend class="float-left mb-2 w-full text-xl font-[340]">{props.name}</legend>
      <div class={['clear-both grid gap-2 max-[17rem]:grid-cols-1', props.class]}>
        <For each={props.options}>
          {({ id, label }) => (
            <label class="segment">
              <input
                type="radio"
                class="absolute inset-0 cursor-pointer opacity-0"
                name={props.name}
                value={id}
                checked={props.chosen === id}
                onChange={() => props.onChoose(id)}
              />
              {label}
            </label>
          )}
        </For>
      </div>
      {props.children}
    </fieldset>
  );
}

function Reset() {
  const [isOpen, setOpen] = createSignal(false);
  const [isDone, setDone] = createSignal(false);
  return (
    <section class="mt-4">
      <button
        type="button"
        class="button button-quiet w-full text-danger"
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
