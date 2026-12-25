/** How much of the glass this device draws. The choice stays on this device, beside the choice of colours. */
export type Graphics = 'auto' | 'full' | 'simple' | 'still';
/** What is really drawn. */
export type Drawn = Exclude<Graphics, 'auto'>;

const KEY = 'ai-math-quest-graphics';
const TOO_MUCH = 'ai-math-quest-graphics-too-much';
const CHOICES: readonly string[] = ['full', 'simple', 'still'];

const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // It then lasts until the page is closed.
  }
};

export function savedGraphics(): Graphics {
  const saved = read(KEY);
  return saved && CHOICES.includes(saved) ? (saved as Graphics) : 'auto';
}

/** Whoever draws the glass listens here. */
export const GRAPHICS_CHANGED = 'graphics-changed';
/** Tells the CSS about "No motion". */
export const markStill = () => document.documentElement.toggleAttribute('data-still', savedGraphics() === 'still');
export function chooseGraphics(choice: Graphics): void {
  write(KEY, choice);
  markStill();
  // Choosing "Automatic" again is also the way to have the device tested again.
  if (choice === 'auto') write(TOO_MUCH, '');
  window.dispatchEvent(new CustomEvent<Graphics>(GRAPHICS_CHANGED, { detail: choice }));
}

const today = () => new Date().toDateString();
/** Full was too much today. A hot phone can be fine tomorrow, so it is tried again on another day. */
export const wasTooMuch = () => read(TOO_MUCH) === today();
export const noteTooMuch = () => write(TOO_MUCH, today());

/**
 * Watches real frames and says when to change. It starts low, goes up once at most, and never goes up again after it had to go down: a picture that
 * keeps changing is worse than a simple one.
 */
export class Pace {
  private times: number[] = [];
  private waits = 0;
  private late = 0;
  private hasFailed: boolean;
  constructor(hasFailed: boolean) {
    this.hasFailed = hasFailed;
  }
  /** After a change, old frames say nothing. */
  reset() {
    this.times = [];
    this.waits = 0;
    this.late = 0;
  }
  /** While simple: did the device finish the frame long before the next one was due? */
  simple(isEarly: boolean): 'up' | null {
    this.waits += 1;
    if (!isEarly) this.late += 1;
    if (this.waits < 36) return null;
    const isFast = this.late <= 2;
    this.reset();
    return isFast && !this.hasFailed ? 'up' : null;
  }
  /** While full: milliseconds since the frame before. Three slow quarters of a second in a row are too many. */
  full(milliseconds: number): 'down' | null {
    this.times.push(milliseconds);
    if (this.times.length < 30) return null;
    const middle = [...this.times].sort((a, b) => a - b)[21]!;
    this.times = [];
    if (middle < 21) this.late = Math.max(0, this.late - 1);
    else this.late += middle > 34 ? 2 : 1;
    if (this.late < 2) return null;
    this.reset();
    return 'down';
  }
  /** Even the smallest version of full was too slow. */
  fail() {
    this.hasFailed = true;
  }
}
