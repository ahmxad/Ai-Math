# Light: the chosen direction

The user chose Light on 2026-12-24, after the three prototypes were open on their phone. Cloth and Tape stay in `prototypes/` as a record. This file is what stage 5C needs to
know about it. How it was found: [DIRECTIONS.md](../archive/DIRECTIONS.md). What the app must become: [APP-VISION.md](APP-VISION.md), which wins over this file.

## The idea

**Understanding is standing in the right place.** Every step of the course is one piece of coloured glass in the air, 1845 in all. From most places their shadow is dust. From
one place it is a formula. The learner holds the lamp.

The mathematics behind it is **projection**: the dot product is the length of a shadow, and the same idea carries vectors, matrices, mean and spread, correlation, the slope in a direction and attention.

## Light in the app, since stage 5C

The whole formula can be read from the first day: pieces of unfinished steps stand in their place as dim glass, finished ones are lit. The galaxy, depth and dust lie behind it and around it. Night is the main theme: the glass hangs in the dark and burns. By day the sun shines through it and it throws coloured shadows on plaster. The reasons for every choice are in
[DECISIONS.md](../DECISIONS.md), section "Stage 5C". The rest of this file describes the prototype.

| File | What it does |
|---|---|
| `src/world/space.ts` | The calculation: where a piece hangs, and where to stand so that the lit ones line up |
| `src/world/world.ts` | Springs, flights, the finger, the choice of the level of graphics |
| `src/world/live.ts`, `shaders.ts`, `creature.ts` | WebGL2: glass, thrown light, sky, dust, creature |
| `src/world/still.ts` | The same picture painted once on a 2D canvas. Always painted first |
| `src/world/stage.ts`, `src/components/Stage.tsx` | The only door between a page and the glass: a page has an empty box and says what belongs in it |
| `src/services/graphics.ts` | The saved choice, and `Pace`, which measures frames |
| `scripts/make-glass.ts`, `make-sky.ts`, `make-creature.ts` | Bake the pieces, the sky and the photographs of the creature |

### Measured on 2026-12-25, in the real Chrome of a Pixel 6 Pro, 411 × 794

The final build. "Still" is called "No motion" in the settings.

| | Full | Simple | Still |
|---|---|---|---|
| Frames of the browser, at rest and in flight | 60 per second | 60 per second | 59 to 60 per second |
| Pictures of the glass that are really drawn, at rest | 30 per second | 30 per second | 0 |
| The same in flight | 60 per second | 30 per second | one for each page, painted in 10 to 21 ms |
| Longest frame in flight | 42 ms | 50 ms | 75 ms |
| Longest frame in flight, processor slowed 4 times | 58 ms | not measured | 58 ms |
| Memory of the graphics process that is ours | 210 MB, of which the glass 143 | 169 MB, of which the glass 98 | 86 MB, of which the glass 5 |
| Memory of the page process that is ours | 31 MB | 21 MB | 11 MB |

**Chrome alone needs about 550 MB in its graphics process and 130 MB in an empty tab.** "Ours" is what the app adds to that; "the glass" is what is left after the same app without glass is taken away. Two runs
differ by up to 15 MB.

**Heat, Full, 15 minutes with a new page every 2.5 seconds, on the USB cable:** the skin went from 29.6 to 35.9 °C and the battery from 24.9 to 32.1 °C. Android reported no heat problem, and the frames stayed at 60 per second.

**From the painted to the live picture**, on the laptop, as the distance in OKLab × 100, where nobody sees less than about 2: the whole formula 0.6 to 1.7, a level 2.3 to 2.7, a unit 2.9 to 3.9. Before, close glass
differed by up to 6 and became up to 5 lighter; now it is at most 1.2. The rest is the grain of the live glass, not another colour. The painter does the same calculation as the shader, `closeUp()` in `still.ts`:
change both together.

**Why the older numbers looked wrong:** they counted frames of the browser, not pictures of the glass, so Simple seemed to run at 57 and not at 30. The modes themselves were right: Still never asks for WebGL. It was slow
because the whole picture was painted again in the middle of a page change, up to 76 ms. Now it paints by tone, after the page is shown. The 567 MB were mostly Chrome's own.

**Not measured:** a phone with a weak graphics chip, the battery without a cable, Safari and Firefox.

## The prototype: run it on the phone

