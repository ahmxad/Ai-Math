# Final stage: progress

The order is [FINAL-STAGE.md](FINAL-STAGE.md). This file says what is done and what comes next, so that a new session can go on
from these two files alone. It is updated in the same commit as the work. Branch: `final-stage`.

**Finished, 2026-12-31.** All lessons are written, read by the editor and reviewed, and the sweep is finished: after six rounds `check:reviews` says 0 missing (reviews 261 to 272). The last round found 0 High and 0 Medium.
All accessibility reviewers are done and their findings repaired. The user approved it: merged as `3dbb85d` and published on 2026-12-31.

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
| C, D, E | Levels 1 to 7: see the units below | done for all levels: words, titles, texts, pictures and all reviews |
| H | Report a mistake, version, share preview, install data | done; the pictures were made again on 2026-12-31 |
| I | iOS Simulator | done. Safari on a simulated iPhone 17 opened every main page in dark and light, the Lab, the download, and a lesson with the server switched off; nothing was broken. A simulator is not an iPhone. `scripts/iphone.mjs` can be started by hand on GitHub |
| J1 | Beginners read the whole course, two levels each | done, records 251 to 254: 0 High, 26 Medium, 68 Low. All Medium and most Low findings are fixed |
| J2 | A reader who knows only the course opens the eight papers | done: about twenty second names and two gaps, all fixed |
| J3 | A mathematician and an AI researcher | done, all serious findings fixed (`39416b7`) |
| J4 | An editor reads one lesson of each unit in a row | done, fixed in the same commit |
| J5 | An art director looks at pages and pictures | done: 0 High, 17 Medium, 21 Low. All Medium findings are fixed, 6 Low ones completely and 3 in part |
| J6 | Accessibility of the new layouts, titles and descriptions | done. First reviewer: 0 Critical, 3 High, 9 Medium, 6 Low, repaired in `59f8d4e` and `014ace0`. Second reviewer: 2 High, 6 Medium and 4 Low, all repaired except one Low (`fc05e56`, `58001c5`, `a863669`, `dcb729e`). Third reviewer (stopped early): 1 Medium, 2 Low, all repaired (`506d32f`, `874eac5`, `9bc7de7`). Fourth reviewer, for the repairs that were left: 8 of 9 work, 5 Low, all repaired (`2e6bf11`, `2ab7fbc`, `c591808`). Fifth reviewer, for all pages outside of the lessons: 0 Critical, 0 High, 5 Medium, 8 Low, all repaired (`5800e33`, `8e1496a`, `19fbb93`, `c591808`, `816fe9e`). Nobody but the tests and the session itself has looked at these last repairs |
| End | Gate, [FINAL-REVIEW.md](FINAL-REVIEW.md), pull request, report | done |

## Units

*Words*: the standard words are taught and used, titles and symbol help included. *Text*: every text is rewritten and read by the editor.
*Pictures*: each question has a picture that helps, or none. *Reviews*: how many are missing for the final form, as solver / examiner / beginner. `npm run check:reviews` names each one.
The texts of Level 0 are finished; only its pictures are looked at.

