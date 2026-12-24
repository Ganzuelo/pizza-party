# Traffic cone checkpoint

[Gameplay-scale mockup](preview.html) · [Pizza Party art doc](../../../../pizza-party-assets.figcraft)

Both sprites are in the art doc under Props & Items → Hazards → Checkpoint cones.

The two poses share the Commute road contact line at game y=720, with warm light from the upper left. Max appears at his usual 218 px height for scale. The cone art can be shared by both heroes.

- [Upright cone](cone-upright.png) is 415 × 489 px and draws 122 px high in the mockup. Anchor it at the bottom center of the rubber base.
- [Knocked-over cone](cone-tipped.png) is 501 × 361 px and draws 125 px wide in the mockup. Anchor it at 11% across the sprite from the left, where the base touches down. The cone points right.

## Generation prompt

The built-in imagegen tool used the Level 1 gameplay screenshot with Max near the open manhole as its camera and lighting reference. The two transparent poses came from the left and right crops of the same sheet.

```text
Use case: illustration-story. Create exactly TWO isolated 2D gameplay sprites for the SAME orange traffic cone, before and after a character knocks it over. The supplied Pizza Party gameplay screenshot is the art direction, camera and scale reference only. Deliver a genuine transparent RGBA sprite sheet with equal left and right columns, generous transparent margins and a wide gutter. LEFT state: one normal freestanding traffic cone standing upright on its square dark charcoal rubber foot, a tapered safety-orange body with gently rounded tip and two clearly visible cream-white reflective stripes. RIGHT state: the EXACT SAME cone genuinely knocked all the way onto its side, orange tip pointing to the RIGHT, shaft close to horizontal and resting low on the ground, dark square foot clearly tilted and now mostly vertical on the LEFT with the same thickness and two same white stripes running around the laid-down shaft. Preserve the same design, length, stripe positions, base proportions, material and paint between states. A static finished resting pose in each state. Perspective like the screenshot: view from slightly above the pavement, front three-quarter, matching a side-scroller, dark subtle outlines, warm sun from upper left, smooth painted soft 3D forms, enough contrast to read small. Cone intended height on-screen a little above half the raccoon hero, with no other scene content. Each pose has a clear floor contact point and its full silhouette, including all base corners. No external shadows, text, countdowns, signs, symbols, action lines, extra cones, floor, road, characters, or background. Exactly one cone in each half, separated by transparency.
```
