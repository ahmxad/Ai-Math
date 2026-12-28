/** First `npm run build` and `npx vite preview --port 5192`, and unlock the phone.
 *  node scripts/measure-speed.mjs [full,simple,still] [--slow=1] [--port=5192]: speed and memory in the phone's Chrome, about 25 s for each mode.
 *  Frames: what the browser shows. Drawn: how often the live glass was drawn. Painted: how often the still picture was painted, and how long that took.
 *  Memory: a blank page first, then ours in the same tab, so that Chrome's own share can be taken away. */
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
const args = process.argv.slice(2), flag = (n, d) => args.find(a => a.startsWith(`--${n}=`))?.split('=')[1] ?? d, port = flag('port', '5192'), out = flag('out', 'reports/measure');
const modes = (args.find(a => !a.startsWith('--')) ?? 'full,simple,still').split(','), slow = Number(flag('slow', '1')); mkdirSync(out, { recursive: true });
const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8' }), wait = ms => new Promise(r => setTimeout(r, ms));
adb('reverse', `tcp:${port}`, `tcp:${port}`); adb('forward', 'tcp:9334', 'localabstract:chrome_devtools_remote');
const connect = async url => { const s = new WebSocket(url); await new Promise(o => (s.onopen = o)); let id = 0; const open = new Map(), errors = [];
  s.onmessage = ({ data }) => { const m = JSON.parse(data); if (m.id) { open.get(m.id)(m.result ?? m); open.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description?.slice(0, 200)); };
  const send = (method, params = {}) => new Promise(done => { open.set(++id, done); s.send(JSON.stringify({ id, method, params })); }); return { send, errors, run: async e => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.value }; };
const COUNT = `(()=>{const n=window.__n={frames:[],drawn:0,painted:[],live:0};let l=performance.now();(function f(t){n.frames.push(t-l);l=t;requestAnimationFrame(f)})(l);
 const d=WebGL2RenderingContext.prototype,e=d.bindFramebuffer;d.bindFramebuffer=function(t,b){if(b===null)n.drawn++;return e.apply(this,arguments)};
 const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k){if(k==='webgl2')n.live++;return g.apply(this,arguments)};
 const q=CanvasRenderingContext2D.prototype,s=q.drawImage;q.drawImage=function(i){if(i&&i.naturalWidth===900){const a=performance.now();queueMicrotask(()=>n.painted.push(Math.round(performance.now()-a)))}return s.apply(this,arguments)};})()`;
const rss = pid => Math.round(Number(adb('shell', `ps -o RSS= -p ${pid} || true`).trim()) / 1024);
const mem = pids => Object.fromEntries(pids.map(([kind, pid]) => { const t = adb('shell', `dumpsys meminfo ${pid}`), of = r => Math.round(Number(t.match(r)?.[1] ?? 0) / 1024); return [kind, { all: kind === 'page' ? rss(pid) : of(/TOTAL PSS:\s+(\d+)/), graphics: of(/Graphics:\s+(\d+)/), native: of(/Native Heap:\s+(\d+)/) }]; }));
for (const mode of modes) {
  adb('shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', `http://localhost:${port}/icon.svg?${mode}`, '-p', 'com.android.chrome'); await wait(1500);
  const tab = (await (await fetch('http://127.0.0.1:9334/json')).json()).find(t => t.url.includes(`:${port}/icon.svg?${mode}`)); if (!tab) throw new Error('no tab: is the phone unlocked?');
  const page = await connect(tab.webSocketDebuggerUrl); await page.send('Page.enable'); await page.send('Runtime.enable');
  await page.send('Network.enable'); await page.send('Network.setBypassServiceWorker', { bypass: true }); await page.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.run(`localStorage.setItem('ai-math-quest-theme','dark');localStorage.setItem('ai-math-quest-graphics','${mode}')`);
  // The renderer of this tab is the one that uses the processor while its page is busy.
  const names = adb('shell', 'ps -A -o PID,NAME').split('\n').map(l => l.trim().split(/\s+/)).filter(([, n]) => n?.includes('chrome'));
  const work = page.run('(()=>{const t=performance.now();while(performance.now()-t<2500);})()'); await wait(300);
  const busy = adb('shell', 'top -b -n 2 -d 1 -o PID,%CPU,ARGS | grep sandboxed').split('\n').map(l => l.trim().split(/\s+/)).sort((a, b) => Number(b[1]) - Number(a[1]))[0]?.[0]; await work;
  const gpu = names.find(([, n]) => n.includes('privileged_process'))?.[0];
  const pids = [['page', busy], ['gpu', gpu]].filter(([, id]) => id); 
  // Any page of the app costs tiles and scripts. The settings without glass show how much, so that the glass can be told apart.
  await page.send('Page.navigate', { url: `http://localhost:${port}/icon.svg` }); await wait(600); const blank = mem(pids);
  await page.send('Page.navigate', { url: `http://localhost:${port}/settings` }); await wait(2000); await page.send('HeapProfiler.collectGarbage'); const plain = mem(pids);
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: COUNT }); await page.send('Emulation.setCPUThrottlingRate', { rate: slow });
  await page.send('Page.navigate', { url: `http://localhost:${port}/course` }); await wait(mode === 'still' ? 3500 : 6000);
  const report = label => page.run(`(()=>{const n=window.__n,f=n.frames.splice(0),t=f.reduce((a,b)=>a+b,0),s=[...f].sort((a,b)=>b-a);const r={frames:Math.round(1000*f.length/t),longest:Math.round(s[0]),over50:f.filter(x=>x>50).length,drawn:Math.round(1000*n.drawn/t),painted:n.painted.splice(0).join(' ')};n.drawn=0;return '${label} '+JSON.stringify(r)})()`);
  await report(''); await wait(2500); console.log(mode, await report('rest  '));
  for (const to of ['/course/vectors', 'back', '/course/numbers', 'back', '/course/papers', 'back']) { await page.run(to === 'back' ? 'history.back()' : `document.querySelector('a[href="${to}"]').click()`); await wait(1100); }
  console.log(mode, await report('flight'), await page.run(`document.querySelector('.world').dataset.graphics+', WebGL asked for '+window.__n.live+' times, heap '+Math.round(performance.memory.usedJSHeapSize/1048576)+' MB'`), page.errors.join('; '));
  await page.send('HeapProfiler.collectGarbage'); await wait(500); const ours = mem(pids);
  for (const [kind] of pids) console.log(mode, 'memory', kind, `empty tab ${blank[kind].all}, app without glass ${plain[kind].all}, app with glass ${ours[kind].all} MB: ours ${ours[kind].all - blank[kind].all}, of which glass ${ours[kind].all - plain[kind].all}`);
  writeFileSync(`${out}/${mode}.png`, Buffer.from((await page.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  await fetch(`http://127.0.0.1:9334/json/close/${tab.id}`); await wait(1500);
}
process.exit(0);
