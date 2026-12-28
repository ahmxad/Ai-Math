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
9. **A new text is not longer than the old one.** This holds from Level 1 on, for each lesson, counted once for its steps and once for its feedback. It may be longer only where a reviewer shows that something was missing.
   Level 0 became 20% longer in its steps and 15% longer in its feedback. A guess such as "It is easy to miscount" is no reason for a mistake: leave the reason out.
10. **Use the real word, once it is taught.** Subtract, numerator, denominator, base and exponent are taught in Level 0, where the idea first appears. After that, write these words, and not "take away", "top number" or "small number".
11. The rules of the lesson standard stay: nothing is used before it is taught, and one word has one meaning in the whole course.

| Before | After |
|---|---|
| A number line goes on and on. This picture starts at 0. Every step to the right makes the number one bigger. | On a number line, every number has its own place. This one starts at 0, and each step to the right increases the number by one. |
| Tap the plus once for each step. | Count three steps from 2, one at a time. |
| To write this walk in a short way, we use the sign $+$. | We write this walk with the sign $+$. |
| It is of importance that both lists have the same length. | Both lists must have the same number of entries. |

Whole lessons, old and new: [LESSON-STYLE-REVIEW.md](archive/LESSON-STYLE-REVIEW.md).
