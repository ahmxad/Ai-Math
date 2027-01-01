# Architecture

AI Math Quest is a web app without a server of its own. GitHub Pages sends static files, and everything else happens in the browser of the learner.
Reasons for the choices are in [DECISIONS.md](DECISIONS.md).

```
src/content/*.json      the course: lessons, symbols, summaries, levels
        │  checked before every merge by scripts/ (types, words, answers, wrong methods, reviews)
        ▼
src/services/           logic without any markup: grading, mathematics, search, reviews, storage
        ▼
src/state/              signals that the pages share: progress, downloads, updates
        ▼
src/pages/, components/ what the learner sees
src/world/              the glass behind the pages, drawn with WebGL or painted once
src/sw.ts               the service worker: what works without a connection
```

## Built with

| For | Used |
|---|---|
| Interface | SolidJS 2 and its router, TypeScript, Tailwind CSS 4 |
| Formulas | KaTeX |
| Saved progress | IndexedDB, through Dexie |
| Spaced review | `ts-fsrs` |
| Offline use | Workbox, inside our own service worker |
| Build and tests | Vite 8, Vitest, Playwright |
| Checks of the mathematics | SymPy and Lean 4. Neither is part of the app |

Everything is bundled. The app asks no other host for anything while it runs, and the browser tests fail if it does.

## Content

`src/contracts/curriculum.ts` is the schema. Every lesson, symbol, level and badge is one JSON file in `src/content`, the summaries have one file for each level, and the validator type-checks each of them against the contract.
[src/content/README.md](../src/content/README.md) explains the folders.

A lesson is a list of steps of seven kinds: `story`, `mcq`, `fill-number`, `match-pairs`, `tap-build`, `slider-lab` and `spot-error`. A step can have a picture of one of 15 kinds, described by data: a number line names its range and its
marks, not its colours. Answers are typed expression trees. The same tree is proved by SymPy before a release and evaluated in the app to grade an answer.

In the code, `Unit` is what learners call a level, and `CoursePart` is what they call a unit. The names are older than the words, and ids never change.

The titles of all lessons are part of the app. The lesson itself is a file that is fetched when it is opened.

## From an answer to saved progress

1. A page in `src/components/steps` collects the answer.
2. `src/services/grading.ts` compares it with the key and returns the feedback for exactly this mistake.
3. `src/services/progress.ts` makes a new progress object from the old one. It has no side effects.
4. `src/state/progress.ts` shows it at once and saves it in the background. A change that could not be saved is kept and tried again with the next one.
5. `src/services/storage.ts` writes it to IndexedDB, so that several open tabs do not overwrite each other.

`src/contracts/progress.ts` is the format, with a version number. `src/services/backup.ts` has one migration for each older version, used both for saved progress and for backup files.

## Offline use

The build writes `course.json`, a list of all files with their sizes. `src/services/course-files.ts` divides them:

- **The app:** page, scripts, styles and text font. The service worker stores all of them on the first visit.
- **The course:** lessons, formula fonts and background pictures. They are stored when they are used, or all together with "Download for offline use".

The download runs in the page (`src/state/offline.ts`, `src/services/downloads.ts`). "Ready to use offline" appears only when every file is there with the right size. A new version waits until the learner taps "Update now"
(`src/state/update.ts`).

## The glass

`scripts/make-glass.ts` cuts the attention formula into one piece for each step of the course and writes `src/assets/glass.bin`. A test fails when the number of pieces and steps differ.

Pages know nothing about the drawing. A page has an empty box, `src/components/Stage.tsx`, and says which part of the formula belongs there. `src/world/world.ts` moves the camera, `still.ts` paints a picture on a plain canvas, and `live.ts` draws
the same with WebGL 2 where the device is fast enough. More in [DESIGN.md](DESIGN.md#graphics).

## The start

`index.html` contains a small script that loads the files of the app itself, shows how much has arrived, and tries again when it is stuck. `vite.config.ts` writes the list of files into it. Then `src/index.tsx` reads the saved progress
and draws the first page.

## Folders

| Folder | What is in it |
|---|---|
| `src/` | the app |
| `tests/app`, `tests/tooling`, `tests/content` | unit tests of the app, of the scripts and of the course |
| `tests/e2e` | browser tests |
| `scripts/` | checks, and programs that make the files in `src/assets` and `public` |
| `gate/` | data for the checks of lessons: [reviews and wrong methods](../gate/README.md) |
| `formal/` | the [proofs in Lean](../formal/README.md) |
| `public/` | icons, pictures for links and for installing, licences |
| `docs/` | [the documents](README.md) |
