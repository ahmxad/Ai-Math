/** MOVEMENT. One idea: a formula is a machine. The course is one watch with 178 jewels; every lesson sets one, and the wheels really calculate. */
import { DONE, goalLeft, judge, lessons, level, next, U, V } from '../shared/content.ts';
import { el, keypad, loop, Spring, style, type MakeWorld, type Moment } from '../shared/kit.ts';

type C = CanvasRenderingContext2D;
/** Brushed steel, lit like a real watch part: a cone of light that turns with the brushing. */
function steel(c: C, r: number, tone: readonly [string, string], turns = 4) {
  const g = c.createConicGradient(0.6, 0, 0);
  for (let i = 0; i <= turns * 2; i++) g.addColorStop(i / (turns * 2), tone[i % 2]!);
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
}
const GOLD = ['#f6dba4', '#8a5f24'] as const, IRON = ['#e9edf2', '#6d7681'] as const, BLUE = ['#5d8dff', '#0c1f6e'] as const;
function sheet(size: number, draw: (c: C) => void, name = ''): HTMLCanvasElement {
  const k = Math.min(3, devicePixelRatio || 1) , canvas = el('canvas', { width: size * k, height: size * k, 'aria-hidden': 'true', class: name });
  canvas.style.cssText = `position:absolute;width:${size}px;height:${size}px;margin:${-size / 2}px`;
  const c = canvas.getContext('2d')!; c.scale(k, k); c.translate(size / 2, size / 2); draw(c); return canvas;
}
/** A wheel with exactly this many teeth, so that wheels in mesh turn at the true ratio. */
function wheel(teeth: number, module: number, tone: typeof GOLD | typeof IRON | typeof BLUE, spokes = 5) {
  const r = (teeth * module) / 2, out = r + module * 0.9, size = out * 2 + 4;
  return sheet(size, c => {
    c.beginPath();
    for (let i = 0; i < teeth; i++) for (const [o, d] of [[-0.27, r - module], [-0.17, out], [0.17, out], [0.27, r - module]] as const) c.lineTo(Math.cos(((i + o) / teeth) * 6.2832) * d, Math.sin(((i + o) / teeth) * 6.2832) * d);
    c.closePath(); c.save(); c.clip(); steel(c, out + 1, tone); c.restore(); c.strokeStyle = '#0008'; c.lineWidth = 0.7; c.stroke();
    c.globalCompositeOperation = 'destination-out';
    if (r > 20) for (let i = 0; i < spokes; i++) { const a = (i / spokes) * 6.2832, b = ((i + 1) / spokes) * 6.2832, s = 0.16; c.beginPath(); c.arc(0, 0, r * 0.76, a + s, b - s); c.arc(0, 0, r * 0.3, b - s * 2.2, a + s * 2.2, true); c.closePath(); c.fill(); }
    c.globalCompositeOperation = 'source-over'; c.strokeStyle = '#fff6'; c.lineWidth = 0.6; for (const q of [0.8, 0.26]) { c.beginPath(); c.arc(0, 0, r * q, 0, 7); c.stroke(); }
    jewel(c, 0, 0, Math.max(3.2, r * 0.12), true);
  });
}
function jewel(c: C, x: number, y: number, r: number, set: boolean) {
  c.save(); c.translate(x, y); steel(c, r * 1.5, GOLD, 3); c.fillStyle = '#1a0308'; c.beginPath(); c.arc(0, 0, r * 1.15, 0, 7); c.fill();
  if (set) { const g = c.createRadialGradient(-r * 0.3, -r * 0.4, 0, 0, 0, r * 1.1); g.addColorStop(0, '#ffb3c0'); g.addColorStop(0.25, '#ff2a55'); g.addColorStop(0.75, '#a3002c'); g.addColorStop(1, '#ff5577'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-r * 0.35, -r * 0.4, r * 0.18, 0, 7); c.fill(); }
  c.restore();
}

