# Final stage: progress

The order is [FINAL-STAGE.md](FINAL-STAGE.md). This file says what is done and what comes next, so that a new session can go on
from these two files alone. It is updated in the same commit as the work. Branch: `final-stage`.

**Paused on 2026-12-29 after `e793606`, at the wish of the user.** Nothing runs. Levels 1 to 5 are finished in words, titles, texts and pictures. Level 6 is half done, Level 7 is open. **Next: the numbered list
under “Next steps”, from number 1.**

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
| C, D, E | Levels 1 to 7: see the units below | half done: Levels 1 to 5 finished except reviews, Level 6 half done, Level 7 open |
| H | Report a mistake, version, share preview, install data | done; the pictures are made again at the end |
| I | iOS Simulator | done. Safari on a simulated iPhone 17 opened every main page in dark and light, the Lab, the download, and a lesson with the server switched off; nothing was broken. A simulator is not an iPhone. `scripts/iphone.mjs` can be started by hand on GitHub |
| J | The last attack with fresh reviewers | open |
| End | Gate, `FINAL-REVIEW.md`, pull request, report | open |

## Units

*Words*: the standard words are taught and used, titles and symbol help included. *Text*: every text is rewritten and read by the editor.
*Pictures*: each question has a picture that helps, or none. *Reviews*: how many are missing for the final form, as solver / examiner / beginner. `npm run check:reviews` names each one.
The texts of Level 0 are finished; only its pictures are looked at.

| Level | Unit | Title | Lessons | Words | Text | Pictures | Reviews |
|---|---|---|---|---|---|---|---|
| 0 | `the-line` | The number line | 4 | — | — | done | 0 / 0 / 2 |
| 0 | `times-and-turns` | Multiplication | 4 | — | — | done | 0 / 2 / 13 |
| 0 | `parts-of-one` | Fractions | 5 | — | — | done | 0 / 2 / 7 |
| 0 | `after-the-point` | Decimals | 5 | — | — | done | 0 / 4 / 19 |
| 0 | `powers-and-roots` | Powers and roots | 7 | — | — | done | 0 / 2 / 35 |
| 1 | `letters` | Variables and equations | 4 | done | done | done | 0 / 0 / 2 |
| 1 | `machines-and-lines` | Functions and lines | 5 | done | done | done | 1 / 1 / 3 |
| 1 | `curves-and-bends` | Curves | 5 | done | done | done | 1 / 1 / 8 |
| 1 | `logs` | Logarithms | 6 | done | done | done | 0 / 0 / 6 |
| 2 | `arrows` | Vectors | 5 | done | done | done | 0 / 0 / 2 |
| 2 | `matching` | The dot product | 5 | done | done | done | 1 / 5 / 6 |
| 2 | `tables` | Matrices | 6 | done | done | done | 4 / 4 / 7 |
| 2 | `table-tricks` | Transpose and sets | 5 | done | done | done | 5 / 5 / 3 |
| 3 | `chances` | Probability | 6 | done | done | done | 2 / 2 / 9 |
| 3 | `middle-and-spread` | Mean and variance | 6 | done | done | done | 1 / 1 / 4 |
| 3 | `bell-and-surprise` | The normal distribution | 4 | done | done | done | 0 / 0 / 7 |
| 4 | `slope-of-a-curve` | Derivatives | 4 | done | done | done | 3 / 0 / 51 * |
| 4 | `slope-rules` | Rules for derivatives | 5 | done | done | done | 0 / 0 / 56 * |
| 4 | `chains-of-slopes` | The chain rule | 4 | done | done | done | 1 / 0 / 44 * |
| 4 | `back-through-a-network` | Backpropagation | 4 | done | done | done | 0 / 0 / 46 * |
| 4 | `the-way-down` | The gradient | 5 | done | done | done | 1 / 1 / 56 * |
| 5 | `being-wrong` | Predictions and loss | 4 | done | done | done | 19 / 0 / 44 |
| 5 | `downhill` | Gradient descent | 4 | done | done | done | 2 / 2 / 47 |
| 5 | `first-network` | Neural networks | 4 | done | done | done | 20 / 20 / 45 |
| 5 | `scores-to-chances` | Softmax and cross-entropy | 6 | done | done | done | 37 / 37 / 73 |
| 6 | `words-as-numbers` | Tokens and embeddings | 6 | draft | draft | draft | open |
| 6 | `who-looks-at-whom` | Queries, keys and values | 4 | draft | draft | draft | open |
| 6 | `attention-formula` | The attention formula | 5 | 2 of 5 | 2 of 5 | 2 of 5 | open |
| 6 | `one-block` | The transformer block | 6 | open | open | open | open |
| 6 | `whole-transformer` | The transformer | 5 | open | open | open | open |
| 7 | `how-papers-speak` | Reading formulas | 5 | open | open | open | open |
| 7 | `signs-of-papers` | Notation in papers | 7 | open | open | open | open |
| 7 | `chance-in-papers` | Probability in papers | 4 | open | open | open | open |
| 7 | `between-the-lines` | Reading derivations | 4 | open | open | open | open |
| 7 | `first-papers` | Reading Attention and LoRA | 4 | open | open | open | open |
| 7 | `on-your-own` | Reading Adam, DPO and diffusion | 6 | open | open | open | open |

