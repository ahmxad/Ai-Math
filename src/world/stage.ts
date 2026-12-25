/**
 * Between the pages and the glass. A page says which part of the formula it is about and where on the screen it wants to see it. It works the same
 * when nothing is drawn at all, for example in a test.
 */
import type { LessonId } from '../contracts/curriculum.ts';
import type { Places, Run } from './glass.ts';

export interface View {
  /** The shards that the page is about. Without it, the whole formula. */
  readonly run?: (places: Places) => Run;
  /** Only the shards of these lessons are drawn. */
  readonly only?: readonly LessonId[];
  /** An empty place in the page. The shards fill it. */
  readonly frame: HTMLElement;
  /** Where the lamp sits, when there is one. */
  readonly lamp?: HTMLElement;
  /** When this page opens, the pieces gather from a galaxy into the formula. */
  readonly isGathering?: boolean;
  /** The body of the lamp, from 0 to 7. */
  readonly body: number;
  /** A finger touched this shard. */
  readonly onPick?: (lessonId: LessonId, step: number) => void;
}
/** The first steps of a lesson. */
export interface Lit {
  readonly lessonId: LessonId;
  readonly steps: number;
}

export interface Drawing {
  readonly show: (view: View | null) => void;
  readonly light: (lit: readonly Lit[]) => void;
  readonly mark: (lessons: readonly LessonId[]) => void;
  /** Shows the end of the way: everything lit. */
  readonly ahead: (isOn: boolean) => void;
  /** A ring of fire runs through the glass, from this lesson outwards. */
  readonly cheer: (from: LessonId) => void;
}

let drawing: Drawing | null = null;
let view: View | null = null;
let lit: readonly Lit[] = [];
let marked: readonly LessonId[] = [];

let up = () => {};

export const stage = {
  /** Resolves when the glass is there. */
  isUp: new Promise<void>(done => (up = done)),
  /** Does the page that is open show any glass? */
  isWanted: () => view !== null,
  attach(next: Drawing | null) {
    drawing = next;
    drawing?.light(lit);
    drawing?.mark(marked);
    drawing?.show(view);
    if (next) up();
  },
  /** Returns what takes the view away again, unless another page has taken over. */
  show(next: View): () => void {
    view = next;
    drawing?.show(next);
    return () => {
      if (view !== next) return;
      view = null;
      // The next page usually has a view too. Without a pause the glass would fade out in between.
      requestAnimationFrame(() => view === null && drawing?.show(null));
    };
  },
  light(next: readonly Lit[]) {
    lit = next;
    drawing?.light(next);
  },
  mark(lessons: readonly LessonId[]) {
    marked = lessons;
    drawing?.mark(lessons);
  },
  ahead: (isOn: boolean) => drawing?.ahead(isOn),
  cheer: (from: LessonId) => drawing?.cheer(from),
};
