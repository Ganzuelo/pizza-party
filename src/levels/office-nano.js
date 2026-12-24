// Return to Office without the filing climb, to fit five locked 1600 px scenes.
export default function officeNano({ section, plat, gap, flag, enemy, item, trail, over, coffee }) {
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
  section(2260, () => {
    // Cost savings: three quick cuts with no binders to help
    gap(700, 930)
    gap(1260, 1490, 1095)
    gap(1820, 2050, 1655)
    for (const x of [815, 1375, 1935]) item(x, 470)
    enemy(330, 120, 'scope')
  })
  section(1300, () => {
    // Over the managers
    flag(50, 'Sales promised a PDF export by five.')
    coffee(plat(310, 504, 340))
    over(plat(820, 360, 376), 74, 105, [-74, 0])
    gap(950, 1200)
    enemy(400, 202)
    enemy(660, 106, 'scope')
    trail(1075, 548, 114, [62, 0, 62])
  })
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
