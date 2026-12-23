export default function meeting({
  section,
  plat,
  gap,
  chair,
  flag,
  button,
  enemy,
  item,
  trail,
  over,
  coffee,
}) {
  section(2400, () => {
    // Rolling chairs
    flag(80, 'Jump on rolling chairs!', true)
    coffee(plat(220, 439, 332, { lift: 57, phase: 8 }))
    enemy(830, 70, 'scope', plat(690, 313, 311))
    over(plat(1240, 465, 346, { lift: 87, phase: 10 }), 81, 105, [-68])
    over(plat(1930, 473, 370, { travel: 68, lift: 73, phase: 11 }), 74, 105, [0])
    chair(570, 189, 345)
    chair(1930, 258, 475)
    item(360, 628)
    trail(1000, 577, 216, [39, -55, 39])
    item(1755, 292)
    item(1370, 631)
  })
  section(
    3100,
    () => {
      // Jump puzzle: laptops need sign-off and it soon expires
      flag(150, 'Get sign-off! Stand on the button.', true)
      gap(900, 2760, 600)
      const first = button(520, plat(380, 430, 280))
      over(plat(980, 560, 200, { gate: first }), 80, 90, [0])
      over(plat(1240, 390, 200, { gate: first }), 80, 90, [0])
      const middle = plat(1560, 440, 330),
        second = button(1730, middle)
      over(plat(2010, 320, 200, { gate: second }), 80, 90, [0])
      over(plat(2370, 470, 200, { gate: second, travel: 70 }), 80, 90, [0])
      trail(2860, 560, 190, [-40, 60])
    },
    'signoff',
  )
  section(2100, () => {
    // Daily stand-up: chain bounces without touching the table
    enemy(170, 75, 'manager', plat(60, 348, 325))
    over(plat(380, 389, 246), 76, 105, [0])
    flag(430, 'Stand-up ran over. Keep bouncing!')
    enemy(870, 28, 'manager', null, 47)
    enemy(1370, 26, 'scope', null, 52)
    enemy(1870, 27, 'manager', null, 49)
    trail(1120, 262, 100, [72, 0, 72])
    trail(1620, 262, 100, [72, 0, 72])
    item(270, 631)
    item(2060, 631)
  })
  section(2500, () => {
    // Elevator pitch: two lifts in opposite phase
    flag(200, 'Elevator pitch. Time the lifts!', true)
    gap(750, 1620)
    over(plat(860, 430, 240, { lift: 140, rate: 1.8 }), 80, 100, [0])
    over(plat(1270, 430, 240, { lift: 140, rate: 1.8, phase: Math.PI }), 80, 100, [0])
    chair(2080, 230, 400)
    enemy(420, 120)
    item(2080, 330)
  })
  section(1480, () => {
    // Laptop ride
    flag(140, 'Approved! Ride the laptops.')
    over(plat(110, 311, 320), 82, 103, [-38])
    over(plat(480, 470, 362, { travel: 75, lift: 83, phase: 16 }), 74, 105, [0])
    coffee(plat(950, 401, 300))
    chair(650, 215, 540)
    enemy(1100, 95, 'scope')
    trail(250, 612, 114, [-24, -58, -24])
    item(1020, 631)
  })
}
