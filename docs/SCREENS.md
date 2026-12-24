# Screens and their states

Everything that the redesign has to draw, taken from the code at the end of stage 4. "No such state" is written down on
purpose: all content is part of the app, so only a lesson has to be loaded.

## Parts that appear on several screens

| Part | Where | States |
|---|---|---|
| Bottom navigation (Learn, Book, Symbols, Settings) | All pages except the full-screen ones | Current tab, other tabs. On `/progress` and `/install` no tab is current |
| Notice about saving | At the top of every screen | Hidden; saved progress could not be read; latest progress could not be saved; both |
| Top bar of the player | Lesson, placement test, review | Close button, bar from 0 to 100 %. In a lesson also "Step 3 / 11" |
| Symbol help, a sheet over the page | Opened from a symbol button in a step or in the Book | Closed; open; open without "Goes with" |
| Theme | Everywhere | Same as my device, light, dark |
| Start of the app | Before the first screen | Blank until the saved progress is read, 3 seconds at most. Then the app opens, with the notice if reading failed. Without JavaScript: one sentence |

## Pages with the navigation

### Learn, `/`

| State | What is shown |
|---|---|
| Empty: new learner | Heading, curve at 0, "The first lesson" with *Start* and *I know some maths already*, the map |
| Learning | Curve, "x of y lessons finished", "Your next lesson" with *Start* or *Continue*, the map |
| Something to repeat | The card "Keep it fresh" with 1 to 5 questions, in addition |
| Done: every lesson finished | "You have finished every lesson" instead of the next lesson |
| No lessons in this version | One sentence. Only possible in development |
| Loading, error | No such state, apart from the notice |

The map: eight levels that open and close. The level of the next lesson is open at first. A level shows "x of y". A lesson is
**open** (*Start*), **started** (*Continue*), **done** (check mark, *Practise again*), **skipped** by the placement test
("You can skip this", *Open*), and one of them is **the next one**. Nothing is ever locked.

### Your progress, `/progress`

| State | What is shown |
|---|---|
| Empty | Zeros, "You get the first badge for your first lesson", all badges under "Still to get" |
| Learning | Lessons, level, points and start of the next level, days learned, "Days in a row" only from 2 on, "Your badges", "Still to get" with "3 of 10" |
| After a break | The row of days is not shown. Nothing says that it ended |
| Done: all badges | "Still to get" is gone |
| Loading, error | No such state, apart from the notice |

### Book, `/book`

Chapters with sections. A section is closed or open. An open one has text, formulas, examples, pictures and symbol buttons.
No empty, loading or error state.

### Symbols, `/symbols`

| State | What is shown |
|---|---|
| All symbols | Search field, "104 of 104 symbols", one closed entry each |
| Entry open | Say it, meaning, example, where AI uses it, "Goes with" when there is something |
| Search with results | "3 of 104 symbols" and these |
| Empty: search without result | "No symbol has this name. Try another word." |
| No symbols in this version | One sentence. Only possible in development |

### Settings, `/settings`

| Part | States |
|---|---|
| Colours | One of three is chosen |
| Where you start | First lesson; a chosen lesson, then with *Suggest the first lesson again* |
| Your progress: storage | Nothing said; the browser has agreed to keep the data; the device is almost out of space. Loading: nothing is shown until the browser has answered |
| Restore a backup | Nothing chosen; error: not a backup, damaged, or from a newer version; found: compare and *Replace* or *Keep*; done: "Your progress was restored"; saving failed: the notice at the top |
| Offline and private | Text, link to the install guide |

### Put the app on your phone, `/install`

Guide for iPhone and Android; or, when the app was opened from its icon, "There is nothing left to do".

### Page not found, any other address

One state. A lesson address that does not exist shows the same text without the navigation.

## Full-screen pages

### Lesson, `/lesson/…`

| State | What is shown |
|---|---|
| Loading | "Opening the lesson…" |
| Error | "This lesson is not on your device yet", *Try again*, *All lessons* |
| A step | See below. A lesson opens at the step after the last answer |
| Done | "Lesson finished": curve, right answers, points, new badges (none, one or several), "You can now", "Where AI uses this", the next lesson, *Practise again*, *All lessons*. After the very last lesson: *Back to all lessons* |

**Seven kinds of steps:** story, choice, build from pieces, match pairs, number, slider, find the mistake. Every step has a
heading, a picture and symbol buttons. *Previous step* is missing on the first one. An arrow says that there is more below.

| State of a question | What is shown |
|---|---|
| Nothing entered | The main button is off and says what is missing: "Choose an answer", "Enter a number", "Tap the pieces" |
| Something entered | *Check* |
| Wrong | "Not yet": explanation, easy mix-up, hint. The learner can try again at once |
| Wrong twice or more | Also *Show me the answer* |
| Right | "That’s right" with the reason, *Continue* |
| Answer shown | The right answer is marked, "Here is why", *Continue* |

Special ones: matched pairs carry a number; used pieces are pale; the found mistake shows its correction; a number that uses
"/" explains this key; a slider without a goal is only for playing; in the last lesson, help and hints open only on request.
Fifteen kinds of pictures: see `src/components/visuals`. Some can be dragged, all of them also work with buttons.

### Find your start, `/placement`

| State | What is shown |
|---|---|
| Before | What the test does, *Start the test*, *I start from the beginning* |
| Loading, error | As in a lesson |
| A question | "Topic 2 of 11", *I don’t know this yet*, and the states of a question above |
| Done: nothing passed | "Start at the beginning", the first lesson, *Take the test again* |
| Done: some topics passed | "You can skip some lessons", the list "You know", a lesson to start with, *I start from the beginning*, *Take the test again* |
| Done: all topics passed | The same with all topics, and the first lesson of level 7 |

The answers live only while the page is open. Closing it ends the test and changes nothing.

### Repeat, `/review`

| State | What is shown |
|---|---|
| Empty: no lesson finished yet | "Nothing to repeat now", and when questions come |
| Empty: nothing due | "Nothing to repeat now", and the day of the next question |
| Loading, error | As in a lesson |
| A question | "Question 2 of 5, from …", and the states of a question above |
| Done: all right | "Round finished", "5 of 5 right on the first try", the day of the next question or "There are more questions, whenever you like" |
| Done: some wrong | Also "Worth another look" with links to these lessons |
