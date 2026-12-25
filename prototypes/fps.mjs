/**
 * Measures worlds in the real Chrome of a phone on USB: node prototypes/fps.mjs <world>... [--shots=<folder>]
 * Needs `npx vite prototypes`. Opens one tab of its own and closes it again; it touches no other tab.
 */
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const args = process.argv.slice(2), worlds = args.filter(a => !a.startsWith('--')), shots = args.find(a => a.startsWith('--shots='))?.slice(8);
const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8' });
const wait = ms => new Promise(done => setTimeout(done, ms));
adb('reverse', 'tcp:4200', 'tcp:4200');
adb('forward', 'tcp:9333', 'localabstract:chrome_devtools_remote');
adb('shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', 'http://localhost:4200/#none', '-p', 'com.android.chrome');
await wait(2500);
const tab = (await (await fetch('http://127.0.0.1:9333/json')).json()).find(t => t.url.startsWith('http://localhost:4200'));
if (!tab) throw new Error('The tab did not open: is the phone unlocked?');
const socket = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise(open => { socket.onopen = open; });
let id = 0, broken = false; const open = new Map();
socket.onmessage = ({ data }) => { const m = JSON.parse(data); if (m.id) { open.get(m.id)(m.result ?? m); open.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') broken = true, console.log('ERROR', m.params.exceptionDetails.exception?.description?.slice(0, 300)); };
const send = (method, params = {}) => new Promise(done => { open.set(++id, done); socket.send(JSON.stringify({ id, method, params })); });
const run = async expression => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.value;
await send('Runtime.enable');
console.log(await run('`${innerWidth}x${innerHeight} at ${devicePixelRatio}, ${document.visibilityState}`'));
for (const world of worlds) for (const moment of ['today', 'level', 'lesson']) {
  await run(`location.hash='${world}/${moment}'`);
  await wait(1700);
  // Two seconds of frames after everything has settled; the slowest one in a hundred says whether it stutters.
  const t = await run(`new Promise(done=>{const t=[];let l=performance.now(),e=l+2000;(function f(n){t.push(n-l);l=n;n<e?requestAnimationFrame(f):done(t.slice(2).sort((a,b)=>a-b))})(l)})`);
  console.log(world.padEnd(10), moment.padEnd(7), `${(1000 * t.length / t.reduce((a, b) => a + b)).toFixed(0)} fps, slowest 1%: ${t[Math.floor(t.length * .99)].toFixed(1)} ms`);
  if (shots) writeFileSync(`${shots}/${world}-${moment}.png`, Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
}
await fetch(`http://127.0.0.1:9333/json/close/${tab.id}`);
adb('forward', '--remove', 'tcp:9333');
process.exit(broken ? 1 : 0); // A page that threw may be blank, and a blank page is always fast.
