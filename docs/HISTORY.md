# History

The state file as it was until 2026-12-28, before the final stage. Nothing here is current: see [STATE.md](STATE.md). It keeps the measurements, the review
rounds and the findings that were left on purpose. Rules: [CLAUDE.md](../CLAUDE.md). Stages: [PLAN.md](../PLAN.md).
Choices and their reasons: [DECISIONS.md](DECISIONS.md).

## Online

**The app is online at <https://ahmxad.github.io/Ai-Math/>** since 2026-12-28. The version with "Download for offline use" was published on the same day from `d350ea1` (run 52276707734). The next version, the final stage, came on 2026-12-31: [STATE.md](STATE.md).
All stages of [PLAN.md](../PLAN.md) are finished.

**Next action: none. Wait for the user**, who wants to install the app on an Android phone and an iPhone and try flight mode. What the user finds comes first.

### Checks on the real address

On 2026-12-28, on the laptop, after the second publication. The files online are the same as the final build (`sw.js`, `index.html` and `course.json` compared).

| Check | Chromium | Firefox | WebKit |
|---|---|---|---|
| **Update** of a profile with the first online version, its whole course and one finished lesson | Passed | Passed | Passed |
| "Update available" after / new version after | 6 s / 10 s | 5 s / 7 s | 6 s / 8 s |
| Afterwards: progress kept, 191 of 191 course files, offline start page, three lessons and the Lab | Passed | Passed | Passed |
| **New visitor:** app open after | 3.3 s | 2.4 s | 3.0 s |
| No lesson stored and no promise of offline use after the first visit; an opened lesson works offline | Passed | Passed | Passed |
| A lesson that is not stored says "You are offline", and opens by itself when the connection is back | Passed | Passed | Passed |
| Download with the bar, cancel (29 or 30 lessons stay), continue, connection cut in the middle | Passed | Passed | Passed |
| All 178 lessons stored, after the connection was back | 9.4 s | 7.7 s | 9.9 s |
| Everything opens offline | Passed | Passed | Passed |

The app contacted only `ahmxad.github.io`. Messages: Chromium about live glass without a graphics chip, and one (Chromium) and four (WebKit) about lesson files that could not be loaded. The test cuts the connection during the download, which is the
likely cause; the files were all stored afterwards.

**Real sizes, measured on the server:** the app 0.43 MB sent in 9 files, the course 0.98 MB sent in 191 files. On the device, as the app itself says: 1.6 MB after one opened lesson, 4.2 MB with the whole course.
After one opened lesson the button says 0.7 MB, because the fonts and some pictures are already there.

### Open points

- **Never tested:** a real iPhone, and installing from the real address.
- **Firefox on the phone:** two failures without a proven reason, see "Release: checks". There are also the smaller open points of the texts.
- **If a publication is bad:** `gh run rerun <id>` with the id of the last good run publishes it again. Not tried yet.

### To publish an update

Only after the user says so, for each update. A push to `main` publishes nothing.

1. All checks pass on `main`: `npm run check`, all browser tests (`npm run test:e2e`) in the three browsers, and Lean. The workflow itself checks only types and content.
2. Push `main`.
3. `gh workflow run pages.yml --ref main`, then `gh run watch <id> --exit-status`, with the id from `gh run list --workflow pages.yml --limit 1`. Or on GitHub: Actions, "Publish to GitHub Pages", "Run workflow", branch `main`. It took about a
   minute. The source of GitHub Pages is already "GitHub Actions", and `gh` is signed in on this laptop.
4. Check the real address: the update of a profile with the old version, and as a new visitor the first visit, a direct link, the download, and offline after "Ready to use offline" in Downloads.
5. Learners who have the app see "Update available" and tap "Update now". Their progress stays.

## Download for offline use

The first visit loads only the app: 0.43 MB in 9 files, packed, and the picture of the sky. The course has 191 files with 0.98 MB, packed, and is downloaded only when the learner asks. Reasons: the section of the same name in
[DECISIONS.md](DECISIONS.md). Code: `src/sw.ts`, `src/state/offline.ts`, `src/services/downloads.ts`, `src/components/Download.tsx`. Tests: `tests/app/downloads.test.tsx` and `tests/e2e/offline.spec.ts`, which serves the build like
GitHub and breaks things on purpose. `ONLINE=<folder>` lets the update start from a real old build instead of an imitated one.

The final version, on 2026-12-28. No message of a browser is ignored in general any more: see DECISIONS. After the first complete run only tests were changed, not the app.

| Check | Machine | Result |
|---|---|---|
| `npm run check` without Lean | Phone | 9 of 9 passed, 717 tests |
| `npm run verify:lean` | Laptop | 24 claims accepted |
| All browser tests in Chromium | Phone | 403 of 404 passed. One Lab test did six instruments within 30 seconds; it is six tests now, all passed |
| All browser tests in WebKit | Phone | 316 passed, 13 left out, 2 failed: nine summaries within one limit, now one test each, and a page that was left too early, see DECISIONS. Repeated on the laptop with both corrections: all passed. The Wi-Fi of the laptop was down several times during that, and WebKit then told the app that it is offline: 101 tests failed with "You are offline". 70 of them passed on the laptop and the last 31 on the phone, which does not need its Wi-Fi |
| All browser tests in Firefox 162 | Laptop | 315 passed, 15 left out, 1 failed: a page that was left too early. Passed after the correction |

**Found by the tests, and fixed:** after an update WebKit showed the old page again for an address that was open before; offline that was a blank page. **Reviews, both by fresh AI reviewers:** a beginner (10 findings) and an accessibility
reviewer (8 findings). Not followed: the size on the first screen and in "Update available", a warning about mobile data, and another word for "Close" in the offer.

**Weak or not tested:** a real iPhone, a real screen reader and a phone whose storage is really full.
**The app believes the browser when it says that there is no connection.** A browser that is wrong about this cannot open lessons that are not stored, or download, until it says otherwise.
Whoever updates from the first online version may, in Safari, get its old page once more for up to ten minutes. Online it then loads the new one by itself; offline it may stay blank until then.

## Now

- **Stage 5C is approved and finished** (2026-12-25): the look, the interface text and the style of the three lessons. The small fixes of the user are done: Today with one sentence and one button, the large
  formula, "Reset progress", the profile icon, the results of a level, and shorter screens in the three lessons. The rules for texts: [WRITING-STYLE.md](WRITING-STYLE.md). The reasons: "Stage 5C" and
  "Small fixes" in [DECISIONS.md](DECISIONS.md).
- **Stage 5D, part 1, is finished, merged into `main` (`10c5c4d`) and pushed** (2026-12-25): every screen, state and step kind, the Lab with eight instruments that fill the screen, goals, the map of ideas, the notebook of mistakes, practice by topic,
  bookmarks for lessons and symbols, downloads, a layout of its own for tablets and laptops, and "Update available". What each page shows: [SCREENS.md](SCREENS.md). The reasons: "Stage 5D, part 1" in
  [DECISIONS.md](DECISIONS.md). Checks and weak points: below.
