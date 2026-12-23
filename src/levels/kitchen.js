export default function kitchen({ section, plat, gap, pot, flag, enemy, item, trail, over, coffee }) {
  section(2070, () => {
    // Hot pots
    flag(70, 'Jump the pots. Watch for steam!', true)
    over(plat(195, 471, 315, { fragile: true }), 81, 105, [-68])
    enemy(1040, 82, 'manager', plat(900, 334, 318))
    coffee(plat(1410, 416, 349, { fragile: true }))
    pot(680, 0)
    pot(1885, 0.83)
    enemy(1250, 190, 'scope')
    trail(678, 296, 101, [70, 0])
    trail(1956, 278, 105, [0, 62])
  })
  section(2350, () => {
    // Steam alley: hop the row or take the boxes above it
    flag(150, 'Steam alley. Pick your moment!', true)
    pot(650, 0)
    pot(1150, 1.1)
    pot(1650, 2.2)
    over(plat(770, 390, 260, { fragile: true }), 76, 100, [0])
    over(plat(1270, 340, 260, { fragile: true }), 76, 100, [0])
    item(900, 631)
    item(1400, 631)
    enemy(2020, 130)
  })
  section(1410, () => {
    // Loose boxes
    flag(50, 'Pizza boxes give way!')
    plat(160, 483, 355, { travel: 80, fragile: true })
    over(plat(710, 364, 310), 81, 190, [0, -102])
    pot(1065, 1.66)
    enemy(460, 185, 'scope')
    trail(1188, 326, 208, [-76, 103, 244])
    item(280, 631)
  })
  section(
    3500,
    () => {
      // Jump puzzle: every box collapses, so keep moving
      flag(250, 'Don’t stop. The boxes won’t hold!', true)
      gap(750, 1850)
      gap(2350, 3260, 1960)
      for (const [x, y, w] of [
        [840, 540, 210],
        [1160, 390, 200],
        [1500, 530, 200],
        [2430, 520, 190],
        [2700, 330, 180],
        [2990, 480, 180],
      ])
        over(plat(x, y, w, { fragile: true }), 80, 90, [0])
      pot(2150, 0.6)
    },
    'collapse',
  )
  section(2290, () => {
    // Last call before the lift
    over(plat(20, 485, 340, { fragile: true }), 74, 105, [-74, 0])
    flag(130, 'Record profits. Bring your own plate.')
    coffee(plat(570, 397, 361, { travel: 48, fragile: true }))
    enemy(1325, 80, 'scope', plat(1160, 468, 354))
    over(plat(1640, 334, 329, { fragile: true }), 81, 105, [-68])
    pot(900, 2.49)
    enemy(230, 131)
    enemy(1780, 221)
    flag(1420, 'The CEO wants a sprint review.', true)
    trail(1005, 315, 104, [-98, 0, 90])
    item(1170, 631)
    trail(2000, 596, 95, [-73, 0, 35, 35])
  })
}
