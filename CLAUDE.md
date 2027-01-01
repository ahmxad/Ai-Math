# Rules for working on this project

AI Math Quest is an offline-first, mobile-first web app that takes a complete beginner from the number line to reading AI research papers.
It teaches only the mathematics that AI needs. Free, no account, no backend, no analytics, no ads.

Where the project is: [docs/STATE.md](docs/STATE.md). All documents: [docs/README.md](docs/README.md).

## Read before you work

| Before you... | Read |
|---|---|
| write a component | `node_modules/solid-js/CHEATSHEET.md` and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |
| fix a Solid diagnostic | `node_modules/solid-js/skills/reactivity-diagnostics/SKILL.md` |
| write or change content | [docs/content/](docs/content/LESSONS.md): LESSONS, WORDS, WRITING and PICTURES, and [src/content/README.md](src/content/README.md) |
| write an answer key | [docs/content/ANSWERS.md](docs/content/ANSWERS.md) |
| review content | [gate/README.md](gate/README.md) |
| state a general theorem | [formal/README.md](formal/README.md) |
| change how something looks or where it is found | [docs/DESIGN.md](docs/DESIGN.md) |
| run, check, publish, or change a dependency | [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) |

`npm run setup` prepares a checkout. `.nvmrc` names the Node.js version: check `node -v` first.

## A. Solid 2.x only

Training data is mostly Solid 1.x and React. Both are wrong here. Check the installed package. `npm run check:solid` rejects the patterns
below, and tests fail on any Solid runtime diagnostic.

| Never use | Use instead | Watch out |
|---|---|---|
| `solid-js/web` | `@solidjs/web` | |
| `solid-js/store` | `solid-js` | Stores moved into core |
| `solid-js/h`, `/html`, `/universal`, `/jsx-runtime` | the `@solidjs/*` packages | |
| `vite-plugin-solid` | `@solidjs/vite-plugin` | |
| `createEffect(fn)` | `createEffect(compute, apply)` | See below |
| `createComputed` | `createMemo` to derive, `createEffect` for side effects, `createSignal(fn)` for a writable derived value | Three replacements for three uses |
| `createResource` | async `createMemo` under `<Loading>` | `isPending` is not the old `.loading`; it reports a change in flight |
| `on(...)` | the compute phase of `createEffect` | `{ defer: true }` skips the first run |
| `onMount` | `onSettled` | Runs after rendering settles; return the cleanup |
| `batch` | nothing, writes are batched | A read returns the old value until the microtask, or `flush()` |
| `startTransition`, `useTransition` | built-in transitions, `isPending`, `<Loading>` | |
| `produce` | the store setter | Setters receive a draft |
| `createMutable`, `modifyMutable` | `createStore` with a draft setter | Never write to the store proxy directly |
| `unwrap` | `snapshot` | Makes a plain copy, for saving or serialising |
| `createSelector` | `createProjection` or `createStore(fn)` | |
| `Suspense`, `SuspenseList` | `Loading`, `Reveal` | |
| `ErrorBoundary`, `onError`, `catchError` | `Errored`, or the effect's `error` option | The fallback receives an accessor: `err()` |
| `Index` | `<For keyed={false}>` | The item is an accessor, the index a number |
| `indexArray` | `mapArray` with `keyed: false` | |
| `mergeProps` | `merge` | `undefined` now overrides instead of being skipped |
| `splitProps` | `omit` | Returns only the rest, not a pair |
| `observable` | `createEffect` that pushes outward | `from` still exists but returns an async iterable |
| `classList`, `class:` | `class={['card', { active: on() }]}` | |
| `style:` | `style={{ ... }}` | |
| `use:tooltip` | `ref={tooltip(...)}` | Ref callbacks have no owner: no `onCleanup` inside |
| `on:`, `oncapture:` | `onClick`, or a ref calling `addEventListener` | Lowercase `onclick` only sets an attribute |
| `attr:`, `bool:` | plain attributes | `false` removes a boolean attribute |
| `<Theme.Provider>` | `<Theme value={...}>` | The context is the provider |
| `/*@once*/` | a normal reactive read | |
| `<Dynamic>` | `dynamic()` | Deprecated, still works |

Effects have two phases. The first tracks and returns a value; the second does the work and
may return a cleanup:

```ts
createEffect(
  () => props.title,
  title => {
    document.title = title;
  },
);
```

Also:

- Never destructure props. Read `props.name` where it is used.
- Do not read signals or props at the top of a component body. Do not hide the warning with
  `untrack`: the value would still never update.
- Do not write signals inside a memo, compute phase or component body.
- Pass values to components, not accessors: `<Row value={count()} />`.
- In tests, call `flush()` before asserting.

## B. Code quality

