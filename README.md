# Guitar Teacher

Run `./build.sh` once to make `Guitar Teacher.app`, then double-click it. It needs an Apple silicon Mac on macOS 14 or later, with Apple's command line tools (`xcode-select --install`). Everything runs on this Mac; nothing is uploaded.

- `web/` the app itself (theory, sound, song listener, lessons, screens)
- `web/demos.js` what the animated teacher says and plays in each lesson step
- `web/teach.js` runs those demonstrations, `web/motion.js` moves the strings, frets and dots
- `mac/` the native window and icon
- `build.sh` rebuilds the app after a change
- `tests/` run with `for t in tests/*.js; do node $t; done`

Progress is saved in `~/Library/Application Support/Guitar Teacher/progress.json`.
