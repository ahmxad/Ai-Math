# State

One page: where the project is, what is open, and how to start, check and publish it. Rules: [CLAUDE.md](../CLAUDE.md). Stages: [PLAN.md](../PLAN.md).
Reasons: [DECISIONS.md](DECISIONS.md). Everything older, with all measurements and review rounds: [HISTORY.md](HISTORY.md).

## Now

- **Online:** <https://ahmxad.github.io/Ai-Math/>, published on 2026-12-31 from `ac9987a` (run 53005819291).
- **Finished and online:** the final stage. The user checked the app on the phone and approved the merge and the publication on 2026-12-31. What changed: [FINAL-REVIEW.md](FINAL-REVIEW.md). What was done and measured: [FINAL-PROGRESS.md](FINAL-PROGRESS.md).
- **The final logo:** chosen by the user on 2026-12-31, an approved exception to "the design is final". Finished and online: the icons in `public/`, the marks for later use in `docs/logo/`. Why it is built this way: [DECISIONS.md](DECISIONS.md), "Logo".
  Checked on the real address on the laptop, in Chromium, Firefox and WebKit: the update from the version before with its progress, a first visit, every icon with its size, a direct link, the download, and offline use.
- **Next step:** none. No work is ordered: wait for the user.
- Feedback of the user comes before everything else.

## Open

- **Never tested:** a real iPhone, a real screen reader, a phone with a weak graphics chip, a full device, installing from the real address, the new icon on a home screen.
- **Nobody but AI has read the course.** No mathematics teacher and no real beginner.
- The real address was tested in Chromium, Firefox and WebKit on the laptop, also the update and offline use: [FINAL-PROGRESS.md](FINAL-PROGRESS.md), "Tests". The small open points of the course: [FINAL-PROGRESS.md](FINAL-PROGRESS.md), "Left as it is, on purpose".
- GitHub sends a direct link to a lesson with the status 404. The app opens, but a chat program may refuse to show a preview for it. The first page has one. Not tried in a real chat.
- If a publication is bad, `gh run rerun <id>` with the id of the last good run of "Publish to GitHub Pages" publishes that one again. The one before the logo is 52992266172. Not tried yet, and GitHub allows it only for 30 days.
- Weak points of the look: [design/LIGHT.md](design/LIGHT.md). Of the pictures: the end of [REDESIGN-NOTES.md](REDESIGN-NOTES.md).

## Start

| What | Command |
|---|---|
| Prepare a checkout | `npm run setup` |
| App on the laptop | `npm run build`, then `npx vite preview --port 5190 --strictPort`, then `http://localhost:5190/` |
| The same on the phone, by USB | also `adb reverse tcp:5190 tcp:5190`, then the same address in Chrome on the phone. A phone that had the app before shows its old copy first: open Today and tap "Update now" |
| Pictures of any page or step, at any size | `npm run look`: see the top of `scripts/look.ts` |
| Speed on the phone | `scripts/measure-speed.mjs` and `scripts/measure-drag.mjs` |

Claude's sessions use Node.js 24 through a hook. In the terminal of the user, `/usr/bin/node` is too old: put `env PATH="$HOME/.local/share/nodejs/node-v24.24.0-linux-x64/bin:$PATH"` before the command.

## Check

**GitHub runs everything** for each push and each pull request: `.github/workflows/tests.yml` with the full check, Lean, and all browser tests in Chromium, Firefox and WebKit. `gh run list --branch <branch>`, then `gh run watch <id> --exit-status`.
The traces of a failed test: `gh run download <id>`, then `npx playwright show-trace <zip>`.

| Before a commit | Command |
|---|---|
| A lesson changed | `npm run validate:content`, `npm run verify:answers`, `npm run check:methods`, `npm run check:reviews` |
| Code changed | `npm run typecheck`, `npm run check:solid`, `npx vitest run <file>`, `npx playwright test <file> --project=built` |
| A lesson got or lost a step | `npx tsx scripts/make-glass.ts` |
| Everything on this laptop | `npm run check`, about a minute and a half. All browser tests here take more than an hour: leave them to GitHub |

**The phone** (a Pixel 6 Pro on USB, with a Linux machine inside) is for measuring speed and for looking. It can also run any command: `npm run remote -- <command>`, first `adb forward tcp:8022 tcp:8022`. When it does not answer, see HISTORY,
"Start the app and the checks".

## Publish

Only after the user says so, each time. A push publishes nothing.

1. Open a pull request to `main` with `gh pr create`. GitHub accepts the merge only when "All tests" passed. After the approval: `gh pr merge --merge --delete-branch`.
2. Wait until "All tests" has passed for the new commit on `main` too: the workflow that publishes refuses any other commit.
3. `gh workflow run pages.yml --ref main`, then `gh run watch <id> --exit-status`.
4. Look at the real address: the update of a profile with the old version, a first visit, a direct link, the download, and offline use after "Ready to use offline".

## Known problems of the tools

- `/tmp` has a quota. When it is full, tests fail with "Unknown system error -122": run them with `TMPDIR=$PWD/node_modules/.tmp-check`.
- WebKit asks the computer whether there is a connection. Without Wi-Fi its tests can fail with "You are offline", and `ERR_NETWORK_CHANGED` means that the network changed meanwhile.
- Firefox and WebKit on the laptop: `FIREFOX=/usr/bin/firefox` and `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1`. Three browsers at once make the laptop so slow that measured times mean nothing: measure one at a time.
- A browser test that was stopped by hand can leave its server on port 4183 or 5183. Find it with `ss -ltnp` and end only that process.
