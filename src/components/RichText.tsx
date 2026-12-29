import { For, Show } from 'solid-js';
import { speak } from '../services/speech.ts';
import { parseText, renderLatex } from '../services/text.ts';

/** Marks that must stay on the same line as the formula they touch. */
const OPENING = /[(“‘]+$/;
const CLOSING = /^[.,;:!?)”’%°]+/;

/** A new word is written `**word**` where a lesson explains it, and looks as in a textbook. A line never ends after the hyphen of "x-axis" or "z-score". */
function Words(props: { readonly text: string }) {
  return (
    <For each={props.text.split(/(\*\*[^*]+\*\*|\b[xyz]-[a-z]+)/)} keyed={false}>
      {(piece, index) => (
        <Show when={index % 2 === 1} fallback={piece()}>
          <Show when={piece().startsWith('**')} fallback={<span class="whitespace-nowrap">{piece()}</span>}>
            <dfn class={{ 'whitespace-nowrap': !piece().includes(' ') }}>{piece().slice(2, -2)}</dfn>
          </Show>
        </Show>
      )}
    </For>
  );
}

/** Text from the curriculum, with its inline formulas. */
export function RichText(props: { readonly text: string }) {
  const parts = () => {
    const found = parseText(props.text);
    const text = (index: number) => {
      const part = found[index];
      return part && 'text' in part ? part.text : '';
    };
    return found.map((part, index) =>
      'latex' in part
        ? { latex: part.latex, before: OPENING.exec(text(index - 1))?.[0], after: CLOSING.exec(text(index + 1))?.[0] }
        : {
            latex: null,
            // The marks at a formula are drawn together with it.
            text: part.text
              .replace(index > 0 ? CLOSING : '', '')
              .replace(index < found.length - 1 ? OPENING : '', ''),
          },
    );
  };
  return (
    <For each={parts()} keyed={false}>
      {part => (
        <Show when={part().latex} fallback={<Words text={part().text ?? ''} />}>
          {formula => (
            // As one block, a formula moves to the next line whole. It breaks, after a sign, only if a line is too short for it.
            <span class="relative inline-block" data-testid="formula">
              {part().before}
              <span class="sr-only">{speak(formula())}</span>
              <span aria-hidden="true" innerHTML={renderLatex(formula())} />
              {part().after}
            </span>
          )}
        </Show>
      )}
    </For>
  );
}

/** A formula on its own line. Long ones scroll sideways instead of widening the page. */
export function Formula(props: { readonly latex: string }) {
  return (
    <div class="relative overflow-x-auto overflow-y-hidden py-1 text-formula" data-testid="formula-block">
      <span class="sr-only">{speak(props.latex)}</span>
      <div aria-hidden="true" innerHTML={renderLatex(props.latex, true)} />
    </div>
  );
}
