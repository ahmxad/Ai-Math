# State

Where the project is now. Updated after every commit that changes it, so that a new session can
continue from this file alone. Rules: [CLAUDE.md](../CLAUDE.md). Stages: [PLAN.md](../PLAN.md).
Choices and their reasons: [DECISIONS.md](DECISIONS.md).

## Now

- **Stage 5C is built and waits for the user.** It is on the branch `stage-5c`, not merged. The user chose the look Light. The slice is in `src` and works with all lessons: first load, Today, course, level,
  unit, lesson, end of a lesson, search, plain list, and three levels of graphics. Why it is like this: the section "Stage 5C" in [DECISIONS.md](DECISIONS.md). What the look is: [design/LIGHT.md](design/LIGHT.md).
- **Next action, in this order:**
  1. The user opens the slice on the phone (see "Run the slice on the phone") and says what they think. **Their feedback comes before everything else.**
  2. While the phone is connected, measure the final graphics there (the same section), and write the numbers into LIGHT.md.
  3. Repair what the user and the phone show, and run all checks again.
  4. Tick 5C in PLAN.md. Merge into local `main` only after that.
  5. Stage 5D is **not approved**. Ask, then wait.
- **Branches:** `stage-5b` and `stage-5c` are on GitHub as a backup, with the user's permission. Neither is merged. `main` ends with stage 5A (`bd1edde`).
- **Code of the glass:** `src/world/` (`stage.ts` between pages and glass, `world.ts` moves it, `live.ts` and `shaders.ts` draw it, `still.ts` paints it, `space.ts` the calculation). Its data and pictures are
  made by `scripts/make-glass.ts`, `make-sky.ts` and `make-creature.ts`. **When a lesson gets or loses a step, run `make-glass.ts` again**: a test fails otherwise.
- **The new structure (5A), in short:** five places, Today, Course, Practice, Lab and Library, with Search and You on top of every page. 8 levels, 36 named units, 178 lessons with 890 questions and 1840 steps. Six
  goals, and for each lesson what it really rests on: `src/content/course-map.json` and `search-words.json`. The app shows it since 5C, without the Lab and the page of goals. Rules, taps and
  what is open: [design/STRUCTURE.md](design/STRUCTURE.md). What confuses in the app today: [design/AUDIT.md](design/AUDIT.md).
- **Lessons, answers and ids are finished and frozen.**
- **For the new design:** every screen and every state it can have is in [SCREENS.md](SCREENS.md).
- **On GitHub:** `main` up to `9e8f943`, `authoring-tools` at `c93ebb3`, and the two backup branches above. `main` after `9e8f943` is only here
  until the user asks for another push. `authoring-tools-clean` is the local name of what is on GitHub. The local branch `authoring-tools` has the
  same files, with 65 MB of screenshots in its history: never push it.
- **The textbook comes after the redesign** (Stage 6). Do not offer it before then.
- **The last beginner reading covers the last wording.** `npm run check:reviews` fails when a solver, an examiner or a beginner has not
  read something in the form it has now. So the beginner comes last, after solver and examiner are done.
- **Feedback comes first:** the user tests three lessons on a phone. Their findings go before everything else.
- **Book:** no long sections yet. Each lesson gets its symbols and one short summary in the Book screen; topics that
  need more depth go into [BOOK-NOTES.md](BOOK-NOTES.md).
- **Work that is not in `main`:** the branch `authoring-tools`, with the scripts that write the lessons from a
  short notation. They are optional, since the JSON in `src/content` is the source of truth, but they save much
  work. To use them, `git merge authoring-tools` into a throwaway branch, or copy `tools/authoring` without
  committing it. Read its README first. **The scripts of levels 0, 2 and 3 are older than 15 of their lessons:
  running them undoes corrections. Change the JSON there, and look at `git status` after every run.**
- **Waiting for the user, blocks nothing:** the phone test in [PHONE-TEST.md](PHONE-TEST.md).
- **Not approved:** pushing, deploying and everything else that section G of CLAUDE.md lists. Ask each time.

### Where things run

The project stays on this laptop, which is the only source of truth. A phone on USB does the heavy work: it runs a
Debian 13 virtual machine (arm64, 8 cores, 6 GB). Nothing is ever edited or committed there; it gets a copy
without `.git`.

| Where | What | Command |
|---|---|---|
| Phone | full check without Lean, builds, browser tests, screenshots | `npm run remote -- <command>` |
| Laptop | editing, Git, Lean, small tests for the file that changed | `npm run verify:lean`, `npx vitest run <file>` |

