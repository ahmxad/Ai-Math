import { afterEach } from 'vitest';
import { DEV, OBSERVE } from 'solid-js';

if (!DEV || !OBSERVE) throw new Error('Tests must run against the development build of Solid');

const capture = OBSERVE.diagnostics.capture();

/** Fails if Solid reported a warning or error since the last call. Runs after every app test. */
export function expectNoSolidDiagnostics(): void {
  const found = capture.events
    .filter(event => event.severity !== 'info')
    .map(event => `${event.code}: ${event.message}`);
  capture.clear();
  if (found.length > 0) throw new Error(`Solid reported ${found.length} diagnostic(s):\n${found.join('\n')}`);
}

afterEach(expectNoSolidDiagnostics);
