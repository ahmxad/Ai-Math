/**
 * The app's mark: a ball rolls down a curve as lessons are completed, the way training rolls an
 * AI towards its best settings. Decorative: the same progress is always written next to it.
 */
export function ProgressCurve(props: { readonly share: number }) {
  // The curve is y = x² for x from −1 to 0, drawn 100 wide and 52 high on its left side.
  const x = () => -(1 - props.share);
  return (
    <svg viewBox="-6 -24 232 94" class="w-32 flex-none" aria-hidden="true">
      <path
        d="M10 10 Q110 114 210 10"
        fill="none"
        stroke="var(--color-primary)"
        stroke-width="9"
        stroke-linecap="round"
        opacity="0.35"
      />
      <circle
        cx={110 + 100 * x()}
        cy={62 - 52 * x() * x() - 17}
        r="13"
        fill="var(--color-ball)"
        stroke="var(--color-ball-edge)"
        stroke-width="3"
      />
    </svg>
  );
}