- **Stage 5E is approved** (2026-12-27), merged into `main` (`00e9d9c`) and pushed. Its branches are deleted. The design and the features are final, and there will be no textbook.
- **Stage 7, the release check, is approved** (2026-12-28), merged into `main` and pushed. Its branch is deleted. **The app is online since 2026-12-28:** <https://ahmxad.github.io/Ai-Math/>, published from `9ebfae8`. See "Online" above. Checks and weak points:
  "Release: checks". Reasons: "Release" in [DECISIONS.md](DECISIONS.md).
- **"Download for offline use" is approved** (2026-12-28), merged into `main` (`d350ea1`), pushed and published. Its branch is deleted here and on GitHub.
- **Branches:** only `main`, here and on GitHub. The old tools for writing lessons are the tag `archive/authoring-tools-clean`, on GitHub too. The tag `archive/authoring-tools` has the same files with 65 MB of
  screenshots in its history. It stays only on this laptop: never push it. An old, clean worktree is in `~/.cache/ai-math-e2e`, at a commit that is in `main`.
- **Code of the glass:** `src/world/` (`stage.ts` between pages and glass, `world.ts` moves it, `live.ts` and `shaders.ts` draw it, `still.ts` paints it, `space.ts` the calculation). Its data and pictures are
  made by `scripts/make-glass.ts`, `make-sky.ts` and `make-creature.ts`. **When a lesson gets or loses a step, run `make-glass.ts` again**: a test fails otherwise.
- **The new structure (5A), in short:** five places, Today, Course, Practice, Lab and Library, with Search and You on top of every page. 8 levels, 36 named units, 178 lessons with 890 questions and 1847 steps. Six
  goals, and for each lesson what it really rests on: `src/content/course-map.json` and `search-words.json`. The app shows all of it since 5D. Rules, taps and
  what is open: [design/STRUCTURE.md](design/STRUCTURE.md). What confuses in the app today: [design/AUDIT.md](archive/AUDIT.md).
- **Lessons, answers and ids are finished and frozen.** In the texts, levels 1 to 7 have the words of Level 0 now, but still the old style.
- **For the new design:** every screen and every state it can have is in [SCREENS.md](SCREENS.md).
- **The last beginner reading covers the last wording.** `npm run check:reviews` fails when a solver, an examiner or a beginner has not
  read something in the form it has now. So the beginner comes last, after solver and examiner are done.
- **Feedback comes first:** findings of the user go before everything else.
- **The tools that write lessons from a short notation** are in the tag `archive/authoring-tools-clean`, folder `tools/authoring`. The JSON in `src/content` is the source of truth. The scripts of levels 0, 2 and 3 are older than
  their lessons, and all are older than the words of Level 0: running them undoes corrections.
- **Progress is at version 6** (goal and notebook of mistakes in 5, bookmarks in 6). The migrations and their tests are in `backup.ts` and `backup.test.ts`.
- **Waiting for the user, blocks nothing:** the phone test in [PHONE-TEST.md](archive/PHONE-TEST.md).
- **Not approved:** pushing, publishing and everything else that section G of CLAUDE.md lists. Ask each time.

### Start the app and the checks

| What | Command |
|---|---|
| App on the laptop | `npm run build`, then `npx vite preview --port 5190 --strictPort`, then `http://localhost:5190/` |
| App on the phone, by USB | the same server, then `adb reverse tcp:5190 tcp:5190` and `http://localhost:5190/` in Chrome on the phone |
| Full check | `npm run remote -- npm run check -- --skip=verify:lean` on the phone, `npm run verify:lean` on the laptop |
| All browser tests | Chromium on the phone, about 20 minutes, Firefox and WebKit on the laptop, about 25 to 35 minutes each: see "Release: checks" |
| One lesson after a change of its text | `npm run validate:content`, `npm run verify:answers`, `npm run check:methods`, `npm run check:reviews` |

- A preview server on port 5190 was running on 2026-12-25 and serves `dist/`, so a new build is enough. "Found another Vite preview process" means that it still runs. After a restart of the laptop, start it again.
- The links by USB (`adb reverse` for the app, `adb forward tcp:8022 tcp:8022` for `npm run remote`) are lost when the cable or `adb` restarts. Set them again.
- **A phone that had the app before opens its old copy first.** Close the other tabs, open Today and tap "Update now". On 2026-12-25 the final build of stage 5E was opened on the phone of the user: it still showed the old copy, with the new
  one loaded and waiting. The user knows about the button, but has not said that it worked. The new version has tabs such as "Numbers 13" under Library, Symbols. Before saying that the phone shows the new version, check it.
- **If the phone does not answer** ("banner exchange" or UNREACHABLE) although `adb devices` shows it: its Terminal app may have been put to sleep, for example because Chrome was in front during a measurement. Bring it back with
  `adb shell am start -n $(adb shell cmd package resolve-activity --brief com.android.virtualization.terminal | tail -1)`, wait 15 seconds and try `ssh pixel true`. Never measure in Chrome while tests run on the phone.
- **A filter behind `npm run remote` hides its exit code.** Write `set -o pipefail` first, and believe a run only when its output shows the number of passed tests.

### Where things run

The project stays on this laptop, which is the only source of truth. A phone on USB does the heavy work: it runs a
Debian 13 virtual machine (arm64, 8 cores, 6 GB). Nothing is ever edited or committed there; it gets a copy
without `.git`.

| Where | What | Command |
|---|---|---|
| Phone | full check without Lean, builds, browser tests, screenshots | `npm run remote -- <command>` |
| Laptop | editing, Git, Lean, small tests for the file that changed | `npm run verify:lean`, `npx vitest run <file>` |

- Before a commit: the checks that are relevant to the change. Before a merge into `main`:
  `npm run remote -- npm run check -- --skip=verify:lean`, `npm run remote -- npm run test:e2e`, and
  `npm run verify:lean` here. Lean is not installed on the phone, so its part of the
  check must pass on the laptop: no check is skipped.
- `scripts/remote-run.sh` copies the working tree, installs dependencies when a lockfile changed, runs one command
  at a time, and returns its exit code. `test-results/` and `reports/` come back. Write screenshots to
  `reports/<name>`. The host is in `.env.remote`, which Git ignores: `REMOTE_HOST`, and `REMOTE_ADB_PORT` for USB.
- Exit code 255 with "UNREACHABLE" means that nothing ran. Then follow the rule for a missing
  phone under Commands in [CLAUDE.md](../CLAUDE.md).
- Three Playwright workers (`playwright.config.ts`). Four were fine for one run. After many runs in a row the phone's
  skin reached 39 °C, where it starts to slow down, and a page once did not answer for 3 seconds. If that comes back,
  let it cool down or use two: `npx playwright test --workers=2`.
