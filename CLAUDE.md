# AI Math Quest: project rules

An offline-first, mobile-first PWA that takes a complete beginner from zero mathematics to
reading AI research papers. It teaches only the mathematics AI needs. Free, no account, no
backend, no analytics, no ads.

What the app is becoming: [docs/design/APP-VISION.md](docs/design/APP-VISION.md). Where it differs from an older design note, the vision wins.

Where the project is now and what to do next: [docs/STATE.md](docs/STATE.md). Stages: [PLAN.md](PLAN.md).
Reasons for past choices: [docs/DECISIONS.md](docs/DECISIONS.md).

## Read before you work

| Before you... | Read |
|---|---|
| write a component | `node_modules/solid-js/CHEATSHEET.md` and [docs/solid-2-migration.md](docs/solid-2-migration.md) |
| fix a Solid diagnostic | `node_modules/solid-js/skills/reactivity-diagnostics/SKILL.md` |
| write or change content | [docs/LESSON-STANDARD.md](docs/LESSON-STANDARD.md), [docs/WORDS.md](docs/WORDS.md), [docs/PICTURES.md](docs/PICTURES.md), [src/content/README.md](src/content/README.md) |
| write an answer key | [docs/MATH-VERIFICATION.md](docs/MATH-VERIFICATION.md) |
| state a general theorem | [docs/FORMAL-VERIFICATION.md](docs/FORMAL-VERIFICATION.md) |
| change how something looks or where it is found | [docs/design/APP-VISION.md](docs/design/APP-VISION.md), all of it, then [docs/REDESIGN-NOTES.md](docs/REDESIGN-NOTES.md) |
| start a subagent or merge a branch | [docs/AGENT-WORKFLOW.md](docs/AGENT-WORKFLOW.md) |
| change a dependency | [docs/dependency-compatibility.md](docs/dependency-compatibility.md) |

## Commands

`npm run setup` prepares a checkout and is required once in every new worktree. All scripts are in `package.json`.

- Before every commit, run the checks that are relevant to the change. [docs/STATE.md](docs/STATE.md) names them.
- After every push, GitHub runs everything: the full `npm run check`, Lean, and all browser tests in Chromium, Firefox and WebKit
  (`.github/workflows/tests.yml`). `main` accepts only a commit whose job "All tests" passed, and only such a commit can be published.
- Look at the result of every push. A red run is fixed before the next unit of work, and never explained away.
- The phone (`ssh pixel true`, once more after `adb forward tcp:8022 tcp:8022`) is for measuring speed and for looking. It is not needed for tests.
- On the laptop, start one heavy job at a time. In reports, say which machine ran each check.

A `SessionStart` hook puts the Node.js version from `.nvmrc` on your `PATH`. If `node -v` still shows
an older one, prefix commands with
`PATH="$HOME/.local/share/nodejs/node-v24.24.0-linux-x64/bin:$PATH"`. Do not ask the user to.

## A. Solid 2.x only

Your training data is mostly Solid 1.x and React. Both are wrong here. Check the installed
package, not your memory. `npm run check:solid` rejects the patterns below, and tests fail on
any Solid runtime diagnostic.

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
- No new dependency without a reason recorded in `docs/dependency-compatibility.md`. Versions
  are exact. Never use `--force` or `--legacy-peer-deps`.
- No React, SolidStart, state-management library, UI kit or backend.
- The design and the features are final (2026-12-27), except for what [docs/FINAL-STAGE.md](docs/FINAL-STAGE.md) orders. Fix only bugs, accessibility and speed. Explorations live in `prototypes/`, which never ships and is exempt from
  sections A and B, but not from C, D and E.
- The logo is final too: the user chose it on 2026-12-31. Never redraw, recolour or crop it. The icons are in `public/`, and the mark without a ground for other uses is in `docs/logo/`.
- Logic and lesson data know nothing about looks. Colours, fonts, spacing and sizes come from the tokens in
  `src/styles/index.css`, also inside pictures. List every exception in `docs/REDESIGN-NOTES.md`.
- Tests find elements by role, label or `data-testid`, never by a CSS class.
- No console errors, warnings or Solid diagnostics. Fix the cause; never silence the message.
- Never report a check as passed unless you ran it and saw it pass.

## C. Mathematics

Three layers, none of which replaces another:

