# Formal proofs with Lean 4

`formal/` is a separate Lean project that proves the general theorems the curriculum relies on. It is
a development tool: the app never runs Lean, learners never need it, and it shares nothing with the
Node.js or Python environments.

| Use | For |
|---|---|
| SymPy | the answer to one exercise, such as 3 + 4 = 7 |
| Lean | a rule that holds in general, an identity, a derivation used in several lessons |
| Neither | trivial arithmetic needs no Lean proof; fresh AI reviewers check wording and pictures |

## Installation

[elan](https://github.com/leanprover/elan) manages Lean versions in `~/.elan`. Download the release
for your system from its GitHub page and run:

```sh
./elan-init -y --no-modify-path --default-toolchain none
```

Then download Mathlib, already compiled:

```sh
cd formal
~/.elan/bin/lake exe cache get
```

This takes about 8 GB in `formal/.lake` and 4 GB in your home directory.

`npm run verify:lean` finds `~/.elan/bin` even if it is not on your `PATH`.

### In a worktree

`formal/.lake` is not in Git, so each worktree needs its own. Copying it from the main checkout is
quickest, and on Btrfs (Fedora's default) the copy takes almost no extra space. Run from the
worktree's root:

```sh
cp -a --reflink=auto "$(git worktree list --porcelain | sed -n '1s/^worktree //p')/formal/.lake" formal/
```

Or run `lake exe cache get` there, which reuses `~/.cache/mathlib`.

## Versions

`lean-toolchain` pins Lean, `lakefile.toml` pins Mathlib to the release made for that Lean, and
`lake-manifest.json` pins the exact commit of everything. The check fails unless all three name the
same stable release. No nightly builds or release candidates.

To update, choose a version that is a stable tag of both Lean and Mathlib, change `lean-toolchain`
and `lakefile.toml`, run `lake update` in `formal/`, then `npm run verify:lean`, and commit all
three files.

## What passing means

`npm run verify:lean` is part of `npm run check`. It succeeds only if:

1. the versions are pinned as described;
2. no file in `formal/AiMath` contains `sorry`, `admit`, `axiom`, `native_decide` or another way
   around a complete proof, outside comments;
3. every file there builds without errors or warnings, whether or not something imports it;
4. `leanchecker` replays the compiled proofs through Lean's kernel;
5. every claim is a theorem that depends only on Lean's standard axioms (`propext`,
   `Classical.choice`, `Quot.sound`), so a hole hidden in a dependency is found too;
6. every content id in the claims exists.

It does **not** show that the Lean theorem says the same as the sentence in the lesson. A fresh AI
reviewer, the examiner of the [gate](LESSON-STANDARD.md#the-gate), compares them, conditions included.

## Claims

`formal/claims.json` lists what we may call formally verified, and where it is taught:

```json
{
  "id": "claim.log-of-product",
  "statement": "log(ab) = log a + log b for all positive a and b.",
  "theorem": "AiMath.log_of_product",
  "contentIds": []
}
```

`contentIds` holds lesson, step, section or symbol ids from `src/content`. Choose a claim for Lean when
a lesson states it as a general rule and later lessons build on it. The 24 claims are enough for now: new
ones come only in levels 4 to 6. Then:

1. add the theorem to the module for its subject in `formal/AiMath/`, with a doc comment;
2. prefer a theorem Mathlib already has, and import only the modules you need;
3. add the claim with its content ids;
4. run `npm run verify:lean`.

## Troubleshooting

- **Lean is not installed**: install elan as above.
- **Mathlib is not downloaded**: run `lake exe cache get` in `formal/`. Without the cache, Lean would
  compile Mathlib itself, which takes hours.
- **It compiles Mathlib anyway**: stop it. The cache does not match the pinned version: run
  `lake exe cache get!` to download it again.
- **A warning fails the build**: intended, because Lean reports `sorry` as a warning. Fix the cause.
- **depends on unproved ...**: something the proof uses is not proven. Do not add it to the allowed
  axioms.
