# AI Math Quest: project rules

An offline-first, mobile-first PWA that takes a complete beginner from zero mathematics to
reading AI research papers. It teaches only the mathematics AI needs. Free, no account, no
backend, no analytics, no ads.

Current stage and next steps: [PLAN.md](PLAN.md).

## Read before you work

| Before you... | Read |
|---|---|
| write a component | `node_modules/solid-js/CHEATSHEET.md` and [docs/solid-2-migration.md](docs/solid-2-migration.md) |
| fix a Solid diagnostic | `node_modules/solid-js/skills/reactivity-diagnostics/SKILL.md` |
| write or change content | [docs/PEDAGOGY.md](docs/PEDAGOGY.md), [docs/PICTURES.md](docs/PICTURES.md), [src/content/README.md](src/content/README.md) |
| write an answer key | [docs/MATH-VERIFICATION.md](docs/MATH-VERIFICATION.md) |
| state a general theorem | [docs/FORMAL-VERIFICATION.md](docs/FORMAL-VERIFICATION.md) |
| start or merge an agent | [docs/AGENT-WORKFLOW.md](docs/AGENT-WORKFLOW.md) |
| change a dependency | [docs/dependency-compatibility.md](docs/dependency-compatibility.md) |

## Commands

`npm run setup` prepares a checkout and is required once in every new worktree.
`npm run check` must pass before every commit; `npm run test:e2e` before every hand-off.
All scripts are in `package.json`.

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
- No console errors, warnings or Solid diagnostics. Fix the cause; never silence the message.
- Never report a check as passed unless you ran it and saw it pass.

## C. Mathematics

Three layers, none of which replaces another:

1. **SymPy** proves every calculable answer (`npm run verify:answers`).
2. **Lean 4** proves the general rules listed in `formal/claims.json` (`npm run verify:lean`).
   Never call a statement formally verified unless it is in that list and the check passes.
3. **A person** reviews wording, assumptions and pictures. No tool can.

Store mathematics as typed expression trees, exact and rational, never as code or floats.
A question marked `conceptual` must have nothing to calculate.

## D. Offline first

- After the first visit everything works without a network. No runtime request to any other host:
  no CDN, remote font, API or analytics. The browser tests fail on one.
- KaTeX, its CSS and its fonts are bundled. The app agent later subsets the WOFF2 math fonts.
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

- **Phase 0**: foundation and draft contracts, version 0. Baseline commit `2fa3850`.
- **Phase 1**: on `main`, one writer at a time. Claude B builds the app, then Claude C writes three real
  lessons, then B integrates them and Claude A inspects.
- **Approval gate**: the user tries the lessons on a phone. Stop until they explicitly approve.
  Never claim or imply that this test happened when it did not.
- **Phase 2**: contracts are frozen at version 1, then Claude creates two worktrees, `app` and
  `lessons`, and integrates their work.

From version 1 on, agents treat these as read-only: `src/contracts/**`, `scripts/**`, `docs/**`,
`formal/**`, `tests/fixtures/**`, `tests/tooling/**`, `tests/setup-solid.ts`, `tests/e2e/**`,
`.claude/**`, `CLAUDE.md`, `PLAN.md` and every root configuration file. The steps, the roles, who
owns what and how to request a shared change are in [docs/AGENT-WORKFLOW.md](docs/AGENT-WORKFLOW.md).

## G. Who does what

- **Claude A**: inspector and independent quality gate. Read-only, never builds or repairs.
- **Claude B**: app UI, frontend engineering and application infrastructure.
- **Claude C**: curriculum, lessons, mathematics, SymPy checks and Lean proofs.

Claude runs all routine operations: Node.js, setup, tests, builds, Git, branches, worktrees and
integration. Never ask the user to run a command you can safely run yourself. Ask only for real
decisions, such as trying the lessons on a phone and approving contracts.

**Allowed without asking:** safe terminal commands, project-local dependencies, local commits,
branches and worktrees, tests and builds, fixing defects, integrating agent branches locally.

**Never without explicit approval:** pushing, deploying, changing GitHub settings, deleting user
files, rewriting history (amend, rebase, squash, `reset --hard`, force-push), `clean -fd`, `sudo`,
changing contracts once they are frozen, or skipping the pilot approval.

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

After each milestone, report: what works, each commit hash, the checks you ran with their actual
results, known issues, changed files, branch and working tree status, and the next milestone.
