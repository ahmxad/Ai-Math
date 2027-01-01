# How the lessons are checked

AI wrote the lessons, the questions and the pictures, and AI reviewed them. This page says what software checks, what AI checks, and what nobody has checked.

## What software proves

**Calculated answers, with SymPy.** 799 results are proved by exact calculation, without rounding: the answers of 709 questions, 77 general rules that lessons state, and 13 examples in the summaries.
These are all questions that have something to calculate. The program also proves that each listed
wrong option is wrong, and that each target of a slider can be reached. [How it works](content/ANSWERS.md)

**24 general rules, with Lean 4.** They are listed in [`formal/claims.json`](../formal/claims.json), such as log(ab) = log a + log b for positive numbers. Lean checks every step of a proof. It does not check that the theorem says the
same as the sentence in the lesson. [How it works](../formal/README.md)

**Wrong methods.** For each of the 899 questions, a program tries typical mistakes: a lost minus, adding instead of multiplying, a copied number, the longest choice. If one of them gives the right answer, the
question may not show whether somebody understood. Then the check fails, unless a written reason says why this does no harm. 206 questions have such a reason. [How it works](../gate/README.md#wrong-methods)

**Words and symbols.** A lesson may use a word or a symbol only after the lesson that teaches it. The validator checks this from [the list of words](content/WORDS.md). 32 of the 157 words also have an
everyday meaning, such as "function", and may appear earlier.

**The app.** Unit tests cover the logic. Browser tests run in Chromium, Firefox and WebKit, also without a connection and at 320 pixels of width. They include a check that no request goes to another host.

All of this runs on GitHub for every change, and a change that fails cannot be merged.

## What AI reviews

The other 190 of the 899 questions have nothing to calculate, and no program can judge whether an explanation is clear. So AI agents read the lessons in three roles, each without knowing what the others found:

- a **solver** answers every question without seeing the key,
- an **examiner** checks the mathematics, the statements about AI, the pictures and the feedback,
- a **beginner** knows only what earlier lessons taught, and names every word or jump that does not follow.

The [272 records](../gate/reviews/README.md) of these reviews are in the repository. A question counts as reviewed only in the exact form that was read: after any change the check fails until it was read again.

AI reviewers can share the mistakes of the AI that wrote the text. Their agreement is a good sign and not a proof.

## What nobody has checked

- No mathematics teacher has read the course.
- No beginner has taken it from start to end, so nobody knows how well it teaches.
- The app was opened in Safari on a simulated iPhone, never on a real one.
- No real screen reader has been tried. The tests check names, focus and keyboard use.
- No phone with a weak graphics chip and no device with full storage has been tried.

Found a mistake? [CONTRIBUTING.md](../CONTRIBUTING.md) says how to report it.
