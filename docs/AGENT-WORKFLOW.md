# How the work is done

One session is lead engineer, maths author and quality owner. It owns every file, and everything a
subagent produces. The user talks only to this session.

## Branches

- `main` and at most one working branch, for one stage or level, in the original checkout: `stage-1`, `level-0`. No worktrees. After the user
  approves the stage: merge, push `main`, and delete the branch, here and on GitHub. Until then push the branch after every finished step, as a backup. Never force-push. Publishing always needs its own approval.
- Merge into local `main` with `git merge --no-ff` when the full `npm run check` and `npm run test:e2e`
  pass on the phone (on the laptop if it is not connected) and `npm run verify:lean` on the laptop, all on the branch. Before a commit, only the relevant
  checks. Never squash. Then run both again only if `main` had moved.
- Never delete a branch or worktree with unmerged or uncommitted work without asking.

## Subagents

- They are started, instructed and finished inside this session. Never start separate background
  sessions, and never ask the user to manage, open or paste anything into another agent.
- At most three at a time: this is a 16 GB laptop.
- Two agents never edit the same file. Reviewers edit nothing.
- A reviewer starts fresh, with only what its role may know. It gives evidence for each finding, and
  may say that a lesson is good.
- Read the result and check it against the content before acting on it. The session decides.

## Heavy jobs

They run on the phone if it is connected, except Lean: see Commands in [CLAUDE.md](../CLAUDE.md) and "Where things run" in [STATE.md](STATE.md).

Lean, a build and a browser suite are heavy. `npm run check` runs its own parts side by side; do not
start a second heavy job beside it. The browser tests use fixed ports, so only one suite runs at a
time. Reviewers work from files and screenshots, not from their own browser.

## A failure that comes back

After three failed attempts, stop repeating. Find the root cause, or record the problem in
[STATE.md](STATE.md) and move to other work. Never weaken a test or hide a warning to get past it.

## After every commit

Update [STATE.md](STATE.md) when the stage, the next action or a known problem changed. After each
stage and level, report to the user: what works, what was verified, what is weak, and the commit.
Then stop: the next stage or level starts only when the user approves it.