- Before a commit: the checks that are relevant to the change. Before a merge into `main`:
  `npm run remote -- npm run check -- --skip=verify:lean`, `npm run remote -- npm run test:e2e`, and
  `npm run verify:lean` here. Lean is not installed on the phone, so its part of the
  check must pass on the laptop: no check is skipped.
- `scripts/remote-run.sh` copies the working tree, installs dependencies when a lockfile changed, runs one command
  at a time, and returns its exit code. `test-results/` and `reports/` come back. Write screenshots to
  `reports/<name>`. The host is in `.env.remote`, which Git ignores: `REMOTE_HOST`, and `REMOTE_ADB_PORT` for USB.
- Exit code 255 with "UNREACHABLE" means that nothing ran. Then follow the rule for a missing
  phone under Commands in [CLAUDE.md](../CLAUDE.md).
- Three Playwright workers (`playwright.config.ts`). Four were fine for one run. After many runs in a row the phone's
  skin reached 39 °C, where it starts to slow down, and a page once did not answer for 3 seconds. If that comes back,
  let it cool down or use two: `npx playwright test --workers=2`.
- Node.js: Claude's sessions use 24.24.0, through the hook in `.claude/settings.json`. The user's own terminal finds
  `/usr/bin/node`, version 22, which is too old for this project.

Both machines gave the same results on the same code, 2026-12-23. There was no difference except the time:

| | Laptop | Phone |
|---|---|---|
| `npm run check` | 8 of 8, 183 tests, 159 answers: 87 s | the 7 parts without Lean: 20 s (laptop: 68 s) |
| Lean | 87 s, beside the rest | not installed |
| `npm run test:e2e` | 66 of 66: 199 s | 66 of 66: 109 s |

That was one run with 4 workers: 3 GB of memory stayed free and the phone's skin stayed at 33 °C.

## Stage 5C: what is done and what is open

| Part | State |
|---|---|
| Glass, three levels of graphics, Automatic | Built. An earlier version was measured in the phone's real Chrome on 2026-12-25, see [design/LIGHT.md](design/LIGHT.md). **The final shaders have never run on the phone** |
| First load, Today, course, level, unit, lesson, end, search, plain list | Built. Fifth version, after five rounds of reviews by AI: beginner, art director, mathematician, code |
| Sums of products as light and shadow | Built, 20 questions |
| Judgement of the user, and a test on a phone by the user | Open. **No human has judged it yet** |

**Checks of the last version of the code, `1b73028`, on 2026-12-25, all on the laptop.** Only documents changed after it.

| Check | Result |
|---|---|
| `npm run check` | 10 of 10 passed: 626 tests, 793 answers, 24 Lean claims |
| Browser tests | 269 of 269 passed, in 17 minutes with two workers |
| The phone | Not connected since about 01:10, so nothing of the final version ran there |

### Run the slice on the phone

1. Connect the USB cable and unlock the phone. `adb devices` must show it. The Linux VM of the phone is not needed for this.
2. On the laptop, in the project. The `env` part is needed in the user's own terminal, because Node.js 22 there is too old:

   ```sh
   env PATH="$HOME/.local/share/nodejs/node-v24.24.0-linux-x64/bin:$PATH" npm run build
   env PATH="$HOME/.local/share/nodejs/node-v24.24.0-linux-x64/bin:$PATH" npx vite preview --port 5191 --strictPort
   ```

   "Port 5191 is already in use" means that a server still runs. The one of the night serves its own copy of `1b73028` from `/tmp`, not `dist/`: after a change of the code, end it (`ss -ltnp` shows its number)
   and start this one.
3. In a second terminal: `adb reverse tcp:5191 tcp:5191`. **This link is lost whenever the cable reconnects.** If the page does not open, run it again.
4. In Chrome on the phone: `http://localhost:5191`. The app stores itself on the phone. After a new build, load the page twice to see the new version.

The first prototype, with the old lamp: `npx vite prototypes`, `adb reverse tcp:4200 tcp:4200`, then `http://localhost:4200/#light/today`.

**Measure the final graphics there**, with the server and the unlocked phone from above:

```sh
node tools/stage-5c/phone.mjs reports/stage-5c/phone --graphics=full --slow=4 "course=/course|wait:6000|fps:rest|fly:/course/vectors|mem"
```

Do it for `--graphics=full`, `simple` and `still`, each with `--slow=1`, `4` and `6`, and look at the pictures it saves. A line with `ERROR`, or `still` where `full` was asked for, means that the shaders do not work there.
It sets the theme and the graphics choice of the app in that Chrome: put them back afterwards.