export const make: MakeWorld = (stage, go) => {
  const off = style(`
  .mov{position:absolute;inset:0;background:#15171b;color:#eef0f3;font:500 17px/1.35 Hanken,sans-serif}
  .mov section{position:absolute;inset:0;opacity:0;visibility:hidden;transition:opacity .35s;pointer-events:none}.mov section>*{pointer-events:auto}
  .mov[data-at=today] .t,.mov[data-at=level] .l,.mov[data-at=lesson] .s{opacity:1;visibility:visible}
  .mov h1{font:500 32px/1.06 Anybody,sans-serif;font-stretch:120%;letter-spacing:-.02em}
  .mov .works{position:absolute;inset:0;transform-origin:50% 38%;transition:transform 1s cubic-bezier(.6,0,.15,1)}
  .mov[data-at=level] .works{transform:scale(1.85) translate(4%,7%)}.mov[data-at=lesson] .works{transform:scale(5);opacity:0}
  .mov .foot{position:absolute;left:0;right:0;bottom:0;padding:16px 22px 26px}
  .mov .go{width:100%;height:60px;border-radius:30px;background:linear-gradient(100deg,#d8dde3,#fff 35%,#aab3bd 60%,#e8ecf0);color:#111;font:650 18px Anybody}
  .mov .key{height:50px;border-radius:25px;background:#292d34;font:500 21px Anybody}.mov .key:last-child{background:#c8103e;font-size:13px}.mov .keys{display:grid;grid-template-columns:repeat(6,1fr);gap:7px}
  .mov .plate{display:block;width:100%;min-height:52px;text-align:left;border-top:1px solid #fff3;font-weight:650}.mov .plate small{float:right;font-weight:400;font-size:15px;color:#c5cbd3}
  .mov .x{position:absolute;right:6px;top:6px;width:48px;height:48px;font-size:27px;z-index:3}`);
  const w = Math.min(480, stage.clientWidth), h = stage.clientHeight;
  const works = el('div', { class: 'works' }), spins: [HTMLCanvasElement, number][] = [];
  const at = (canvas: HTMLCanvasElement, x: number, y: number, speed = 0) => { canvas.style.left = `${x}px`; canvas.style.top = `${y}px`; works.append(canvas); if (speed) spins.push([canvas, speed]); return canvas; };
  const R = w * 0.47, cx = w / 2, cy = h * 0.38;
  at(sheet(R * 2 + 8, c => {
    steel(c, R + 3, IRON, 7); c.fillStyle = '#1c1f25'; c.beginPath(); c.arc(0, 0, R - 24, 0, 7); c.fill(); c.save(); c.clip();
    for (let i = -20; i < 20; i++) { const g = c.createLinearGradient(i * 18, 0, i * 18 + 18, 0); g.addColorStop(0, '#363b44'); g.addColorStop(0.55, '#20232a'); g.addColorStop(1, '#454b56'); c.save(); c.rotate(-0.6); c.fillStyle = g; c.fillRect(i * 18, -R, 18, R * 2); c.restore(); } c.restore();
    lessons.forEach((_, i) => { const a = (i / 178) * 6.2832 - 1.5708, ring = R - 6 - (i % 2) * 9; jewel(c, Math.cos(a) * ring, Math.sin(a) * ring, i === DONE ? 4.4 : 2.7, i < DONE); });
  }), cx, cy);
  // One train of wheels in mesh: the distance between two axles is half the sum of their teeth.
  const m = w / 96, train = [[36, 0.5, 0, GOLD], [12, 0, 2.4, IRON], [30, 0, 0.9, GOLD], [10, 0, -0.35, IRON], [24, 0, -1.5, GOLD], [15, 0, -2.75, IRON]] as const;
  let x = cx - w * 0.17, y = cy + w * 0.05, speed = 0.12, last = 0;
  train.forEach(([teeth, , angle, tone], i) => {
    if (i) { const d = ((last + teeth) * m) / 2; x += Math.cos(angle - 1.2) * d; y += Math.sin(angle - 1.2) * d; speed *= -last / teeth; }
    last = teeth; at(wheel(teeth, m, tone), x, y, speed);
  });
  const balance = at(sheet(w * 0.34, c => { c.lineWidth = 5; c.strokeStyle = '#e8c98c'; c.beginPath(); c.arc(0, 0, w * 0.15, 0, 7); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(-w * 0.15, 0); c.lineTo(w * 0.15, 0); c.stroke(); c.lineWidth = 0.9; c.strokeStyle = '#7fa8ff'; c.beginPath(); for (let a = 0; a < 38; a += 0.1) c.lineTo(Math.cos(a) * a * w * 0.0029, Math.sin(a) * a * w * 0.0029); c.stroke(); jewel(c, 0, 0, 5, true); }), cx + w * 0.17, cy + w * 0.19);

  // The lesson: two hands turn one wheel after another. A scale of 0 to 30 adds them.
  const say = el('p', { role: 'status', style: 'min-height:70px' }, 'The red crank turns 3 marks, once. The blue crank turns 2 marks, five times. Where does the hand stop?');
  const answer = el('output', { 'aria-label': 'Your answer', style: 'display:block;height:50px;text-align:center;font:500 42px/1 Anybody' }, '');
  const dial = w * 0.84, needle = new Spring(0, 16), hand = sheet(dial, c => { const g = c.createLinearGradient(-3, 0, 3, 0); g.addColorStop(0, '#9fbcff'); g.addColorStop(0.5, '#1c3fd0'); g.addColorStop(1, '#0b1b66'); c.fillStyle = g; c.beginPath(); c.moveTo(-4, 26); c.lineTo(4, 26); c.lineTo(1.2, -dial * 0.38); c.lineTo(-1.2, -dial * 0.38); c.fill(); jewel(c, 0, 0, 7, true); });
  const arcs = sheet(dial, () => {}), face = sheet(dial, c => {
    steel(c, dial / 2 - 1, IRON, 6); c.fillStyle = '#f4f3ef'; c.beginPath(); c.arc(0, 0, dial / 2 - 9, 0, 7); c.fill();
    c.strokeStyle = '#1a1c2020'; for (let i = 0; i < 60; i++) { c.beginPath(); c.ellipse(0, 0, dial * 0.24, dial * 0.1, (i / 60) * 3.1416, 0, 7); c.lineWidth = 0.5; c.stroke(); }
    c.fillStyle = '#15171b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '500 17px Anybody';
    for (let i = 0; i < 20; i++) { c.save(); c.rotate((i / 20) * 6.2832); c.fillRect(-1, -dial / 2 + 14, 2, i % 5 ? 8 : 14); c.translate(0, -dial / 2 + 38); c.rotate((-i / 20) * 6.2832); c.fillText(String(i), 0, 0); c.restore(); }
  });
  function sweep(parts: readonly (readonly [number, number, string])[]) {
    const c = arcs.getContext('2d')!; c.clearRect(-dial, -dial, dial * 2, dial * 2); let from = 0;
    for (const [size, times, colour] of parts) for (let i = 0; i < times; i++) { c.strokeStyle = colour; c.lineWidth = 13; c.beginPath(); c.arc(0, 0, dial * 0.31, (from / 20) * 6.2832 - 1.5708 + 0.012, ((from + size) / 20) * 6.2832 - 1.5708 - 0.012); c.stroke(); from += size; }
    needle.value = 0; needle.target = from;
  }
  const watch = el('div', { style: `position:absolute;left:50%;top:${h * 0.355}px` }, face, arcs, hand);
  for (const part of [face, arcs, hand]) part.style.left = part.style.top = '0';
  const root = el('div', { class: 'mov' }, works,
    el('section', { class: 't' }, el('div', { class: 'foot' }, el('p', { style: 'color:#ff8aa3' }, `Jewel ${DONE + 1} of ${lessons.length}`), el('h1', { style: 'margin:4px 0 6px' }, next.title), el('p', {}, next.summary, ` ${goalLeft} jewels to the Attention paper. `, el('button', { style: 'text-decoration:underline;min-height:0', onclick: () => go('level') }, 'Look closer')), el('button', { class: 'go', style: 'margin-top:14px', onclick: () => go('lesson') }, `Set it, ${next.minutes} min`))),
    el('section', { class: 'l' }, el('button', { class: 'x', 'aria-label': 'Back', onclick: () => go('today') }, '×'), el('div', { class: 'foot', style: 'background:linear-gradient(#15171b00,#15171b 18%)' }, el('h1', { style: 'margin:40px 0 12px' }, level.title), ...level.parts.map(p => el('button', { class: 'plate', onclick: () => go('lesson') }, p.title, el('small', {}, `${p.lessons.filter(l => l.index < DONE).length}/${p.lessons.length}`))))),
    el('section', { class: 's' }, el('button', { class: 'x', 'aria-label': 'Close the lesson', onclick: () => go('today') }, '×'), el('h1', { style: 'position:absolute;left:22px;right:50px;top:26px;font-size:27px' }, 'What is ', el('span', { class: 'm' }, `[${U.join(', ')}] · [${V.join(', ')}]`), '?'), watch,
      el('div', { class: 'foot', style: 'padding:0 14px 18px' }, say, answer, keypad(t => { answer.textContent = t; }, value => { const { right, text, hint } = judge(value); say.textContent = right ? `That’s right. ${text}` : `Not yet. ${text} ${hint}`; if (right) sweep([[3, 1, '#d0103f'], [2, 5, '#1c3fd0']]); else if (value === 17) sweep([[3, 5, '#d0103f'], [2, 1, '#1c3fd0']]); }))));
  stage.append(root);
  let moment: Moment = 'today';
  const stop = loop((dt, time) => {
    if (moment !== 'lesson') { for (const [canvas, v] of spins) canvas.style.transform = `rotate(${v * (Math.floor(time * 5) / 5 + Math.min(1, (time % 0.2) * 14) * 0.2) * 1.6}rad)`; balance.style.transform = `rotate(${Math.sin(time * 7.85) * 2.2}rad)`; }
    else hand.style.transform = `rotate(${needle.step(dt) * 18}deg)`;
  });
  return { show(to) { moment = to; root.dataset.at = to; }, destroy() { stop(); off(); } };
};
