import { createSignal, For, onSettled, Show, useContext } from 'solid-js';
import { Icon } from '../components/Icon.tsx';
import { LevelSign } from '../components/LevelSign.tsx';
import { Title } from '../components/Title.tsx';
import { inWords, readDownloads, type Downloads as Found } from '../services/downloads.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { update } from '../state/update.ts';

/** Milliseconds between two looks while files are still arriving. */
const PAUSE = 1000;

/** What works without a network. The browser stores everything after the first visit. This page says how far it is. */
export function Downloads() {
  const curriculum = useContext(CurriculumContext);
  const { units, lessons } = curriculum;
  /** Undefined until the first look. */
  const [found, setFound] = createSignal<Found | null | undefined>(undefined);
  const stored = () => found()?.levels.reduce((sum, level) => sum + level.lessons, 0) ?? 0;
  const isComplete = () => stored() === lessons.length;
  onSettled(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let isGone = false;
    const look = async () => {
      const now = await readDownloads(curriculum).catch(() => null);
      if (isGone) return;
      setFound(now);
      if (now && now.levels.some(({ lessons: count }, index) => count < units[index]!.lessons.length)) timer = setTimeout(look, PAUSE);
    };
    void look();
    return () => {
      isGone = true;
      clearTimeout(timer);
    };
  });
  return (
    <>
      <Title page="Downloads" />
      <h1 class="text-title">Downloads</h1>
      <div role="status">
        <Show when={found() !== undefined} fallback={<p class="mt-2 text-muted">Checking this device…</p>}>
          <Show when={found()} fallback={<p class="mt-2">This browser cannot store the course, for example in a private window. The lessons work while you are online.</p>}>
            {now => (
              <>
                <p class="mt-2 text-xl">{isComplete() ? 'The whole course works offline.' : `${stored()} of ${lessons.length} lessons work offline.`}</p>
                <p class="mt-1 text-base text-muted">
                  The app uses {inWords(now().bytes)} on this device.
                  <Show when={now().free !== null}> About {inWords(now().free!)} are free for it.</Show>
                </p>
              </>
            )}
          </Show>
        </Show>
      </div>
      <Show when={found() && !isComplete()}>
        <p class="mt-3 text-base">The download starts by itself and continues when you are online. If it does not, start it here.</p>
        <button type="button" class="button mt-4 w-full" onClick={() => void update.download().catch(() => {})}>
          Download course
        </button>
      </Show>
      <Show when={found()}>
        {now => (
          <ul class="mt-6 divide-y divide-line border-y border-line">
            <For each={units}>
              {({ unit, lessons: own }, index) => {
                const level = () => now().levels[index()]!;
                return (
                  <li class="flex min-h-16 items-center gap-4 py-2">
                    <LevelSign unitId={unit.id} index={index()} isOn={level().lessons === own.length} />
                    <span class="flex-1 leading-snug">
                      {unit.metadata.title}
                      <span class="block text-base text-muted">
                        {level().lessons === own.length ? `${own.length} lessons, ${inWords(level().bytes)}` : `${level().lessons} of ${own.length} lessons`}
                      </span>
                    </span>
                    <Show when={level().lessons === own.length} fallback={<span class="text-base text-muted">Waiting</span>}>
                      <span class="flex items-center gap-1 text-base text-right-ink">
                        <Icon name="check" /> Offline
                      </span>
                    </Show>
                  </li>
                );
              }}
            </For>
          </ul>
        )}
      </Show>
    </>
  );
}
