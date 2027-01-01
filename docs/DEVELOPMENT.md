# Development

How to run, check and publish the app. How it is built is in [ARCHITECTURE.md](ARCHITECTURE.md).

## Setup

You need Node.js 24.15 or newer (`.nvmrc` names the tested version) and Python 3.10 or newer.

```sh
npm run setup                                    # installs into node_modules and .venv only
npx playwright install chromium firefox webkit   # once per computer, for the browser tests
npm run dev                                      # http://localhost:5173
```

The proofs also need Lean and about 12 GB of space: see [formal/README.md](../formal/README.md). Without it, run `npm run check -- --skip=verify:lean`. GitHub checks the proofs in any case.

## Checks

| Command | What it does |
|---|---|
| `npm run check` | everything below except the browser tests, and a production build |
| `npm run typecheck` | TypeScript |
| `npm run check:solid` | rejects code for Solid 1 |
| `npm test` | unit tests of the app and the scripts |
| `npm run validate:content` | structure, references, formulas and words of the course |
| `npm run check:methods` | no wrong method gives the right answer, unless a written reason allows it |
| `npm run check:reviews` | no question or text changed after its last review |
| `npm run verify:answers` | proves the answers with SymPy |
| `npm run verify:sympy` | the prover itself works |
| `npm run verify:lean` | checks the proofs in Lean |
| `npm run test:e2e` | builds, then tests in Chromium, Firefox and WebKit, also offline. More than an hour on one computer |

Before a commit, run what belongs to the change:

- **A lesson:** `validate:content`, `verify:answers`, `check:methods`, `check:reviews`. Every changed question or text needs a new review: see [the gate](../gate/README.md).
- **Code:** `typecheck`, `check:solid`, `npx vitest run <file>`, `npx playwright test <file> --project=built`. After a change of a component also `--project=dev`, the only build in which Solid reports its warnings.
- **The number of steps in a lesson:** also `npx tsx scripts/make-glass.ts`.

GitHub runs everything for every push and every pull request ([tests.yml](../.github/workflows/tests.yml)). `main` accepts only a commit for which the job "All tests" passed.

## Other scripts

| Command | What it does |
|---|---|
| `npm run look -- <folder> [what]` | takes pictures of pages and steps, at any size and in both themes |
| `npm run texts -- export` and `apply` | writes the texts of a lesson into one plain file for editing, and back |
| `npm run gate -- sheets`, `compare`, `record` | prepares and saves [reviews](../gate/README.md) |
| `npx tsx scripts/make-glass.ts`, `make-sky.ts`, `make-creature.ts` | make the files in `src/assets` |
| `npx tsx scripts/make-pictures.ts` | makes the pictures in `public/screenshots` and `public/share.jpg` from the last build |
| `node scripts/measure-speed.mjs`, `measure-drag.mjs` | measure frames, memory and delay in Chrome on an Android phone, over USB with `adb` |
| `node scripts/iphone.mjs` | goes through the app in Safari on a simulated iPhone. Needs macOS. On GitHub: the workflow "iPhone simulator", started by hand or by a change of this script |

The top of each script explains its options.

## Publishing

A push publishes nothing. The workflow "Publish to GitHub Pages" is started by hand, works only on `main`, and refuses a commit whose tests did not pass.

1. Merge the pull request, and wait until "All tests" has passed for the new commit on `main`.
2. `gh workflow run pages.yml --ref main`, then `gh run watch <id> --exit-status`.
3. Look at <https://ahmxad.github.io/Ai-Math/>: the update of an older version with progress, a first visit, a direct link to a lesson, the download, and offline use after "Ready to use offline".

`gh run rerun <id>` with the id of an older run should publish that version again. GitHub allows it for 30 days, and nobody has tried it yet.

`npm run build` writes to `dist/`. `npm run build:pages` writes the build for GitHub Pages, below the path `/Ai-Math/`, to `dist-pages/`.

## Dependencies

Versions in `package.json` are exact. A new dependency needs a reason in this section.

- **Node.js 24.15:** `ts-fsrs` needs 24 and `jsdom` needs 24.15. Node.js 25 is not supported by `vitest` or `jsdom`.
- **`workbox-core`, `workbox-precaching`, `workbox-routing`:** for our own service worker. `vite-plugin-pwa` brings the same version of `workbox-build`: update them together.
- **`solid-js` and `@solidjs/web`** have to fit each other: check the peer range. `node_modules/solid-js/CHEATSHEET.md` explains Solid 2, which differs from Solid 1 in many places.
- **TypeScript 7** has no compiler API inside Node.js any more, so `scripts/check-solid.ts` uses the parser of Vite.
- **The text font is a file** in `src/assets/fonts`: Geologica, one variable file with Latin letters only. Its licence is in `public/licenses/`.
- **`npm audit`** may report `glob` and `minimatch`, used by `workbox-build`. They run only during the build. `npm audit --omit=dev` shows what ships.

To update: `npm view <package> version engines peerDependencies`, install the exact version, then `npm ls`, `npm run check` and `npm run test:e2e`.

## When a test fails for no reason of its own

- **"Unknown system error -122":** the folder for temporary files is full. Use another one: `TMPDIR=$PWD/node_modules/.tmp-check`.
- **"You are offline" in WebKit, or `ERR_NETWORK_CHANGED`:** the computer lost or changed its connection. WebKit asks the system, also for pages from the same computer.
- **Playwright cannot start Firefox or WebKit:** it supports Debian and Ubuntu. Elsewhere try `FIREFOX=/usr/bin/firefox` and `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1`.
- **Port 4183 or 5183 is in use:** a test that was stopped by hand left its server running.
- **The traces of a failed run on GitHub:** `gh run download <id>`, then `npx playwright show-trace <zip>`.
