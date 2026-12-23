import { render } from '@solidjs/web';
import 'katex/dist/katex.min.css';
import './styles/index.css';
import { createApp } from './App.tsx';
import { curriculum } from './services/content.ts';
import { newProgress } from './services/progress.ts';
import { changeStoredProgress, loadProgress } from './services/storage.ts';
import { createProgressState } from './state/progress.ts';

const App = createApp();
// If reading fails, lessons still work. Saving then fails too, and the app says so.
const saved = await loadProgress().catch(() => newProgress(new Date()));

render(
  () => <App curriculum={curriculum} progress={createProgressState(saved, changeStoredProgress)} />,
  document.getElementById('root')!,
);