- Node.js: Claude's sessions use 24.24.0, through the hook in `.claude/settings.json`. The user's own terminal finds
  `/usr/bin/node`, version 22, which is too old for this project.

Both machines gave the same results on the same code, 2026-12-23. There was no difference except the time:

| | Laptop | Phone |
|---|---|---|
| `npm run check` | 8 of 8, 183 tests, 159 answers: 87 s | the 7 parts without Lean: 20 s (laptop: 68 s) |
| Lean | 87 s, beside the rest | not installed |
| `npm run test:e2e` | 66 of 66: 199 s | 66 of 66: 109 s |

That was one run with 4 workers: 3 GB of memory stayed free and the phone's skin stayed at 33 °C.

## Release: checks

On 2026-12-28, on the branch `release`, before the merge.

| Check | Machine | Result |
|---|---|---|
| `npm run check`, with Lean | Laptop | 10 of 10 passed: 706 tests, 793 answers, 24 claims, no review missing |
| Browser tests in Chromium | Laptop | 387 of 388 passed. One Lab test measured before the picture was drawn again: corrected, then 30 of 30, and all 17 tests of the Lab passed |
| Browser tests in WebKit 27.2 | Laptop | 303 of 315 passed, 12 left out, because Playwright cannot do them there. No page hung |
| Browser tests in Firefox | Phone, then laptop | Phone: 275 of 315 passed, 14 left out, 26 failed. Those 26 on the laptop, in Firefox 162: 26 of 26 passed |

**Firefox on the phone** has no WebGL, so tests that expect the live glass fail there, and with the painted picture Firefox warns about "scroll-linked positioning". Two failures had other reasons, which are not proven: the page
Downloads was still "Checking this device…" after 5 seconds, and files failed to load while pages were reloaded quickly.

**Words of Level 0 in levels 1 to 7:** 357 texts in 86 files. A script compared old and new: only texts changed, no answer, number, formula or id. 150 changed questions were solved again, and every answer matches the key. The
reviews are 199 to 209, all by fresh AI reviewers.

**GitHub Pages:** `npm run build:pages` builds for `/Ai-Math/`. `tests/e2e/github-pages.spec.ts` serves it as GitHub does and tests the first visit, direct links to 26 pages, reload, offline use, installing (Chromium only) and an
update that keeps the progress.

**The hang on "Downloading the course" is explained and fixed.** On a later visit the first screen went on drawing its glass although it was hidden. Without a graphics chip, that took nearly all the time in WebKit, and the app's own
timers and storage had to wait. Old and new build side by side in WebKit on the laptop: the slowest start took 22 and 47 seconds with the drawing, 1.2 and 0.3 seconds without. A real iPhone has a graphics chip, so there it may never have happened: not tested.
The safety net for every other cause is in [DECISIONS.md](DECISIONS.md), "Release", and `tests/e2e/start.spec.ts` blocks, slows and removes files on purpose: first visit, later visit, offline and during an update.

**Hints:** 76 hints led to another wrong answer or stopped one step early, `slope-between` 10 among them. Only hints changed: no number, answer or id. Reviews 210 to 217, all by fresh AI reviewers.

**Found by the other browsers, and fixed:** in Firefox a slider made the page 32 px too wide on a phone of 320 px. WebKit warned about files that were requested twice on the first load.

**Weak or not tested**

- **WebKit on Linux is not a real iPhone.** Installing, the Home Screen, storage limits, VoiceOver and touch on iOS are untested. Real screen readers and a weak phone are untested too.
- **Firefox was tested with a mouse and in a small window**, not on a phone. Playwright cannot ask the installed Firefox for less motion or forced colours: both were looked at once by hand with the real settings, and work.
  Letters of twice the size were only tested in Chromium.
- Open, from the last beginner reading: three older hints name no next step (Medium: `corner-to-corner` 3, `no-looking-ahead` 6, `long-chains` 7). Others are only a little vague (Low). None of them ends at another listed wrong answer.
- Low, open: "Which part of the slope does this move use?" is hard to understand (seven hints, first in `size-of-the-move`), "You may have used the other length" (`review-papers` 7), "the small T is a power" in `small-letters`,
  and "in each large language model" (`layer-norm`), which is too strong.
- Levels 1 to 7 still have the old style. No mathematics teacher and no real beginner has read the course.

**Private data:** the files, the whole history on GitHub and its tag were searched for keys, passwords, tokens and addresses. There are none. Only the folder name of the user on this laptop is in old commits, and it is not in the files any more.
The search used patterns, not a special tool. **Licences:** all bundled packages are MIT, Apache-2.0 or BSD-3-Clause, the font Geologica is OFL 1.1 and the formula fonts are MIT. Their texts ship in `licenses/`.

**Firefox and WebKit are installed on the phone since 2026-12-28.** WebKit has not run there yet. On this laptop: `FIREFOX=/usr/bin/firefox` for Firefox, and
`PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1` for WebKit, whose three missing libraries lie in its own folder in `~/.cache/ms-playwright`.

## Stage 5E: checks

On 2026-12-25, the code of `aa833a5`. Only documents changed after it.

| Check | Machine | Result |
|---|---|---|
| `npm run check -- --skip=verify:lean` | Phone | 9 of 9 passed: 706 tests, 793 answers, no review missing |
| All browser tests | Phone | 363 of 363 passed in 18 minutes |
| `npm run verify:lean` | Laptop | 24 claims accepted |

**Reviews, all by fresh AI reviewers:** an art director, an accessibility reviewer and a beginner who explained each instrument from the screen only. Every High and Medium finding is fixed, and there was no Critical one.
The beginner looked a second time: four of five points were solved. The fifth, why the mini transformer has two colours, got a new text after that. A test proves it for all 64 texts of three words, but no reviewer has read it.

After the fixes, the art director and the accessibility reviewer did not look again. Tests, measurements and pictures cover their High and Medium findings.

**The drag in the Lab**, on the phone at 120 frames a second, before → after. "Behind" is the median distance between ball and finger, "still" the share of frames in which the ball did not move.

| Instrument | Behind, px | Still, % | Input delay, ms | Frames a second |
|---|---|---|---|---|
| Vectors | 54 → 0 | 95 → 0 | 5.4 → 2.1 | 118 → 115 |
| Matrices | 26 → 0 | 93 → 0 | 2.5 → 3.0 | 118 → 117 |
| Slopes | 42 → 0 | 89 → 0 | 2.2 → 7.7 | 118 → 118 |
| Gradient descent | 57 → 0 | 94 → 0 | 8.7 → 3.9 | 119 → 117 |
| Distributions | 36 → 0 | 94 → 0 | 4.9 → 7.3 | 117 → 117 |
| Softmax | 52 → 0 | 95 → 0 | 6.2 → 7.0 | 118 → 118 |

