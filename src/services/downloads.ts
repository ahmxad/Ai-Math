import type { LessonId } from '../contracts/curriculum.ts';
import type { Curriculum } from './content.ts';

/** What is stored on this device for one level. */
export interface Stored {
  readonly lessons: number;
  readonly bytes: number;
}
export interface Downloads {
  readonly levels: readonly Stored[];
  /** Everything that the app keeps for offline use, with fonts, pictures and code. */
  readonly bytes: number;
  /** What the browser still allows, or null when it does not say. */
  readonly free: number | null;
}

const sizeOf = async (answer: Response | undefined) => (answer ? (await answer.blob()).size : 0);

/** Looks at what is really there. Null when this browser cannot keep files, for example in a private window. */
export async function readDownloads({ units, lessonFile }: Pick<Curriculum, 'units' | 'lessonFile'>): Promise<Downloads | null> {
  if (!('caches' in globalThis)) return null;
  const files = new Map<string, number>();
  for (const name of await caches.keys()) {
    const cache = await caches.open(name);
    for (const request of await cache.keys()) files.set(new URL(request.url).pathname, await sizeOf(await cache.match(request)));
  }
  const bytesOf = (id: LessonId) => files.get(new URL(lessonFile(id), location.href).pathname);
  const space = await navigator.storage?.estimate?.().catch(() => null);
  return {
    levels: units.map(({ lessons }) => {
      const own = lessons.map(({ id }) => bytesOf(id)).filter(bytes => bytes !== undefined);
      return { lessons: own.length, bytes: own.reduce((sum, bytes) => sum + bytes, 0) };
    }),
    bytes: [...files.values()].reduce((sum, bytes) => sum + bytes, 0),
    free: space?.quota === undefined ? null : space.quota - (space.usage ?? 0),
  };
}

/** Bytes for people: “7.4 MB”. */
export function inWords(bytes: number): string {
  if (bytes >= 1e9) return `${(bytes / 1e9).toFixed(1)} GB`;
  return bytes >= 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.ceil(bytes / 1e3)} KB`;
}
