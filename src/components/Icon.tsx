const PATHS = {
  book: 'M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14',
  back: 'M15 5l-7 7 7 7',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  close: 'M6 6l12 12M18 6L6 18',
  delete: 'M9 5h11v14H9l-6-7zM12.5 9.5l4 5M16.5 9.5l-4 5',
  down: 'M12 5v14M6 13l6 6 6-6',
  hint: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.5.4.8 1 .8 1.6h5.4c0-.6.3-1.2.8-1.6A6 6 0 0 0 12 3z',
  learn: 'M4 6c3 12 5 13 8 13s5-1 8-13M12 12.5v.01',
  minus: 'M6 12h12',
  right: 'M5 12h14M13 6l6 6-6 6',
  plus: 'M6 12h12M12 6v12',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5',
  symbols: 'M18 5H7l6 7-6 7h11',
} as const;

export type IconName = keyof typeof PATHS;

/** Always decorative: the control around it carries the name. */
export function Icon(props: { readonly name: IconName }) {
  return (
    <svg viewBox="0 0 24 24" class="size-6 flex-none" fill="none" stroke="currentColor" aria-hidden="true">
      <path d={PATHS[props.name]} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}
