import { flush } from 'solid-js';
import { render } from '@solidjs/web';
import { afterEach, expect, test } from 'vitest';
import App from '../../src/App.tsx';

let dispose = () => {};
afterEach(() => {
  dispose();
  document.body.innerHTML = '';
});

test('the smoke screen renders a formula and reacts to taps', () => {
  dispose = render(() => <App />, document.body);

  expect(document.querySelector('h1')?.textContent).toBe('AI Math Quest');
  expect(document.querySelector('.katex math')).not.toBeNull();

  const status = document.querySelector('[role=status]');
  expect(status?.textContent).toBe('0 + 2 = 2');
  for (let tap = 0; tap < 3; tap++) document.querySelector('button')?.click();
  flush();
  expect(status?.textContent).toBe('3 + 2 = 5, so x is 3');
});
