import { For, Show } from 'solid-js';
import { formatNumber, type Values } from '../../services/math.ts';
import { isRounded, type Traced } from '../../services/mini-transformer.ts';
import { miniTables, miniText, type VisualOf } from '../../services/visuals.ts';
import { RichText } from '../RichText.tsx';

/** A full stop alone is hard to see. */
const shown = (name: string) => (name === '.' ? '“.”' : name);

/** A rounded number has both of its places, so that 3.30 and −1.75 stand below each other in the same way. */
const written = (value: number) => (!Number.isFinite(value) ? '−∞' : isRounded(value) ? value.toFixed(2).replace('-', '−') : formatNumber(value));

/** Tables of the mini transformer, worked out when they are drawn. The chosen entry of the last one has a ring. */
export function MiniTransformer(props: { readonly visual: VisualOf<'mini-transformer'>; readonly values: Values }) {
  const tables = () => miniTables(props.visual, props.values);
  const row = () => props.values.row ?? props.visual.selected?.row;
  const column = () => props.values.column ?? props.visual.selected?.column;
  /** The query in the chosen row meets the key of the chosen column. A mix uses all values, and a comparison all embeddings. */
  const marked = (index: number) => {
    const table = props.visual.tables[index]!;
    if (index === props.visual.tables.length - 1) return row();
    if (table === 'k1' || table === 'k2') return column();
    return ['v1', 'v2', 'E'].includes(table) ? undefined : row();
  };
  return (
    <div role="img" aria-label={props.visual.altText} class="grid justify-items-center gap-3">
      <Show when={props.visual.texts.length > 1}>
        <span class="text-xl font-semibold" data-testid="mini-text">
          “{miniText(props.visual, props.values).join(' ')}”
        </span>
      </Show>
      <div class="flex flex-wrap items-end justify-center gap-x-5 gap-y-3">
        <For each={tables()} keyed={false}>
          {(table, index) => (
            <MiniTable table={table()} row={marked(index)} column={index === tables().length - 1 ? column() : undefined} />
          )}
        </For>
      </div>
    </div>
  );
}

function MiniTable(props: { readonly table: Traced; readonly row?: number; readonly column?: number }) {
  const hasRowNames = () => props.table.rowNames.some(name => name !== '');
  const isShortened = () => props.table.rows.some(row => row.some(isRounded));
  /** Room for “−0.73”. A table with a column for each token of the vocabulary needs small digits then, to fit a small phone. */
  const isWide = () => props.table.rows.some(row => row.some(value => isRounded(value) && value < 0));
  const vocabularyWidth = () => (isWide() ? 'w-10 min-[23rem]:w-12 lg:w-14' : 'w-10');
  const width = () => {
    if (props.table.rows[0]!.length > 4) return [vocabularyWidth(), { 'text-xs min-[23rem]:text-sm lg:text-base': isWide() }];
    if (isWide()) return 'w-12 min-[23rem]:w-14';
    return props.table.columnNames || isShortened() ? 'w-10.5' : 'w-9';
  };
  return (
    <div class="grid justify-items-center gap-1 text-base" data-testid="mini-table">
      <span class="min-h-6 leading-6">
        <RichText text={`$${props.table.name}$`} />
        <Show when={isShortened()}>
          <span class="text-muted"> rounded</span>
        </Show>
      </span>
      <div class="grid items-center gap-x-1.5" style={{ 'grid-template-columns': hasRowNames() ? 'auto auto' : 'auto' }}>
        <Show when={props.table.columnNames}>
          {names => (
            <div class="col-start-2 flex px-1.5">
              <For each={names()}>{name => <span class={['text-center text-muted', names().length > 4 ? vocabularyWidth() : isWide() ? 'w-12 min-[23rem]:w-14' : 'w-10.5']}>{shown(name)}</span>}</For>
            </div>
          )}
        </Show>
        <Show when={hasRowNames()}>
          <div class="col-start-1 grid text-end">
            <For each={props.table.rowNames}>{name => <span class="grid h-8 items-center">{shown(name)}</span>}</For>
          </div>
        </Show>
        <div class="matrix-brackets grid px-1.5">
          <For each={props.table.rows} keyed={false}>
            {(entries, row) => (
              <div data-marked={hasRowNames() && row + 1 === props.row} class={['flex', { 'bg-primary-soft': hasRowNames() && row + 1 === props.row }]}>
                <For each={entries()} keyed={false}>
                  {(entry, column) => (
                    <span
                      class={[
                        'grid h-8 place-items-center border-3 tabular-nums',
                        width(),
                        row + 1 === props.row && column + 1 === props.column ? 'rounded-full border-ball font-semibold' : 'border-transparent',
                      ]}
                    >
                      {written(entry())}
                    </span>
                  )}
                </For>
              </div>
            )}
          </For>
        </div>
      </div>
    </div>
  );
}
