// The catalog behind the Art Bible. Run `npm run art-bible` after changing it.
//
// Each item is [code, label, description, source, crop, tag, cutout].
//   code    Added to the group's code, so 'DUCK' under MAX becomes MAX-DUCK. Codes get pasted into
//           prompts, so keep them stable.
//   source  A pose key from src/characters.json, or a file path from the project root.
//   crop    Optional left, top, width, height for a file path.
//   tag     Optional status shown on the tile. A set can carry one for all its items.
//   cutout  Optional key from src/generated.json, shown when the source has a painted backdrop.
// Names, stories and looks for the cast come from profiles.json.

const notInGame = 'Not in game'
const draftLevel = 'Draft level'
const draft = 'Draft art'

function heroSets({ prop, cheer, bossCheer, bossLeap, badge, title }) {
  return [
    {
      title: 'Moving',
      items: [
        ['IDLE', 'Idle', 'Standing side on with a sly half smile, ' + prop + ' in the near hand.', 'idle'],
        ['STEP', 'Step', 'Short walking step, front heel down, far fist up.', 'step'],
        ['RUN', 'Run', 'Full running stride with both feet spread wide.', 'run'],
        ['STRIDE', 'Stride', 'The main run pose. Leaning in, back foot kicked up.', 'hero'],
        ['JUMP', 'Jump', 'Mid-air, knees tucked, fist punched up, laughing with eyes shut.', 'air'],
        ['BEND', 'Bend', 'Knees bent, about to jump or duck.', 'bend'],
        ['DUCK', 'Duck', 'Crouched low, eyes squeezed shut, one hand over the head.', 'duck'],
      ],
    },
    {
      title: 'Hurt and falling',
      items: [
        ['SLIP', 'Slip', 'Losing balance, feet sliding forward, wide eyes, arm out.', 'slip'],
        ['PANIC', 'Panic', 'Falling and screaming, limbs flung out, lanyard flying.', 'panic'],
        ['FLINCH', 'Flinch', 'Teeth clenched, hand to the head, knees buckling.', 'flinch'],
        ['RECOIL', 'Recoil', 'Knocked backward off both feet, yelling with eyes shut.', 'recoil'],
      ],
    },
    {
      title: 'Standing and talking',
      items: [
        ['STARE', 'Stare', 'Flat, unimpressed look straight at the camera.', 'stare'],
        ['GLANCE', 'Glance', 'Deadpan face, eyes cut to the side.', 'glance'],
        ['TALK', 'Talk', 'Mouth slightly open, tired aside to the camera.', 'talk'],
        ['BLINK', 'Blink', 'The idle pose with eyes closed.', 'blink'],
      ],
    },
    {
      title: 'Winning',
      items: [
        ['CLEAR', 'Level clear', cheer, 'clearCheer'],
        ['CLEAR-SETTLE', 'Level clear, settled', 'Relaxed smile after the level clear cheer.', 'clearSettle'],
        ['WIN', 'Boss beaten', bossCheer, 'bossCheer'],
        ['WIN-JUMP', 'Boss beaten, jump', bossLeap, 'bossLeap'],
      ],
    },
    {
      title: 'Portraits',
      items: [
        ['BADGE', 'Badge photo', badge, 'assets/' + title.badge + '.png'],
        ['TITLE', 'Title screen', title.note, 'assets/' + title.file + '.png'],
      ],
    },
  ]
}

const heroes = [
  {
    id: 'max',
    code: 'MAX',
    facing: 'right',
    sets: heroSets({
      prop: 'teal laptop',
      cheer: 'Toothy grin and a raised fist, laptop under the other arm.',
      bossCheer: 'Laughing, teal laptop held high overhead, other fist up.',
      bossLeap: 'Jumping for joy with the laptop overhead.',
      badge: 'Front-facing ID photo with a nervous toothy grin on a blue-gray backdrop.',
      title: {
        badge: 'maxBadge',
        file: 'title',
        note: 'Max sprinting past the Pizza Party logo with Gabe and Bill giving chase in the office.',
      },
    }),
  },
  {
    id: 'anita',
    code: 'ANITA',
    facing: 'right',
    sets: heroSets({
      prop: 'iced coffee',
      cheer: 'Smirking toast with the iced coffee raised.',
      bossCheer: 'Open-mouthed cheer, fist raised, iced coffee in the other hand.',
      bossLeap: 'Jumping for joy with a fist up and the iced coffee in hand.',
      badge: 'Front-facing ID photo with one raised brow and a flat frown on a blue-gray backdrop.',
      title: {
        badge: 'anitaBadge',
        file: 'anitaTitle',
        note: 'Anita sprinting past the Pizza Party logo with Gabe and Bill giving chase in the office.',
      },
    }),
  },
]

