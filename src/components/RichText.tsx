import { For, Show } from 'solid-js';
import { parseText, renderLatex } from '../services/text.ts';

/** Text from the curriculum, with its inline formulas. */
export function RichText(props: { readonly text: string }) {
  return (
    <For each={parseText(props.text)} keyed={false}>
      {part => {
        const latex = () => {
          const value = part();
          return 'latex' in value ? value.latex : null;
        };
        const text = () => {
          const value = part();
          return 'text' in value ? value.text : null;
        };
        return (
          <Show when={latex()} fallback={text()}>
            {/* As one block, a formula moves to the next line whole instead of breaking in the middle. */}
            {formula => <span class="inline-block" innerHTML={renderLatex(formula())} />}
          </Show>
        );
      }}
    </For>
  );
}

/** A formula on its own line. Long ones scroll sideways instead of widening the page. */
export function Formula(props: { readonly latex: string }) {
  return <div class="overflow-x-auto overflow-y-hidden py-1 text-xl" innerHTML={renderLatex(props.latex, true)} />;
}
