# Design

The rules of the design that are in force. The look, the features and the logo are final: only bugs, accessibility and speed are still changed.
How texts are written is in [content/WRITING.md](content/WRITING.md), and what pictures in lessons can show in [content/PICTURES.md](content/PICTURES.md).

## The idea

Every step of the course is one piece of coloured glass. Together the pieces form the formula of the paper "Attention Is All You Need". A finished step lights its
piece, so the formula shows how far a learner has come.

Each level owns the part of the formula that it teaches: Numbers the root and the fraction bar, Attention the Q, and so on (`src/services/formula.ts`). Each page is a
place from which the camera looks at the pieces, and changing the page is a flight to the next place. The calculation is in `src/world/space.ts`.

## Where things are

| Place | The question it answers | What is there |
|---|---|---|
| **Today** `/` | What do I do now? | The formula and one button: *Start* or *Continue* |
| **Course** `/course` | Where am I? | 8 levels, then units, then lessons. Also a goal, a map of ideas and a list of all lessons |
| **Practice** `/practice` | What should I repeat? | Questions that are due, my mistakes, practice by topic, the placement test |
| **Lab** `/lab` | What happens if I move this? | Eight instruments without questions or points |
| **Library** `/symbols` | What was that again? | Symbols, summaries, papers, bookmarks |

Search and Progress are at the top of every page, and Settings is under Progress. Lessons, tests, reviews and instruments fill the whole screen, without navigation.

- Each page has one main thing, and shows one layer at a time: course, level, unit, lesson.
- Everything can be reached in at most three taps, by search or through the list of all lessons.
- No lesson is ever locked. A goal changes only what is suggested next.
- After a wrong answer: the reason and a hint, then *Try again*. After two wrong answers also *Show answer*. Tries are never counted against the learner.
- Large numbers that look like a debt are not shown: Practice says 5 questions at most.

## The look

- **Tokens.** Colours, fonts, sizes and line widths are tokens in the `@theme` block of `src/styles/index.css`, also inside pictures. Lessons and logic know nothing about looks.
- **Two themes.** Dark is the default, and light and "same as my device" are choices. A contrast theme of the device wins over both.
- **Colour.** Each level has its own colour, from red to violet. It is used only on backgrounds, borders, small pictures and progress. Buttons, answers and feedback have their own
  colours, and feedback always has an icon and words too.
- **Shape.** Everything that can be pressed has cut corners. Browsers without `corner-shape` draw round ones.
- **Type.** Geologica for words, the fonts of KaTeX for mathematics.
- **Motion** ends by itself and never stands between a learner and a question. With reduced motion, or with "No motion" in Settings, nothing moves, and transitions have a duration of zero.

**Wide screens.** From 768 px the navigation is on the left, and pages use more columns. From 1024 px a lesson has its picture on the left, where it does not move, and the
question and its answers on the right. Written formulas grow until they fill their panel, and drawings do not. A question without a picture has one column in the middle.

**Large letters and low screens.** At 150 % and more on a phone, everything is in one column. Below 20 rem of height the bars scroll away with the page.

## Graphics

Four settings: automatic, full, simple, no motion. All of them show all pieces.

| | Full | Simple | No motion |
|---|---|---|---|
| Glass | WebGL, with refraction and glow | WebGL, half the resolution, 30 pictures a second | one painted picture for each page |
| Memory of the graphics process, added by the app | 210 MB | 169 MB | 86 MB |

Measured on 2026-12-25 in Chrome on a Pixel 6 Pro. The browser kept 60 frames a second in all three, at rest and while flying.

The painted picture is always there first, and the live glass fades in above it. Without WebGL, or when it crashes, the painted one stays. Automatic starts with simple, measures real
frames, and goes back for the rest of the day when full is too slow. When nothing moves, nothing is drawn.

`still.ts` and `shaders.ts` do the same calculation: change both together. Try every change of a shader on a phone, because phones refuse code that computers accept.

## Values that are not tokens

| Place | What is fixed there | Why |
|---|---|---|
| `src/services/theme.ts`, `index.html`, `vite.config.ts` | Colours of the status bar, the first load and the installed app | They are needed before the CSS, or outside of it. Change them together with `--color-ground` |
| `src/styles/index.css`, component classes | Heights, paddings and corners in `rem`, borders of 1.5 to 3 px | Written once for each component |
| `src/components/visuals/`, `src/components/lab/` | Margins, radii, dashes and distances inside a drawing, estimated widths of digits | Coordinates of a drawing. Check the widths of digits when `--font-tick` changes |
| `src/components/Icon.tsx`, `TopicPicture.tsx` | Line widths and radii | Small drawings of their own |
| `src/world/` | Colours of light, shadow and metal | A shader cannot read CSS. The ground and the colours of the levels do come from the tokens |
| `public/`, `docs/logo/` | Colours of the logo | An icon cannot read CSS |

## Logo

The mark is a tree whose crown is a network. It is never redrawn, recoloured or cropped. The icons of the app are in `public/`. `docs/logo/` has the mark without a ground:
`mark-dark.svg` for light grounds, `mark-light.svg` for dark ones, and one in black and one in white for print.

## Known weak points

- Labels of arrows can cover a number on an axis, and a curve can run through the numbers of the upright axis, such as in `squash`.
- The ball on a graph can hide a number of the axis, such as "0" at the start of `how-it-grows`.
- In a network, the number of a weight near a neuron can hide a part of its line.
- Three or four tables below each other push the text below the fold of a small phone, such as in `whole-formula`.
- A step of a guided reading offers up to 14 buttons for symbols, such as in `review-papers`.
- Buttons for symbols can offer a meaning that is taught later.
