/** How the page may scroll by itself. The CSS rule for less motion does not cover scrolling by code. */
export const scrollBehavior = (): ScrollBehavior =>
  document.documentElement.hasAttribute('data-still') || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
