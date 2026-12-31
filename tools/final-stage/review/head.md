# Final review

For the user, before the final stage is merged: the ten most important decisions, and one whole lesson of each level, before and after. "Before" is `4f738b1`, the last commit before the stage; its
lessons are the ones that are online now. All reasons are in [DECISIONS.md](DECISIONS.md), and what was measured and found is in [FINAL-PROGRESS.md](FINAL-PROGRESS.md).

Everything here was written and reviewed by AI. No person has read the course yet.

## The ten most important decisions

1. **The real words are taught and then used.** Each of the words in [WORDS.md](WORDS.md) is explained once, in bold, after its idea, and used from then on: "probability" and no longer "chance", "matrix" and no longer "table". The check of the content refuses
   a word before its lesson. Papers have second names for some of them, and each is said once.
2. **Questions keep their numbers and answers, and all ids stay**, so nobody loses progress. Three kinds of questions are exceptions: a wrong method gave the right answer, a goal had no question, or two questions were the same.
3. **A question has a picture that helps, or none.** The empty number lines are gone, except in 12 questions of Level 0 where the learner counts on the line. A question without a picture stands in one column in the middle of a wide screen.
4. **Feedback calculates the mistake and does not guess about the learner.** "You may have …" is gone everywhere.
5. **A lesson on a laptop has a stage**: the picture on the left never moves, and the words are on the right. Formulas grow there and stand on one line. A phone breaks the same formula into lines.
6. **The app stores only what somebody opens, and the whole course after a tap.** It never promises offline use before every file is checked, and it always tries to load, whatever the phone says about the connection.
7. **"Next lesson" goes on from the lesson that was just finished**, on the way to the goal if there is one.
8. **"Report a mistake" opens GitHub** with the lesson, the step and the version filled in. The app itself still sends nothing. The learner needs an account there: this is the price of having no server.
9. **`main` takes only a commit that passed all tests**, in three browsers and with the proofs in Lean, and only such a commit can be published.
10. **A review counts only for the text that the reviewer has read.** After every change the question or the text is open again, and the check fails until somebody has read it.

## One lesson of each level

The first column is the number of the step now. Descriptions of pictures are the ones for screen readers.
