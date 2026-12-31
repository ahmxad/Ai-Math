# AI Math Quest

A free web app that takes a complete beginner from zero mathematics to reading AI research papers. It teaches only the
mathematics that AI needs: 178 short lessons in eight levels, from numbers to transformers and real papers.

It works on a phone, a tablet or a computer. There is no account, no advertising and no tracking. Your progress stays on your
device, so download a backup now and then: Settings, Backup.

**Without the internet:** a lesson that you opened once stays available. For the whole course, tap "Download for offline use" on
the page Course, or in Settings, Downloads. It is about 1 MB to download and takes about 4 MB on the device.

## Install it

The app is online at <https://ahmxad.github.io/Ai-Math/>.

**Android:** open the address in Chrome, tap the three dots, then "Add to Home screen" or "Install app", and confirm.

**iPhone and iPad:** open the address in Safari, tap the Share button, then "Add to Home Screen" and "Add". Open the app once
from its new icon while you are still online. The installed app and Safari keep separate progress.
More: [docs/ios-install.md](docs/ios-install.md).

It was opened in Safari on a simulated iPhone: the pages, the Lab, the download and a lesson without a network worked.
A simulator is not an iPhone, and the app has not been tested on a real one yet.

## Made with AI

AI wrote the lessons, and AI also reviewed them. Software checks the calculated answers (SymPy) and 24 general rules (Lean 4).
No mathematics teacher has reviewed the course, so mistakes are possible. Please report them as an issue.

## Development

SolidJS 2, TypeScript, Vite 8, Tailwind CSS 4, KaTeX, Dexie, ts-fsrs and Workbox. Tests run on
Vitest and Playwright. SymPy checks the answers and Lean 4 the general theorems; neither is part of
the app.

### Local setup

You need Node.js 24.15 or newer (`.nvmrc` names the tested version) and Python 3.10 or newer.

```sh
npm run setup                     # installs into node_modules and .venv only
npx playwright install chromium firefox webkit   # once per computer, for the browser tests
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
| `npm run test:e2e` | builds, then tests in Chromium, Firefox and WebKit, including offline. This takes more than an hour on one computer |

GitHub runs all of them for every push and every pull request, in parallel ([tests.yml](.github/workflows/tests.yml)). `main` accepts only what passed.

`npm run build` writes to `dist/`. `npm run build:pages` writes the build for GitHub Pages, below the path `/Ai-Math/`, to `dist-pages/`.

Rules for contributors and agents are in [CLAUDE.md](CLAUDE.md).

## Licence

The code is under the [MIT licence](LICENSE). The licences of the font and the packages are in `public/licenses/`, and the build adds those of all bundled packages.
