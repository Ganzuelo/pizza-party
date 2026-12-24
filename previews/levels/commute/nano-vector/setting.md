# The Commute (Nano) · vector background study

Follow the latest draft from the cottage through the bus shelter and coffee stand, past the brick shops and plaza, and under the skybridge to Herd HQ. Keep its warm morning light and existing straight curb. The panorama uses one opening for both heroes.

The source plates are the five 1600 × 1078 PNGs in `assets/commute-nano/`, in campaign order. The proof uses an 8000 × 900 coordinate space with the 178 px of jump headroom above the visible frame. Keep the existing skyline and camera framing. The replacement curb starts at y=646 and the road starts at y=674. Feet, tires and manhole openings use the game ground at y=720.

- **Painted scenery** comes from the five original plates.
- **Curb and road** are editable groups in `road.svg`. The roadside shadow and surface shading are separate within the road group. The SVG is transparent above the curb so the scenery can be swapped without editing the vector layer.
- **Layout guides** in `index.html` show the curb, panel cuts, ground, both manholes and the painted exit. The optional foreground uses the current Max, Anita, bus, car and manhole art. The character and vehicle positions are staged for scale. Traffic moves in the game.

Open `index.html` for the original/vector comparison. The Shelter, Shops, Plaza and Skybridge buttons center the four panel cuts. The 1:1 control widens the 1600 × 900 frame on narrow screens so you can pan across it at native resolution. Keep background exports free of the scale sprites and guides.
