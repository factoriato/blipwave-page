# Icon sources

- `app-icon.png`: Blipwave's macOS app icon, 1024 px, on the macOS icon grid (an 824 px rounded square with a soft
  shadow and a transparent margin). Used for `assets/icons/icon-512.webp` and the Open Graph image.
- `app-mark.png`: the icon's small-size cut (fewer, larger dots, made for 16 and 32 px) as a flat tile with no margin
  or shadow, 1024 px. Used for the favicons and the apple-touch icon.

Both are rendered from the icon's SVG design files in the app repository (`design/icons/app-icon.svg` and
`app-icon-small.svg`, the latter cropped to its 824 px tile and scaled to 1024). Then run
`python3 tools/build_images.py` and `node tools/compose.mjs`, as described in those scripts.
