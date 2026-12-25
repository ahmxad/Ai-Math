/** LINE. One idea: it is one line. The number line of the first lesson never ends; it bends into every curve, picture and sign of the course. */
import { DONE, goalLeft, judge, levels, level, lessons, next, U, V } from '../shared/content.ts';
import { clamp, el, ease, keypad, loop, mix, style, type MakeWorld, type Moment } from '../shared/kit.ts';

const N = 1600;
type Path = (t: number) => readonly [number, number, number];
export const make: MakeWorld = (stage, go) => {
  const off = style(`
  .lin{position:absolute;inset:0;background:#f23a1d;color:#fff;font:500 18px/1.35 Familjen,sans-serif}
  .lin section{position:absolute;inset:0;opacity:0;visibility:hidden;transition:opacity .3s;pointer-events:none}.lin section>*{pointer-events:auto}
  .lin[data-at=today] .t,.lin[data-at=level] .l,.lin[data-at=lesson] .s{opacity:1;visibility:visible}
  .lin h1{font:600 48px/.96 Familjen,sans-serif;letter-spacing:-.045em}
  .lin .go{position:absolute;left:24px;bottom:30px;font:700 27px Familjen;min-height:60px}
  .lin .stop{position:absolute;right:24px;width:56%;text-align:left;min-height:48px;font-weight:700;font-size:20px;line-height:1.1}.lin .stop small{display:block;font-weight:500;font-size:15px}
  .lin .keys{display:grid;grid-template-columns:repeat(6,1fr)}.lin .key{height:54px;font:600 25px Familjen}.lin .key:last-child{font-size:17px;text-decoration:underline}
  .lin .x{position:absolute;right:8px;top:8px;width:48px;height:48px;font-size:28px;z-index:1}`);
  const say = el('p', { role: 'status', style: 'min-height:74px' }, 'Walk along the line: 3, once. Then 2, five times. Where do you stop?');
  const answer = el('output', { 'aria-label': 'Your answer', style: 'display:block;height:62px;font:600 60px/1 Familjen;letter-spacing:-.04em' }, '');
  let walk = 0;
  const root = el('div', { class: 'lin' },
    el('section', { class: 't' }, el('h1', { style: 'position:absolute;left:24px;right:24px;top:30px' }, next.title), el('p', { style: 'position:absolute;left:24px;right:24px;bottom:112px' }, `${next.summary} The dot is you. ${goalLeft} lessons further, the line writes the Attention formula. `, el('button', { onclick: () => go('level'), style: 'text-decoration:underline;min-height:0' }, 'Follow it')), el('button', { class: 'go', onclick: () => go('lesson') }, `Go on, ${next.minutes} min →`)),
    el('section', { class: 'l' }, el('button', { class: 'x', 'aria-label': 'Back', onclick: () => go('today') }, '×'), el('h1', { style: 'position:absolute;left:24px;right:60px;top:30px;font-size:38px' }, level.title), ...level.parts.map((p, i) => el('button', { class: 'stop', style: `top:${24 + i * 18.5}%`, onclick: () => go('lesson') }, p.title, el('small', {}, p.about)))),
    el('section', { class: 's' }, el('button', { class: 'x', 'aria-label': 'Close the lesson', onclick: () => go('today') }, '×'), el('h1', { style: 'position:absolute;left:24px;right:50px;top:30px;font-size:40px' }, 'What is ', el('span', { class: 'm', style: 'white-space:nowrap' }, `[${U.join(', ')}] · [${V.join(', ')}]`), '?'),
      el('div', { style: 'position:absolute;left:20px;right:20px;bottom:18px' }, say, answer, keypad(t => { answer.textContent = t; }, value => { const { right, text, hint } = judge(value); say.textContent = right ? `That’s right. ${text}` : `Not yet. ${text} ${hint}`; walk = right ? 1 : value === 17 ? 2 : 3; to(shapes.lesson); }))));
  stage.append(root);
  const canvas = el('canvas', { class: 'fill', 'aria-hidden': 'true' }); root.prepend(canvas);
  const c = canvas.getContext('2d')!;
  const w = () => root.clientWidth, h = () => root.clientHeight;
  const knots: [number, number, number, string][] = [];
  const shapes: Record<Moment, () => Path> = {
    // The whole course from left to right: straight, steep, spiral, bell, valley, waves. One continuous formula for each level.
    today: () => t => {
      const x = t * 8, i = Math.min(7, Math.floor(x)), f = x - i, a = f * 6.2832;
      const y = [0, 0.5 * f * f * 2 * (1 - smooth(f, 0.72, 1)), 0, Math.exp(-((f - 0.5) ** 2) * 60), -0.7 * Math.sin(f * 3.1416) ** 2, Math.sin(a * 3) * (1 - f) * 0.6 * smooth(f, 0, 0.1), Math.sin(a * 4) * Math.sin(f * 3.1416) * 0.8, 0][i]!;
      const loop = i === 2 ? [Math.sin(a) * 0.32, (1 - Math.cos(a)) * 0.42] : i === 7 ? [Math.sin(a * 2) * 0.2, (1 - Math.cos(a * 2)) * 0.2] : [0, 0];
      const row = Math.floor(i / 2), down = [0, 1, 2, 3][row]!, u = i % 2 ? f + 1 : f, dir = row % 2 ? -1 : 1;
      const px = 0.5 + dir * ((u + loop[0]! ) / 2 - 0.5) * 0.78, turn = 0;
      return [px * w(), h() * (0.29 + down * 0.135 - (y + loop[1]!) * 0.075) + turn, 5 + (x * 22.25 < DONE ? 5 : 0)];
    },
    level: () => t => {
      const y = t, k = Math.min(3, Math.floor(clamp((y - 0.12) / 0.84) * 4)), f = clamp((y - 0.12) / 0.84) * 4 - k, s = Math.sin(f * 3.1416), a = f * 6.2832;
      const bump = [s * 0.24 * (f < 0.5 ? 1 : 1), Math.sin(a) * 0.12 * s + s * 0.08, (f * 5 % 1 < 0.5 ? 0.2 : 0) * smooth(f, 0.05, 0.12) * (1 - smooth(f, 0.88, 0.95)), Math.sin(a * 2) * 0.13 * s + 0.06 * s][k]!;
      return [w() * (0.11 + bump), h() * (-0.02 + y * 1.04), t * 21 * 1 < 5 + 2 ? 10 : 5];
    },
    lesson: () => {
      const jumps = walk === 2 ? [3, 3, 3, 3, 3, 2] : [3, 2, 2, 2, 2, 2], unit = (w() - 56) / 18, base = h() * 0.42;
      return t => { let s = t * (jumps.length + 0.0), i = Math.min(jumps.length - 1, Math.floor(s)); s -= i; const from = jumps.slice(0, i).reduce((a, b) => a + b, 0), size = jumps[i]!; if (!walk) return [mix(-10, w() + 10, t), base, 6]; return [28 + (from + size * (0.5 - Math.cos(s * 3.1416) / 2)) * unit, base - Math.sin(s * 3.1416) * size * unit * 0.95, 8]; };
    },
  };
  const smooth = (x: number, a: number, b: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const now = new Float32Array(N * 3), from = new Float32Array(N * 3), goal = new Float32Array(N * 3);
  let at = 1, moment: Moment = 'today';
  function to(make: () => Path) { const path = make(); from.set(now); for (let i = 0; i < N; i++) goal.set(path(i / (N - 1)), i * 3); at = 0; }
  const stop = loop((dt, time) => {
    const k = Math.min(3, devicePixelRatio); if (canvas.width !== Math.round(w() * k)) { canvas.width = Math.round(w() * k); canvas.height = Math.round(h() * k); }
    at = Math.min(1, at + dt / 1.1); const e = ease(at);
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, w(), h()); c.strokeStyle = '#fff'; c.lineCap = c.lineJoin = 'round';
    for (let i = 0; i < N; i++) { const a = i * 3, d = clamp(e * 1.6 - (i / N) * 0.6); for (let j = 0; j < 3; j++) now[a + j] = mix(from[a + j]!, goal[a + j]!, d); now[a + 1]! += Math.sin(d * 3.1416) * Math.sin(i / 60 + time * 3) * 22; }
    for (let i = 0; i < N - 1; i += 40) { c.lineWidth = now[(i + 20) * 3 + 2]!; c.beginPath(); for (let j = i; j <= Math.min(N - 1, i + 40); j++) c.lineTo(now[j * 3]!, now[j * 3 + 1]!); c.stroke(); }
    if (moment === 'today' && at === 1) { const i = Math.round((DONE / lessons.length) * 0 + ((2 + 5 / 21) / 8) * N) * 3; c.fillStyle = '#111'; c.beginPath(); c.arc(now[i]!, now[i + 1]!, 15 + Math.sin(time * 3) * 2, 0, 7); c.fill(); }
    if (moment === 'lesson') { const unit = (w() - 56) / 18, base = h() * 0.42; c.fillStyle = '#fff'; c.font = '600 14px Familjen'; c.textAlign = 'center'; for (let i = 0; i <= 18; i++) { c.fillRect(27 + i * unit, base - 7, 2, 14); if (i % 3 === 0 || i === (walk === 2 ? 17 : walk === 1 ? 13 : -1)) c.fillText(String(i), 28 + i * unit, base + 28); } c.fillRect(0, base - 1, w(), 2); if (walk) { c.fillStyle = '#111'; c.beginPath(); c.arc(28 + (walk === 2 ? 17 : 13) * unit * ease(at), base, 12, 0, 7); c.fill(); } }
  });
  void knots; void levels;
  return { show(m) { moment = m; if (m !== 'lesson') walk = 0; root.dataset.at = m; to(shapes[m]); }, destroy() { stop(); off(); } };
};