1. **SymPy** proves every calculable answer (`npm run verify:answers`).
2. **Lean 4** proves the general rules listed in `formal/claims.json` (`npm run verify:lean`).
   24 rules are enough for now: add new ones only in levels 5 and 6.
   Never call a statement formally verified unless it is in that list and the check passes.
3. **Fresh AI reviewers** check wording, assumptions and pictures, and the user gives human feedback.
   Never say that a human reviewed something unless the user did.

Store mathematics as typed expression trees, exact and rational, never as code or floats.
A question marked `conceptual` must have nothing to calculate.

All lessons, examples, questions and pictures are original. Never copy or closely paraphrase a book,
course or website. State in the app that it was made with AI assistance.

## D. Offline first

- After the first visit the app opens without a network, and so does every lesson that was opened. The whole course works offline after
  "Download for offline use", which only the learner starts. Never promise offline use before every file is checked. No runtime request to any other host:
  no CDN, remote font, API or analytics. The browser tests fail on one.
- KaTeX, its CSS and its fonts are bundled. Only WOFF2 is stored for offline use.
- IndexedDB (through Dexie) is the primary storage. Progress never leaves the device except as a
  JSON file the learner exports, and importing one must be possible too.
- Every saved record carries a schema version, and every schema change ships a migration.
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

## F. Stages

The stages are in [PLAN.md](PLAN.md). There is `main` and at most one working branch, for one stage or level. After the user
approves a stage, merge it into `main` through a pull request with `gh`, and delete its branch, here and on GitHub. GitHub accepts the merge only when all tests passed. Push the working branch after every finished step, as a backup. The final stage is approved as a whole: work through [docs/FINAL-STAGE.md](docs/FINAL-STAGE.md) and stop at its end. After the report of any other stage or level, **stop and wait**: start the next one, also its
branch or preparations, only when the user approves it. Inside an approved one, do not wait. Never start a level
while the one before it fails the lesson gate: a level is finished only when every row of the gate in
[docs/LESSON-STANDARD.md](docs/LESSON-STANDARD.md) is done for every lesson. Feedback from the user takes priority over everything.

Never claim or imply that the user tested something on a phone when they did not.

From contract version 1 on, a change to `src/contracts/progress.ts` ships a migration and its test.
Released ids are never renamed.

## G. Who does what

One session owns the whole project: app, lessons, mathematics, proofs, tools and documents. It starts
its own subagents for review and rework, at most three at a time, and is responsible for everything
they produce. The user talks only to this session. Details:
[docs/AGENT-WORKFLOW.md](docs/AGENT-WORKFLOW.md).

Claude runs all routine operations: Node.js, setup, tests, builds, Git and branches. Never ask the
user to run a command you can safely run yourself. Make sensible decisions and record the ones that
are not obvious in `docs/DECISIONS.md`.

**Allowed without asking:** safe terminal commands, project-local dependencies, local commits and
branches, pushing the working branch at any time, tests and builds, fixing defects, editing any file in the repo.

**Never without explicit approval:** starting the next stage or level, merging into `main` (one approval for each stage, which includes
pushing `main`), publishing (always its own approval), changing GitHub settings, deleting user
files, deleting a branch or worktree with unmerged or uncommitted work, rewriting history (amend,
rebase, squash, `reset --hard`), or `clean -fd`. **Never force-push.**

**`sudo`** is allowed only inside the phone's Linux VM, never on the laptop.

## H. Commits

Small, focused and working. One commit is one coherent change that is easy to read and revert.

- Build and test in increments. Never put a whole milestone in one commit, and never split a change
  only to raise the count.
- Include a feature's tests in its commit. Keep unrelated changes apart.
- Run the relevant checks before every commit. Never commit a broken state.
- Use conventional messages: `feat: add interactive fraction visualization`.
- Stage files by name and read the staged diff. Never commit changes you did not make.
- Afterwards, check `git status` and `git show --stat`, and note the hash for the report.

## I. Reporting

Update `docs/STATE.md` after every commit that changes the stage, the next action or a known problem, and keep it on one page. In the final stage,
`docs/FINAL-PROGRESS.md` says what is done. Older history is in `docs/HISTORY.md` and `docs/archive/`.
After each stage and level, send a short report: what works now, what was verified and with which
result, what is still weak, and the commit hash. The report of a level has a table of the gate rows with the evidence.
End it by asking whether to start the next one, then stop.
