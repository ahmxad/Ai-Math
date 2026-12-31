# Notes for the redesign

The redesign has started, and [design/APP-VISION.md](design/APP-VISION.md) leads it: where this file differs, the vision wins.
The chosen look is [Light](design/LIGHT.md).
This file collects what the redesign needs to know about the code. Until stage 5C of [PLAN.md](../PLAN.md) the app keeps its look, so
fix nothing from it before then.

Every screen and every state it can have: [SCREENS.md](SCREENS.md).

## What makes the redesign cheap

- Lessons are data in `src/content`. They say what a picture shows, never how it looks.
- Logic is in `src/services` and `src/state`, without any markup.
- Colours, fonts, sizes, spacing and line widths are tokens in the `@theme` block of `src/styles/index.css`. Tailwind
  classes such as `text-xl`, `p-4` and `bg-surface` read the same tokens. Pictures use `var(--color-…)` and `var(--stroke-…)`.
- Tests find elements by role, label or `data-testid`, never by a CSS class. A redesign may change every class.

## Places that do not use the tokens yet

| Place | What is fixed there | Why, or what to do |
|---|---|---|
| `src/services/theme.ts`, `index.html`, `vite.config.ts` | Colours of the phone's status bar, the splash screen and the installed app | A manifest cannot read CSS. Change them together with `--color-ground` |
| `src/styles/index.css`, `.button` to `.sheet` | Heights, paddings and corners in `rem`, borders of 1.5 and 2 px, the shade behind a dialog, weights 650 and 680 | Written once per component. Replace them with the components |
| `src/styles/index.css`, `body` and headings | Text size 1.125 rem, line heights 1.6 and 1.25 | Same |
| `Plane.tsx`, `basics.tsx`, `graphs.tsx`, `NeuralNetwork.tsx` | Measures inside an SVG that is 300 wide: margins, dots with radius 4 to 9, arrow heads, dash patterns, distances of labels | They are coordinates of a drawing. Radii and dashes can become tokens |
| `Plane.tsx`, `basics.tsx` | Estimated widths of digits, 7 and 9 units each, decide which axis numbers fit | Belongs to `--text-tick` and `--font-tick`: check it when the font changes |
| `Plane.tsx`, `fitScreen` | A picture is at most 34 % of the screen high, and at least 11 rem. On a wide screen it is as high as the bars and its controls allow (`--fit` in `index.css`) | A choice of layout |
| `src/components/lab/*.tsx`, `.lab-*` in `index.css` | Radii, line widths and distances inside a drawing, the widths 23, 48, 56 and 64 rem where the layout changes, the text colour `#1c1503` on a yellow word | Coordinates of a drawing. The yellow is the same in both themes, so its text colour is too |
| `MiniTransformer.tsx` | Widths of 36 to 48 px and a height of 32 px for each entry of a table, chosen by what fits on 320 px | Check them with new fonts |
| `grow.ts`, `.formula-lines`, `.picture-low` and `--closer` in `index.css` | On a laptop, a written picture fills about 60 % of its panel and grows at most 2.2 times; the names in a drawing are 1.25 rem and come 1.25 rem closer to their arrows; a number line has a low card | Chosen from pictures at 1366 × 768 and 1024 × 768 |
| `Icon.tsx` | Line widths and radii | Own small drawings |
| `TopicPicture.tsx`, `.level-*`, `.topic-*`, `.symbol-tabs` in `index.css` | Drawings of 48 by 48 with lines of 2, tiles of 4.5 rem, borders of 1.5 and 3 px, how much of a colour is mixed in | Own small drawings, and shares that were chosen by the measured contrast |
| `src/world/shaders.ts`, `creature.ts`, `still.ts` | Colours of light, shadow and metal | A shader cannot read CSS. The ground and the colour of each level do come from the tokens |
| `public/icon*`, `public/favicon*`, `public/apple-touch-icon.png`, `docs/logo/` | Colours of the logo | The logo is final, and an icon cannot read CSS |
| `index.html` | Colours and font of the first load | It is on the screen before the CSS has arrived |

`tests/app/pictures.test.tsx` checks positions inside a picture, such as where an arrow starts. Those tests change when the
measures of the drawings do.

## Problems of the interface, seen and not fixed

- Labels of arrows can cover a number on an axis.
- The graph paper of `distance` in `corner-to-corner` has two steps in one box.
- The general feedback of some number questions names no reason for the mistake.
- Buttons for symbols can offer a meaning that is taught later.
- The numbers of the upright axis stand on the curve where a graph crosses the axis, such as in `squash`.
- In a network, the number of a weight near a neuron can hide a part of its line.
- Long words in a function machine, such as in `small-network-back`, need up to three lines.
- Three or four tables of the mini transformer below each other push the text under the fold of a small phone, such as in `whole-formula`.
- The fraction with powers of e that explains a share is small.
- The ball on a graph can hide a number of the axis: "0" at the start of `how-it-grows`, "4" and "6" in `hats-and-stars`.
- Fractions in a question that runs over two lines nearly touch each other, such as in `extra-surprise` step 6.
- A step of a guided reading offers up to 14 buttons for symbols, such as in `review-papers`. The answers can then stand below the fold.
- A beginner read the level name “Papers” as newspapers. “Research papers” would be clearer.
- Lists below each other whose numbers have different widths do not line up in columns, such as in `memory-of-squares` step 9.