const villains = [
  {
    id: 'manager',
    code: 'GABE',
    facing: 'left',
    sets: [
      {
        title: 'Patrolling',
        items: [
          ['PATROL', 'Patrol', 'The main pose. Mid-strut, wagging a finger, purple clipboard under one wing.', 'patrol'],
          ['WALK-1', 'Walk 1', 'Long stride, front foot reaching forward.', 'walk1'],
          ['WALK-2', 'Walk 2', 'Weight on one foot, the other tucked up in front.', 'walk2'],
          ['WALK-3', 'Walk 3', 'Pushing off, back foot kicked up behind.', 'walk3'],
          ['WALK-4', 'Walk 4', 'The other foot passing through in front.', 'walk4'],
          ['LOOK-BACK', 'Look back', 'Both feet planted, eyes cut back over the shoulder, finger still up.', 'lookBack'],
        ],
      },
      {
        title: 'Stomped',
        items: [
          ['STOMPED', 'Stomped', 'Squashed short, eyes wide, glasses crooked, wings out.', 'assets/squash.png', [30, 48, 686, 454]],
          ['FLAT', 'Flattened', 'Pancaked on the floor with eyes scrunched and the clipboard still held.', 'assets/squash.png', [746, 198, 753, 286]],
        ],
      },
    ],
  },
  {
    id: 'scope',
    code: 'ADDIE',
    facing: 'left',
    sets: [
      {
        title: 'Patrolling',
        items: [
          ['PATROL', 'Patrol', 'The main pose. Fanged grin, folded-paper claws out, ready to pounce.', 'patrol'],
          ['WALK-1', 'Walk 1', 'Wide stride with both accordion legs spread.', 'walk1'],
          ['WALK-2', 'Walk 2', 'Weight on one leg, the other lifted behind.', 'walk2'],
          ['WALK-3', 'Walk 3', 'Opposite wide stride, arm swung back.', 'walk3'],
          ['WALK-4', 'Walk 4', 'Front leg raised high in a stomp.', 'walk4'],
          ['LOOK-BACK', 'Look back', 'Standing square with eyes cut back to the right.', 'lookBack'],
        ],
      },
      {
        title: 'Stomped',
        items: [
          ['STOMPED', 'Stomped', 'Shocked frown, body squashed, notes bunching up.', 'assets/squash.png', [25, 527, 648, 469]],
          ['FLAT', 'Flattened', 'A flat pile of sticky notes with horns, fangs and the paperclip on top.', 'assets/squash.png', [715, 704, 795, 273]],
        ],
      },
    ],
  },
  {
    id: 'porcupine',
    code: 'BARB',
    facing: 'left',
    sets: [
      {
        title: 'At the cubicle',
        items: [
          ['IDLE', 'Idle', 'Sipping from a mustard mug at the lavender cubicle desk, quills lying back.', 'base'],
          ['BRACE', 'Brace', 'Teeth gritted, shoulders tight, quills starting to lift.', 'brace'],
          ['QUILLS-UP', 'Quills up', 'Snarling with quills shooting straight up and a fist clenched.', 'flare'],
          ['QUILLS-HELD', 'Quills raised', 'Quills held high, glaring over the mug.', 'hold'],
          ['SETTLE', 'Settle', 'Back to the mug with a grumpy side-eye, quills lowering.', 'settle'],
        ],
      },
    ],
  },
  {
    id: 'phil',
    code: 'PHIL',
    // The two designs dress differently, so each set describes its own look.
    look: '',
    facing: 'left',
    sets: [
      {
        title: 'Cannon design',
        tag: 'Approved, not in game',
        look: 'Blue IT polo, black glasses, headset, teal lanyard, white and orange SEND ALL cannon',
        items: [
          ['CANNON', 'Cannon idle', 'Holding the SEND ALL cannon at the hip with a hooked email loaded in the muzzle.', 'previews/friends/phil/v4/phil.png', [74, 0, 1402, 1024]],
          ['CANNON-AIM', 'Cannon wind-up', 'Leaning back to brace and squinting down the barrel.', 'previews/friends/phil/v4/philReactions.png', [74, 142, 860, 713]],
          ['CANNON-FIRE', 'Cannon fire', 'Knocked back by the shot, mouth open, muzzle empty.', 'previews/friends/phil/v4/philReactions.png', [1089, 139, 821, 716]],
          ['CANNON-STOMPED', 'Cannon, stomped', 'Squashed down and wincing, cannon still in hand.', 'previews/friends/phil/v4/philReactions.png', [154, 1150, 645, 355]],
          ['CANNON-FLAT', 'Cannon, flattened', 'Pancaked on the floor along with the cannon.', 'previews/friends/phil/v4/philReactions.png', [1025, 1424, 952, 132]],
          ['CANNON-EMAIL', 'Hooked email', 'The projectile. White and blue email icon on a fishing hook with a red alert dot.', 'previews/friends/phil/v4/phil-letter.png', [240, 70, 770, 1135]],
        ],
      },
      {
        title: 'Mailbag design',
        tag: draftLevel,
        look: 'Pale blue office shirt, dark red tie, blue Herd lanyard, tan shoulder mailbag',
        items: [
          ['IDLE', 'Idle', 'Standing with a sly grin, tan mailbag of sealed letters on the hip.', 'idle'],
          ['WIND-UP', 'Wind-up', 'A hooked letter cocked back behind the head.', 'wind-up'],
          ['THROW', 'Throw', 'Arm stretched out just after letting go of a letter.', 'throw'],
          ['STOMPED', 'Stomped', 'Mouth agape, eyes up, body squashed.', 'impact'],
          ['FLAT', 'Flattened', 'Flat on the floor, teeth clenched, bag beside him.', 'flat'],
          ['LETTER', 'Hooked letter', 'The projectile. White envelope, red wax seal, steel fishing hook.', 'letter'],
        ],
      },
    ],
  },
]

