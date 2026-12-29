# Final stage: progress

The order is [FINAL-STAGE.md](FINAL-STAGE.md). This file says what is done and what comes next, so that a new session can go on
from these two files alone. It is updated in the same commit as the work. Branch: `final-stage`.

**Paused on 2026-12-29 at the wish of the user (weekly limit).** Nothing runs. All lessons of Levels 1 to 7 are written, read by the editor and committed; no draft is unread.
Open: reviews, part J, the end. **Next: number 1 under “Next steps”.**

## Parts

| Part | What | State |
|---|---|---|
| A1 | Tests on GitHub, rule for `main`, publishing only what passed | done. Run 52312881065 was the first with all jobs green. The rule “main needs passed tests” asks everybody for the job “All tests” |
| A2 | `STATE.md` on one page, `HISTORY.md`, `archive/`, `CLAUDE.md`, `PLAN.md` | done |
| A3 | README: offline use needs the download | done |
| A4 | Useful scripts from `tools/` to `scripts/` | done. The unused rest of `tools/` is still on the laptop: the user can delete it |
| B | `WORDS.md`, and the validator checks it | done. Since `3449e80` all seven levels are checked; “(planned)” and `isPlanned` are gone |
| F | Lessons on a laptop | done. Every third to sixth step was measured at 1366 × 768 and 1024 × 768: nothing is hidden |
| G | Faults seen in the app, then every page at five widths | done. Also fixed: in the placement test and the reviews, the line above the question pushed the picture under the bar on a laptop; a gap on Downloads; two forms of “Page not found”; “Check answer” in two lines at 320 px |
| Model | Three model lessons, two versions each, the winner in `WRITING-STYLE.md` | done; they are reviewed together with their units |
| C, D, E | Levels 1 to 7: see the units below | words, titles, texts and pictures done for all levels; reviews open, see the units |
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
| 4 | `slope-of-a-curve` | Derivatives | 4 | done | done | done | 4 / 1 / 4 |
| 4 | `slope-rules` | Rules for derivatives | 5 | done | done | done | 1 / 1 / 6 |
| 4 | `chains-of-slopes` | The chain rule | 4 | done | done | done | 1 / 0 / 4 |
| 4 | `back-through-a-network` | Backpropagation | 4 | done | done | done | 0 / 0 / 1 |
| 4 | `the-way-down` | The gradient | 5 | done | done | done | 2 / 2 / 8 |
| 5 | `being-wrong` | Predictions and loss | 4 | done | done | done | 0 / 0 / 2 |
| 5 | `downhill` | Gradient descent | 4 | done | done | done | 1 / 1 / 3 |
| 5 | `first-network` | Neural networks | 4 | done | done | done | 1 / 1 / 4 |
| 5 | `scores-to-chances` | Softmax and cross-entropy | 6 | done | done | done | 2 / 2 / 10 |
| 6 | `words-as-numbers` | Tokens and embeddings | 6 | done | done | done | 0 / 27 / 0 |
| 6 | `who-looks-at-whom` | Queries, keys and values | 4 | done | done | done | 0 / 17 / 0 |
| 6 | `attention-formula` | The attention formula | 5 | done | done | done | 0 / 21 / 2 |
| 6 | `one-block` | The transformer block | 6 | done | done | done | 0 / 25 / 0 |
| 6 | `whole-transformer` | The transformer | 5 | done | done | done | 0 / 28 / 0 |
| 7 | `how-papers-speak` | Reading formulas | 5 | done | done | done | 25 / 25 / 55 |
| 7 | `signs-of-papers` | Notation in papers | 7 | done | done | done | 36 / 36 / 80 |
| 7 | `chance-in-papers` | Probability in papers | 4 | done | done | done | 20 / 20 / 43 |
| 7 | `between-the-lines` | Reading derivations | 4 | done | done | done | 20 / 20 / 44 |
| 7 | `first-papers` | Reading Attention and LoRA | 4 | done | done | done | 21 / 21 / 47 |
| 7 | `on-your-own` | Reading Adam, DPO and diffusion | 6 | done | done | done | 36 / 36 / 71 |


## Half done

No lesson file is half written. What is open:

- **Level 6, findings of the beginner that are not fixed** (4 Medium, 13 Low; words and proposals in `tools/final-stage/rev/beginner-level-6.md`; recorded as 243). Medium: waves 6 (from the way of the seat to the angle),
  where-in-the-text 9 (entries counted from 0, pair i = entries 2i and 2i + 1), why-the-root 3 (say that the entries are random before training), the help for the symbol P (mini-transformer, loss-at-every-place: there P is a matrix).
  Low: pieces-of-text 10, next-word 1, close-in-meaning last page, waves 2, where-in-the-text 6, three-views 3, side-by-side 1, keep-and-correct 2, layer-norm 1, each-row-by-itself 3, shapes-all-the-way 5, review-attention 7 and last page.
  The proposals are not checked: read them as editor. The Lab, several-heads 11, side-by-side 10 and loss-at-every-place 9 must say the same about who chose the 146 numbers: we gave each one a purpose, a program searched.
