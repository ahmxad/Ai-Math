# Authoring scripts

Working tools for writing lessons, not part of the app and not up to the code standard of the repo. That is
why they are on the branch `authoring-tools` and not in `main`. The JSON files in `src/content` are the source
of truth: a correction made there must also be made here, or the next run overwrites it.

- `lib.py`, `mk.py`: short Python notation in, contract JSON out. `Unit(...).lesson(...)` writes a lesson and its
  book section, `symbol(...)` a glossary entry. Running `lib.py` alone rebuilds the map in the order of
  `docs/CURRICULUM.md`.
- `level-0/`: the lessons of level 0. Order of the files: a, b, c, e, d.
- `level-4/`: the lessons of level 4. Order: a, b, c, d, e; `h4.py` holds what they share. Run them with
  `PYTHONPATH=tools/authoring:tools/authoring/level-4`.
- `level-5/`: the lessons of level 5. Order: a, b, c, d; `h5.py` holds what they share. Run them with
  `PYTHONPATH=tools/authoring:tools/authoring/level-5`.
- `level-6/`: the lessons of level 6. Order: a, b, c, d, e, f; `h6.py` holds what they share, and `model.py` is a second
  version of the mini transformer, in numpy: it writes the numbers in the descriptions of the pictures. Run them with
  `PYTHONPATH=tools/authoring:tools/authoring/level-6`.
- `merge.py <folder>`: like `teacher.py take`, but for lists of single questions.
- `check.sh <script ...> -- <slug ...>`: writes the lessons, validates and proves them, and puts gate sheets and
  screenshots of the named lessons into `tools/authoring/out` (or `$OUT`).
- `stack.sh <name> light|dark <slug ...>`: joins the screenshots of a lesson into one picture. Needs ImageMagick.

Run everything from the root of the repo.
