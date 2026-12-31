import { Show } from 'solid-js';

/**
 * One family, cut from glass. The rules: a grid of 24, straight cuts and no curves, one line width, and one pane that catches the light. The pane is
 * faint at rest and full when the thing is chosen.
 */
const ICONS = {
  // Places
  today: { line: 'M12 7l3.5 1.5L17 12l-1.5 3.5L12 17l-3.5-1.5L7 12l1.5-3.5zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M19 5l-1.4 1.4M6.4 17.6L5 19', pane: 'M12 7l3.5 1.5L17 12H7l1.5-3.5z' },
  course: { line: 'M3 20L7 8l5 3-2 9zM13.5 20l1.5-9-2-4 4-4 4 6-2 11z', pane: 'M13.5 20l1.5-9-2-4 4-4 4 6-2 11z' },
  practice: { line: 'M4 11V8l3-3h9M13 2l3 3-3 3M20 13v3l-3 3H8M11 22l-3-3 3-3', pane: 'M12 8.5l3.5 3.5-3.5 3.5L8.5 12z' },
  book: { line: 'M12 6L4 4v14l8 2 8-2V4zM12 6v14', pane: 'M12 6l8-2v14l-8 2z' },
  symbols: { line: 'M18 4H6l7 8-7 8h12', pane: 'M6 4h12l-3 3H8.6z' },
  lab: { line: 'M8.5 3h7M10 3v6L4 21h16L14 9V3', pane: 'M7 15h10l3 6H4z' },
  goal: { line: 'M6 21V3M6 4h13l-4 4 4 4H6', pane: 'M6 4h13l-4 4 4 4H6z' },
  map: { line: 'M12 2l3 3-3 3-3-3zM6 16l3 3-3 3-3-3zM18 16l3 3-3 3-3-3zM12 8v4M6 16v-4h12v4', pane: 'M12 2l3 3-3 3-3-3z' },
  bookmark: { line: 'M6 3h12v18l-6-5-6 5z', pane: 'M6 3h12v18l-6-5-6 5z' },
  mistake: { line: 'M4 4h11l5 5v11H4zM9 10.5l6 6M15 10.5l-6 6', pane: 'M15 4l5 5h-5z' },
  download: { line: 'M12 3v11M7 9.5l5 5 5-5M4 16v5h16v-5', pane: 'M4 17h16v4H4z' },
  backup: { line: 'M4 4h12l4 4v12H4zM8 4v5h7V4M8 20v-6h8v6', pane: 'M8 14h8v6H8z' },
  phone: { line: 'M7 2h10v20H7zM11 19h2', pane: 'M7 2h10v14H7z' },
  search: { line: 'M10 3l5 2 2 5-2 5-5 2-5-2-2-5 2-5zM15 15l6 6', pane: 'M10 3l5 2 2 5H3l2-5z' },
  you: { line: 'M10 3h4l2.5 2.5v4L14 12h-4L7.5 9.5v-4zM3 21v-2l3.5-3.5h11L21 19v2', pane: 'M10 3h4l2.5 2.5v4L14 12h-4L7.5 9.5v-4zM3 21v-2l3.5-3.5h11L21 19v2z' },
  list: { line: 'M10 6h10M10 12h10M10 18h10', pane: 'M5 3.5L7.5 6 5 8.5 2.5 6zM5 9.5L7.5 12 5 14.5 2.5 12zM5 15.5L7.5 18 5 20.5 2.5 18z' },
  settings: { line: 'M3 7h9M18 7h3M3 17h3M12 17h9M15 4l3 3-3 3-3-3zM9 14l3 3-3 3-3-3z', pane: 'M15 4l3 3-3 3-3-3z' },
  // Actions
  back: { line: 'M15 5l-7 7 7 7' },
  close: { line: 'M6 6l12 12M18 6L6 18' },
  delete: { line: 'M9 5h11v14H9l-6-7zM12.5 9.5l4 5M16.5 9.5l-4 5' },
  down: { line: 'M12 5v14M6 13l6 6 6-6' },
  hint: { line: 'M9 18h6M10 21h4M9 15l-2.5-4L8 5l4-2 4 2 1.5 6L15 15z', pane: 'M12 3l4 2 1.5 6L15 15h-3z' },
  minus: { line: 'M6 12h12' },
  right: { line: 'M5 12h14M13 6l6 6-6 6' },
  plus: { line: 'M6 12h12M12 6v12' },
  // States of a lesson
  check: { line: 'M5 12.5l4.5 4.5L19 7.5' },
  started: { line: 'M12 3.5l7 8.5-7 8.5L5 12z', pane: 'M5 12h14l-7 8.5z' },
  open: { line: 'M12 3.5l7 8.5-7 8.5L5 12z' },
  skipped: { line: 'M5 6l6 6-6 6M13 6l6 6-6 6' },
  // Badges for finished lessons: one shard, and more of them
  shard: { line: 'M12 3l5 8-5 10-5-10z', pane: 'M12 3l5 8H7z' },
  shards: { line: 'M8 3l4 7-4 8-4-8zM16 6l4 7-4 8-4-8z', pane: 'M16 6l4 7-4 8-4-8z' },
  pile: { line: 'M12 2l3.5 5L12 13 8.5 7zM6 11l3.5 5L6 22l-3.5-6zM18 11l3.5 5-3.5 6-3.5-6z', pane: 'M6 11l3.5 5L6 22l-3.5-6zM18 11l3.5 5-3.5 6-3.5-6z' },
  hoard: { line: 'M12 2l3 4-3 4-3-4zM7 9l3 4-3 4-3-4zM17 9l3 4-3 4-3-4zM12 14l3 4-3 4-3-4z', pane: 'M12 2l3 4-3 4-3-4zM7 9l3 4-3 4-3-4zM17 9l3 4-3 4-3-4zM12 14l3 4-3 4-3-4z' },
  // Levels, each from its own mathematics
  numbers: { line: 'M2 18h20M6 15v6M12 15v6M18 15v6', pane: 'M12 3l3.5 4.5L12 12 8.5 7.5z' },
  functions: { line: 'M3 21L9 10l5 5 6-12', pane: 'M3 21L9 10l5 5 6-12v18z' },
  vectors: { line: 'M4 20L19 5M9 5h10v10', pane: 'M19 5v10L9 5z' },
  chance: { line: 'M3 20v-4h4v-6h3V4h4v6h3v6h4v4z', pane: 'M10 4h4v16h-4z' },
  change: { line: 'M4 3l2.5 9L12 18l5.5-6L20 3M4 21h16', pane: 'M12 7.5l3 3.5-3 3.5L9 11z' },
  learning: { line: 'M3 5h5v5h4v5h4v4h5', pane: 'M17 4l3.5 3.5L17 11l-3.5-3.5z' },
  attention: { line: 'M12 6L4.5 18M12 6v12M12 6l7.5 12', pane: 'M12 2l4 4-4 4-4-4zM4.5 16l2 2-2 2-2-2zM12 15l3 3-3 3-3-3zM19.5 16.5l1.5 1.5-1.5 1.5-1.5-1.5z' },
  papers: { line: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h4', pane: 'M14 3l4 4h-4z' },
} as const satisfies Record<string, { readonly line: string; readonly pane?: string }>;

export type IconName = keyof typeof ICONS;
/** The icon of a level: `unit.numbers` has the one called `numbers`. */
export const levelIcon = (unitId: string): IconName => {
  const name = unitId.slice('unit.'.length);
  return name in ICONS ? (name as IconName) : 'open';
};

/** Always decorative: the control around it carries the name. */
export function Icon(props: { readonly name: IconName; readonly isOn?: boolean; readonly size?: 'large' }) {
  const icon = (): { readonly line: string; readonly pane?: string } => ICONS[props.name];
  return (
    <svg viewBox="0 0 24 24" class={['icon flex-none', props.size === 'large' ? 'size-8' : 'size-6', { 'icon-on': props.isOn }]} aria-hidden="true">
      <Show when={icon().pane}>{pane => <path class="icon-pane" d={pane()} />}</Show>
      <path d={icon().line} fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="miter" />
    </svg>
  );
}