const bosses = [
  {
    id: 'turtle',
    code: 'BEN',
    facing: 'left',
    sets: [
      {
        title: 'Holding a sign',
        note: 'Shown after a pit fall. The sign is blank in the art so the game can write on it.',
        items: [
          ['SIGN-SMUG', 'Sign, smug', 'Raised brow and half smile above a blank white placard.', 'assets/turtle-sign-smug.png'],
          ['SIGN-SYMPATHY', 'Sign, fake sympathy', 'Pouting with sad brows above a blank white placard.', 'assets/turtle-sign-fake-sympathy.png'],
          ['SIGN-DELIGHTED', 'Sign, delighted', 'Huge toothy grin above a blank white placard.', 'assets/turtle-sign-delighted.png'],
          ['SIGN-DISAPPROVING', 'Sign, disapproving', 'Flat stare and one lowered brow above a blank white placard.', 'assets/turtle-sign-disapproving.png'],
        ],
      },
      {
        title: 'Walking',
        tag: notInGame,
        items: [
          ['SHUFFLE', 'Shuffle', 'The main pose. Slow shuffle, smug smile, wax-sealed envelope in both hands.', 'shuffle'],
          ['WALK-1', 'Walk 1', 'Front foot out, heel down.', 'walk1'],
          ['WALK-2', 'Walk 2', 'Weight on the front foot, back foot lifted.', 'walk2'],
          ['WALK-3', 'Walk 3', 'Long opposite stride, leaning back.', 'walk3'],
          ['WALK-4', 'Walk 4', 'Weight on one foot, the other passing through.', 'walk4'],
        ],
      },
      {
        title: 'Stomped',
        tag: notInGame,
        items: [
          ['STOMPED', 'Stomped', 'Sat down hard, mouth open, glasses slipping, envelope held tight.', 'impact'],
          ['FLAT', 'Flattened', 'Flat under the shell with the envelope pinned beneath the chin.', 'flat'],
        ],
      },
    ],
  },
  {
    id: 'bull',
    code: 'RAY',
    facing: 'left',
    sets: [
      {
        title: 'Charging',
        items: [
          ['STAND', 'Stand', 'The main pose. Hunched and furious, teeth bared, gold stopwatch raised.', 'stand'],
          ['WINDUP', 'Windup', 'Crouched low, about to charge.', 'windup'],
          ['CHARGE-1', 'Charge 1', 'Full stretch, back arm thrown behind.', 'extended'],
          ['CHARGE-2', 'Charge 2', 'Legs gathered under him, fist across the chest.', 'passing'],
          ['SKID', 'Skid', 'Leaning back on his heels, eyes wide, trying to stop.', 'skid'],
        ],
      },
      {
        title: 'Out of breath',
        items: [
          ['INHALE', 'Inhale', 'Hands on knees, head up, gasping and sweating.', 'inhale'],
          ['EXHALE', 'Exhale', 'Doubled over, eyes shut, tongue out.', 'exhale'],
        ],
      },
      {
        title: 'Hit and beaten',
        items: [
          ['BOOP', 'Boop', 'Standing up straight, hand on his head, dazed and surprised.', 'boop'],
          ['DEFEATED', 'Defeated', 'Slumped on the floor, hair a mess, stopwatch dangling.', 'defeated'],
        ],
      },
      {
        title: 'Earlier stomp art',
        tag: notInGame,
        items: [
          ['STOMPED', 'Stomped', 'Squashed and shocked, one hand out, stopwatch up.', 'assets/bullStomp.png', [0, 0, 968, 724]],
          ['FLAT', 'Flattened', 'Pancaked on the floor, still gripping the stopwatch.', 'assets/bullStomp.png', [968, 0, 1204, 724]],
        ],
      },
    ],
  },
  {
    id: 'gull',
    code: 'SLY',
    facing: 'left',
    sets: [
      {
        title: 'Flying with pizza',
        items: [
          ['FLY-UP', 'Wings up', 'Wings high, pizza slice in his beak.', 'wingsUp'],
          ['FLY-GLIDE', 'Glide', 'Wings straight out, pizza slice in his beak.', 'glide'],
          ['FLY-DOWN', 'Wings down', 'Wings swept low, pizza slice in his beak.', 'wingsDown'],
          ['FLY-RECOVER', 'Recovery', 'Wings folding back up, pizza slice in his beak.', 'recovery'],
        ],
      },
      {
        title: 'Hit and beaten',
        items: [
          ['DAZED', 'Dazed', 'Drooping in the air, eyes half shut, small stars over his head.', 'dazed'],
          ['STOMPED', 'Stomped', 'Squashed down, beak open, eyes rolling, pizza hugged tight.', 'impact'],
          ['FLAT', 'Flattened', 'Flat on the floor on top of his pizza.', 'flat'],
          ['SEATED', 'Seated', 'Sitting in defeat, wings limp, pizza hanging from his beak.', 'seated'],
        ],
      },
      {
        title: 'Sneaking on foot',
        tag: notInGame,
        items: [
          ['SNEAK', 'Sneak', 'The main pose. Tiptoeing, shifty grin, stolen pizza in both hands.', 'sneak', null, ''],
          ['WALK-1', 'Walk 1', 'Long tiptoe stride, tie swinging.', 'walk1'],
          ['WALK-2', 'Walk 2', 'Balanced on one leg, knee up.', 'walk2'],
          ['WALK-3', 'Walk 3', 'Opposite long stride, tie blown back.', 'walk3'],
          ['WALK-4', 'Walk 4', 'Balanced on the other leg, badge swinging.', 'walk4'],
        ],
      },
      {
        title: 'Flying with an empty beak',
        tag: notInGame,
        items: [
          ['EMPTY-UP', 'Wings up, empty', 'Wings high, nothing in his beak.', 'wingsUpEmpty'],
          ['EMPTY-GLIDE', 'Glide, empty', 'Wings straight out, nothing in his beak.', 'glideEmpty'],
          ['EMPTY-DOWN', 'Wings down, empty', 'Wings swept low, nothing in his beak.', 'wingsDownEmpty'],
          ['EMPTY-RECOVER', 'Recovery, empty', 'Wings folding back up, nothing in his beak.', 'recoveryEmpty'],
        ],
      },
    ],
  },
  {
    id: 'ceo',
    code: 'BILL',
    facing: 'left',
    sets: [
      {
        title: 'In his chair',
        items: [
          ['IDLE', 'Idle', 'The main pose. Lounging with legs crossed and paws folded, smug.', 'assets/ceo.png', [19, 0, 596, 619]],
          ['SHOUT', 'Point and shout', 'Leaning forward, yelling, arm out and finger pointed.', 'assets/ceo.png', [629, 0, 625, 619], notInGame],
          ['POINT', 'Point', 'Pointing and yelling. Matches the size of the tornado frames.', 'assets/billChair.png', [0, 0, 672, 642]],
        ],
      },
      {
        title: 'Tornado',
        items: [
          ['SPIN-UP', 'Spin-up', 'Gritting his teeth, hair blown back, white wind rings around the chair.', 'assets/billReactions.png', [0, 0, 672, 642]],
          ['TORNADO-1', 'Tornado 1', 'White tornado around the chair, Bill facing us and pointing.', 'assets/billSpin.png', [0, 0, 672, 642]],
          ['TORNADO-2', 'Tornado 2', 'White tornado, Bill turned away in profile.', 'assets/billSpin.png', [672, 0, 672, 642]],
          ['TORNADO-3', 'Tornado 3', 'White tornado, only the back of the chair showing.', 'assets/billSpin.png', [0, 672, 672, 642]],
          ['TORNADO-4', 'Tornado 4', 'White tornado, Bill coming around and pointing right.', 'assets/billSpin.png', [672, 672, 672, 642]],
        ],
      },
      {
        title: 'Hit and beaten',
        items: [
          ['DIZZY-1', 'Dizzy left', 'Head lolling left, comb-over wrecked, glasses crooked.', 'assets/billChair.png', [672, 0, 672, 642]],
          ['DIZZY-2', 'Dizzy right', 'Head lolling right, tongue out, comb-over wrecked.', 'assets/billChair.png', [0, 672, 672, 642]],
          ['BOOP', 'Head boop', 'Squashed into the seat, paws up, mouth open.', 'assets/billReactions.png', [672, 0, 672, 642]],
          ['PIZZA-HIT', 'Pizza hit', 'A slice splats on his head, paws up in shock.', 'assets/ceo.png', [20, 623, 601, 631], notInGame],
          ['DEFEATED', 'Defeated', 'Slumped and sulking, covered in melted cheese.', 'assets/ceo.png', [647, 638, 607, 616]],
        ],
      },
    ],
  },
]