\* A beginner has read Level 4 (0 High, 6 Medium, 12 Low), but the record is not written and nothing is fixed: step 1 below.

## Half done

- **`words-as-numbers`** (pieces-of-text, next-word, text-to-vectors, close-in-meaning, waves, where-in-the-text): a complete draft with pictures, symbol help and Library summaries. Missing: the editor has not read it, nobody has looked at
  the pictures. Also open: `src/services/mini-transformer.ts` near lines 195 and 207, `\text{places}` becomes `\text{positions}`. `close-in-meaning` `cosine` repeats a question of `direction-only`: use [5, 5, −7, 1] and [1, 1, 1, 1],
  norms 10 and 2, answer 0.2. A new question after its `explore`: the rows of E are tea [1, 2], cup [3, 0], hot [2, −1]. “Which number is in row cup, column hot?” Answer 6, mistakes 0 (row tea), 3 (tea with cup), 9 (cup with itself),
  hint “Which two rows of E do you need?”. Look at waves `wheel` and `one-wave`, where-in-the-text `same-row`, pieces-of-text `language` (four named columns) at 320 px.
- **`who-looks-at-whom`** (who-looks-at-whom, query-and-key, scores-in-a-table; three-views is a finished model lesson): a complete draft. Missing: the same two things. Look at who-looks-at-whom `formula` (three matrices), and at the
  steps `turned` and `entry`, at 320 px. The first goal of query-and-key has no question. Proposal after `not-the-same`: “Tom” has the query [0, 2, 0, 0] and the key [2, 0, 0, 1]. What does “Tom” look for? A verb (right); a name late in the
  text (“This is what its key offers.”); a name early in the text (“The first entry of the query is 0.”).
- **`attention-formula`**: why-the-root and shares-in-every-row are drafted and read by the editor, without looking at the pictures. **mix-the-values, whole-formula and no-looking-ahead still have the old text.** In no-looking-ahead, step 6
  is a known weak point. The end of shares-in-every-row says that the last lesson of the unit makes some weights exactly 0.
- **`one-block`** (several-heads, side-by-side, keep-and-correct, layer-norm, each-row-by-itself, one-block): the writer was stopped before the first change. Weak points: layer-norm says “in each large language model”, which is not true
  for all; each-row-by-itself still says “the bend” for the activation function.
- **`whole-transformer` and Level 7**: old text. Tables that need names for rows and columns: extra-surprise 2, missing-lines 2, read-the-results 6, small-letters 3 and 5. missing-lines still says “lowest place”.
  Later lessons say “146 weights”, but this number has 2 biases in it: “parameters”.

## Next steps

1. **Level 4, what the beginner found.** Medium: closer-and-closer 8 (say that it is the slope of y = x² at x = 5). power-rule 7 (one factor grows by h and adds h · x · x, and the same for each of the three). slope-of-the-log 4 (a step up on one
   curve is a step to the right on the other). chain-rule 10 (four different numbers: input 3, target 11, w = 4, error 1, slope 2 · 1 · 3 = 6; say why it is dw). one-at-a-time 1 and 8 (y is a second input here, and the output again
   in step 8). steepest-way 7 (the move [3, 4] is 5 steps long and scores 25, so 5 for each step). Low: closer-and-closer 6, derivative 4, moved-and-stretched 9, slopes-add 8, its-own-slope 2 and its last page (“this”), long-chains 6,
   both-factors-move 10, steepest-way 3, all-slopes-zero 1 and 10, review-change (say once in the level that all of it is called calculus; the title is final).
   Exact words and suggestions: `tools/final-stage/rev/beginner-level-4.md`. Then write record 238, beginner, on `01699cb`, the commit from which the sheets were made.
2. Finish `words-as-numbers`, `who-looks-at-whom` and `attention-formula`: read each draft as editor, look at every picture (390 px dark, 320 px light), do what is open above, check, commit, push.
3. Write `one-block` and `whole-transformer`, then the six units of Level 7.
4. Reviews. Solver: being-wrong, first-network, scores-to-chances and the changed questions. Examiner: first-network, scores-to-chances. Then a beginner for Level 5. After that solver, examiner and beginner for Levels 6 and 7. A beginner for
   the 72 questions of Level 0 with a new picture. At the end a small sweep over everything that changed after its review.
