# Writing style

For every text in the app: buttons, headings, messages, unit names, and the explanations in lessons. The model is a good
textbook publisher or a well-made system app. Many readers are not native speakers of English, and all of them are adults.

All changed interface texts, old and new: [COPY-REVIEW.md](archive/COPY-REVIEW.md). What a lesson must contain: [LESSON-STANDARD.md](LESSON-STANDARD.md).

## Rules

1. **Use the standard word.** If phones and other apps have a word for it, use that word: Install app, Continue, Settings, Backup, Try again.
2. **A button is a verb and at most three words.** It says what happens after the tap.
3. **A heading names the thing.** It is not a sentence, a question or a promise.
4. **Say each thing once.** If the screen is clear without a sentence, delete the sentence.
5. **No decoration.** No slogans, drama, praise, jokes or forced warmth. Give the fact.
6. **No metaphors on controls.** Do not write about glass, light or pieces where a plain word works. The picture shows the light; the text says "finished".
7. **Write connected sentences.** Join a statement to its reason with *because*, *so*, *if* or *which*. A row of very short sentences is hard to read, and so is one very long sentence. About 8 to 20 words is right.
8. **Say what is true, without the contrast.** Avoid "not this, but that". Write the second half.
9. **One word for one thing**, everywhere:

| Word | Meaning | Do not write |
|---|---|---|
| level | one of the eight main parts of the course | chapter, stage |
| unit | four to eight lessons inside a level | cluster, topic, part |
| lesson | one sitting of about five minutes | round, exercise |
| step | one screen of a lesson | page, piece |
| review | questions from finished lessons that come back later | repeat, refresh, practise again |
| placement test | the test that suggests a first lesson | find your start |
| summary | the short version of a lesson in the Library | book, chapter |
| symbol | a sign such as $\sum$ | sign, decoder entry |
| backup | the file with the learner's progress. It is *downloaded* and *restored* | save file, export |
| finished | every step of a lesson is done | lit, complete, done |

10. **Messages say what happened, then what to do.** First the state, then the next action. Never blame the reader or the device.
11. **The creature speaks in two places:** on Today, and when a level is finished. One short sentence each time.
12. **Descriptions for screen readers** follow the same rules, and carry the same information as the picture.

## Before and after

| Before | After | Rule |
|---|---|---|
| Put the app on your phone | Install app | 1, 2 |
| I know some maths already | Take placement test | 2, 9 |
| Learn the maths behind AI. First lesson: Adding on the number line. Start lesson | Start | 2, 4 |
| Check | Check answer | 2 |
| Give me a hint | Show hint | 2 |
| Not yet | Not correct | 1, 5 |
| You lit all of it | Course finished | 3, 6 |
| Do you know some of this already? | Placement test | 3 |
| Keep it fresh, in about three minutes | *deleted* | 4, 5 |
| Nothing is waiting. Questions from finished lessons come back here after some days, just before you would forget them. | No questions are due. Questions from finished lessons return after a few days to help you remember them. | 5, 10 |
| Each step lights a piece of glass. You do not need to understand the picture yet. At the end you can read it. | You will learn to read this formula. | 6, 7 |
| Machines and lines | Functions and their graphs | 1, 3 |
| Everything: thick glass that bends the light, glow and dust. | All 3D effects. | 6 |

## In lessons

Write like an experienced teacher who sits beside the reader.

1. **Say what we want to find, why, how, and what the result means.** Not every step needs all four, but the reader must never ask "why are we doing this?"
2. **One idea in each paragraph**, in two to four connected sentences.
3. **Name the numbers.** "The first entries are 3 and 2, so their product is 6" is better than "multiply place by place".
4. **Feedback explains the error in this question.** First say what the answer would mean, then how it can happen, then what to do next. Do not repeat the question or the explanation, and do not begin every reason with "You may have".
5. **An everyday picture is an aid, not the explanation.** Introduce it once ("think of ..."), then go on with the mathematics.
6. **At most about 70 words of explanation on one screen**, with a formula counted as one word. Split a longer one into two screens, each with one idea and a heading of its own. The first keeps the id
   of the step, and the second gets a new one. Ids that exist never change. Afterwards run `npx tsx scripts/make-glass.ts`, because each step is a piece of glass.
7. **Feedback names the mistake that leads to this answer.** Calculate where each mistake ends. If an overlooked minus sign leads to the choice, say so, with the numbers: "If you overlook the minus sign of $-2$, you get
   $18 + 27 = 45$".
