import type { Named } from '../../services/lab.ts';

/** A small sample of a part of a picture: its shape and its colour. */
export function Look(props: { readonly look: Named['look'] }) {
  const colour = () => (props.look[1] === 'tint' ? 'var(--tint)' : `var(--color-${props.look[1]})`);
  const isLine = () => props.look[0] === 'line' || props.look[0] === 'dashes';
  const isRound = () => props.look[0] === 'dot' || props.look[0] === 'ring';
  const isFull = () => props.look[0] === 'area' || props.look[0] === 'dot';
  return (
    <svg viewBox="0 0 16 16" class="size-4 flex-none" aria-hidden="true">
      <path
        d={isLine() ? 'M1 8h14' : isRound() ? 'M3 8a5 5 0 1 0 10 0a5 5 0 1 0 -10 0' : 'M3 3h10v10H3z'}
        fill={isFull() ? colour() : 'none'}
        stroke={colour()}
        stroke-width={isLine() ? 3.5 : 2}
        stroke-dasharray={props.look[0] === 'dashes' ? '3.5 2.5' : undefined}
      />
    </svg>
  );
}