**Only on this laptop, not in Git:** pictures of all main screens and all 36 units, day and night, in `reports/stage-5c/`. The tools of this stage in `tools/stage-5c/`: `phone.mjs` (above), `units.sh` (pictures of all
units), `glsl.mts` (builds every shader and says how long it takes), `stuck.mjs` (first load without a network, or with a slow one), `appear2.mjs` (when the live glass appears), `size.mjs` (download size). `scripts/.look.ts`
takes pictures of any screen or step. All of them expect the app on port 5191.

### Open problems

**Never tested**

1. The final glass on the phone. If its shaders fail there, the app shows Still instead.
2. A really weak phone. A slow processor was only pretended, and that does not slow the graphics chip. Also heat, battery, Safari, Firefox and real screen readers.
3. The glass was changed once more after the last review (AI): closed backs, light inside lit glass, no grid in the glow. No fresh reviewer has seen that. Before it, the art director found the finished formula flat
   from far away and lit glass at night dull.

**Weak**

4. Light teaches only in 20 questions of 890. All other pictures are the clear ones from before, in new colours.
5. The painted and the live glass do not look the same. When live glass fades in after one to four seconds, the colours change a little.
6. Practice, Settings, Library and the plain list are calm but plain. They do not belong to the world yet.
7. The last beginner (AI) gave 6 of 10 for "I want to come back tomorrow": "1 of 178 lessons" feels endless.
8. On the first day the second button, "I know some maths already", is cut by the bar at the bottom.
9. After a wrong answer, question, picture and explanation fit on one screen at 390 px, but not at 320 px.
10. After some wrong answers the explanation says what is right, not what the learner did: "First comes the dot product, then the bias." A beginner (AI) still felt lost there. The words are frozen, so only the
    picture became better.
11. Nothing explains why the creature gets a new body with each level, or what points are for.
12. "max" for the level about slopes is the weakest link between a level and its part of the formula.
13. Red shadows by day still look slightly doubled.
14. The artists whose work is close to the idea were named from memory. Look them up before showing Light to anybody, see [design/LIGHT.md](design/LIGHT.md).

**For the user to decide:** night is the default; the creature replaces the lamp; the galaxy is only on Today; Simple keeps all 1840 pieces. All four can be undone, the reasons are in [DECISIONS.md](DECISIONS.md).

**The laptop is the place for browser tests now.** On 2026-12-25 the Linux machine of the phone stopped answering twice, each time when browsers ran in it. The full check without Lean ran there without
trouble. A second copy of the project, `git worktree add --detach ~/.cache/ai-math-e2e`, lets tests run while the first one is being changed.

## Done

- **Stage 0.** All work of the earlier agents was already in `main` at `d847472`. There were no other
  branches, worktrees or stashes.

- **Stage 1.** Every finding below is fixed. `npm run check`: 8 of 8, 146 tests. `npm run test:e2e`: 36 of
  36, with every lesson finished by touch, once with every wrong answer, once at 320 px, and one lesson
  without a network. All steps were looked at in screenshots at 390 px.

### Baseline at `d847472`, 2026-12-23

| Check | Result |
|---|---|
| `npm run check` | passed, 130 unit and tooling tests, 13 Lean claims, 73 s |
| `npm run test:e2e` | 10 of 11 passed. The font test failed once in 41 runs: it could look before the app had drawn. Fixed |
| `npm run validate:content:strict` | fails as expected: no placement test, bosses or badges yet |

After Stage 0 `npm run check` runs everything side by side: 132 tests, about 50 s.

- **Stage 2.** The standard is [LESSON-STANDARD.md](LESSON-STANDARD.md). Contract and progress are at version 1;
  progress of version 0 is migrated. The gate has tools (`npm run gate`, `npm run screenshots`) and was tried
  on the pilot: the solver matched all 16 answers, the beginner found no High, the examiner found no Critical
  and two High problems. Both are fixed.

- **Level 0, Numbers.** 25 lessons. Lessons 14 to 25 took two rounds: the first found one
  Critical and three High problems, the second one Critical (a subtitle without its condition). All are fixed.
  In the last round the solver matched every answer. The last corrections were checked by SymPy, by the
  validator and by reading, not by another reviewer.

