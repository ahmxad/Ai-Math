# The new structure

Where everything is, and why. Tested on 2026-12-24 with a clickable skeleton that has no looks, only the real content:
`npx tsx prototypes/skeleton/tap.ts <address> <lessons finished> [goal]`. What it replaces: [AUDIT.md](../archive/AUDIT.md).

## The places

Five places at the bottom of the screen. Search and You are at the top of every page. Inside a lesson there is only the lesson.

| Place | The one question it answers | What is there |
|---|---|---|
| **Today** | What do I do now? | The next lesson, a session of 5, 10 or 20 minutes, my goal and how far it is, what I can do since last week. New learners also see "I know some maths already" |
| **Course** | Where am I in the whole? | The journey: 8 levels, 36 units, 178 lessons, one layer at a time. Also as a plain list, and as the map of ideas. The goals |
| **Practice** | What should I repeat? | Due today, my mistakes, my weak topics, mixed, one topic, find my start |
| **Lab** | What happens if I pull here? | Eight instruments: vectors, matrices, slopes, gradient descent, distributions, softmax, attention, the mini transformer |
| **Library** | What was that again? | Symbols, Book, formula sheet, the research papers, my bookmarks |
| **You** | What have I done, and is it safe? | What I can do in plain words, days and badges, my goal, downloads, backup, settings, installing |

**A level** shows its units. **A unit** has a title, the ordinary words for it ("Fractions and division"), one sentence of purpose, and four to eight lessons.
**A lesson page** says what I will be able to do, how long it takes, its new symbol, what it builds on, what it opens up and where AI uses it.

## Rules that came out of the test

- **The school word stands beside the pretty name, always.** Somebody who looks for "fractions" does not look for "Parts of a whole".
- **"I am stuck" is inside the lesson**, not on a map. It shows the lessons this one rests on: "Learn first" or "Repeat".
- **"I know some maths already" is beside the first Start**, and in Practice as "Find my start".
- **A goal shows one number and the next step.** The whole list waits behind a tap: 80 lessons below each other frighten.
- **A short session says what fits in it.** Five minutes hold one question and the first half of a lesson.
- **Search comes first with lessons**, understands how a symbol looks, and forgives one or two wrong letters in a long word.
- **Only the course has levels.** The rank from points is no longer shown. Points and badges stay saved.
- **"Research papers"**, not "Papers", wherever level 7 is named outside its lessons.

## Taps

Counted from Today. A search counts as one tap to open it and one on the result.

| Task | Taps | Task | Taps |
|---|---|---|---|
| Continue | 2 | How far is the Attention paper? | 1 |
| Start with 5 minutes | 2 | Choose a goal | 3 |
| New, but not a beginner: find my start | 1 | Repeat my mistakes | 2 |
| Find Bayes' rule | 2 | Practise fractions | 3 |
| What does ∇ mean? By "upside-down triangle" | 2 | Play with attention | 2 |
| All lessons in one list | 2 | What works offline? | 2 |
| Look up a formula | 2 | Save my progress | 2 |
| Any lesson, by browsing | 4 | Any lesson, by search or in the list | 2 or 3 |
| I am stuck in a lesson: which earlier one? | 2, from inside the lesson | Dark colours | 2 |

Browsing to a lesson takes four taps: course, level, unit, lesson. The level that I am in will stand open in Course, which makes it three there. Everything else is
within three through search or the list.

## The data

`src/content/course-map.json`, checked by `npm run validate:content`. Lesson files did not change.

- **`parts`**: the 36 units.
- **`needs`**: what each lesson really rests on. `prerequisiteLessonIds` in the lessons is only the teaching order. Two fresh AI reviewers read all 178 lessons against it
  and found gaps in 33 lessons of the first half and 26 of the second, each with a quote. All are closed; one passing mention of the surprise in `how-wrong` stays. The rule for doubt: rather one lesson too many on a path than one missing. The final version was checked by the validator, not by
  another reviewer.
- **`explains`**: signs that a lesson uses in a sense of its own, such as $z$ for a prediction.
- **`goals`**: from zero, with the lesson that reads the paper: LoRA 96, a language model's goal 114, Adam 115, Attention 109, diffusion 117, a reward 118. The whole course has 178.

`src/content/search-words.json` holds other words for lessons, and how each of the 104 symbols looks.

## Built in stage 5D, part 1, and what is open

Built: the Lab, goals, the map of ideas, the notebook of mistakes, downloads, the papers. What each page shows: [../SCREENS.md](../SCREENS.md).

- Not built: weak topics, mixed practice and a sheet of formulas. Left out by the decision of the user on 2026-12-25: sessions of 5, 10 or 20 minutes, notes and sound. Practice by topic and bookmarks were built then.
- The product of two chances that depend on each other is taught only in `word-after-word`, behind the logs. This makes the way to Bayes' rule long.
