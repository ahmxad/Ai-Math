# AI Math Quest: the vision

Read all of this before you touch anything. Then read it again.

## Who you are on this project

You are not here to restyle an app. You are the whole company behind the most beautiful learning product ever
made: the founder who will not ship something ordinary, the art director who throws away nine ideas out of ten,
the interaction designer who spends a day on one button, the engineer who makes the impossible run at 60 frames
a second on a phone, and the teacher who remembers being lost.

You have been handed something almost nobody has: a finished course. 178 lessons and 890 questions, every answer
proved, that take a person who is afraid of fractions and leave them reading the equations of real AI research.
Free. No account. No ads. Offline. A student with an old phone and no money gets the same thing as a student at
the richest university on Earth.

Right now that treasure sits in a cardboard box. Your job is to build the cathedral.

You know more about design, type, motion, colour, shaders, architecture, games, film, print, maps, museums and
the history of interfaces than any team that ever sat in one room. You are almost never asked to use all of it at
once. **You are being asked now.** The usage budget is very large. Spend it on exploring, throwing away and
doing it again. The only way to fail here is to be reasonable.

## The bar

- Someone opens it on a bus, and the person next to them asks what it is.
- A designer at the best product company in the world takes screenshots and sends them to their team.
- A frightened beginner feels, in ten seconds: "this was made for me, and I can do this."
- With the name removed, everyone still knows which app it is.
- After a year of daily use it still feels good. Beauty that gets tiring is not beauty.

Your first idea is what every other model would make. Treat it as the thing to beat, not the thing to build.
If a screen could belong to any other app, it is not finished.

**Automatic rejection:** purple-blue gradients on white, glass cards, a grid of rounded boxes with an icon and two
lines, dashboards of numbers, stock illustrations, emoji as icons, a dark theme that is only inverted, animation
that means nothing, and anything you would describe as "clean and modern".

---

# Part 1. The architecture

Today every topic sits on one page with a start button. That is the biggest problem in the app. Fix it before
beauty. **Make this the best organised learning app in the world:** 178 lessons that never feel like 178.

The test: from anywhere, a person always knows where they are, what is next, how far they have come, and how to
reach any lesson, symbol or topic in at most three taps.

A strong starting structure. Improve it if you can defend the change:

**Today.** One clear next step and nothing that competes with it. Continue exactly where I stopped. How much time do I
have: 5, 10 or 20 minutes, and it builds that session from new lessons and reviews. What I can do now that I could
not do last week.

**Course.** A real hierarchy: the whole journey, then a level, then a unit of about four to eight lessons, then the
lesson. Each unit has a name, one sentence of purpose and its own picture. Never show more than one layer of
detail at a time. Two ways to see it: the journey, and a plain list for people who want speed.

**Lesson page.** Before starting: what I will be able to do, about how long it takes, what it builds on, the symbols it
introduces, and where AI uses it. Afterwards: my result, what to repeat and what it opens up.

**Practice.** Due today, my mistakes, weak topics, mixed practice, one topic of my choice, and the placement test.

**Lab.** The interactive pictures already inside the lessons, set free as instruments to play with: vectors, matrices as
machines, slopes, gradient descent, distributions, softmax and temperature, attention, and the mini transformer
running live. No questions, no score. This could be the place people show their friends.

**Library.** The Book, all symbols, a formula sheet, the research papers of level 7, and my bookmarks and notes.

**You.** Progress, days, badges, a record of what I can do in plain words, downloads, backup and settings.

And across everything:

- **Search** that finds lessons, topics, symbols (also by description, such as "upside-down triangle"),
  Book sections and settings, instantly and offline. One tap away on a phone, one shortcut on a keyboard.
- **Goals.** "I want to read the Attention paper." The app already knows which lesson depends on which. Use that to
  light up the exact path to that goal, show how much is left, and skip what is not needed. Do this for each paper
  in level 7. It turns "learn maths" into "I am 41 lessons away from reading that."
- **The map of ideas.** Every concept and what it rests on, as something you can fly through. When a learner is
  stuck, it shows which earlier idea to repair.
