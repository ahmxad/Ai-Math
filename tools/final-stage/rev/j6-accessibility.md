# Accessibility review of the final stage (AI reviewer, 31 December 2026)

**Result: 0 Critical, 3 High, 9 Medium, 6 Low.** Every lesson that was played can be finished with the keyboard alone. The pages have a clean structure.
The two groups that lose something are people who hear formulas (H1, H2) and people who zoom to 400 % (H3).

## What was checked, and how

The built app in `dist/` (built 07:10, no file in `src/` is newer), served on port 4195, in Chromium without a window on the laptop.
Lines of code are those of commit 1d8f310; nothing in `src/components`, `src/pages`, `src/services` or `src/styles` changed after fdea721.
All scripts and pictures are in `tools/final-stage/rev/a11y/`. "Heard" below means: the text of a `role="status"` area changed, or the name that the browser gives to a control. No real screen reader was used.

| Subject | How | Result |
|---|---|---|
| Pages | 28 addresses in dark 390×844, light 390×844, dark 1366×768, light 320×640 (`pages.ts`); also a unit, a lesson page, search results, a question of the placement test, the end of a lesson, the reset dialog and a symbol (`states.ts`, `states2.ts`) | One h1 each, no jump in the headings, one main, named landmarks, every control has a name, no page is wider than the screen, no console errors |
| Dialogs | Symbol sheet and reset dialog with Tab and Escape | Focus goes in, stays in, and returns to the button |
| Lessons with the keyboard | 6 complete lessons, every type of question, with two wrong answers each (`keys.ts`) at 320×640, 390×844 and 1366×768 | All can be finished. Focus always visible, on the h1 at each new step, on "Try again" or "Continue" after checking. Right and wrong are announced |
| Steps | about 164 steps, before the answer, after a wrong and after a right one (`steps.ts`): 320×640 light, 390×844 dark, 1366×768 dark | No text below 4.5:1, no target below 44×44 except "Previous step" on small screens (M9), nothing cut off |
| Reading order on a laptop | Order in the page compared with the screen | Question, picture, answers, feedback, footer: sensible |
| Alternative texts | All 1357 by script (numbers in the picture against numbers in the text), about 60 of all kinds read against their data | Correct, and none tells more than the picture. The mean triangle is described. The letters and the paper link below a formula are outside of the image |
| Movable pictures | All 124 by script (`silent.ts`), some in the browser (`pm.ts`) | Complete with the keyboard; one gap, M7 |
| Lab | All 8 instruments with the keyboard at 390×844 (`lab.ts`) | Everything can be reached and set, every control has a name and announces the result. What moves by itself ends within 5 s or has a Stop button |
| Contrast of controls | Calculated from the tokens | Round answer buttons and slider track 3.18 to 5.06, focus frame at least 10.47, slider thumb at least 6.9 in one of its two colours |
| Reduced motion | Lab, Today, Course | Nothing moves |
| Text spacing (WCAG 1.4.12) | 87 steps at 390×844 and 1366×768, 4 instruments | Lessons fine; Lab: M8 |
| Forced colours | 10 kinds of picture (emulated) | M6 |
| Formulas read aloud | All 5604 different formulas of lessons, summaries and symbols through `speak`; about 170 read one by one, and fractions, powers and equal readings searched by script (`speak.ts`, `dupes.ts`) | H1, H2. All others that were read are correct |

Notes only: the disabled "Check answer" has an edge of 1.26 (light) and 1.50 (dark), which is allowed.

## High

### H1. A sum above or below a fraction bar is read without its end, so many true equations sound false
- **Place:** `src/services/speech.ts`, `fraction()`. 78 formulas in 53 steps, and 10 more with a product below the bar.
- **What happens:** `five-questions:8` is read "4 plus 1 over 2 equals 2.5". Heard like this, it is 4.5. `closer-and-closer:3`: "1.21 minus 1 over 0.1 equals 2.1". `sharper-or-flatter:7`: "4 over 4 plus 1 equals 0.8". `squash:3`: "1 over 1 plus 1 equals 0.5". `direction-only:3`: "24 over 5 times 5 equals 0.96". Also `sharing:10`, the new step about the mean: "1 plus 2 plus 6 over 3 equals 3".
- **Whom it stops:** everybody who hears the formula and does not see it. `\sqrt` already has the cure (`isOpenSum`), fractions do not.
- **Smallest fix:** in `fraction()`, put "open bracket … close bracket" around a top for which `isOpenSum` is true, and around a bottom for which it is true or which contains " times ". The same for a sum in an exponent (12 formulas; `its-own-slope:5` reads "x e to the power of x minus 1 plus 2 x"). Alternative texts that repeat `speak` change with it: 165 of 178 equations are word for word the same.