- **Level 1, Functions.** 20 lessons, each through the gate, and the Book screen.
  `npm run check`: 7 of 7 on the phone with 207 tests, and Lean on the laptop. `npm run test:e2e`: 95 of 95 on the phone, 3.8 minutes. Two rounds with fresh reviewers:
  the solvers matched all 101 answers, then all 35 of the changed lessons. The first round found no Critical and
  one High problem (`machine`: a wrong method gave the right answer); the second one neither. All High and Medium
  findings are fixed, and most Low ones. The corrections after the second round were checked by SymPy, by the
  validator and in screenshots, not by another reviewer. Five more general rules are proved in Lean, 18 in all.

- **Gate of level 1, closed afterwards on the branch `level-1-gate`.**
  - Beginner: the first one read all 20 lessons before the corrections. A second, fresh one read all 20 after them and
    tried all 101 questions: one Critical, no High, 7 Medium. All of these are fixed. No beginner has read those last fixes.
  - Solver and examiner: fresh ones checked every question that changed after the last review, in four rounds until only
    Low findings were left. The solvers matched every answer.
  - Dark theme: every step of the 45 lessons of levels 0 and 1 was looked at in screenshots at 390 px.
  - Wrong methods: `npm run check:methods` is new, part of `npm run check`, and row 6 of the gate.
  - Number labels: the first line below zero has its number on every graph.
  - `npm run check`: 8 of 8 on the phone with 213 tests, and Lean on the laptop. `npm run test:e2e`: 95 of 95 on the
    phone, 3.6 minutes.
  - Left on purpose, all Low: some number lines beside a question say nothing about it, and symbol help sometimes
    names a meaning that comes later.

- **Level 2, Vectors and matrices.** 20 lessons with 101 questions, and their summaries in the Book.
  - Checks: `npm run check` on the phone: 8 of 8 with 243 tests, 354 answers proved by SymPy and 3921 wrong methods tried on
    322 questions of all levels. Lean on the laptop: 18 rules. `npm run test:e2e` on the phone: 114 of 114, 3.5 minutes.
  - Solver: fresh ones answered all 100 questions of the first version, and later every question that changed, in five
    rounds. Every answer matched.
  - Beginner: a first one read all 20 lessons, and a second, fresh one read all 20 again after the corrections. Neither
    found a High problem. All Medium findings are fixed.
  - Examiner: the first round found 3 Critical and 3 High problems, most of them claims about AI that were too strong.
    All are fixed. Rounds two to four found no Critical and no High one. Round five read the last three questions and
    found one High problem: a wrong sentence in the help for the sum sign, now in the words that reviewer proposed. The
    small wording fixes after round five were not read by another reviewer.
  - Dark and light theme: every step was looked at in screenshots at 390 px, and every changed lesson again after the last
    change.
  - Wrong methods: `npm run check:methods` is green for every question. Fresh teachers wrote the lists.
  - Left on purpose, all Low: labels of arrows can cover a number on an axis; the graph paper of `distance` in
    `corner-to-corner` has two steps in one box; some number lines beside a question say nothing about it;
    `which-shapes-fit`, step 9, has three small ideas on one screen.

- **Gates of levels 0 and 2, closed afterwards on the branch `gates-0-2`.** 11 questions had changed after their last review.
  - Round one: a fresh solver matched all 11 answers. A fresh examiner found one High problem (`same-way-or-not`, step 7:
    the scores stood in another order than the rows) and six Low ones. All seven are fixed.
  - Round two, for the six changed questions and one story step: a fresh solver matched all 6, a fresh examiner found three
    Low ones. They are left on purpose: an unclear "it" in `after-the-point` step 6, a loose sentence in
    `how-often-it-fits` step 7, and a slip in `matching-score` step 8 that also fits another film.
  - New: every review is saved in [reviews](reviews/README.md), and `npm run check:reviews` is row 7 of the gate. The first
    two records were filled in afterwards, from the sheets of the earlier reviewers. The home screen has the AI notice.
  - `npm run check` on the phone: 9 of 9 with 245 tests. `npm run test:e2e` on the phone: 114 of 114, 3.1 minutes. Lean on
    the laptop: 18 rules.

