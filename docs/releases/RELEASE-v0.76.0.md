# solMaxima 0.76.0 · Phones

Some students could not play solMaxima on their phones while other games, such as Tower Swarm, worked. This
release makes the game start on more phones and use less memory once it has started.

## Starts on more phones

- **One script instead of about 150.** The game page used to load each module separately through an
  *import map*. iPhones only understand import maps from iOS 16.4, and older Android browsers not at all, so
  on those phones the game never started. `npm run build` now also bundles `src/corridor-app.js` and
  everything it imports (three.js included) into `dist/solmaxima.bundle.js`, made for Safari 15 and newer,
  and the built `index.html` loads that one script. Phones download 47 files at start instead of 213, so a
  weak connection is far less likely to break the start.
- **Names are kept in the bundle.** Whitespace and syntax are minified, but variable names are not: three.js's
  KTX2Loader builds its texture worker from the text of one of its functions, which must keep its names.
- **A start-up guard** in the built page patches `at`, `findLast`, `findLastIndex`, `Object.hasOwn` and
  `structuredClone` for iOS 15.0–15.3. If the game cannot start (no WebGL 2, the game file does not load, an
  error while loading, or loading takes over a minute), the student sees "solMaxima could not start", the reason,
  Try again and Continue anyway, instead of a blank screen.

## Uses less memory

- **Scenery is built straight into compact arrays.** Building an area's valley (about 440,000 triangles and
  1.4 million vertices) used to collect every number in growing JavaScript lists first, which needed over
  200 MB of extra memory for a moment. Placements are now recorded and written once into exactly sized typed
  arrays. The scenery is byte for byte the same (checked for all three areas); the start-up memory peak in
  Chrome on a phone-sized screen is about 230 MB instead of about 380 MB.

## Offline cache

The offline shell caches the bundle, `config.js`, the styles and the Basis transcoder instead of the separate
modules: 41 files.

## For developers

- `src/` is unchanged in how it loads: `src/index.html` and the preview pages still use modules, and the tests
  run against `src/`. The bundle is made by `scripts/bundle-page.mjs`, which `scripts/build.mjs` runs; the
  build-sync test covers it like every other built file.
- `tests/app-shell.test.mjs` now expects the bundle (not `corridor-app.js` or `vendor/three.module.min.js`) in
  the offline shell.
