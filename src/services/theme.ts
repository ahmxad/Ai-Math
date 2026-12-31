export type Theme = 'system' | 'light' | 'dark';

const KEY = 'ai-math-quest-theme';

/** Night comes first: the glass gives its own light there. Day, and following the device, are choices. */
export function savedTheme(): Theme {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === 'light' || saved === 'system' ? saved : 'dark';
  } catch {
    return 'dark';
  }
}

export function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  // A contrast theme of the device replaces only some of our colours. The others have to fit its background.
  const isOfDevice = theme === 'system' || window.matchMedia?.('(forced-colors: active)').matches;
  if (isOfDevice) delete root.dataset.theme;
  else root.dataset.theme = theme;
  // The phone's status bar takes the colour of the page.
  const isDark = isOfDevice ? window.matchMedia?.('(prefers-color-scheme: dark)').matches : theme === 'dark';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', isDark ? '#070c0f' : '#f1f5f4');
}

export function chooseTheme(theme: Theme): void {
  applyTheme(theme);
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // The choice then lasts until the page is closed.
  }
}
