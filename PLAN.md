# Plan

The stages, in order. Exact position, what is open and how to start: [docs/STATE.md](docs/STATE.md).
A box is ticked only after the work was checked.

## Before

- [x] **Foundation.** Tooling, contracts version 0, validator, SymPy, Lean, PWA, tests.
- [x] **Pilot built.** Lesson engine with seven step types, eight pictures, three lessons.
- [x] **Pilot reviewed.** Pedagogy and QA, 2026-12-23.

## Stages

- [x] **0. Recover the state.** Baseline recorded, one owner, one set of documents. Merge `032d0bd`.
- [x] **1. Fix the pilot.** Every confirmed finding, each with a test. Phone test guide. Merge `c70e8d1`.
- [x] **2. Lock the standard.** `docs/LESSON-STANDARD.md`, gate tools, contracts version 1. Merge `a43ac80`.
- [x] **3. Build the course.** Curriculum map first, then one level at a time through the gate:
  - [x] 0 Numbers, negatives, fractions, powers. Merge `143b454`, gate closed in merge `a4f0a0a`.
  - [x] 1 Variables, functions, graphs, logs. Merge `5449086`, gate closed in merge `f2a5946`.
  - [x] 2 Vectors, dot product, matrices. Merge `ecac17e`, gate closed in merge `a4f0a0a`.
  - [x] 3 Probability, mean, variance, distributions. Merge `514bdac`.
  - [x] 4 Derivatives, chain rule, gradients. Merge `f42658f`.
  - [x] 5 Gradient descent, softmax, cross-entropy. Merge `dc83475`.
  - [x] 6 Attention and a mini transformer. Merge `22a9e23`.
  - [x] 7 Reading research paper notation. Merge `58aa1f5`.
- [x] **4. Complete the app, with a simple interface.** Map, book, decoder, progress, placement test, spaced review, XP,
  light streak, badges, export and import, iPhone guide. No visual polish. Merge `5ff1228`.
- [x] **5. New design.** The whole app after [docs/design/APP-VISION.md](docs/design/APP-VISION.md). Older notes that still help:
  [docs/REDESIGN-NOTES.md](docs/REDESIGN-NOTES.md).
  - [x] 5A Structure: audit, named units, places, search, goals, the map of what each lesson needs. Tested with a plain skeleton.
  - [x] 5B Exploration: at least 8 running directions, the best 3 rebuilt. The user chose **Light** on 2026-12-24: [docs/design/LIGHT.md](docs/design/LIGHT.md).
  - [x] 5C One perfect slice of the chosen direction, Light, measured on the phone. Approved by the user on 2026-12-25.
  - [x] 5D Everything. Part 1: all places, states and step kinds, Lab, goals, map of ideas, notebook of mistakes, downloads, practice by topic, bookmarks, wide screens. Approved by the user on 2026-12-25, finished and merged as `10c5c4d`. Part 2: the texts of Level 0 in the new style, approved with 5E.
    A rewrite of levels 1 to 7 has not started and needs its own approval. Left out: sound, notes, short sessions.
  - [x] 5E Attack it with fresh reviewers until they run out of real complaints. Approved by the user on 2026-12-27, merge `00e9d9c`: the Lab, a colour for each level, level page, symbols, and the fixes of Level 0.
- **6. Textbook.** Dropped. There will be no textbook: the user's decision of 2026-12-27.
- [x] **7. Release check.** Approved by the user on 2026-12-28. The words of Level 0 in levels 1 to 7, the small open points, the build for GitHub Pages, Firefox and WebKit,
  private data, licences, a start that cannot hang, hints and the README. Published on 2026-12-28.
- [x] **After the release:** "Download for offline use", ordered and approved by the user, merged as `d350ea1` and published on 2026-12-28.

- [x] **8. Final stage: one complete, professional course.** Ordered and approved as a whole by the user on 2026-12-28: [docs/FINAL-STAGE.md](docs/FINAL-STAGE.md).
  Finished, approved by the user, merged as `3dbb85d` and published on 2026-12-31. What was done: [docs/FINAL-PROGRESS.md](docs/FINAL-PROGRESS.md). The most important decisions, and one lesson of each level before and after: [docs/FINAL-REVIEW.md](docs/FINAL-REVIEW.md).

**The design and the features are final** (the user's decision of 2026-12-27). Apart from stage 8, only bugs, accessibility and speed are changed.

This order is the user's decision of 2026-12-24. The user approved 5A and 5B together on the same day.

No coins, chests, boosters or boss battles: the user's decision of 2026-12-24.

## Needs the user

- [x] Approve and merge the pull request of the final stage, and publish it. Done on 2026-12-31.
- [ ] Try the installed app on a real iPhone.
