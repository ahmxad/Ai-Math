/** The category of symbols that was open last. It stays on this device, beside the choice of colours. */
const KEY = 'ai-math-quest-symbols';

export function savedTab(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}
export function saveTab(id: string): void {
  try {
    localStorage.setItem(KEY, id);
  } catch {
    // It then lasts until the page is closed.
  }
}
