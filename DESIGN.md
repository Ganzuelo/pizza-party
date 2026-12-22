---
name: Pizza Party
description: A raccoon races through a sunlit office to clock out by five.
colors:
  primary: "#ffb324"
  button-highlight: "#ffe471"
  button-ink: "#3b213d"
  progress: "#6ce7c3"
  plum: "#261631"
  plum-light: "#523457"
  cream: "#fff8e9"
  surround: "#171326"
  paper: "#fff1d6"
  paper-ink: "#392342"
typography:
  display:
    fontFamily: "Lilita, sans-serif"
    fontWeight: 400
    fontSize: "116px"
  headline:
    fontFamily: "Lilita, sans-serif"
    fontSize: "4cqw"
    lineHeight: 1
  action:
    fontFamily: "Lilita, sans-serif"
    fontSize: "2.35cqw"
  body:
    fontFamily: "Lilita, sans-serif"
    fontSize: "1.6cqw"
    lineHeight: 1.4
  label:
    fontFamily: "Lilita, sans-serif"
    fontSize: "1.5cqw"
rounded:
  key: "0.6cqw"
  panel: "2cqw"
  action: "4cqw"
  circle: "50%"
spacing:
  control-gap: "0.48cqw"
  action-inset: "2.2cqw"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.button-ink}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
    height: "5cqw"
    padding: "0 2.2cqw"
  button-utility:
    textColor: "{colors.cream}"
    rounded: "{rounded.circle}"
    width: "4.05cqw"
  button-jump:
    textColor: "{colors.paper-ink}"
    rounded: "{rounded.circle}"
    width: "8cqw"
  keycap:
    rounded: "{rounded.key}"
    height: "2.5cqw"
    padding: "0 0.52cqw"
  review:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.paper-ink}"
    rounded: "{rounded.panel}"
    padding: "2.6cqw 3.6cqw 2.45cqw"
---

# Design System: Pizza Party

## Overview

**Creative North Star: "Open-Plan Plains"**

The office looks cheerful even when the workload bites. The raccoon runs past pastel cubicles and a smiling productivity poster while the pigeon manager and a pink heap of sticky notes block the way.

**Key Characteristics:**

- Soft daylight behind sharply defined animal sprites
- A wooden desktop and ring binders in the office, walnut tables and blue laptops in the meeting room, and tiled counters and pizza boxes in the kitchen
- Dark plum controls, gold rewards and short office jokes

## Colors

Gold connects the main action to the pizza slices and espresso glow. Mint tracks distance. Cream lettering stands out on the plum heads-up display (HUD). Pause and review panels reverse this pairing with dark type on warm paper.

## Typography

The opening illustration stacks the glossy Pizza Party lettering between the raccoon and two executives in black suits and ties. Lilita One ships under the local name Lilita. Use this rounded face for counts (34–35 pixels) and brief prompts (32 pixels). HTML controls scale with the game width, with 1cqw equal to 1% of that width.

## Layout

Center the 1600 × 900 scene at 16:9. On the title screen, place the start actions and input hints on the teal desktop in landscape. During play, hearts and pizza slices sit at top left, the progress track at top center and time and controls at top right.

Coarse pointers or widths up to 800px switch to touch controls. In portrait, use the dark space around the scene for utilities above and actions below. Keep left and right together under the left thumb and jump under the right.

## Elevation & Depth

The office scrolls at about one fifth of the desk speed. Soft contact shadows anchor feet to landing surfaces. Use a warm halo for espresso and brief bursts for pickups. Reduced motion removes camera shake and cuts particle counts.

## Shapes

Match round drawer pulls with circular controls. Use pill shapes for counters and the gold action, softly rounded rectangles for keys and paper, and crisp horizontal binder tops for landings.

## Components

- **Clock in and replay** use a bright top edge and amber underside. Buttons brighten on hover, shrink on press and show a white keyboard focus ring.
- **Controls** pair arrow and Space keycaps with short verbs. Touch movement buttons darken the scene behind their arrows. Jump is gold.
- **Pause and review** place a cream sheet over a dimmed scene. Dashed rules frame the two-column details. The sheet straightens in portrait.

## Do's and Don'ts

- **Do** leave room around the raccoon for the next landing.
- **Do** mark hazards with stripes and words and saved checkpoints with a check mark.
- **Don't** stretch the office to fill a portrait screen.
- **Don't** cover a jump with a status message.
