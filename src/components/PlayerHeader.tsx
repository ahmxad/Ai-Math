import type { JSX } from '@solidjs/web';
import { links } from '../services/links.ts';
import { Icon } from './Icon.tsx';
import { SaveNotice } from './SaveNotice.tsx';

/** The bar above a lesson, a review or the placement test: close, how far, and storage problems. */
export function PlayerHeader(props: {
  readonly closeLabel: string;
  /** From 0 to 1. */
  readonly share: number;
  readonly children?: JSX.Element;
}) {
  return (
    <header class="sticky top-0 z-10 bg-ground pt-[env(safe-area-inset-top)]">
      <div class="flex h-16 items-center gap-3 px-3">
        <a href={links.home} class="icon-button" aria-label={props.closeLabel}>
          <Icon name="close" />
        </a>
        <div class="h-2.5 flex-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
          <div
            class="h-full rounded-full bg-primary transition-[width] duration-300"
            style={{ width: `${props.share * 100}%` }}
          />
        </div>
        {props.children}
      </div>
      <SaveNotice />
    </header>
  );
}
