/** The build for GitHub Pages, at its real path and served the way GitHub does it: any other address gets 404.html with the status 404. */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname } from 'node:path';
import { isCourseFile, isLesson } from '../../src/services/course-files.ts';
import { test as base } from './test.ts';

export const BASE = '/Ai-Math/';
const NEW = 'dist-pages';
const TYPES: Readonly<Record<string, string>> = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json',
};

/** The version that was online before the course had a download button. `ONLINE` names a folder with the real one. Otherwise its service worker is imitated. */
const ONLINE = process.env.ONLINE;
const OLD_WORKER = (files: readonly string[]) => `
  const NAME = 'workbox-precache-v2-' + registration.scope;
  addEventListener('install', event => event.waitUntil(caches.open(NAME).then(cache => cache.addAll(${JSON.stringify(files)}))));
  addEventListener('activate', event => event.waitUntil(clients.claim()));
  addEventListener('message', event => event.data.type === 'SKIP_WAITING' && skipWaiting());
  addEventListener('fetch', event => event.respondWith(
    caches.match(event.request.mode === 'navigate' ? 'index.html' : event.request).then(kept => kept ?? fetch(event.request))));`;

const all = (folder: string) => ['index.html', 'manifest.webmanifest', ...readdirSync(`${folder}/assets`).map(name => `assets/${name}`)];
/** The first lesson of the course, and the program, have another name and so another content in the next version. */
export const CHANGED = 'assets/steps-to-the-right-';
const versionOf = (name: string) => name.match(/-([^/]{8})\.\w+$/)![1]!;
const names = existsSync(NEW) ? all(NEW) : [];
const swaps = names.filter(name => name.startsWith(CHANGED) || /assets\/index-.*\.js$/.test(name)).map(name => [versionOf(name), 'Version2'] as const);
const toNext = (text: string) => swaps.reduce((result, [from, to]) => result.replaceAll(from, to), text);

type Version = 'online' | 'now' | 'next';
type Trouble = 'gone' | 'hangs' | 'breaks';
export interface Site {
  readonly url: string;
  /** What is published. */
  version: Version;
  /** The files that were asked for, without the path. Empty it to look only at what follows. */
  asked: string[];
  /** What is wrong with a file. */
  trouble: (file: string) => Trouble | null;
  /** Milliseconds before a file of the course is sent. */
  delay: number;
  /** Whether a failed request was for a file that this server has harmed, or that is gone from the next version. For `allowed`, in tests that do so on purpose. */
  readonly isHarmed: (problem: string) => boolean;
  /** Every file of the published version that is no part of the app itself. */
  readonly course: () => string[];
}
export const lessonsIn = (files: readonly string[]) => files.filter(isLesson);

export const test = base.extend<{ site: Site }>({
  site: async ({ allowed }, use) => {
    // Every address of the app that is no file gets 404.html, which is the app, with the status 404. A name with a dot is a file and never allowed.
    allowed.push(problem => /^(404|console error: Failed to load resource: .* 404 .*) http:\/\/localhost:\d+\/Ai-Math\/[^.]*$/.test(problem));
    const harmed = new Set<string>();
    const folder = () => (site.version === 'online' && ONLINE) || NEW;
    const server = createServer((request, response) => {
      const { pathname } = new URL(request.url!, 'http://localhost');
      if (pathname === BASE.slice(0, -1)) return void response.writeHead(301, { location: BASE }).end();
      const wanted = pathname === BASE ? 'index.html' : pathname.slice(BASE.length);
      if (pathname.startsWith(BASE)) site.asked.push(wanted);
      const isNext = site.version === 'next';
      // The next version is made from this one: its new names lead to the same files, and the old names lead nowhere.
      const isOldName = isNext && swaps.some(([from]) => wanted.includes(from));
      const path = (isNext && names.find(name => toNext(name) === wanted)) || wanted;
      const isFile = pathname.startsWith(BASE) && !isOldName && existsSync(`${folder()}/${path}`) && statSync(`${folder()}/${path}`).isFile();
      if (isOldName) harmed.add(wanted);
      const trouble = site.trouble(wanted);
      if (trouble) harmed.add(wanted);
      if (trouble === 'hangs') return;
      if (trouble === 'breaks') return void response.destroy();
      const file = isFile && trouble !== 'gone' ? path : '404.html';
      let body: string | Buffer = readFileSync(`${folder()}/${file}`);
      if (site.version === 'online' && !ONLINE && file === 'sw.js') body = OLD_WORKER(all(NEW));
      if (isNext && /\.(html|js|json)$/.test(file)) body = toNext(String(body));
      if (isNext && file.endsWith('.html')) body = String(body).replace('<html ', '<html data-version="2" ');
      if (isNext && file === 'sw.js') body = String(body).replace(/("revision":")\w{3}/g, '$1new');
      const send = () => {
        // GitHub lets browsers keep a file for ten minutes.
        response.writeHead(file === '404.html' ? 404 : 200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'max-age=600' }).end(body);
      };
      if (site.delay > 0 && isCourseFile(wanted)) setTimeout(send, site.delay);
      else send();
    });
    await new Promise<void>(done => server.listen(0, 'localhost', done));
    const site: Site = {
      url: `http://localhost:${(server.address() as AddressInfo).port}${BASE}`,
      version: 'now',
      asked: [],
      trouble: () => null,
      delay: 0,
      isHarmed: problem => !problem.startsWith('uncaught') && [...harmed].some(file => problem.endsWith(`/${file}`)),
      course: () => (site.version === 'next' ? names.map(toNext) : all(folder())).filter(isCourseFile),
    };
    await use(site);
    server.closeAllConnections();
    server.close();
  },
});