Attention answers a tap after 14 → 13 ms and the mini transformer after 17 → 17 ms. The delay changes by some milliseconds from run to run. A dotted line under the names cost a quarter of the frames in Matrices, so it is solid.

To measure again: `npm run build`, `node tools/stage-5c/serve.mjs dist 5193`, unlock the phone, then `node tools/stage-5e/lag.mjs phone --port=5193`, or `laptop` in place of `phone`. It takes about 50 seconds.

**Weak or not tested**

- **Mini transformer:** the beginner could only repeat what its two middle steps, attention and network, do. The network was clear after a new text. The new text about the two colours was read by no reviewer.
- **The laptop was not measured on its power cable with the final version.** On the cable, right after the lag fix (`c610e90`), it drew 54 to 60 frames a second and the ball was 0 px behind (before 36 to 65). On battery, the final version drew
  36 to 60, and the old build 30 to 58 in the three instruments that were compared. The ball stayed below the pointer.
- No real screen reader, Safari, Firefox, iPhone or weak phone. Forced colours were only emulated.
- Low, open: "head" is only a name for a beginner; in Gradient descent nothing shows that the row of part names goes on; with letters of 200 % the names
  inside a picture stay at 18 pixels.
- Levels 1 to 7 still have the old style.

**Added beyond the order:** the word *base*, the split Fractions screen, a better sharing picture, the reason in a feedback may be missing, "Continue with level N", "Current level", signs in the symbol search, and large letters.

**Only on this laptop, not in Git:** `reports/5e/`: all eight themes, the Lab, the level page and the Library on phone and laptop. `tools/stage-5e/`: `lag.mjs` (the drag), `shots.mjs` (pictures; use one size at a time), `cut.ts` (texts that
are cut off), `large.ts` (large letters).

## Level 0 in the new style: the gate

On 2026-12-25, the lessons of `69ee521`. Only the Lab, the pages and documents changed after it.

| | Row of the gate | Evidence |
|---|---|---|
| 1 | Answers and rules | `validate:content` passed, 317 files; `verify:answers` 793 answers |
| 2 | Solver | All changed questions of 28 lessons solved. Every answer matches the key |
| 3 | Beginner | Every changed text. Never stuck; 3 Medium, all fixed, and nothing in Level 0 in the last round |
| 4 | Examiner | No Critical and no High; 8 Medium, all fixed, and nothing in the last round |
| 5 | Pictures | Every step seen at 390 px, light and dark |
| 6 | Wrong methods | `check:methods`: 12567 tried on 890 questions, none gives a right answer |
| 7 | Reviews | `check:reviews`: 0 missing. This round is 188 to 198 in [reviews](reviews/README.md), the one before 169 to 187 |

All reviewers are fresh AI reviewers. Compared with `main`, the steps are about 20 % longer and the feedback about 15 % (before this stage 26 % and 31 %).

**For Level 1:** `which-power` still says "minus four" where Level 0 says "negative four", and its last page has a Medium about "same chance". A few Low ones are in the help of `the-number-e`, `which-power` and the logarithm.

**Only on this laptop, not in Git:** `reports/level-0-style/`, every step in light and dark. `tools/stage-5c/level0_doc.py` writes LESSON-STYLE-REVIEW-0.md again. `tools/stage-5c/level-texts/` has the helpers for the next level:
`apply.py` puts drafts from a folder `new` beside it (`<slug>.txt`, a line is path, tab, text) into the lessons, `draft-words.py` lists drafts with more than 70 words, `cmp.py <file> <folder>` compares a solver's answers with the key, and
`sym.py` does the help for symbols. They point to the folder `numbers`, and their paths must be changed for another level.

## Stage 5D, part 1: checks

On 2026-12-25, the code of `bd5dfcb`. Only documents changed after it.

| Check | Machine | Result |
|---|---|---|
| `npm run check -- --skip=verify:lean` | Phone | 9 of 9 passed: 690 tests, 793 answers, no review missing |
| All browser tests | Phone | 340 of 340 passed in 20 minutes |
| `npm run verify:lean` | Laptop | 24 claims accepted |

**Reviews, all by fresh AI reviewers.** Beginner, art director, mathematician and accessibility reviewer: every Critical, High and Medium finding is fixed. "Would you show this to a friend?" was asked three
times. The first two times the answer was no for up to five instruments, which were rebuilt. The third time it was yes for seven of eight, for the mini transformer only just. Vectors was a no, because nobody
said what the number means. The sentence that says it came after that and no reviewer has seen it.

**Download.** The first page loads 13 files, 0.61 MB (1.44 MB unpacked). Everything for offline use is 207 files, 1.42 MB (4.19 MB unpacked). Before the cleaning it was 1.61 MB (6.54 MB unpacked). The numbers
2.06 and 7.5 MB in older notes were two different things: the first was compressed, the second was the whole folder unpacked.

**Weak or not tested**

- No real screen reader, no Safari or iPhone, no forced colours on a real screen and no weak phone was used.
- Left out on purpose, see [DECISIONS.md](DECISIONS.md): notes, sound and short sessions.

**Only on this laptop, not in Git:** `reports/5d/final/`: eight sheets with the pages and the Lab on phone, tablet and laptop, and `films` with a short film of each instrument.

## Stage 5C: what is done and what is open

| Part | State |
|---|---|
| Glass, three levels of graphics, Automatic | Built, and the final version measured on the phone, see [design/LIGHT.md](design/LIGHT.md) |
| First load, Today, course, level, unit, lesson, end, search, plain list | Built, with new texts |
| Practice, Progress, Settings, Library | Rearranged: cards, summaries by level, a small formula on Practice and Search |
| Sums of products as light and shadow | Built, 20 questions |
| Judgement of the user | Approved on 2026-12-25, with small fixes, which are done |

**Checks of the last version of the code, `f313c48`, on 2026-12-25, all on the laptop.** Only documents changed after it.

| Check | Result |
|---|---|
| `npm run check` | 10 of 10 passed: 626 tests, 793 answers, 24 Lean claims, no review missing |
| Browser tests | 272 of 272 passed, in 17 minutes with three workers |
| Phone, its own Chrome | Speed, memory and 15 minutes of heat measured, see [design/LIGHT.md](design/LIGHT.md) |
| Three lessons | Read by fresh solvers, examiners and beginners (AI), reviews 151 to 163. Last result: no High |

### Run the slice on the phone

1. Connect the USB cable and unlock the phone. `adb devices` must show it. The Linux VM of the phone is not needed for this.
2. On the laptop, in the project. The `env` part is needed in the user's own terminal, because Node.js 22 there is too old:

   ```sh
   env PATH="$HOME/.local/share/nodejs/node-v24.24.0-linux-x64/bin:$PATH" npm run build
   env PATH="$HOME/.local/share/nodejs/node-v24.24.0-linux-x64/bin:$PATH" npx vite preview --port 5191 --strictPort
   ```

   "Port 5191 is already in use" means that a server still runs. It is gone after a restart of the laptop. It serves a copy of the build of `f313c48` from `/tmp`, not `dist/`: after a change of the code, end it (`ss -ltnp` shows its number)
   and start this one.
