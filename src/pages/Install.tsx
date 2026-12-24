import { For, Show } from 'solid-js';
import { Title } from '../components/Title.tsx';
import { links } from '../services/links.ts';

const IPHONE = [
  'Open this page in Safari.',
  'Tap the Share button: a square with an arrow that points up. If you do not see it, tap the three dots first.',
  'Scroll down and tap “Add to Home Screen”.',
  'If there is a switch “Open as Web App”, leave it on. Then tap “Add”.',
  'Open the app once from its new icon while you are still online. From then on, always start it there.',
];
const ANDROID = [
  'Open this page in Chrome.',
  'Open the menu: three dots at the top.',
  'Tap “Add to Home screen” or “Install app”, and confirm.',
];

/** Started from an icon on the Home Screen. Older versions of iOS have their own word for it. */
const isInstalled = () =>
  matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;

export function Install() {
  return (
    <>
      <Title page="Put the app on your phone" />
      <h1 class="text-title">Put the app on your phone</h1>
      <Show
        when={!isInstalled()}
        fallback={
          <p class="mt-4 rounded-card bg-right-soft p-5">You have opened the app from its icon. There is nothing left to do.</p>
        }
      >
        <p class="mt-2">Then it opens like any other app, also without the internet. It costs nothing and needs no store.</p>
        <Steps title="iPhone and iPad" steps={IPHONE} />
        <p class="mt-4 rounded-card bg-hint-soft p-5">
          On an iPhone, the app on the Home Screen keeps its own progress. It does not see what you did in Safari. If you have
          finished lessons already, save a backup file first, and restore it in the new app. Both are in the{' '}
          <a href={links.settings} class="font-semibold text-primary underline">
            settings
          </a>
          .
        </p>
        <p class="mt-4">
          It is worth the minute: Safari can delete the progress of a page that you have not opened for a week. An app on the Home
          Screen is not part of that rule.
        </p>
        <Steps title="Android" steps={ANDROID} />
      </Show>
    </>
  );
}

function Steps(props: { readonly title: string; readonly steps: readonly string[] }) {
  return (
    <section class="mt-8">
      <h2 class="text-xl">{props.title}</h2>
      <ol class="mt-3 grid list-decimal gap-3 pl-6">
        <For each={props.steps}>{step => <li class="pl-2">{step}</li>}</For>
      </ol>
    </section>
  );
}
