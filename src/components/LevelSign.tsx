import { Show } from 'solid-js';
import type { UnitId } from '../contracts/curriculum.ts';
import { formulaPart } from '../services/formula.ts';
import { Icon, levelIcon } from './Icon.tsx';
import { RichText } from './RichText.tsx';

/** The part of the formula that belongs to a level, in the colour of the level once it is started. */
export function LevelSign(props: { readonly unitId: UnitId; readonly index: number; readonly isOn: boolean }) {
  return (
    <span
      class="w-14 flex-none text-center text-xl"
      style={{ color: props.isOn ? `color-mix(in oklab, var(--color-level-${props.index + 1}), var(--color-ink) 35%)` : 'var(--color-muted)' }}
      aria-hidden="true"
    >
      <Show when={formulaPart(props.unitId)} fallback={<Icon name={levelIcon(props.unitId)} />}>
        {part => <RichText text={`$${part().latex}$`} />}
      </Show>
    </span>
  );
}
