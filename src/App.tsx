import { createRouter, type RouterHistory } from '@solidjs/router';
import { Shell } from './components/Shell.tsx';
import { Book } from './pages/Book.tsx';
import { Home } from './pages/Home.tsx';
import { LessonPage } from './pages/LessonPage.tsx';
import { NotFound } from './pages/NotFound.tsx';
import { Settings } from './pages/Settings.tsx';
import { Symbols } from './pages/Symbols.tsx';
import type { Curriculum } from './services/content.ts';
import { CurriculumContext } from './state/curriculum.ts';
import { ProgressContext, type ProgressState } from './state/progress.ts';

interface AppProps {
  readonly curriculum: Curriculum;
  readonly progress: ProgressState;
}

/** `history` is only passed by tests; the app uses the browser's own. */
export function createApp(history?: RouterHistory) {
  const Router = createRouter({
    base: import.meta.env.BASE_URL,
    ...(history && { history }),
    routes: [
      { path: '/lesson/:id', component: LessonPage },
      {
        path: '/',
        component: Shell,
        children: [
          { path: '/', component: Home },
          { path: '/book', component: Book },
          { path: '/symbols', component: Symbols },
          { path: '/settings', component: Settings },
          { path: '*404', component: NotFound },
        ],
      },
    ],
  });
  return (props: AppProps) => (
    <CurriculumContext value={props.curriculum}>
      <ProgressContext value={props.progress}>
        <Router />
      </ProgressContext>
    </CurriculumContext>
  );
}
