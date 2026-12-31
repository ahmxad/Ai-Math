/** A new page puts the focus on its title, so that a screen reader reads it. While the app starts, the browser reads the page by itself. */
export function focusTitle(page: ParentNode): void {
  if (document.querySelector('#first:not(.gone)')) return;
  const heading = page.querySelector('h1');
  if (!heading) return;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}