1. Phone on USB and unlocked, `adb devices` shows it. The Linux VM of the phone is not needed for this.
2. On the laptop, in the project: `npx vite prototypes`. It always uses port 4200, on the laptop only. "Port 4200 is already in use" means that it still runs.
3. `adb reverse tcp:4200 tcp:4200`. **This link is lost whenever the cable reconnects.** If the page does not open, run it again.
4. In Chrome on the phone: `http://localhost:4200/#light/today`, or
   `adb shell am start -a android.intent.action.VIEW -d 'http://localhost:4200/#light/today' -p com.android.chrome`

The address is `#<world>/<screen>`: `light`, `cloth` or `tape`, and `today`, `level` or `lesson`. Before the `#` can stand `?other` (the other theme), `?bare` (without the black bar, which
is not part of the design), `?still` (no movement) and `?fast` (fewer pixels). The nine first drafts still open by their names, such as `#shadow/today`.

| Tool | What it does |
|---|---|
| `node prototypes/fps.mjs light --shots=<folder>` | Frames per second and pictures **in the real Chrome of the phone** |
| `node prototypes/check.mjs light` | Contrast, touch targets, keyboard, errors, other hosts, in both themes at 390 and 320 px |
| `node prototypes/final.mjs <folder> light [--w=320] [--light] [--still]` | Pictures of the five states. `--light` means the *other* theme, so for Light it is the dark one |
| `node prototypes/flight.mjs <folder> light lesson today 80 260 450 700` | Pictures in the middle of a movement |

## How it works

Everything is in `prototypes/worlds/light.ts`, about 300 lines, with WebGL2 and a 2D canvas and no library. Helpers (`Spring`, `loop`, `still`) are in `prototypes/shared/kit.ts`, the
real lessons in `prototypes/shared/content.ts`. It pretends that 50 lessons are finished.

- **The glass.** `cut()` draws a sign once on a hidden canvas and splits it into exactly as many pieces as there are steps: Voronoi cells, evened out in a few rounds, with a thin gap between them.
  The shapes are fitted once; after that each piece is one instance on the graphics card.
- **The shadow is real.** With the lamp at L and a piece at P, `S = L + (P − L) / a`. `hang()` goes the other way: it puts each piece where the lamp throws it exactly on its own place in the
  sign. Nothing on the wall is painted, so when the lamp moves, the sign falls apart by itself.
- **Three passes:** the shadows into a texture (the darkest wins on white, the brightest in the dark), the wall with its lamp light, then the pieces themselves.
- **Colour** is the level of the step. What is not learned yet is the same colour, pale. The formula fills in the order in which it is read, so colour ends where the learner is.
- **Themes.** Day is a white wall with coloured shadows, the default. Night is a dark wall on which the glass throws coloured light.
- **Type:** Geologica for words, the KaTeX fonts for mathematics. Licences: `prototypes/fonts/OFL.txt`.

| Screen | What happens |
|---|---|
| **Today** | The dust becomes softmax(QKᵀ/√dₖ)V, coloured as far as the learner is. The lamp is the Start button, and it can be dragged |
| **Level** | Four places for the lamp, one for each unit. The lamp of a unit makes its sign: an arrow, u · v, a matrix, Aᵀ. A list with the same four units stands below. A tap on the lit unit opens it |
| **Question** | [3, 2] · [1, 5]. A step to the right is a red rod, a step up a blue one. Their shadows on the ruler are 3 and 2 marks long. The learner sets the mark where the shadow will end, then switches on the light |
| **13 and 17** | 13: one red and five blue. 17: the rods become five red and one blue, so the mistake is seen. "Next" leads on |

**Why the question is exact:** the ruler lies along [3, 2] and is marked in units of the score. A step to the right is drawn as (3, −2) and a step up as (2, 3), both √13 long and at a right angle. Straight
light on the ruler gives 3 and 2. So nobody has to multiply two roots, and the shadow does not end at the tip of an arrow by accident.

## What the reviewers said

Three fresh AI reviewers, never human ones, read the **first draft**, called `shadow`: a wooden solid in a dark room that threw three signs. Places among nine: art director 2, mathematician 2, tired beginner 7.
The rebuilt prototype was not reviewed; the app was, in five rounds, in stage 5C.