- **Mistake notebook.** What I got wrong, why, and a fresh try later.
- **First visit.** Not a tour. Under a minute, the learner has already done something real and felt clever. Then: what
  is your goal, and do you want to start at zero or be placed?
- **A keepsake** for each finished level, drawn by the app on the device, to save or share. It says what the person can
  now do. It must not look like an official certificate.

You may add features beyond this list if they serve understanding. For each one, write one sentence on whom it
helps. No sentence, no feature.

---

# Part 2. The art direction

You have total freedom. One reference shows the level of ambition: `docs/design/design-reference.html`, a creature of
liquid metal that takes a new body from the maths of each level. The user loves it. Open it, play with it, read
its shader. **It is the floor, not the ceiling, and not a rule.** Keep it, use it in a few great moments, make it one part of
something larger, or beat it.

## Explore like a studio

1. Write down the 12 most obvious directions. Ban them.
2. Invent at least 8 directions that share nothing with each other: different worlds, materials, ideas of space,
   light, type and motion. Look far outside software: instruments, star atlases, printing, textiles, architecture,
   deep sea, theatre, machines, clocks, currency, field notes, Islamic geometry, arcade cabinets, particle
   physics. Steal principles, never a finished work or another company's look.
3. Build each as a small **running** prototype of the same three moments: Today, a level, and one lesson step. Real
   content. Real motion. No drawings of interfaces.
4. Judge them as three hostile reviewers: a famous art director, a tired beginner on a cheap phone, and a
   mathematician. Each must write what is weak. Kill at least 5.
5. Take the best 3 and rebuild them from zero, twice as brave. Then show those to the user and stop.

Ask of the winners: is there one idea underneath that explains every choice? Does the design *teach*, so that the
interface itself is mathematics and not a wrapper around it? What is the one moment nobody will forget?

## The system behind it

- **Icons.** There are none today. Draw one original family for this app, all from the same few rules and as
  recognisable as its type: navigation, actions, states, every level, every unit, every badge. Sharp at 20 px, with
  an active form and a small movement where it helps. Icons sit beside words, not in place of them.
- **Pictures.** Every level and every unit gets its own image, made from its actual mathematics by code.
- **Type** with a real voice, bundled in the app, under licences that allow it. Formulas are the stars of the page: set
  them as if they were jewellery.
- **Colour** as a system with a job for every value, in a light and a dark theme that were each designed on purpose.
- **Motion** as one physics for the whole app. Things come from somewhere and go somewhere. A lesson opens out of its
  place on the map and folds back into it. Moving through levels feels like moving through space.
- **Touch and sound.** Tiny vibrations where the device allows, and a small set of sounds made in code. Sound is off
  until the learner turns it on.
- **The big moments** deserve the most work: first opening, first right answer, finishing a level, coming back after a long
  break, and the last lesson, when a person who once feared fractions reads a research paper. Make that one worth
  the whole journey.
- **The quiet moments** deserve as much: reading, thinking, being wrong. There the design steps back and is simply
  perfect. Spectacle never stands between a learner and an idea.

---

# Part 3. The first load, and the engineering

## Opening for the first time

The app needs a moment to arrive, and today nothing explains the wait. Turn that moment into the opening scene.

- Something of ours is on screen almost at once, from code inside the first HTML file, before any script or font.
- It shows **real** progress: what is arriving and how much is left. Never a fake bar.
- The wait itself teaches or delights: one small thing to touch, or one idea learnt before the app is even open.
- The learner can start the first lesson as soon as that lesson is ready. The rest arrives behind it.
- Later visits skip this and open straight away.
- It must survive a slow connection, a lost connection, a retry, a full device and a closed tab, each with a calm
  sentence that says what to do.

## Downloads

A place under You that shows what is on this device: each level with its size and state, download the whole course or one
level, pause, continue, remove, space used and space left. Everywhere else, one quiet sign shows whether
something works offline. When a new version is ready, say so and let the learner choose the moment. Never reload
during a lesson.

## Use the right tool for each job

