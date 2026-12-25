import { flush } from 'solid-js';
import { afterEach, expect, test, vi } from 'vitest';
import { inWords, readDownloads } from '../../src/services/downloads.ts';
import { fixtureCurriculum, fixtureLessons, renderApp, text } from './render-app.tsx';

/** A browser that keeps these files, each with ten bytes. */
const keep = (paths: string[]) =>
  vi.stubGlobal('caches', {
    keys: async () => ['app'],
    open: async () => ({ keys: async () => paths.map(path => ({ url: new URL(path, location.href).href })), match: async () => new Response('0123456789') }),
  });
const all = fixtureLessons.map(({ id }) => fixtureCurriculum.lessonFile(id));
const settle = async () => {
  for (let turn = 0; turn < 20; turn++) await new Promise(done => setTimeout(done));
  flush();
};
const main = () => document.querySelector('main')!.textContent;
afterEach(() => void vi.unstubAllGlobals());

test('counts what is really stored, for each level and in all', async () => {
  keep([...all.slice(1), '/font.woff2']);
  expect(await readDownloads(fixtureCurriculum)).toMatchObject({ levels: [{ lessons: 2, bytes: 20 }], bytes: 30 });
});

test('sizes are written for people', () => {
  expect([900, 552_000, 7_440_000, 10_700_000_000].map(inWords)).toEqual(['1 KB', '552 KB', '7.4 MB', '10.7 GB']);
});

test('a complete course says so, and offers nothing to press', async () => {
  keep(all);
  renderApp('/settings/downloads');
  await settle();
  expect(text('h1')).toBe('Downloads');
  expect(main()).toContain('The whole course works offline.');
  expect(document.querySelector('main button')).toBeNull();
});

test('an interrupted download says how far it is and can be started again', async () => {
  keep(all.slice(1));
  renderApp('/settings/downloads');
  await settle();
  expect(main()).toContain('2 of 3 lessons work offline.');
  expect(text('main button')).toBe('Download course');
});

test('a browser that cannot store files is told apart from one that is still loading', async () => {
  renderApp('/settings/downloads');
  await settle();
  expect(main()).toContain('This browser cannot store the course');
});