3. In a second terminal: `adb reverse tcp:5191 tcp:5191`. **This link is lost whenever the cable reconnects.** If the page does not open, run it again.
4. In Chrome on the phone: `http://localhost:5191`. The app stores itself on the phone. After a new build, load the page twice to see the new version.

The first prototype, with the old lamp: `npx vite prototypes`, `adb reverse tcp:4200 tcp:4200`, then `http://localhost:4200/#light/today`.

**Measure there**, with the unlocked phone and a build served on port 5193 (`node tools/stage-5c/serve.mjs dist 5193`):

```sh
node tools/stage-5c/measure.mjs --port=5193 full,simple,still
```

**Only on this laptop, not in Git:** pictures in `reports/stage-5c/`: `before` and `final` (screens), `lessons` (the three lessons), `measure` and `heat-full.txt` (phone). Tools in `tools/stage-5c/`: `measure.mjs`
(speed and memory of each mode, against an empty tab), `heat.mjs` (a long run), `same.mjs` (painted against live colours), `review_docs.py` (writes COPY-REVIEW.md and LESSON-STYLE-REVIEW.md), `serve.mjs` (serves a build).
`scripts/.look.ts` takes pictures of any screen or step.

### Open problems

**Never tested**

1. A phone with a weak graphics chip, the battery without a cable, Safari, Firefox and real screen readers.

**Weak**

2. The lessons of levels 1 to 7 still have the old style, except those of 5C. Their texts are correct, but short sentences follow each other, and many reasons in the feedback begin with "You may have".
3. The texts of the symbol help sound stiff in places, such as "The small T is no power". They belong to lessons, so they were not changed.
4. In `why-the-root`, step 9 uses the numbers 16 and 64, whose roots the picture of step 2 shows. The numbers were to stay.
5. Solved in 5D: after a wrong answer the question stays below the bar.
6. Light teaches only in 20 questions of 890. All other pictures are the clear ones from before, in new colours.
7. Nothing explains why the creature gets a new body with each level.
8. "max" for the level about slopes is the weakest link between a level and its part of the formula.
9. Solved in 5D: the levels have new names.
10. The formula was read at once at 320 px by a fresh AI reviewer who already knew it. The unlit letters were made brighter after that. No person who does not know the formula was asked.
11. Close up, the painted and the live glass still differ a little in texture, not in brightness. The numbers are in [design/LIGHT.md](design/LIGHT.md).
12. The artists whose work is close to the idea were named from memory. Look them up before showing Light to anybody, see [design/LIGHT.md](design/LIGHT.md).

**For the user to decide:** night is the default, and Simple keeps all 1847 pieces. Both can be undone, the reasons are in [DECISIONS.md](DECISIONS.md).

**The phone runs the browser tests again.** On the morning of 2026-12-25 its Linux machine stopped answering twice while browsers ran in it. After that, two full runs went through. If it happens again, use the
laptop with one worker.

## Done

- **Stage 0.** All work of the earlier agents was already in `main` at `d847472`. There were no other
  branches, worktrees or stashes.

- **Stage 1.** Every finding below is fixed. `npm run check`: 8 of 8, 146 tests. `npm run test:e2e`: 36 of
  36, with every lesson finished by touch, once with every wrong answer, once at 320 px, and one lesson
  without a network. All steps were looked at in screenshots at 390 px.

### Baseline at `d847472`, 2026-12-23

| Check | Result |
|---|---|
| `npm run check` | passed, 130 unit and tooling tests, 13 Lean claims, 73 s |
| `npm run test:e2e` | 10 of 11 passed. The font test failed once in 41 runs: it could look before the app had drawn. Fixed |
| `npm run validate:content:strict` | fails as expected: no placement test, bosses or badges yet |

After Stage 0 `npm run check` runs everything side by side: 132 tests, about 50 s.

- **Stage 2.** The standard is [LESSON-STANDARD.md](LESSON-STANDARD.md). Contract and progress are at version 1;
  progress of version 0 is migrated. The gate has tools (`npm run gate`, `npm run screenshots`) and was tried
  on the pilot: the solver matched all 16 answers, the beginner found no High, the examiner found no Critical
  and two High problems. Both are fixed.

- **Level 0, Numbers.** 25 lessons. Lessons 14 to 25 took two rounds: the first found one
  Critical and three High problems, the second one Critical (a subtitle without its condition). All are fixed.
  In the last round the solver matched every answer. The last corrections were checked by SymPy, by the
  validator and by reading, not by another reviewer.

- **Level 1, Functions.** 20 lessons, each through the gate, and the Book screen.
  `npm run check`: 7 of 7 on the phone with 207 tests, and Lean on the laptop. `npm run test:e2e`: 95 of 95 on the phone, 3.8 minutes. Two rounds with fresh reviewers:
  the solvers matched all 101 answers, then all 35 of the changed lessons. The first round found no Critical and
  one High problem (`machine`: a wrong method gave the right answer); the second one neither. All High and Medium
  findings are fixed, and most Low ones. The corrections after the second round were checked by SymPy, by the
  validator and in screenshots, not by another reviewer. Five more general rules are proved in Lean, 18 in all.

- **Gate of level 1, closed afterwards on the branch `level-1-gate`.**
  - Beginner: the first one read all 20 lessons before the corrections. A second, fresh one read all 20 after them and
    tried all 101 questions: one Critical, no High, 7 Medium. All of these are fixed. No beginner has read those last fixes.
  - Solver and examiner: fresh ones checked every question that changed after the last review, in four rounds until only
    Low findings were left. The solvers matched every answer.
  - Dark theme: every step of the 45 lessons of levels 0 and 1 was looked at in screenshots at 390 px.
  - Wrong methods: `npm run check:methods` is new, part of `npm run check`, and row 6 of the gate.
  - Number labels: the first line below zero has its number on every graph.
  - `npm run check`: 8 of 8 on the phone with 213 tests, and Lean on the laptop. `npm run test:e2e`: 95 of 95 on the
    phone, 3.6 minutes.
  - Left on purpose, all Low: some number lines beside a question say nothing about it, and symbol help sometimes
    names a meaning that comes later.