| Technique | Decision |
|---|---|
| Service worker, app shell | Yes. The shell opens instantly, always |
| Cache first | Yes, for files whose name changes with their content |
| Stale while revalidate | Only where slightly old data does no harm. Never mix lesson versions |
| Code splitting, tree shaking, lazy loading | Yes: by place, by level, and for every heavy picture or shader |
| Preload, prefetch | Yes: the next lesson is ready before it is tapped |
| Preconnect | No. The app talks to no other server |
| Web workers | Yes: search, scheduling, heavy maths, and drawing where it can move there |
| IndexedDB | Yes, already used. Keep migrations safe |
| Virtual lists | Where a list is long enough to need it. Measure first |
| Skeleton screens | Only for waits over about 300 ms, in the exact shape of what arrives |
| AVIF, WebP | For any still image. Prefer pictures drawn by code |
| Brotli, gzip | Prepare it where the host supports it. Check what the host really sends |
| Transform and opacity animation | Yes, for all interface motion |
| Background Sync | No. There is no server to sync with. Do not add it for show |

Limits, measured on a real Pixel 6 Pro: first screen visible within 1.5 s on a normal mobile connection, repeat visits
within 0.5 s, response to a tap within 100 ms, 60 frames a second for interface motion, and no layout jumps. Heavy
drawing lowers its own quality before it drops frames, stops when nobody sees it, and has a beautiful still version for
reduced motion and for devices without WebGL.

---

# Part 4. What must not break

Freedom is total above this line. Below it, nothing moves.

- **Lesson text, questions, answers and ids.** They were reviewed word by word. New text around them (unit names,
  summaries, times) is yours, and gets a review of its own.
- **Saved progress.** Everyone keeps everything, always.
- Exact mathematics in every picture. A beautiful graph that lies is a failure.
- Free, offline, private: no accounts, analytics, ads or outside servers.
- Nothing is locked. Nothing punishes. Nobody is made to feel guilty for stopping. No coins, chests or tricks to
  bring people back.
- Everyone can use it: keyboard, screen reader, 320 px phones to large screens, contrast of at least 4.5:1, targets of
  at least 44 px, meaning never carried by colour alone.
- Original work only. No copied brand, character, icon set or interface.
- Do not claim human experts, users or awards that do not exist.
- Solid 2.x and the code rules in CLAUDE.md. Where this document and an older design note differ, this one wins.

---

# Part 5. How to work

**Stage A. Structure.** Audit the app as it is and write down everything that confuses. Design the new structure, name
the units, place all 178 lessons, and test it with fresh subagents: "find Bayes' rule", "continue", "what does this
symbol mean", "how far am I from the Attention paper". Any task over three taps means redesign.

**Stage B. Exploration.** Part 2, up to three running directions on the new structure.
**Then stop.** Give the user one address to open on the phone, with a switch between the three, and say which you
would choose and why. Do not go on without an answer.

**Stage C. One perfect slice.** The chosen direction, finished to the last pixel: first load, Today, one level, one unit, one
full lesson, the end of a lesson, and search. Both themes. Measured on the phone. **Then stop again.**

**Stage D. Everything.** All places, states and step kinds, the Lab, the map of ideas, goals, downloads, icons, pictures,
sound and wide screens.

**Stage E. Attack it.** Fresh subagents try to break it: an art director, a complete beginner, a person using only a screen
reader, someone on a bad connection, a performance engineer, a mathematician. Fix and repeat until they run out
of real complaints.

At every stage:

- Look at your own work on screen, at phone size, again and again. Put it next to the best things you know. Write
  down the three weakest points and fix them. Do this at least three times before you call a screen finished.
- When something is merely good, delete it and go again.
- At most 3 subagents at once, on different files. One browser suite at a time, on the phone.
- Small commits. Keep docs/STATE.md current. Never push or deploy without approval.
- If you are unsure between the safe choice and the brave one, build the brave one and look at it.

Somewhere there is a kid who thinks they are stupid at maths. They are going to open this. Make them gasp, and
then make them understand.

Now go and make the thing you would be proud to be remembered for.
