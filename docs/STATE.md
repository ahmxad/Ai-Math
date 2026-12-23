# State

Where the project is now. Updated after every commit that changes it, so that a new session can
continue from this file alone. Rules: [CLAUDE.md](../CLAUDE.md). Stages: [PLAN.md](../PLAN.md).
Choices and their reasons: [DECISIONS.md](DECISIONS.md).

## Now

- **Stage:** 3, build the course.
- **Branch:** `level-0`.
- **Next action:** finish level 0. All 24 lessons are written in `src/content/lessons/numbers/`. In this order:
  1. Gate for lessons 14 to 24 (`after-the-point` to `review-numbers`): solver, beginner and examiner. None of
     the three has seen them. Lessons 1 to 13 had their review and the findings are applied, but the corrected
     texts of 7 to 13 were not reviewed again.
  2. Look at all 24 lessons in the dark theme, and at `powers`, `power-moves`, `root` and `at-most` in light
     after their last picture changes.
  3. Repair the browser tests, which **do not run at the moment**: `tests/e2e/play.ts` reads `lessons/<slug>.json`
     but the lessons are now in `lessons/numbers/`, `type()` cannot enter decimals, and `lesson.spec.ts` names
     the removed `numbers-on-a-line`, `step.coldest` and "three quarters". Playing every lesson twice will also
     be too slow for 143 lessons: play a sample by touch, and check the 320 px fit of all steps in a faster way.
  4. In `scripts/validate-content.ts`, make "taught before" a normal check. Only `symbol.vector`, `symbol.x` and
     `symbol.y` in the two pilot lessons still fail it.
  5. `npm run check`, `npm run test:e2e`, merge with `--no-ff`, report. Then level 1.
- **Waiting for the user, blocks nothing:** the phone test in [PHONE-TEST.md](PHONE-TEST.md).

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

## Known problems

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
