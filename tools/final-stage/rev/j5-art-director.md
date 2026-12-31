# J5: the art director

An AI judged this from pictures, not from the running app: every page of `m/art/` on a phone (390) and a laptop (1366), and all 40 steps of `m/artsteps/` at both
widths, the phone in one theme and the laptop in the other. Sizes are pixels of the page; positions are pixels of the picture, whose label takes the first 18.

**Would a well-known company publish this?** Yes, after one more round. The world is its own: with the name removed, the glass formula, the cut corners, the shards and the
Lab still say which app it is, and light and dark were both designed. The phone is close to finished. The laptop lesson is the weak place: the layout
is right, but what stands in the large panel was not made for it, and small faults show there on nearly every step.

**0 High, 17 Medium, 21 Low.**

## Pages

| Page | Phone | Laptop | Verdict |
|---|---|---|---|
| today | Excellent | Excellent | One sentence, one button. L1, L2 |
| course | Good (see "Not judged") | Good | Colours of the levels carry the page. L3, L4 |
| course-vectors (level) | Good (see "Not judged") | Good | L5, L6 |
| course-vectors-matching (unit) | Good (see "Not judged") | Good | Calm, readable list. L7 |
| course-goals | Good | Half empty | M15, L8 |
| course-list | Good | Good | M16 |
| course-map-chain-rule | Good | Very good | The best use of the wide screen outside the Lab. L9 |
| formula | Excellent | Very good | L3, L10 |
| lab | Excellent | Excellent | The page to show friends |
| lab-attention | Excellent | Excellent | Clear in five seconds |
| lab-distributions | Excellent | Excellent | |
| lab-gradient-descent | Very good | Excellent | L11 |
| lab-matrices | Excellent | Excellent | |
| lab-softmax | Excellent | Excellent | L12 |
| lab-transformer | Very good | Good | M10 |
| lab-vectors | Excellent | Excellent | |
| practice | Good | Good | M16, L13 |
| practice-mistakes (empty) | Fair | Weak | M11 |
| review (nothing due) | Fair | Fair | M11 |
| placement | Good | Good | A calm column |
| symbols | Very good | Very good | L14, L15 |
| book (summaries) | Good | Good | L14 |
| book-vectors | Fair | Fair | M17, L16 |
| papers | Good | Good | L14 |
| bookmarks (empty) | Fair | Fair | M11 (same family of page), L14 |
| progress | Good | Good | M12, L17 |
| settings | Good | Good | Clear groups, one red word |
| settings-backup | Good | Good | |
| settings-downloads | Good | Good | M13 |
| install | Good | Good | Plain, and right for its purpose |
| search | Good | Good | M14 |
| nowhere | Fair | Fair | M11 |
| **40 lesson steps** | Very good | Good | M1 to M9, L18 to L21 |

## Medium

**M1. A ghost box stands behind the question.** All 12 steps without a picture in this set, laptop, both themes. Clearest in `curves-8-1366-dark-1.png`, `long-chains-5-1366-dark-1.png`,
`order-matters-3-1366-dark-1.png`, `brackets-first-3-1366-light-1.png`: x 343 to 1023, from y 122 to the first answer. The strip behind the question has another tone than the page
(dark: 46 31 39 beside 42 28 36), so a rectangle with hard edges shows. It looks like a rendering mistake, on one of the most frequent screens.
*Change:* the light behind `.player-main > h1` is moved by -4rem, but the calm column starts lower (`padding-top: clamp(0rem, 24svh - 9rem, 6rem)`). Subtract the same length, or give the question its ground only while it is stuck.

**M2. A very small picture in a very large panel.** Laptop. The panel is always 684 by 580. In it stand a formula of about 130 by 50 (`fair-start-6-1366-dark-1.png`), a list of two numbers
of 55 by 95 (`changes-nothing-6-9-1366-light-1.png`, right half), a table of 95 by 140 (`table-of-numbers-5-1366-dark-1.png`), or one number line of about 80 high (`at-most-2`, `balance-point-10`, `cut-off-2`, `review-numbers-4`,
`power-zero-and-below-10`). In light it looks like an image that did not load. Part F asks for a large picture; here only its frame is large.
*Change:* let formulas and tables grow until they fill about 60 % of the width, at most about 2.2 times (`.picture-text` has a fixed zoom of 1.25). For a number line, let the panel be as high as its content, about 14rem, and start it at the height of the title.

