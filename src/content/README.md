# Curriculum content

Plain JSON. Each file holds one thing of its kind.

| Location | Type in `src/contracts/curriculum.ts` |
|---|---|
| `manifest.json` | `CurriculumManifest`: unit order, map, branches. The course has no chests |
| `placement-test.json` | `PlacementTest`: topics in the order of the map. Its questions are questions of lessons, named by lesson and step |
| `course-map.json` | `CourseMap`: units of four to eight lessons (called parts here), what each lesson really rests on, and the goals |
| `search-words.json` | `SearchWords`: other words for lessons, and how each symbol looks |
| `units/*.json` | `Unit`. The learner knows it as a level |
| `lessons/**/*.json` | `Lesson` |
| `bosses/*.json` | `BossBattle`. Part of the contract, but the course has none |
| `book/*.json` | `BookChapter` with its sections |
| `glossary/*.json` | `SymbolEntry`: a symbol and its Decoder entry |
| `badges/*.json` | `Badge`. Shown in the order of the file names, so these start with a number |

The contracts are the only schema. The validator type-checks each file against them, so a missing,
misspelt or extra field is an error with a line number. A small complete example is in
`tests/fixtures/content/valid`.

## Ids

`kind.lower-case-words`, for example `lesson.what-is-a-variable`. The kinds are `unit`, `lesson`,
`node`, `branch`, `objective`, `step`, `symbol`, `chapter`, `section`, `boss`, `chest` and `badge`.
Ids are unique across all content, except step ids, which are unique within their file. Saved
progress refers to ids, so never rename one that has been released.

## Formulas

A field named `latex` holds pure LaTeX. Any other text may contain formulas between dollar signs:
`"Read $x + 2$ aloud."` A literal dollar sign is `\$`, which JSON writes as `"\\$"`. KaTeX checks
every formula in strict mode.

## Symbols

Refer to symbols by id: the one a lesson teaches in `introducesSymbolId`, earlier ones in
`usesSymbolIds`. Any LaTeX command with a meaning, such as `\sum`, needs a glossary entry whose
`latex` contains it. When `latex` is only an example, such as `[3, 1]` for every vector, `foundIn` lists the
pieces that show the symbol is used. Commands that only arrange a formula, such as `\frac`, do not. A letter
that a lesson only gives as a name to its own table, such as `A` for the shares of attention, goes in `namesSymbolIds`.

## Map

The map is the order of teaching: a node comes after its `prerequisites`. The app uses it for suggestions and never locks a lesson. Nodes without any are listed in
`rootNodeIds`. Every lesson, boss and chest has exactly one node, and both name each other. Core nodes
never depend on an optional branch.

## Answers

Every calculable question carries a specification that SymPy can prove, see
[docs/content/ANSWERS.md](../../docs/content/ANSWERS.md). `conceptual` is only for questions
with nothing to calculate.

## Checking

```sh
npm run validate:content          # shape, ids, references, map, formulas
npm run verify:answers            # proves the answers
npm run validate:content:strict   # also fails while any kind of content is missing
npm run verify:answers:strict     # also fails if there is nothing to prove
```