- **Level 2, Vectors and matrices.** 20 lessons with 101 questions, and their summaries in the Book.
  - Checks: `npm run check` on the phone: 8 of 8 with 243 tests, 354 answers proved by SymPy and 3921 wrong methods tried on
    322 questions of all levels. Lean on the laptop: 18 rules. `npm run test:e2e` on the phone: 114 of 114, 3.5 minutes.
  - Solver: fresh ones answered all 100 questions of the first version, and later every question that changed, in five
    rounds. Every answer matched.
  - Beginner: a first one read all 20 lessons, and a second, fresh one read all 20 again after the corrections. Neither
    found a High problem. All Medium findings are fixed.
  - Examiner: the first round found 3 Critical and 3 High problems, most of them claims about AI that were too strong.
    All are fixed. Rounds two to four found no Critical and no High one. Round five read the last three questions and
    found one High problem: a wrong sentence in the help for the sum sign, now in the words that reviewer proposed. The
    small wording fixes after round five were not read by another reviewer.
  - Dark and light theme: every step was looked at in screenshots at 390 px, and every changed lesson again after the last
    change.
  - Wrong methods: `npm run check:methods` is green for every question. Fresh teachers wrote the lists.
  - Left on purpose, all Low: labels of arrows can cover a number on an axis; the graph paper of `distance` in
    `corner-to-corner` has two steps in one box; some number lines beside a question say nothing about it;
    `which-shapes-fit`, step 9, has three small ideas on one screen.

- **Gates of levels 0 and 2, closed afterwards on the branch `gates-0-2`.** 11 questions had changed after their last review.
  - Round one: a fresh solver matched all 11 answers. A fresh examiner found one High problem (`same-way-or-not`, step 7:
    the scores stood in another order than the rows) and six Low ones. All seven are fixed.
  - Round two, for the six changed questions and one story step: a fresh solver matched all 6, a fresh examiner found three
    Low ones. They are left on purpose: an unclear "it" in `after-the-point` step 6, a loose sentence in
    `how-often-it-fits` step 7, and a slip in `matching-score` step 8 that also fits another film.
  - New: every review is saved in [reviews](reviews/README.md), and `npm run check:reviews` is row 7 of the gate. The first
    two records were filled in afterwards, from the sheets of the earlier reviewers. The home screen has the AI notice.
  - `npm run check` on the phone: 9 of 9 with 245 tests. `npm run test:e2e` on the phone: 114 of 114, 3.1 minutes. Lean on
    the laptop: 18 rules.

- **Level 3, Chance.** 15 lessons with 81 questions, their summaries in the Book, and a chart of chances as a new picture.
  - Checks on the laptop, because the phone was not connected: `npm run check`: 10 of 10 with 265 tests, 421 answers proved by
    SymPy, 5087 wrong methods tried on the 403 questions of all levels, 18 Lean rules. `npm run test:e2e`: 132 of 132 with one worker,
    9.1 minutes.
  - Solver: fresh ones answered all 81 questions twice, and later every question that changed. Six rounds, and every answer matched.
  - Beginner: a first one read all 15 lessons, and a second, fresh one read all 15 again after the corrections. Neither found
    a High problem. A third, fresh one read the 14 lessons that changed after that: no High one, 3 Medium and 12 Low, all fixed.
    Solver and examiner read the changed questions again, in four rounds, until only Low findings were left.
    On the phone: 9 of 9 checks with 265 tests, and 132 of 132 browser tests in 3.9 minutes. Lean on the laptop: 18 rules.
  - Examiner: six rounds, no Critical and no High finding. All Medium ones are fixed. Every question was read by a solver and
    an examiner in the form it has now: `npm run check:reviews`.
  - Dark and light theme: every step was looked at in screenshots at 390 px, and every changed step again.
  - Left on purpose, all Low: adding or multiplying the only given numbers answers `spreads-add` step 4, `drawing` step 5 and
    `word-after-word` step 12; in `chance` step 12 the right option is the only careful one; the general feedback of some number questions stands after "An easy mix-up:" but names none.

- **Level 4, Change.** 22 lessons with 106 questions, their summaries in the Book, and six new Lean rules (24 now). It replaces
  the pilot lesson `slope-of-a-curve`: progress has schema version 2, and whoever finished the old lesson has finished the three new lessons that
  teach the same: `slope-between`, `slope-at-a-place` and `derivative`.
  - On the phone: `npm run check` without Lean: 9 of 9 with 287 tests, 529 answers proved by SymPy, 6833 wrong methods tried on
    the 509 questions of all levels. `npm run test:e2e`: 150 of 150 in 4.6 minutes. Lean on the laptop: 24 rules.
  - Solver: fresh ones answered all 106 questions, and later every question that changed, in five rounds. Every answer matched.
  - Beginner: a first one read all 22 lessons, and a second, fresh one read all 22 again after the corrections: no High problem, 7 Medium
    and 19 Low, all fixed. No beginner read the wording that changed after that; solver and examiner did.
  - Examiner: six rounds. No Critical and no High finding after the first corrections. All Medium ones are fixed. Every question was read by a
    solver and an examiner in the form it has now: `npm run check:reviews`.
  - Wrong methods: fresh teachers listed them for all 106 questions. Numbers that a wrong method could reach were changed; where that
    is not possible, the reason stands in `gate/wrong-methods`.
  - Dark and light theme: every step was looked at in screenshots at 390 px, and every changed question again.
  - Left on purpose, all Low: two slips together still reach the answer in `long-chains` step 10; `its-own-slope` step 7 is close
    to the step before it; the feedback for -48 in `review-change` step 4 shows the whole
    calculation; option B and the last explanation of `backwards` step 9 could be more exact.

- **Bayes' rule and the last reading of levels 0 to 4.** `turn-it-around` in level 3: 11 steps with 5 questions, no new symbol, no new Lean rule.
  - Solver: four rounds, every answer matched. Examiner: four rounds, no Critical and no High finding; all Medium ones are fixed.
  - Beginner: fresh ones read all 103 lessons, and then the 18 lessons that changed. The last reading found no Medium one. Every page is read in the form it has now.
  - Left on purpose, all Low: in `turn-it-around` step 10 the right choice is the only one without a number; `all-slopes-zero`
    step 9 says "these directions" before it names any; `slope-at-a-place` step 5 asks how steep the curve is, and the answer has a sign.

- **Level 5, Learning.** 18 lessons with 99 questions, their summaries in the Book, and a drawing of small networks as a new picture. No
  new Lean rule was needed.
  - Checks, all on the laptop, because the Linux VM of the phone was off: `npm run check`: 10 of 10 with 309 tests, 618 answers proved by SymPy,
    8720 wrong methods tried on the 613 questions of all levels, 24 Lean rules. `npm run test:e2e`: 172 of 172 with one worker,
    12.7 minutes.
  - Solver: six rounds. Fresh ones answered every question in the form it has now, and every answer matched.
  - Examiner: five rounds. No Critical finding. One High (the summary of `sharper-or-flatter` was too general) and all Medium ones are fixed.
  - Beginner: a first pair read all 18 lessons: no High, 12 Medium, answered in `cd6d8ed`. Then a fresh one read all 18 again: no High and no Medium. Five story steps
    changed after that, and another fresh one read them: only Low ones. `npm run check:reviews`: 0 missing.
  - Wrong methods: fresh teachers listed them for all questions. Numbers that a wrong method could reach were changed; where that is not
    possible, the reason stands in `gate/wrong-methods`.
  - Dark and light theme: every step was looked at in screenshots at 390 px, and every changed lesson again.
  - Corrected before level 6, through the gate: the dense step of `prediction-minus-truth` is split, so that each screen has one idea; the idiom in
    `sharper-or-flatter` is gone; the wrong rows of `small-network` and `review-learning` can no longer be found by arithmetic alone.
  - Left on purpose, all Low: `a-few-at-a-time` step 9 gives the square root without its reason; the hints of `sharper-or-flatter` step 5 say
    "the differences" without "between the scores"; a feedback in
    `small-network-back` step 11 says almost the whole correction; some number lines beside a question say nothing about it.

