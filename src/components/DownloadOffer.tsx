import { createEffect, createSignal, Show, useContext } from 'solid-js';
import { inWords } from '../services/downloads.ts';
import { isInstalled } from '../services/installed.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { offline } from '../state/offline.ts';
import { Download } from './Download.tsx';
import { Sheet } from './Sheet.tsx';

const ASKED = 'ai-math-quest-download-offered';
/** True only the first time on this device. Where the answer cannot be kept, nobody is asked, because the question would come back. */
const isFirstTime = () => {
  try {
    if (localStorage.getItem(ASKED)) return false;
    localStorage.setItem(ASKED, '1');
    return localStorage.getItem(ASKED) !== null;
  } catch {
    return false;
  }
};

/** The app offers the download once by itself. Afterwards the button stays on Course and in the settings. */
function createOffer(isTime: () => boolean) {
  const [isOpen, setOpen] = createSignal(false);
  createEffect(
    () => offline.now().phase === 'idle' && !isOpen(),
    isMissing => {
      // A hint of the browser is enough here: when it is wrong, the button on Course is still there.
      if (isMissing && isTime() && navigator.onLine && isFirstTime()) setOpen(true);
    },
  );
  return [isOpen, () => setOpen(false)] as const;
}

/** At the end of the first finished lesson, as a part of the page. */
export function OfferAfterLesson() {
  const [isOpen, close] = createOffer(() => true);
  return (
    <Show when={isOpen()}>
      <section class="card mt-5 p-5" aria-labelledby="offer-title">
        <h2 id="offer-title" class="text-xl">
          Learn offline
        </h2>
        <Offer
          onClose={() => {
            close();
            document.getElementById('learned')?.focus();
          }}
        />
      </section>
    </Show>
  );
}

/** When the installed app is opened for the first time. Whoever types already is not interrupted, but asked the next time. */
export function OfferAfterInstall() {
  const [isOpen, close] = createOffer(() => isInstalled() && !document.activeElement?.matches('input, textarea'));
  return (
    <Show when={isOpen()}>
      <Sheet title="Learn offline" onClose={close}>
        <Offer onClose={() => document.querySelector<HTMLDialogElement>('dialog[open]')?.close()} />
      </Sheet>
    </Show>
  );
}

function Offer(props: { readonly onClose: () => void }) {
  const { lessons } = useContext(CurriculumContext);
  return (
    <>
      <p class="mt-1 mb-4">Download the course, and all {lessons.length} lessons open without a connection. The course needs {inWords(offline.now().needs)} of storage on this device. You can also do this later in Settings, under Downloads.</p>
      <Download />
      <button type="button" class="button button-quiet mt-3 w-full" onClick={() => props.onClose()}>
        {offline.now().phase === 'idle' ? 'Not now' : 'Close'}
      </button>
    </>
  );
}