- **Level 3, Chance.** 15 lessons with 81 questions, their summaries in the Book, and a chart of chances as a new picture.
  - Checks on the laptop, because the phone was not connected: `npm run check`: 10 of 10 with 265 tests, 421 answers proved by
    SymPy, 5087 wrong methods tried on the 403 questions of all levels, 18 Lean rules. `npm run test:e2e`: 132 of 132 with one worker,
    9.1 minutes.
  - Solver: fresh ones answered all 81 questions twice, and later every question that changed. Six rounds, and every answer matched.
  - Beginner: a first one read all 15 lessons, and a second, fresh one read all 15 again after the corrections. Neither found
    a High problem. A third, fresh one read the 14 lessons that changed after that: no High one, 3 Medium and 12 Low, all fixed.
    Solver and examiner read the changed questions again, in four rounds, until only Low findings were left.
    On the phone: 9 of 9 checks with 265 tests, and 132 of 132 browser tests in 3.9 minutes. Lean on the laptop: 18 rules.
  - Examiner: six rounds, no Critical and no High finding. All Medium ones are fixed. Every question was read by a solver and
    an examiner in the form it has now: `npm run check:reviews`.
  - Dark and light theme: every step was looked at in screenshots at 390 px, and every changed step again.
  - Left on purpose, all Low: adding or multiplying the only given numbers answers `spreads-add` step 4, `drawing` step 5 and
    `word-after-word` step 12; in `chance` step 12 the right option is the only careful one; the general feedback of some number questions stands after "An easy mix-up:" but names none.

- **Level 4, Change.** 22 lessons with 106 questions, their summaries in the Book, and six new Lean rules (24 now). It replaces
  the pilot lesson `slope-of-a-curve`: progress has schema version 2, and whoever finished the old lesson has finished the three new lessons that
  teach the same: `slope-between`, `slope-at-a-place` and `derivative`.
  - On the phone: `npm run check` without Lean: 9 of 9 with 287 tests, 529 answers proved by SymPy, 6833 wrong methods tried on
    the 509 questions of all levels. `npm run test:e2e`: 150 of 150 in 4.6 minutes. Lean on the laptop: 24 rules.
  - Solver: fresh ones answered all 106 questions, and later every question that changed, in five rounds. Every answer matched.
  - Beginner: a first one read all 22 lessons, and a second, fresh one read all 22 again after the corrections: no High problem, 7 Medium
    and 19 Low, all fixed. No beginner read the wording that changed after that; solver and examiner did.
  - Examiner: six rounds. No Critical and no High finding after the first corrections. All Medium ones are fixed. Every question was read by a
    solver and an examiner in the form it has now: `npm run check:reviews`.
  - Wrong methods: fresh teachers listed them for all 106 questions. Numbers that a wrong method could reach were changed; where that
    is not possible, the reason stands in `gate/wrong-methods`.
  - Dark and light theme: every step was looked at in screenshots at 390 px, and every changed question again.
  - Left on purpose, all Low: two slips together still reach the answer in `long-chains` step 10; `its-own-slope` step 7 is close
    to the step before it; the feedback for -48 in `review-change` step 4 shows the whole
    calculation; option B and the last explanation of `backwards` step 9 could be more exact.

- **Bayes' rule and the last reading of levels 0 to 4.** `turn-it-around` in level 3: 11 steps with 5 questions, no new symbol, no new Lean rule.
  - Solver: four rounds, every answer matched. Examiner: four rounds, no Critical and no High finding; all Medium ones are fixed.
  - Beginner: fresh ones read all 103 lessons, and then the 18 lessons that changed. The last reading found no Medium one. Every page is read in the form it has now.
  - Left on purpose, all Low: in `turn-it-around` step 10 the right choice is the only one without a number; `all-slopes-zero`
    step 9 says "these directions" before it names any; `slope-at-a-place` step 5 asks how steep the curve is, and the answer has a sign.

- **Level 5, Learning.** 18 lessons with 99 questions, their summaries in the Book, and a drawing of small networks as a new picture. No
  new Lean rule was needed.
  - Checks, all on the laptop, because the Linux VM of the phone was off: `npm run check`: 10 of 10 with 309 tests, 618 answers proved by SymPy,
    8720 wrong methods tried on the 613 questions of all levels, 24 Lean rules. `npm run test:e2e`: 172 of 172 with one worker,
    12.7 minutes.
  - Solver: six rounds. Fresh ones answered every question in the form it has now, and every answer matched.
  - Examiner: five rounds. No Critical finding. One High (the summary of `sharper-or-flatter` was too general) and all Medium ones are fixed.
  - Beginner: a first pair read all 18 lessons: no High, 12 Medium, answered in `cd6d8ed`. Then a fresh one read all 18 again: no High and no Medium. Five story steps
    changed after that, and another fresh one read them: only Low ones. `npm run check:reviews`: 0 missing.
  - Wrong methods: fresh teachers listed them for all questions. Numbers that a wrong method could reach were changed; where that is not
    possible, the reason stands in `gate/wrong-methods`.
  - Dark and light theme: every step was looked at in screenshots at 390 px, and every changed lesson again.
  - Corrected before level 6, through the gate: the dense step of `prediction-minus-truth` is split, so that each screen has one idea; the idiom in
    `sharper-or-flatter` is gone; the wrong rows of `small-network` and `review-learning` can no longer be found by arithmetic alone.
  - Left on purpose, all Low: `a-few-at-a-time` step 9 gives the square root without its reason; the hints of `sharper-or-flatter` step 5 say
    "the differences" without "between the scores"; a feedback in
    `small-network-back` step 11 says almost the whole correction; some number lines beside a question say nothing about it.