8. **No stiff phrases.** Say what the person does or sees.
9. **Length, for each lesson of levels 1 to 7:** the steps may become up to 10% longer than before, because words are taught now. The feedback becomes shorter. A guess such as "It is easy to
   miscount" is no reason for a mistake: leave the reason out.
10. **Use the real word, once it is taught.** Subtract, numerator, denominator, base and exponent are taught in Level 0, where the idea first appears. After that, write these words, and not "take away", "top number" or "small number".
11. The rules of the lesson standard stay: nothing is used before it is taught, and one word has one meaning in the whole course.

| Before | After |
|---|---|
| A number line goes on and on. This picture starts at 0. Every step to the right makes the number one bigger. | On a number line, every number has its own place. This one starts at 0, and each step to the right increases the number by one. |
| Tap the plus once for each step. | Count three steps from 2, one at a time. |
| To write this walk in a short way, we use the sign $+$. | We write this walk with the sign $+$. |
| It is of importance that both lists have the same length. | Both lists must have the same number of entries. |

## The model lessons

`keep-the-balance` (level 1), `rows-meet-columns` (level 2) and `three-views` (level 6) are the example for all lessons of levels 1 to 7. Read them before you write. Two versions of each
were compared by a fresh beginner and a fresh examiner (both AI). The beginner preferred the version with everyday situations, and the examiner the exact one with plain headings. The model has
both, and is shorter than either.

**A story step.** The heading names the mathematics. The text starts with one concrete case and its numbers, gives the reason for each step, and ends with a result or a check.

> **Undoing a subtraction**
>
> With a coupon, a sandwich costs $3$ euros less, and you pay $4$. If $x$ is the usual price, then $x - 3 = 4$.
>
> To undo the subtraction, add $3$ on both sides. This gives $x = 4 + 3 = 7$.
>
> Check: $7 - 3 = 4$ is true.

**A new word.** First the thing, then its name in bold, in the lesson that [WORDS.md](WORDS.md) says. At most one new word on a screen, and not in a heading before it is explained.

> Two expressions with an equals sign between them form an **equation**. This one is true only for $x = 3$.

**A formula.** Say what each sign does with the numbers on this screen, and how to read it aloud.

> The subscripts say which entry it is: row $i$ of $A$ and column $j$ of $B$. For each $k$, the sum adds one product: first of the first entries, then of the second ones. For $i = 2$ and $j = 1$,
> this is $3 \cdot 4 + 0 \cdot 2 = 12$.

**Numbers with a meaning**, in the small transformer: say which number means what.

> Its row in $X$ is $[0, 2, 1, 0]$, and the $2$ means that it is a verb. [...] So the query is $[2, 0, 0, -2]$. Its $2$ looks for a name, and its $-2$ looks for a token early in the text.

**Feedback after a wrong answer**, in at most two short sentences and one hint:

| When | Pattern | Example |
|---|---|---|
| The wrong answer has a meaning of its own | X is ... | $24$ is the entry in row $1$, column $2$. *Hint:* The row comes first. Which numbers are in row $2$ of $A$? |
| One slip leads exactly to this number | If you ..., you get ... | If you overlook the minus sign of $-3$, you get $21 + 6 = 27$. *Hint:* What is $2 \cdot (-3)$? |
| An equation | Put it in | $2 - 6$ is $-4$, not $-8$. *Hint:* Start at $-8$ on the number line and go $6$ steps to the right. Do you reach zero? |
| Several ways lead there, or nobody knows | Only what is wrong | Here both are rows. An entry of $AB$ also needs a column. |

- **Calculate every feedback to its end.** If the slip that you name does not give exactly this number, write something else. Two wrong answers never have the same cause.
- Say what someone does, never what they think: not "If you think that ...", and not "You may have ...". `misconception` stays empty: everything is in the explanation.
- The hint asks for one small next step. It contains neither the right answer nor the whole calculation, and it does not only repeat the question.
- `fallbackFeedback` is for all other answers: say what the answer is not, then give the first step.
- `whyCorrect` shows the calculation with the numbers of this question, and a check where one exists.

**Words that need care.** *Any, every, always, only, never, nothing else, is called*: add the condition, or delete the word. Say when weights were chosen by hand, and "in AI papers" when a word means
something narrower elsewhere. An AI does not know, think, want or see.

**Everyday situations** are short, true for an adult, and finished: a question that is asked is also answered. Prices are in euros. One situation for one step is enough, and many steps need none.

Whole lessons, old and new: [LESSON-STYLE-REVIEW.md](archive/LESSON-STYLE-REVIEW.md).
