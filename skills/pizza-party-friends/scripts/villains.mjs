// Timings are editable preview defaults. Only the stomp timing comes from the game.
export function villainSheets(role, id) {
  const sheets = []
  function add(name, frames, durationMs, loop, reference, direction = '') {
    const suffix = name[0].toUpperCase() + name.slice(1)
    sheets.push({ name, frames, durationMs, loop, reference, direction, file: id + suffix + '.png' })
  }

  if (role === 'armored' || role === 'legacy') {
    add('reactions', {
      step: 'Opposite patrol step or alternate wingbeat, same baseline and scale as the master.',
      warning: 'Anticipation. Draw back with narrowed eyes, gathering energy for the signature move.',
      ...(role === 'armored' ? {
        attack: 'Commit to the signature attack to the left. Strong extended action silhouette.',
        recover: 'Recover from the lunge or dive with a startled expression, ready to patrol again.'
      } : stomp())
    }, [150, 280, 100, 250], false, role === 'legacy' ? 'squash.png' : null)
    return sheets
  }
  if (role === 'villain' || role === 'thief') {
    add('walk', {
      walk1: 'Near heel plants ahead toward the left. Far toes push off behind.',
      walk2: 'Weight on the near foot under the hips. Far foot lifts and passes forward.',
      walk3: 'Far heel plants ahead. Near toes push off behind. Opposite stride to frame one.',
      walk4: 'Weight on the far foot under the hips. Near foot lifts and passes forward into frame one.'
    }, [130, 130, 130, 130], true, null,
    'Four distinct alternating steps. Grounded feet share a baseline. Keep the body centered. Swing free limbs in opposition. Let existing accessories follow the stride. ' +
      (role === 'thief' ? 'Keep the same stolen pizza slice throughout the sneaky walk. Swing the tie and badge if present.' : 'Retain the prop.'))
  }
  if (role === 'charge') {
    add('charge', {
      windup: 'Telegraph the charge. Lower head and shoulders, bend knees, brace rear foot and shift weight back.',
      charge1: 'Explosive forward lean toward the left. Near leg extends forward and far leg kicks back.',
      charge2: 'Same speed and forward lean. Far leg drives forward and near leg kicks back. Reverse the free arm swing.',
      skid: 'Braking hard, both feet thrust ahead, torso leaning back, eyes wide, loose clothing swinging forward.'
    }, [350, 90, 90, 240], false, null, 'Keep the signature prop visible throughout. No dust clouds or speed lines.')
  }
  if (role === 'flight' || role === 'thief') {
    const wingbeat = {
      wingsUp: 'High upstroke, wings lifted above the back.',
      wingsOut: 'Power stroke, wings spread wide and nearly horizontal.',
      wingsDown: 'Low downstroke, wingtips sweeping below the body.',
      wingsFold: 'Recovery stroke, elbows raised, wing tips folding inward and returning up.'
    }
    const steady = 'Keep the shoulder joint at the same point within each cell, body level, feet tucked. Show both wings and all feather tips. Leave space for the entire wing arc. No baked-in swoop path.'
    const duration = [100, 80, 100, 80]
    add('flight', wingbeat, duration, true, null, steady + (role === 'thief'
      ? ' Hold one pizza slice by the crust in the beak in all four frames. Both wings are free.' : ''))
    if (role === 'thief') {
      const empty = Object.fromEntries(Object.entries(wingbeat).map(([k, v]) => [k + 'Empty', v]))
      add('flightEmpty', empty, duration, true, id + 'Flight.png',
        'Reference 2 is the matching loaded sheet and the exact layout target. Remove the pizza from every beak. The EMPTY beak overrides any prop in the brief or master. Preserve all four wing phases, shoulder positions, body scale, canvas dimensions, cell boundaries and transparent margins exactly. ' + steady)
    }
  }
  add('stomp', stomp(), [85, 1265], false, 'squash.png',
    'A stomp from above. Change the silhouette, keeping identity, costume and prop readable. Same ground line. No attacker, stars, impact marks or loose effects.')
  return sheets
}

function stomp() {
  return {
    crumple: 'Startled impact, shoulders compressed to half height, shocked eyes, feet spread. Bend clothing and props with the body.',
    flat: 'Completely flattened follow-through, very low and wide, eyes shut. Exaggerate a character-specific gag. No injury or gore.'
  }
}
