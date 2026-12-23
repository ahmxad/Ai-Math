# Review records

One file for each finished review, written by `npm run gate -- record`, see
[LESSON-STANDARD.md](../LESSON-STANDARD.md#review-records). The reviewers are AI agents that start fresh. No human is
meant, unless the text of a record says so.

| Field | Meaning |
|---|---|
| `commit` | holds the lessons as the reviewer read them |
| `reviewer` | `solver`, `examiner` or `beginner` |
| `found` | the findings, in short |
| `lessons` | lesson, then step id: the `result`, and the `version` of the step |

The `version` is a fingerprint of the whole step: question, picture, options, answer and all feedback. When anything in
the step changes, it no longer fits, and `npm run check:reviews` lists the question.
