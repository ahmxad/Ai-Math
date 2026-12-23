import { test as base } from '@playwright/test';

export { expect } from '@playwright/test';

/**
 * Every test fails on uncaught errors, console errors and warnings (which is where Solid
 * prints its diagnostics), failed responses, and any request that leaves this machine.
 */
export const test = base.extend<{ cleanBrowser: void }>({
  cleanBrowser: [
    async ({ context }, use) => {
      const problems: string[] = [];
      context.on('weberror', error => problems.push(`uncaught: ${error.error().message}`));
      context.on('console', message => {
        if (message.type() === 'error' || message.type() === 'warning') {
          problems.push(`console ${message.type()}: ${message.text()}`);
        }
      });
      context.on('response', response => {
        if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`);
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
