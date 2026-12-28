# Dependency compatibility

Verified on 2026-12-23, on Fedora 45 x86_64, from `npm view` metadata and by running the tools.
Versions in `package.json` are exact, and `npm ls` reports no invalid or missing peer.

## Installed versions

| Package | Version | Needs Node | Relevant peers |
|---|---|---|---|
| `solid-js` | 2.0.6 | >=22.12 | |
| `@solidjs/web` | 2.0.6 | >=22.12 | `solid-js` ^2.0.6 |
| `@solidjs/router` | 2.0.1 | | `solid-js` ^2.0.0, `@solidjs/web` ^2.0.0 |
| `@solidjs/vite-plugin` | 3.0.1 | >=22.12 | `vite` ^8 or ^9, `solid-js` ^2, `@solidjs/web` ^2 |
| `vite` | 8.4.5 | ^20.19 or >=22.12 | |
| `vite-plugin-pwa` | 2.0.0 | >=20.19 | `vite` up to ^8, Workbox ^7.4.1 |
| `workbox-build`, `workbox-window` | 7.4.1 | >=20 | installed by `vite-plugin-pwa` |
| `workbox-core`, `workbox-precaching`, `workbox-routing` | 7.4.1 | | the same version as `workbox-build` |
| `tailwindcss`, `@tailwindcss/vite` | 4.3.5 | | `vite` up to ^8 |
| `typescript` | 7.1.2 | >=16.20 | |
| `vitest` | 5.1.2 | ^22.12, ^24 or >=26 | `vite` up to ^8 |
| `@playwright/test` | 1.66.1 | >=20 | |
| `jsdom` | 31.3.0 | ^22.22.2, ^24.15 or >=26 | |
| `tsx` | 4.23.16 | >=18 | |
| `@types/node` | 24.19.5 | | matches the Node major version |
| `dexie` | 4.4.7 | | |
| `katex` | 0.19.1 | | brings its own types |
| `ts-fsrs` | 6.0.1 | **>=24** | |

Runtime tools: Node.js 24.24.0 (LTS) with npm 11.21.3, Python 3.15.3, SymPy 1.14.0 with mpmath 1.3.0,
Lean 4.37.1 with Mathlib v4.37.1.

`engines.node` is `>=24.15.0`: `ts-fsrs` needs 24 and `jsdom` needs 24.15. Node 25 is not supported
by `vitest` or `jsdom`.

`solid-js` and `@solidjs/web` have the same version here because that is what the metadata asks
for, not as a rule. Check the peer range on every update.

## Evidence

| Claim | Shown by |
|---|---|
| Solid 2 runtime and Vite plugin work with Vite 8 | `tests/app/app.test.tsx`, dev and production browser tests |
| Router 2 works with Solid 2 | `tests/app/stack.test.tsx` |
| Solid diagnostics reach the tests | `tests/app/stack.test.tsx` fails on purpose and checks that it did |
| The PWA plugin works with Vite 8 | `tests/e2e/pwa.spec.ts`: manifest, service worker, offline start |
| Tailwind 4 works with Vite 8 | built CSS; the browser test checks the button's size |
| KaTeX renders from bundled fonts only | `tests/e2e/app.spec.ts`; any request to another host fails the test |
| Dexie works | `tests/e2e/app.spec.ts`, on Chromium's real IndexedDB |
| FSRS cards fit the progress contract | `tests/app/stack.test.tsx`, a JSON round trip |
| Playwright's Chromium runs on Fedora 45 | the browser tests; no system package was missing |

## Why each addition

- **`workbox-core`, `workbox-precaching` and `workbox-routing`** (2026-12-28): the service worker is our own file now, `src/sw.ts`, because the course must not be stored by itself. It uses the same parts of Workbox as the
  generated one before. They were installed already, through `vite-plugin-pwa`; now the version is named here. Update all Workbox packages together.
- **Fonts are files, not packages** (2026-12-25): Geologica, the text font of Light, is one variable file in `src/assets/fonts`, 48 KB with all
  weights, only Latin. It replaced `@fontsource-variable/figtree`. Its licence, OFL-1.1, is `public/licenses/geologica.txt` and ships with the app.

## Known limitations

- **TypeScript 7** is the native compiler and no longer has the old in-process compiler API.
  `scripts/check-solid.ts` therefore uses the parser that Vite exports.
- **`npm audit`** reports 4 moderate findings in one chain: `glob` and `minimatch`, used by
  `workbox-build`, used by `vite-plugin-pwa`. They run only at build time, on our own file patterns,
  and nothing of them ships: `npm audit --omit=dev` finds nothing. The offered fix is a downgrade to
  `vite-plugin-pwa` 1.1.0. Check again when Workbox updates.
- **npm 11** does not run the install script of `esbuild` (used by `tsx`) and says so. `tsx` works
  without it, so the script is not approved.
- **KaTeX** also bundles WOFF and TTF fonts. Only WOFF2 is precached, about 300 kB for
  all fonts, so a subset of the glyphs in use is not worth the build step yet.
- **Playwright** officially supports Debian and Ubuntu, not Fedora. An update may need system
  packages. Do not use `--with-deps`, which expects apt.
- Safari has not been tested.

## Solid 2 sources

- [solid-2-migration.md](solid-2-migration.md) is the unmodified guide from
  <https://raw.githubusercontent.com/solidjs/solid/main/documentation/solid-2.0/MIGRATION.md>,
  retrieved 2026-12-23. Its relative links point into the Solid repository.
- `node_modules/solid-js/CHEATSHEET.md` ships with the installed version, so prefer it when they differ.
- <https://docs.solidjs.com/> and <https://docs.solidjs.com/getting-started/manual-setup/>

## Updating

Check `npm view <package> version engines peerDependencies`, install the exact version, run `npm ls`,
`npm run check` and `npm run test:e2e`, then update this file. Stable releases only.
