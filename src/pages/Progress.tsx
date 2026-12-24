import type { JSX } from '@solidjs/web';
import { For, Show, useContext } from 'solid-js';
import { Icon } from '../components/Icon.tsx';
import { Title } from '../components/Title.tsx';
import { links } from '../services/links.ts';
import { isDone } from '../services/journey.ts';
import { badgeState, daysInARow, localDate, xpForLevel, type BadgeState } from '../services/rewards.ts';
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
      <Title page="Your progress" />
      <h1 class="text-title">Your progress</h1>
      <dl class="card mt-5 grid gap-3 p-5">
        <Fact name="Lessons finished">
          {lessons.filter(lesson => isDone(progress(), lesson)).length} of {lessons.length}
        </Fact>
        <Fact name="Level">{progress().level}</Fact>
        <Fact name="Points">
          {progress().xp}, level {progress().level + 1} starts at {xpForLevel(progress().level + 1)}
        </Fact>
        <Fact name="Days you learned">{progress().streak.daysLearned}</Fact>
        <Show when={row() > 1}>
          <Fact name="Days in a row">{row()}. A day off does not end it.</Fact>
        </Show>
      </dl>
      <p class="mt-3 text-base text-muted">
        You get points for finished lessons and for answers that are right on the first try. They open nothing: everything is open
        already.
      </p>
      <a href={links.settings} class="button button-quiet mt-5">
        <Icon name="settings" /> Settings and backup
      </a>
      <Badges title="Your badges" badges={earned()} empty="You get the first badge for your first lesson." />
      <Show when={open().length > 0}>
        <Badges title="Still to get" badges={open()} />
      </Show>
    </>
  );
}

function Fact(props: { readonly name: string; readonly children: JSX.Element }) {
  return (
    <div class="flex flex-wrap justify-between gap-x-4">
      <dt class="text-muted">{props.name}</dt>
      <dd class="font-semibold">{props.children}</dd>
    </div>
  );
}

function Badges(props: { readonly title: string; readonly badges: readonly BadgeState[]; readonly empty?: string }) {
  return (
    <section class="mt-8">
      <h2 class="text-xl">{props.title}</h2>
      <Show when={props.badges.length > 0} fallback={<p class="mt-2 text-muted">{props.empty}</p>}>
        <ul class="mt-3 grid gap-3">
          <For each={props.badges}>
            {({ badge, current, target, isEarned }) => (
              <li class="card flex items-start justify-between gap-3 p-5">
                <div>
                  <h3 class="text-lg">{badge.title}</h3>
                  <p class="mt-1">{badge.description}</p>
                </div>
                <Show
                  when={isEarned}
                  fallback={
                    <span class="text-base whitespace-nowrap text-muted">
                      {current} of {target}
                    </span>
                  }
                >
                  <span class="flex items-center gap-1 text-base font-semibold text-right-ink">
                    <Icon name="check" /> Yours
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
