import { flush } from 'solid-js';
import { afterEach, expect, test } from 'vitest';
import { keepApp, update } from '../../src/state/update.ts';

afterEach(() => void Reflect.deleteProperty(navigator, 'serviceWorker'));

test('a new version that the browser found before the app began to listen is offered too', async () => {
  const version = new EventTarget();
  const registration = Object.assign(new EventTarget(), { active: {}, installing: version, waiting: null as EventTarget | null });
  const serviceWorker = Object.assign(new EventTarget(), { controller: {}, register: async () => registration });
  Object.defineProperty(navigator, 'serviceWorker', { value: serviceWorker, configurable: true });
  await keepApp();
  expect(update.isReady()).toBe(false);

  registration.waiting = version;
  version.dispatchEvent(new Event('statechange'));
  flush();
  expect(update.isReady()).toBe(true);
});
