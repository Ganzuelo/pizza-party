# Commuter school bus

[School bus sprite](../../../assets/schoolBus.png) · [Gameplay-scale comparison](school-bus-scale.png)

The golden school bus approaches from the right on the clear stretch after the first two manholes. Its roof carries Max and Anita while they stand or run. A held jump clears the hood and reaches the roof. The cars wait until the bus has passed the hero before approaching again.

| Measurement | Pixels |
| --- | --- |
| Source crop in the generation | x = 51, y = 73, 2099 × 618 |
| Display size | 1121 × 330 |
| Usable roof | x = 240–1068, y = 1 from the display sprite’s top left |
| Front and rear hubs | x = 150 and 883, y = 261 from the display sprite’s top left |
| Tire radius | 69 at display size |

The tire baseline is the street contact line. The bus drives at 250 px/s. At 264 px tall, the mole cars are about 435 px wide.

## Image generation

The built-in ImageGen tool used the [lavender car’s original painted exterior](car-manager-v2.png) as the style and camera reference. The transparent result was cropped to the bus silhouette.

Create one production-ready transparent raster game sprite of a classic golden-yellow long American school bus for this exact 2D side-scroller. Image 1 is the reference for the softly painted, rounded dimensional cartoon finish, dark soft outlines and warm upper-left light, and the exact camera. Match the car's strict flat side-on orthographic left-facing orientation. The bus has a recognizable conventional SCHOOL BUS silhouette: short projecting rounded hood at the LEFT, driver windshield immediately behind the hood, a long row of simple blue-gray rectangular passenger windows, black rubber school-bus rub rails and black bumpers, two visible black rubber tires with steel hubcaps, and a nearly vertical rear at the RIGHT. No extended mirrors or open stop sign. The long main roof over the driver and passenger cabin is a perfectly horizontal, clean, bright continuous landing line, with only very short rounded corners at each end. Keep EVERY lamp and marker below that line and integrated in the body: no roof hatches, ridges, lettering, lights, or decorations above it. Main roof begins about 18 percent into the image width and extends to approximately 97 percent. Entire vehicle should be approximately 3.15 times as wide as it is tall, broad enough to serve as a platform. View precisely from the side at wheel-center level, no perspective, no visible roof plane, clean read at 330px sprite height. The two wheels sit on exactly one level contact line. Deep golden yellow panels, charcoal trim, warm cream roof highlight, no readable lettering or logos. ONE isolated bus only on genuinely transparent alpha with clear margins on all sides, no road, contact shadow, people outside the vehicle, background, or effects. Center the complete bus in a wide landscape canvas with generous safe clearance around it.
