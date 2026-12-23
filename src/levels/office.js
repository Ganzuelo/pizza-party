export default function office({ section, plat, gap, flag, enemy, item, trail, over, coffee }) {
  let p
  section(2700, () => {
    // First jumps
    coffee(plat(460, 387, 355))
    p = plat(1040, 446, 357)
    over(plat(1660, 493, 331), 81, 190, [0, -102])
    over(plat(2160, 351, 325), 81, 105, [-68])
    gap(2250, 2500)
    enemy(893, 192)
    enemy(1240, 86, 'scope', p)
    enemy(1850, 152, 'scope')
    item(891, 262)
    trail(2375, 535, 210, [82, 0, 82])
    for (const x of [1450, 2630]) item(x, 631)
  })
  section(2350, () => {
    // Cost savings: three quick cuts with no binders to help
    gap(700, 930)
    gap(1260, 1490, 1095)
    gap(1820, 2050, 1655)
    for (const x of [815, 1375, 1935]) item(x, 470)
    enemy(330, 120, 'scope')
  })
  section(1400, () => {
    // Over the managers
    flag(50, 'Sales promised a PDF export by five.')
    coffee(plat(310, 504, 340))
    over(plat(820, 360, 376), 74, 105, [-74, 0])
    gap(950, 1200)
    enemy(400, 202)
    enemy(660, 106, 'scope')
    trail(1075, 548, 114, [62, 0, 62])
    item(1300, 631)
  })
  section(
    3050,
    () => {
      // Jump puzzle: zigzag up the binders, then drop over the far side
      flag(200, 'Filing climb. Zigzag to the top!', true)
      // Wide enough that an espresso jump from the second binder still falls short.
      gap(800, 2600)
      over(plat(880, 540, 190), 80, 90, [0])
      over(plat(1230, 330, 190), 80, 90, [0])
      over(plat(890, 110, 190), 80, 90, [0])
      over(plat(1230, -110, 190), 80, 90, [0])
      p = plat(1590, -60, 380)
      enemy(1790, 95, 'scope', p)
      over(p, 190, 105, [0])
      over(plat(2060, 190, 200), 80, 90, [0])
      trail(2700, 420, 180, [0, 200])
    },
    'climb',
  )
  section(1300, () => {
    // Run for the door
    over(plat(480, 350, 285), 76, 180, [-100, 0])
    over(plat(130, 487, 350, { travel: 62 }), 81, 190, [0, -102])
    over(plat(840, 469, 360), 82, 195, [0, 0])
    gap(800, 1070)
    enemy(340, 202, 'scope')
    enemy(640, 100)
  })
}
