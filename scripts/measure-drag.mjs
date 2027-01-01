/** How far the ball stays behind the finger. First `npm run build` and `npx vite preview --port 5195`, and unlock the phone.
 *  node scripts/measure-drag.mjs <phone|laptop|mobile> --port=5195 [--out=file.json] [--slow=1] [--graphics=auto] [--only=vectors,...] [--trace]
 *  A real drag in every instrument of the Lab, in a production build.
 *  phone: `adb input swipe`, so the touch goes through Android and Chrome. laptop: mouse in 1440 x 900. mobile: touch in 390 x 844 on the laptop.
 *  The phone is first tapped at 720, 1500 to find the page, so its screen needs to be larger than that.
 *  interval: between frames. delay: from the event to its handler. work: main thread for one frame. behind: how far the ball is behind the finger, in px and ms. */
import { execFileSync, spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const [where, ...args] = process.argv.slice(2), flag = (n, d) => args.find(a => a.startsWith(`--${n}=`))?.split('=')[1] ?? d;
const port = flag('port', '5195'), slow = Number(flag('slow', '1')), graphics = flag('graphics', 'auto'), trace = args.includes('--trace');
const wait = ms => new Promise(r => setTimeout(r, ms)), adb = (...a) => execFileSync('adb', a, { encoding: 'utf8' });
/** Which way to drag, in CSS px. Without a ball: what to tap instead. */
const DRAGS = { vectors: [90, 60], matrices: [70, -45], slopes: [140, 0], 'gradient-descent': [-140, 0], distributions: [70, 0], softmax: [0, 110], attention: null, transformer: null };
const only = flag('only', Object.keys(DRAGS).join(',')).split(',');
const WATCH = `(()=>{const n=window.__n={moves:[],frames:[],on:false,ball:null,taps:[]};
 const balls=()=>[...document.querySelectorAll('.lab-picture svg g[transform^="translate("]')].filter(g=>g.querySelector(':scope>circle[r="12"]:not(.lab-halo)'));
 const at=g=>{const m=g.getAttribute('transform').match(/-?[\\d.]+(?:e-?\\d+)?/g).map(Number),b=n.box;return[b.left+m[0],b.top+m[1]]};
 addEventListener('pointerdown',e=>{n.box=document.querySelector('.lab-picture svg')?.getBoundingClientRect();n.down=e.timeStamp;n.ball=null;if(!n.box)return;let l=60;for(const g of balls()){const[x,y]=at(g),d=Math.hypot(x-e.clientX,y-e.clientY);if(d<l){l=d;n.ball=g}}if(n.ball){const[x,y]=at(n.ball);n.off=[x-e.clientX,y-e.clientY]}},true);
 addEventListener('pointermove',e=>{if(!n.on||!e.buttons&&e.pointerType==='mouse')return;const now=performance.now();n.first??=now;n.moves.push([e.timeStamp,now-e.timeStamp,e.clientX,e.clientY])},true);
 addEventListener('click',e=>{n.first??=performance.now();n.tap=e.timeStamp},true);
 const c=new MessageChannel();let last=0;c.port1.onmessage=({data:t})=>{if(!n.on)return;const now=performance.now(),m=n.moves.at(-1);if(m&&n.ball&&!n.ball.isConnected){let l=1e9;for(const g of balls()){const[x,y]=at(g),d=Math.hypot(x-m[2],n.flat?0:y-m[3]);if(d<l){l=d;n.ball=g}}}const p=n.ball?.isConnected?at(n.ball):null;n.frames.push([t,t-last,now-Math.min(t,n.first??t),p?.[0],p?.[1],m?.[0],m?.[2],m?.[3],now]);if(n.tap){n.taps.push(now-n.tap);n.tap=0}n.first=null;last=t};
 (function f(t){c.port2.postMessage(t);requestAnimationFrame(f)})(0)})()`;
const q = (v, p) => { const s = [...v].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : NaN; }, r1 = v => Math.round(v * 10) / 10;
let send, run, swipe, tapAt, width, height, close, events = [];
if (where === 'phone') {
  adb('reverse', `tcp:${port}`, `tcp:${port}`); adb('forward', 'tcp:9334', 'localabstract:chrome_devtools_remote');
  adb('shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', `http://localhost:${port}/icon.svg?lag`, '-p', 'com.android.chrome'); await wait(2000);
  const tab = (await (await fetch('http://127.0.0.1:9334/json')).json()).find(t => t.url.includes(`:${port}/icon.svg?lag`)); if (!tab) throw new Error('no tab: is the phone unlocked?');
  const s = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(o => (s.onopen = o)); let id = 0; const open = new Map();
  s.onmessage = ({ data }) => { const m = JSON.parse(data); if (m.id) { open.get(m.id)(m.result ?? m); open.delete(m.id); } else if (m.method === 'Tracing.dataCollected') events.push(...m.params.value); else if (m.method === 'Runtime.exceptionThrown') console.log('ERROR', m.params.exceptionDetails.exception?.description?.slice(0, 300)); };
  send = (method, params = {}) => new Promise(done => { open.set(++id, done); s.send(JSON.stringify({ id, method, params })); });
  close = async () => { await fetch(`http://127.0.0.1:9334/json/close/${tab.id}`); };
} else {
  const { chromium } = await import('@playwright/test'); const mobile = where === 'mobile'; [width, height] = mobile ? [390, 844] : [1440, 900];
  const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=gl-egl', '--ignore-gpu-blocklist'] });
  const page = await (await browser.newContext({ viewport: { width, height }, deviceScaleFactor: mobile ? 3 : 1, hasTouch: mobile, isMobile: mobile })).newPage(); page.on('pageerror', e => console.log('ERROR', e.message));
  await page.goto(`http://localhost:${port}/icon.svg`); const cdp = await page.context().newCDPSession(page); send = (m, p = {}) => cdp.send(m, p); cdp.on('Tracing.dataCollected', ({ value }) => events.push(...value)); close = () => browser.close();
  const touch = (type, x, y) => mobile ? send('Input.dispatchTouchEvent', { type: { d: 'touchStart', m: 'touchMove', u: 'touchEnd' }[type], touchPoints: type === 'u' ? [] : [{ x, y }] }) : send('Input.dispatchMouseEvent', { type: { d: 'mousePressed', m: 'mouseMoved', u: 'mouseReleased' }[type], x, y, button: 'left', buttons: type === 'u' ? 0 : 1, clickCount: 1 });
  swipe = async (x, y, X, Y, ms) => { await touch('d', x, y); const t = performance.now(); for (let k = 0; k < 1;) { k = Math.min(1, (performance.now() - t) / ms); void touch('m', x + (X - x) * k, y + (Y - y) * k); await wait(4); } await touch('u', X, Y); };
  tapAt = async (x, y) => { await touch('d', x, y); await touch('u', x, y); };
}
run = async e => { const a = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (a.exceptionDetails) throw new Error(a.exceptionDetails.exception?.description); return a.result?.value; };
await send('Page.enable'); await send('Runtime.enable'); await send('Performance.enable'); await send('Network.enable'); await send('Network.setBypassServiceWorker', { bypass: true });
await run(`localStorage.setItem('ai-math-quest-theme','dark');localStorage.setItem('ai-math-quest-graphics','${graphics}');localStorage.removeItem('ai-math-quest-graphics-too-much')`);
await send('Page.addScriptToEvaluateOnNewDocument', { source: WATCH }); if (slow > 1) await send('Emulation.setCPUThrottlingRate', { rate: slow });
const metrics = async () => Object.fromEntries((await send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
let top = null; const rows = [];
if (where === 'phone') {
  // Where the page begins on the screen: one touch on an empty page tells it.
  await send('Page.navigate', { url: `http://localhost:${port}/settings` }); await wait(2500);
  await run(`addEventListener('pointerdown',e=>{window.__at=[e.clientX,e.clientY];e.stopPropagation()},true);addEventListener('click',e=>{e.preventDefault();e.stopPropagation()},true)`);
  adb('shell', 'input', 'tap', '720', '1500'); await wait(400); const [x, y] = await run('window.__at'); const dpr = await run('devicePixelRatio'); top = { k: dpr, x: 720 - x * dpr, y: 1500 - y * dpr };
  const real = (x, y) => [Math.round(x * top.k + top.x), Math.round(y * top.k + top.y)].map(String);
  swipe = async (x, y, X, Y, ms) => { const p = spawn('adb', ['shell', 'input', 'touchscreen', 'swipe', ...real(x, y), ...real(X, Y), String(ms)]); await new Promise(d => p.on('close', d)); };
  tapAt = async (x, y) => { adb('shell', 'input', 'tap', ...real(x, y)); };
}
for (const name of only) {
  await send('Page.navigate', { url: `http://localhost:${port}/lab/${name}` }); await wait(1500); await run(`document.querySelector('.lab')?.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));0`); await wait(name === 'transformer' ? 5000 : name === 'gradient-descent' ? 3500 : name === 'distributions' ? 2200 : 500);
  const drag = DRAGS[name];
  if (flag('css', '')) await run(`document.head.append(Object.assign(document.createElement('style'),{textContent:${JSON.stringify(args.find(a => a.startsWith('--css=')).slice(6))}}));0`);
  const spots = await run(`(()=>{const c=e=>{const b=e.getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2]};return {grab:[...document.querySelectorAll('[data-testid="drag-handle"]')].map(c),words:[...document.querySelectorAll('.lab-picture .lab-token')].map(c)}})()`);
  const from = spots.grab[name === 'softmax' ? 0 : spots.grab.length - 1];
  const before = await metrics(); await run('window.__n.on=true;window.__n.frames=[];window.__n.moves=[];window.__n.taps=[];0');
  if (trace) { events = []; await send('Tracing.start', { traceConfig: { includedCategories: ['devtools.timeline', 'cc', 'benchmark', 'viz'] }, transferMode: 'ReportEvents' }); }
  const began = Date.now(); let seconds;
  if (drag) for (let k = 0; k < 2; k++) { const at = k ? (await run(`(()=>[...document.querySelectorAll('[data-testid="drag-handle"]')].map(e=>{const b=e.getBoundingClientRect();return[b.left+24,b.top+24]}))()`))[name === 'softmax' ? 0 : spots.grab.length - 1] : from; const w = k ? -1 : 1; await swipe(...at, at[0] + w * drag[0], at[1] + w * drag[1], 900); await wait(150); }
  else for (let k = 0; k < 6; k++) { await tapAt(...spots.words[name === 'attention' ? [0, 1, 4, 6, 2, 3][k] : [0, 1][k % 2]]); await wait(250); }
  seconds = (Date.now() - began) / 1000;
  const n = await run('window.__n.on=false;({frames:window.__n.frames,moves:window.__n.moves,taps:window.__n.taps})'), after = await metrics();
  if (trace) { const done = new Promise(d => setTimeout(d, 2500)); await send('Tracing.end'); await done; const sum = {}; for (const e of events) if (e.ph === 'X' && e.dur) (sum[e.name] ??= []).push(e.dur / 1000); const line = Object.entries(sum).map(([k, v]) => [k, v.reduce((a, b) => a + b, 0), v.length, Math.max(...v)]).sort((a, b) => b[1] - a[1]).slice(0, 26); console.log(name, 'TRACE'); for (const [k, t, c, m] of line) console.log('   ', k.padEnd(44), `${r1(t)} ms in ${c}, longest ${r1(m)}`); }
  // Frames during which the finger was moving.
  const active = drag ? n.frames.filter(f => f[5] && f[0] - f[5] < 40 && f[3] !== undefined) : n.frames.slice(1);
  const speed = drag ? Math.hypot(...drag) / 900 : 1, way = f => { // where the finger is at the moment of this frame, along the last two events
    const own = n.moves.filter(m => m[0] <= f[5]).slice(-2); return own.length < 2 ? null : Math.hypot(drag[0] ? f[6] - f[3] : 0, drag[1] ? f[7] - f[4] : 0); };
  const behind = drag ? active.map(way).filter(v => v !== null) : [];
  const still = drag ? (() => { let c = 0; for (let k = 1; k < active.length; k++) if (active[k][5] !== active[k - 1][5] && Math.hypot(active[k][3] - active[k - 1][3], active[k][4] - active[k - 1][4]) < 0.01) c++; return Math.round((100 * c) / active.length); })() : NaN;
  const d = k => (after[k] - before[k]) * 1000, frames = after.Frames ? after.Frames - before.Frames : n.frames.length, per = v => r1(v / Math.max(1, active.length));
  const intervals = active.slice(1).map(f => f[1]).filter(v => v < 1000);
  const row = { name, frames: active.length, fps: Math.round(1000 / (intervals.reduce((a, b) => a + b, 0) / intervals.length)), p50: r1(q(intervals, 0.5)), p95: r1(q(intervals, 0.95)), max: r1(q(intervals, 1)), late: Math.round((100 * intervals.filter(v => v > q(intervals, 0.5) * 1.6).length) / intervals.length), delay50: r1(q(n.moves.map(m => m[1]), 0.5)), delay95: r1(q(n.moves.map(m => m[1]), 0.95)), work50: r1(q(active.map(f => f[2]), 0.5)), work95: r1(q(active.map(f => f[2]), 0.95)), behindPx: r1(q(behind, 0.5)), behindPx95: r1(q(behind, 0.95)), behindMs: r1(q(behind, 0.5) / speed), frozen: still, tap50: r1(q(n.taps, 0.5)), tapMax: r1(q(n.taps, 1)), script: per(d('ScriptDuration')), style: per(d('RecalcStyleDuration')), layout: per(d('LayoutDuration')), task: per(d('TaskDuration')), nodes: await run('document.querySelectorAll("*").length') };
  rows.push(row);
}
console.table(Object.fromEntries(rows.map(({ name, ...row }) => [name, row])));
if (flag('out')) writeFileSync(flag('out'), JSON.stringify(rows, null, 1));
await close(); process.exit(0);