### H2. (−3)² and −3² are read as the same words
- **Place:** `src/services/speech.ts:165`, "Brackets around a single number only keep two signs apart". Not true before an exponent.
- **What happens:** `powers:8` has two buttons with the same name, "negative 3 squared". One belongs to 9, the other to −9: hearing alone cannot solve it. `powers:7` explains exactly this difference and says "negative 2 squared equals 4 … So negative 2 squared is negative 4". `curves:2` and `curves:3` contradict each other in the same way.
- **Whom it stops:** everybody who hears the formula.
- **Smallest fix:** keep the spoken brackets when the next token is `^` and the inside begins with "negative".

### H3. At 400 % zoom the bars and the question that stays at the top cover the answers and the explanation
- **Place:** `src/components/steps/StepFrame.tsx:140`, `src/components/PlayerHeader.tsx:21`, `.player-foot` in `src/styles/index.css:793`.
- **What happens:** a window of 1280×1024 at 400 % is 320×256. Between the bars 115 px are free. After a wrong answer the question sticks as well: in `now-and-next:8` 0 px are left, and even "Try again" is covered (`zoom-asis.png`). In two other questions 16 and 47 px were left. At 341×164 (a window of 1366×657) 23 px are free even before an answer. At 200 % it is tight, but works (85 to 179 px). A phone on its side is fine.
- **Whom it stops:** people with low vision who enlarge the page (WCAG 1.4.10, 2.4.11).
- **Smallest fix:** `@media (max-height: 30rem)`: header, `.player-question` and `.player-foot` get `position: static`. I tried this rule in the browser: all 256 px are free (`zoom-rule.png`). On a laptop the h1 is sticky from `.player-main > h1` too.

## Medium

### M1. After a wrong answer, every new choice throws the page back to the explanation
- **Place:** `src/components/steps/StepFrame.tsx:250-257`. The effect runs again with every change of the answer, because `props.attempt` comes from a new object each time. A trace shows that `scrollIntoView` comes from there.
- **What happens:** with the arrow keys the focused answer leaves the screen (239 px above it). By tap the page moved in 7 of 24 questions at 390×844, up to 371 px, and in 21 of 24 at 320×640.
- **Whom it stops:** everybody, most of all people who use the keyboard or a large zoom. **Fix this one first among the Mediums.**
- **Smallest fix:** make the condition a `createMemo`, as `grade` already is.

### M2. Behind the question that stays at the top, the focus cannot be seen
- **Place:** `src/styles/index.css:120` (`scroll-padding-block: 5rem 7rem` does not count the question).
- **What happens:** after a wrong answer, Shift+Tab puts the focus completely behind the question: 3 to 10 of 25 stops at 320×640 (`read-attention:3, 5, 6, 11`, `now-and-next:8`, `at-most:9`), 1 to 5 at 390×844 (WCAG 2.4.11). None at 1366×768.
- **Smallest fix:** while the question sticks, add its height to `scroll-padding-top`.

### M3. A new page is not announced, and the focus falls to the start of the document
- **Place:** page changes inside the frame (`src/components/Shell.tsx`, `src/App.tsx`): Course to level, level to unit, Settings to Backup, Map, Goals, and Back.
- **What happens:** after Enter on a link the focus is on `body`, no live area says anything, only the title changes.
- **Whom it stops:** screen reader users do not hear that the page changed.
- **Smallest fix:** after a change of the path, focus the h1 (`tabindex="-1"`), as the lessons already do.

