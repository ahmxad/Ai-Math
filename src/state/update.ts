import { createSignal } from 'solid-js';
import { isCourseFile } from '../services/course-files.ts';

/** A new version is stored on this device and waits. Nothing changes until the learner asks for it. */
const [isReady, setReady] = createSignal(false);
/** Another version answers this page now, because the learner updated in this tab or in another one. */
const [isReplaced, setReplaced] = createSignal(false);
let waiting: ServiceWorker | null = null;

const base = import.meta.env.BASE_URL;

export const update = {
  isReady,
  isReplaced,
  /** Asks now whether there is a new version, for example because a file of this one is gone. */
  look: async () => void (await (await navigator.serviceWorker?.getRegistration())?.update()),
  apply: () => waiting?.postMessage({ type: 'SKIP_WAITING' }),
};

/** Stores the app, so that it opens without a network, and notices new versions. Resolves when the service worker answers this page. */
export async function keepApp(): Promise<void> {
  const { serviceWorker } = navigator;
  if (!serviceWorker) return;
  let hadVersion = serviceWorker.controller !== null;
  const isServed = new Promise<void>(done => serviceWorker.addEventListener('controllerchange', () => done(), { once: true }));
  serviceWorker.addEventListener('controllerchange', () => {
    // The very first version replaces nothing.
    if (hadVersion) setReplaced(true);
    hadVersion = true;
  });
  const registration = await serviceWorker.register(`${base}sw.js`, { scope: base });
  const look = () => {
    waiting = registration.waiting;
    setReady(waiting !== null && serviceWorker.controller !== null);
  };
  const watch = () => registration.installing?.addEventListener('statechange', look);
  look();
  // The browser may have found a new version before this page began to listen.
  watch();
  registration.addEventListener('updatefound', watch);
  // An installed app can stay open for days.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') registration.update().catch(() => {});
  });
  // On the first visit there is no version yet.
  if (registration.active) return;
  const first = registration.installing;
  await Promise.race([isServed, new Promise<void>(done => first?.addEventListener('statechange', () => first.state === 'redundant' && done()))]);
  // It only stores what it is asked for from now on. So it is asked once more for what this page has used already, which the browser still has.
  const used = new Set(performance.getEntriesByType('resource').map(({ name }) => name).filter(isCourseFile));
  await Promise.all([...used].map(url => fetch(url).catch(() => {})));
}