| They said about the first draft | In Light now |
|---|---|
| Art director: the idea dies at the question; an ordinary diagram appears, the same for right and wrong | Better: the same glass becomes the rods, and 13 and 17 look different |
| Art director: the shadows are painted, "a lie waiting to be found" | Fixed: calculated for every piece |
| Art director: the block with three letters is too close to the cover of "Gödel, Escher, Bach", and to the shadow sculptures of Fukuda and of Noble and Webster | The block is gone. **The precedents were named from memory: look them up** before showing Light to anybody |
| Mathematician: "shadow times length" is √13 · √13, and nothing can be read as 13 | Fixed with the ruler in units of the score |
| Mathematician: the arrow, disc and W are only labels | **Open:** the four signs of the level are still labels, not projections of real data |
| Beginner: "A triangle, that is the maths I fail" | **Unknown:** the rods and the long shadow may still look like geometry class. Ask a fresh beginner first |
| Beginner: the fourth unit is missing | Fixed |

**About all nine, and still worth reading before 5C:**

- "The same app with a different picture in the hole." Take the picture away: if a working app is left, it failed. Take the words out of the question: if a stranger cannot tell right from wrong, it failed.
- The sentence does the matching for the learner ("3, once; 2, five times"), so they count and do not learn that 3 goes with 1 and 2 with 5. **Light still does this:** its text says "1 red step and 5 blue ones".
- Say what the dot means, give one solved example before asking, and say why AI needs it. Say what "the Attention paper" is.
- "Entry" is a word that a beginner does not know. (It is lesson text, which is frozen: see CLAUDE.md.)
- Everything must come to rest. Words should come out of the material and not only fade.
- Ideas of the art director for this world: the first ten seconds are only the lump, the lamp and the sign that you were afraid of. Each level has its own lamp. Search is a torch in which only the matches throw shadows.
  A text page is an evenly lit wall. **Danger:** theatre that tires the eye, and a hot phone. Reading must be fully lit and still.
- Ideas of the mathematician: one real cloud of points, and only true projections of it. The standard deviation is Pythagoras. The best model is the shadow of the data. Attention scores are shadows of the keys on the query.
  Lines 3x + 2y = 0, 1, 2, … at a right angle to [3, 2]: the dot product is the number of lines that the other list crosses.

## The prototype, measured on 2026-12-24

- **The phone's own Chrome (Pixel 6 Pro):** 60 frames a second on all three screens, the slowest 1% at 16.8 ms in the last run. Two earlier runs had 22 ms on Today.
- **Laptop, `check.mjs`:** no problems in both themes, at 390 and 320 px, with reduced motion; 13 and 17 answered with the keyboard alone.
- **Not measured:** heat and battery, a slow phone, Safari and Firefox, a real screen reader, the time to the first picture.

## Open problems of the prototype

The app solved 1, 2, 3 and 7. In 4, the parts of the formula replace the signs of the units. 5 became one sentence on Today and one on the course page.

1. **Numbers below zero do not work yet.** The acceptance test is the next question of the same lesson, [2, −1, 4] · [3, 5, −2] = −7. `walk()` can only repeat a whole positive number of steps, the ruler goes from −4 to 20, and
   a list of three numbers needs a third direction: a flat drawing is then already a shadow itself. **Start 5C with this**, because the direction depends on it.
2. **Only 13 and 17 have a true picture.** After any other number only the first shadow is shown. 11 and 30 have reviewed feedback, but 30 is not on the ruler.
3. **It is the emptiest of the three**, and its level says the least about single lessons: 20 lessons are only four names. A unit has no screen yet.
4. **The signs of the units are drawn by hand.** 36 units need 36 honest pictures.
5. **The formula is 5C's hero but means nothing to a beginner on the first day.** Today has only one line about it, and at 320 px not even that.
6. On the level the text of the last unit is close to the lamp and its glow.
7. The glass is decoration for somebody who cannot see it: the canvas is hidden from screen readers. Each picture needs an `altText`.
8. There is one question of one kind. The app has more kinds of steps: see `src/components/steps`.

## What 5C must decide or respect

- 5C is one perfect slice: first load, Today, one level, one unit, one full lesson, the end of a lesson, and search. Both themes. Measured on the phone. Then stop again. Part 3 of the vision has the numbers for the first load.
- Places and words come from [STRUCTURE.md](STRUCTURE.md), states from [SCREENS.md](../SCREENS.md).
- `prototypes/` never ships. The code goes into `src` as Solid 2 components, under all rules of CLAUDE.md: tokens, `altText`, tests by role, no new dependency without its entry. Geologica would be new there and needs its licence in the app.
- Shaders are tried **on the phone** after every change. The Pixel refused code that the laptop accepted, and the page stayed black.
