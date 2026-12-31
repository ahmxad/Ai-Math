# Final stage: progress

The order is [FINAL-STAGE.md](FINAL-STAGE.md). This file says what is done and what comes next, so that a new session can go on
from these two files alone. It is updated in the same commit as the work. Branch: `final-stage`.

**Paused on 2026-12-31 at a safe point**, on the wish of the user. No file is half written and no agent is running.
All lessons are written, read by the editor and reviewed. Two rounds of the sweep over changed steps are done and recorded (reviews 255 to 260); **38 reviews are missing**, all for texts that the second round changed.
Open: the findings of the second accessibility reviewer (N1 to N8 under “Half done”; none is fixed yet), a third small round of the sweep, the end. **Next: number 1 under “Next steps”.**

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
| C, D, E | Levels 1 to 7: see the units below | words, titles, texts and pictures done for all levels; reviewed once; the sweep is open, see the units |
| H | Report a mistake, version, share preview, install data | done; the pictures are made again at the end |
| I | iOS Simulator | done. Safari on a simulated iPhone 17 opened every main page in dark and light, the Lab, the download, and a lesson with the server switched off; nothing was broken. A simulator is not an iPhone. `scripts/iphone.mjs` can be started by hand on GitHub |
| J1 | Beginners read the whole course, two levels each | done, records 251 to 254: 0 High, 26 Medium, 68 Low. All Medium and most Low findings are fixed |
| J2 | A reader who knows only the course opens the eight papers | done: about twenty second names and two gaps, all fixed |
| J3 | A mathematician and an AI researcher | done, all serious findings fixed (`39416b7`) |
| J4 | An editor reads one lesson of each unit in a row | done, fixed in the same commit |
| J5 | An art director looks at pages and pictures | done: 0 High, 17 Medium, 21 Low. All Medium findings are fixed, 6 Low ones completely and 3 in part |
| J6 | Accessibility of the new layouts, titles and descriptions | **half done.** First reviewer: 0 Critical, 3 High, 9 Medium, 6 Low, repaired in `59f8d4e` and `014ace0`. A second one checked the repairs: 11 of 15 work, 2 work in part, 2 broke something else; 2 High, 6 Medium and 4 Low are open, see “Half done” |
| End | Gate, `FINAL-REVIEW.md`, pull request, report | open |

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
| 3 | `chances` | Probability | 6 | done | done | done | 0 / 0 / 1 |
| 3 | `middle-and-spread` | Mean and variance | 6 | done | done | done | 0 / 0 / 0 |
| 3 | `bell-and-surprise` | The normal distribution | 4 | done | done | done | 0 / 0 / 0 |
| 4 | `slope-of-a-curve` | Derivatives | 4 | done | done | done | 0 / 0 / 0 |
| 4 | `slope-rules` | Rules for derivatives | 5 | done | done | done | 1 / 1 / 2 |
| 4 | `chains-of-slopes` | The chain rule | 4 | done | done | done | 0 / 0 / 0 |
| 4 | `back-through-a-network` | Backpropagation | 4 | done | done | done | 0 / 0 / 0 |
| 4 | `the-way-down` | The gradient | 5 | done | done | done | 0 / 0 / 0 |
| 5 | `being-wrong` | Predictions and loss | 4 | done | done | done | 0 / 0 / 0 |
| 5 | `downhill` | Gradient descent | 4 | done | done | done | 0 / 0 / 0 |
| 5 | `first-network` | Neural networks | 4 | done | done | done | 0 / 0 / 1 |
| 5 | `scores-to-chances` | Softmax and cross-entropy | 6 | done | done | done | 1 / 1 / 2 |
| 6 | `words-as-numbers` | Tokens and embeddings | 6 | done | done | done | 0 / 0 / 2 |
| 6 | `who-looks-at-whom` | Queries, keys and values | 4 | done | done | done | 0 / 0 / 0 |
| 6 | `attention-formula` | The attention formula | 5 | done | done | done | 0 / 0 / 1 |
| 6 | `one-block` | The transformer block | 6 | done | done | done | 1 / 1 / 1 |
| 6 | `whole-transformer` | The transformer | 5 | done | done | done | 1 / 1 / 1 |
| 7 | `how-papers-speak` | Reading formulas | 5 | done | done | done | 2 / 2 / 2 |
| 7 | `signs-of-papers` | Notation in papers | 7 | done | done | done | 1 / 1 / 1 |
| 7 | `chance-in-papers` | Probability in papers | 4 | done | done | done | 1 / 1 / 1 |
| 7 | `between-the-lines` | Reading derivations | 4 | done | done | done | 1 / 1 / 1 |
| 7 | `first-papers` | Reading Attention and LoRA | 4 | done | done | done | 0 / 0 / 0 |
| 7 | `on-your-own` | Reading Adam, DPO and diffusion | 6 | done | done | done | 1 / 1 / 2 |


