# School bus window animation

[Animated gameplay preview](school-bus-window.webp) · [Rabbit passenger sprite](../../../assets/schoolBusKid.png)

When Max or Anita runs toward the third passenger window, the glass slides down. A rabbit kid rises into view and leans to follow the hero overhead. The kid ducks and the window closes after 1.25 seconds. This happens once per bus. With reduced motion enabled, the window holds on the open pose without sliding or tilting.

The window interior is at x = 478, y = 57, width = 82, height = 72 in the 1121 × 330 bus as drawn in game. The animation samples the bus’s existing glass and clips it and the passenger to the window frame.

## Image generation

The built-in ImageGen used [the yellow bus](../../../assets/schoolBus.png) for framing and [the lavender car](car-mole-lavender.png) for character style. The passenger was cropped at x = 251, y = 113, width = 769, height = 961 and resized to 384 pixels tall.

Generate a single cutout game sprite on real transparent alpha, the head and upper shoulders of a young anthropomorphic rabbit passenger peeking upward through one window of the attached yellow school bus. Reference 1 shows the bus into which the sprite will be composited, strictly a placement and palette reference, and reference 2 shows our painted cartoon rendering style and the scale of a character seen through vehicle glass. Do not draw a window, a frame, glass, a vehicle, or anything from either reference. Render only the little passenger, cut out at the chest. The bun is a warm sandy-cream rabbit child with pink inner ears, one ear perked and the other slightly bent, small dark eyebrows, and a simple teal school sweater. A curious, delighted reaction with the chin tilted up and both eyes clearly looking UP toward someone on the roof above them. The head is almost facing the camera, only slightly three-quarter, so the upturned face, pupils aimed up, and one raised eyebrow are obvious. Both small paws at the bottom edge as if holding the sill from inside the vehicle. Keep the ears SHORT enough to read in a squat, square-ish head-and-shoulders crop. Use large, clear features at thumbnail size, warm upper-left light, dark soft outline, gently painted dimensional cartoon shading, and a cozy morning palette. A single centered sprite with visible transparent clearance all around, completely isolated, no floor, shadow, text, effects or background.