- **Level 6, Attention.** 25 lessons with 109 questions, and their summaries in the Book. One mini transformer with 146 weights goes through the whole
  level: `src/services/mini-transformer.ts` calculates it live, and each lesson adds one part. No new Lean rule was needed, and nothing had to be added to earlier levels.
  - The weights were chosen, not trained, and the lessons say so. Rounded numbers are marked as rounded.
  - Checks: on the phone, `npm run check` without Lean: 9 of 9 with 511 tests, 692 answers proved by SymPy, 10220 wrong methods tried on the
    722 questions of all levels. `npm run test:e2e`: 200 of 200 in 8.9 minutes. Lean on the laptop: 24 rules.
  - Solver: fresh ones answered every question in the form it has now, in five rounds, and every answer matched.
  - Examiner: the first round found two High problems and the second one; all are fixed. The rounds after that found no Critical and no High one.
  - Beginner: no High problem in any round. All Medium findings are fixed. The very last fix, one step of `side-by-side`, was read by the beginner who had
    found the problem, not by a fresh one. `npm run check:reviews`: 0 missing.
  - Wrong methods: fresh teachers listed them for all questions. 34 questions that a wrong method could solve were changed, or have
    their reason in `gate/wrong-methods`.
  - Dark and light theme: every step was looked at in screenshots at 390 px, and every lesson that changed later again.
  - The Low points were fixed at the start of level 7. A fresh solver, examiner and beginner read the changed lessons, `side-by-side` too.
  - Left on purpose, all Low: the table X in `side-by-side` step 3 does not belong to the question, and step 4 has two letters O;
    the rounded shares of `several-heads` add up to 1.01; symbol help has no entry for A, Z, O, W^O, N, F and Y; the help for p(x) in `drawing` is general.

- **Level 7, Papers.** 29 lessons with 154 questions, and their summaries in the Book. It starts from the notation of eight papers
  ([PAPER-NOTATION.md](PAPER-NOTATION.md)), teaches one method of five questions, reads five equations of four papers with the learner, and ends with
  an equation that the course never showed. There the help opens only on request. No new Lean rule was needed.
  - Every quoted equation was compared with the source and with the printed page of its paper.
  - Checks: on the phone, `npm run check` without Lean: 9 of 9 with 543 tests, 782 answers proved by SymPy, 12421 wrong methods tried on the
    876 questions of all levels. `npm run test:e2e`: 232 of 232 in 10 minutes. Lean on the laptop: 24 rules.
  - Solver: fresh ones answered every question in the form it has now, and every answer matched.
  - Examiner: the first round found one Critical and five High problems, later rounds one more of each. All are fixed. The last
    round found nothing.
  - Beginner: fresh ones read all 29 lessons, and later every changed text: no Critical and no High problem. All ten questions of the final review
    were answered without help. `npm run check:reviews`: 0 missing.
  - Wrong methods: fresh teachers listed them. Numbers that a wrong method could reach were changed, or the reason stands in `gate/wrong-methods`.
  - Dark and light theme: every step was looked at in screenshots at 390 px, and every changed lesson again. The type in the function machine is
    smaller now, so that it fits 320 px: of the 17 lessons with this picture, 8 were looked at again in light and 2 in dark.
  - Left on purpose, Low:
    - *Many things at once:* `review-papers` 4 and 11, and some sentences of 17 or 18 words.
    - *Steps or reasons that are not said:* `extra-surprise` 3 and 6, `read-adam` 2 and 7, `under-the-e` 6, `review-papers` 1, 2 and 5.
    - *Questions that are a bit easy or a bit unclear:* `read-lora` 3 and `read-a-reward` 4 (the answer stands one step before), `read-a-reward` 10,
      `read-a-loss` 7, `read-the-results` 3 (n or n − 1), `order-matters` 4 and 7, `memory-of-slopes` 10, `is-defined-as` 10, `small-letters` 4, 6
      and 7, `bold-letters` 10, `what-is-assumed` 6 and 9, `review-papers` 9 and 10.
    - *Feedback:* `how-it-grows` 6 has none of its own for 0.2, the comparison the wrong way round; the hint of `read-adam` 10 stops one step early;
      the general feedback of some questions names no mistake.
    - *Symbol help:* p(x) and w are explained by their usual meaning also where they are a price or a size; T in `read-attention`; no entry for ε in
      `review-papers`; `cut-off` mentions max with a letter below early.
    - *Read aloud:* one sentence in `memory-of-slopes` 2 can be misheard.
    - Some number lines beside a question say nothing about it.

