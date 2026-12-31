# Screens and their states

Every page of the app, and what it can show. Written from the code at the end of stage 5D, part 1. All content is part of the app, so only a lesson has to be loaded.
Each page has one main thing, set in bold.

## Parts that appear on several screens

| Part | Where | States |
|---|---|---|
| Navigation: Today, Course, Practice, Lab, Library. At the bottom on a phone, on the left from 768 px | All pages except the full-screen ones | Current tab, other tabs. Practice carries the number of questions that are due, 5 at most |
| Top: Back or the name of the app, Search, Progress | The same pages | Back only on pages below another one |
| Notice about saving | At the top of every screen | Hidden; saved progress could not be read; latest progress could not be saved; both |
| Notice about a new version | The pages with the navigation, never in a lesson | Hidden; "Update available" with a button |
| The formula in glass | Today, Course and the pages below it, the end of a lesson. Small on the page of a goal | Whole, or one level, unit or lesson; on the page of a goal only the pieces that it needs. Graphics: automatic, full, simple, no motion |
| Bar of the player | Lesson, placement test, review, repeating mistakes | Close button and progress |
| Symbol sheet | Library, lessons, summaries, bookmarks | Closed; open, with a button for a bookmark |
| Start of the app | Before the first screen | The zero in glass; after a failed load a sentence and *Try again*. Without JavaScript: one sentence |

## Pages with the navigation

| Page | Main thing | States |
|---|---|---|
| Today `/` | **The formula and one button** | New: *Start*, then from the beginning or the placement test. Returning: "Welcome back", *Continue*, with the name of the lesson for screen readers only. Everything finished |
| The large formula `/formula` | **The formula** | My progress; finished. A tap on a part names it and leads to its level |
| Course `/course` | **The formula and the eight levels** | Each level in its own colour: soft before the start, stronger in progress, bright when finished. Below: *Show finished formula*, Goal, Map of ideas, All lessons, and *Download for offline use* until the course is complete |
| Level, unit, lesson `/course/…` | **What is inside, and what it is for** | A level: one button, *Start* or *Continue*, a card with a picture and progress for each unit, the current one marked, and a quiet link to the next level. Lessons: finished, started, optional, open, next. A lesson page shows what it is based on and what it leads to |
| Goal `/course/goals` | **How many lessons are left**, *Continue* | No goal: a choice of six papers or the whole course. With a goal: its lessons behind one tap. Goal reached |
| Map of ideas `/course/map/…` | **One idea**, *Open lesson* | Based on, leads to. A hint when an earlier lesson is not finished |
| All lessons `/course/list` | **The list** | Levels open and close |
| Practice `/practice` | **The number of questions due**, *Start review* | None due: *Continue course*. Below: My mistakes, Placement test, *Practice by topic* with the units of each level |
| Topic `/practice/topic/…` | **Five questions about one unit** | Full screen. From finished lessons, or from all when none is finished. Finished: five more |
| My mistakes `/practice/mistakes` | *Repeat 5 questions* | Empty: *Continue course*. Each entry: the question, my answer, why it was wrong, *Try again*. More than ten: *Show more*. Older entries have no answer |
| Lab `/lab` | **Eight small pictures in four groups** | Arrows and tables: vectors, matrices. Slopes and valleys: slopes, gradient descent. Probability: distributions, softmax. Language models: attention, mini transformer. One line for each |
| Instrument `/lab/…` | **The picture, moved by hand** | Full screen. Moves by itself until the first touch; moved; playing. *What it is*, *Try this*, *In AI*, *Parts* and the lesson: tabs on a phone, a panel at the side on a laptop. A tap on a part of the picture explains it, and the row of part names stays. *Numbers* opens minus and plus. A swipe or the arrows go to the next one |
| Bookmarks `/bookmarks` | **Marked lessons and symbols** | None yet: *Continue course*; the newest first |
| Symbols `/symbols` | **104 symbols** | One tab for each level and one for more, grouped by unit, the last one is remembered; search in all tabs by name, sign or look, with and without results; a sheet with one symbol |
| Summaries `/book`, `/book/…` | **Eight levels**, then all summaries of one, unit by unit | |
| Papers `/papers` | **The six papers** | |
| Progress `/progress` | **Lessons finished, and "You can now"** | New: what will appear here. Badges: earned; next ones behind one tap. Days in a row only from 2 on |
| Settings `/settings` | **Appearance and graphics** | Below: Backup, Downloads, Install app, Placement test, *Reset progress* |
| Backup `/settings/backup` | *Download backup* | Storage: nothing said; kept by the browser; almost full. Restore: error, found, done, saving failed |
| Downloads `/settings/downloads` | *Download for offline use*, with its size | Checking; not complete; downloading with a bar, *Cancel download*; waiting for a connection; checking the files; stopped, with the reason and *Try again*; "Ready to use offline" with *Remove download*, which asks first; this browser cannot store it. For each level: how many lessons are stored |
| Install app `/install` | **The guide** | iPhone and Android; already installed |
| Search `/search` | **The field** | Suggestions; results; none |
| Page not found | *Go to Today* | |

**Reset progress** opens a dialog: what is deleted, what stays, *Download backup*, the word RESET, *Cancel* first. After it: deleted, or could not be deleted.

## Full-screen pages

### Lesson, `/lesson/…`

Loading; error with *Try again*; a step, at first the one after the last answer; finished; level finished, with the results of the whole level.

**Seven kinds of steps:** story, choice, build from pieces, match pairs, number, slider, find the mistake.

| State of a question | What is shown |
|---|---|
| Nothing entered | The main button is off and says what is missing |
| Something entered | *Check answer* |
| Wrong | The reason and a hint. The question stays visible below the bar. *Try again* |
| Wrong twice or more | Also *Show answer* |
| Right, or answer shown | The reason, *Continue* |

Fifteen kinds of pictures: see `src/components/visuals`. Some can be dragged, and all of them also work with buttons.

### Placement test, `/placement`

Before; a question with *I don’t know*; the result with nothing, some or all topics passed. Closing the test changes nothing.

### Review, `/review`, and repeating mistakes, `/repeat`

Nothing due; a question; finished, with the lessons that are worth repeating. A wrong answer puts the question into My mistakes, and a right first answer takes it out.