- **Reviews that were stopped before they had a result, so nothing is recorded:** examiner of Level 6 (both halves), beginner of Level 7.
- **Low findings of Level 5 left as they are:** squash 8 has no line “Read it aloud” for its formula. All others are fixed in `a166992`.
- **Pictures not looked at after their last change:** small-network-back 4 (new numbers 3 and 7). Levels 6 and 7 were seen completely at 320 px light, but only some steps at 390 px dark.

## Next steps

1. Look at the GitHub run of the last push. Only `check:reviews` may fail. New since the last finished run: two repairs for the browser tests `offline.spec.ts:81` and `github-pages.spec.ts:90`
   (`LessonLoader.tsx`, `src/state/update.ts`), which only GitHub can confirm. Anything else that is red is fixed first.
2. Fix the findings of Level 6 above.
3. Reviews with fresh agents, at most three at a time, prompts in `tools/final-stage/prompts.md` (change levels, lessons and folders). Examiner for Level 6 in two halves (up to no-looking-ahead, from several-heads on). Solver, examiner and beginner for Level 7.
   Make the sheets again first: `npm run gate -- sheets <folder> <lessons>`; a solver gets only `*.questions.md`, a beginner only `*.learner.md`. Fix, then record on the commit that they read.
4. A beginner for the 72 questions of Level 0 with a new picture. Then a sweep over everything that changed after its review, until `npm run check:reviews` says 0.
5. Part J.
6. “The end”: the pictures for sharing again (`scripts/make-pictures.ts`), measure again (`npm run texts -- measure`), test the update from the online version, `FINAL-REVIEW.md`, delete `tools/final-stage` from the tree, a green run,
   the pull request, the report of one page. Do not merge and do not publish.

## Tests

- **Laptop, 2026-12-29:** `validate:content` (317 files), `verify:answers` (798 answers), `check:methods` (897 questions) and the types passed at `0977a65` or just before it. All unit tests ran once: 717 of 718 passed; the failing one (a Lab text was too long) is
  repaired and its file passed. Browser tests did not run here.
- **`check:reviews` fails and must fail:** the table counts the missing reviews. It keeps the jobs “Check” and “All tests” red on GitHub until step 4 is done.
- **GitHub:** the last finished run is 52537707168 for `1b81c63`. Besides `check:reviews`, Chromium 5/5 and WebKit 4/5 failed at the two tests of step 1. The repairs have a unit test each.

## Tools of this stage

In `tools/final-stage/`, saved in Git with `git add -f`, because Git ignores the rest of `tools/`. Run them from the root of the project. Its folders `w/`, `m/` and `rev/` hold drafts, pictures and sheets, and stay on this laptop. When the stage
ends, the folder is deleted from the tree and stays in the history.

- `brief.md`: the complete instructions for a writer of a unit. `prompts.md`: the prompts for writer, solver, examiner and beginner, to copy and change. `units.txt`: units and lessons.
- `show.py <lessons>` prints all texts and pictures of lessons, `expand.py` turns its short names back, `find.py "text"` finds sentences, `sub.py <file>` replaces exact sentences, `pics.py <file>` writes pictures, `npm run texts -- apply <file>` writes texts,
  `len.py <lessons>` measures the length, `stage_book.py <book file> <lessons>` stages only these summaries, `miss.py <units>` lists missing reviews.
- `shots.sh <name> <dark|light> <lessons>` after `npm run build`, then `sheets4.py <name>`: every step on a few sheets in `m/`. `npm run look -- <folder> --theme=light --size=320x640 --row=7 <lesson>:1,2`, then `strip.py <name> 640` for narrow pages.

## Learned in this stage

- Subagents: at most three at a time, and only with the approval of this stage. They never commit. The editor reads every word of a draft.
- `validate:content` writes its errors to stderr: use `2>&1`.
- A review is recorded for the commit that the reviewer read, so that everything changed later stays “missing” for the last sweep.
- After each edit, read whether the reason is still there. New steps move the numbers of later steps. A new question needs `gate/wrong-methods/<lesson>.json` and `npx tsx scripts/make-glass.ts`.
- A quoted formula that is wider than its box at 320 px is divided into more `lines` of the picture, never changed. `npm run look` prints “wider than its box”. It takes steps as `5,6`, not `5-6`, and only one may run at a time.
- In a text, a bare `$T$` shows the help for the temperature and a bare `$N$` the one for “normed”: use another letter or no formula.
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
