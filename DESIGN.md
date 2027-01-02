---
name: "PhuketLens"
description: "Ink on bone: a quiet warm page where photographs and the map bring the colour."
colors:
  bone: "#f5f4f0"
  warm: "#faf9f7"
  surface: "#f7f6f2"
  panel: "#f2f0eb"
  highlight: "#efeee9"
  white: "#fff"
  ink: "#111"
  ink-hover: "#333"
  muted: "rgb(0 0 0 / .65)"
  line: "rgb(0 0 0 / .1)"
  line-strong: "rgb(0 0 0 / .15)"
  green: "#047857"
  amber: "#8a5a00"
  red: "#9f1d1d"
typography:
  display:
    fontFamily: "IBM Plex Sans, IBM Plex Sans Thai, sans-serif"
    fontSize: "clamp(34px, 3.5vw, 50px)"
    fontWeight: 300
    lineHeight: 1.08
    letterSpacing: "-.025em"
  title:
    fontFamily: "IBM Plex Sans, IBM Plex Sans Thai, sans-serif"
    fontSize: "17px"
    fontWeight: 500
    lineHeight: 1.35
  body:
    fontFamily: "Geist, IBM Plex Sans Thai, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
rounded:
  small: "10px"
  control: "12px"
  card: "16px"
  chip: "999px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    rounded: "{rounded.control}"
    height: "48px"
  button-secondary:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "48px"
  card:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
---

# Design System: PhuketLens

Tokens, fonts, motion and the map card live in `src/app/ink.css`, which both layouts load. `src/app/guide-preview.css` styles the published guide. `globals.css`, `phuket.css` and `broker.css` style the full app.

## Colour

Ink text and controls on a bone page, with white cards. Colour carries meaning only: green for available or owner direct, amber for notices, red for errors, always beside text. Selection is ink, in the list, on the pin and in the filters.

## Type

IBM Plex Sans Light for headings, Geist for body and controls. Thai pages use IBM Plex Sans for everything: no tracking, and a heading line height of 1.32 to 1.35. Numbers are tabular. The font files and their licences are in `src/app/fonts`.

## Surfaces

Resting cards have a hairline and no shadow. Only floating things have one: the map card, pins and menus. Controls are at least 44px tall. Focus is a 2px ink ring.

## Map photo card

`src/components/map-card.tsx` is the one card for every public map.

- It stands directly above its pin and moves with the map. Opening it pans the map until the whole card is visible.
- One card at a time. X, Escape and a press on the empty map close it. Opened from a pin, it takes the keyboard focus and returns it to the pin.
- Hovering or focusing a pin shows a light version after 180ms and never moves the map.
- It shows a photo of the place itself, or the nearest documented photo from `src/data/place-photos.json` with a "Nearby" line. A place photo never stands in for a listed property without that line.
- The photographer and licence are linked in the card. The credits list says how the photos were changed.

## Motion

One curve, `cubic-bezier(.16, 1, .3, 1)`. The first screen arrives once, rows rise 8px, and the card grows from its pin in 260ms. Scroll effects sit behind `@supports`, so content is visible without them. `prefers-reduced-motion` turns everything off.

## Keep

Source credits, sample labels, preview notices, and text beside every status colour. Icons are SVG, never text glyphs.