- **Before stage 4.** Three more lessons, `changes-nothing` (the identity matrix) in level 2, `waves` (sine and cosine) in level 6, and
  `fair-start` in level 7, which takes the second idea out of `memory-of-squares`. `where-in-the-text` now reads the position formula of the
  Attention paper; it was compared with the source and with the printed page. The questions of level 3 that needed only the given numbers have
  new ones, choices that stood out are levelled, the crowded steps of level 7 are split, and the letters of level 6 have symbol help.
  - Five rounds with fresh solvers, examiners and beginners. The first examiner found one High problem, the third solver one more: both are fixed.
    Every answer matched. `npm run check:reviews`: 0 missing.
  - Checks: on the phone, `npm run check` without Lean: 9 of 9 with 549 tests, 793 answers proved by SymPy; `npm run test:e2e`: 235 of 235 in
    8 minutes. Lean on the laptop: 24 rules.
  - Wrong methods: 12567 tried on 890 questions, none gives a right answer without a written reason.
  - The changed steps were looked at in screenshots at 390 px, in light and dark.
  - All 32 steps with a function machine, in all 17 lessons that have one, were looked at in light and in dark at 390 px. They fit. Some long
    labels take three lines.
  - Left on purpose, Medium: the symbol help for I says what it means for random numbers, which are only taught in level 3.
  - Left on purpose, all Low: in `how-it-grows` 7 dividing the two numbers is enough; `is-defined-as` 2 can be answered with everyday sense;
    in `review-papers` 4 multiplying everything works; the question of `five-questions` 11 points to its answer; `read-a-reward` 9 uses
    “reward” as a verb, and 10 is close to an earlier question; `fair-start` 9 and `memory-of-slopes` 11 repeat a step before them;
    one sentence in `where-in-the-text` 9 has 23 words, because it reads a formula aloud.

- **Stage 4, complete the app.** New: placement test, spaced review, map with states, points, days, badges, search in the Symbol Decoder, install
  guide. Finished before and kept: Book summaries, colours, backup and restore. The logic is in `src/services` (`rewards`, `journey`, `placement`,
  `reviews`, `search`) without any markup, each with its own test.
  - Progress is at version 4. A backup written by the code on GitHub (`8a56ba8`) with all 175 lessons was read by the new code: every lesson and
    every answer is unchanged, points and days are worked out from them.
  - Checks on the phone: `npm run test:e2e` 246 of 246 in 15 minutes; `npm run check` without Lean 9 of 9 with 592 tests, 793 answers proved
    by SymPy. Lean on the laptop: 24 rules.
  - The new pages were looked at in screenshots at 390 px, in light and dark, empty and with progress. They fit 320 px.
  - Weak: nobody has tried the install guide on a real iPhone; the answers of the placement test are gone when its page is closed; the numbers for
    points and levels are a first guess; the focus after a failed load has no test of its own.
  - A fresh reviewer read the code: 2 Medium and 3 Low, all fixed. The worst: one damaged review card could block all saving. A fresh AI beginner
    read the new pages: 3 Medium and 3 Low, all fixed except the level name "Papers" (in REDESIGN-NOTES). The new wording was not read again.

## Known problems

- The open problems of the new look are in [design/LIGHT.md](design/LIGHT.md), those of the structure at the end of [design/STRUCTURE.md](design/STRUCTURE.md).

- The link that lets the phone open the prototypes (`adb reverse`) is lost whenever the USB cable reconnects. Run it again.

- The phone answers only while its Linux VM runs, and only the user can start it, in the Terminal app of the phone. "Connection closed by
  127.0.0.1 port 8022" means that it is off.

- Stopping a browser test run by hand can leave its server on the phone. The next run then ends at once with
  "http://localhost:4183 is already used". Find it there with `ss -ltnp` and end only that process.

- A browser test can fail with `ERR_NETWORK_CHANGED` when the computer changes its network meanwhile. Run it again.

