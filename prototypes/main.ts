import type { MakeWorld, Moment, World } from './shared/kit.ts';

const worlds = import.meta.glob<{ readonly make: MakeWorld }>('./worlds/*.ts');
const stage = document.querySelector<HTMLElement>('#stage')!;
const bar = document.querySelector<HTMLElement>('#switch')!;
/** The three that were rebuilt. The first nine can still be opened by their address, such as `#loom/today`. */
const FINAL = { cloth: 'Cloth', light: 'Light', tape: 'Tape' };
/** The theme that each world was designed in first. */
const NIGHT = { cloth: true, light: false, tape: false } as Record<string, boolean>;
let current: World | undefined;
let name = '';
let other = false;

function draw() {
  const [world = ''] = location.hash.slice(1).split('/');
  bar.hidden = !(world in FINAL) || location.search.includes('bare');
  bar.replaceChildren(...Object.entries(FINAL).map(([id, title]) => {
    const link = document.createElement('a');
    link.href = `#${id}/today`; link.textContent = title;
    if (id === world) link.setAttribute('aria-current', 'true');
    return link;
  }), Object.assign(document.createElement('button'), { textContent: NIGHT[world] !== other ? 'Day' : 'Night', onclick: () => { other = !other; name = ''; void open(); } }));
}

/** The address says what is shown: `#cloth/level`. */
async function open() {
  const [world = '', moment = 'today'] = location.hash.slice(1).split('/');
  if (!worlds[`./worlds/${world}.ts`]) { location.replace(`${location.pathname}${location.search}#cloth/today`); return; }
  if (world !== name) {
    current?.destroy();
    // Browsers allow only a few graphics contexts at the same time.
    for (const canvas of stage.querySelectorAll('canvas')) canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
    current = undefined;
    stage.replaceChildren();
    name = world;
    document.documentElement.dataset.theme = NIGHT[world] !== other ? 'night' : 'day';
    draw();
    const { make } = await worlds[`./worlds/${world}.ts`]!();
    if (name !== world || current) return;
    current = make(stage, next => { location.hash = `${world}/${next}`; });
  }
  current?.show((location.hash.split('/')[1] ?? moment) as Moment);
}
addEventListener('hashchange', open);
other = location.search.includes('other');
void open();
