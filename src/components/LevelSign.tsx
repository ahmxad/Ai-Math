import type { JSX } from '@solidjs/web';
import { Show, useContext } from 'solid-js';
import type { UnitId } from '../contracts/curriculum.ts';
import { formulaPart } from '../services/formula.ts';
import { CurriculumContext } from '../state/curriculum.ts';
import { Icon, levelIcon } from './Icon.tsx';
import { RichText } from './RichText.tsx';

/** The colour of a level, counted from 0, for everything inside. */
export const levelColour = (index: number) => ({ '--level': `var(--color-theme-${index + 1}, var(--color-edge))` });

/** A page that belongs to a level, in the light of this level. */
export function LevelLight(props: { readonly unitId: UnitId; readonly children: JSX.Element }) {
  const { units } = useContext(CurriculumContext);
  return (
    <div class="level-light" style={levelColour(units.findIndex(({ unit }) => unit.id === props.unitId))}>
      {props.children}
    </div>
  );
}

/** The part of the formula that belongs to a level, in the colour of the level: soft until the level is started. */
export function LevelSign(props: { readonly unitId: UnitId; readonly index: number; readonly isOn: boolean }) {
  return (
    <span class={['level-sign', { 'level-sign-on': props.isOn }]} style={levelColour(props.index)} aria-hidden="true">
      <Show when={formulaPart(props.unitId)} fallback={<Icon name={levelIcon(props.unitId)} />}>
        {part => <RichText text={`$${part().latex}$`} />}
      </Show>
    </span>
  );
}

/** How much is finished, from 0 to 1. Decorative: the numbers stand beside it. */
export function LevelBar(props: { readonly share: number }) {
  return (
    <span class="level-bar block" aria-hidden="true">
      <span style={{ width: `${props.share * 100}%` }} />
    </span>
  );
}
