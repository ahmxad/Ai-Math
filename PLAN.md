# Plan

A box is ticked only after the work was checked. Rules: [CLAUDE.md](CLAUDE.md). Process:
[docs/AGENT-WORKFLOW.md](docs/AGENT-WORKFLOW.md).

## Phase 0: Foundation

- [x] Repository inspected.
- [x] Existing Git state preserved.
- [x] Node.js environment verified.
- [x] Python environment verified.
- [x] Dependency compatibility verified.
- [x] Official Solid 2 migration guide saved.
- [x] CLAUDE.md created.
- [x] Worktree configuration created.
- [x] Draft curriculum contracts created.
- [x] Draft progress contracts created.
- [x] Content directory prepared.
- [x] Pedagogy guide created.
- [x] Content validator implemented.
- [x] SymPy answer verifier implemented.
- [x] Lean 4 environment installed and pinned.
- [x] Starter theorems proven and claims map checked.
- [x] Lean verification part of `npm run check`.
- [x] Solid API checker implemented.
- [x] Python setup command implemented.
- [x] Vite and Solid configured.
- [x] Tailwind configured.
- [x] KaTeX verified.
- [x] Dexie compatibility verified.
- [x] PWA configured.
- [x] Vitest configured.
- [x] Playwright configured.
- [x] Minimal application smoke test implemented.
- [x] Accessibility and offline checks performed.
- [x] Production build passed.
- [x] Git commit created.

## Phase 1: Integrated pilot

On `main`: Claude B builds the app, Claude C writes the lessons, Claude A inspects. Contracts are version 0.

- [ ] App shell and lesson engine built, with all seven step types.
- [ ] Three genuine lessons created.
- [ ] One foundational mathematics lesson.
- [ ] One linear algebra lesson.
- [ ] One calculus lesson.
- [ ] Real interactive visualizations tested.
- [ ] Progress saved and restored.
- [ ] Mathematical answers verified using SymPy.
- [ ] General rules the lessons state proven in Lean and linked in `formal/claims.json`.
- [ ] Beginner teaching quality reviewed.
- [ ] Mobile layouts reviewed.
- [ ] Screenshots inspected.
- [ ] Inspection by Claude A finished.
- [ ] Confirmed findings fixed and rechecked by Claude A.
- [ ] User has tested the app on a phone.
- [ ] User has approved the pilot.
- [ ] Contracts revised and promoted to version 1.

## Phase 2: Parallel agent development

Starts only after the user has approved the pilot and version 1.

- [ ] Approved main baseline verified.
- [ ] App worktree created.
- [ ] Lessons worktree created.
- [ ] Agent boundaries confirmed.
- [ ] Both agents use the same baseline.
- [ ] Setup and checks pass in both worktrees.
- [ ] First milestone of each agent integrated into main.

## Later

App:

- [ ] Map, lesson player, book, Symbol Decoder and hub.
- [ ] Reusable visual renderers.
- [ ] Progress storage with migrations, export and import.
- [ ] Spaced repetition.
- [ ] Rewards that never restrict practice.
- [ ] Self-hosted WOFF2 math font subset.
- [ ] Install guidance, offline and storage messages.
- [ ] Tested on a real iPhone and a real Android phone.

Curriculum:

- [ ] Mathematical foundations.
- [ ] Numbers, arithmetic, fractions and powers.
- [ ] Algebra, variables and functions.
- [ ] Graphs, exponents and logarithms.
- [ ] Linear algebra.
- [ ] Probability and statistics.
- [ ] Calculus and gradients.
- [ ] Optimization and gradient descent.
- [ ] Loss functions and information theory.
- [ ] Neural network mathematics.
- [ ] Attention and Transformer mathematics.
- [ ] Research paper notation and equation literacy.
- [ ] Optional branches, boss battles, chests, badges and placement test.

Release:

- [ ] `npm run validate:content:strict` and `npm run verify:answers:strict` pass.
- [ ] Deployment approved by the user.