- `/tmp` has a quota and was full once ("Unknown system error -122"). Tests then fail for no reason of their
  own. Run them with `TMPDIR=$PWD/node_modules/.tmp-check`.

- iPhone, Safari, Firefox and real screen readers are **untested**. On Android only speed and memory were measured, in Chrome on a Pixel 6 Pro. No person has tried the app there.

- Over plain Wi-Fi (`http://` and an address) lessons and saving work, but installing and offline use do not.
  Browsers allow them only over HTTPS or on `localhost`.

## Findings of the two reviews

From `qa.md` (B) and `pedagogy.md` (A, L) in `/home/ahmad/Desktop/projects/ai-math-reviews/`, both
about `d847472`. A box is ticked when the problem was fixed and checked: bugs of the
app by a test, wording and pictures by reading the steps and looking at screenshots.

### High

- [x] **B1** Dragging a picture with a finger stops after one step.
- [x] **B2** Formulas in buttons and answers have no spoken name.
- [x] **A1** No explanation after a right or revealed answer (13 of 14 questions).
- [x] **L2-1** Film scores contradict "higher means a better match".
- [x] **L2-2** `add-trips`: the second arrow starts at zero, not where the first ends.
- [x] **L3-1** Slope 2 is drawn so that it looks like slope 1.
- [x] **L3-2** `derivative` teaches four things on one screen.

### Medium

- [x] **B3** "Your progress was restored" appears when saving failed.
- [x] **B4** A backup made while another tab is open can be out of date.
- [x] **A2** A false equation gets a green tick.
- [x] **A3** Formulas and answers are below the visible screen on short phones.
- [x] **L1-1** `equal-parts`: what the top number says, and what a fraction bar is.
- [x] **L1-2** A bar of 8 pieces is drawn as dots in rows of 5 and 3.
- [x] **L1-3** "Line" means three different things.
- [x] **L2-3** Nothing says why multiplying measures a match.
- [x] **L2-4** `direction` has three ideas, and no question tests a zero or negative score.
- [x] **L2-5** `aim` can be copied from the prompt.
- [x] **L2-6** `times` recaps, teaches and uses negatives at once, without practice.
- [x] **L2-7** `best-match`: "your search" appears from nowhere.
- [x] **L3-3** Symbol help gives away the answer and mixes up height and slope.
- [x] **L3-4** The learning rate is not the size of the steps.
- [x] **L3-5** `curve` uses negative times negative, which is not taught.
- [x] **L3-6** `tangent` says "zoom in", but nothing zooms.
- [x] **L3-7** `downhill`: one quarter has no reason, "step" changes meaning, untaught order of operations.

### Low

- [x] **B5** Feedback scrolls smoothly with reduced motion on.
- [x] **B6** `wrong-slope` is 2 px too wide at 320 px.
- [x] **B7** Drag target is 42.6 px at 320 px.
- [x] **B8** Focus is lost after Enter in fill-number.
- [x] **B9** Unreadable saved progress is not explained at start; storage that never answers leaves a blank page.
- [x] **B10** A double tap on Check skips the feedback.
- [x] **B11** Symbols page: `[3, 1]` touches its name, headings skip a level.
- [x] **B12** Punctuation after a formula wraps to its own line.
- [x] **B13** `slope-at-three`: the axis numbers 0 and −2 nearly touch.
- [x] **A4** Feedback stays after the learner moves the slider.
- [x] **A5** Screen readers hear "What is the the letter x?".
- [x] **L1-4** One message for every wrong slider position.
- [x] **L1-5** −1/2 appears without an explanation.
- [x] **L2-8** Only three series colours, so two arrows look the same.
- [x] **L2-9** "A film has 2 action and 1 joke".
- [x] **L3-8** `share-the-climb`: 2 is both the steps and the answer; no line joins the points.
- [x] **L3-9** The "." and "/" keys are not explained.
- [x] **L3-10** `flat-place`: the height label is dropped at the edge.
- [x] **O1** `below-zero`: the minus help shows the answer to the next step.
- [x] **O2** `step-down`: the drawn tangent crosses the axis at the right answer.

### Requests of the earlier agents that are still open

- [x] A slider goal for two parameters.
- [x] Fractions on a number line: ticks of 1/4 are numbered 0.25.
- [x] Decoder buttons for patterns: the fraction bar entry for 3/4 is not offered beside 1/2.
- [x] `gradient-descent` has no height range in the contract; the app takes it from the curve. Kept so on purpose, see DECISIONS.
- [x] No browser test completes a real lesson or checks the formula fonts.