- **Level 6, Attention.** 25 lessons with 109 questions, and their summaries in the Book. One mini transformer with 146 weights goes through the whole
  level: `src/services/mini-transformer.ts` calculates it live, and each lesson adds one part. No new Lean rule was needed, and nothing had to be added to earlier levels.
  - The weights were chosen, not trained, and the lessons say so. Rounded numbers are marked as rounded.
  - Checks: on the phone, `npm run check` without Lean: 9 of 9 with 511 tests, 692 answers proved by SymPy, 10220 wrong methods tried on the
    722 questions of all levels. `npm run test:e2e`: 200 of 200 in 8.9 minutes. Lean on the laptop: 24 rules.
  - Solver: fresh ones answered every question in the form it has now, in five rounds, and every answer matched.
  - Examiner: the first round found two High problems and the second one; all are fixed. The rounds after that found no Critical and no High one.
  - Beginner: no High problem in any round. All Medium findings are fixed. The very last fix, one step of `side-by-side`, was read by the beginner who had
    found the problem, not by a fresh one. `npm run check:reviews`: 0 missing.
  - Wrong methods: fresh teachers listed them for all questions. 34 questions that a wrong method could solve were changed, or have
    their reason in `gate/wrong-methods`.
  - Dark and light theme: every step was looked at in screenshots at 390 px, and every lesson that changed later again.
  - The Low points were fixed at the start of level 7. A fresh solver, examiner and beginner read the changed lessons, `side-by-side` too.
  - Left on purpose, all Low: the table X in `side-by-side` step 3 does not belong to the question, and step 4 has two letters O;
    the rounded shares of `several-heads` add up to 1.01; symbol help has no entry for A, Z, O, W^O, N, F and Y; the help for p(x) in `drawing` is general.

- **Level 7, Papers.** 29 lessons with 154 questions, and their summaries in the Book. It starts from the notation of eight papers
  ([PAPER-NOTATION.md](PAPER-NOTATION.md)), teaches one method of five questions, reads five equations of four papers with the learner, and ends with
  an equation that the course never showed. There the help opens only on request. No new Lean rule was needed.
  - Every quoted equation was compared with the source and with the printed page of its paper.
  - Checks: on the phone, `npm run check` without Lean: 9 of 9 with 543 tests, 782 answers proved by SymPy, 12421 wrong methods tried on the
    876 questions of all levels. `npm run test:e2e`: 232 of 232 in 10 minutes. Lean on the laptop: 24 rules.
  - Solver: fresh ones answered every question in the form it has now, and every answer matched.
  - Examiner: the first round found one Critical and five High problems, later rounds one more of each. All are fixed. The last
    round found nothing.
  - Beginner: fresh ones read all 29 lessons, and later every changed text: no Critical and no High problem. All ten questions of the final review
    were answered without help. `npm run check:reviews`: 0 missing.
  - Wrong methods: fresh teachers listed them. Numbers that a wrong method could reach were changed, or the reason stands in `gate/wrong-methods`.
  - Dark and light theme: every step was looked at in screenshots at 390 px, and every changed lesson again. The type in the function machine is
    smaller now, so that it fits 320 px: of the 17 lessons with this picture, 8 were looked at again in light and 2 in dark.
  - Left on purpose, Low:
    - *Many things at once:* `review-papers` 4 and 11, and some sentences of 17 or 18 words.
    - *Steps or reasons that are not said:* `extra-surprise` 3 and 6, `read-adam` 2 and 7, `under-the-e` 6, `review-papers` 1, 2 and 5.
    - *Questions that are a bit easy or a bit unclear:* `read-lora` 3 and `read-a-reward` 4 (the answer stands one step before), `read-a-reward` 10,
      `read-a-loss` 7, `read-the-results` 3 (n or n − 1), `order-matters` 4 and 7, `memory-of-slopes` 10, `is-defined-as` 10, `small-letters` 4, 6
      and 7, `bold-letters` 10, `what-is-assumed` 6 and 9, `review-papers` 9 and 10.
    - *Feedback:* `how-it-grows` 6 has none of its own for 0.2, the comparison the wrong way round; the hint of `read-adam` 10 stops one step early;
      the general feedback of some questions names no mistake.
    - *Symbol help:* p(x) and w are explained by their usual meaning also where they are a price or a size; T in `read-attention`; no entry for ε in
      `review-papers`; `cut-off` mentions max with a letter below early.
    - *Read aloud:* one sentence in `memory-of-slopes` 2 can be misheard.
    - Some number lines beside a question say nothing about it.

- **Before stage 4.** Three more lessons, `changes-nothing` (the identity matrix) in level 2, `waves` (sine and cosine) in level 6, and
  `fair-start` in level 7, which takes the second idea out of `memory-of-squares`. `where-in-the-text` now reads the position formula of the
  Attention paper; it was compared with the source and with the printed page. The questions of level 3 that needed only the given numbers have
  new ones, choices that stood out are levelled, the crowded steps of level 7 are split, and the letters of level 6 have symbol help.
  - Five rounds with fresh solvers, examiners and beginners. The first examiner found one High problem, the third solver one more: both are fixed.
    Every answer matched. `npm run check:reviews`: 0 missing.
  - Checks: on the phone, `npm run check` without Lean: 9 of 9 with 549 tests, 793 answers proved by SymPy; `npm run test:e2e`: 235 of 235 in
    8 minutes. Lean on the laptop: 24 rules.
  - Wrong methods: 12567 tried on 890 questions, none gives a right answer without a written reason.
  - The changed steps were looked at in screenshots at 390 px, in light and dark.
  - All 32 steps with a function machine, in all 17 lessons that have one, were looked at in light and in dark at 390 px. They fit. Some long
    labels take three lines.
  - Left on purpose, Medium: the symbol help for I says what it means for random numbers, which are only taught in level 3.
  - Left on purpose, all Low: in `how-it-grows` 7 dividing the two numbers is enough; `is-defined-as` 2 can be answered with everyday sense;
    in `review-papers` 4 multiplying everything works; the question of `five-questions` 11 points to its answer; `read-a-reward` 9 uses
    “reward” as a verb, and 10 is close to an earlier question; `fair-start` 9 and `memory-of-slopes` 11 repeat a step before them;
    one sentence in `where-in-the-text` 9 has 23 words, because it reads a formula aloud.

