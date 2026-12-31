/**
 * Opens the built app in Safari on a simulated iPhone, goes through it, and takes pictures: node scripts/iphone.mjs <folder>
 * Needs macOS with Xcode, so .github/workflows/iphone.yml runs it. A simulator is not an iPhone: speed, storage limits and touch differ.
 */
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';

const out = process.argv[2] ?? 'iphone';
mkdirSync(out, { recursive: true });
const PORT = 4195;
const app = `http://localhost:${PORT}`;
const simctl = (...args) => execFileSync('xcrun', ['simctl', ...args], { encoding: 'utf8' });

const phones = Object.values(JSON.parse(simctl('list', 'devices', 'available', '--json')).devices).flat().filter(({ name }) => /^iPhone \d+/.test(name));
const phone = phones.find(({ name }) => !/Plus|Max|Pro|e$/.test(name)) ?? phones[0];
if (!phone) throw new Error('There is no simulated iPhone on this machine');
console.log(`Simulator: ${phone.name}`);
simctl('bootstatus', phone.udid, '-b');

const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'inherit', detached: true });
const driver = spawn('safaridriver', ['--port', '4444'], { stdio: 'inherit' });
const problems = [];
let session;

/** One command of the WebDriver protocol. */
async function send(method, path, body) {
  const answer = await fetch(`http://localhost:4444${path}`, { method, ...(body && { body: JSON.stringify(body), headers: { 'content-type': 'application/json' } }) });
  const { value } = await answer.json();
  if (!answer.ok) throw new Error(`${method} ${path}: ${value?.message ?? answer.status}`);
  return value;
}
const run = (script, ...args) => send('POST', `/session/${session}/execute/sync`, { script, args });
const until = async (what, script, seconds = 30) => {
  for (let tries = 0; tries < seconds * 2; tries++) {
    if (await run(`return ${script}`)) return;
    await wait(500);
  }
  problems.push(`${what} did not come within ${seconds} s`);
};
const open = async path => {
  await send('POST', `/session/${session}/url`, { url: app + path });
  await until(`${path}: a heading`, `Boolean(document.querySelector('h1')) && !document.querySelector('#first')`);
  await wait(1500);
};
const tap = async selector => {
  const element = Object.values(await send('POST', `/session/${session}/element`, { using: 'css selector', value: selector }))[0];
  await send('POST', `/session/${session}/element/${element}/click`, {});
  await wait(600);
};
let count = 0;
const photograph = async name => {
  simctl('io', phone.udid, 'screenshot', '--type=jpeg', `${out}/${String(++count).padStart(2, '0')}-${name}.jpg`);
  const page = await run('return { h1: document.querySelector("h1")?.textContent, width: innerWidth, height: innerHeight, content: document.documentElement.scrollWidth, still: document.documentElement.dataset.still ?? null }');
  console.log(name, JSON.stringify(page));
  if (page.content > page.width) problems.push(`${name}: the page is wider than the screen`);
};

try {
  for (let tries = 0; !session; tries++) {
    try {
      const made = await send('POST', '/session', { capabilities: { alwaysMatch: { browserName: 'Safari', platformName: 'iOS', 'safari:useSimulator': true, 'safari:deviceUDID': phone.udid } } });
      session = made.sessionId;
    } catch (error) {
      if (tries > 20) throw error;
      await wait(3000);
    }
  }
  // Safari shows a tip of its own over the page. The first tap closes it.
  await open('/');
  await tap('h1');
  for (const theme of ['dark', 'light']) {
    simctl('ui', phone.udid, 'appearance', theme);
    await open('/');
    await run(`localStorage.setItem('ai-math-quest-theme', '${theme}')`);
    await open('/');
    await photograph(`${theme}-today`);
    for (const [name, path] of [['course', '/course'], ['lesson', '/lesson/steps-to-the-right'], ['lab-attention', '/lab/attention'], ['lab-vectors', '/lab/vectors'], ['settings', '/settings'], ['install', '/install']]) {
      await open(path);
      await photograph(`${theme}-${name}`);
    }
  }
  await open('/lesson/review-numbers');
  await photograph('question');
  await tap('main label, main [role=radio], main button.choice');
  await tap('[data-testid=main-button]');
  await photograph('answered');

  await open('/settings/downloads');
  await run(`[...document.querySelectorAll('button')].find(button => button.textContent.startsWith('Download for offline use'))?.click()`);
  await until('the download', `document.querySelector('main').textContent.includes('Ready to use offline')`, 90);
  await photograph('downloaded');
  // Without the server, only the service worker can answer.
  process.kill(-server.pid);
  await wait(1000);
  await open('/lesson/three-views');
  await photograph('offline-lesson');
} catch (error) {
  problems.push(String(error));
  simctl('io', phone.udid, 'screenshot', '--type=jpeg', `${out}/99-where-it-stopped.jpg`);
} finally {
  if (session) await send('DELETE', `/session/${session}`).catch(() => {});
  driver.kill();
  try {
    process.kill(-server.pid);
  } catch {
    // It was stopped already.
  }
}
writeFileSync(`${out}/problems.txt`, problems.join('\n'));
if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
