import { createRouter, type RouterHistory } from '@solidjs/router';
import { Shell } from './components/Shell.tsx';
import { AllLessons } from './pages/AllLessons.tsx';
import { Backup } from './pages/Backup.tsx';
import { Book, Chapter } from './pages/Book.tsx';
import { Bookmarks } from './pages/Bookmarks.tsx';
import { About, Course, Level, Part } from './pages/Course.tsx';
import { Downloads } from './pages/Downloads.tsx';
import { Formula } from './pages/Formula.tsx';
import { Goals } from './pages/Goals.tsx';
import { Continue, Home } from './pages/Home.tsx';
import { IdeaMap } from './pages/IdeaMap.tsx';
import { Install } from './pages/Install.tsx';
import { InstrumentPage, Lab } from './pages/Lab.tsx';
import { LessonPage } from './pages/LessonPage.tsx';
import { Mistakes } from './pages/Mistakes.tsx';
import { NotFound } from './pages/NotFound.tsx';
import { Papers } from './pages/Papers.tsx';
import { Placement } from './pages/Placement.tsx';
import { Practice } from './pages/Practice.tsx';
import { Progress } from './pages/Progress.tsx';
import { Repeat, Review, Topic } from './pages/Review.tsx';
import { Search } from './pages/Search.tsx';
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
      { path: '/continue', component: Continue },
      { path: '/lesson/:id', component: LessonPage },
      { path: '/placement', component: Placement },
      { path: '/review', component: Review },
      { path: '/repeat', component: Repeat },
      { path: '/practice/topic/:topic', component: Topic },
      { path: '/formula', component: Formula },
      { path: '/lab/:instrument', component: InstrumentPage },
      {
        path: '/',
        component: Shell,
        children: [
          { path: '/', component: Home },
          { path: '/course', component: Course },
          { path: '/course/list', component: AllLessons },
          { path: '/course/goals', component: Goals },
          { path: '/course/map', component: IdeaMap },
          { path: '/course/map/:lesson', component: IdeaMap },
          { path: '/course/:level', component: Level },
          { path: '/course/:level/:part', component: Part },
          { path: '/course/:level/:part/:lesson', component: About },
          { path: '/practice', component: Practice },
          { path: '/practice/mistakes', component: Mistakes },
          { path: '/lab', component: Lab },
          { path: '/search', component: Search },
          { path: '/book', component: Book },
          { path: '/book/:level', component: Chapter },
          { path: '/papers', component: Papers },
          { path: '/bookmarks', component: Bookmarks },
          { path: '/symbols', component: Symbols },
          { path: '/settings', component: Settings },
          { path: '/settings/backup', component: Backup },
          { path: '/settings/downloads', component: Downloads },
          { path: '/progress', component: Progress },
          { path: '/install', component: Install },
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
