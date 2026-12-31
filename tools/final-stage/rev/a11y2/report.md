# Second accessibility review of the final stage (AI reviewer, 31 December 2026)

**Result: 0 Critical, 2 High, 6 Medium, 4 Low.** Of 15 repairs, 11 work, 2 work only in part (M2, M3), and 2 work but broke something else (H3, M6).

Checked: the built app of commit 014ace0 on port 4195, in Chromium 161 without a window, on the laptop. Line numbers are those of 014ace0.
While I worked, 333e660 was committed. It changes only texts in 18 lessons, and the speech checks give the same findings with it.
Scripts and pictures are in this folder. "Heard" means the text of a `role="status"` area or the name that the browser gives to a control. No real screen reader was used.

## The repairs

| Repair | Result | How checked |
|---|---|---|
| H1 fractions, products and exponents | **Works.** 195 of 5604 readings changed, all were read, none is false and none has needless brackets. But roots, absolute values, `max` and sine have the same fault: **N1** | `compare.ts`, `mutate.ts`, `reverse.ts` |
| H2 (−3)² and −3² | **Works.** No question has two different formulas with the same reading | `dupes.ts` |
| H3 bars at 400 % | **Works in lessons** at 320×256 and 341×164. **Broke the pages with the tab bar: N5.** Between 321 and about 400 px the question still leaves little: **N6** | `stay.ts`, `lowpages.ts`, `heights.ts` |
| M1 a new choice moves the page | **Works.** The scroll comes only with a new grade. The page moves only to keep the focused answer in sight | `stay.ts` |
| M2 focus behind the question | **Works**: 8 sizes from 320×256 to 1366×657, 111 steps, 2901 stops, 0 covered. Also after a phone was turned, with 24 px letters, in a round about one unit and in the placement test. Not with a notch: **N8** | `stay.ts`, `inset.ts`, `round.ts` |
| Scroll padding is taken back | **Works** after a right answer, "Show answer", next step, "Previous step", the close button, Back, and the end of a round: 0 left | `stay.ts`, `panel.ts`, `round.ts` |
| M3 focus on a new page | **Works in the frame**: about 40 changes (Search keeps its field; map, Settings, Back, end of a lesson, 404, closed sheets are right; the very first page stays alone). **Not for the instruments of the Lab and the formula page: N4** | `focus.ts`, `focus2.ts`, `focus3.ts`, `sheet.ts` |
| M4 unit links in the Summaries | **Works.** The next Tab goes on inside the unit | `focus.ts` |
| M5 links in All lessons, L4 headings | **Works.** 0 targets below 44 px at 320, 390 and 1366 px | `sizes.ts` |
| M6 forced colours | **Works in a dark contrast theme. Broke matrices in a light one: N2** | `forced.ts`, `scheme3.ts` |
| M7 a line with two controls | **Works.** Each move changes the sentence, the numbers are true, and the buttons do not move at 8 widths | `silent.ts`, `two-heights.ts`, `move.ts` |
| M8 text spacing in the Lab | **Works** for 5 instruments at 3 sizes. The picture does not move while something is dragged | `sizes.ts`, `says.ts`, `drag.ts` |
| M9 "Previous step" | **Works**: 44 px at 280 to 344 px, nothing is wider than the screen | `sizes.ts` |
| L1 "build the answer", L2 "match pairs" | **Work** in 3 questions each, also after a wrong answer | `pieces.ts` |
| L5 descriptions of networks | **Works** for the five that were changed. Two others still leave out weights: L-b | `nets.ts` |

## High