| Level | Unit | Title | Lessons | Words | Text | Pictures | Reviews |
|---|---|---|---|---|---|---|---|
| 0 | `the-line` | The number line | 4 | — | — | done | 0 / 0 / 0 |
| 0 | `times-and-turns` | Multiplication | 4 | — | — | done | 0 / 0 / 0 |
| 0 | `parts-of-one` | Fractions | 5 | — | — | done | 0 / 0 / 0 |
| 0 | `after-the-point` | Decimals | 5 | — | — | done | 0 / 0 / 0 |
| 0 | `powers-and-roots` | Powers and roots | 7 | — | — | done | 0 / 0 / 0 |
| 1 | `letters` | Variables and equations | 4 | done | done | done | 0 / 0 / 0 |
| 1 | `machines-and-lines` | Functions and lines | 5 | done | done | done | 0 / 0 / 0 |
| 1 | `curves-and-bends` | Curves | 5 | done | done | done | 0 / 0 / 0 |
| 1 | `logs` | Logarithms | 6 | done | done | done | 0 / 0 / 0 |
| 2 | `arrows` | Vectors | 5 | done | done | done | 0 / 0 / 0 |
| 2 | `matching` | The dot product | 5 | done | done | done | 0 / 0 / 0 |
| 2 | `tables` | Matrices | 6 | done | done | done | 0 / 0 / 0 |
| 2 | `table-tricks` | Transpose and sets | 5 | done | done | done | 0 / 0 / 0 |
| 3 | `chances` | Probability | 6 | done | done | done | 0 / 0 / 0 |
| 3 | `middle-and-spread` | Mean and variance | 6 | done | done | done | 0 / 0 / 0 |
| 3 | `bell-and-surprise` | The normal distribution | 4 | done | done | done | 0 / 0 / 0 |
| 4 | `slope-of-a-curve` | Derivatives | 4 | done | done | done | 0 / 0 / 0 |
| 4 | `slope-rules` | Rules for derivatives | 5 | done | done | done | 0 / 0 / 0 |
| 4 | `chains-of-slopes` | The chain rule | 4 | done | done | done | 0 / 0 / 0 |
| 4 | `back-through-a-network` | Backpropagation | 4 | done | done | done | 0 / 0 / 0 |
| 4 | `the-way-down` | The gradient | 5 | done | done | done | 0 / 0 / 0 |
| 5 | `being-wrong` | Predictions and loss | 4 | done | done | done | 0 / 0 / 0 |
| 5 | `downhill` | Gradient descent | 4 | done | done | done | 0 / 0 / 0 |
| 5 | `first-network` | Neural networks | 4 | done | done | done | 0 / 0 / 0 |
| 5 | `scores-to-chances` | Softmax and cross-entropy | 6 | done | done | done | 0 / 0 / 0 |
| 6 | `words-as-numbers` | Tokens and embeddings | 6 | done | done | done | 0 / 0 / 0 |
| 6 | `who-looks-at-whom` | Queries, keys and values | 4 | done | done | done | 0 / 0 / 0 |
| 6 | `attention-formula` | The attention formula | 5 | done | done | done | 0 / 0 / 0 |
| 6 | `one-block` | The transformer block | 6 | done | done | done | 0 / 0 / 0 |
| 6 | `whole-transformer` | The transformer | 5 | done | done | done | 0 / 0 / 0 |
| 7 | `how-papers-speak` | Reading formulas | 5 | done | done | done | 0 / 0 / 0 |
| 7 | `signs-of-papers` | Notation in papers | 7 | done | done | done | 0 / 0 / 0 |
| 7 | `chance-in-papers` | Probability in papers | 4 | done | done | done | 0 / 0 / 0 |
| 7 | `between-the-lines` | Reading derivations | 4 | done | done | done | 0 / 0 / 0 |
| 7 | `first-papers` | Reading Attention and LoRA | 4 | done | done | done | 0 / 0 / 0 |
| 7 | `on-your-own` | Reading Adam, DPO and diffusion | 6 | done | done | done | 0 / 0 / 0 |


## Half done

No lesson file is half written, no draft is unread, and no finished review of a lesson is unrecorded.

- **Repaired: red in WebKit on GitHub** (runs 52933797761 and 52936552247). A written picture was resized while the browser reported sizes, which WebKit calls an error. Now it happens in the next frame (`44f675f`). Every browser test listens for this error now.
- **Left from the last two rounds, all Low:** single words in `prediction-minus-truth` 9, `bold-letters` 9, `order-matters` 2, `missing-lines` 1, `fair-start` 6, `small-network-back` 8, `where-in-the-text` 9 and `what-is-assumed` 3. Each change would open its step again.
- **Found by looking, and repaired:** on a laptop, with “less motion”, the written pictures jumped between two sizes on every frame (`e5f3faa`). It was there before this stage's last reviews, and no reviewer had seen it. All 644 written pictures were measured
  afterwards at 1366 × 768 in Chromium: none moves, none sticks out, none is hidden.

### Left as it is, on purpose

- **Examiner, Low:** in `review-functions:9` the three chances add up to 1.06. They need not be the outcomes of one model, and released numbers stay.
- **Solver, Low:** `spreads-add:4` never says that a constant has the variance 0. Its hint and its explanation do.
- **Beginners:** some questions repeat a method (`weights-counting`, “overlook the minus sign”, the nine lessons on fractions and decimals). `prediction-minus-truth` 8 to 13 explains for six steps without a question. The symbol help for ∑ and cos is short.
- **Art director, Low (12, and 3 in part):** the space between “soft” and “max”, the k and the Q in the fade, the cut shadow of the creature, the lines of the map of ideas, the plate “error curve” over its curve, the last band of softmax, a tab “Bookmarks” with only an icon,
  a hole in the wall of symbols, points that no page explains, a unit with the name of its first lesson, close headings in a table of `small-letters`, a line that starts with “1.” in `what-is-assumed` 5, the keypad narrower than its field.
- **Accessibility, Low:** the same wrong answer is not announced a third time in a row, because its text does not change. The button still becomes “Try again”.

## Next steps

None. Everything of the order is done, merged and online: [STATE.md](STATE.md).

## Tests

- **On the real address, laptop, 2026-12-31, version `3dbb85d`, in Chromium 161, Firefox 162 and WebKit 27.2:**
  - *The update.* Before the merge, each browser got a profile with the online version `d350ea1`: `distance-from-zero` finished, `slope-between` stopped at step 7 of 10, the course downloaded. After the update the saved progress was
    exactly the same. The finished lesson, which has a new step, stayed finished. The other one went on at the same step, which is now 8 of 11. Exactly the files of the new course were stored. Then with the connection cut and the browser started
    again: that lesson could be finished, and the last lesson of each level, the Lab and Downloads opened.
  - *A new visitor*, each part with a new profile: the first page, a direct link, 24 different lessons played to the end (one of each level in each browser), all eight instruments of the Lab, the download, and offline a lesson of each level that was never opened.
    No request went to another host, and nothing of the course was loaded that nobody had asked for.
  - *Times*, one browser at a time: a direct link shows the lesson after 2.0 to 2.6 s (Chromium), the download takes 6 to 7 s. Directly after publishing it took up to 66 s, with three browsers at once and files that the server near the laptop did not have yet.
  - *The share preview* has its words and its picture (1200 × 630, 91 kB). "Report a mistake" leads to a filled-in new issue; GitHub asks for a login first, and nothing was sent, so the filled-in form itself was not seen.
  - *Reported by the browsers, and harmless:* WebKit says "Cache API operation failed: Context is stopped" and Firefox names fonts that were not loaded, when a page is left while it still loads.
