# solMaxima 0.64.0 · Phones

Some students could not play solMaxima on their phones while other games worked. This release makes the game
start on more phones and use less memory once it has started.

## Starts on more phones

- **One script instead of about 150.** The page used to load each module separately through an *import map*,
  which iPhones only understand from iOS 16.4 (and older Android browsers not at all). The game now runs from
  one bundled script, `dist/solmaxima.bundle.js`, made for Safari 15 and newer. Phones download 38 files at
  start instead of 187, so a weak connection is far less likely to break the start.
- **Small patches for iOS 15.0–15.3**, for the few newer JavaScript helpers the game uses.
- **A message instead of a blank screen.** If the game cannot start (no WebGL 2, the game file does not load,
  an error while loading, or loading takes over a minute), the student sees "solMaxima could not start", the
  reason and a Try again button.

## Uses less memory

- **Scenery is built straight into compact arrays.** Building an area's valley (about 440,000 triangles)
  used to collect every vertex in growing JavaScript lists first, which needed over 200 MB of extra memory
  for a moment. Now the start-up peak is about 235 MB instead of about 370 MB in Chrome. The scenery is
  byte-for-byte the same.
- **Creature textures on phones.** On a phone-sized screen (or a device reporting 4 GB of memory or less),
  creature textures are drawn at 1024 × 1024 instead of 2048 × 2048 after loading: about 5 MB instead of
  21 MB of graphics memory each, with no visible difference at phone size. The model files are unchanged,
  and tablets and computers keep the full textures.

## Tidying

- Removed 9 old Ravenclaw rig files (`dist/assets/rigs/ravenclaw-0.bin` … `-8.bin`, 3.7 MB) that newer
  files had replaced. Nothing loaded them.
- The offline cache keeps the bundle and `config.js`, not the separate modules: 29 files instead of 180.

## For developers

- The modules in `dist` stay the source; the tests run against them. After changing any module run
  `npm run bundle` (it needs `npm install` once for esbuild); it rebuilds the bundle, stamps its hash into
  `index.html` and refreshes the offline shell.
- `npm run build` fails if the bundle is older than the modules or if `index.html` loads modules again.

## Tests

`npm run build` passes and all 622 tests pass. The shell test now expects the bundle in the offline cache.
