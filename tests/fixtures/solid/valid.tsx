// Valid Solid 2 code that a careless checker would reject. Read by check-solid.test.ts, never run.
import {
  createContext,
  createEffect as effect,
  createMemo,
  createSignal,
  createStore,
  Errored,
  For,
  from,
  Loading,
  merge,
  omit,
  onSettled,
} from 'solid-js';
import { dynamic, render } from '@solidjs/web';
import { batch, on } from './my-own-helpers';

const Theme = createContext('light');

function formatPoint({ x, y }: { x: number; y: number }) {
  return `${x}, ${y}`;
}

function Range({ min, max }: { min: number; max: number }) {
  return max - min;
}

export function Card(props: { title: string; points: { x: number; y: number }[] }) {
  const [count, setCount] = createSignal(0);
  const [store, setStore] = createStore({ list: [1] });
  const settings = merge({ size: 1 }, props);
  const rest = omit(props, 'title');
  const label = createMemo(() => {
    const { title } = props;
    return title;
  });
  effect(
    () => count(),
    value => console.log(value),
  );
  effect(...([() => count(), () => {}] as const));
  onSettled(() => batch(() => on('ready')));
  return (
    <Theme value="dark">
      <Loading fallback="...">
        <Errored fallback="failed">
          <button
            {...rest}
            class={['card', { active: count() > 0 }]}
            style={{ color: 'red' }}
            prop:value={settings.size}
            onClick={() => setStore(s => void s.list.push(setCount(1)))}
          >
            {label()}
          </button>
          <For each={props.points}>{({ x, y }) => <p>{formatPoint({ x, y })}</p>}</For>
          <For each={store.list} keyed={false}>
            {item => <i>{item()}</i>}
          </For>
        </Errored>
      </Loading>
    </Theme>
  );
}

export { Range, dynamic, from, render };
