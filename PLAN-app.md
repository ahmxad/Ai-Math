# App plan (Claude B)

## Done

- Shell, home page, light and dark themes, bundled text font.
- Lesson player with all seven step types, feedback for each mistake, unlimited tries.
- Eight pictures, moved by dragging, slider or buttons. See [docs/PICTURES.md](docs/PICTURES.md).
- Symbol Decoder, as a page and inside each step.
- Progress in IndexedDB: resumes after the last answer, retries failed saves, never overwrites data
  from a newer version. Backup and restore through a file.

## Next, after the lessons are written

- [ ] Integrate the three lessons and review them at phone sizes, in both themes.
- [ ] Browser tests that finish real lessons, offline too.

## Requests

For the contracts. None blocks the pilot.

1. `SliderLabStep`: which part of the picture a parameter moves is a convention, described in
   docs/PICTURES.md and tested, but not typed. Decide before version 1 whether the contract should say it.
2. `gradient-descent` has no height range, unlike the other graphs. The app derives it from the curve.

## Not built, on purpose

XP, coins, streaks, badges, bosses, chests, placement test, book and spaced review are outside the
pilot. The saved record keeps their fields at zero.