const commute = 'Commute'
const office = 'Office'
const hazards = [
  {
    code: 'MANHOLE',
    name: 'Open manhole',
    look: commute + ' hazard. Jump over it',
    sets: [{ items: [['', 'Open manhole', 'Wide, low oval hole with a riveted iron rim, brick shaft and yellow caution stripes.', 'assets/manhole.png']] }],
  },
  {
    code: 'TRAP',
    name: 'Floor trap',
    look: office + ' hazard. Marks the gaps in every indoor level',
    sets: [{ items: [['', 'Floor trap', 'Wide, low rectangular hatch with a steel rim and caution tape on both ends.', 'assets/floor-trap.png', [20, 211, 2132, 304]]] }],
  },
  {
    code: 'CAR',
    name: 'Cars',
    look: commute + ' hazard. Rounded compact cars driven by little old lady moles. Roofs are safe to run on',
    sets: [
      {
        items: [
          ['LAVENDER', 'Lavender car', 'Lavender compact, mole driver with a gray bun and purple glasses.', 'assets/carLavender.png'],
          ['ORANGE', 'Orange car', 'Orange compact, mole driver with cream curls and teal cat-eye glasses.', 'assets/carOrange.png'],
        ],
      },
    ],
  },
  {
    code: 'BUS',
    name: 'School bus',
    look: commute + ' hazard. The roof is safe to run on',
    sets: [
      {
        items: [
          ['', 'School bus', 'Long yellow school bus in side view with a row of empty windows.', 'assets/schoolBus.png'],
          ['MONITOR', 'Hall monitor', 'Passenger. Tan rabbit in a green blazer with a HALL MONITOR badge and a suspicious squint.', 'assets/schoolBusKidV2.png'],
          ['KID', 'Earlier passenger', 'Cheerful tan rabbit in a green turtleneck, looking up.', 'assets/schoolBusKid.png', null, notInGame],
        ],
      },
    ],
  },
  {
    code: 'CHAIR',
    name: 'Rolling chair',
    look: 'Meeting room hazard. Bounce off the backrest',
    sets: [{ items: [['', 'Rolling chair', 'Red-orange office chair with a gold lightning bolt on the backrest.', 'assets/props.png', [99, 23, 456, 613]]] }],
  },
  {
    code: 'POT',
    name: 'Boiling pot',
    look: 'Kitchen hazard. The game draws the steam and the yellow warning sign',
    sets: [{ items: [['', 'Boiling pot', 'Red pot of bubbling water with a yellow hot-steam warning triangle.', 'assets/props.png', [632, 187, 597, 397]]] }],
  },
  {
    code: 'WET',
    name: 'Wet floor',
    look: office + ' hazard',
    sets: [
      {
        tag: notInGame,
        items: [
          ['SPILL', 'Water spill', 'Wide, shallow puddle of clear water with soft highlights. See-through.', 'assets/water-spill.png'],
          ['BUCKET', 'Mop and bucket', 'Yellow janitor bucket on casters with a gray wringer and a mop leaning out.', 'assets/mop-bucket.png'],
        ],
      },
    ],
  },
  {
    code: 'CONE',
    name: 'Traffic cone',
    look: commute + ' checkpoint marker',
    sets: [
      {
        tag: notInGame,
        items: [
          ['UP', 'Upright cone', 'Orange cone with two cream stripes on a dark rubber base.', 'previews/levels/commute/checkpoint-cones/cone-upright.png'],
          ['DOWN', 'Knocked-over cone', 'The same cone on its side, tip pointing right.', 'previews/levels/commute/checkpoint-cones/cone-tipped.png'],
        ],
      },
    ],
  },
  {
    code: 'BOX',
    name: 'Banker boxes',
    look: office + ' obstacle. All four are the same size and stack',
    sets: [
      {
        tag: notInGame,
        items: [
          ['BENEFITS', 'Employee Benefits box', 'Kraft box. The EMPLOYEE BENEFITS label is crossed out with SHRED in red marker.', 'assets/banker-box-benefits.png'],
          ['IVORY', 'Ivory box', 'Plain speckled ivory cardboard.', 'assets/banker-box-ivory.png'],
          ['TAPED', 'Taped box', 'Worn kraft cardboard with a strip of packing tape down the middle.', 'assets/banker-box-taped.png'],
          ['GRAY', 'Gray box', 'Gray-brown cardboard with a small blank yellow sticker.', 'assets/banker-box-gray.png'],
        ],
      },
    ],
  },
]

