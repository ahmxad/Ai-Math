# Directions for the look

**The user chose Light on 2026-12-24.** How it works and what is open: [LIGHT.md](../design/LIGHT.md). This file is the record of how it was found.

Stage 5B. The rule: something with the scale of a night sky and the precision of a Swiss watch, in which a scared 14-year-old feels at home.

## Banned, because everybody would think of them first

1. A literal starry sky, or a constellation of lessons.
2. A cute mascot that cheers.
3. A winding path of round nodes with a lock on the next one.
4. A chalkboard with chalk writing.
5. A paper notebook with squares and handwriting.
6. Neon on black, or the display of a spaceship.
7. A glowing neural net of dots and lines.
8. Clean white cards with a soft shadow and one friendly colour.
9. Cream paper, an elegant serif and terracotta.
10. Little islands or cities seen from above at an angle.
11. Black and white with huge letters and one acid colour.
12. Glass panels over blurred clouds of colour.

## The nine that were built

Each shows the same three moments with the real content: Today, the level "Vectors and matrices", and one question of the dot product lesson.
`npx vite prototypes`, then `http://localhost:4200`.

| World | Its one idea |
|---|---|
| loom | The course is one cloth, and every lesson weaves its rows by its own mathematics |
| movement | A formula is a machine: one watch with 178 jewels, and wheels that really calculate |
| pebbles | Every number is that many stones. "Calculus" is Latin for a small stone |
| ferro | A formula is a field, and a black liquid makes it visible |
| shadow | One solid throws a different sign on each wall |
| line | One unbroken line bends into every curve of the course |
| dive | Depth is error, and learning is sinking to the lowest place |
| tiles | Two small tiles and one rule fill an endless plane |
| note | A banknote, engraved with nothing but functions |

## What three hostile reviewers said

Three fresh AI reviewers played a famous art director, a tired beginner with a cheap phone, and a mathematician. Places from 1 to 9:

| World | Beginner | Art director | Mathematician | |
|---|---|---|---|---|
| loom | 6 | 1 | 1 | rebuilt |
| shadow | 7 | 2 | 2 | rebuilt |
| line | 1 | 3 | 3 | rebuilt |
| pebbles | 4 | 4 | 6 | dead: no negative numbers, no fractions, and sand under the words |
| tiles | 2 | 5 | 7 | dead: teaches only itself |
| movement | 5 | 6 | 4 | dead: a cliché, and its wheels calculate nothing |
| dive | 3 | 7 | 5 | dead: "you are sinking" is the wrong feeling, and deep was both good and bad |
| note | 8 | 8 | 9 | dead: about money |
| ferro | 9 | 9 | 8 | dead: nobody can count black on black, and it cannot show a sign |

**What was wrong with all nine:** "the same app with a different picture in the hole". The same three layers, a button at the bottom, a keypad. The picture gave
the answer away, a right answer changed nothing, and only the mistake 17 had a picture.

## Rules for the three rebuilds

1. Take the picture away. If a working app is left, it failed.
2. Take the words out of the question. If a stranger cannot tell right from wrong, it failed.
3. The learner answers in the picture, and the picture does not show the answer first.
4. Every wrong number gets a true picture, not only 17.
5. The same idea must hold for the next question, [2, −1, 4] · [3, 5, −2] = −7.
6. The three share no layout, no colour and no way of moving.
7. At rest, everything is still.

## The three that are left

`npx vite prototypes`, then `http://localhost:4200`, on the phone through `adb reverse tcp:4200 tcp:4200`. The black bar switches between them, and between
day and night. The bar is not part of the design.

| | Cloth (was loom) | Light (was shadow) | Tape (was line) |
|---|---|---|---|
| **The idea** | The course is one cloth. What you know is dyed, the rest is still undyed | 1840 pieces of coloured glass, one for each step. The lamp shows what they mean | One tape measure with 178 marks, bent into the curves of the course |
| **Today** | The threads open, and one loose thread writes the name of the next lesson | The glass becomes the formula of the Attention paper, in colour as far as you have learned | The tape runs away from you, with a red tag at your place |
| **The level** | You scroll along the cloth. Each unit has its name and its own mathematics woven in | You move the lamp, and the same glass becomes the sign of each unit | The tape hangs straight and is the list of all lessons |
| **The question** | Touch the blocks where a colour crosses itself, and count the crossings | Set the mark where the shadow will end, then switch on the light | Pull the tape out to where you will stand, then walk the steps |
| **After it** | The new rows are dyed into the cloth | Back to the units | Back to the list |
| **The mathematics** | A dot product is a number of crossings. A table is a cloth | A dot product is a shadow: a projection onto a line | A dot product is a walk on the number line |

### Found and fixed in the rounds of criticism

- **Cloth:** steps in the threads where they cross a gap; a hairline over the question; the flag covered the name of the unit; the weave did not say
  anything. Now a colour lies on top exactly where it meets itself.
- **Light:** the formula ran into the words; future glass was too grey to be read; the shadow of 17 fell upwards.
- **Tape:** the far end lay over the text; the curves were hidden behind each other; the hook left the screen at 17; a red was too weak.
- **All three:** nothing for somebody who does not know how to begin (now "Show me how"); no visible focus; collisions at 320 px.

### Measured on 2026-12-24

- **Phone, the Chrome of the Pixel 6 Pro** (`prototypes/fps.mjs`): 60 frames a second in all nine screens, the slowest 1% at 16.8 ms. The first cloth of the
  last round did not run there at all, although the laptop showed it: the Pixel's graphics compiler refuses arrays that are made in place. So every change to a shader is tried
  on the phone.
- **Laptop** (`prototypes/check.mjs`): both themes, 390 and 320 px, reduced motion. 1152 lines of text against the pixels behind them, 564 controls, the way from Today to
  a wrong and a right answer with the keyboard alone: no problems. The names woven into the cloth are pictures and were judged by eye only.

### What is still weak

- Only one question exists. **Rule 5 is a plan, not a proof:** for [2, −1, 4] · [3, 5, −2] the tape walks back, which needs nothing new. The shadow turns back too, but
  a list of three numbers needs a third direction. The cloth needs a sign for "less than zero": threads twisted the other way, plus a minus on the block.
- Cloth: the handwriting has only the letters of this one title, and the woven names are coarse at 320 px.
- Light: it is the emptiest of the three, and its level says the least about single lessons.
- Tape: from level 2 on much of the course is about tables, and a tape is not a table.
- The rebuilds were not shown to fresh reviewers. Only the nine first drafts were.

### What was recommended: Cloth

The user chose Light instead.

It is the only one in which the picture *is* the mathematics of the whole course: a table of numbers, rows meeting columns, and in the end attention, are all threads that
cross. It is the only one that a right answer changes for good. And it is the one that nobody would mistake for another app. Its risk is the minus sign, so stage 5C should
start with that question. If it fails there, Light is the second choice: its projection is exact also below zero.
