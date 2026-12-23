# Requests from the lessons (Claude C)

For Claude B. None blocks the pilot: the current workaround is given with each. Most important first.

## Contract

1. **Say why an answer is right.** `mcq`, `fill-number`, `match-pairs`, `tap-build` and a slider goal show
   only "That's right". Add an optional text, such as `whyCorrect`, and show it where a `spot-error`
   shows its correction. Workaround: see "Decisions" in [PLAN-lessons.md](PLAN-lessons.md).
2. **A slider goal for two parameters.** `goal` names one parameter, so "make the arrow [2, 4]" cannot be
   checked. Workaround: the learner moves only the second number of an arrow.
3. **Arrows that start anywhere.** `vector-plane` arrows all start at zero, so a sum cannot be shown tip
   to tail. Workaround: both arrows and their sum start at zero, and the text describes the two trips.

## App

4. **Draw `fraction`.** Workaround: dots, and labelled marks on a number line.
5. **Fractions on a number line.** Ticks of 1/4 are numbered 0.25, 0.5, 0.75, and a movable ball says "Now
   at 0.75". A beginner has not met decimals. Show fractions, or allow a line without those numbers.
   Workaround: whole ticks, fixed marks with fraction labels.
6. **Decoder buttons for patterns.** A button appears only if the formula contains exactly the `latex` of
   the symbol, so a fraction bar entry for 3/4 is not offered next to 1/2, nor the vector entry
   for [3, 1] next to [4, 3].
7. **Keep a full stop with its formula.** After `$[4, 3]$.` the full stop can wrap to a line of its own,
   because the formula is an inline block. Workaround: the headings where it happened end differently.
   At 320 px a long formula in a `spot-error` line also breaks once the check mark takes its space.
8. **Split the test that plays every step.** `tests/app/curriculum.test.tsx` renders all 36 steps in one
   test with a limit of 5 seconds. It takes 1.2 seconds on a free machine and ran out of time on a busy
   one. It grows with every lesson, so make it one test per lesson or raise the limit.
