/** Proves the installed libraries work with each other. The app does not use all of them yet. */
import { createSignal, flush } from 'solid-js';
import { render } from '@solidjs/web';
import { createRouter, memoryHistory, useParams } from '@solidjs/router';
import { createEmptyCard, fsrs, Rating, type Card } from 'ts-fsrs';
import { expect, test } from 'vitest';
import type { FsrsCardData } from '../../src/contracts/progress.ts';
import { expectNoSolidDiagnostics } from '../setup-solid.ts';

test('Solid Router 2 matches a route and its parameters', () => {
  const Lesson = () => {
    const params = useParams();
    return <p>lesson {params.id}</p>;
  };
  const Router = createRouter({
    history: memoryHistory('/lesson/7'),
    routes: [
      { path: '/', component: () => <p>home</p> },
      { path: '/lesson/:id', component: Lesson },
    ],
  });
  const root = document.createElement('div');
  const dispose = render(() => <Router />, root);
  flush();
  expect(root.textContent).toBe('lesson 7');
  dispose();
});

test('an FSRS card survives a JSON round trip through the progress contract', () => {
  const now = new Date('2026-01-31T09:30:00.000Z');
  const { card } = fsrs().next(createEmptyCard(now), now, Rating.Good);

  const stored: FsrsCardData = JSON.parse(
    JSON.stringify({ ...card, last_review: card.last_review ?? null }),
  );
  const { last_review, ...rest } = stored;
  const restored: Card = {
    ...rest,
    due: new Date(stored.due),
    ...(last_review === null ? {} : { last_review: new Date(last_review) }),
  };

  expect(restored).toEqual(card);
  expect(fsrs().next(restored, restored.due, Rating.Good).card.reps).toBe(2);
});

test('a Solid diagnostic fails the test that caused it', () => {
  const UntrackedRead = (props: { readonly name: string }) => {
    const name = props.name;
    return <p>{name}</p>;
  };
  const [name] = createSignal('x');
  const dispose = render(() => <UntrackedRead name={name()} />, document.createElement('div'));
  dispose();
  expect(expectNoSolidDiagnostics).toThrow('STRICT_READ_UNTRACKED');
});
