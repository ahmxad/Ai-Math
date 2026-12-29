# Final stage: progress

The order is [FINAL-STAGE.md](FINAL-STAGE.md). This file says what is done and what comes next, so that a new session can go on
from these two files alone. It is updated in the same commit as the work. Branch: `final-stage`.

**Next:** the texts of Levels 1 to 3 are finished. Open there: the examiner of the last unit of Level 3, and the beginner for Levels 0 (72 questions with a new picture), 2 and 3. At the same time Level 4, unit by unit.

## Parts

| Part | What | State |
|---|---|---|
| A1 | Tests on GitHub, rule for `main`, publishing only what passed | done. Run 52312881065 was the first with all jobs green. The rule “main needs passed tests” asks everybody for the job “All tests” |
| A2 | `STATE.md` on one page, `HISTORY.md`, `archive/`, `CLAUDE.md`, `PLAN.md` | done |
| A3 | README: offline use needs the download | done |
| A4 | Useful scripts from `tools/` to `scripts/` | done. The unused rest of `tools/` is still on the laptop: the user can delete it |
| B | `WORDS.md`, and the validator checks it | done. A level is checked as soon as its heading loses "(planned)" |
| F | Lessons on a laptop | done. Every third to sixth step was measured at 1366 × 768 and 1024 × 768: nothing is hidden |
| G | Faults seen in the app, then every page at five widths | done. Also fixed: in the placement test and the reviews, the line above the question pushed the picture under the bar on a laptop; a gap on Downloads; two forms of “Page not found”; “Check answer” in two lines at 320 px |
| Model | Three model lessons, two versions each, the winner in `WRITING-STYLE.md` | done; they are reviewed together with their units |
| C, D, E | Levels 1 to 7: see the units below | open |
| H | Report a mistake, version, share preview, install data | done; the pictures are made again at the end |
| I | iOS Simulator | done. Safari on a simulated iPhone 17 opened every main page in dark and light, the Lab, the download, and a lesson with the server switched off; nothing was broken. A simulator is not an iPhone. `scripts/iphone.mjs` can be started by hand on GitHub |
| J | The last attack with fresh reviewers | open |
| End | Gate, `FINAL-REVIEW.md`, pull request, report | open |

## Units

*Words*: the standard words are taught and used, titles and symbol help included. *Text*: every text is rewritten and read by the editor.
*Pictures*: each question has a picture that helps, or none. *Reviews*: solver, examiner and beginner have read the final form.
The texts of Level 0 are finished; only its pictures are looked at.

| Level | Unit | Title | Lessons | Words | Text | Pictures | Reviews |
|---|---|---|---|---|---|---|---|
| 0 | `the-line` | The number line | 4 | — | — | done | open |
| 0 | `times-and-turns` | Multiplication | 4 | — | — | done | open |
| 0 | `parts-of-one` | Fractions | 5 | — | — | done | open |
| 0 | `after-the-point` | Decimals | 5 | — | — | done | open |
| 0 | `powers-and-roots` | Powers and roots | 7 | — | — | done | open |
| 1 | `letters` | Variables and equations | 4 | done | done | done | open |
| 1 | `machines-and-lines` | Functions and lines | 5 | done | done | done | open |
| 1 | `curves-and-bends` | Curves | 5 | done | done | done | open |
| 1 | `logs` | Logarithms | 6 | done | done | done | open |
| 2 | `arrows` | Vectors | 5 | done | done | done | open |
| 2 | `matching` | The dot product | 5 | done | done | done | open |
| 2 | `tables` | Matrices | 6 | done | done | done | open |
| 2 | `table-tricks` | Transpose and sets | 5 | done | done | done | open |
| 3 | `chances` | Probability | 6 | done | done | done | open |
| 3 | `middle-and-spread` | Mean and variance | 6 | done | done | done | open |
| 3 | `bell-and-surprise` | The normal distribution | 4 | done | done | done | open |
| 4 | `slope-of-a-curve` | Derivatives | 4 | done | done | done | open |
| 4 | `slope-rules` | Rules for derivatives | 5 | open | open | open | open |
| 4 | `chains-of-slopes` | The chain rule | 4 | open | open | open | open |
| 4 | `back-through-a-network` | Backpropagation | 4 | open | open | open | open |
| 4 | `the-way-down` | The gradient | 5 | open | open | open | open |
| 5 | `being-wrong` | Predictions and loss | 4 | open | open | open | open |
| 5 | `downhill` | Gradient descent | 4 | open | open | open | open |
| 5 | `first-network` | Neural networks | 4 | open | open | open | open |
| 5 | `scores-to-chances` | Softmax and cross-entropy | 6 | open | open | open | open |
| 6 | `words-as-numbers` | Tokens and embeddings | 6 | open | open | open | open |
| 6 | `who-looks-at-whom` | Queries, keys and values | 4 | open | open | open | open |
| 6 | `attention-formula` | The attention formula | 5 | open | open | open | open |
| 6 | `one-block` | The transformer block | 6 | open | open | open | open |
| 6 | `whole-transformer` | The transformer | 5 | open | open | open | open |
| 7 | `how-papers-speak` | Reading formulas | 5 | open | open | open | open |
| 7 | `signs-of-papers` | Notation in papers | 7 | open | open | open | open |
| 7 | `chance-in-papers` | Probability in papers | 4 | open | open | open | open |
| 7 | `between-the-lines` | Reading derivations | 4 | open | open | open | open |
| 7 | `first-papers` | Reading Attention and LoRA | 4 | open | open | open | open |
| 7 | `on-your-own` | Reading Adam, DPO and diffusion | 6 | open | open | open | open |
