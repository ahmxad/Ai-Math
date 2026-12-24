import type { MakeWorld, Moment, World } from './shared/kit.ts';

const worlds = import.meta.glob<{ readonly make: MakeWorld }>('./worlds/*.ts');
const stage = document.querySelector<HTMLElement>('#stage')!;
let current: World | undefined;
let name = '';

/** The address says what is shown: `#loom/level`. */
async function open() {
  const [world = '', moment = 'today'] = location.hash.slice(1).split('/');
  if (!worlds[`./worlds/${world}.ts`]) {
    stage.innerHTML = `<ul style="font:20px sans-serif;color:#fff;padding:40px">${Object.keys(worlds).map(path => /(\w+)\.ts$/.exec(path)![1]).map(id => `<li><a href="#${id}/today">${id}</a></li>`).join('')}</ul>`;
    return;
  }
  if (world !== name) {
    current?.destroy();
    current = undefined;
    stage.replaceChildren();
    name = world;
    const { make } = await worlds[`./worlds/${world}.ts`]!();
    if (name !== world || current) return;
    current = make(stage, next => { location.hash = `${world}/${next}`; });
  }
  current?.show((location.hash.split('/')[1] ?? moment) as Moment);
}
addEventListener('hashchange', open);
void open();
