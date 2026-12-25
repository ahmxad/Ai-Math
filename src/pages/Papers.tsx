import { For, useContext } from 'solid-js';
import { LibraryTabs } from '../components/LibraryTabs.tsx';
import { Row } from '../components/Row.tsx';
import { Title } from '../components/Title.tsx';
import { links } from '../services/links.ts';
import { CurriculumContext } from '../state/curriculum.ts';

/** The real papers that the course reads. Each one opens the lesson about it. */
export function Papers() {
  const { map, lessons } = useContext(CurriculumContext);
  const to = (lessonId: string) => {
    const [part, lesson] = [map.parts.find(({ lessonIds }) => lessonIds.some(id => id === lessonId)), lessons.find(({ id }) => id === lessonId)];
    return part && lesson ? links.about(part, lesson) : links.course;
  };
  return (
    <>
      <Title page="Papers" />
      <LibraryTabs />
      <h1 class="sr-only">Papers</h1>
      <p class="mt-1 text-muted">In the last level, you read formulas from these research papers.</p>
      <ul class="mt-3 divide-y divide-line md:grid md:grid-cols-2 md:gap-x-10 md:divide-y-0">
        <For each={map.goals}>
          {goal => (
            <Row href={to(goal.lessonId)} name={goal.title} icon="papers">
              {goal.paper}, {goal.authors}
            </Row>
          )}
        </For>
      </ul>
      <a href={links.goals} class="button button-quiet mt-5 w-full max-w-md self-start">
        Choose paper as goal
      </a>
    </>
  );
}
