import { For, Show } from 'solid-js';
import { formatNumber, type Values } from '../../services/math.ts';
import { isRounded, type Traced } from '../../services/mini-transformer.ts';
import { miniTables, miniText, type VisualOf } from '../../services/visuals.ts';
import { RichText } from '../RichText.tsx';

const written = (value: number) => (Number.isFinite(value) ? formatNumber(value) : '−∞');

/** Tables of the mini transformer, worked out when they are drawn. The chosen entry of the last one has a ring. */
export function MiniTransformer(props: { readonly visual: VisualOf<'mini-transformer'>; readonly values: Values }) {
  const tables = () => miniTables(props.visual, props.values);
  const row = () => props.values.row ?? props.visual.selected?.row;
  const column = () => props.values.column ?? props.visual.selected?.column;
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
            <MiniTable table={table()} row={row()} column={index === tables().length - 1 ? column() : undefined} />
          )}
        </For>
      </div>
    </div>
  );
}

function MiniTable(props: { readonly table: Traced; readonly row?: number; readonly column?: number }) {
  const hasRowNames = () => props.table.rowNames.some(name => name !== '');
  const isShortened = () => props.table.rows.some(row => row.some(isRounded));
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
              <For each={names()}>{name => <span class="w-10.5 text-center text-muted">{name}</span>}</For>
            </div>
          )}
        </Show>
        <Show when={hasRowNames()}>
          <div class="col-start-1 grid text-end">
            <For each={props.table.rowNames}>{name => <span class="grid h-8 items-center">{name}</span>}</For>
          </div>
        </Show>
        <div class="matrix-brackets grid px-1.5">
          <For each={props.table.rows} keyed={false}>
            {(entries, row) => (
              <div class={['flex', { 'bg-primary-soft': hasRowNames() && row + 1 === props.row }]}>
                <For each={entries()} keyed={false}>
                  {(entry, column) => (
                    <span
                      class={[
                        'grid h-8 place-items-center border-3 tabular-nums',
                        props.table.columnNames || isShortened() ? 'w-10.5' : 'w-9',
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
