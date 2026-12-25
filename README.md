# Ai-Math
An app to refine your maths skills related to Ai.

**AI Math Quest** takes a complete beginner from zero mathematics to reading AI research papers. It is
a free web app that installs on a phone and works offline, without an account or a server.

Status: in development. All eight levels are complete: Numbers, Functions, Vectors and matrices, Probability, Calculus, How models learn, Transformers, and Reading papers. See [docs/STATE.md](docs/STATE.md).

## Development

SolidJS 2, TypeScript, Vite 8, Tailwind CSS 4, KaTeX, Dexie, ts-fsrs and Workbox. Tests run on
Vitest and Playwright. SymPy checks the answers and Lean 4 the general theorems; neither is part of
the app.

### Local setup

You need Node.js 24.15 or newer (`.nvmrc` names the tested version) and Python 3.10 or newer.

```sh
npm run setup                     # installs into node_modules and .venv only
npx playwright install chromium   # once per computer, for the browser tests
npm run dev                       # http://localhost:5173
```

`npm run check` also needs Lean: see [docs/FORMAL-VERIFICATION.md](docs/FORMAL-VERIFICATION.md).

### Checks

| Command | What it does |
|---|---|
| `npm run check` | everything below except the browser tests, and a production build |
| `npm run typecheck` | TypeScript |
| `npm run check:solid` | rejects Solid 1.x code |
| `npm test` | unit and tooling tests |
| `npm run validate:content` | curriculum structure, references and formulas |
| `npm run check:methods` | no wrong method gives the right answer |
| `npm run check:reviews` | no question changed after its last review |
| `npm run verify:answers` | proves the answer keys with SymPy |
| `npm run verify:lean` | checks the formal proofs |
| `npm run test:e2e` | builds, then tests in Chromium, including offline |

`npm run build` writes to `dist/`. For a site below a path, set it: `BASE_PATH=/Ai-Math/ npm run build`.

### Offline

The first visit downloads the app and needs the internet. After that nothing does. See
[docs/ios-install.md](docs/ios-install.md) for installing on a phone.

Rules for contributors and agents are in [CLAUDE.md](CLAUDE.md).