### M4. The new unit links in the Summaries move the page, but not the focus
- **Place:** `src/pages/Book.tsx:54-62`.
- **What happens:** Enter on "Matrices" in `/book/vectors` scrolls to 2760 px. The focus stays on the link, and the next Tab jumps back to the top. With the keyboard the links have no use.
- **Smallest fix:** on click, focus the h2 with that id. It already has `tabindex="-1"`.

### M5. The unit links in All lessons are 23 px high
- **Place:** `src/pages/AllLessons.tsx:55`. Section E asks for 44 px (WCAG 2.5.8 asks for 24).
- **Smallest fix:** `inline-flex min-h-11 items-center`.

### M6. In forced colours, parts of some pictures disappear
- **Place:** `src/components/visuals/basics.tsx` (`bg-series-1`), `.slider` and `.matrix-brackets` in `src/styles/index.css`.
- **What happens:** the filled parts of fractions (`equal-parts:1`), the bars of the probability chart (`chance:7`) and all dots of the groups (`steps-to-the-right:4`) are gone. In `power-moves:4` only the crossed-out dots remain, which misleads. The track of sliders and the brackets of matrices vanish. Pictures: `forced-a.png`, `forced-b.png`. No question depends on it alone.
- **Whom it stops:** people who use a contrast theme of Windows.
- **Smallest fix:** in the block at `src/styles/index.css:180`, `forced-color-adjust: none` for these fills, the track and the brackets.

### M7. "Weight and bias": the buttons for w say nothing
- **Place:** `weight-and-bias:2` and `:3`. The sentence below the picture tells only the height at x = 0, which w does not change.
- **What happens:** "w: more" changes the line and the number between the buttons, but no status changes. The question of step 2 is what w does. All other movable pictures announce their change.
- **Smallest fix:** for a line with two controls, let the sentence also tell the slope or the height at x = 1 (`describe` in `src/services/visuals.ts`).

### M8. With wider text spacing, words in the Lab lie under the buttons
- **Place:** `.lab-says { height: 6rem }`, `src/styles/index.css:1308`, and `4.25rem` at 1513.
- **What happens:** with all four values of WCAG 1.4.12 at 390×844, the hint runs 9 to 26 px into "Play" and "Delete word". Without the paragraph spacing it fits. The weakest of the Mediums, because few people need it.
- **Smallest fix:** `min-height` with `height: auto`, as the rule for small screens at 1477 already does.

### M9. "Previous step" is 40 px wide on screens up to 344 px
- **Place:** `src/styles/index.css:1468-1471`; measured at 320, 340 and 344 px. From 345 px on it is 56 px wide.
- **What happens:** 4 px less than section E asks for. A small matter, but in every step.
- **Smallest fix:** `min-width: 2.75rem` for this button instead of 0.

## Low

- **L1.** `TapBuild.tsx`: after a tile is removed from "Your answer", the focus falls to `body`. Tab goes on near the same place.
- **L2.** `MatchPairs.tsx`: a right pair changes only the name of the tile ("Matched, pair 1"). No status says it.
- **L3.** The same wrong answer a third time in a row is not announced: the text does not change (`steps-to-the-right:7`, `third.ts`). The first two times are. The button still becomes "Try again".
- **L4.** `/course/list`: the headings of the units contain the whole description. The title of Today is only "AI Math Quest".
- **L5.** The pictures of small networks show the weights into the hidden layer, their texts do not name them (`small-network:4, 6`, `small-network-back:3, 4, 10`).
- **L6.** Lab on a phone, "Parts": the last name of the row can have the focus while only 17 to 34 px of it are on the screen (Vectors, Attention). `scrollIntoView({ inline: 'nearest' })` on focus is enough.

## What could not be checked

- A real screen reader, a real phone, voice control and a switch. Announcements were read from the page only.
- Firefox and Safari. Everything here is Chromium.
- Contrast themes of Windows: only emulated.
- Contrast on the moving glass world on Today and Course: the graphics chip was switched off.
- Not played: a round about one unit, a round of mistakes and the result of the placement test. They use the same steps as the lessons.
- Read in the code only, not seen: after a wrong number, the light that shows the walk comes before the answer in the page, but below it on a phone (`src/styles/index.css:785`).
