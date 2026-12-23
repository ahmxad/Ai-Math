# State

Where the project is now. Updated after every commit that changes it, so that a new session can
continue from this file alone. Rules: [CLAUDE.md](../CLAUDE.md). Stages: [PLAN.md](../PLAN.md).
Choices and their reasons: [DECISIONS.md](DECISIONS.md).

## Now

- **Stage:** 1, fix the pilot.
- **Branch:** `stage-1`.
- **Next action:** the contract changes (`whyCorrect`, arrows with a start, slider goals), then the
  findings below from top to bottom.

## Done

- **Stage 0.** All work of the earlier agents was already in `main` at `d847472`. There were no other
  branches, worktrees or stashes.

### Baseline at `d847472`, 2026-12-23

| Check | Result |
|---|---|
| `npm run check` | passed, 130 unit and tooling tests, 13 Lean claims, 73 s |
| `npm run test:e2e` | 10 of 11 passed. The font test failed once in 41 runs: it could look before the app had drawn. Fixed |
| `npm run validate:content:strict` | fails as expected: no placement test, bosses or badges yet |

After Stage 0 `npm run check` runs everything side by side: 132 tests, about 50 s.

## Known problems

- iPhone, Safari, a real Android phone, Firefox and real screen readers are **untested**.
- The first download holds every lesson. Load them per level before the course grows.

## Findings of the two reviews

From `qa.md` (B) and `pedagogy.md` (A, L) in `/home/ahmad/Desktop/projects/ai-math-reviews/`, both
about `d847472`. A box is ticked when the problem was reproduced, fixed and tested.

### High

- [ ] **B1** Dragging a picture with a finger stops after one step.
- [ ] **B2** Formulas in buttons and answers have no spoken name.
- [ ] **A1** No explanation after a right or revealed answer (13 of 14 questions).
- [ ] **L2-1** Film scores contradict "higher means a better match".
- [ ] **L2-2** `add-trips`: the second arrow starts at zero, not where the first ends.
- [ ] **L3-1** Slope 2 is drawn so that it looks like slope 1.
- [ ] **L3-2** `derivative` teaches four things on one screen.

### Medium

- [ ] **B3** "Your progress was restored" appears when saving failed.
- [ ] **B4** A backup made while another tab is open can be out of date.
- [ ] **A2** A false equation gets a green tick.
- [ ] **A3** Formulas and answers are below the visible screen on short phones.
- [ ] **L1-1** `equal-parts`: what the top number says, and what a fraction bar is.
- [ ] **L1-2** A bar of 8 pieces is drawn as dots in rows of 5 and 3.
- [ ] **L1-3** "Line" means three different things.
- [ ] **L2-3** Nothing says why multiplying measures a match.
- [ ] **L2-4** `direction` has three ideas, and no question tests a zero or negative score.
- [ ] **L2-5** `aim` can be copied from the prompt.
- [ ] **L2-6** `times` recaps, teaches and uses negatives at once, without practice.
- [ ] **L2-7** `best-match`: "your search" appears from nowhere.
- [ ] **L3-3** Symbol help gives away the answer and mixes up height and slope.
- [ ] **L3-4** The learning rate is not the size of the steps.
- [ ] **L3-5** `curve` uses negative times negative, which is not taught.
- [ ] **L3-6** `tangent` says "zoom in", but nothing zooms.
- [ ] **L3-7** `downhill`: one quarter has no reason, "step" changes meaning, untaught order of operations.

### Low

- [ ] **B5** Feedback scrolls smoothly with reduced motion on.
- [ ] **B6** `wrong-slope` is 2 px too wide at 320 px.
- [ ] **B7** Drag target is 42.6 px at 320 px.
- [ ] **B8** Focus is lost after Enter in fill-number.
- [ ] **B9** Unreadable saved progress is not explained at start; storage that never answers leaves a blank page.
- [ ] **B10** A double tap on Check skips the feedback.
- [ ] **B11** Symbols page: `[3, 1]` touches its name, headings skip a level.
- [ ] **B12** Punctuation after a formula wraps to its own line.
- [ ] **B13** `slope-at-three`: the axis numbers 0 and −2 nearly touch.
- [ ] **A4** Feedback stays after the learner moves the slider.
- [ ] **A5** Screen readers hear "What is the the letter x?".
- [ ] **L1-4** One message for every wrong slider position.
- [ ] **L1-5** −1/2 appears without an explanation.
- [ ] **L2-8** Only three series colours, so two arrows look the same.
- [ ] **L2-9** "A film has 2 action and 1 joke".
- [ ] **L3-8** `share-the-climb`: 2 is both the steps and the answer; no line joins the points.
- [ ] **L3-9** The "." and "/" keys are not explained.
- [ ] **L3-10** `flat-place`: the height label is dropped at the edge.
- [ ] **O1** `below-zero`: the minus help shows the answer to the next step.
- [ ] **O2** `step-down`: the drawn tangent crosses the axis at the right answer.

### Requests of the earlier agents that are still open

- [ ] A slider goal for two parameters.
- [ ] Fractions on a number line: ticks of 1/4 are numbered 0.25.
- [ ] Decoder buttons for patterns: the fraction bar entry for 3/4 is not offered beside 1/2.
- [ ] `gradient-descent` has no height range in the contract; the app takes it from the curve.
- [ ] No browser test completes a real lesson or checks the formula fonts.
