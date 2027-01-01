# Decisions

Choices that the code does not explain by itself and that still matter. Each says why, so that it can be questioned.

## Course

- **The mathematics of AI papers, and nothing else.** A topic is in the course only if the attention formula, a loss, an update rule or most papers need it. Integrals are read, never calculated.
- **Short lessons with one new symbol at most.** That makes 178 of them, and each takes about 5 to 12 minutes.
- **The real words are taught and then used.** Each word of [content/WORDS.md](content/WORDS.md) is explained once, in bold, and used from then on. The validator refuses a word before its lesson, except words that also have an everyday meaning.
- **No decimals, letters or negative numbers before their lessons**. Rules of level 0 are shown with numbers and checked for all numbers.
- **The order of teaching and what a lesson rests on are two things.** `prerequisiteLessonIds` is the order, because saved progress depends on it. `needs` in `course-map.json` is what a lesson really uses, so that a goal can leave
  lessons out. In doubt a lesson is kept.
- **No textbook, notes, sound, chests or boss battles.** The fields for chests and boss battles stay in the contracts, always empty, because removing them would need a migration and gain nothing.
- **Two licences.** MIT for the code, and CC BY 4.0 for the lessons, because it is made for texts and pictures and lets teachers reuse them with credit. The name and the logo are reserved, so that a changed version is not taken for this one.
  See [LICENSING.md](LICENSING.md).

## Content

- **Lessons are data.** They say what a picture shows, never how it looks. Mathematics is stored as typed expression trees, so that SymPy can prove it without running text as code.
- **Ids are never renamed.** Saved progress refers to them. A new step gets a new id, and the first half of a split step keeps the old one.
- **One mini transformer for all of level 6.** Its 146 weights are small whole numbers, found by a search and chosen for clear roles, not by training, and the lessons say so. Lessons name a text and tables, never numbers: the app
  works them out, and a test compares them with a second program.
- **The norm comes after each addition**, as in the first transformer, because level 7 reads that paper. One lesson says that newer models put it first.
- **Papers are quoted by equation only.** What the letters mean is said in our own words. The app loads nothing from the links.
- **A sign with two meanings** is told apart by what follows it: `\sigma(` is the sigmoid, `\sigma` alone the standard deviation.
- **A vector is checked as one expression**: [a, b] is written as a + b·t, so that one check proves both entries.
- **A released question keeps its numbers and its answer** when its text is improved, because learners have answers saved for it. Others are allowed only when the question itself is faulty.
- **The placement test has no questions of its own.** It names questions of the lessons, which are checked already. It ends at the first topic that was not passed, so a beginner sees two questions. Its result is only a place to start.

## Learning

- **Nothing is locked, lost or counted against the learner.** Points, days and badges only grow. One day off does not end a row of days.
- **A review is one question of a finished lesson**, planned by `ts-fsrs`. A round has five questions at most, and the app never says how many wait in all.
- **A question leaves "My mistakes" after a right first answer**, wherever that happens.
- **A goal changes only what is suggested next.** "Next lesson" goes on from the finished lesson, on the way to the goal if it belongs to it.
- **Formulas are spoken as words, not as MathML**, because screen readers on phones support MathML unevenly. Validation fails for a command that `speech.ts` does not know.

## Progress

- **It stays on the device**, in IndexedDB, and leaves it only as a file that the learner downloads. There is no server to send it to.
- **Every change of the format ships a migration** with a test, and data of a newer version is never overwritten.
- **A reset saves an empty progress** and does not delete the database, so that a second open tab goes on working. Theme and graphics stay, because they belong to the device.
- **Finished lessons stay finished** when a later version adds a step to them.

## Offline use

- **The first visit stores the app and nothing else.** An opened lesson is stored too. The whole course needs a tap, because a promise of offline use before every file is there would be false.
- **The service worker is our own file**, `src/sw.ts`, because the generated one can store only everything or nothing.
- **The page downloads, not the service worker.** Only so can the bar count bytes that have arrived, and only so does it work the same in Safari. The price: a closed app does not download.
- **"Ready to use offline" needs every file with the size that the build wrote into `course.json`.**
- **A full device gets its room back.** The files of a failed download are deleted, because saved progress needs room too.
- **An update is offered only when it is complete**, only outside lessons, and it is used only when the learner asks.
- **The app always tries to load.** `navigator.onLine` is only a hint for what it says after a failure.
- **The page is sent with `no-cache`**, because GitHub lets browsers keep it for ten minutes, and WebKit then showed an old page whose program was gone.

## App

- **Solid 2, no state library, no UI kit, no backend.** See [ARCHITECTURE.md](ARCHITECTURE.md).
- **The glass is plain WebGL.** A 3D library would be a large extra download.
- **The first load shows real progress**: `vite.config.ts` writes the files and their sizes into `index.html`. A start that is stuck is tried again once by itself.
- **The build has no preload hints**, because the script of the first load fetches the same files.
- **The part to drag is an HTML element above the SVG.** Browsers ignore `touch-action` on a part of an SVG and would scroll the page.
- **While something moves, words and formulas are written at most ten times a second.** They cost more than the picture.
- **The version is the commit and its day**, so that a report names the exact code. The version in `package.json` names a release and is not shown in the app.
- **"Report a mistake" opens a filled-in issue on GitHub.** It needs an account there. That is the price of having no server.
- **The icon for the tab is a bolder drawing**, and the maskable icons are files of their own, because Android cuts icons into its own shape.
- **`icon.svg` is stored for offline use although no page shows it**: the scripts that measure speed open it as an empty page.

## Tests and publishing

- **A browser message fails a test.** `allowed` in `tests/e2e/test.ts` is empty, and a test adds only what it causes itself, with the reason.
- **The browser tests draw no live glass**, because their computers have no graphics chip. `graphics.spec.ts` tests all settings, a crash and a browser without WebGL.
- **Not every lesson is played in the browser.** `tests/e2e/play.ts` chooses lessons that contain every unit, kind of step, picture and way of typing. Every step of every lesson is opened at 320 px.
- **Offline tests also stop the server**, because Playwright's `setOffline` does not reach the service worker of Firefox.
- **`main` accepts only a commit whose job "All tests" passed**, and only such a commit can be published. That job always runs, because GitHub counts a skipped one as passed.
- **Publishing is started by hand.** A push never publishes.
- **`404.html` is a copy of `index.html`**, so that a direct link opens the app on GitHub Pages. GitHub sends it with the status 404, so search engines do not list these pages.
- **The address <https://ahmxad.github.io/Ai-Math/> is final.** Saved progress belongs to an address, so another one would start empty.
