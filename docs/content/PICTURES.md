# Pictures

How the app draws each `VisualSpec`, for whoever writes lessons. A test plays every step of every
lesson and fails when a lesson uses something the app cannot show. Colours, fonts and line widths are not part of a lesson: they come from
the tokens in `src/styles/index.css`, see [DESIGN.md](../DESIGN.md).

- `interactive: true` lets the learner move the picture by dragging the amber part, with a slider, or
  with buttons, and shows a sentence that says what the picture shows now. **That sentence often is
  the answer**, so use `interactive: false` when the picture must not give it away.
- `altText` describes the picture as it is at the start.
- Labels may contain `$...$`. Keep them to a word or two.

## Kinds the app can draw

| `kind` | What moves | Sentence | Notes |
|---|---|---|---|
| `number-line` | `value`: the first mark | Now at 3 | One step is one `tick`. Other marks stay. A mark with `isMean` is a triangle below the line. `numbers: 'fractions'` writes ticks between whole numbers as fractions. |
| `fraction` | `numerator`: the filled parts of the first bar | 3 of 4 equal parts | Equally long bars below each other, each with an optional label. |
| `arithmetic-groups` | `group-1`, `group-2`, …: the size of each group | 2 + 3 = 5 | See below. |
| `equation-balance` | the `variable`, 0 to 10 | Left 3, right 5. The right side is heavier. | Drawn level when not interactive. |
| `coordinate-plane` | `x`, `y`: the first point | 3 right, 2 up | Whole steps. `joined` draws lines between the points. |
| `vector-plane` | `x`, `y`: the first arrow | 3 right, 2 up | Arrows start at zero, or at `from`. Up to four colours. The movable one shows its two numbers as a dotted path. An arrow that a shorter one covers is drawn wide. With `score: true` the sentence adds the dot product of the first two arrows. |
| `function-graph` | the `variable`: a point on the first function | At x = 2 the height is 4 | Up to four functions, better three. `area` fills the space between the first one and the axis. `points` draws examples from the data as dots. |
| `derivative-tangent` | the `variable`: where the line touches | At x = 1 the slope is 2 | Shows one unit to the right and the slope as a dotted triangle. A slider lab with the parameter `zoom` moves closer to the point instead. |
| `gradient-descent` | `steps`: from 0 to `steps` | After 2 moves: x = 1, height 1 | The height range comes from the curve. |
| `function-machine` | the `variable`: what goes in, from -5 to 5 | Input 3, then 4, output 8 | One row for each machine: in on the left, out on the right. The output of a row goes into the next. |
| `matrix-grid` | `row`, `column`: what is chosen, counted from 1 | Row 2, column 1: 3 | See below. |
| `probability-chart` | `outcome`: which bar is chosen, counted from 1 | rain: 0.3 | One bar for each outcome. A full bar is a chance of 1. `probability: null` shows a question mark and no bar. |

`matrix-grid` draws one or more tables of numbers between square brackets. A vector is a table with one row or one
column. A chosen row or column is tinted, and the entry where both meet has a ring. With `product: true` there are
exactly two tables: the app multiplies them, draws the result behind them, and the sentence shows the calculation of
the chosen entry. `rowNames` and `columnNames` write a short name at each row and column, such as words or days: use them whenever a row or
column stands for something, and never put such names into `label`. Lists below each other show the `columnNames` of the first one. For a question, give `matrices` without `product`: then no result is drawn. Up to eight
columns fit next to each other at 320 px.

`arithmetic-groups` draws dots in rows of five. `add` shows the groups with a plus between them.
`subtract` crosses out dots of the first group: `[7, 2]` is seven dots with two crossed out.
`multiply` and `divide` show equal groups: `[3, 3]` is two groups of three.

`equation` shows an equation to read. It cannot be moved. `lines` breaks one equation where a phone is too narrow
(about 25 signs in one line at 320 px), `letters` says what the letters mean, and `\boxed{...}` marks the part that the step is
about. With `paper`, the source and a link stand below. The app loads nothing from there. A quoted equation is compared
with the paper itself, see [NOTATION.md](NOTATION.md).

`neural-network` draws the layers from left to right and cannot be moved. `layers` says what stands in each neuron,
such as `$x_1$` or `4`. `weights` has one table for each gap: a row for each neuron on the right, a column for each on
the left. A weight below zero has a dashed line. Biases are not drawn. Up to three layers of three neurons fit.

`mini-transformer` shows tables of the model of level 6 (`src/services/mini-transformer.ts`). The lesson names only the text and the
tables, and the app works out every number when it draws them. "rounded" stands beside each table that has a number with more
than two decimals. With `interactive: true` the learner chooses an entry of the last table, by `row` and `column`, and the sentence
shows how it was worked out. With several `texts` the learner switches between them instead, and the last table must be `next`.

## Slider labs

The `id` of each parameter says what it moves, from the second column above. A parameter with any
other id moves nothing, and the test fails. The step sets range, step and start. Also possible:

- `function-graph` and `derivative-tangent`: any other letter in the expression. A line w · x with a
  parameter `w` changes its slope as the learner moves it.
- `gradient-descent`: `start` and `learning-rate`.

A letter without a parameter has no value, and the curve cannot be drawn.

## Around the picture

- Answers of `mcq`, pieces of `tap-build` and the right column of `match-pairs` are shuffled.
  Rows of `spot-error` keep their order.
- The number keys show a minus and a slash only when the answer or a listed mistake needs one, with a
  short note about the slash. With `notation: 'decimal'` there is a decimal point instead of the slash.
- `whyCorrect` is shown after a right answer, and after the learner asked for the answer. Do not repeat
  it at the start of the next step.
- Every formula is read aloud in words. Validation fails when `src/services/speech.ts` does not know a
  command.
- After two wrong tries the learner may ask for the answer.
- Buttons under a step open the Symbol Decoder for each glossary symbol found in its formulas.
- Feedback appears as three paragraphs: the explanation, the misconception if there is one, and "Hint:" with
  the hint. Write them so that they read well as one text.
- The last page lists the objectives under "What you learned", and then every AI application. Write
  statements that continue that sentence.

## Looking at a lesson

`npm run build` and then `npm run look -- <folder> [lesson-slug ...]` photographs every step at
390 px in the light and the dark theme. `--size=1366x768` shows them on a laptop. Give each axis at most ten whole steps, so that one box is one
step and a slope looks as steep as it is. A graph
gets equal units only when its height range is 0.55 to 1.3 times its width range, so prefer square ranges.
