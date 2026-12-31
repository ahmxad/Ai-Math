/** Runs in the page. Returns raw facts and problems. Contrast is worked out from the computed colours on a canvas, up the tree of backgrounds. */
export const audit = () => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1;
  const c2 = cv.getContext('2d', { willReadFrequently: true })!;
  const memo = new Map<string, number[]>();
  const rgba = (css: string) => {
    if (memo.has(css)) return memo.get(css)!;
    c2.clearRect(0, 0, 1, 1); c2.fillStyle = '#000'; c2.fillStyle = css; c2.fillRect(0, 0, 1, 1);
    const d = c2.getImageData(0, 0, 1, 1).data; const out = [d[0]!, d[1]!, d[2]!, d[3]! / 255]; memo.set(css, out); return out;
  };
  const over = (a: number[], b: number[]) => [0, 1, 2].map(i => a[i]! * a[3]! + b[i]! * (1 - a[3]!)).concat(1);
  const lum = (c: number[]) => { const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * f(c[0]!) + 0.7152 * f(c[1]!) + 0.0722 * f(c[2]!); };
  const ratio = (a: number[], b: number[]) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };
  const ground = rgba(getComputedStyle(document.documentElement).backgroundColor);
  const backOf = (el: Element | null): { c: number[]; image: boolean } => {
    const layers: number[][] = []; let image = false;
    for (let e = el; e; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.backgroundImage !== 'none') image = true;
      const c = rgba(s.backgroundColor);
      if (c[3]! > 0) { layers.push(c); if (c[3]! >= 0.999) break; }
    }
    return { c: layers.reduceRight((b, a) => over(a, b), ground), image };
  };
  const visible = (el: Element) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 1.5 && r.height > 1.5 && s.visibility !== 'hidden' && (el as HTMLElement).checkVisibility?.() !== false; };
  const opacityOf = (el: Element) => { let o = 1; for (let e: Element | null = el; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); return o; };
  const nameOf = (el: Element): string => {
    const lab = el.getAttribute('aria-label'); if (lab) return lab;
    const ids = el.getAttribute('aria-labelledby'); if (ids) return ids.split(' ').map(i => document.getElementById(i)?.textContent).join(' ');
    if (el instanceof HTMLInputElement) return [...(el.labels ?? [])].map(l => textOf(l)).join(' ');
    return textOf(el);
  };
  const textOf = (n: Node): string => {
    if (n.nodeType === 3) return n.textContent ?? '';
    if (n instanceof Element) {
      if (n.getAttribute('aria-hidden') === 'true') return '';
      if (n.getAttribute('aria-label')) return ` ${n.getAttribute('aria-label')} `;
      if (n instanceof SVGElement) return '';
      const inline = getComputedStyle(n).display.startsWith('inline') ? '' : ' ';
      return inline + [...n.childNodes].map(textOf).join('') + inline;
    }
    return '';
  };
  const clean = (t: string) => t.replace(/\s+/g, ' ').trim();
  const problems: string[] = [];
  const heads = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(h => h.checkVisibility()).map(h => ({ l: Number(h.tagName[1]), t: clean(textOf(h)).slice(0, 60) }));
  if (heads.filter(h => h.l === 1).length !== 1) problems.push(`h1 count ${heads.filter(h => h.l === 1).length}`);
  heads.forEach((h, i) => { if (i > 0 && h.l > heads[i - 1]!.l + 1) problems.push(`heading jump ${heads[i - 1]!.l}→${h.l} at "${h.t}"`); });
  if (heads[0] && heads[0].l !== 1) problems.push(`first heading is h${heads[0].l} "${heads[0].t}"`);
  if (document.querySelectorAll('main').length !== 1) problems.push(`main count ${document.querySelectorAll('main').length}`);
  const ids = [...document.querySelectorAll('[id]')].map(e => e.id); ids.filter((x, i) => ids.indexOf(x) !== i).forEach(x => problems.push(`double id ${x}`));
  const targets: string[] = []; const names: string[] = [];
  const controls = [...document.querySelectorAll('a[href],button,input,summary,select,textarea,[role=button],[tabindex="0"]')].filter(e => (e as HTMLElement).checkVisibility());
  for (const el of controls) {
    const name = clean(nameOf(el)); names.push(`${el.tagName.toLowerCase()}:${name.slice(0, 110)}`);
    if (!name) problems.push(`no name: ${el.outerHTML.slice(0, 120)}`);
    const own = el instanceof HTMLInputElement && el.closest('label') ? el.closest('label')! : el;
    if (el.classList.contains('sr-only') && !el.closest('label')) continue;
    const r = own.getBoundingClientRect();
    if (r.width < 43.5 || r.height < 43.5) targets.push(`${Math.round(r.width * 10) / 10}x${Math.round(r.height * 10) / 10} ${el.tagName.toLowerCase()} "${name.slice(0, 50)}"`);
  }
  for (const l of document.querySelectorAll('ul,ol')) { const bad = [...l.children].filter(c => c.tagName !== 'LI'); if (bad.length) problems.push(`list child ${bad[0]!.tagName}`); }
  for (const i of document.querySelectorAll('[role=img]')) { if (!i.getAttribute('aria-label')) problems.push('img without name'); if (i.querySelector('a,button,input')) problems.push('control inside role=img'); }
  // Text contrast
  const low = new Map<string, string>();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement!; if (!n.textContent!.trim() || !visible(el) || el.closest('.sr-only,script,style,noscript')) continue;
    const s = getComputedStyle(el); const { c: bg, image } = backOf(el);
    const col = rgba(el instanceof SVGElement ? s.fill : s.color); const o = opacityOf(el);
    const fg = over([col[0]!, col[1]!, col[2]!, col[3]! * o], bg);
    const size = parseFloat(s.fontSize); const large = size >= 24 || (size >= 18.66 && Number(s.fontWeight) >= 700);
    const r = ratio(fg, bg); const need = large ? 3 : 4.5;
    if (r < need) { const dis = el.closest(':disabled') ? ' DISABLED' : ''; low.set(`${el.tagName}.${String(el.className instanceof SVGAnimatedString ? '' : el.className).slice(0, 40)}|${s.color}`, `${r.toFixed(2)} "${n.textContent!.trim().slice(0, 40)}" ${size}px${dis}${image ? ' (image behind)' : ''}`); }
  }
  // placeholder and control edges
  const edges = new Map<string, string>();
  for (const el of document.querySelectorAll('input:not([type=range]):not(.sr-only):not(.opacity-0),.token,.choice,.button,.segment,.symbol-tabs button,.icon-button')) {
    if (!visible(el)) continue;
    const s = getComputedStyle(el); const out = backOf(el.parentElement).c; const own = over(rgba(s.backgroundColor), out);
    const border = parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== 'none' ? ratio(over(rgba(s.borderTopColor), out), out) : 0;
    const shadow = /(rgba?|oklab|oklch|color|light-dark)\([^)]*\)/.exec(s.boxShadow)?.[0]; const sh = shadow ? ratio(over(rgba(shadow), out), out) : 0;
    const best = Math.max(border, sh, ratio(own, out));
    if (best < 3) edges.set(String(el.className).slice(0, 50), `${best.toFixed(2)} ${el.tagName} "${clean(nameOf(el)).slice(0, 30)}"${el.matches(':disabled') ? ' DISABLED' : ''}`);
    if (el instanceof HTMLInputElement && el.placeholder) { const p = getComputedStyle(el, '::placeholder'); const r = ratio(over([...rgba(p.color).slice(0, 3), rgba(p.color)[3]! * Number(p.opacity)], own), own); if (r < 4.5) problems.push(`placeholder ${r.toFixed(2)}`); else edges.set(`placeholder ok`, r.toFixed(2)); }
  }
  const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (wide > 0) problems.push(`page is ${wide}px wider than the screen`);
  const cut: string[] = [];
  for (const el of document.querySelectorAll('main *, footer *, header *, nav *')) {
    const s = getComputedStyle(el); if (!visible(el) || el.closest('.sr-only')) continue;
    if ((s.overflowX === 'auto' || s.overflowX === 'scroll') && el.scrollWidth > el.clientWidth + 1) cut.push(`scroll-x ${el.scrollWidth}>${el.clientWidth} ${el.className?.toString().slice(0, 40)} "${clean(textOf(el)).slice(0, 40)}"`);
    if (s.overflowY === 'hidden' && s.overflowX !== 'auto' && el.scrollHeight > el.clientHeight + 2 && !(el instanceof SVGElement)) cut.push(`cut-y ${el.scrollHeight}>${el.clientHeight} ${el.className?.toString().slice(0, 40)} "${clean(textOf(el)).slice(0, 40)}"`);
  }
  const land = [...document.querySelectorAll('header,nav,main,footer,aside,[role=region]')].map(e => `${e.tagName.toLowerCase()}${e.getAttribute('aria-label') ? `(${e.getAttribute('aria-label')})` : ''}`);
  return { title: document.title, heads: heads.map(h => `${h.l} ${h.t}`), land, problems, targets, low: [...low.values()], edges: [...edges.values()], cut, names, active: `${document.activeElement?.tagName}:${document.activeElement?.textContent?.slice(0, 40)}` };
};
