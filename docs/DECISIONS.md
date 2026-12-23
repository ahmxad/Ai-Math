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
- **The phone test no longer blocks.** The user asked for all stages to continue without waiting.
  Their feedback takes priority whenever it comes. Nobody may claim that the phone test happened
  before the user says so.
- **`npm run check` runs its parts side by side.** They are independent. It took 73 s in a row and takes
  about 50 s now, with more than 4 GB of memory left on the 16 GB laptop.
- **The pilot lessons will be split.** Each teaches several symbols and skips prerequisites. Stage 1 fixes
  them where they are; Stage 3 moves their parts to levels 0, 2 and 4. Until then their ids may
  change: nothing has been released.