**M3. A formula stays cut into phone lines on a laptop, and its lines fall apart on a phone.** `review-papers-7-1366-light-1.png`: the loss of the diffusion paper in three short lines, about 200 wide in a panel of 684, although together
they need about 550. `read-a-loss-3-10-1366-dark-1.png`: two lines, the same. On the phone (`review-papers-7-390-light-1.png`, `read-a-loss-3-10-390-light-1.png`) the lines are 75 to 100 apart, so one formula reads as three. This is the level where formulas should look like jewellery.
*Change:* from 64rem, set the lines as one formula when it fits. On a phone, use the `margin-block: 0.5em` that the laptop already has, and indent the lines after the first, as papers do.

**M4. The plus of one control stands beside the minus of the next.** Laptop: `changes-nothing-6-9-1366-light-1.png` (left half), `mini-transformer-6-1366-dark-1.png`, `same-way-or-not-1-3-1366-dark-1.png` (left half), `two-directions-5-7-1366-light-1.png` (left half),
at the lower edge of the picture. Plus and minus of the same number are about 226 apart, but "+" of Row and "−" of Column only 16. The eye pairs the wrong ones.
*Change:* each stepper at most about 11rem wide and centred under its name, at least 3rem between the two. The phone is right.

**M5. Numbers of a table run into each other.** `mini-transformer-6-1366-light-1.png`, table Y, and the same on the phone: "−0.66−0.94−0.04" has gaps of about 5 and reads as a subtraction. The table below it has smaller numbers and wider gaps, and one entry
"3.3" among entries with two places. On the laptop there is room for three times the gap.
*Change:* a gap of at least 0.75em between the columns, the same size of numbers in both tables, and "3.30".

**M6. Formulas break inside a product.** Phone. `mini-transformer-6-390-light-1.png`, below the tables: the first line ends with "(−0.84) ·" and the next begins with "0 + 1.56 · 2". `read-adam-3-390-dark-1.png`, left tiles: "m ← β₁ ·" / "m + …" and "θ ← θ −" / "…".
*Change:* allow a break only before "+", "=", "≈" or after "←". In the tiles, set the formula a little smaller so that it stays on one line.

**M7. On a laptop the picture grows, but the names in it do not.** `same-way-or-not-1-3-1366-dark-1.png` (right half): the letters a, b, c, which are the answers, are 16 high, and the numbers of the axes 24. So the scale is louder than the subject, and
"a" floats outside the grid, 50 from its arrow. The same with "∇f" in `steepest-way-4-1366-light-1.png`, and with "after", "before", "new mean" and "10⁻⁴" over number lines whose digits are nearly twice as large.
*Change:* the rule that enlarges `.picture-drawing .text-base` from 100rem should start at 80rem, and the distance from label to tip stays about 1rem.

**M8. The mean is drawn as if it were a fourth number of the list.** `balance-point-10-390-light-1.png`, `balance-point-10-1366-light-1.png`: the list is [−2, −1, 3], but the line has four equal red dots, one of them at 0. Only a small word says that this one is the mean.
*Change:* another mark for the mean, such as a triangle below the line, on which the list balances.