### N1. Roots, absolute values, `max` and sine still have no spoken end. One question cannot be solved by hearing
- **Place:** `src/services/speech.ts:207` (`needsEnd` is false before `=` and at the end), `:212` (absolute value), `:162` (`max`, `sin`, `p`). 45 formulas: 19 roots, 15 `max`, 8 absolute values, 1 sine, 2 with p(1 − p).
- **What happens:**
  - `distance-from-zero:8`, "Which row is false?": the false row |−4 + 1| = 5 is heard as "the absolute value of negative 4 plus 1 equals 5", which sounds **true** (4 + 1). The true row |3 − 5| = 2 is heard as "the absolute value of 3 minus 5 equals 2", which sounds **false**.
  - `distance-from-zero:4`: "the absolute value of a minus b equals the absolute value of b minus a". `distance-from-zero:6` asks for "the absolute value of negative 8 plus 3": heard 11, right 5.
  - `which-length:10`: the right row "the square root of 4 plus 16 plus 16 equals 6" sounds false, next to the row with the mistake. `length:1`, `corner-to-corner:7`, `root:7`: "the square root of 9 plus 16 equals … 5".
  - `why-the-root:7, 9`: p(1 − p) is read "p **of** 1 minus p", as if p were a function. `waves:4`: "the sine of x plus 6.28 is about the sine of x".
- **Whom it stops:** everybody who hears the formula. It is the same fault as H1 and H2.
- **Smallest fix, tried on a copy (`speechfix.ts`, `speech-new.ts`):** four lines. `needsEnd = isOpenSum(inner) || …`; `closed(…)` around the inside of `\lvert`; the bracket branch of line 158 also for `\max`, `\min`, `\sin`, `\cos` and `p`; no "of" when `p` stands before a sum without a comma. Exactly the 45 readings change, and all are right. One description repeats the old words: `five-questions:11`.

### N2. In a light contrast theme the numbers of matrices are invisible (new, by the repair)
- **Place:** `src/styles/index.css:203` (`forced-color-adjust: none` for `.matrix-brackets`). Everything inside inherits it, also the numbers.
- **What happens:** the app starts with the appearance "Dark", so the numbers keep their night colour: #f4eee3 on white, **1.15:1**. Only the marked row can be read (`sch.png`, upper row). Before the repair, the browser made these numbers black. 429 steps show a matrix, and 137 of them are questions. For the same reason the focus frame of the slider has 1.32:1, the numbers on axes 2.09:1, and the lines and fills 2.16 to 2.69:1.
- **Whom it stops:** people who use a light contrast theme and never changed the appearance. Way around: Settings, "System", but nobody tells them.
- **Smallest fix:** in `src/services/theme.ts:15` (and the small script in `index.html:110`), treat an active contrast theme like "System": `if (theme === 'system' || matchMedia('(forced-colors: active)').matches) delete root.dataset.theme`. With "System" everything is readable (`sch.png`, lower row).

## Medium

### N3. In every contrast theme, the letter below a hat and the bars of small fractions disappear
- **Place:** `.katex` in `src/styles/index.css`; the browser puts a plate in the background colour behind each piece of text, and in KaTeX these pieces lie over each other.
- **What happens:** ŷ shows only its hat. `prediction:3` introduces the sign with "written ˆ". 67 steps in 13 lessons have such letters. In a line of text, ¼ and 9/3 have no bar, also in `closer-and-closer:8`, a question (`fc-dark.png`, `plate.png`).
- **Smallest fix, tried:** `.katex { forced-color-adjust: preserve-parent-color; }` in the block for forced colours. Letters and bars are back in both themes.

### N4. An instrument of the Lab and the formula page still open in silence
- **Place:** `src/pages/Lab.tsx:331` (`if (from) heading.focus()`: only after a change from one instrument to another) and `src/pages/Formula.tsx`. Both pages are outside of `Shell`.
- **What happens:** after Enter on a link in `/lab` or on "formula" in Today the focus is on `body`, and no status says anything. The same as M3.
- **Smallest fix:** focus the h1 there too, with the same exception for the first load as in `Shell.tsx`.

