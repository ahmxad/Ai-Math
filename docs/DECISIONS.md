# Decisions

Choices that are not obvious from the code, newest last. Each says why, so that it can be revisited.

## From the pilot

- **No decimals in the first lessons.** Every value a learner reads or enters is a whole number or a
  simple fraction, because a beginner has not met decimals yet.
- **Checking a vector sum.** An `AnswerCheck` compares single numbers. A vector [a, b] is written as
  a + b·t, so one `symbolic` check proves both components at once.
- **What a slider moves** is a convention: the parameter ids listed in [PICTURES.md](PICTURES.md).
  A test fails when a lesson uses an id that moves nothing.

## Stage 0, 2026-12-23

- **One owner.** The user closed the separate agents. One session owns every folder and starts its own
  short-lived reviewers. `REQUESTS.md`, `PLAN-app.md` and `PLAN-lessons.md` had no reader left: open
  requests moved to [STATE.md](STATE.md), decisions moved here.
- **The phone test no longer blocks.** The user asked for all stages to continue without waiting
  (no longer so, see "Each level needs approval" below).
  Their feedback takes priority whenever it comes. Nobody may claim that the phone test happened
  before the user says so.
- **`npm run check` runs its parts side by side.** They are independent. It took 73 s in a row and takes
  about 50 s now, with more than 4 GB of memory left on the 16 GB laptop.
- **The pilot lessons will be split.** Each teaches several symbols and skips prerequisites. Stage 1 fixes
  them where they are; Stage 3 moves their parts to levels 0, 2 and 4. Until then their ids may
  change: nothing has been released.

## Stage 1, 2026-12-23

- **Formulas are spoken as words, not as MathML.** Screen readers on phones support MathML unevenly, and
  names of buttons ignore it. `speech.ts` writes one sentence for each formula and validation rejects a
  command it does not know. No real screen reader has been tried yet.
- **The part to drag is an HTML element above the SVG.** Browsers ignored `touch-action` on the SVG part,
  so the page took the finger after one step.
- **`gradient-descent` has no height range in the contract.** It always follows from the curve and the
  `x` range, and a second source could disagree with the picture.
- **A lesson continues after the last answered question.** Reading a step is not saved, so a restart may
  show a few reading steps again. That is a useful reminder, not a loss.
- **The browser tests have their own Vite cache** (`VITE_CACHE_DIR`). Vite allows one dev server for each
  cache, and `npm run dev` may be running.

## Stage 2, 2026-12-23

- **One standard.** `PEDAGOGY.md` became part of [LESSON-STANDARD.md](LESSON-STANDARD.md), so that no rule is
  written down twice.
- **Version 1 of both contracts.** The app was never released, but a browser that tried it may hold
  progress of version 0. It is migrated, and the old data is only replaced by the next successful save.
- **The solver's sheet is compared by a program**, with the same grading code as the app. The session only
  looks at differences.
- **Symbols must be taught before they are used.** Validation enforces it in strict mode, because the pilot
  lessons use symbols that no lesson teaches. It becomes a normal check when level 0 replaces them.

## Stage 3, from 2026-12-23

- **Each lesson is a file of its own**, fetched when it is opened. Only titles are part of the app. The service
  worker stores all of them on the first visit, so offline use does not change. `fetch` is used instead of
  `import()`, because a browser may remember a failed `import()` and never try again.
- **The course has 152 short lessons**, not about 70, because a lesson may bring only one new symbol. A fresh
  review of the map found rules that were used but never taught, such as calculating with decimals.
- **Not every lesson is played in the browser tests.** Playing them all by touch would take far too long. A
  sample that contains every unit, kind of step, picture and way of typing is played with all wrong answers. Every
  step of every lesson is still opened at 320 px. The sample is chosen by `tests/e2e/play.ts`, so new kinds join it.
- **Dividing by a decimal is a lesson of its own** (`how-often-it-fits`). Together with multiplying it was too much.
- **Rules of level 0 are shown with numbers, but checked for all numbers**, because letters come in level 1.
- **Heavy work runs on a phone over USB** (`scripts/remote-run.sh`). It gets a copy without `.git`, so nothing can be
  committed there. The run uses a terminal (`ssh -tt`), because only then do its processes end when the laptop side
  stops. There are two locks: one here for the whole run, one there for a run that lost its connection.
- **Wrong methods are tried by a script and by a list that a fresh AI teacher writes** (`npm run check:methods`). The script alone cannot
  see how a learner reads a picture or guesses by looks. Reviewers alone miss slips: the first run
  found questions that two rounds of review had passed. An exception needs a written reason, so that it can be judged.
