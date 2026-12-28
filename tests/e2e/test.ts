import { test as base } from '@playwright/test';

export { expect } from '@playwright/test';

/**
 * Every test fails on uncaught errors, console errors and warnings (which is where Solid
 * prints its diagnostics), failed responses, and any request that leaves this machine.
 */
export const test = base.extend<{ cleanBrowser: void; graphics: string; mayFail: boolean }>({
  /** The test browser has no graphics chip. Live glass is only drawn where a test asks for it. */
  graphics: ['still', { option: true }],
  /** For tests that break the connection on purpose: then failed requests are no mistake, and uncaught errors still are. */
  mayFail: [false, { option: true }],
  cleanBrowser: [
    async ({ context, page, browserName, graphics, mayFail }, use) => {
      // There is no touch in the Firefox of the tests, so it uses the mouse.
      if (browserName === 'firefox') Object.getPrototypeOf(page.locator('html')).tap = Object.getPrototypeOf(page.locator('html')).click;
      await context.addInitScript(choice => {
        // Pages without an address have no storage.
        if (location.protocol.startsWith('http') && !localStorage.getItem('ai-math-quest-graphics')) localStorage.setItem('ai-math-quest-graphics', choice);
      }, graphics);
      const problems: string[] = [];
      context.on('weberror', error => {
        // Firefox says this about a file that was still loading when a test left the page. At rest it says nothing.
        if (browserName === 'firefox' && error.error().message.includes('A ServiceWorker intercepted the request')) return;
        problems.push(`uncaught: ${error.error().message}`);
      });
      // GitHub Pages sends 404.html, which is the app, together with the status 404 for every address that is no file.
      const isAppAt404 = (url: string) => url.includes('/Ai-Math/') && !/\.\w+$/.test(new URL(url).pathname);
      context.on('console', message => {
        if (message.text().includes('404') && isAppAt404(message.location().url)) return;
        // A test that blocks the service worker on purpose gets this from Playwright.
        if (message.text() === 'Service Worker registration blocked by Playwright') return;
        // Chromium says this about itself when it has to show live glass without a graphics chip.
        if (message.text().includes('GPU stall due to ReadPixels')) return;
        // WebKit says this when a page is left while it asks what is stored. Nothing is lost: the next page asks again.
        if (browserName === 'webkit' && message.text() === 'Cache API operation failed: Context is stopped') return;
        // Advice of Firefox about the glass, which moves with the page. And what it says about files that were still loading when a page was left, as above.
        if (browserName === 'firefox' && /scroll-linked positioning effect|A ServiceWorker intercepted the request/.test(message.text())) return;
        if (mayFail) return;
        if (message.type() === 'error' || message.type() === 'warning') {
          problems.push(`console ${message.type()}: ${message.text()}`);
        }
      });
      context.on('response', response => {
        if (!mayFail && response.status() >= 400 && !(response.status() === 404 && response.request().isNavigationRequest() && isAppAt404(response.url()))) problems.push(`${response.status()} ${response.url()}`);
      });
      context.on('request', request => {
        const { hostname, protocol } = new URL(request.url());
        if (protocol.startsWith('http') && hostname !== 'localhost') {
          problems.push(`request to another host: ${request.url()}`);
        }
      });
      await use();
      if (problems.length > 0) throw new Error(`The browser was not clean:\n${problems.join('\n')}`);
    },
    { auto: true },
  ],
});