## Half done

No lesson file is half written, no draft is unread, and no finished review is unrecorded.

### J6: the findings of the second accessibility reviewer

Nothing of this is fixed. The report with all details is `tools/final-stage/rev/a11y2/report.md`, and the scripts that measured each point are beside it. The plan, after reading the code:

- **N1, High. Roots, absolute values, `max`, `min`, sine, cosine and p(1 − p) have no spoken end** (45 formulas). `distance-from-zero:8` cannot be solved by hearing. Write the tests first (`tests/app/speech.test.ts`), then `git apply tools/final-stage/rev/a11y2/speech.patch`
  (checked: it applies to `src/services/speech.ts` of `333e660`). One description repeats the old words: `five-questions:11`. Compare all descriptions of pictures of the kind `equation` with `speak` again.
- **N2, High, made by the repair. In a light contrast theme the numbers of a matrix are invisible** (1.15:1), because the app keeps the colours of the night. Treat `matchMedia('(forced-colors: active)')` like the theme “System”, in `applyTheme` (`src/services/theme.ts:15`), in the
  small script in `index.html:110`, and in the listener in `src/index.tsx:21`. `matchMedia` does not exist in jsdom: use `?.`.
- **N3, Medium.** In contrast themes ŷ shows only its hat, and small fractions have no bar. `.katex { forced-color-adjust: preserve-parent-color; }` in the block for forced colours (`src/styles/index.css`, about line 183).
- **N4, Medium.** An instrument of the Lab (`src/pages/Lab.tsx:331`, `if (from) heading.focus()`) and the formula page (`src/pages/Formula.tsx`) open without focus on their title. Both are outside of `Shell`. Put the rule “not while the app starts”
  (`document.querySelector('#first:not(.gone)')`, now in `Shell.tsx`) into one shared function and use it in all three.
- **N5, Medium, made by the repair.** At 400 % the tab bar covers the focus on the other pages: below 48rem of width, `.shell-nav` gets `position: static !important` for `max-height: 20rem`.
- **N6, Medium.** The question that stays after a wrong answer can take the whole of a small screen: at 206 × 390, 204 of 899 questions leave nothing. In the effect in `StepFrame.tsx` that sets `scrollPaddingTop`, let it stay only while it is lower than 0.4 of the room between the bars
  (`innerHeight − 64 − foot.offsetHeight`), and measure again on `resize`. Not a third: at 320 × 640 the longest questions take 189 of 499 pixels, and the test “after a wrong answer the question stays in sight” wants them there.
- **N7, Medium.** On a low screen the page stops at the end of the explanation, and “Not correct” is hidden. In `Feedback`, use `block: 'start'` when the panel is higher than the room between the two scroll paddings, and `'nearest'` otherwise. Two calls of `scrollIntoView` one after
  the other, as the reviewer tried, work only without gliding: the second one stops the first.
- **N8, Medium.** Add `env(safe-area-inset-top)` to the `calc` of the scroll padding, because the question stands below the notch.
- **Low.** L-a: the categories in `src/pages/Symbols.tsx` need the same `onFocus` as the names in `Lab.tsx`. L-b: the descriptions of `small-network-back:7` and `:8` leave out three of the six weights. L-c: “log base 2 of 8 over 2” in `divide-becomes-minus:7` has no brackets.
  L-d (Back to a long list puts the focus far above) is not worse than before: leave it.

After the fixes: build, repeat the measurements (`stay.ts`, `heights.ts`, `kbdfix.ts`, `lowpages.ts`, `scheme3.ts`, `focus.ts`, `notch1.ts`, `dupes.ts`), run the browser tests `wide large-letters lesson pages lab start`, and let a fresh reviewer look once more (prompt in `prompts.md`).

### The sweep

- **Missing: 10 for the solver, 10 for the examiner, 18 for the beginner.** `python3 tools/final-stage/round.py sheets tools/final-stage/rev/sweep3` writes the lists and the sheets. Do this after N1 and L-b, because they change descriptions.
- **Pictures not looked at after `333e660`:** the 18 changed steps. Look above all at `several-heads:4` (it has no picture now, because it showed X and the question needs the keys), `bold-letters:5` (a longer card, “one number without an index”), `shapes-all-the-way:3` (a longer question),
  `squash:2` and `waves:6` (longer texts), at 320 × 640 and 1366 × 768. Levels 6 and 7 were never seen completely in dark at 390 pixels.

### Left as it is, on purpose

