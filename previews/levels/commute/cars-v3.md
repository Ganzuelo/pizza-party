# Commuter cars with mole drivers

The lavender car has a slate-gray mole in round berry-colored spectacles and a mint cardigan. The orange car has a cocoa-brown mole in teal cat-eye glasses and a raspberry scarf. Both sit low enough that their eyes barely clear the steering wheel.

| Sprite | Source size | Display size | Front and rear wheel centers | Tire radius |
| --- | --- | --- | --- | --- |
| [Lavender](car-mole-lavender.png) | 955 × 580 | 435 × 264 | (199, 478), (768, 478) | 100 px |
| [Orange](car-mole-orange.png) | 955 × 584 | 432 × 264 | (199, 480), (768, 480) | 102 px |

Wheel measurements are in source pixels from the sprite’s top left. Draw the cars facing left and anchor the bottom edge at the street contact line. The [animated preview](cars-v3.html) draws five rotating slots on each painted hubcap. Wheel rotation follows signed horizontal travel divided by the displayed tire radius. The preview starts paused when reduced motion is enabled.

- [Scale comparison with Max and Anita](car-scale-v3.png)
- [Obstacle mockup with the bus shelter and manhole](obstacles-preview-v3.png)

The cars are ready for the Commuter level’s layout and jump-clearance testing when it is wired into the campaign.

## Image generation

The built-in ImageGen tool edited each of the previous transparent sprites separately. The resulting PNGs were resized to the original 955 px width.

### Shared prompt

Precisely edit the attached existing game sprite. It is a full-size strict side view of a small bubble hatchback facing left. Preserve the exact car pose, crop, body color, rounded outline, wheel centers, mirrors, trim, door edges and existing shape of both windows. Replace the character INSIDE the front side window with a very short elderly female anthropomorphic mole in a seated driving pose. Her head stays low at the lower left of the opening, right behind the original black steering wheel. Large clearly outlined eyeglasses and tiny squinting eyes peep JUST over the top of that steering wheel. Her black-tipped long tapered mole snout points LEFT, toward the road. Two small paws clutch the wheel when visible. Leave roughly the upper 45 percent of the front side window visibly EMPTY blue so her shortness is the visual gag. The character should read clearly in a car shown just 264 pixels high, with a recognizably mole-like pointed snout, small eyes, velvety fur and almost invisible ears. Use the source's painted softly shaded cartoon style with a clean bold glasses silhouette. Retain the car's existing dark wheel and original plain hubcap artwork. The rear passenger window remains empty blue. One complete car on genuinely transparent alpha, with a thin clear margin, centered and filling the image. No graphics, characters or elements outside the car, no background, no ground shadow.

### Lavender car

Reference: [car-manager-v2.png](car-manager-v2.png)

This lavender car's driver is a slate-gray mole with a tucked little silver hair bun, round berry-purple spectacles, and a mint-green knit cardigan just visible at the window sill. Wide round glasses, tiny nose, intent little squint. Remove the pigeon, clipboard, dark suit and raised finger altogether.

### Orange car

Reference: [car-porcupine-v2.png](car-porcupine-v2.png)

This orange car's driver is a warm cocoa-brown mole with short soft cream-gray curls, teal cat-eye glasses and the hint of a muted raspberry scarf. Slightly longer tapered mole snout and stubborn squint. Remove the porcupine, quills and coffee cup altogether.
