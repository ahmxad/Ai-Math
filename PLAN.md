# Plan

The stages, in order. Exact position, open findings and next action: [docs/STATE.md](docs/STATE.md).
A box is ticked only after the work was checked.

## Before

- [x] **Foundation.** Tooling, contracts version 0, validator, SymPy, Lean, PWA, tests.
- [x] **Pilot built.** Lesson engine with seven step types, eight pictures, three lessons.
- [x] **Pilot reviewed.** Pedagogy and QA, 2026-12-23.

## Stages

- [x] **0. Recover the state.** Baseline recorded, one owner, one set of documents. Merge `032d0bd`.
- [x] **1. Fix the pilot.** Every confirmed finding, each with a test. Phone test guide. Merge `c70e8d1`.
- [x] **2. Lock the standard.** `docs/LESSON-STANDARD.md`, gate tools, contracts version 1. Merge `a43ac80`.
- [ ] **3. Build the course.** Curriculum map first, then one level at a time through the gate:
  - [ ] 0 Numbers, negatives, fractions, powers. Merged in `143b454`, gate still open. Missing: a fresh solver and
    examiner for the questions changed after their last review: `how-often-it-fits` steps 3, 5, 6, 8 and 10,
    `after-the-point` steps 6 and 8, `decimal-sums` step 5.
  - [x] 1 Variables, functions, graphs, logs. Merge `5449086`, gate closed in merge `f2a5946`.
  - [ ] 2 Vectors, dot product, matrices. Merged in `ecac17e`, gate still open. Missing: a fresh solver and examiner
    for the questions changed after their last review: `same-way-or-not` step 7, `direction-only` step 6,
    `matching-score` step 8.
  - [ ] 3 Probability, mean, variance, distributions
  - [ ] 4 Derivatives, chain rule, gradients
  - [ ] Textbook: write one sample chapter, then wait for the user's approval.
  - [ ] 5 Gradient descent, softmax, cross-entropy
  - [ ] 6 Attention and a mini transformer
  - [ ] 7 Reading research paper notation
- [ ] **4. Complete the app.** Map, book, decoder, progress, placement test, spaced review, XP, light
  streak, badges, export and import, iPhone guide.
- [ ] **5. Release check.** Fresh audits, GitHub Pages workflow and README prepared, not pushed.

Coins, chests, boosters and boss battles wait until every level has passed.

## Needs the user

- [ ] The user has tried the pilot on a phone.
- [ ] Deployment approved.