**M9. In dark, every answer that is not chosen has a filled grey dot.** `steepest-way-4-390-dark-1.png`, `order-matters-3-1366-dark-1.png`, `slopes-add-6-1366-dark-1.png`, `right-answer-as-list-3-1366-dark-1.png`, also `course-goals-390-dark-1.png`. The circle is a neutral grey (about #3b3b3b), the only
colour here that is not of the family, and it looks chosen or switched off. In light the circle is empty.
*Change:* draw the circle ourselves in both themes: ground of the card, border of the token `edge`, and the dot only when chosen.

**M10. The button to the lesson is sliced by the edge of the screen.** `lab-transformer-1366-dark-1.png`, `-light-`: panel on the right, y 775 to 786. One sees the upper half of "Open lesson: A". The other instruments show it whole.
*Change:* keep the button at the bottom of the panel while the text above it scrolls, or set the seven names of the parts in fewer rows.

**M11. The empty pages look unfinished, and each has its own shape.** `practice-mistakes-1366-dark-1.png`: a button of 1198 by 52 across the whole page, the only one in the app. It says "Go to Practice", where one has just come from: Practice → My mistakes → Go to Practice is a circle.
The same kind of page (title, sentence, button) has a button of 152 in `nowhere-1366-dark-1.png`, of 536 in a middle column in `review-1366-light-1.png`, and none in `bookmarks-1366-light-1.png`. Three quarters of each are blank.
*Change:* one form for all: the calm column of the placement test, with the creature above the title, since it lives in the app and already greets on Today. My mistakes gets "Continue course".

**M12. Two different badges have the same picture.** `progress-390-light-1.png`, `progress-1366-dark-1.png`: "First lesson" and "Ten lessons" both show the icon of the tab Course. It looks like a placeholder, on the page that should make one proud.
*Change:* one shard for the first lesson, a small pile of shards for ten, more for the next ones.

**M13. The sizes do not add up.** `settings-downloads-390-dark-1.png`, `settings-downloads-1366-light-1.png`: the button says 1.0 MB, and the line below it "The app uses 1.3 MB … With the download, it uses 4.3 MB." In an app about mathematics, 1.3 + 1.0 = 4.3 is the sentence people photograph.
(The button counts the compressed files, the line the unpacked ones.)
*Change:* say it: "The download is 1.0 MB. Unpacked, it needs 3.0 MB more on this device."

**M14. The hint in the search field is too pale.** `search-390-light-1.png`: "Word or symbol" is about #868d8f on white, contrast 3.4 to 1. The project asks for 4.5. The field in `symbols-390-light-1.png` has 7.1.
*Change:* `placeholder:text-muted` in `src/pages/Search.tsx`, as in `Symbols.tsx`.

**M15. Half of the page is empty when one chooses a goal.** `course-goals-1366-light-1.png`: two lines on the left, then about 600 of nothing, and all seven choices on the right. The first choice starts at y 100, beside no line of the left column.
*Change:* title and sentence above, and the choices below in two columns, as the page Papers does with the same six papers; "Finish the whole course" last.

**M16. Two signs for "open this row", and one of them means something else.** `course-list-1366-light-1.png`, `course-list-390-dark-1.png`: "25 of 25 ↓". `practice-1366-light-1.png` and `progress` use "+" for the same. The arrow down means "further down" in a lesson, and beside "25 of 25", in an app that offers levels for
offline use, it looks like a download.
*Change:* "+" and "−" in All lessons too.

**M17. The summaries of a level are one long wall.** `book-vectors-390-light-1.png` is 7,743 high: 21 texts of the same look, with no unit, no colour of the level and nothing to jump with. It is a page for looking things up. Symbols, for the same content, has units in the colour of the level.
*Change:* the names of the four units as headings in the colour of the level, as in Symbols, and the same four names as links at the top.

## Low

- **L1** `today-*`, `formula-*`, `course-*`: the gap between "soft" and "max" is about 22, between the other letters 5 to 7, so the word reads as "soft max". The formula is decided; if anything is ever touched, close this gap by half.
- **L2** `today-1366-light-1.png`: the shadow of the creature is cut in a straight line by the navigation (x 104). Make it narrower.
- **L3** `course-1366-*`, `formula-1366-*`: the small k already lies in the fade at the lower edge and is paler than d. Raise the formula by about 12.
- **L4** `course-1366-light-1.png`: the texts of the cards of one row start at different heights (Level 0 at 499, Level 1 and 2 at 487), because they are centred. Align them at the top.
- **L5** `course-vectors-1366-*`: the tail of Q lies in the fade, so the picture reads "O K T". Show the neighbour much weaker, or move it out.
- **L6** `course-vectors-1366-*`: three cards in a row and the fourth alone below. Three levels have four units; set those 2 by 2.
- **L7** `course-vectors-matching-*`: the unit and its first lesson have the same name, so "The dot product" stands three times in a column.
- **L8** `course-goals-390-dark-1.png`: "70 / lessons left" and "79 / lessons left" break after the number. Set the number of lessons on its own line.
- **L9** `course-map-chain-rule-1366-*`: the vertical line runs past the first and the last branch, on both sides. End it at them.
- **L10** `formula-1366-*`: a line of 1050, then "enlarge it." alone. At most about 42rem.
- **L11** `lab-gradient-descent-390-*`: the plate "error curve" covers the curve on both sides, and the ring of the ball touches the edge of the screen. Put the plate lower.
- **L12** `lab-softmax-1366-light-1.png` (x 793), also on the phone: the last band is 2 wider than its share above. Give both the same edges.
- **L13** `practice-*`: with nothing due, "Continue course" is the thing to do, but it stands second, below an empty "My mistakes". Put it first.
- **L14** `symbols`, `book`, `papers`, `bookmarks` on the laptop: the bookmark is an icon without a word, though there is room for "Bookmarks". The tabs also move by 3 to 7 from page to page, because the current one is bold. Reserve the bold width.
- **L15** `symbols-1366-light-1.png`, Powers and roots: a hole beside "power", because the wide tile comes second. Put the wide one last.
- **L16** `book-vectors-390-*`: the box "IA = A" has round corners, the only ones among cut ones. In Cosine similarity, "−1 and 1: 1 is the same direction" reads as the ratio 1 : 1.
- **L17** `progress-*`: "400 points" is explained nowhere on the page. The badges do not start at the left edge of their heading.
- **L18** Lines that break badly: `what-is-assumed-5`, both widths, starts a line with "1. What is", like the number of a list (the 1 belongs to "the variance"). `read-a-loss-3-10-1366-dark-1.png`, first tile on the right, has "t" alone on the second line. Join them with a fixed space.
- **L19** Tables: in `small-letters-4` the headings "rooms floor" stand so close that they read as one. In `loss-at-every-place-7-9` one step has the digits of the text font and a title in the formula font, the other the reverse.
- **L20** Laptop: the shards of the progress are 20 wide with gaps of about 100 and no longer read as one line; on the phone they do. At most about 40rem. The keypad (448) does not line up with the field above it (548 or 640).
- **L21** Pictures on a phone: number lines without a word above them keep the empty row for it (`at-most-2`, `cut-off-2`, `review-numbers-4`). In `same-way-or-not-1-3-390-light-1.png` the plate of "a" sticks out of the card at the top. In `review-functions-4` the line crosses out the 3 and the 1 of the axes (known, in `docs/REDESIGN-NOTES.md`).

## Not judged, and what the tool may have caused

- **No picture after an answer.** `m/artsteps/` holds exactly 40 steps, none of them after an answer. The feedback, a wrong answer and the end of a lesson are not judged here.
- **An empty band of about 130 between the glass and the title** in `course-390-*`, `course-vectors-390-*` and `course-vectors-matching-390-dark-1.png`. In `course-vectors-matching-390-light-1.png` the same page is right: the glass fills its frame. In the others it was painted for
  the smallest height of the frame. All of them are pages longer than the screen, so the tool probably caused it when it enlarged the window. One picture of `/course` at 390 by 844 **without** the whole page decides it. If the band is there too, it is Medium.
- "0 of 178 lessons work offline" after 40 lessons: the tool blocks the service worker.
- Only 390 and 1366 were seen; no motion, no focus, no opened sheet, no search result, no full "My mistakes".

## What is good and must stay

- Today: the formula, the creature, two words, one button. Nobody else has this page.
- The Lab, all of it: the handles, the names of the parts, the sentence that changes, "Try this". It is the best work in the app and keeps its quality on a phone.
- The colour of each level, carried from the card through the light behind a lesson to the shards of the progress.
- The cut corners as one family from buttons to keypad to badges, and the shards of the lesson's own glass as progress.
- Dark is a place of its own, with the warm yellow button; light is not an inverted copy.
- The split lesson page on a laptop, with one calm column when there is no picture, and one main button always at the same place.
- The arrow beside the button when more text lies below.
- The map of ideas on a laptop, and the wall of symbols with units.
- The tone of the texts: short, plain, honest about AI, no pressure anywhere.
