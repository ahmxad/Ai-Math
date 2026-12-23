import { For } from 'solid-js';
import { parseText, renderLatex } from '../services/text.ts';

/** Text from the curriculum, with its inline formulas. */
export function RichText(props: { readonly text: string }) {
  return (
    <For each={parseText(props.text)}>
      {part => ('latex' in part ? <span innerHTML={renderLatex(part.latex)} /> : part.text)}
    </For>
  );
}

/** A formula on its own line. Long ones scroll sideways instead of widening the page. */
export function Formula(props: { readonly latex: string }) {
  return <div class="overflow-x-auto overflow-y-hidden py-1 text-xl" innerHTML={renderLatex(props.latex, true)} />;
}
