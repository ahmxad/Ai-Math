# Examiner, second sweep: 35 changed questions in 31 lessons

Read: every listed step as a whole (prompt, choices, all feedback, hints, `whyCorrect`, `altText`), and the steps before it. Every number was
recalculated, also in the feedback. For the matching questions, every wrong pair that ends in the fallback was listed, and its hint was tried on it.
The tables of the small transformer were recalculated from the weights. Steps with a picture other than a single formula line were looked at,
at 390 px in the light theme, from the build in `dist` (it has the present words of all 35 steps).

Counts: Critical 0, High 1, Medium 2, Low 7. Clean: 26 of 35 questions.

## Clean

- groups 9
- how-often-it-fits 8
- spreads-add 4
- derivative 10
- moved-and-stretched 8
- model-with-its-weights 5
- small-network 6
- small-network-back 4
- next-word 6
- three-views 7
- why-the-root 9
- several-heads 4
- layer-norm 6
- review-attention 6, 11, 12
- which-length 6
- hats-and-stars 7
- other-ways-to-write 6
- in-proportion 9
- under-the-e 9
- how-it-grows 7
- read-a-loss 3
- fair-start 7, 9, 10

## Findings

### bold-letters:5, High: a true pair is refused, and the hint leads back to it

- Words: right side "one number" (belongs to $n$) and "an entry of a matrix" (belongs to $a_{31}$). Fallback: "These two do not belong together." / "Ask two
  questions about each letter: is it bold, and is it a capital letter?"
- Problem: $a_{31}$ is also one number. The step just before says so: "An entry of $\mathbf{W}$ is one number, so it is not bold: $w_{21}$." Each pair is
  graded at once. So a learner who matches $a_{31}$ with "one number" hears that this true pair does not belong together. The hint does not help: $a_{31}$ is not
  bold and not a capital letter, which leads to "one number" again.
- New words: add a mistake for left `entry`, right `number`.
  - explanation: "$a_{31}$ is one number too, but its two subscripts say more: they give a row and a column."
  - hint: "Which sign has no subscripts?"
  - Better still, also change the right side of $n$ from "one number" to "a number without an index". Then only one pair is true.

### slope-of-the-log:8, Medium: the hint names an 8 that is not there

- Words: fallback hint "For each function, look where the $8$ is, in front of the logarithm or inside it."
- Problem: all three wrong pairs of $-\log x$ get this hint, also the most likely one, $-\log x$ with $\frac{1}{x}$ (the minus sign is lost). There is no $8$ in $-\log x$.
- New words: "What is in front of the logarithm: a factor, a minus sign or nothing?"
- Or add a mistake for left `minus`, right `plain`: "If you overlook the minus sign in front of $\log x$, you get $\frac{1}{x}$." / "The graph of $-\log x$ falls. Which sign
  does its slope have?"

### log-likelihood:10, Medium: a condition is missing

- Words: "Match each name with what it is." with the pair "likelihood" and "product of the probabilities" (and "sum of the logarithms").
- Problem: this is true only for independent examples. Step 2 says so ("For independent examples, it is the product of their probabilities"), but the question, which also
  returns in reviews, gives it as what a likelihood is.
- New words for the prompt: "The examples are independent. Match each name with what it is."

### log-likelihood:10, Low: it is not clear which names are meant

- Words, for "negative log-likelihood" with "a goal: find the best parameters": "One of these names belongs to a number, and the other one to a goal."
- Problem: only one of the two cards that the learner chose is a name, so "these names" and "the other one" point to nothing on the screen.
- New words: "The negative log-likelihood is a number that you can calculate, but this text describes a goal." The hint can stay.

### review-functions:9, Low: the three chances add up to more than 1

- Words: losses $0.2$, $4$ and $1.5$. The feedback gives the chances: about $0.82$, less than $0.02$, and about $0.22$.
- Problem: together they are about $1.06$. If the three texts are different possible outcomes of one model, this cannot happen. A learner who comes back after "probabilities add up to 1" can
  notice it from the feedback alone. The key is right.
- New numbers: the loss $2$ for text C, also in the picture, the `altText` and the check. Its chance is then $e^{-2}$, "about $0.14$", and the sum is about $0.97$.

### sharper-or-flatter:9, Low: the probabilities are rounded, but nothing says so

- Words: "Match each temperature with the probabilities."
- Problem: exactly, they are $0.9820$, $0.5987$ and $0.5010$. Other questions of the course say "rounded".
- New words: "Match each temperature with the rounded probabilities."

### shapes-all-the-way:3, Low: only the `altText` says whose matrices these are

- Words: "Another model is built like ours, but it can read longer texts. It reads $5$ tokens." The `altText` begins "Two weight matrices of our model."
- Problem: the picture has only the names $W_1^Q$ and $W_1^V$. Somebody who sees it does not learn whether it shows our model or the other one, or why it is there.
- New words: "The picture shows two weight matrices of our model. Another model is built like ours, but reads $5$ tokens. Match each of its matrices with its shape."

### small-letters:2, Low: the hint does not separate $\theta_4$ from $x_4$

- Words: fallback hint "Is it a vector, a plain number, a matrix or the parameters?", for $\theta_4$ with "index of an entry".
- Problem: this is the likely reverse of the first listed mistake, but it only gets the fallback. The learner knows $\theta$ as a vector ("papers write all parameters as one vector $\theta$"), so
  the answer "a vector" confirms the mistake.
- New words, as a mistake for left `time`, right `place`: "$\theta$ is a vector too, but its subscript usually counts the updates." / "Which other sign has a subscript?"

### what-is-assumed:3, Low: events do not have a distribution

- Words: "The results of two events can have the same distribution and still depend on each other."
- Problem: the phrase on the card is about entries, and in this course an event is one or more outcomes, so "results of two events" is a new and unclear expression.
- New words: "Two entries can have the same distribution and still depend on each other."

### read-adam:3, Low: "the other line" is the line that the learner chose

- Words, for $m_t \leftarrow \beta_1 \cdot m_{t-1} + \dots$ with "correct the start at $0$": "The correction is a division by $1 - \beta_1^t$. The other line adds a part of the old value and a part
  of the new gradient."
- Problem: there are four lines, and "the other line" is the chosen one. So the feedback seems to speak about something else.
- New words: "This line adds a part of the old value and a part of the new gradient. The correction is a division by $1 - \beta_1^t$."

## Not checked

- The dark theme, other sizes, and how the formulas are read aloud.
- The pictures of the questions that show only one formula line and are not in the list below were read as data, not looked at: fair-start 9.
- Looked at: groups 9, review-functions 9, small-network 6, small-network-back 4, several-heads 4, shapes-all-the-way 3, review-attention 12, which-length 6, under-the-e 9, read-a-loss 3, read-adam 3,
  small-letters 2, bold-letters 5, fair-start 7 and 10, log-likelihood 10.
