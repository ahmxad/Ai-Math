# Rules for lessons

The course goes from counting to the mathematics in AI research papers. A learner may never have understood school
mathematics, and may not be a native speaker of English. A lesson assumes nothing that was not taught before, and teaches
nothing that AI does not need.

Every lesson follows these rules and passes [the gate](../../gate/README.md). How pictures behave is in
[PICTURES.md](PICTURES.md), how texts are written in [WRITING.md](WRITING.md), which words are taught where in
[WORDS.md](WORDS.md), and how answers are proved in [ANSWERS.md](ANSWERS.md).

## The shape of a lesson

1. **See it.** A picture, best one to move, before any notation. A question has a picture only if it helps.
2. **Say it.** Plain words, with something from everyday life.
3. **Write it.** The notation, as a shorter way to write what is already understood.
4. **Watch it.** A worked example, one move at a time.
5. **Try it.** Questions, easy ones first.
6. **Use it.** One real place where AI does this.

A lesson has one main idea, 8 to 14 steps, at least four questions, and takes about 5 to 12 minutes.

## Rules

### One thing at a time

- One new idea per screen. A new word, a new symbol and a new method are three ideas.
- A story step has at most three short paragraphs, about 70 words in all, and one formula.
- At most one new symbol per lesson. It has a Symbol Decoder entry with an example that does not answer
  a question of the lesson.
- A question comes at most three steps after the idea it tests.

### Nothing before it is taught

- Never use a symbol, a word of mathematics or a method before the lesson that teaches it. That lesson is
  a prerequisite on the map. Validation checks this for symbols and for the words in [WORDS.md](WORDS.md); the beginner also checks methods.
- Arithmetic in a question uses only what was practised: no negative times negative "on the side".
- Start with small whole numbers. Use fractions, negatives and decimals only after their lessons.

### Plain English

- Common words and connected sentences of about 8 to 20 words, as in [WRITING.md](WRITING.md), which also has the model lessons.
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
  The explanation also names the mistake that leads exactly to this answer, when there is one. `misconception`, a separate sentence for it, is not used in levels 1 to 7.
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