const props = [
  {
    code: 'ITEM',
    name: 'Pickups',
    sets: [
      {
        items: [
          ['PIZZA', 'Pizza slice', 'Pepperoni slice with a thick crust and dripping cheese.', 'assets/pizza.png', [106, 12, 1078, 1230]],
          ['ESPRESSO', 'Espresso', 'Steaming paper cup with a red lid, orange sleeve and yellow lightning bolt.', 'assets/coffee.png'],
        ],
      },
    ],
  },
  {
    code: 'COOLER',
    name: 'Water cooler',
    look: 'Checkpoint. Tips over once you pass it',
    sets: [
      {
        items: [
          ['', 'Water cooler', 'Cream and teal cooler shaped like a hoodie, with a yellow collar and a blue jug.', 'assets/waterCoolerHero.png', [60, 40, 770, 1624]],
          ['BASE', 'Cooler, jug gone', 'The same cooler with an empty collar.', 'assets/waterCoolerHeroSpilled.png', [64, 30, 620, 844]],
          ['JUG', 'Spilled jug', 'Blue jug on its side, pouring into a puddle.', 'assets/waterCoolerHeroSpilled.png', [750, 330, 962, 550]],
        ],
      },
      {
        title: 'Other designs',
        tag: notInGame,
        items: [
          ['BULL', 'Ray cooler', 'Dark suit, red tie, horns and a gold nose ring tap.', 'assets/waterCoolerBull.png'],
          ['PLAIN', 'Plain cooler', 'White and blue cooler with a water drop icon.', 'assets/waterCoolerIdle.png'],
          ['PLAIN-ACTIVE', 'Plain cooler, active', 'Bubbling teal water, green trim and a green check mark.', 'assets/waterCoolerActive.png'],
          ['PLAIN-SPILL', 'Plain cooler, spilling', 'Jug tipped over and pouring down the side, green check mark.', 'assets/waterCoolerKnockedOver.png'],
        ],
      },
    ],
  },
  {
    code: 'PLATFORM',
    name: 'Platforms',
    sets: [
      {
        items: [
          ['BINDER-RED', 'Red binder', 'Red ring binder lying flat, colored tabs sticking out.', 'assets/binders.png', [483, 397, 390, 79], '', 'book0-nano'],
          ['BINDER-GREEN', 'Green binder', 'Green ring binder lying flat, colored tabs sticking out.', 'assets/binders.png', [1090, 456, 390, 79], '', 'book1-nano'],
          ['LAPTOP', 'Laptop', 'Closed blue laptop in side view.', 'assets/props.png', [11, 907, 605, 151]],
          ['PIZZA-BOX', 'Pizza box', 'Closed red pizza box with a red and cream checkered side.', 'assets/props.png', [623, 896, 625, 156]],
        ],
      },
    ],
  },
  {
    code: 'ELEVATOR',
    name: 'Elevator',
    look: 'Level exit',
    sets: [
      {
        items: [
          ['', 'Elevator', 'Square-cornered teal frame, warm lit car with a gold handrail, up arrow above.', 'assets/elevatorSquare.png', [21, 24, 946, 1550]],
          ['ROUND', 'Elevator, rounded', 'The same elevator with rounded top corners.', 'assets/elevator.png', null, notInGame],
        ],
      },
    ],
  },
]