- **Stage 4, complete the app.** New: placement test, spaced review, map with states, points, days, badges, search in the Symbol Decoder, install
  guide. Finished before and kept: Book summaries, colours, backup and restore. The logic is in `src/services` (`rewards`, `journey`, `placement`,
  `reviews`, `search`) without any markup, each with its own test.
  - Progress is at version 4. A backup written by the code on GitHub (`8a56ba8`) with all 175 lessons was read by the new code: every lesson and
    every answer is unchanged, points and days are worked out from them.
  - Checks on the phone: `npm run test:e2e` 246 of 246 in 15 minutes; `npm run check` without Lean 9 of 9 with 592 tests, 793 answers proved
    by SymPy. Lean on the laptop: 24 rules.
  - The new pages were looked at in screenshots at 390 px, in light and dark, empty and with progress. They fit 320 px.
  - Weak: nobody has tried the install guide on a real iPhone; the answers of the placement test are gone when its page is closed; the numbers for
    points and levels are a first guess; the focus after a failed load has no test of its own.
  - A fresh reviewer read the code: 2 Medium and 3 Low, all fixed. The worst: one damaged review card could block all saving. A fresh AI beginner
    read the new pages: 3 Medium and 3 Low, all fixed except the level name "Papers" (in REDESIGN-NOTES). The new wording was not read again.

## Known problems

- The open problems of the new look are in [design/LIGHT.md](design/LIGHT.md), those of the structure at the end of [design/STRUCTURE.md](design/STRUCTURE.md).

- The link that lets the phone open the prototypes (`adb reverse`) is lost whenever the USB cable reconnects. Run it again.

- The phone answers only while its Linux VM runs, and only the user can start it, in the Terminal app of the phone. "Connection closed by
  127.0.0.1 port 8022" means that it is off.

- Stopping a browser test run by hand can leave its server on the phone. The next run then ends at once with
  "http://localhost:4183 is already used". Find it there with `ss -ltnp` and end only that process.

- A browser test can fail with `ERR_NETWORK_CHANGED` when the computer changes its network meanwhile. Run it again.

- `/tmp` has a quota and was full once ("Unknown system error -122"). Tests then fail for no reason of their
  own. Run them with `TMPDIR=$PWD/node_modules/.tmp-check`.

- A real iPhone, its Safari and real screen readers are **untested**. Firefox and WebKit were only tested by Playwright. On Android only speed and memory were measured, in Chrome on a Pixel 6 Pro. No person has tried the app there.

- Over plain Wi-Fi (`http://` and an address) lessons and saving work, but installing and offline use do not.
  Browsers allow them only over HTTPS or on `localhost`.

## Findings of the two reviews

From `qa.md` (B) and `pedagogy.md` (A, L) in a folder outside the repository, both
about `d847472`. A box is ticked when the problem was fixed and checked: bugs of the
app by a test, wording and pictures by reading the steps and looking at screenshots.

### High

- [x] **B1** Dragging a picture with a finger stops after one step.
- [x] **B2** Formulas in buttons and answers have no spoken name.
- [x] **A1** No explanation after a right or revealed answer (13 of 14 questions).
- [x] **L2-1** Film scores contradict "higher means a better match".
- [x] **L2-2** `add-trips`: the second arrow starts at zero, not where the first ends.
- [x] **L3-1** Slope 2 is drawn so that it looks like slope 1.
- [x] **L3-2** `derivative` teaches four things on one screen.

### Medium

- [x] **B3** "Your progress was restored" appears when saving failed.
- [x] **B4** A backup made while another tab is open can be out of date.
- [x] **A2** A false equation gets a green tick.
- [x] **A3** Formulas and answers are below the visible screen on short phones.
- [x] **L1-1** `equal-parts`: what the top number says, and what a fraction bar is.
- [x] **L1-2** A bar of 8 pieces is drawn as dots in rows of 5 and 3.
- [x] **L1-3** "Line" means three different things.
- [x] **L2-3** Nothing says why multiplying measures a match.
- [x] **L2-4** `direction` has three ideas, and no question tests a zero or negative score.
- [x] **L2-5** `aim` can be copied from the prompt.
- [x] **L2-6** `times` recaps, teaches and uses negatives at once, without practice.
- [x] **L2-7** `best-match`: "your search" appears from nowhere.
- [x] **L3-3** Symbol help gives away the answer and mixes up height and slope.
- [x] **L3-4** The learning rate is not the size of the steps.
- [x] **L3-5** `curve` uses negative times negative, which is not taught.
- [x] **L3-6** `tangent` says "zoom in", but nothing zooms.
- [x] **L3-7** `downhill`: one quarter has no reason, "step" changes meaning, untaught order of operations.

### Low

- [x] **B5** Feedback scrolls smoothly with reduced motion on.
- [x] **B6** `wrong-slope` is 2 px too wide at 320 px.
- [x] **B7** Drag target is 42.6 px at 320 px.
- [x] **B8** Focus is lost after Enter in fill-number.
- [x] **B9** Unreadable saved progress is not explained at start; storage that never answers leaves a blank page.
- [x] **B10** A double tap on Check skips the feedback.
- [x] **B11** Symbols page: `[3, 1]` touches its name, headings skip a level.
- [x] **B12** Punctuation after a formula wraps to its own line.
- [x] **B13** `slope-at-three`: the axis numbers 0 and −2 nearly touch.
- [x] **A4** Feedback stays after the learner moves the slider.
- [x] **A5** Screen readers hear "What is the the letter x?".
- [x] **L1-4** One message for every wrong slider position.
- [x] **L1-5** −1/2 appears without an explanation.
- [x] **L2-8** Only three series colours, so two arrows look the same.
- [x] **L2-9** "A film has 2 action and 1 joke".
- [x] **L3-8** `share-the-climb`: 2 is both the steps and the answer; no line joins the points.
- [x] **L3-9** The "." and "/" keys are not explained.
- [x] **L3-10** `flat-place`: the height label is dropped at the edge.
- [x] **O1** `below-zero`: the minus help shows the answer to the next step.
- [x] **O2** `step-down`: the drawn tangent crosses the axis at the right answer.

### Requests of the earlier agents that are still open

- [x] A slider goal for two parameters.
- [x] Fractions on a number line: ticks of 1/4 are numbered 0.25.
- [x] Decoder buttons for patterns: the fraction bar entry for 3/4 is not offered beside 1/2.
- [x] `gradient-descent` has no height range in the contract; the app takes it from the curve. Kept so on purpose, see DECISIONS.
- [x] No browser test completes a real lesson or checks the formula fonts.