### N5. At 400 % the tab bar covers the focus on all other pages (new, by the repair)
- **Place:** `src/styles/index.css:816-819`. The padding of 0.5rem holds for every page, but `.shell-nav` still stays at the bottom, 64 px high.
- **What happens:** at 320×256, 22 of 307 stops on 10 pages show less than 40 % of the control. "Reset progress", "Multiplication" and "Matrices" are covered completely (WCAG 2.4.11). With the old padding, the 7 pages compared had 3, all from L-a.
- **Smallest fix, tried:** below 48rem of width, `.shell-nav` gets `position: static !important` in the same block. The 7 pages are then back at the same 3.

### N6. The question that stays has no limit, so a zoomed page can lose the answers and the explanation
- **Place:** `src/components/steps/StepFrame.tsx:150`; the rule for low screens ends at 20rem.
- **What happens after a wrong answer** (899 questions, `heights.ts`):
  - Phone of 412×780 at 200 % (206×390): **204 questions leave nothing**. In `now-and-next:8` neither an answer nor the explanation can be seen at any place of the page, and "Try again" is covered except at the very end (`phone200-a.png`). Section E promises 320 px, but WCAG 1.4.4 asks for 200 %. Way around: turn the phone or zoom out.
  - Laptop window of 1366×657 at 200 % (683×328): 198 questions leave less than 100 px, 26 less than 65 px, the worst 31 px.
- **Smallest fix (not tried):** let the question stay only while it is lower than about a third of the space between the bars. The effect at line 104 already measures it.

### N7. On a low screen the page stops at the end of the explanation, not at its start
- **Place:** `src/components/steps/StepFrame.tsx:260`. If the panel is higher than the space and lies above it, `block: 'nearest'` aligns its **end**.
- **What happens:** with the keyboard at 683×328, "Not correct" is hidden behind the question in **17 of 21** questions; often only the hint is seen. At 320×256 in 4 of 21, by keys and by finger, because "Check answer" now stands at the end of the page. On a phone on its side 2 of 21. None at 320×568, 320×640, 390×844 and 1366×657.
- **Smallest fix, tried (`kbdfix.ts`):** afterwards, scroll the first line of the panel into view with `nearest` too. Then 0 of 21 at both sizes.

### N8. On an iPhone with a notch the focus can still stop behind the question
- **Place:** `src/components/steps/StepFrame.tsx:110`. The question stands at 4rem **plus** `env(safe-area-inset-top)`, but the padding does not count the safe area.
- **What happens:** with an emulated safe area of 59 px (the installed app), 4 of 128 stops are covered completely and 5 more by over 40 %. The weakest of the Mediums: it needs the installed app and a keyboard or switch.
- **Smallest fix, tried:** add `env(safe-area-inset-top)` to the `calc`. Then 0 of 128 (`notch1.ts`).

## Low

- **L-a.** `/symbols` at 390 px: "How models learn" gets the focus while 5 px of it are on the screen; two more categories are cut. The same as the earlier L6 in the Lab, with the same cure (`onFocus`, `scrollIntoView`).
- **L-b.** `small-network-back:7` and `:8`: the descriptions leave out three of the six weights in the picture. The question does not need them.
- **L-c.** `divide-becomes-minus:7`: "log base 2 of 8 over 2" does not say that the fraction is inside of the logarithm. The text below explains it.
- **L-d.** Back to a long list puts the focus on the h1 far above the place that is shown (−600 px on `/course`), so the next Tab jumps to the top. Not worse than before the repair.

## What else was checked and is fine

- Sheets and the reset dialog: Escape gives the focus back to the button (4 cases).
- Names of answers in the accessibility tree (2 questions): each formula is said once.
- Answered questions, chosen pieces, tabs and Settings in both contrast themes (`fs-light.png`, `fs-dark.png`): each state can be seen.
- No console errors in the scripts that recorded them.

## What could not be checked

- A real screen reader, a real phone, voice control, a switch. Nothing was tested on a phone.
- Firefox and Safari. Contrast themes, the notch and zoom are only emulated; N2 and N3 should be seen once in Edge on Windows.
- The glass world on Today and Course with a graphics chip.
- A round of mistakes and a round of reviews with wrong answers (the round about one unit and the placement test were played).
- N6: a real phone at 200 % can have a slightly different size.
