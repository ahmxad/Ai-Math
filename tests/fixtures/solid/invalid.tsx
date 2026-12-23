// Every line marked BAD must be reported, and no other line. Read by check-solid.test.ts, never run.
import { render } from 'solid-js/web'; // BAD
import { createStore } from 'solid-js/store'; // BAD
import html from 'solid-js/html'; // BAD
import solid from 'vite-plugin-solid'; // BAD
import * as Solid from 'solid-js';
import {
  batch, // BAD
  catchError, // BAD
  createComputed, // BAD
  createContext,
  createEffect,
  createEffect as effect,
  createMutable, // BAD
  createResource, // BAD
  createSelector, // BAD
  ErrorBoundary, // BAD
  Index as List, // BAD
  mergeProps, // BAD
  modifyMutable, // BAD
  observable, // BAD
  on, // BAD
  onError, // BAD
  onMount, // BAD
  produce, // BAD
  splitProps, // BAD
  startTransition, // BAD
  Suspense, // BAD
  SuspenseList, // BAD
  unwrap, // BAD
  useTransition, // BAD
  type Component,
} from 'solid-js';
export { indexArray } from 'solid-js'; // BAD
export * from 'solid-js/universal'; // BAD

const Theme = createContext('light');
const later = import('solid-js/web'); // BAD

createEffect(() => console.log('one phase')); // BAD
effect(() => console.log('renamed')); // BAD
Solid.createEffect(() => {}); // BAD
Solid.onMount(() => {}); // BAD

function Destructured({ name }: { name: string }) { // BAD
  return <p>{name}</p>;
}

const Arrow = ({ name = 'x' }) => <p>{name}</p>; // BAD

const Typed: Component<{ name: string }> = ({ name }) => name; // BAD

function InBody(props: { name: string }) {
  const { name } = props; // BAD
  return <p>{name}</p>;
}

export default ({ name }: { name: string }) => <p>{name}</p>; // BAD

const markup = (
  <Theme.Provider value="dark"> {/* BAD */}
    <button
      on:click={() => {}} // BAD
      oncapture:click={() => {}} // BAD
      onclick={() => {}} // BAD
      attr:title="x" // BAD
      bool:hidden={true} // BAD
      use:tooltip={'x'} // BAD
      class:active={true} // BAD
      style:color="red" // BAD
      classList={{ active: true }} // BAD
      value={/*@once*/ 'x'} // BAD
    />
  </Theme.Provider>
);
