import { createEffect } from 'solid-js';

/** Sets the page title. Without `page` it is just the name of the app. */
export function Title(props: { readonly page?: string }) {
  createEffect(
    () => (props.page ? `${props.page} · AI Math Quest` : 'AI Math Quest'),
    title => {
      document.title = title;
    },
  );
  return null;
}
