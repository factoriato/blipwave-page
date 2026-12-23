<p align="center">
  <img src="assets/icons/icon-512.webp" width="96" alt="Blipwave icon">
</p>

<h1 align="center">Blipwave</h1>

<p align="center"><strong>Make chiptune music that sounds composed.</strong><br>
A retro music maker for Mac that plays like a little hardware synth and grows into a full studio. Smart Transitions write the musical bridge between every section of your song.</p>

<p align="center">
  <a href="https://factoriato.com/blipwave/"><strong>Website</strong></a>
</p>

---

> ### ⬇️ [Download Blipwave for Mac](https://github.com/factoriato/blipwave-page/releases/latest/download/Blipwave.dmg)
> Free, for macOS 13 or later, Apple Silicon and Intel. Blipwave isn't notarized by Apple yet: the first time you open it, allow it in **System Settings › Privacy & Security › Open Anyway**. All versions are on the [Releases](https://github.com/factoriato/blipwave-page/releases) page. A Windows version will follow later.

---

<p align="center">
  <img src="assets/screens/basic.png" alt="Blipwave in Basic mode: a retro screen showing a pulse wave, six big knobs, track buttons, Chord, Arp and Motion, the scenes row with a Build-up Smart Transition queued, and 16 lit step pads" width="900">
</p>

## What Blipwave does

- **Smart Transitions.** When one scene changes into another, Blipwave writes a short musical bridge: it switches on the beat, bar or phrase, links keys with pivot chords, ramps the tempo and hands tracks over one at a time. Five styles: Smooth, Build-up, Drop, Cut and Fade.
- **Basic mode, the device.** Six big knobs (Tone, Punch, Wobble, Glide, Echo, Crunch), a retro screen, a 16-step sequencer, motion recording, and live playing from the computer keyboard or a MIDI keyboard.
- **Advanced mode, the studio.** The same song with an arrangement timeline, piano roll, chord row, mixer, tracker, sound editor and automation lanes.
- **Ready-to-use exports.** Full mix to WAV or MP3, seamless loops with loop points, stems per track, transition clips with JSON for game engines, MIDI, and a built-in sound effects generator.
- **Fully local.** Everything runs on your Mac. No account, nothing uploaded.

### Blipwave Pro

| | Free | Pro |
|---|:---:|:---:|
| Basic mode: six knobs, 16 steps, Chord, Arp, Motion | ✓ | ✓ |
| Tracks and scenes per song | 4 and 4 | 8 tracks, unlimited scenes |
| Smart Transitions | Smooth, Cut | All five + full editor |
| Styles | Pocket 8-bit, Arcade, Synthwave | All six + custom wave instruments |
| Advanced mode: piano roll and arrangement | ✓ | ✓ |
| Chord row | View only | Edit |
| **Tracker, sound editor, automation lanes** | | ✓ |
| Full mix to WAV or MP3 | ✓ | ✓ |
| **Seamless loops, stems, transition clips, MIDI, OGG** | | ✓ |
| Sound effects generator | 5 presets | All 10 + Mutate + editor |
| **Price** | Free | **$9.99 one-time** |

Pro is a single one-time purchase of $9.99 on [the website](https://factoriato.com/blipwave/#pricing): no subscription and no expiration, and all future updates are included. You get a license to paste into the app.

## Screenshots

| Advanced mode | A Smart Transition |
|---|---|
| ![Advanced mode](assets/screens/advanced.png) | ![Transition inspector](assets/screens/transition-crop.png) |
| **Export** | **Sound effects** |
| ![Export dialog](assets/screens/export-crop.png) | ![Sound effects generator](assets/screens/sfx-crop.png) |

## Status and platforms

- **macOS:** 13 or later, Apple Silicon and Intel.
- **Windows:** planned for later.

## About this repository

This repository hosts Blipwave's public website, served at [factoriato.com/blipwave](https://factoriato.com/blipwave/) (the factoriato.com server's deploy script copies the files collected by `tools/build_site.sh` into its site) and also published by GitHub Pages, whose copy redirects to factoriato.com. Only the page itself is published (`index.html`, `styles.css`, `main.js`, `assets/` and `download/`). The Buy Blipwave Pro button uses the shared checkout scripts at `factoriato.com/buy/` (config and Paddle settings live in the factoriato repository). The app's releases (the DMG and the auto-update files) are published as [releases of this repository](https://github.com/factoriato/blipwave-page/releases) so they can be downloaded publicly. The app itself is developed in a separate repository. The screenshots show the app's demo song in its browser preview mode; `tools/` holds the scripts that capture and prepare them, and `store/` the Mac App Store screenshots and listing draft.

© 2026 Factoriato. All rights reserved.
