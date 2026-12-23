import { render } from '@solidjs/web';
import 'katex/dist/katex.min.css';
import './styles/index.css';
import { createApp } from './App.tsx';
import { curriculum } from './services/content.ts';
import { newProgress } from './services/progress.ts';
import { changeStoredProgress, loadProgress } from './services/storage.ts';
import { applyTheme, savedTheme } from './services/theme.ts';
import { createProgressState } from './state/progress.ts';

applyTheme(savedTheme());
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme(savedTheme()));

const App = createApp();
/** Storage normally answers at once. A device where it never does still gets its lessons. */
const PATIENCE = 3000;
const saved = await Promise.race([
  loadProgress().catch(() => null),
  new Promise<null>(done => setTimeout(done, PATIENCE, null)),
]);
const progress = createProgressState(
  saved ?? newProgress(new Date()),
  { load: loadProgress, change: changeStoredProgress },
  saved !== null,
);
if (!saved) void progress.refresh();
// Another tab may have saved something while this one was in the background.
document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && void progress.refresh());

render(() => <App curriculum={curriculum} progress={progress} />, document.getElementById('root')!);
