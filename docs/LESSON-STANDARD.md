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
- A story step has at most three short paragraphs and one formula.
- At most one new symbol per lesson. It has a Symbol Decoder entry with an example that does not answer
  a question of the lesson.
- A question comes at most three steps after the idea it tests.

### Nothing before it is taught

- Never use a symbol, a word of mathematics or a method before the lesson that teaches it. That lesson is
  a prerequisite on the map. Validation checks this for symbols; the beginner checks words and methods.
- Arithmetic in a question uses only what was practised: no negative times negative "on the side".
- Start with small whole numbers. Use fractions, negatives and decimals only after their lessons.

### Plain English

- Short sentences, at most about 15 words. One thought each. Common words.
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

- A wrong answer says why it is wrong (`explanation`), what the learner may have thought
  (`misconception`, "You may have ..."), and the next thought to have (`hint`), without the answer.
- A right answer says why it is right (`whyCorrect`), with the numbers of this question. Do not repeat it
  in the next step.
- Never blame, take something away, lock anything, or limit tries.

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

| | What | How |
|---|---|---|
| 1 | The answers are right, wrong options are wrong, rules hold | `npm run validate:content` and `npm run verify:answers` |
| 2 | Somebody else gets the same answers | A fresh **solver** gets only `<slug>.questions.md`. `npm run gate -- compare` lists every difference |
| 3 | A beginner can follow | A fresh **beginner** gets `<slug>.learner.md` and the titles and objectives of the prerequisites |
| 4 | Mathematics, AI claims and this standard | A fresh **examiner** gets the lesson, its book section and symbols, and the screenshots |
| 5 | Pictures match the text | The session looks at every step at 390 px, light and dark: `npm run screenshots` |

`npm run gate -- sheets <folder> <slug ...>` writes the sheets for 2 and 3 and points out long sentences
and guessable choices.

A mismatch of the solver is always investigated: either the key is wrong, or the question can be read in
two ways. It is never explained away.

**Severity.** *Critical*: something false, or a right answer is refused. *High*: a beginner cannot go on, or
learns something wrong. *Medium*: confusing, but they get through. *Low*: polish. A lesson passes without
Critical or High findings. Medium ones are fixed, or recorded in [STATE.md](STATE.md) with the reason.

### Instructions for the reviewers

All of them: *You edit nothing in the project. Give evidence for each finding: the step, the exact words, and
what goes wrong. Do not invent findings: "this lesson is good" is a valid result.*

- **Solver.** *Answer every question using only the sheet. Do not open any other file. Work each one out
  yourself. Write a JSON file that maps the step number to your answer. List every question that has two
  readings, more than one right answer, or not enough information, and every one that can be answered
  without understanding, and say how.*
- **Beginner.** *You know only what the listed prerequisites teach, and everyday English at an intermediate
  level. You never learned any other mathematics. Read step by step and stay in this role. For each step say
  what you understood, and every word, symbol or jump that you could not follow from what came before. At the
  end, explain the idea in your own words.*
- **Examiner.** *Check each statement of mathematics and each claim about AI, for truth and for missing
  conditions. Check each picture against its text. Check each rule of this standard. Try to break each
  question: another right answer, a wrong option that is right, a hint that gives the answer. Rate each
  finding Critical, High, Medium or Low.*