5. Small faults: sharper-or-flatter 8, at 320 px the row names of the table touch the edge of the panel.
6. Part J. Then “The end”: remove every “(planned)” from `WORDS.md` and the then useless `isPlanned` in `scripts/words.ts`, make the pictures for sharing again (`scripts/make-pictures.ts`), measure again, `FINAL-REVIEW.md`,
   the pull request, the report. Do not merge and do not publish.

## Tests

- **Laptop, 2026-12-29:** `validate:content` 317 files, `verify:answers` 796 answers and `check:methods` 894 questions passed after the last change of content, and the app builds. Types and 735 unit tests passed on the state of this pause, `check:solid` just before
  the last two small changes of content. Browser tests did not run here.
- **`check:reviews` fails and must fail:** 1062 reviews are missing. It is the only reason why the jobs “Check” and “All tests” are red on GitHub for this branch. It turns green at the end of step 4.
- **GitHub:** the last finished run is 52472823613 for `caa2e00`. Every job passed except “Check” and “All tests”. The push of this pause starts a new run. Look at it first: `gh run list --branch final-stage`.

## Tools of this stage

In `tools/final-stage/`, saved in Git with `git add -f`, because Git ignores the rest of `tools/`. Run them from the root of the project. Its folders `w/`, `m/` and `rev/` hold drafts, pictures and sheets, and stay on this laptop. When the stage
ends, the folder is deleted from the tree and stays in the history.

- `brief.md`: the complete instructions for a writer of a unit. `prompts.md`: the prompts for writer, solver, examiner and beginner, to copy and change. `units.txt`: units and lessons.
- `show.py <lessons>` prints all texts and pictures of lessons, `expand.py` turns its short names back, `find.py "text"` finds sentences, `sub.py <file>` replaces exact sentences, `pics.py <file>` writes pictures, `npm run texts -- apply <file>` writes texts,
  `len.py <lessons>` measures the length, `stage_book.py <book file> <lessons>` stages only these summaries, `miss.py <units>` lists missing reviews.
- `shots.sh <name> <dark|light> <lessons>` after `npm run build`, then `sheets4.py <name>`: every step on a few sheets in `m/`. `npm run look -- <folder> --theme=light --size=320x640 --row=7 <lesson>:1,2`, then `strip.py <name> 640` for narrow pages.

## Learned in this stage

- Subagents: at most three at a time, and only with the approval of this stage. They never commit. The editor reads every word of a draft.
- `validate:content` writes its errors to stderr: use `2>&1`. To test a level that is still “(planned)” in `WORDS.md`, remove the word for the moment.
- A review is recorded for the commit that the reviewer read, so that everything changed later stays “missing” for the last sweep.
- After each edit, read whether the reason is still there. New steps move the numbers of later steps. A new question needs `gate/wrong-methods/<lesson>.json` and `npx tsx scripts/make-glass.ts`.
- A story must not end with the number that answers the next question. Words such as “add up to 1” directly before a question with the answer 1 are found by `check:methods`.
- A lesson lists every symbol that its texts or pictures show in `usesSymbolIds`.
- Three columns with names fit at 320 px, four often do not. Names of columns up to about 6 letters, texts in circles up to 4 or 5, names of machines up to 8. A negative number in a circle is `$-6$`.
- A push cancels the running tests of the branch: push only when their result is not needed any more.

## Start values, for the last report

From `npm run texts -- measure 4f738b1`. Words in steps, words in feedback, sentences with up to 6 words (%), “You may have”, “stand(s)”, “chance”, “table”, questions with a picture, and of these with only an empty line.

| Level | Steps | Feedback | Short % | You may have | stand | chance | table | Questions | Empty line |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 9724 | 15612 | 21 | 16 | 9 | 0 | 3 | 120 | 82 |
| 1 | 6819 | 10588 | 34 | 299 | 32 | 37 | 0 | 101 | 81 |
| 2 | 7757 | 10787 | 32 | 321 | 97 | 0 | 29 | 105 | 11 |
| 3 | 7989 | 9527 | 33 | 271 | 40 | 271 | 3 | 86 | 40 |
| 4 | 9232 | 12694 | 30 | 371 | 30 | 11 | 9 | 106 | 96 |
| 5 | 7987 | 11232 | 31 | 327 | 56 | 135 | 9 | 99 | 58 |
| 6 | 11089 | 11600 | 26 | 342 | 56 | 76 | 144 | 115 | 54 |
| 7 | 12098 | 15294 | 31 | 521 | 136 | 116 | 55 | 158 | 50 |

What the reviewers found is in the records from 218 on (`docs/reviews/`). Faults that were outside the order and are fixed: `git log --grep "^fix" main..final-stage`.
