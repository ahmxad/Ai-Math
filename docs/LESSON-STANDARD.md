# Lesson standard

**From absolute zero to the mathematics of AI and its research papers.** The learner may never have
understood school mathematics, and may not be a native speaker of English. Assume nothing. Teach
nothing that AI does not need. Success is a learner who understands, not a number of lessons.

Every lesson meets this standard and passes the [gate](#the-gate) before its level is merged. How
pictures behave is in [PICTURES.md](PICTURES.md), how answers are proved in
[MATH-VERIFICATION.md](MATH-VERIFICATION.md).

## The shape of a lesson

1. **See it.** A picture to move, before any notation.
2. **Say it.** Plain words, with something from everyday life.
3. **Write it.** The notation, as a shorter way to write what is already understood.
4. **Watch it.** A worked example, one move at a time.
5. **Try it.** Questions, easy ones first.
6. **Use it.** One real place where AI does this.

A lesson has one main idea, 8 to 14 steps, at least four questions, and takes 5 to 10 minutes.

## Rules

### One thing at a time

- One new idea per screen. A new word, a new symbol and a new method are three ideas.
- A story step has at most three short paragraphs, about 70 words in all, and one formula.
- At most one new symbol per lesson. It has a Symbol Decoder entry with an example that does not answer
  a question of the lesson.
- A question comes at most three steps after the idea it tests.

### Nothing before it is taught

- Never use a symbol, a word of mathematics or a method before the lesson that teaches it. That lesson is
  a prerequisite on the map. Validation checks this for symbols; the beginner checks words and methods.
- Arithmetic in a question uses only what was practised: no negative times negative "on the side".
- Start with small whole numbers. Use fractions, negatives and decimals only after their lessons.

### Plain English

- Common words and connected sentences of about 8 to 20 words, as in [WRITING-STYLE.md](WRITING-STYLE.md). All of level 0
  is written like this, and so are `matching-score` and `why-the-root`. The others follow only when the user approves it.
- One word for one thing in the whole course: **step** is a unit on a line, **move** is what descent
  does, **row** is a line of a solution, **line** is a drawn line.
- No idioms, jokes that need culture, or "simply", "just", "obviously", "easy".
- Tell the learner how to say each new formula aloud.

### Pictures

- True to scale. One box is one whole step, at most ten boxes on an axis.
- The picture, its sentence, the text and the formula show the same numbers.
- The picture of a question does not give the answer away, and never contradicts it.
- `altText` lets someone who cannot see the picture answer the question. It does not give the answer.

### Questions

- A question tests understanding. It cannot be answered by copying numbers from the prompt, by the
  length or tone of a choice, or by knowing which kind of answer is usually right.
- It has exactly one reasonable reading and one right answer.
- Every wrong option comes from a real mistake of beginners. Never random numbers, never silly.
- Every question that can be calculated has a machine check.
- The set of questions covers every objective, also the special cases: zero, a negative number, the other
  direction.

### Feedback

- A wrong answer says why it is wrong (`explanation`) and the next thought to have (`hint`), without the answer.
  In between, `misconception` names the mistake that leads to this answer, not always beginning with "You may have".
  Leave it out when it could only be a guess ("It is easy to miscount") or when the explanation says it already.
- A right answer says why it is right (`whyCorrect`), with the numbers of this question. Do not repeat it
  in the next step.
- Never blame, take something away, lock anything, or limit tries.
- Only in a final review that reads something new: `help` opens when the learner asks, and the hint then waits as well.

### AI

- One use, specific and true. "Used in neural networks" is not an answer. "Each word becomes a list of
  numbers, and the dot product measures how related two words are" is.
- Simplify, but say nothing false. Say when numbers are made up, and when a rule has conditions.
- No hype. An AI does not "think", "know" or "understand".

### General rules

- A rule that holds for all numbers is listed in `rules`. SymPy proves it and tries it on random numbers.
- State its conditions in the lesson, in words, such as "when the bottom number is not zero".

## The end of the course

The learner can read an expression aloud and say it in plain words; interpret subscripts, superscripts and
sums; work out the shapes of vectors and matrices; find the assumptions behind an equation; follow a
derivation line by line; and recognise the notation that AI papers use.

## The gate

Per lesson, in this order. Fix what is found, then repeat the parts that the fix touched.

**A level is finished only when every row is done for every lesson.** After a fix, fresh reviewers check every
question that changed: no question is merged in a form that nobody but its author has read. The report of a level has a
table with these rows and the evidence for each: the command and its result, or who read what and what they found.

| | What | How |
|---|---|---|
| 1 | The answers are right, wrong options are wrong, rules hold | `npm run validate:content` and `npm run verify:answers` |
| 2 | Somebody else gets the same answers | A fresh **solver** gets only `<slug>.questions.md`. `npm run gate -- compare` lists every difference |
| 3 | A beginner can follow | A fresh **beginner** gets `<slug>.learner.md` and the titles and objectives of the prerequisites |
| 4 | Mathematics, AI claims and this standard | A fresh **examiner** gets the lesson, its book section and symbols, and the screenshots |
| 5 | Pictures match the text | The session looks at every step at 390 px, light and dark: `npm run screenshots` |
| 6 | No wrong method gives the right answer | `npm run check:methods`, part of `npm run check` |
| 7 | Solver and examiner have read every question as it is now, and a beginner every text | `npm run check:reviews`, part of `npm run check` |

`npm run gate -- sheets <folder> <slug ...>` writes the sheets for 2 and 3 and points out long sentences
and guessable choices.

A mismatch of the solver is always investigated: either the key is wrong, or the question can be read in
two ways. It is never explained away.

**Severity.** *Critical*: something false, or a right answer is refused. *High*: a beginner cannot go on, or
learns something wrong. *Medium*: confusing, but they get through. *Low*: polish. A lesson passes without
Critical or High findings. Medium ones are fixed, or recorded in [STATE.md](STATE.md) with the reason.

### Review records

After every review, save it at once, before you fix anything:
`npm run gate -- record <commit> <solver|examiner|beginner> "<what was found>" <slug[:steps][=result] ...>`. The commit holds
the lessons as the reviewer read them, so commit on the branch first. The result of a question is `good`, `low`,
`medium`, `high` or `critical`. Each record is a file in [reviews](reviews/README.md), and is never changed afterwards.

`npm run check:reviews` lists every question that no solver or no examiner has read in the form it has now, and every
text that no beginner has: each step, also a story, the title, the last page and the help for the new symbol. It also lists
what still has a High or Critical finding. While the list is not empty, the gate is closed to a merge.

So the beginner comes last, after the solver and the examiner found nothing more to change. If the beginner's findings change
the wording, a fresh beginner reads those lessons again. What is Low by then stays, and is recorded in [STATE.md](STATE.md).

### Wrong methods

`npm run check:methods` tries three kinds of wrong methods on every question, and fails if one gives the right answer.

- **Slips**, found by the script: it goes wrong once in the proven calculation (loses a minus, adds instead of
  multiplying, stops early, works from left to right ...), copies a number, or combines two numbers of the question.
- **Repeating**, found by the script: the answer is a result that the step just before the question shows.
- **Lists** in `gate/wrong-methods/<slug>.json`, at least two for each question. A fresh **teacher** writes them from
  the bare questions, with neutral letters in place of the ids: an id such as `right` gives the answer away. They
  cover what no calculation shows: picking the longest choice, reading a picture the wrong way, matching by looks.

When a wrong method works, change the question: other numbers, another choice, another picture. Only if that is not
possible, write a `reason` (for a slip: an `exceptions` entry). A good reason says that the method is in fact right
here, or names the question that stops the same learner.

### Instructions for the reviewers

All of them: *You edit nothing in the project. Give evidence for each finding: the step, the exact words, and
what goes wrong. Do not invent findings: "this lesson is good" is a valid result.*

- **Solver.** *Answer every question using only the sheet. Do not open any other file. Work each one out
  yourself. Write a JSON file that maps the step number to your answer. List every question that has two
  readings, more than one right answer, or not enough information, and every one that can be answered
  without understanding, and say how.*
- **Teacher.** *For every question, work out the answer, then list the two to four most common wrong methods: wrong
  thinking (loses a minus, adds instead of multiplying) and no thinking (the longest choice, the largest number, a
  copied number). Follow each one honestly and write down where it leads. If it leads to the right answer, say so:
  that is what we are looking for.*
- **Beginner.** *You know only what the listed prerequisites teach, and everyday English at an intermediate
  level. You never learned any other mathematics. Read step by step and stay in this role. For each step say
  what you understood, and every word, symbol or jump that you could not follow from what came before. At the
  end, explain the idea in your own words.*
- **Examiner.** *Check each statement of mathematics and each claim about AI, for truth and for missing
  conditions. Check each picture against its text. Check each rule of this standard. Try to break each
  question: another right answer, a wrong option that is right, a hint that gives the answer. Rate each
  finding Critical, High, Medium or Low.*
