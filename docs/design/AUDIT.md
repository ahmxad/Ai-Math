# Audit of the app before the redesign

What confuses a stranger, seen on 2026-12-24 in the app at `9e8f943`, at 390 by 844 px: every page empty, most of them also in the middle of the
course, and a lesson with a right and with a wrong answer. Each point says what the new structure does about it.

## Finding the way

1. **Everything is on one page.** Home shows the course, the next lesson, reviews and 178 lessons in eight folding lists: 3392 px with one level
   open. The Book is 13207 px long, Symbols 8487 px. → One layer at a time: course, level, unit, lesson.
2. **A level is a list of up to 30 lessons without any groups.** Nobody can say where "fractions" end. → 36 named units of four to eight lessons.
3. **A lesson has no page.** A tap starts it. There is no way to see what it is for, what it builds on or how it went last time. → A lesson page.
4. **Search finds only symbols, and only by name.** Whoever does not know the word "nabla" cannot find ∇. "Bayes" finds nothing. → One search for
   everything, with words for how a symbol looks.
5. **"Level" means two things:** a part of the course, and a rank from points ("Level 6", "level 7 starts at 1050"). → Only the course has levels.
   Points stay saved, but no longer make levels.
6. **Progress is hidden behind a small link**, and backup, the start test and installing are all inside Settings. → "You" holds them.
7. **The dependencies are a straight line.** Every lesson names only the one before it, so "how far is that paper?" could not be answered. → `needs` in
   `course-map.json`.
8. **Practice has no place.** The card "Keep it fresh" appears and disappears. There is no way to practise a topic or see old mistakes. → Practice.
9. **The interactive pictures are locked in their lessons.** To play with the mini transformer again, one must remember which lesson had it. → Lab.
10. **"Papers" sounds like newspapers** to a beginner. → "Research papers" wherever the level is named outside its lessons.

## Feeling

11. The first screen says "No maths needed to start", then shows 0 of 178. A frightened beginner sees a mountain. → First visit: do one thing first.
12. The progress page of a new learner is a table of zeros. → It starts with the first thing they can do.
13. The opening page repeats the same welcome on day 100. → Today changes with the learner.
14. All 178 lessons look the same. Nothing tells attention from fractions. → An image for each level and unit, made from its own mathematics.

## Inside a lesson

15. **After a wrong answer the question is gone.** The page scrolls to "17 is 3 · 5 + 2 · 1" while the two lists are out of sight. The explanation and the
    thing it explains must be on the screen together.
16. **The picture does not react.** It could show what 17 did: multiply across. That is where the design can teach.
17. The number pad takes half of the screen, and the answer field stands above it, far from the question.
18. Symbol help is a row of up to 14 buttons under the answer. The symbols in the question itself cannot be tapped.
19. The end of a lesson is a list of cards of equal weight. The new ability, "You can now", is third.
20. Before the first screen the page is empty, up to 3 seconds. Nothing explains the wait.

## What is good and stays

Nothing is locked. Mistakes get a reason, a likely mix-up and a hint. Everything can be done with buttons. The words are plain. The bar and "3 / 10" say
where a lesson is. Closing and coming back continues at the same step.
