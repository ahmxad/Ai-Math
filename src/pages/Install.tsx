import { For, Show } from 'solid-js';
import { Title } from '../components/Title.tsx';
import { links } from '../services/links.ts';

const IPHONE = [
  'Open this page in Safari.',
  'Tap the Share button, a square with an arrow pointing up. If you do not see it, tap the three dots first.',
  'Scroll down and tap “Add to Home Screen”.',
  'If you see the switch “Open as Web App”, leave it on. Then tap “Add”.',
  'Open the app from its new icon while you are still online. It then downloads the course.',
];
const ANDROID = [
  'Open this page in Chrome.',
  'Tap the three dots at the top to open the menu.',
  'Tap “Add to Home screen” or “Install app”, and confirm.',
];

/** Started from an icon on the Home Screen. Older versions of iOS have their own word for it. */
const isInstalled = () =>
  matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;

export function Install() {
  return (
    <>
      <Title page="Install app" />
      <h1 class="text-title">Install app</h1>
      <Show
        when={!isInstalled()}
        fallback={
          <p class="mt-4 rounded-card bg-right-soft p-5">The app is installed on this device.</p>
        }
      >
        <p class="mt-2">The installed app opens from your Home Screen and works offline. It is free, and you do not need an app store.</p>
        <Steps title="iPhone and iPad" steps={IPHONE} />
        <p class="mt-4 rounded-card bg-hint-soft p-5">
          On iPhone, the installed app and Safari store your progress separately. If you have finished lessons in Safari, download a
          backup first, and then restore it in the installed app. You can do both on the page{' '}
          <a href={links.backup} class="font-semibold text-primary underline">
            Backup
          </a>
          .
        </p>
        <p class="mt-4">
          Safari can delete your progress if you do not open the page for seven days. This does not apply to the installed app.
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
