# Pictures

How the app draws each `VisualSpec`, for whoever writes lessons. A test plays every step of every
lesson and fails when a lesson uses something the app cannot show.

- `interactive: true` lets the learner move the picture by dragging the amber part, with a slider, or
  with buttons, and shows a sentence that says what the picture shows now. **That sentence often is
  the answer**, so use `interactive: false` when the picture must not give it away.
- `altText` describes the picture as it is at the start.
- Labels may contain `$...$`. Keep them to a word or two.

## Kinds the app can draw

| `kind` | What moves | Sentence | Notes |
|---|---|---|---|
| `number-line` | `value`: the first mark | Now at 3 | One step is one `tick`. Other marks stay. |
| `arithmetic-groups` | `group-1`, `group-2`, …: the size of each group | 2 + 3 = 5 | See below. |
| `equation-balance` | the `variable`, 0 to 10 | Left 3, right 5. The right side is heavier. | Drawn level when not interactive. |
| `coordinate-plane` | `x`, `y`: the first point | 3 right, 2 up | Whole steps. |
| `vector-plane` | `x`, `y`: the first arrow | 3 right, 2 up | All arrows start at zero. The movable one shows its two numbers as a dotted path. |
| `function-graph` | the `variable`: a point on the first function | At x = 2 the height is 4 | Up to three functions. |
| `derivative-tangent` | the `variable`: where the line touches | At x = 1 the slope is 2 | Shows one unit to the right and the slope as a dotted triangle. |
| `gradient-descent` | `steps`: from 0 to `steps` | After 2 steps: x = 1, height 1 | The height range comes from the curve. |

`arithmetic-groups` draws dots in rows of five. `add` shows the groups with a plus between them.
`subtract` crosses out dots of the first group: `[7, 2]` is seven dots with two crossed out.
`multiply` and `divide` show equal groups: `[3, 3]` is two groups of three.

`fraction`, `matrix-grid`, `probability-chart`, `neural-network` and `attention` are not drawn yet.

## Slider labs

The `id` of each parameter says what it moves, from the second column above. A parameter with any
other id moves nothing, and the test fails. The step sets range, step and start. Also possible:

- `function-graph` and `derivative-tangent`: any other letter in the expression. A line w · x with a
  parameter `w` changes its slope as the learner moves it.
- `gradient-descent`: `start` and `learning-rate`.

A letter without a parameter has no value, and the curve cannot be drawn.

## Around the picture

- Answers of `mcq`, pieces of `tap-build` and the right column of `match-pairs` are shuffled.
  Lines of `spot-error` keep their order.
- The number keys show a minus, a decimal point and a slash only when the answer or a listed mistake
  needs one.
- After two wrong tries the learner may ask for the answer.
- Buttons under a step open the Symbol Decoder for each glossary symbol found in its formulas.
- Feedback appears as: the explanation, "An easy mix-up:" with the misconception, and "Try this:" with
  the hint. Write each so that it reads well there.
- The last page lists the objectives under "You can now", and then every AI application. Write
  statements that continue that sentence.