- **Examiner, Low:** in `review-functions:9` the three chances add up to 1.06. They need not be the outcomes of one model, and released numbers stay.
- **Solver, Low:** `spreads-add:4` never says that a constant has the variance 0. Its hint and its explanation do.
- **Beginners:** some questions repeat a method (`weights-counting`, “overlook the minus sign”, the nine lessons on fractions and decimals). `prediction-minus-truth` 8 to 13 explains for six steps without a question. The symbol help for ∑ and cos is short.
- **Art director, Low (12, and 3 in part):** the space between “soft” and “max”, the k and the Q in the fade, the cut shadow of the creature, the lines of the map of ideas, the plate “error curve” over its curve, the last band of softmax, a tab “Bookmarks” with only an icon,
  a hole in the wall of symbols, points that no page explains, a unit with the name of its first lesson, close headings in a table of `small-letters`, a line that starts with “1.” in `what-is-assumed` 5, the keypad narrower than its field.
- **Accessibility, Low:** the same wrong answer is not announced a third time in a row, because its text does not change. The button still becomes “Try again”.

## Next steps

1. Look at the GitHub run of the last push. Only `check:reviews` may fail. Anything else that is red is fixed first.
2. J6: fix N1 to N8 and the Lows a to c, tests first, as planned above. Commit in small units and push.
3. Look at the pictures named under “The sweep”.
4. The sweep, third round: a fresh solver, examiner and beginner, at most three agents at a time, and beside them or after them a fresh accessibility reviewer. Fix, record with `round.py record` on the commit that they read, and repeat until nothing serious is found and
   `npm run check:reviews` says 0. `python3 tools/final-stage/table.py` writes the numbers into the table above.
5. “The end”: the pictures for sharing again (`npm run build`, `npx tsx scripts/make-pictures.ts`), measure again (`npm run -s texts -- measure`), `docs/FINAL-REVIEW.md` = `tools/final-stage/review/head.md` and the output of `tools/final-stage/review/side.py` (made after the last change of a text),
   bring STATE, PLAN, DECISIONS and PAPER-NOTATION up to date, delete `tools/final-stage` from the tree, a green run, the pull request with `gh pr create`, the report of one page. It says that all reviewers were AI, that the update was not tried in Firefox, and that the words in the steps
   grew by up to 12 % in Levels 1 to 7. Do not merge and do not publish.

## Tests

- **Laptop, 2026-12-31, at `014ace0`:** `validate:content` (318 files), `verify:answers` (799 answers), `check:methods` (899 questions), `check:solid`, the types and all 722 unit tests passed. In Chromium also 62 browser tests
  (`lab large-letters lesson pages start wide`) and the 6 of `wide`.
- **At `333e660`** (only texts): `validate:content`, `check:methods`, `check:solid` and the second half of the unit tests (544) passed. The first half and `verify:answers` were not run again on the laptop. GitHub runs them with this push.
- **Update from the online version (`d350ea1`), 2026-12-31:** with a temporary test in Chromium and WebKit. The progress was the same afterwards, finished lessons with new steps stayed finished, a half-done lesson went on at the right step, and the app
  worked offline. Not tried in Firefox.
- **`check:reviews` fails and must fail:** the table counts the missing reviews. It keeps the jobs “Check” and “All tests” red on GitHub until step 4 is done.
- **GitHub:** run 52919429849 for `014ace0`: Lean, Chromium, Firefox and WebKit passed completely, all 722 unit tests passed, and only `check:reviews` failed. The run of the push that made this pause was not finished when this was written. The jobs sometimes stand still for many minutes while they install a browser, because the server with the packages is slow. Firefox sometimes starts there without WebGL; since `cd79ae7` the tests of the Lab allow this.

## Tools of this stage

In `tools/final-stage/`, saved in Git with `git add -f`, because Git ignores the rest of `tools/`. Run them from the root of the project. Its folders `w/`, `m/` and `rev/` hold drafts, pictures and sheets, and stay on this laptop. When the stage
ends, the folder is deleted from the tree and stays in the history.

- `brief.md`: the complete instructions for a writer of a unit. `prompts.md`: the prompts for writer, solver, examiner and beginner, to copy and change. `units.txt`: units and lessons.
- `show.py <lessons>` prints all texts and pictures of lessons, `expand.py` turns its short names back, `find.py "text"` finds sentences, `sub.py <file>` replaces exact sentences, `pics.py <file>` writes pictures, `npm run texts -- apply <file>` writes texts,
  `len.py <lessons>` measures the length, `stage_book.py <book file> <lessons>` stages only these summaries, `miss.py <units>` lists missing reviews, `table.py` writes their numbers into this file, `round.py` prepares and records one round of the sweep, `st.py <lesson>:3,8` prints whole steps, `rep.py <file>` replaces parts of texts.
- `review/`: the beginning of `docs/FINAL-REVIEW.md` and the program that writes its tables. `rev/j6-accessibility.md`, `rev/a11y/` and `rev/a11y2/`: the two accessibility reports, their scripts and the fix for the spoken formulas.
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
- Only one `vite preview` can run at a time: while one is open, the browser tests cannot start their own. And `npm run build` replaces the app that a reviewer is looking at.
- `forced-color-adjust: none` is inherited: a colour that is kept for a picture is also kept for the letters inside.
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
