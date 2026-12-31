import { flush } from 'solid-js';
import { render } from '@solidjs/web';
import 'katex/dist/katex.min.css';
import './styles/index.css';
import { WorldLayer } from './components/WorldLayer.tsx';
import { createApp } from './App.tsx';
import { curriculum } from './services/content.ts';
import { newProgress } from './services/progress.ts';
import { earnBadges } from './services/rewards.ts';
import { changeStoredProgress, loadProgress, onResetElsewhere, resetStoredProgress } from './services/storage.ts';
import { markStill } from './services/graphics.ts';
import { applyTheme, savedTheme } from './services/theme.ts';
import { CurriculumContext } from './state/curriculum.ts';
import { stage } from './world/stage.ts';
import { createProgressState, ProgressContext, type ProgressChange } from './state/progress.ts';
import { offline } from './state/offline.ts';
import { keepApp } from './state/update.ts';

applyTheme(savedTheme());
markStill();
for (const query of ['(prefers-color-scheme: dark)', '(forced-colors: active)']) matchMedia(query).addEventListener('change', () => applyTheme(savedTheme()));

const App = createApp();
/** Storage normally answers at once. A device where it never does still gets its lessons. */
const PATIENCE = 3000;
const saved = await Promise.race([
  loadProgress().catch(() => null),
  new Promise<null>(done => setTimeout(done, PATIENCE, null)),
]);
const progress = createProgressState(
  saved ?? newProgress(new Date()),
  { load: loadProgress, change: changeStoredProgress, reset: resetStoredProgress },
  saved !== null,
);
if (!saved) void progress.refresh();
// Progress from an older version or a backup can hold badges already. They are not news at the end of the next lesson.
const withBadges: ProgressChange = value => earnBadges(value, curriculum.badges, curriculum.lessons, new Date());
if (saved && withBadges(saved) !== saved) void progress.change(withBadges);
onResetElsewhere(() => void progress.forget());
// Another tab may have saved something while this one was in the background.
document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && void progress.refresh());

render(() => <App curriculum={curriculum} progress={progress} />, document.getElementById('root')!);
render(
  () => (
    <CurriculumContext value={curriculum}>
      <ProgressContext value={progress}>
        <WorldLayer />
      </ProgressContext>
    </CurriculumContext>
  ),
  document.getElementById('world')!,
);

// The first load hands over to the glass where a page shows some. Everywhere else, and after a moment, the page is simply there.
const first = document.getElementById('first');
flush();
void Promise.race([stage.isUp, new Promise(done => setTimeout(done, stage.isWanted() ? 900 : 0))]).then(() => {
  first?.classList.add('gone');
  setTimeout(() => first?.remove(), 600);
  // The service worker comes only now, so that it does not compete with the first page.
  void (import.meta.env.PROD ? keepApp().catch(() => {}) : Promise.resolve()).then(offline.begin);
});