const nano = (dir, items) => ({
  title: 'Nano Banana version',
  tag: draftLevel,
  items: items.map(([code, label, note, file]) => ['NANO-' + code, label, note, 'assets/' + dir + '/' + file + '.png']),
})
const backgrounds = [
  {
    code: 'STREET',
    name: 'The Commute',
    wide: true,
    sets: [
      {
        title: 'In game',
        items: [
          ['MAX-HOUSE', 'Start, Max’s house', 'Cream cottage with an orange tile roof and teal door, hedges and a far skyline.', 'assets/commuteStartMax.png'],
          ['COFFEE-SHOP', 'Start, coffee shop', 'Corner coffee shop with a striped awning, hedges and a far skyline.', 'assets/commuteStartAnita.png'],
          ['BILLBOARD', 'Middle, billboard', 'HERD Better Together billboard in front of the city skyline.', 'assets/commuteMiddle.png'],
          ['BAKERY', 'Bakery shops', 'Row of small shops with a bakery, hedges and trees.', 'assets/commuteShops.png'],
          ['PLAZA', 'Fountain plaza', 'Tiered stone fountain framed by tall cypress trees.', 'assets/commutePlaza.png'],
          ['HQ', 'HERD HQ', 'Round glass HERD headquarters with a Welcome Back banner.', 'assets/commuteEnd.png'],
        ],
      },
      nano('commute-nano', [
        ['HOUSE', 'Start, house', 'Cream cottage with an orange tile roof on a quiet green street.', 'commuteStart'],
        ['KIOSK', 'Middle, coffee kiosk', 'Bus shelter, striped coffee kiosk and brick townhouses.', 'commuteMiddle'],
        ['BLOCK', 'Brick block', 'Brick corner building, planters, bike racks and an overpass.', 'commuteShops'],
        ['TOWERS', 'Office towers', 'Tall stone and glass office towers with a skybridge.', 'commutePlaza'],
        ['HQ', 'HERD HQ', 'Modern HERD entrance with a Welcome Back banner over the doors.', 'commuteEnd'],
      ]),
      {
        title: 'Early concept',
        tag: notInGame,
        items: [['CONCEPT', 'One-panel commute', 'House, parked cars, bus stop and HERD tower in a single scene.', 'assets/commute.png']],
      },
    ],
  },
  {
    code: 'OFFICE',
    name: 'Return to Office',
    wide: true,
    sets: [
      {
        title: 'In game',
        items: [['', 'Open-plan office', 'Tall arched windows, hanging plants, lavender cubicles and a wood and teal desk in front.', 'assets/office.png']],
      },
      nano('office-nano', [
        ['DOORS', 'Front doors', 'Glass entry doors with sun across a pale tile floor.', 'officeDoors'],
        ['RECEPTION', 'Reception', 'Curved wood desk, HERD sign on a color-block wall.', 'officeReception'],
        ['GARDEN', 'Window garden', 'Long wall of windows above indoor planters.', 'officeGarden'],
        ['LOCKERS', 'Lockers', 'Mail slots and beige lockers beside a coffee nook.', 'officeLockers'],
        ['ELEVATORS', 'Elevators', 'Two steel elevators in a stone wall.', 'officeElevators'],
      ]),
      {
        title: 'Flat-style redesign',
        tag: draft,
        items: [
          ['DRAFT-LOBBY', 'Lobby', 'Glass doors, green reception desk, badge gates and a Welcome Back banner.', 'previews/levels/office/lobby-v4.png'],
          ['DRAFT-DESKS', 'Desk row', 'Three desks with green chairs along a bright window.', 'previews/levels/office/desks.png'],
          ['DRAFT-CUTS', 'Budget cuts', 'One unplugged desk, stacked chairs and packed boxes against a bare wall.', 'previews/levels/office/cuts.png'],
        ],
      },
    ],
  },
  {
    code: 'MEETING',
    name: 'A Quick Sync',
    wide: true,
    sets: [
      { title: 'In game', items: [['', 'Meeting room', 'Evening conference room with purple chairs, URGENT SYNC slide and pendant lights.', 'assets/meeting.png']] },
      {
        title: 'Flat-style redesign',
        tag: draft,
        items: [['DRAFT', 'Conference room', 'Mauve room behind glass with a long table, purple chairs and an URGENT SYNC screen.', 'previews/levels/meeting/conference-v4.png']],
      },
    ],
  },
  {
    code: 'KITCHEN',
    name: 'Total Compensation',
    wide: true,
    look: 'Also Sly Deck’s boss room',
    sets: [{ items: [['', 'Kitchen', 'Retro mint kitchen, yellow awning, ONE SLICE EACH poster and a checkered counter.', 'assets/kitchen.png']] }],
  },
  {
    code: 'SERVERS',
    name: 'Server room',
    wide: true,
    look: 'Ray Factor’s boss room',
    sets: [{ items: [['', 'Server room', 'Dark blue server racks, mint lights, frosted HERD door and a glossy tile floor.', 'assets/serverRoom.png']] }],
  },
  {
    code: 'SUITE',
    name: 'Executive Suite',
    wide: true,
    look: 'Bill Yonaire’s boss room',
    sets: [{ items: [['', 'Executive Suite', 'Curved windows over a purple and orange sunset skyline, pizza trophy and Bill’s portrait.', 'assets/suite.png']] }],
  },
]

const branding = [
  {
    code: 'BRAND',
    name: 'Logo and sharing',
    wide: true,
    sets: [
      {
        items: [
          ['LOGO', 'Logo', 'Puffy cream and yellow PIZZA PARTY lettering with a maroon outline, melted cheese and a slice on top.', 'public/pizza-party-logo.png'],
          ['SOCIAL', 'Social card', 'Max running past the logo with Gabe, Bill, Ray and Sly in the office.', 'public/pizza-party-og.jpg'],
          ['ICON', 'Favicon', 'Single pepperoni slice.', 'public/favicon.png'],
        ],
      },
    ],
  },
]

export const sections = [
  { id: 'heroes', title: 'Heroes', groups: heroes },
  { id: 'villains', title: 'Villains', groups: villains },
  { id: 'bosses', title: 'Bosses', groups: bosses },
  { id: 'hazards', title: 'Hazards', groups: hazards },
  { id: 'props', title: 'Props and pickups', groups: props },
  { id: 'backgrounds', title: 'Backgrounds', groups: backgrounds },
  { id: 'branding', title: 'Branding', groups: branding },
]

// Files in assets/ that hold no art of their own.
export const skipped = {
  'blinks.png': 'eyelid overlays',
}
