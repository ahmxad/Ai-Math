# Checking answers with SymPy

`npm run verify:answers` proves every calculable answer in `src/content`. Any failure makes it exit
with a non-zero status, and it is part of `npm run check`. General theorems are Lean's job, see
[FORMAL-VERIFICATION.md](FORMAL-VERIFICATION.md).

## Installation

`npm run setup` creates `.venv` and installs the versions pinned in `requirements-dev.txt`. The
verifier refuses to run on any other Python, so a global SymPy is never used. Check with
`npm run verify:sympy`.

## Expressions

An expression is a JSON tree, typed as `Expr` in `src/contracts/curriculum.ts`. The verifier knows
exactly these operations and rejects everything else. It never evaluates text as code.

| `op` | Fields |
|---|---|
| `rat` | `num`, `den`: integers, `den` positive |
| `var` | `name` |
| `const` | `name`: `pi` or `e` |
| `add`, `mul`, `max`, `min` | `args`: two or more |
| `sub`, `div` | `left`, `right` |
| `pow` | `base`, `exponent` (at most 1000) |
| `neg`, `sqrt`, `abs`, `exp`, `sin`, `cos`, `tan`, `tanh` | `arg` |
| `log` | `arg`, optional `base`; natural by default |

Decimals are written as fractions: 0.1 is `{ "op": "rat", "num": 1, "den": 10 }`. To add an
operation, change the contract, the table in `scripts/verify-answers.py`, and the fixtures.

## Checks

| `kind` | Proves |
|---|---|
| `numeric` | an expression without variables equals `expected` |
| `symbolic` | two expressions are equal for all values |
| `substitution` | an expression equals `expected` at the values in `at` |
| `equation` | `solutions` is the complete list of real solutions |
| `derivative` | the derivative is `expected`, optionally at a point |

Variables are real numbers. List a variable in `positive` when the rule needs it, as in
log(xy) = log x + log y. The lesson must then say so too.

Solving x + 2 = 5:

```json
{
  "kind": "equation",
  "left": { "op": "add", "args": [{ "op": "var", "name": "x" }, { "op": "rat", "num": 2, "den": 1 }] },
  "right": { "op": "rat", "num": 5, "den": 1 },
  "variable": "x",
  "solutions": [{ "op": "rat", "num": 3, "den": 1 }]
}
```

Every formula with variables is also tried at random numbers, the same ones in every run. That is a second
opinion which does not trust SymPy's algebra.

A lesson lists each general rule that it states in `rules`, with a check. Its `latex` must appear in a step.
In level 0, which has no letters yet, that is an example in numbers; the check still covers all numbers.

## What is tied together

A correct check is worthless if the lesson shows something else, so the verifier also proves that:

- **fill-number**: `answer` is the proven result, and no listed mistake is;
- **mcq**: the correct choice has the proven value and no other choice does;
- **match-pairs**: each left side equals its own right side and no other;
- **tap-build**: the statement is true, and each listed mistake is false. A mistake that says nothing, such
  as "+ 1 =", has `check: null`. Compare by hand that the pieces say what the check says;
- **slider-lab**: every target is the proven result, the sliders can reach it and every listed
  mistake, and no mistake is a right answer;
- **spot-error**: the marked line is false, its correction is true, and so are all others.

## When it fails

```
error lessons/checks.json
  unit unit.fixture, lesson lesson.invalid, question step.wrong-sum
  expected 6, verification gives 5
```

- **expected ..., verification gives ...**: the content is wrong. Work it out by hand before you
  change anything.
- **the answer is one number, so the equation must have exactly one solution**: the question is
  ambiguous. Rephrase it.
- **Two expressions you know are equal are rejected**: they may differ for some values, for example
  sqrt(x²) and x. Otherwise SymPy could not prove it; write the expected form differently. An
  unproven answer never passes.

## What it does not check

- Whether the prompt, formula or picture matches the check. For **tap-build** in particular, whether
  the tokens spell the statement that was proven.
- Values where an expression is undefined: x/x counts as equal to 1. Mention such exceptions.
- Whether the explanation is clear or true.

`npm run validate:content` reports calculable questions that lack a check, using a heuristic for
questions marked `conceptual`. A reviewer still reads every `rationale`.
