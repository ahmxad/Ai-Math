import { test as base, type Locator, type Page } from '@playwright/test';

export { expect } from '@playwright/test';

/**
 * Nothing loads any more, and the app has looked at what is stored. A page that is left earlier breaks off its own requests, and Firefox and WebKit report
 * each of them as an error. A person who does that loses nothing. `course.json` is the last file that the app asks for when it
 * starts. After ten seconds the page is left anyway, and then the test hears of it.
 */
export const isAtRest = (page: Page) =>
  page
    .evaluate(async () => {
      if (!location.protocol.startsWith('http')) return;
      const end = performance.now() + 10_000;
      for (let quiet = 0, before = -1; quiet < 5 && performance.now() < end; ) {
        await new Promise(done => setTimeout(done, 100));
        const files = performance.getEntriesByType('resource');
        const isStarted = files.some(({ name }) => name.endsWith('/course.json'));
        quiet = isStarted && document.fonts.status === 'loaded' && files.length === before ? quiet + 1 : 0;
        before = files.length;
      }
      // Then the app looks at what is stored, one question after the other. Each of these is answered after the one of the app that waits at that moment.
      for (let question = 0; question < 8; question++) await globalThis.caches?.keys();
    })
    // The page is being replaced already, by the app itself.
    .catch(() => {});

/** Nothing lies over all of it. Firefox does not scroll when a part of a control is in sight already, so a part is enough. */
export const isSeen = (control: Locator) =>
  control.evaluate(own => {
    const { left, top, width, height } = own.getBoundingClientRect();
    return [0.1, 0.3, 0.5, 0.7, 0.9].some(share => own.contains(document.elementFromPoint(left + width / 2, top + height * share)));
  });

/** On a busy computer, Firefox sometimes starts without WebGL and says so. Then the painted picture stays, as it should. For `allowed`, where a test asks for live glass. */
export const isRefused = (problem: string) => problem.includes('Failed to create WebGL context');

/**
 * Every test fails on uncaught errors, console errors and warnings (which is where Solid
 * prints its diagnostics), failed responses, and any request that leaves this machine.
 * Nothing is ignored in general.
 */
export const test = base.extend<{ cleanBrowser: void; graphics: string; allowed: ((problem: string) => boolean)[] }>({
  /** The test browser has no graphics chip. Live glass is only drawn where a test asks for it. */
  graphics: ['still', { option: true }],
  /** One test puts in here what it causes on purpose, as exact as possible and with the reason. A line is what happened, then the address. */
  allowed: async ({}, use) => use([]),
  cleanBrowser: [
    async ({ context, page, browserName, graphics, allowed }, use) => {
      // There is no touch in the Firefox of the tests, so it uses the mouse.
      if (browserName === 'firefox') Object.getPrototypeOf(page.locator('html')).tap = Object.getPrototypeOf(page.locator('html')).click;
      if (browserName !== 'chromium') {
        const restFirst = (page: Page) => {
          const { goto, reload } = page;
          page.goto = async (...to) => (await isAtRest(page), goto.apply(page, to));
          page.reload = async (...how) => (await isAtRest(page), reload.apply(page, how));
        };
        restFirst(page);
        context.on('page', restFirst);
      }
      await context.addInitScript(choice => {
        // Pages without an address have no storage.
        if (location.protocol.startsWith('http') && !localStorage.getItem('ai-math-quest-graphics')) localStorage.setItem('ai-math-quest-graphics', choice);
        // An element that changes its size while sizes are reported. Every browser tells only the page, and WebKit tells the test, if the computer is slow.
        addEventListener('error', ({ message }) => {
          if (message.includes('ResizeObserver')) console.error(message);
        });
      }, graphics);
      const problems: string[] = [];
      context.on('weberror', error => problems.push(`uncaught: ${error.error().message}`));
      context.on('console', message => {
        if (message.type() === 'error' || message.type() === 'warning') problems.push(`console ${message.type()}: ${message.text()} ${message.location().url}`);
      });
      context.on('response', response => {
        if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`);
      });
      context.on('request', request => {
        const { hostname, protocol } = new URL(request.url());
        if (protocol.startsWith('http') && hostname !== 'localhost') problems.push(`request to another host: ${request.url()}`);
      });
      await use();
      const found = problems.filter(problem => !allowed.some(isAllowed => isAllowed(problem)));
      if (found.length > 0) throw new Error(`The browser was not clean:\n${found.join('\n')}`);
    },
    { auto: true },
  ],
});
