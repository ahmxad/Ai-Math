# The gate

What every lesson has to pass before it is merged. The rules for the lessons themselves are in
[docs/content/LESSONS.md](../docs/content/LESSONS.md), and [docs/QUALITY.md](../docs/QUALITY.md) says what all of this shows and what it does not.

| Path | What it holds |
|---|---|
| `gate/reviews/` | one [record](reviews/README.md) for each finished review |
| `gate/wrong-methods/` | for each lesson, wrong ways to answer its questions, and where each one leads |
| `scripts/gate.ts`, `scripts/wrong-methods.ts` | the programs that read them |

## The checks of a lesson

In this order. Fix what is found, then repeat the parts that the fix touched.

| | What | How |
|---|---|---|
| 1 | The answers are right, wrong options are wrong, rules hold | `npm run validate:content` and `npm run verify:answers` |
| 2 | Somebody else gets the same answers | A **solver** gets only `<slug>.questions.md`. `npm run gate -- compare` lists every difference |
| 3 | A beginner can follow | A **beginner** gets `<slug>.learner.md` and the titles and objectives of the prerequisites |
| 4 | Mathematics, statements about AI, and the lesson rules | An **examiner** gets the lesson, its summary and symbols, and pictures of its steps |
| 5 | Pictures match the text | Look at every step at 390 px, light and dark: `npm run look` |
| 6 | No wrong method gives the right answer | `npm run check:methods`, part of `npm run check` |
| 7 | Solver and examiner have read every question as it is now, and a beginner every text | `npm run check:reviews`, part of `npm run check` |

`npm run gate -- sheets <folder> <slug ...>` writes the sheets for 2 and 3, and points out long sentences and choices
that can be guessed.

When the solver disagrees with the answer key, either the key is wrong or the question can be read in two ways. One of the
two is changed.

**Severity.** *Critical*: something false, or a right answer is refused. *High*: a beginner cannot go on, or learns
something wrong. *Medium*: confusing, but they get through. *Low*: polish. A lesson passes without Critical or High
findings. Medium ones are fixed, or recorded in [docs/STATE.md](../docs/STATE.md) with the reason.

## The reviewers

Until now all of them were AI agents. Each starts without earlier context, gets only what its role may know, edits nothing,
and gives evidence for each finding: the step, the exact words, and what goes wrong. "No findings" is a valid result.

- **Solver.** Answers every question from the sheet alone and writes a JSON file that maps the step number to the answer.
  Lists every question with two readings, more than one right answer or too little information, and every one that can be
  answered without understanding.
- **Teacher.** Lists the two to four most common wrong methods for each question: wrong thinking, such as a lost minus,
  and no thinking, such as picking the longest choice. Follows each one and writes down where it leads.
- **Beginner.** Knows only what the listed prerequisites teach, and everyday English at an intermediate level. Says for each
  step what was understood, and names every word, symbol or jump that does not follow from what came before. Explains the
  idea in own words at the end.
- **Examiner.** Checks each statement of mathematics and each claim about AI, for truth and for missing conditions, each
  picture against its text, and each rule for lessons. Tries to break each question: another right answer, a wrong option that
  is right, a hint that gives the answer. Rates each finding.

## Review records

Save a review at once, before anything is fixed:

```sh
npm run gate -- record <commit> <solver|examiner|beginner> "<what was found>" <slug[:steps][=result] ...>
```

The commit holds the lessons as the reviewer read them, so commit on the branch first. The result of a question is `good`,
`low`, `medium`, `high` or `critical`.

`npm run check:reviews` lists every question that no solver or no examiner has read in the form it has now, and every text that
no beginner has: each step, also a story, the title, the last page and the help for the new symbol. It also lists what still has
a High or Critical finding. So the beginner comes last, when the solver and the examiner have nothing more to change.

## Wrong methods

`npm run check:methods` tries three kinds of wrong methods on every question, and fails if one gives the right answer.

- **Slips**, found by the script: it goes wrong once in the proven calculation (loses a minus, adds instead of multiplying,
  stops early, works from left to right ...), copies a number, or combines two numbers of the question.
- **Repeating**, found by the script: the answer is a result that the step just before the question shows.
- **Lists** in `gate/wrong-methods/<slug>.json`, at least two for each question. The teacher writes them from the bare
  questions, with neutral letters in place of the ids, because an id such as `right` gives the answer away. They cover what no
  calculation shows: picking the longest choice, reading a picture the wrong way, matching by looks.

When a wrong method works, change the question: other numbers, another choice, another picture. Only if that is not possible, write
a `reason` (for a slip: an `exceptions` entry). A good reason says that the method is in fact right here, or names the question that
stops the same learner.
