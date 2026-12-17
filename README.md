# Guitar Teacher

A visual guitar teacher for the Mac: songs, scales and soloing on an animated fretboard. Everything runs on your Mac; nothing is uploaded.

## Install

You need an Apple silicon Mac (M1 or later) on macOS 14 or later.

1. Download [Guitar-Teacher.zip](https://github.com/andymerritt07/GuitarTeacher/releases/latest/download/Guitar-Teacher.zip) and double-click it to unzip.
2. Move `Guitar Teacher.app` to Applications and open it.
3. The app isn't notarized by Apple, so macOS blocks it the first time. Open System Settings > Privacy & Security, scroll down and click **Open Anyway**.

## Build it yourself

Install Apple's command line tools (`xcode-select --install`), then run `./build.sh`.


- `web/` the app itself (theory, sound, song listener, lessons, screens)
- `web/demos.js` what the animated teacher says and plays in each lesson step
- `web/drills.js` the hands-on theory exercises, `web/circle.js` the circle of fifths
- `web/teach.js` runs those demonstrations, `web/motion.js` moves the strings, frets and dots
- `mac/` the native window and icon
- `build.sh` rebuilds the app after a change
- `tests/` run with `for t in tests/*.js; do node $t; done`

Progress is saved in `~/Library/Application Support/Guitar Teacher/progress.json`.
