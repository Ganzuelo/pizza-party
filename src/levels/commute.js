// Both heroes run the same street. Only the opening scenery changes. The level is as long as
// its five painted panels, so the street stays locked to the road under the hero's feet.
export default function commute({ section, gap, flag, item, trail, traffic, passerby }) {
  section(1500, () => {
    // Meet the cars: one at a time, all oncoming
    passerby(330, 1000, 1)
    traffic(480, 1500, ['left'])
    trail(850, 631, 130, [0, 0, 0])
    trail(1250, 350, 125, [70, 0, 70])
  })
  section(1500, () => {
    // Watch the road as well as the traffic
    flag(110, 'Mind the open manhole!', true)
    traffic(0, 1500, ['left'])
    trail(400, 380, 130, [80, 0, 80])
    trail(680, 631, 130, [0, 0])
    gap(900, 1074)
    trail(987, 380, 130, [80, 0, 80])
  })
  section(1700, () => {
    // Teach the bus roof over clear road before cars start coming from behind.
    flag(110, 'Hold jump to land on the school bus!', true)
    traffic(100, 1700, ['bus', 'right', 'right', 'right', 'left'])
    passerby(650, 1700, -1)
    trail(650, 350, 125, [70, 0, 70])
    trail(1010, 631, 130, [0, 0])
    trail(1400, 350, 125, [70, 0, 70])
  })
  section(2860, () => {
    // Rush hour both ways. The espresso clears the road, and the last scene is free of cars.
    flag(110, 'Rush hour! Grab the espresso.', true)
    traffic(100, 2860, ['left', 'left', 'right', 'right'])
    item(430, 520, 'coffee')
    trail(780, 631, 130, [0, 0])
    trail(1087, 380, 130, [80, 0, 80])
    gap(1520, 1694)
    trail(1607, 380, 130, [80, 0, 80])
    trail(2150, 631, 130, [0, 0])
  })
}