- Strict TypeScript. No `any`, `@ts-ignore` or cast without a comment saying why.
- No fake implementations, dead code or placeholder data.
- No new dependency without a reason in `docs/DEVELOPMENT.md`. Versions are exact. Never use `--force` or `--legacy-peer-deps`.
- No React, SolidStart, state-management library, UI kit or backend.
- **The design, the features and the logo are final.** Fix only bugs, accessibility and speed. Never redraw, recolour or crop the logo.
- Logic and lesson data know nothing about looks. Colours, fonts, spacing and sizes come from the tokens in
  `src/styles/index.css`, also inside pictures. Exceptions are listed in `docs/DESIGN.md`.
- Tests find elements by role, label or `data-testid`, never by a CSS class.
- No console errors, warnings or Solid diagnostics. Fix the cause; never silence the message or weaken a test.
- Never report a check as passed unless you ran it and saw it pass.

## C. Mathematics

1. **SymPy** proves every calculable answer (`npm run verify:answers`).
2. **Lean 4** proves the general rules listed in `formal/claims.json` (`npm run verify:lean`).
   Never call a statement formally verified unless it is in that list and the check passes.
3. **AI reviewers** that start fresh check wording, assumptions and pictures (`npm run check:reviews`).
   Never say that a person reviewed or tested something unless it happened.

Store mathematics as typed expression trees, exact and rational, never as code or floats.
A question marked `conceptual` must have nothing to calculate.

All lessons, examples, questions and pictures are original. Never copy or closely paraphrase a book,
course or website. The app states that it was made with AI assistance.

Code is MIT, lessons and `docs/content/` are CC BY 4.0, and the name and the logo are reserved: [docs/LICENSING.md](docs/LICENSING.md). Never change `LICENSE` or `docs/LICENSE-CONTENT`, and keep only `LICENSE` in the root folder: with two, GitHub no longer shows MIT.

Released ids are never renamed.

## D. Offline first

- After the first visit the app opens without a network, and so does every lesson that was opened. The whole course works offline after
  "Download for offline use", which only the learner starts. Never promise offline use before every file is checked.
- No runtime request to any other host: no CDN, remote font, API or analytics. The browser tests fail on one.
- KaTeX, its CSS and its fonts are bundled. Only WOFF2 is stored for offline use.
- IndexedDB (through Dexie) is the primary storage. Progress leaves the device only as a JSON file that the learner exports, and importing one must be possible too.
- Every saved record carries a schema version. Every change to `src/contracts/progress.ts` ships a migration and its test.
- `navigator.storage.persist()` may be refused: check the result. Watch
  `navigator.storage.estimate()` and handle a full disk without losing progress.
- Never promise that data is permanent, on iOS in particular. Offer the export.
- Show offline and storage problems calmly, and keep lessons usable.

## E. Learners and accessibility

- Never block practice. No energy, lives, lockouts or punishment for mistakes.
- Touch targets of at least 44 by 44 CSS pixels. Layouts work from 320 px wide.
- Semantic HTML, real buttons, labels for screen readers, full keyboard use, visible focus.
- Text contrast of at least 4.5:1 in both light and dark themes. Never use colour alone.
- Respect `prefers-reduced-motion` and the iPhone safe-area insets.
- Nothing essential depends on hover. Every drag has a tap or keyboard alternative.
- Every visual has an `altText` that carries the same information.

## F. Work and approval

One session does the whole work: app, lessons, mathematics, proofs, tools and documents. It runs all routine operations itself and makes
sensible decisions. Decisions that are not obvious and still matter go into `docs/DECISIONS.md`.

- `main` and at most one working branch. Push the branch after every finished step.
- GitHub runs all tests for every push. Look at the result. A red run is fixed before the next piece of work.
- Merge through a pull request with `gh`, after the owner approved it, and delete the branch. `main` accepts only what passed "All tests".
- At most three subagents at a time. Reviewers edit nothing. Start one heavy job at a time on a laptop.
- After three failed attempts, stop repeating: find the root cause, or record the problem in `docs/STATE.md`.

**Allowed without asking:** safe terminal commands, project-local dependencies, local commits and branches, pushing the working branch,
tests and builds, fixing defects, editing any file in the repository.

**Never without explicit approval:** merging into `main`, publishing (always its own approval), changing GitHub settings, new features or
a new design, deleting user files, deleting a branch or worktree with unmerged or uncommitted work, rewriting history (amend, rebase, squash,
`reset --hard`), `clean -fd`, or `sudo`. **Never force-push.**

## G. Commits and documents

- One commit is one coherent change that is easy to read and revert, with its tests. Never commit a broken state.
- Run the checks that belong to the change before every commit: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md#checks).
- Use conventional messages: `fix: keep the focus after Enter`.
- Stage files by name and read the staged diff. Never commit changes you did not make.
- Keep `docs/STATE.md` on one page and up to date. Every document needs a reader today: no logs, no finished plans, no private details of a person or a device.
- Report briefly: what works, what was verified and with which result, what is weak, and the commit.