- **Laptop, 2026-12-31, at `b78dd8e`:** `validate:content` (318 files), `verify:answers` (799 answers), `check:methods` (899 questions), `check:solid`, the types and all 725 unit tests passed. In Chromium, `lesson` and `pages` passed in both builds (61 tests, at `7fb4b9b`),
  and `wide graphics app lab` in the finished one (51 tests, at `e5f3faa`).
- **Update from the online version (`d350ea1`), 2026-12-31:** with a temporary test in Chromium and WebKit. The progress was the same afterwards, finished lessons with new steps stayed finished, a half-done lesson went on at the right step, and the app
  worked offline. In Firefox it was tried on the real address, see above.
- **Laptop, at `c004365`:** `validate:content`, `verify:answers`, `check:methods` passed, and `check:reviews` says 0 missing. At `9bc7de7`: all 726 unit tests, the types and `check:solid` passed, and in Chromium `wide lesson large-letters lab pages` in both builds (128 tests, before a last change of styles for screens below 15rem; `large-letters lesson pages app` again after it, 61 tests). Not in Firefox: GitHub tests it.
- **Laptop, after the repairs of the fourth and fifth accessibility review:** all 730 unit tests, the types and `check:solid`, and in Chromium `wide lesson large-letters lab fit reset pages` in both builds (372 tests). The new tests were tried on the build before the repairs and failed there, except a few lines that were added later.
- **In dark at 390 pixels:** every step of Levels 6 and 7 was looked at on 2026-12-31. Nothing is hidden or cut off.
- **GitHub:** run 52956738291 for `9bc7de7`: all 17 jobs passed. The jobs sometimes stand still for many minutes while they install a browser, because the server with the
  packages is slow. Firefox sometimes starts there without WebGL; since `cd79ae7` the tests of the Lab allow this.

## Tools of this stage

The programs, prompts and instructions for the writers and reviewers were in `tools/final-stage/`. They are no longer in the tree, but in the history: `git show ad90e93:tools/final-stage/brief.md`. The drafts, pictures and sheets were never in Git
and are only on the laptop, in the same folder.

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
- While a `vite preview` is open, the browser tests cannot start their own, unless yours was started with `--bypass-lock`. And `npm run build` replaces the app that a reviewer is looking at.
- `forced-color-adjust: none` is inherited: a colour that is kept for a picture is also kept for the letters inside.
- After a change of a component, run the browser tests with `--project=dev` too: only this build reports the diagnostics of Solid. Without it, a fault reached GitHub.
- An animation with a duration above zero also starts for properties that a program measures. Look for such faults with “less motion” switched on, too.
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

### At the end, 2026-12-31

From `npm run texts -- measure`.

| Level | Steps | Feedback | Short % | You may have | stand | chance | table | Questions | Empty line |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 9767 | 15619 | 21 | 0 | 9 | 0 | 3 | 120 | 12 |
| 1 | 7634 | 9725 | 20 | 0 | 2 | 44 | 0 | 102 | 0 |
| 2 | 8325 | 9746 | 22 | 0 | 2 | 0 | 4 | 105 | 0 |
| 3 | 8585 | 8471 | 21 | 0 | 2 | 1 | 12 | 88 | 0 |
| 4 | 10239 | 11552 | 20 | 0 | 1 | 0 | 16 | 107 | 0 |
| 5 | 8751 | 9409 | 18 | 0 | 1 | 0 | 3 | 99 | 0 |
| 6 | 12484 | 11134 | 13 | 0 | 1 | 0 | 0 | 118 | 0 |
| 7 | 13491 | 13767 | 21 | 0 | 1 | 0 | 10 | 160 | 0 |

- "Chance" stays in Level 1, because "probability" is taught in Level 3. "Table" is said of real tables and rows of numbers.
- The words in the steps of Levels 1 to 7 grew by 7 to 13 %, in Levels 1, 4, 6 and 7 by more than the 10 % of the order: a new word needs its sentence. The feedback became shorter by 4 to 16 %.
- **Size:** the app 0.46 MB in 12 files, the course 1.02 MB in 191 files, packed (calculated from the build). Measured on the server after publishing: 0.47 MB in 14 files, with the page itself and its service worker, and 1.03 MB in 191 files. On the device 4.3 MB with the whole course. Before the stage: 0.43, 0.98 and 4.2 MB, measured on the server.

What the reviewers found is in the records from 218 on (`docs/reviews/`). Faults that were outside the order and are fixed: `git log --grep "^fix" main..final-stage`.
