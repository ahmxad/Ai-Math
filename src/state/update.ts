import { createSignal } from 'solid-js';

/** A new version is stored on this device and waits. Nothing changes until the learner asks for it. */
const [isReady, setReady] = createSignal(false);
/** Another version answers this page now, because the learner updated in this tab or in another one. */
const [isReplaced, setReplaced] = createSignal(false);
let waiting: ServiceWorker | null = null;

export const update = {
  isReady,
  isReplaced,
  apply: () => waiting?.postMessage({ type: 'SKIP_WAITING' }),
};

/** Stores the app for offline use, and notices new versions. */
export async function keepOffline(): Promise<void> {
  const { serviceWorker } = navigator;
  if (!serviceWorker) return;
  let hadVersion = serviceWorker.controller !== null;
  serviceWorker.addEventListener('controllerchange', () => {
    // The very first version replaces nothing.
    if (hadVersion) setReplaced(true);
    hadVersion = true;
  });
  const base = import.meta.env.BASE_URL;
  const registration = await serviceWorker.register(`${base}sw.js`, { scope: base });
  const look = () => {
    waiting = registration.waiting;
    setReady(waiting !== null && serviceWorker.controller !== null);
  };
  look();
  registration.addEventListener('updatefound', () => registration.installing?.addEventListener('statechange', look));
  // An installed app can stay open for days.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') registration.update().catch(() => {});
  });
}
