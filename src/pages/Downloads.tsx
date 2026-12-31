import { createSignal, flush, For, Show, useContext } from 'solid-js';
import { Download } from '../components/Download.tsx';
import { Icon } from '../components/Icon.tsx';
import { LevelSign } from '../components/LevelSign.tsx';
import { Sheet } from '../components/Sheet.tsx';
import { Title } from '../components/Title.tsx';
import { inWords } from '../services/downloads.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { offline } from '../state/offline.ts';

/** What works without a network, and the button that downloads the rest. */
export function Downloads() {
  const { units, lessons, lessonFile } = useContext(CurriculumContext);
  const [isRemoving, setRemoving] = createSignal(false);
  const now = offline.now;
  let intro!: HTMLParagraphElement;
  /** The button that was pressed is gone afterwards. What is left is read out instead. */
  const remove = async () => {
    await offline.remove();
    flush();
    intro.focus();
  };
  const isKnown = () => now().phase !== 'looking' && now().phase !== 'impossible';
  const storedOf = (own: typeof lessons) => own.filter(({ id }) => now().stored.has(lessonFile(id))).length;
  const used = () => [...now().list.app, ...now().list.course.filter(({ url }) => now().stored.has(url))].reduce((sum, { bytes }) => sum + bytes, 0);
  return (
    <>
      <Title page="Downloads" />
      <h1 class="text-title">Downloads</h1>
      <Show
        when={isKnown()}
        fallback={
          <p role="status" class="mt-2 text-muted">
            {now().phase === 'looking'
              ? 'Checking this device…'
              : 'This browser cannot store the course, for example in a private window. The lessons work while you are online.'}
          </p>
        }
      >
        <p ref={element => (intro = element)} tabindex="-1" class="mt-2 mb-4">
          {now().phase === 'ready' ? `All ${lessons.length} lessons work offline.` : `${storedOf(lessons)} of ${lessons.length} lessons work offline. When you open a lesson, it is stored and works offline too.`}
        </p>
        <Download />
        <Show when={now().phase === 'ready'}>
          <button type="button" class="button button-quiet mt-3 w-full" onClick={() => setRemoving(true)}>
            Remove download
          </button>
        </Show>
        <p class="mt-4 text-base text-muted">The app uses {inWords(used())} of storage on this device.{now().phase === 'idle' ? ` Unpacked, the download needs ${inWords(now().room)} more.` : ''}</p>
        <ul class="mt-6 divide-y divide-line border-y border-line">
          <For each={units}>
            {({ unit, lessons: own }, index) => {
              const isFull = () => storedOf(own) === own.length;
              return (
                <li class="list-row flex min-h-16 items-center gap-4 py-2">
                  <LevelSign unitId={unit.id} index={index()} isOn={isFull()} />
                  <span class="flex-1 leading-snug">
                    {unit.metadata.title}
                    <span class="block text-base text-muted">
                      {storedOf(own)} of {own.length} lessons
                    </span>
                  </span>
                  <Show when={isFull()}>
                    <span class="flex items-center gap-1 text-base text-right-ink">
                      <Icon name="check" /> Stored
                    </span>
                  </Show>
                </li>
              );
            }}
          </For>
        </ul>
      </Show>
      <Show when={isRemoving()}>
        <Remove onRemove={() => void remove()} onClose={() => setRemoving(false)} />
      </Show>
    </>
  );
}

function Remove(props: { readonly onRemove: () => void; readonly onClose: () => void }) {
  return (
    <Sheet title="Remove download" onClose={() => props.onClose()}>
      <p>The lessons will be deleted from this device, also those that you have opened. After that, you need a connection to open a lesson.</p>
      <p class="mt-3">Your progress stays.</p>
      <div class="mt-5 grid gap-3">
        <button
          type="button"
          class="button"
          onClick={event => {
            event.currentTarget.closest('dialog')!.close();
            props.onRemove();
          }}
        >
          Remove download
        </button>
        <button type="button" class="button button-quiet" autofocus onClick={event => event.currentTarget.closest('dialog')!.close()}>
          Cancel
        </button>
      </div>
    </Sheet>
  );
}
