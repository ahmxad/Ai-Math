import { Show } from 'solid-js';
import type { CoursePart } from '../contracts/curriculum.ts';

/** A small drawing for every unit of the course, 48 by 48: the lines, and the filled shape that carries the light. */
export const TOPICS: Readonly<Record<string, readonly [lines: string, filled: string]>> = {
  'part.the-line': ['M4 32h40M10 28v8M19 28v8M28 28v8M37 28v8M10 24q9-15 18 0', 'M25 32a3 3 0 1 0 6 0a3 3 0 1 0-6 0'],
  'part.times-and-turns': ['M5 9h38v30H5z', 'M9 16a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M17 16a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M25 16a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M33 16a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M9 24a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M17 24a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M25 24a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M33 24a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M9 32a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M17 32a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M25 32a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M33 32a3 3 0 1 0 6 0a3 3 0 1 0-6 0'],
  'part.parts-of-one': ['M24 6a18 18 0 1 0 0 36a18 18 0 1 0 0-36M24 6v36M6 24h36', 'M24 24V6a18 18 0 0 1 18 18z'],
  'part.after-the-point': ['M4 16h40v16H4zM8 16v16M12 16v16M16 16v16M20 16v16M24 16v16M28 16v16M32 16v16M36 16v16M40 16v16', 'M4 16h12v16H4z'],
  'part.powers-and-roots': ['M5 27l5-3 7 16L27 9h17', 'M28 18h12v12H28z'],
  'part.letters': ['M24 8v32M14 40h20M8 14h32M8 14L3 26h10zM40 14l-5 12h10z', 'M3 26h10q-5 7-10 0zM35 26h10q-5 7-10 0z'],
  'part.machines-and-lines': ['M8 5v35h36M12 36L40 9', 'M16.5 28.7a3 3 0 1 0 6 0a3 3 0 1 0-6 0M29 16.6a3 3 0 1 0 6 0a3 3 0 1 0-6 0'],
  'part.curves-and-bends': ['M4 34h40M24 5v38M10 8q14 52 28 0', 'M21 34a3 3 0 1 0 6 0a3 3 0 1 0-6 0'],
  'part.logs': ['M8 5v35h36M11 38C12 20 22 13 43 11', 'M17 19a3 3 0 1 0 6 0a3 3 0 1 0-6 0'],
  'part.arrows': ['M8 5v35h36M8 40L33 15', 'M40 8l-4.5 14-9.5-9.5z'],
  'part.matching': ['M8 38L42 30M8 38L26 9M26 9l6 23', 'M7 36l24-5.7l1 4.2L8 40z'],
  'part.tables': ['M12 7H6v34h6M36 7h6v34h-6', 'M12.5 15a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0 M21.5 15a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0 M30.5 15a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0 M12.5 24a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0 M21.5 24a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0 M30.5 24a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0 M12.5 33a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0 M21.5 33a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0 M30.5 33a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0'],
  'part.table-tricks': ['M18 12a12 12 0 1 0 0 24a12 12 0 1 0 0-24M30 12a12 12 0 1 0 0 24a12 12 0 1 0 0-24', 'M24 13.6a12 12 0 0 1 0 20.8a12 12 0 0 1 0-20.8z'],
  'part.chances': ['M12 8h24q4 0 4 4v24q0 4-4 4H12q-4 0-4-4V12q0-4 4-4z', 'M13 16a3 3 0 1 0 6 0a3 3 0 1 0-6 0M29 16a3 3 0 1 0 6 0a3 3 0 1 0-6 0M21 24a3 3 0 1 0 6 0a3 3 0 1 0-6 0M13 32a3 3 0 1 0 6 0a3 3 0 1 0-6 0M29 32a3 3 0 1 0 6 0a3 3 0 1 0-6 0'],
  'part.middle-and-spread': ['M4 30h40M10 13h28M14 9l-4 4 4 4M34 9l4 4-4 4', 'M24 31l6 11H18zM9 26a3 3 0 1 0 6 0a3 3 0 1 0-6 0M17 26a3 3 0 1 0 6 0a3 3 0 1 0-6 0M33 26a3 3 0 1 0 6 0a3 3 0 1 0-6 0'],
  'part.bell-and-surprise': ['M4 38c12 0 12-29 20-29s8 29 20 29M4 38h40', 'M17 38V18.5C19 13 21 9 24 9s5 4 7 9.5V38z'],
  'part.slope-of-a-curve': ['M5 41c20 0 27-12 31-34M15 44L42 13', 'M27.5 27a3 3 0 1 0 6 0a3 3 0 1 0-6 0'],
  'part.slope-rules': ['M6 8q12 42 20 10M28 24h9M33 20l4 4-4 4M40 8v32', 'M38 21a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0'],
  'part.chains-of-slopes': ['M12 16a8 8 0 1 0 0 16a8 8 0 1 0 0-16M24 16a8 8 0 1 0 0 16a8 8 0 1 0 0-16M36 16a8 8 0 1 0 0 16a8 8 0 1 0 0-16', 'M18 18.7a8 8 0 0 1 0 10.6a8 8 0 0 1 0-10.6zM30 18.7a8 8 0 0 1 0 10.6a8 8 0 0 1 0-10.6z'],
  'part.back-through-a-network': ['M10 10L24 18L38 18M10 26L24 18M40 38H10M16 33l-6 5 6 5', 'M7 10a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M7 26a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M20.5 18a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M35 18a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0'],
  'part.the-way-down': ['M24 8a20 16 0 1 0 0 32a20 16 0 1 0 0-32M24 15a13 9.5 0 1 0 0 19a13 9.5 0 1 0 0-19M40 8L28 21M28 14v7h7', 'M20 24.5a4 4 0 1 0 8 0a4 4 0 1 0-8 0'],
  'part.being-wrong': ['M6 40L42 10M14 33.3V20M26 23.3V36M36 15V7', 'M11 19a3 3 0 1 0 6 0a3 3 0 1 0-6 0M23 37a3 3 0 1 0 6 0a3 3 0 1 0-6 0M33 6a3 3 0 1 0 6 0a3 3 0 1 0-6 0'],
  'part.downhill': ['M5 8q19 62 38 0M22 14l8 13M31 20l-1 7-6-2.5', 'M12 13a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0'],
  'part.first-network': ['M9 14L24 9L39 24M9 34L24 9M9 14L24 24L39 24M9 34L24 24M9 14L24 39L39 24M9 34L24 39', 'M5.5 14a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M5.5 34a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M20.5 9a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M20.5 24a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M20.5 39a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M35.5 24a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0'],
  'part.scores-to-chances': ['M4 41h40', 'M7 9h7v32H7zM17 22h7v19h-7zM27 31h7v10h-7zM37 36h7v5h-7z'],
  'part.words-as-numbers': ['M6 7h36v13H6zM24 20v9M20 25l4 4 4-4M12 13.5h24', 'M6 33h8v8H6zM18 35h4v4h-4zM27 32h10v10H27zM40 35.5h3v3h-3z'],
  'part.who-looks-at-whom': ['M10 24C22 24 26 9 38 9M10 24h28M10 24C22 24 26 39 38 39', 'M6 24a4 4 0 1 0 8 0a4 4 0 1 0-8 0M35 9a3 3 0 1 0 6 0a3 3 0 1 0-6 0M36 24a2 2 0 1 0 4 0a2 2 0 1 0-4 0M36 39a2 2 0 1 0 4 0a2 2 0 1 0-4 0'],
  'part.attention-formula': ['M6 24h36M11 36l4-2 4 8 5-13h13', 'M11 7h9v11h-9zM28 7h9v11h-9z'],
  'part.one-block': ['M10 7h20v13H10zM10 28h20v13H10zM20 2v5M20 20v8M20 41v5M20 24h18v20H20', 'M10 28h20v13H10z'],
  'part.whole-transformer': ['M24 5l19 9-19 9L5 14zM5 24l19 9 19-9M5 34l19 9 19-9', 'M24 5l19 9-19 9L5 14z'],
  'part.how-papers-speak': ['M11 4h18l9 9v31H11zM29 4v9h9M17 28h15M17 35h10', 'M17 17h15v5H17z'],
  'part.signs-of-papers': ['M35 14V7H11l14 17-14 17h24v-7', 'M35 7v7l-4-7zM35 41v-7l-4 7z'],
  'part.chance-in-papers': ['M2 39c9 0 9-28 16-28s7 28 16 28M14 39c9 0 9-28 16-28s7 28 16 28', 'M14 39c5 0 7.5-9 10-17.5C26.5 30 29 39 34 39z'],
  'part.between-the-lines': ['M8 9h20M8 15h20M8 33h20M8 39h20M33 12c9 5 9 19 0 24M39 35.5l-6 .5 1.5-6', 'M8 21h20v5H8z'],
  'part.first-papers': ['M24 13C18 8 11 8 5 9v29c6-1 13-1 19 4 6-5 13-5 19-4V9c-6-1-13-1-19 4zM24 13v29M10 17h8M10 24h8', 'M29 16h9v14h-9z'],
  'part.on-your-own': ['M3 42l16-25 8 13 5-7 13 19zM19 17V4', 'M19 4l12 4.5L19 13z'],
};

/** Decorative: the title and a sentence stand beside it. Only test courses have units without one. */
export function TopicPicture(props: { readonly part: CoursePart }) {
  return (
    <svg viewBox="0 0 48 48" class="topic-picture" aria-hidden="true">
      <Show when={TOPICS[props.part.id]}>
        {drawing => (
          <>
            <path d={drawing()[1]} fill="var(--level)" />
            <path d={drawing()[0]} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </>
        )}
      </Show>
    </svg>
  );
}
