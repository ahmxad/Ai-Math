# Review records

One file for each finished review, written by `npm run gate -- record`, see [the gate](../README.md#review-records).
All reviewers are AI agents that start without any earlier context. No record describes a review by a person.

| Field | Meaning |
|---|---|
| `commit` | holds the lessons as the reviewer read them |
| `reviewer` | `solver`, `examiner` or `beginner` |
| `found` | the findings, in short |
| `lessons` | lesson, then step id: the `result`, and the `version` of the step. `page` is the title, the last page and the help for the new symbol |

The `version` is a fingerprint of the whole step: question, picture, options, answer and all feedback. When anything in
the step changes, it no longer fits, and `npm run check:reviews` lists it. A record is never changed afterwards.
Records 001 to 046 name only questions, also those of the beginners. Since then, a beginner is required for every text.
