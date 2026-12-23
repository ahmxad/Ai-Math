# Agent workflow

Claude carries out every step here, including all Git and terminal work. The user decides at the
approval gate. Rules for commits and permissions are in [CLAUDE.md](../CLAUDE.md), sections G to I.

## Phase 1: the pilot

Everything happens in the original checkout on `main`. No worktrees yet.

| Role | Writes | Job |
|---|---|---|
| Claude A | nothing | inspector and independent quality gate |
| Claude B | the app folders, and shared tooling | app UI, engineering, infrastructure |
| Claude C | the curriculum folders, and `formal/**` | lessons, mathematics, SymPy checks, Lean proofs |

The folders are listed under [Ownership](#ownership). Only one of B and C writes at a time.

The pilot has three genuine lessons, one each from the foundations (for absolute beginners), linear
algebra and calculus. Each needs interactive visuals, simple explanations, formulas, exercises, feedback
on mistakes, a real AI connection, and progress that is saved. Together they use all seven step types.

1. B builds the app and the lesson engine against the contracts and the fixtures, with a small commit
   after each verified feature.
2. B hands over to C and stops writing. C writes the lessons, proves the answers, and commits.
3. B integrates the lessons and fixes problems in the app. Problems in the content go back to C.
4. B runs `npm run check` and `npm run test:e2e`, and looks at screenshots at phone sizes.
5. A inspects the finished pilot and reports findings. It changes no files.
6. B and C fix confirmed findings, each in their own folders, in separate commits. A rechecks. Repeat
   until nothing is open.
7. The user gets the results and tries the lessons on a phone. **Stop for explicit approval.**

Nobody writes while A is working in the same checkout: an inspection is only valid for the commit it
looked at. Each report names that commit.

The draft contracts change only through a written request, see
[Changing something shared](#changing-something-shared). After the user's approval, the main session
sets `CONTRACT_VERSION` to 1 and commits to local `main`.

## Phase 2: two parallel agents

### Before starting

All of these must be true: Claude A approved the pilot, the user tested the app and
explicitly approved, contracts are version 1, and it is all committed on local `main`.

### Creating the worktrees

Claude does this from the original checkout, never from inside a worktree.

1. Check that `main` is checked out and clean, and note the approved commit.
2. Check free disk space with `df -h .`. Each worktree needs its own `formal/.lake` of about 8 GB,
   which costs almost nothing when copied on Btrfs, see
   [FORMAL-VERIFICATION.md](FORMAL-VERIFICATION.md#in-a-worktree).
3. Create both with Claude Code, one session each: `claude --worktree app` and
   `claude --worktree lessons`. `.claude/settings.json` sets `worktree.baseRef` to `head`, so they start
   from local `HEAD` and not from an outdated `origin/main`.
4. In each worktree, check the baseline before any work: `git merge-base <approved commit> HEAD` must
   print the approved commit, and `git log -1` must show that same commit.
5. In each worktree, run `npm run setup`, copy the Lean cache, and run `npm run check`.

If the environment cannot start a separate agent session, say exactly what is missing and offer the
safest alternative that works. Never say an agent was started when it was not.

Every worktree has its own `node_modules` and `.venv`. Never symlink them between worktrees. Do not
run `npm run test:e2e` in two worktrees at once: its servers use fixed ports, and the second run stops
with an error.

### Working

Each agent reads `CLAUDE.md` and the documents it points to, stays in its own folders and commits in
small steps on its own branch. Neither merges into `main`, pushes or deploys.

- **App agent (Claude B)**: one commit per coherent feature. Keeps `PLAN-app.md` current.
- **Lessons agent (Claude C)**: one commit per coherent piece of curriculum, preferably one level per milestone.
  Runs `npm run validate:content`, `npm run verify:answers` and `npm run verify:lean`. Keeps
  `PLAN-lessons.md` current and writes shared requests in `REQUESTS.md`.

### Integrating

After each agent milestone, the main session, one branch at a time:

1. reads the agent's commits and the complete diff against `main`;
2. checks that every changed file belongs to that agent;
3. runs the relevant checks on the branch;
4. merges approved changes from `main` into the branch first, if it is behind;
5. merges the branch into `main` with `git merge --no-ff`, never squashing;
6. runs the full `npm run check` and `npm run test:e2e` on `main`;
7. tells both agents the new baseline commit, which they merge before continuing.

If the check fails after merging, fix the cause in a new commit before the next integration. Read
both sides of every conflict: never resolve one by discarding an agent's work.

## Ownership

| | App agent (Claude B) | Curriculum agent (Claude C) |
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

Contracts are frozen at version 1: changing them also needs the user's approval. Never work around a
missing shared change by editing the file anyway.
