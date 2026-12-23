import { createSignal } from 'solid-js';
import katex from 'katex';

const equation = katex.renderToString('x + 2 = 5', { displayMode: true });

/** Phase 0 smoke screen: proves Solid, Tailwind and KaTeX work together. Replaced in the pilot. */
export default function App() {
  const [value, setValue] = createSignal(0);
  return (
    <main class="flex min-h-dvh flex-col items-center justify-center gap-6 bg-white p-6 text-center text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <h1 class="text-3xl font-bold">AI Math Quest</h1>
      {/* KaTeX output of the constant above, not user input. */}
      <div innerHTML={equation} />
      <p role="status">
        {value()} + 2 = {value() + 2}
        {value() === 3 ? ', so x is 3' : ''}
      </p>
      <button
        type="button"
        class="min-h-12 rounded-xl bg-indigo-700 px-6 font-semibold text-white focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
        onClick={() => setValue(previous => (previous + 1) % 6)}
      >
        Try the next x
      </button>
    </main>
  );
}
