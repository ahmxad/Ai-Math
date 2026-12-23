# State

Where the project is now. Updated after every commit that changes it, so that a new session can
continue from this file alone. Rules: [CLAUDE.md](../CLAUDE.md). Stages: [PLAN.md](../PLAN.md).
Choices and their reasons: [DECISIONS.md](DECISIONS.md).

## Now

- **Stage:** 3, build the course. Level 0 is finished and merged. Level 1 is **not started**.
- **Branch:** all finished work is in `main`. `level-1` exists for the next level and holds nothing that is not
  in `main`: bring it up to date first with `git switch level-1 && git merge main`.
- **Next action:** level 1, Functions: 20 lessons, listed in [CURRICULUM.md](CURRICULUM.md). Plan the lessons, add
  only the pictures they need, write lessons, book sections and symbols, take each lesson through the gate in
  [LESSON-STANDARD.md](LESSON-STANDARD.md), then merge into local `main` and report. Then levels 2 to 7, then
  Stages 4 and 5 of [PLAN.md](../PLAN.md).
- **Work that is not in `main`:** only the branch `authoring-tools`, with the scripts that write the lessons from a
  short notation. They are optional, since the JSON in `src/content` is the source of truth, but they save much
  work. To use them, `git merge authoring-tools` into a throwaway branch, or copy `tools/authoring` without
  committing it. Read its README first.
- **Pilot lessons:** `arrows-and-matching` and `slope-of-a-curve` stay on the map until levels 2 and 4 replace
  them. Remove `PILOT_LESSONS` from `scripts/validate-content.ts` then.
- **Waiting for the user, blocks nothing:** the phone test in [PHONE-TEST.md](PHONE-TEST.md); which phone they
  have; and whether boss battles may become optional in `validate:content:strict`, which fails without them.
- **Not approved:** pushing, deploying and everything else that section G of CLAUDE.md lists. Ask each time.

### On a new computer

1. Clone, then follow "Local setup" in [README.md](../README.md): Node.js from `.nvmrc`, Python 3.10 or newer,
   `npm run setup`, `npx playwright install chromium`.
2. Install Lean as [FORMAL-VERIFICATION.md](FORMAL-VERIFICATION.md) describes. The first `npm run verify:lean`
   takes long, because `formal/.lake` is not in Git.
3. `npm run check` and `npm run test:e2e` should give the results below before any new work.

Last results, 2026-12-23, on the code of `143b454`: `npm run check` 8 of 8 with 183 tests and 159 proven answers and
rules; `npm run test:e2e` 66 of 66.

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

- **Level 0, Numbers.** 25 lessons, each through the gate. Lessons 14 to 25 took two rounds: the first found one
  Critical and three High problems, the second one Critical (a subtitle without its condition). All are fixed.
  In the last round the solver matched every answer. The last corrections were checked by SymPy, by the
  validator and by reading, not by another reviewer.

## Known problems

- A browser test can fail with `ERR_NETWORK_CHANGED` when the computer changes its network meanwhile. Run it again.

- `/tmp` has a quota and was full once ("Unknown system error -122"). Tests then fail for no reason of their
  own. Run them with `TMPDIR=$PWD/node_modules/.tmp-check`.

- iPhone, Safari, a real Android phone, Firefox and real screen readers are **untested**.

- Over plain Wi-Fi (`http://` and an address) lessons and saving work, but installing and offline use do not.
  Browsers allow them only over HTTPS or on `localhost`.
- The pilot lessons have not passed the gate: they are too long and use symbols that no lesson teaches. Their
  open Medium findings, to solve when they are split:
  - `flat-place` and `pattern` print the slope live, so sliding finds the answer without understanding.
  - `match-parts` and `wrong-slope` can be solved by copying digits or by picking the odd one out.
  - No question asks for a score of zero, or for the slope of a road that goes down.
  - The score rises with the length of an arrow, which contradicts "a big score is a good match" said before.
  - Curves up to height 25 are not drawn with one box for one step.
  - The general rules they state are not listed in `rules`.

## Findings of the two reviews

From `qa.md` (B) and `pedagogy.md` (A, L) in `/home/ahmad/Desktop/projects/ai-math-reviews/`, both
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
