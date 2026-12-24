export default function mailroom({ section, plat, gap, flag, enemy, item, trail, over, coffee }) {
  section(2000, () => {
    // Meet Phil: one letter at a time on open floor
    flag(250, 'Phil winds up, then throws. Jump the letter!', true)
    enemy(1300, 0, 'phil')
    trail(800, 470, 125, [70, 0, 70])
    item(1300, 330)
    trail(1690, 631, 120, [0, 0])
  })
  section(2100, () => {
    // Two routes: letters cover the shelves, Gabe covers the floor
    flag(120, 'Letters up top. Gabe down below.')
    over(plat(560, 500, 300), 80, 100, [0, 0])
    const desk = plat(1200, 420, 340)
    enemy(1420, 0, 'phil', desk)
    enemy(950, 170)
    item(1300, 340, 'pizza', desk)
    trail(950, 631, 150, [0, 0])
    item(1790, 631)
  })
  section(2200, () => {
    // Phil covers the regulars. The espresso charges through all of them.
    flag(110, 'Reply all! Grab the espresso or pick them off.', true)
    coffee(plat(300, 455, 300))
    enemy(900, 130, 'scope')
    enemy(1290, 130)
    enemy(1760, 0, 'phil')
    over(plat(960, 430, 280), 80, 100, [0, 0])
    trail(1290, 631, 130, [0, 0, 0])
    item(1760, 330)
    item(2030, 631)
  })
  section(2350, () => {
    // Letters skim the far ledge, so time the landing
    flag(130, 'Mind the drop. Time your landing!', true)
    enemy(420, 110, 'scope')
    gap(800, 1700, 620)
    over(plat(910, 540, 230), 80, 95, [0, 0])
    over(plat(1300, 440, 240, { travel: 60 }), 80, 95, [0, 0])
    enemy(2110, 0, 'phil')
    item(1800, 631)
    item(2110, 330)
  })
  section(2200, () => {
    // Crossfire: two Phils, with Gabe between them and boxes that drop overhead
    flag(120, 'Two Phils. Zero verified senders.', true)
    enemy(700, 0, 'phil')
    enemy(1160, 130)
    enemy(1700, 0, 'phil')
    over(plat(880, 480, 250, { fragile: true }), 80, 95, [0, 0])
    over(plat(1260, 370, 250, { fragile: true }), 80, 95, [0, 0])
    item(700, 330)
    item(1700, 330)
    item(1950, 631)
  })
}
