# Review records

One file for each finished review, written by `npm run gate -- record`, see
[LESSON-STANDARD.md](../LESSON-STANDARD.md#review-records). The reviewers are AI agents that start fresh. No human is
meant, unless the text of a record says so.

| Field | Meaning |
|---|---|
| `commit` | holds the lessons as the reviewer read them |
| `reviewer` | `solver`, `examiner` or `beginner` |
| `found` | the findings, in short |
| `lessons` | lesson, then step id: the `result`, and the `version` of the step. `page` is the title, the last page and the help for the new symbol |

The `version` is a fingerprint of the whole step: question, picture, options, answer and all feedback. When anything in
the step changes, it no longer fits, and `npm run check:reviews` lists it. Records 001 to 046 name only questions, also those of the
beginners: since then the beginner is required too, for every text.
