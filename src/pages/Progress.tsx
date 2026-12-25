import { For, Show, useContext } from 'solid-js';
import { Fact } from '../components/Fact.tsx';
import { Icon } from '../components/Icon.tsx';
import { Title } from '../components/Title.tsx';
import { links } from '../services/links.ts';
import { isDone } from '../services/journey.ts';
import { badgeState, daysInARow, localDate, type BadgeState } from '../services/rewards.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { ProgressContext } from '../state/progress.ts';

export function Progress() {
  const { lessons, badges } = useContext(CurriculumContext);
  const { progress } = useContext(ProgressContext);
  const row = () => daysInARow(progress().streak, localDate(new Date()));
  const states = () => badges.map(badge => badgeState(badge, progress(), lessons));
  const earned = () => states().filter(({ isEarned }) => isEarned);
  const open = () => states().filter(({ isEarned }) => !isEarned);
  return (
    <>
      <Title page="Progress" />
      <h1 class="text-title">Progress</h1>
      <dl class="card mt-5 grid gap-3 p-5">
        <Fact name="Lessons finished">{lessons.filter(lesson => isDone(progress(), lesson)).length}</Fact>
        <Fact name="Points">{progress().xp}</Fact>
        <Fact name="Days of learning">{progress().streak.daysLearned}</Fact>
        <Show when={row() > 1}>
          <Fact name="Days in a row">{row()}</Fact>
        </Show>
      </dl>
      <p class="mt-3 text-base text-muted">
        You earn points for finished lessons and for answers that are correct on the first try. Missing one day does not end your days
        in a row.
      </p>
      <a href={links.settings} class="button button-quiet mt-5">
        <Icon name="settings" /> Open settings
      </a>
      <Badges title="Badges" badges={earned()} empty="Finish your first lesson to earn a badge." />
      <Show when={open().length > 0}>
        <Badges title="Next badges" badges={open()} />
      </Show>
    </>
  );
}

function Badges(props: { readonly title: string; readonly badges: readonly BadgeState[]; readonly empty?: string }) {
  return (
    <section class="mt-8">
      <h2 class="text-xl">{props.title}</h2>
      <Show when={props.badges.length > 0} fallback={<p class="mt-2 text-muted">{props.empty}</p>}>
        <ul class="card mt-3 divide-y divide-line px-5">
          <For each={props.badges} keyed={({ badge }) => badge.id}>
            {state => (
              <li class="flex items-start justify-between gap-3 py-3.5">
                <div>
                  <h3 class="text-lg">{state().badge.title}</h3>
                  <p class="text-base text-muted">{state().badge.description}</p>
                </div>
                <Show
                  when={state().isEarned}
                  fallback={
                    <span class="text-base whitespace-nowrap text-muted">
                      {state().current} of {state().target}
                    </span>
                  }
                >
                  <span class="flex items-center gap-1 text-base font-semibold text-right-ink">
                    <Icon name="check" /> Earned
                  </span>
                </Show>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </section>
  );
}
