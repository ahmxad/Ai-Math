# Lessons plan (Claude C)

The Phase 1 pilot: three lessons, in this order on the map. Rules: [docs/PEDAGOGY.md](docs/PEDAGOGY.md).

## Lessons

- [x] `lesson.numbers-on-a-line`: every number, also a negative one or a fraction, is a place on a line.
- [x] `lesson.arrows-and-matching`: a vector is an arrow and a list; the dot product scores a match.
- [x] `lesson.slope-of-a-curve`: a derivative is the slope at one place; following it down is learning.
- [x] Vocabulary in the book, one chapter per unit.
- [x] General rules linked in `formal/claims.json`.

## Decisions

- **Symbols.** Each lesson has one headline symbol (`introducesSymbolId`): the fraction bar, the dot and
  dy/dx. The pilot also needs minus, plus, equals, the brackets of a vector, x and y. Each of those gets
  a plain-words explanation before it is used, and a Decoder entry. Phase 2 should split these lessons
  so that each symbol has its own.
- **No decimals.** Every value a learner reads or enters is a whole number or a simple fraction.
- **Why an answer is right.** The app has no place for this yet, see [REQUESTS.md](REQUESTS.md). Until
  then the reason is in the right choice of an `mcq`, in the `correction` of a `spot-error`, or at the
  start of the next story step.
- **Checking a vector sum.** An `AnswerCheck` compares single numbers. A vector [a, b] is written as
  a + b·t, so one `symbolic` check proves both components at once.

## What each question is for

The contract has no field for this. Steps without a question teach towards the next one.

`lesson.numbers-on-a-line`

- `find-numbers`: `five-colder` (slider-lab), `coldest` (mcq)
- `write-moves`: `six-right` (fill-number)
- `read-fractions`: `match-parts` (match-pairs), `half-of-eight` (fill-number)

`lesson.arrows-and-matching`

- `read-vectors`: `aim` (slider-lab)
- `add-vectors`: `build-sum` (tap-build)
- `dot-product`: `dot-product` (fill-number), `best-match` (mcq)

`lesson.slope-of-a-curve`

- `find-slope`: `find-slope` (fill-number)
- `read-derivative`: `flat-place` (slider-lab), `slope-at-three` (fill-number), `wrong-slope` (spot-error)
- `go-downhill`: `step-down` (mcq)
