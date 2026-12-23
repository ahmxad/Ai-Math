# Agent workflow

## First: the integrated pilot (Phase 1)

One Claude Code session works in the original checkout on `main`. It may change the draft
contracts and the shared tooling. It builds three genuine lessons:

- one for absolute beginners, from the foundations;
- one on linear algebra;
- one on calculus.

Each needs interactive visuals, simple explanations, formulas, exercises, feedback on mistakes, a
real AI connection, and progress that is saved.

Then: run `npm run check` and `npm run test:e2e`, look at screenshots at phone sizes, let the user
try it on a phone, and **stop for explicit approval**. Only after approval, set
`CONTRACT_VERSION` to 1 and commit to local `main`.

## Second: two parallel agents (Phase 2)

Start both from the original checkout, never from inside a worktree:

```sh
cd /home/ahmad/Desktop/projects/Ai-Math
git switch main
git log --oneline -5        # the approved version 1 commit must be here
claude --worktree app
claude --worktree lessons   # in a second terminal, from the same directory
```

`.claude/settings.json` sets `worktree.baseRef` to `head`, so worktrees start from local `HEAD`
with its unpushed commits, not from the remote. This needs Claude Code 2.1.133 or newer.

Each agent first:

1. checks its branch with `git status`;
2. checks the baseline: `git merge-base --is-ancestor <approved commit> HEAD && echo ok`;
3. reads `CLAUDE.md` and the documents it points to;
4. runs `npm run setup`;
5. prepares Lean, see [FORMAL-VERIFICATION.md](FORMAL-VERIFICATION.md#in-a-worktree);
6. runs `npm run check`, which must pass before any change.

Every worktree has its own `node_modules` and `.venv`. Never symlink them between worktrees. The
two agents must not run `npm run test:e2e` at the same time: its servers use fixed ports, and the
second run stops with an error.

## Ownership

| | App agent | Curriculum agent |
|---|---|---|
| **Owns** | `src/index.tsx`, `src/App.tsx`, `src/router.ts`, `src/state/**`, `src/services/**`, `src/components/**`, `src/pages/**`, `src/styles/**`, `public/**`, `tests/app/**`, `PLAN-app.md` | `src/content/**`, `tests/content/**`, `PLAN-lessons.md`, `REQUESTS.md` |
| **Never edits** | contracts, content, shared files | contracts, UI, state, services, routes, styles, shared files |

**Shared, read-only for both:** `src/contracts/**`, `scripts/**`, `docs/**`, `formal/**`,
`tests/fixtures/**`, `tests/tooling/**`, `tests/e2e/**`, `tests/setup-solid.ts`, `.claude/**`,
`CLAUDE.md`, `PLAN.md`, `README.md`, `index.html`, `package.json`, `package-lock.json`,
`requirements-dev.txt`, `.gitignore`, the Node version files, `tsconfig.json`, and the Vite,
Vitest and Playwright configurations.

## Changing something shared

Worktrees are separate directories: the other agent does not see your files.

1. The curriculum agent writes the need in `REQUESTS.md`: new or missing visuals, contract
   changes, lesson features, validation improvements, links in `formal/claims.json`. The app agent
   writes it in `PLAN-app.md`.
2. The agent commits the request and reports the commit to the main session.
3. The main session reviews it with the user and makes the change on `main`.
4. Both agents merge `main` before relying on it.

Never work around a missing shared change by editing the file anyway, and never settle a merge
conflict by discarding the other agent's work. Neither agent pushes or deploys.