- **18 Lean claims are enough until level 4** (the user's decision). Levels 2 and 3 are proved by SymPy alone.
  Level 4 adds six: sum, fixed factor, product, e to the x, log, and the steepest direction.
- **Each level needs approval** (the user's decision, 2026-12-23). After the report of a stage or level the session stops
  and waits. It had started level 3 without asking.
- **The variance is one symbol.** The decoder reads `\sigma^2` as one sign, so that a learner who asks for the variance is
  not sent to the power. The words inside a formula, the events in `P(A, B)` and the bracket after an E are skipped, because
  they only look like the number e, a matrix and a list.
- **Dots in a list are layout, not a symbol.** `\dots` has no entry of its own; the lesson that first uses it says "and so on".
- **Level 4 has 22 lessons, not 14.** The user asked to cover everything that levels 5 and 6 need, and not to squeeze it.
  The limit, a factor, chains of three steps, the slope for a weight, the product rule, the direction of the gradient
  and functions with several inputs got lessons of their own.
- **Whoever finished `slope-of-a-curve` has finished three lessons now:** `slope-between`, `slope-at-a-place` and `derivative`,
  which teach what it taught. Progress version 2 does this. The attempts and answers stay in the record. A lesson that
  was only started is not carried over, because its steps do not exist any more.
- **ReLU at 0, the sigmoid and softmax wait for level 5.** Level 4 gives only the rules that their slopes are made of.
- **The prediction of a small network is called z in level 4**, because p is a chance and y the output of any function.
- **Bayes' rule got a short lesson of its own** (the user's decision), after `word-after-word`. It uses the rule for "both" once in each
  direction. No released id changed; only `drawing` has a new lesson before it, and whoever finished it keeps it.
- **A beginner must have read the final wording too** (the user's decision). `check:reviews` asks for all three reviewers. For the beginner it
  also compares the title, the goals, the last page and the entry of a new symbol, because the beginner reads them.
- **The temperature got a lesson of its own in level 5** (`sharper-or-flatter`), so softmax and temperature do not share one. Level 5 has 18 lessons.
- **A small network is a picture of its own** (`neural-network`): circles for numbers, lines for weights. A weight below zero is dashed, and its
  number stands on the line, so that nothing depends on the colour alone. A bias is only in the text, because it belongs to a circle and not to a line.
- **One sign, two meanings: the decoder looks at what stands behind it.** `\sigma(` is the sigmoid, `\sigma` alone the standard deviation. `\hat{y}`,
  `\mathcal{B}` and softmax are read as one sign each, so that nobody who asks for the prediction is sent to the letter y.
- **From level 5 on, the prediction is ŷ, the right answer y and the loss L**, as in papers. The lessons say once that level 4 called them z, t and f.
- **Backpropagation in level 5 is worked out for single weights**, not for whole tables. The rule for tables is a topic for the Book.

## Level 6, 2026-12-24

- **One mini transformer for the whole level.** It knows five tokens and sentences such as "Mia calls Tom." In this language the second name
  depends on the first one, so attention is really needed, and the same name is followed by a verb or by a full stop, so the place matters too.
- **Its 146 weights are small whole numbers, found by a search and chosen for clear roles, not by training.** The lessons say so.
  Every output of a head and every hidden neuron has a job that can be said in one sentence. Taking away any part makes the loss worse.
- **The picture is live.** A lesson names a text and tables, never numbers. A test compares all tables with a reference from a second program
  (numpy), and another one compares the description of every picture with the model.
- **The norm comes after each addition, as in the first transformer.** So each lesson can add a part behind the others, without changing the
  numbers before it, and level 7 reads the same paper. Most newer models put the norm first; one lesson says so.
- **The vectors for the places come right after the embeddings**, before attention and not after it. Otherwise all numbers of the attention
  lessons would change in the middle of the level.
- **The last table is the embedding table again**, turned: the score of a token is its dot product with the final vector. The first
  transformer does the same, and it needs no new numbers.
- **The picture kind `attention` was removed from the contract.** No lesson used it and the app never drew it.

## Level 7, 2026-12-24

- **The level starts from the papers.** The signs of eight papers were counted in their sources before the first lesson was planned, see
  [PAPER-NOTATION.md](PAPER-NOTATION.md). The planned lesson for $\forall$ was dropped, because none of the papers uses the sign.
- **An equation is a picture kind of its own** (`equation`): the equation, what the letters mean, and the paper with a link. The app loads
  nothing from the link, it only opens it when tapped, and it says that this needs the internet.
- **One equation is broken into lines by hand.** A long equation of a paper does not fit a phone, and a line that scrolls sideways hides its end.
- **In the final review, help waits.** `help` opens only on request, and after a wrong answer the mix-up and the hint wait too. The explanation
  still comes at once: a wrong answer without any reason would teach nothing.
- **Quoted are only equations.** What the letters mean is said in the words of this course, never in sentences of a paper.
- **The final review reads equation (14) of the diffusion paper.** It holds almost every sign of the level, no lesson shows it before, and it is
  no equation about text, so the learner cannot answer from memory.

## Before stage 4, 2026-12-24

- **Sine and cosine come without π and without angles.** A turning wheel gives the wave, and one turn is “about 6.28”. The position formula needs
  only that: waves, fast and slow. Radians appear once, as the setting of a calculator.
- **`memory-of-squares` was split**, and `fair-start` has the correction at the start. No id was renamed. Whoever had finished the old lesson has
  read both parts, so migration 2 → 3 of the progress marks `fair-start` as finished for them.
- **A lesson can name its tables itself** (`namesSymbolIds`). Letters such as A, Z or N mean something only inside level 6. The validator
  accepts them as known only where a lesson says so, and everywhere else a letter keeps its usual meaning.

## Stage 4, 2026-12-24

- **The placement test has no questions of its own.** It names questions that the lessons have, so every one of them went through the gate and is
  proved. Eleven topics with three questions each; two right answers are enough, and a topic ends as soon as its result is clear. The test
  ends at the first topic that was not passed: whoever is new gets two questions, not thirty-three.
- **The result is only a place to start** (`startNodeId`). No lesson counts as finished, and none is locked. After the last lesson the app
  suggests the ones that were skipped. The answers of the test are not saved: it is short, and nothing depends on it.
- **A review is one question of a finished lesson.** `ts-fsrs` plans the day. Its first card follows from the day the lesson was finished, so
  lessons finished before this version come back too, without a migration. No question comes back on the same day. A round has five questions
  at most, and the app never says how many are waiting in all, because a large number would feel like a debt.
- **Points only grow:** 10 for finishing a lesson the first time, 2 for each answer that is right at once, also when practising and repeating.
- **The row of days forgives one day off**, and it is shown only while it goes on. The number of days learned never gets smaller, so the badges
  count those days and not a row.
- **Badges are worked out from the progress**, and written down with their day when they are reached. A badge stays when a later version adds
  lessons to a level.
- **Migration 3 → 4** works out points, level and days from the saved answers, so nobody starts again at zero.
- **No coins, chests or boss battles** (the user's decision). Their fields stay in the contract and in saved progress, always empty: taking them
  out would need a migration and would gain nothing. `validate:content:strict` no longer asks for a boss battle.
- **The iPhone guide says two things that are easy to miss**, both checked on 2026-12-24: an app on the Home Screen has a storage of its own and
  shares nothing with Safari ([web.dev](https://web.dev/articles/storage-for-the-web), WebKit bug 181849), and Safari's limit of seven days without
  a visit does not hold for it. The steps follow iOS 26. Nobody has tried them on a real iPhone.
- **The navigation keeps four tabs.** Progress is opened from the first page and from the end of a lesson, the install guide
  from the settings, and the placement test from both the first page and the settings.

## Stage 5A, 2026-12-24

- **The order of teaching and what a lesson rests on are two things.** `prerequisiteLessonIds` stays the order, because saved progress and the tests know
  it. `needs` in `course-map.json` says what a lesson really uses, so that a goal can leave lessons out. In doubt a lesson is kept: one lesson too many
  costs eight minutes, one missing costs the learner's trust.
- **A unit has two names**: one that says what happens in it, and the ordinary words that people look for. The test with a stranger showed that the first alone
  hides "fractions" and "vectors".
- **In code, `Unit` is still what learners call a level.** The new thing between level and lesson is `CoursePart`. Renaming released ids is forbidden.
- **A sign can be explained where it stands** (`explains`). Without this, one letter such as ε pulled most of level 6 into four goals.
- **Points no longer make a "level".** The word belongs to the course. The points stay saved.

Structure and test results: [design/STRUCTURE.md](design/STRUCTURE.md).

## Stage 5B, 2026-12-24

- **Prototypes are plain TypeScript and WebGL, without a library.** A direction must show what is possible on the user's phone, and a 3D library would have been the
  largest file of the app. No dependency was added.
- **Speed is measured in the Chrome of the user's phone**, over USB, not in a simulated one. The script fails when a page throws an error, because an empty page
  is always fast.
- **Contrast is measured against the pixels behind the words.** Over a moving picture the colours in the CSS say nothing.
- **Light is the look of the app.** The user's choice, after the three were open on their phone. Cloth had been recommended. The user gave no reason.
- **The three share no layout on purpose.** The reviewers called the first nine "the same app with a different picture in the hole".

## Stage 5C, night of 2026-12-24 to 25

Decided while the user slept, always the braver choice that can be undone. All of it is on the branch `stage-5c`.

**The place**

- **The slice is in `src`, not in a prototype.** It works with real progress, all 178 lessons and all 36 units, so nothing has to be built twice.
- **One idea at every distance: the right place to stand.** Each piece hangs at its own depth. From one spot the lit pieces stand exactly at their place in the formula; from
  anywhere else they are a cloud. Every page has such a spot, and changing pages is a flight to it. `src/world/space.ts` has the calculation, and a test proves it.
- **Each level owns the part of the formula that it teaches:** Numbers the root and the fraction bar, Functions the brackets, Vectors K and T, Chance d with k, Change "max",
  Learning "soft", Attention Q, Papers V. A mathematician (AI) checked the sentences. "max" is the weakest link: slopes do not make softmax, they train what goes into it.
- **A lit piece is a step that was done.** It is worked out from the saved progress. Nothing about the glass is saved, so there is no migration.
- **The pages are `/`, `/course`, `/course/<level>`, `/course/<level>/<unit>`, `/course/<level>/<unit>/<lesson>` and `/course/list`.** `/lesson/<id>` stays the player, so old links work.
  Lab is stage D. Search and You are on top of every page.
- **On the first day nobody sees the formula written out.** A beginner (AI) would have closed the app there: "This is the maths I failed."

**The look**

- **Night is the default** for everybody who has not chosen. Day and "Same as my device" are choices. Who had chosen before keeps the choice.
- **Colours are the colours of heat**, from ember to white to ice to violet, because a level that comes later burns hotter. No rainbow from left to right.
- **Night adds light, day takes it away.** At night the glass burns and colours the dark behind it. By day the sun shines through it and it throws coloured shadows on plaster.
- **The sky is light folded by glass** and not a photograph of a nebula. The first version was one, and the art director (AI) called it stock wallpaper.
- **The creature is the lamp, and the plain lamp is gone.** It has one body from the mathematics of each level and it is the button that starts the next lesson. The lamp of the
  prototype said nothing about where one is. It can still be seen in `prototypes/worlds/light.ts`.
- **The eyes are two dark drops of glass.** White eyes looked stuck on.
- **Everything that can be pressed has cut corners** (`corner-shape: bevel`). Browsers without it draw round ones.

**Light that teaches**

- **Only sums of products got a picture of light:** rods and their shadow on a ruler, 20 questions in the course. It works below zero: [2, −1, 4] · [3, 5, −2] ends at −7. Everything else keeps
  its clear picture. No lesson was bent to fit the idea.
- **2 · 5 is two rods of 5**, because lesson `groups` teaches that the first number counts the groups. The first version had it the other way round.
- **A right answer throws its colour on the page for one second**, and its piece flies to its place above. This is the only spectacle inside a lesson.

**Weak phones**

- **All 1840 pieces stay at every level of graphics**, because each of them is a step of the learner. "Fewer pieces" in Simple means a third of the dust. Simple also has no refraction and no glow,
  half the resolution, and 30 frames a second.
- **Still is the ground floor.** The finished picture is painted first, on every device. Live glass fades in above it, and when WebGL is missing or crashes the picture is simply there.
- **Automatic goes up once and comes down for the day.** It starts simple and looks at 36 real frames. When Full is too slow it first draws fewer pixels, then goes back to Simple and does not try
  again until tomorrow or until "Automatic" is chosen again. Heat shows itself as slow frames; a browser tells no temperature.
- **When nothing moves, nothing is drawn.** The creature falls asleep after 14 seconds.

**First load**

- **Loose glass gathers into a 0**, because the course starts from zero, and it gathers by the bytes that have really arrived. `vite.config.ts` writes the files and their sizes into `index.html`.
- **Browser tests run at Still**, because the test browser computes live glass on the processor. `graphics.spec.ts` goes through every level, a crash and a browser without WebGL.

**What the second and third version changed**

- **Unlit glass stays near its letter.** The user asked for a scattered nebula at the start; two reviewers saw only rubble. Now 12 of 100 pieces are far out and the others tremble around their place, so the
  formula can be guessed from the first day. The numbers are in `spread()` in `src/world/space.ts` and in `light()` in `world.ts`: larger ones bring the nebula back.
- **The formula burns only at the end.** Heat is the finished share to the power of five: hardly anything for a long time, then everything in the last level. "Show me the finished picture" on Today shows it to anybody.
- **At the end of each lesson a ring of fire runs outwards from its pieces**, once for each distance to which the view flies back.
- **"Try again" instead of "Check" after a wrong answer.** It leads back to the question. The same wrong answer can no longer be checked twice, so "Show me the answer" comes after two real tries.
- **The first load never lies over a page**, and on later visits it is left out.
- **The shaders are built beside the page.** Before that the page froze for about three seconds on the laptop. The longest pause is now 0.1 s, and 0.3 s with the processor slowed four times.
- **Tried and rejected:** the soft light of the learner's own letter on top of Practice, Settings and Library, an idea of the art director. It looked like a stain. These pages stay plain.
- **Not taken from the reviews:** new names for levels and units ("Lists and tables of numbers"). Lesson texts and titles are frozen; the proposals are worth a look when they are opened again.

**What the fourth version changed**, after a review of the code and two more fresh reviewers (AI)

- **Today begins as a galaxy** in the order of the course: the first step in the middle, the last papers far outside. Lit pieces leave it for their place in the formula, and after a quarter of the course the
  galaxy is gone. This brings back the nebula that the user asked for, and the beginner is no longer met by a formula. The course page shows the formula from the first day, because there a finger must find its part.
  The numbers: `galaxyAt()` in `src/world/space.ts` and `gather()` in `world.ts`.
- **Unlit glass is clear**, with its colour only in the sides. Before that it was tinted all through and looked like olive plastic.
- **A letter is lit as one body.** `edges()` in `space.ts` works out how near each piece is to the edge of its letter, so upper edges catch light and lower ones lie in the shade. Every pane is cut from another
  depth of the same colour. Without these two the finished formula looked like felt from far away.
- **The creature is built ten times faster:** 0.6 s instead of 6.2 s on the laptop. The compiler had copied all eight bodies to ten places. The loops with `min(STEPS,0)` in `creature.ts` prevent that. Do not "simplify" them.
- **Every piece has a back now.** Before, a piece that had turned away was an open shell, which several reviewers called resin or debris. Lit glass has its own light behind it, so it stands out also where the lamp is far away.
- **After a wrong answer the field and the number keys are away until "Try again"**, so that question, picture and explanation fit on one screen. The words below the shadow say what is drawn: "2 · 5: the shadow goes to 10. Now −3 · 2."
- **Looking at a step of a finished lesson through its piece of glass writes nothing down.** Before, one right answer counted as a whole new round.
- **The app stores itself for offline use only after the first page is there**, so the two do not compete for a slow connection. After a failed first load "Try again" loads the page anew, because the old page can
  ask for files that a new version no longer has.
- **The course page says what the formula is for** on the first day: with it, an AI like ChatGPT finds out which words matter to each other. "softmax" itself is not explained there, it is the end of the course.
- **Not taken from the reviews:** a white key light from one side for the finished formula, and a smaller picture on the page about a lesson.

### After the first judgement of the user, 2026-12-25

- **The formula on Today is complete from the first day.** This takes back "Today begins as a galaxy". The user could not read the scattered pieces. The galaxy is now the background.
- **Unfinished letters are matt and calm from far away.** Clear glass showed the sky and the dust behind it, and the edges of the letters got lost. Close up they are still glass.
- **The painted and the live picture share their tones.** Both take the same numbers for tone, light and ground, so nothing changes colour when the live glass appears.
- **Still paints pieces of the same tone in one go, after the page is shown.** Before, it was slower than Full.
- **Standard words for the units**, such as "Fractions" and "Derivatives". Titles of lessons and all ids stay, because lessons are frozen.
- **The feedback has no label before the reason.** "Possible reason: You may have ..." says the same thing twice, in 890 questions.
- **The Graphics setting "Still" is called "No motion".** The code and the documents keep the short name.
- **The level is still called "Chance"**, although a reviewer (AI) asked for "Probability": all lessons use the word chance, and the first unit of the level is called Probability.
- **The texts of the symbol help are unchanged.** They belong to lessons, and the user opened only three of them.

## Small fixes after the approval of 5C, 2026-12-25

- **Today is one sentence and one button.** What it said before has a place elsewhere: the goal of the lesson on the page of the lesson, reviews in Practice, the text about the formula on `/formula`. The
  notice about AI assistance stands where a new learner chooses how to start, and in Settings.
- **The number on the tab Practice is one round, 5 at most.** A larger number would look like a debt.
- **`/formula` is a page and not a dialog**, so that the back button of the phone closes it. The glass turns under a finger, so a tap that moved more than 8 pixels opens nothing.
- **A reset saves an empty progress instead of deleting the database.** A second tab can go on working. That tab gets a message (`BroadcastChannel`) and forgets what it holds, above all answers that
  could not be saved before. A lesson that is open there goes on, and what is finished after the reset counts from zero.
- **The word RESET must be typed in capitals, exactly.** The first focus is on Cancel, and Enter in the field does nothing.
- **Theme and graphics stay after a reset**, because they belong to the device and not to the learning.
- **A new step takes a new id, and the first half keeps the old one**, so saved answers still fit.

## Stage 5D, part 1, 2026-12-25

- **Progress has version 5: a goal and a notebook of mistakes.** The notebook keeps the first wrong answer as text and the reason that the app gave. Older progress gets its notebook from the saved answers. It
  knows which questions were wrong, but not what was answered.
- **A question leaves the notebook after a right first answer**, wherever that happens: in the notebook, in a review or in the lesson. A wrong one waits for the next round, so a round always ends.
- **A goal changes only what is suggested next.** It locks nothing, and after the goal the course goes on. The way is everything that the lesson about the paper is based on.
- **The map of ideas shows one idea and its neighbours.** 178 points with all lines cannot be read on a phone. The whole way is highlighted in the formula instead.
- **The Lab opens with an instrument and not with a menu.** The picture comes first, then the explanation, so that both fit a small phone. It uses the pictures of the lessons and counts nothing.
- **Downloads look at what is really stored**, and do not trust a saved note. The whole app is about 4 MB on the device, so single levels cannot be removed: it would save very little and could break a lesson offline.
- **Backup has its own page.** Settings starts with the formula, which shows at once what a choice of appearance or graphics does. *Reset progress* stays in Settings.
- **The library opens with the symbols**, because looking one up is its most common use. Summaries are one page for each level, because most of them are only a few lines.
- **A new version waits for the learner.** The app shows "Update available" outside lessons and never reloads by itself. Another tab in a lesson goes on undisturbed.
- **After a wrong answer the question stays below the bar** while the page scrolls to the reason.
- **The levels have standard names**, their ids are the old ones. This takes back "The level is still called Chance".

## Stage 5D, part 1, after the judgement of the user, 2026-12-25

- **Left out: notes, sound and short sessions.** The user's decision. Practice by topic and bookmarks were built instead.
- **Practice by topic asks about finished lessons first.** If no lesson of the unit is finished, it takes questions from all of them, because practice is never blocked. A round changes no review dates and no lesson,
  only the notebook of mistakes.
- **Progress has version 6: bookmarks.** One list for lessons and symbols, the newest first. It is part of every backup, and a reset deletes it.
- **The Lab shows all eight instruments, and each one fills the screen.** This takes back "The Lab opens with an instrument and not with a menu". The picture itself is the control. The exact values with minus and plus are behind
  "Numbers", and what an instrument means is behind "How it works", so that at most two sentences are visible.
- **An instrument moves by itself once, until the first touch.** With "No motion", or when the device asks for less motion, it does not, and everything runs in whole steps. What it says always fits what it shows at that moment.
- **The Lab shows its own small sentence and made-up scores in Attention, and says so.** Its last word can be changed, and then “they” looks at another noun. The mini transformer is the one of level 6, with its real numbers.
- **Five instruments were changed after two reviewers would not show them to a friend.** The point on the curve leaves its slopes behind as dots. Each Play adds 100 numbers to the pile below the bell, up to 500. The words of the sentence can be
  changed in Attention and in the mini transformer. Vectors shows that the shadow times the length of $v$ is the dot product. The four shares of Softmax are plain text, because the fonts for formulas load later.
- **On a screen less than 480 px high the Lab scrolls.** This is a phone on its side, or a laptop at 200 %. Everywhere else an instrument fits without scrolling.
- **"No motion" in the settings now stops all motion of the app**, as the setting of the device does.
- **The large formula stands only on Today and Course**, on the pages below Course and at the end of a lesson, where a piece lights up. Practice, Search, Settings and the map of ideas have none, so that their own content comes first. The page about
  a goal shows only the pieces that the goal needs. This takes back "Settings starts with the formula".
- **Wide screens have their own layout.** From 768 px the tabs stand on the left, and pages use two to four columns. From 1024 px a lesson shows the picture on the left and the question on the right, and the page about a lesson keeps its glass in
  view while the text scrolls. Long texts stay narrow, because long lines are hard to read.
- **The download was measured in two ways before.** "2.06 MB" was what is sent over the network, and "about 7.5 MB" was the size of the folder with files that no browser asks for. Now both numbers are always named. Fonts that nothing uses, old font formats
  and the spaces in the lesson files are left out of the build.

## Stage 5D, part 2: level 0 in the approved style, 2026-12-25

- **Only texts changed.** Numbers, answers, the choices with formulas, pictures and ids are the same. One crowded screen was split in *A part of something*: it has 12 steps now, and the new one is `step.top-and-bottom`.
- **"Negative number" is the word for a number below zero** from *Steps to the left* on. "Below zero" stays where the place on the line is meant.
- **A part is divided, not cut.** This also applies to the descriptions of the pictures. "Small number" stays the word for the raised number of a power, because the later levels use it too.
- **Feedback does not say "only the minus sign is missing".** In a question about a number, that is the answer. The text names the mistake instead.
- **The help for the dot and the brackets says which meanings come in later lessons.** Two beginners met vectors and functions there and were afraid of them.
- **The summaries in the Library are still in the old style.** They were not part of the order.
- **"About 70 words" may be up to 75** when a shorter text would lose its reason. This is the case on 15 of 133 screens.
- **One choice in words changed:** "The square root of negative four", not "minus four". The course teaches "negative" for the number, and two beginners stumbled over it. The right answer is the same.
- **People chose the rule that the order does not matter for negative numbers too**, and the lesson says so. "Negative two groups" cannot be counted, and a beginner did not believe the rule without a reason.
- **A hint must be true for every row that it sends the learner to.** "Is the first number further to the right?" made 4 ≥ 4 look false.
- **The reviews stop when a round finds nothing above Low.** Every change needs a solver, an examiner and a beginner again, so the last four Low findings of a beginner stay open. They are in [STATE.md](STATE.md).
- **Pictures stayed as they were**, also the twelve dots in rows of five in *A part of something*. The order was to change texts.

## Stage 5E, 2026-12-25

The order of the user, with what was decided on the way.

- **One working branch.** There is `main` and at most one working branch. After the user approves a stage it is merged, `main` is pushed and the branch is deleted.
- **Level 0 is approved** after the fixes of this stage. Level 1 has not started. The formula on Today and the look of the Lab stay.
- **The finger moves the picture itself, and not a number that the picture then follows.** Before, each move rounded to steps of 0.1, stuck to whole numbers and started a new glide, and a glide that has just started
  does not move yet. So the ball stood still in 9 of 10 frames, although the phone drew 118 frames a second. Now the ball is exactly below the finger, and it goes to the nearest step when the finger lets go.
- **While something moves, words and formulas are written at most ten times a second.** They cost more than the picture, and nobody can read faster.
- **What never moves in an instrument has a layer of its own**, and a grid has only the lines that can be seen.

### The Lab

- Every instrument has the same four texts in the same place: what it is, a task, where AI uses it and the names of the parts, and then its lesson. On a phone one of them is open at a time and "What it is" is open first. On a laptop all of them stand in the panel on the right. This replaces the earlier limit of two sentences. "How it works" was removed, because the four texts and the lesson say the same.
- A tap on a part of the picture explains it, and everything else in the picture steps back, except the words, which must stay readable. On a phone the row of part names stays, so that the next one is one tap away. The short names in the picture are buttons. The other parts are named in the list, which shows the same line or shape beside each name.
- The texts above and below a picture have a fixed height. Without it, the picture moved under the finger when a sentence became longer.
- The instruments stand in four groups: Arrows and tables, Slopes and valleys, Probability, Language models. The Lab page is now longer than one screen of a phone, because each tile says what it shows.
- Below 624 px of height the picture keeps its size and the page of the instrument scrolls.

### Themes of the levels, level page, symbols, Today

- Each level has a light of its own, `--color-theme-1` to `-8`. It is the colour of its glass, with two changes: the red of level 0 became a ruby, and the green of level 4 a yellow lime, so that no theme looks like a wrong or a right answer. The glass itself keeps its colours. The light lies only on backgrounds, borders, small pictures and progress bars. Buttons, answers and feedback keep their own colours, and feedback always has an icon and words.
- On Course, `--done` (0 to 1) makes a row brighter with every finished lesson. The same is always written as a number, so nothing depends on the colour.
- A level page has one filled button, Start or Continue, which opens the first unfinished lesson of this level. When the level is finished, it continues with the course. The ways to the other levels are plain links.
- Each of the 36 units has a small drawing of what it teaches (`TopicPicture.tsx`).
- The symbols have one tab for each level, because that is the order in which the learner meets them, and six symbols that no lesson introduces are under More. The last tab is kept in `localStorage`, like the choice of colours, and is not part of the progress.
- "0 of 178 finished" together with "Continue: lesson 2" cannot come from one device: both read the same progress, no goal leads past lesson 1, and no start of the placement test is lesson 2. A test now goes through every number of finished lessons and every goal. After a placement test, Continue starts at the chosen lesson on purpose.

### Level 0

- **The real words are taught where the idea first appears**, and used from then on: *subtracting* with the minus sign, *denominator* and *numerator* with the first fraction, *base* and *exponent* with the first power. The user asked for four words. *Base* came along, because "the large number must not be zero" is as wrong as "a small number makes the result small". The logarithm in level 1 now uses the known word instead of teaching it again.
- **Levels 1 to 7 changed in only four texts**, where they taught one of these words again or called an exponent a "small number". They still say "the number on top" and "take away", which is right and easy to read. Each level gets the new words when it is rewritten, because every changed question needs the whole gate.
- **The reason in a feedback may be left out** (`misconception`). Many of them were guesses, such as "It is easy to miscount", or said the explanation again. 111 are left out in level 0. The explanation and the hint always stay.
- The lessons have plain titles, such as Fractions or Division. Ids are the same. The other titles of level 0 were plain already.
- The dots of two questions stood in rows of five, which suggested groups of five. They now stand in two equal rows. The sharing question had the same picture, so it changed too. The content says it with `perRow`.
- The screen of Fractions that taught four words at once became two, with a new step `step.names-of-numbers`. The other ids are the same.
- On a wide screen the tabs come before the page for the keyboard and for screen readers, as the eye finds them. On a phone they come after it.

### After the reviewers

- **The dot product is shown as right times right plus up times up**, and not as shadow times length. A beginner could check neither of the two lengths. The shadow is still explained as a part of the picture.
- **The two heads of the mini transformer are called left lines and right lines**, with the colour in brackets, because the colours alone look alike to some people. The words "above 0" and "below 0" are no buttons: there is no room for 44 pixels, and a tap on a square says the same.
- **The page of a finished level says "Continue with level N"**, because "Continue" opened a lesson of another level without a warning. On Course the level of the learner has the words "Current level".
- **The search of the symbols uses the same words and signs as the search of the whole app**: σ, √, "spread" and "slope" find something. A single letter must begin a word.
- **Letters of 150 % and more on a phone:** an instrument scrolls, its rows wrap and its picture has a fixed height. Only the names inside a picture and in the bottom bar have a largest size, because their places do not grow.
- **In forced colours the glass is not shown.** It reads the colours of the page, and there they are not ours.
- **Pages that were black in pictures** came from the tool that takes them: with several tabs at once, half of the pictures were taken before the first drawing, also with the old build. With one tab it was 0 of 66.

## Release, from 2026-12-27

- **The design and the features are final** (the user's decision). From now on only bugs, accessibility and speed are changed.
- **There will be no textbook** (the user's decision). Stage 6 is dropped. The summaries in the Library stay.
- **The two `authoring-tools` branches are tags now**, `archive/authoring-tools` and `archive/authoring-tools-clean`. Both hold the same files. Only the clean one is on GitHub: the history of the other one
  has 65 MB of screenshots, which nobody could remove from there again. It stays only on this laptop and is never pushed (the user's decision of 2026-12-28).
- **The address <https://ahmxad.github.io/Ai-Math/> is final** (the user's decision of 2026-12-28). Saved progress belongs to an address, so another one would start empty.
- **The first screen draws no glass on a later visit.** It is hidden then, but drawing it kept WebKit without a graphics chip so busy that the app could not start. On a device that draws slowly it pauses after each picture.
- **A start that is stuck is tried again once by itself**, after about 10 seconds without any progress, then there is a message and "Try again". Every byte that arrives counts as progress, so a slow download goes on. A note in
  `sessionStorage` prevents an endless reload; where it cannot be saved, nothing reloads by itself. When all files are here, the limit is 10 seconds plus the time of the download, because the browser may fetch a file again.
  An update that waits is used for the new try. Saved progress is never touched.
- **A hint may end at a first step, but not at another listed wrong answer without saying that a step is left.** Only hints that broke this were changed. Hints that are only vague stay.
- **Levels 1 to 7 use the words of Level 0**: subtract, numerator, denominator, base and exponent, in lessons, feedback, symbol help and the summaries of the Library. Only these words changed, and what grammar needs.
  "Take away" stays where nothing is subtracted, such as a square that takes the root away, and "small number" stays for an index, which is no exponent.
- **GitHub Pages gets the app twice:** `404.html` is a copy of `index.html`, so a direct link opens the app before anything is stored on the device. GitHub sends it with the status 404. The learner sees no difference,
  but a search engine would not list these pages.
- **Publishing starts by hand only.** `.github/workflows/pages.yml` has no `push` trigger, works only on `main`, and its actions are fixed to exact commits. It checks types and content, but not the browser tests: those run here before.
- **The build has no preload hints** (`modulePreload: false`). The script of the first load fetches the same files itself, and WebKit warned about the second request.
- **Firefox and WebKit are part of `npm run test:e2e`.** Playwright cannot tap in the installed Firefox, so the tests use the mouse there. WebKit on Linux is the engine of Safari, but it is not a real iPhone.
- **The licences of all bundled packages ship with the app**, in `licenses/`. Vite writes the list with every build. The one of Workbox is a file of its own, because Vite does not see that package.

## Download for offline use, from 2026-12-28

**An exception to "the design and the features are final", ordered by the user.** Before, the app stored the whole course by itself and promised offline use too early.

- **The first visit stores the app and nothing else.** The course is 191 files with 0.98 MB, packed: 178 lessons, the fonts of the formulas and the pictures of the sky and the creature. `isCourseFile` in `src/services/course-files.ts` draws the line.
- **The service worker is our own file**, `src/sw.ts`, with Workbox for the app itself. The generated one can only store everything or nothing.
- **An opened lesson also stores all fonts of the formulas**, about 135 KB once, because a later step may need one of them.
- **The page downloads, not the service worker.** Only so can the bar count bytes that have really arrived, and only so does it work the same in Safari. The price: a closed app does not download. It goes on at the next start.
- **It continues with whole files, not in the middle of one.** The largest one has 70 KB.
- **"Ready to use offline" needs three things:** every file is there, every file has the size that the build wrote down in `course.json`, and the app itself is stored. At every later start only the names are compared, which costs nothing.
- **The size on the button is what is sent**, packed. The storage it takes is about three times as much, so Downloads names both.
- **A full device gets its room back:** the files of this download are deleted again, because saved progress needs room too. Lessons that were stored before stay. It does not start again by itself.
- **Cancel keeps what has arrived.** The button then shows the smaller rest.
- **"Remove download" deletes all lessons, also the opened ones.** Nobody can tell afterwards why a lesson was stored. Fonts and pictures stay, they belong to the app too. Progress is in another storage and is not touched.
- **An update is offered only when it is complete:** the new service worker first copies what the learner has and downloads only changed files. If one is missing, it is not installed, and the old version stays whole. Whoever has the
  version from before this change has the whole course, and keeps it.
- **The offer counts as made when it was shown.** Where that cannot be saved, nobody is asked. On an iPhone, Safari and the installed app have separate storage, so it can come once in each.
- **WebKit showed the old page after an update**, for an address that was open before, for up to ten minutes: GitHub lets browsers keep a page that long. Offline that was a blank page. Now the service worker sends the page with `no-cache`.
- **The offer names the storage too** (the user's wish of 2026-12-28): the size on the button is what is sent, and the course takes about three times as much on the device.
- **The browser tests ignore no message in general** (the user's wish of 2026-12-28). `allowed` in `tests/e2e/test.ts` is empty, and a test puts in only what it causes itself, with the reason. What was ignored before had these causes:
  - *Firefox, "scroll-linked positioning":* our own code moved the painted picture inside the scroll event. Now it does so in the frame that follows at once, which looks the same.
  - *Firefox, "A ServiceWorker intercepted the request", and WebKit, "Context is stopped":* a test left a page that was still loading. Now Firefox and WebKit first wait until nothing loads any more, so a file that really cannot be loaded fails the test.
  - *Failed requests in the tests that break something:* the test server remembers which files it harmed, and only messages about these files are allowed. An uncaught error never is.
  - *"404" on the copy of GitHub Pages:* only for addresses of the app without a dot, never for a file. *"GPU stall":* Chromium about live glass without a graphics chip, only in the tests that ask for it.
  - `start.spec.ts` still does not look at messages at all: it blocks, slows and removes the files of the start itself.
- **GitHub:** the working branch is pushed after every finished step, as a backup. Merging into `main` needs one approval for each stage, publishing always needs its own, and nothing is ever force-pushed.
- **WebKit asks the computer whether there is a connection**, also for a page from the same computer. When the laptop has no Wi-Fi, WebKit tests fail with "You are offline". Then run them on the phone, and do not search for a fault in the app.

## Final stage, from 2026-12-28

- **GitHub runs all tests, in 17 jobs side by side.** The job "All tests" looks at the results of the others and always runs, because GitHub counts a skipped job as passed. The rule for `main` and the workflow that publishes ask only for
  this one name.
- **A push and a pull request of the same branch are both tested.** The second one tests the branch merged into `main`, which is what will be published.
- **One script takes all pictures**, `scripts/look.ts`. It replaces `screenshots.ts` and the private `.look.ts`.
- **Two scripts that measure the speed on the phone moved from `tools/` to `scripts/`.** The rest of `tools/` is not used any more. It is only on the laptop, Git ignores it, and it can be deleted: the scripts that wrote the lessons are in the tag
  `archive/authoring-tools-clean`, and running them today would undo later corrections.
- **A wide screen has a stage.** From 1024 px, the picture stands in a panel on the left that has the height of the screen and never moves. The question stays at the top of the right column, and the answers and the feedback pass below it.
  What explains an answer, such as the rods of light, stands with the picture. Before, the phone layout was only spread out. The whole page scrolls, not a part of it, so that wheel, keyboard and screen readers work as everywhere.
- **Tables and short equations are enlarged on the stage**, because they are written signs without a size of their own. From 1600 px, the letters grow too.
- **A question may have no picture.** Then a wide screen has one column in the middle. An explanation and a slider always have a picture.
- **The pictures behind the pages cannot stop the start.** With automatic colours only the pictures of one theme were stored, so the app did not open without a connection after the theme had changed. A test does this now.
- **Tests wait until something is saved, not only until it is shown.** The app shows a change at once and writes it a moment later. Only a test closes a page in between.
- **Firefox gets a virtual screen on GitHub** (`xvfb-run`), because it refuses WebGL without one.
- **One wide sky for every screen**, 2250 pixels instead of 900. It is 24 KB larger at night and 11 KB by day. A second picture only for wide screens would have saved that, but then a tablet that is turned
  without a connection has the wrong one.
- **The app always tries to load**, and the result decides what it says. `navigator.onLine` is only a hint for what comes after a failure: wait, or try again at once. It also keeps the offer of the download away. The service worker answers with
  504 when nobody answered, and the page then says "No connection".
- **"Next lesson" goes on from the finished lesson.** With a goal it stays on the way to the goal, but only when the lesson belongs to it. At the end of the course it comes back to what was skipped. Today keeps its rule.
- **A button for a symbol has two parts, the sign and its name.** The question mark is gone.
- **A new word is bold where a lesson explains it**, as in a textbook: `**word**` in the file, `<dfn>` in the app. `npm run validate:content` checks that each word of [WORDS.md](WORDS.md) is bold in its lesson, and that nothing else is.
- **The browser tests that go offline also stop the server.** Playwright's `setOffline` does not reach the service worker of Firefox.
- **The rods of a sum of products appear only when they explain an answer.** Before the first answer, they were an empty number line below the keys.
- **A button for a symbol shows it as it looks in the step**: a matrix is an $A$ here and a $W$ there. This holds for single letters.
- **The version is the commit and its day**, such as "1a2b3c4, 28 December 2026". Nobody can forget to raise it, and a report names the exact code.
- **"Report a mistake" opens GitHub in a new tab**, filled in with the lesson, the step and the version. It needs an account there. The app itself sends nothing.
- **The pictures for a shared link and for installing are photographs of the app**, made by `scripts/make-pictures.ts`. They are not stored for offline use. Make them again when the look or these lessons change.
- **Ids, numbers and answers of old questions stay**, with three exceptions: a question where a wrong method gives the right answer, a goal that no question practises, and a question that repeats another one. These get other numbers or a new question with a new id.
- **Words of Level 5 come in steps.** A change of the weights is a "move" until `now-and-next` teaches **update**. A training step is the gradient and the update together. The right answer is the **target** from `prediction` on. "Token" and
  "language model" come only in Level 6.
- **In the backward pass, a slope arrives.** The course never calls it a signal, and never calls ReLU a gate, because a learner would take these for new words.
- **"Read it aloud:" everywhere.** Until 2026-12-31, Levels 1 and 2 said "You say:" in most places. An editor (AI) who read one lesson of each unit in a row noticed the change, and for somebody with little English "You say" is not clearly an instruction. A minus before a sum is read "minus the sum".
- **Level 0 does not guess any more.** "Perhaps you ..." and "You may have ..." stood in 52 places of its feedback and nowhere later. Now it calculates the slip, as the other levels do.
- **The last page brings a new example.** In 26 lessons it repeated the numbers that the learner had just used. The explanation stays, because Course shows it too.
- **Papers have second names for things that the course teaches.** A reader (AI) who knew only our words opened the eight papers and missed about twenty. Each is now said once, in one sentence, where the thing is taught (`docs/WORDS.md`, "Second names"). Two gaps were larger and got a step and a question: how to read an integral (`under-the-e`), and the normal distribution of a vector (`bold-letters`).
- **A review counts for the commit that the reviewer read.** What changed later stays missing until the last sweep, also after a small change.
- **A slope of −1.125 is shown as −1.13.** `slopeAt` rounds away the error of the computer before the number is shortened.
- **A formula has one form, and the screen decides about its lines.** The file gives the lines for a phone. `formulasOf` finds out which lines belong to one formula: a line of its own compares something. A laptop joins these lines again, and a phone moves the later ones in.
- **On a laptop, written signs grow and drawings do not.** An art director (AI) found formulas of 130 pixels in panels of 684. A formula now grows until it fills a good part of its panel, but only as long as it stays on one line.
- **The mean on a number line is a triangle below it** (`isMean`), because a dot looked like one more number of the list.
- **A summary has the units of its level as headings and links.** Before, 21 texts of the same look stood below each other.
- **A formula read aloud says where a fraction and a power end**, but only where somebody who listens could take it for another formula: "open bracket 4 plus 1 close bracket over 2", and "open bracket, negative 3, close bracket squared". Short ones stay short.
- **A new page gets the focus on its title**, as a new step always did. Only a new grade scrolls to the feedback, and not a choice after it.
- **On a screen of up to 20rem in height the bars scroll away.** That is a laptop at 400 %. A phone on its side is higher and keeps them. On a wide screen the question always stays too, so there the limit is 26rem.
- **With letters of 150 % and more on a phone, everything stands in one column.** Below 17rem of width the words of rows and cards stand under their icon, and a wide picture scrolls by itself. Below 15rem the cards of a pair and the slider get lines of their own too.
- **The Lab has its wide layout only from 30rem of height.** On a large phone on its side, the picture had 50 to 150 pixels.
- **After a wrong answer the question stays only if 144 pixels are left below it.** The room that is left counts, and not a share: on the smallest phone the longest question
  takes 63 % and still leaves 159 pixels, but on a phone at 200 % many questions would leave nothing.
- **“Less motion” gives transitions a duration of zero, and not of 0.01 ms.** With a duration above zero, every change of every property starts a transition, also of `zoom`. On a laptop, the pictures with written signs were measured during it and jumped between two sizes on every frame, only for people who had asked for no motion.
- **A contrast theme of the device wins over the choice “Dark” or “Light”.** The browser replaces only some of our colours, so the others have to fit its background.
- **In a question with pairs, each card fits only one sign.** "One number" was also true for an entry of a matrix, and the app refused it (`bold-letters`, step 5). Where a second reading is near, it has a feedback of its own.

## Logo, 2026-12-31

- **The user chose the final logo, a tree whose crown is a network.** It is an approved exception to "the design is final", and nothing else in the look changed. The files are used as they came.
- **The maskable icons are files of their own.** `icon-512.png` has transparent corners now, and Android would show them inside its shape.
- **The tab has a bolder drawing**, `favicon.svg`, with `favicon-32.png` for browsers that show no SVG there. Both are stored on the first visit, so the tab has its icon offline too. The other icons are asked for only when the app is installed.
- **`icon.svg` stays stored too**, although no tab uses it any more: the measuring scripts open it as an empty page, and without it the service worker would answer with the app.
- **The test of the icons runs on the build for GitHub Pages**, in `github-pages.spec.ts`. The old one asked `vite preview`, which answers with the first page when a file is missing, so it could not fail.
