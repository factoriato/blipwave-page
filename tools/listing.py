"""Writes store/listing.txt: the Mac App Store listing draft, with every field's length computed and checked.

    python3 tools/listing.py

Limits from App Store Connect help (checked December 2026): app name and subtitle 30 characters, promotional text 170,
description 4000, keywords 100 bytes; in-app purchase display name 30 and description 45.
"""
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "store" / "listing.txt"

BUNDLE_ID = "com.monkiato.blipwave"
PRODUCT = "com.monkiato.blipwave.pro"

DESCRIPTION = """Blipwave is a music maker for chiptune-style songs: square-wave leads, triangle basses, noise drums and fast arpeggios. It plays like a little hardware synth, grows into a full studio, and writes the bridge between every section of your song.

SMART TRANSITIONS
When one scene changes into another, Blipwave writes a short musical bridge, so the change sounds composed rather than cut. It switches on the next beat, bar or phrase, links different keys with pivot chords, ramps between tempos, and hands the tracks over one at a time. Choose Smooth, Build-up, Drop, Cut or Fade, press Try another for a new take, and Preview to hear it.

BASIC MODE: THE DEVICE
Six big knobs (Tone, Punch, Wobble, Glide, Echo, Crunch), a retro screen, track buttons and a 16-step sequencer. Hold Record and turn a knob to record the motion. Play from the computer keyboard or a MIDI keyboard, with Chord and Arp modes. Queue scenes while the song plays.

ADVANCED MODE: THE STUDIO
The same song in full detail: an arrangement timeline, a piano roll with scale rows and ghost notes, a chord row, a mixer, and in Pro a tracker view, a sound editor with custom waves and automation lanes. Unlimited undo across both modes.

READY-TO-USE EXPORTS
Export the full mix to WAV or MP3. With Pro: seamless loops with loop points in the file, stems per track, transition clips with a JSON file for game engines, MIDI and OGG.

SOUND EFFECTS
A built-in generator for coins, jumps, hits, lasers, explosions and menu blips, with ten presets. Keep the ones you like and export them together.

PRIVATE BY DESIGN
Everything runs on your Mac. No account, nothing uploaded.

BLIPWAVE PRO
A one-time purchase that unlocks every Pro feature, now and in future updates: all transition styles and the full transition editor, all five styles and custom wave instruments, up to 8 tracks and unlimited scenes, the tracker, sound editor, chord row editing and automation, every export, and the full sound effects generator. No subscription."""

# (label, value, limit, unit)
FIELDS = [
    ("Name", "Blipwave", 30, "characters"),
    ("Subtitle", "Chiptune music maker", 30, "characters"),
    ("Promotional text", "Make chiptune music that sounds composed. Turn knobs, tap steps, and let Smart Transitions write the bridge between every section.", 170, "characters"),
    ("Description", DESCRIPTION, 4000, "characters"),
    ("Keywords", "chiptune,8-bit,music,synth,sequencer,tracker,loop,game,retro,beat,sfx,composer,midi,pixel", 100, "bytes"),
    (f"In-app purchase {PRODUCT}: display name", "Blipwave Pro", 30, "characters"),
    (f"In-app purchase {PRODUCT}: description", "Every Pro feature, once, with future updates", 45, "characters"),
]

SCREENSHOTS = [
    ("1-device.png", "Make chiptune music that sounds composed."),
    ("2-transitions.png", "Smart Transitions write the bridge."),
    ("3-studio.png", "Grow into a full studio."),
    ("4-exports.png", "Ready for your game or video."),
    ("5-sfx.png", "Sound effects, built in."),
]


def main() -> None:
    lines = [
        "Blipwave — Mac App Store listing draft",
        f"Bundle id: {BUNDLE_ID}",
        f"In-app purchase: {PRODUCT}, non-consumable, $9.99",
        "Limits from App Store Connect help (checked December 2026). Counts below are computed by tools/listing.py.",
        "",
    ]
    for label, value, limit, unit in FIELDS:
        size = len(value.encode()) if unit == "bytes" else len(value)
        assert size <= limit, f"{label}: {size} {unit} > {limit}"
        lines += [f"## {label}: {size} of {limit} {unit}", value, ""]
    lines.append("## Screenshots (store/*.png, 2880x1800, in this order)")
    lines += [f"- {f}: {t}" for f, t in SCREENSHOTS]
    OUT.write_text("\n".join(lines) + "\n")
    for label, value, limit, unit in FIELDS:
        print(f"{label}: {len(value.encode()) if unit == 'bytes' else len(value)} / {limit} {unit}")


if __name__ == "__main__":
    main()
