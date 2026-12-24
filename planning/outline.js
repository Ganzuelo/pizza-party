// The live entries follow the sections in src/levels. The last column is a proposed prop or line.
export const outline = {
  commute: {
    art: 'commuteEnd',
    prop: 'carOrange',
    pace: 'Dodge',
    premise:
      'Working from home ended at 9 a.m. Max leaves the house, Anita leaves the coffee shop, and everybody else is already driving to a video call.',
    steps: [
      [
        'Pull out',
        'Walk on a clear road first. Then jump oncoming cars or run across their roofs. A horn and headlights come before each one.',
        'Hybrid means both days are in the office.',
      ],
      [
        'Roadworks',
        'Clear an open manhole while the traffic keeps coming. The slices mark the jump.',
        'Budget approved for the hole. Not the cover.',
      ],
      [
        'School run',
        'Hold jump to land on the oncoming school bus. Ride or run across its roof, then watch for the fast cars from behind.',
        'Hold jump to land on the school bus!',
      ],
      [
        'Rush hour',
        'Traffic both ways and one more manhole. Grab the espresso to charge through the cars. The road is clear for the last scene.',
        'Welcome back! Parking is $38.',
      ],
    ],
  },
  office: {
    art: 'officeWall',
    prop: 'max-run',
    pace: 'Learn',
    premise:
      'The company cut three desks to pay for a “collaboration zone.” Cross the holes they left and catch the manager who volunteered you.',
    steps: [
      [
        'Hot desks',
        'Learn the full jump by reaching the espresso. Follow the pizza arc over the first gap or stay up on the binders.',
        'Desk reservation canceled. You were at your desk.',
      ],
      [
        'Budget cuts',
        'Three gaps in a row. Release jump early, land, then take off again. The slices mark each arc.',
        'We found three places to cut overhead.',
      ],
      [
        'Voluntold',
        'Pick up coffee and charge through the manager or bounce off the team. This is where Sales promises the PDF export.',
        'Great news. I told them you could do it.',
      ],
      [
        'Career ladder',
        'Zigzag upward, changing direction on each narrow binder. Recover at the wide shelf, then jump down across the gap.',
        'The only way up is a lateral move.',
      ],
      [
        'Clock out',
        'Read the first moving platform and take the high pizza trail. The exit delivers a meeting invite.',
        'Your commute counts toward team culture.',
      ],
    ],
  },
  meeting: {
    art: 'meetingWall',
    prop: 'chair',
    pace: 'Time',
    premise:
      'Nobody in the room can approve the feature. Get two signatures before the laptops go back to “pending.”',
    steps: [
      [
        'Take a seat',
        'Bounce off rolling chairs on a safe table before relying on moving laptops. An espresso clears a chair from the side.',
        'You are the only person here in person.',
      ],
      [
        'Get sign-off',
        'Stand on the button. The five-second Normal timer starts when you step off. Land on the middle island to sign all over again.',
        'To request access, please sign in.',
      ],
      [
        'Stand-up',
        'Chain three stomps for the upper pizza trail. The table stays intact for players who miss the rhythm.',
        'Everyone has thirty seconds. Starting with my twenty-minute update.',
      ],
      [
        'Elevator pitch',
        'Watch two laptops travel in opposite directions. Jump as the second lift comes into reach.',
        'Product and Engineering are aligned.',
      ],
      [
        'Hard stop',
        'Use the last coffee to outrun the chair and leave before somebody shares their screen again.',
        'I’ll give you thirty seconds back.',
      ],
    ],
  },
  'quiet-floor': {
    art: 'officeWall',
    prop: 'porcupine',
    pace: 'Clear the quills',
    premise: 'Barb Dwyer is heads down. Cross the quiet floor without landing on the raised quills.',
    steps: [
      ['Personal space', 'Follow the pizza arc and hold jump over the first cubicle.', 'Please schedule your interruptions.'],
      ['Take the binders', 'Use the low binder to reach the shelf over Barb’s quills.', 'Quiet zone. Use the overhead walkway.'],
      ['Budget cut', 'Land after the first cubicle, clear the gap, then jump the second cubicle.', 'Facilities is aware of the gap.'],
      ['Quiet hours', 'Ride the moving binder to the upper trail or grab the espresso.', 'Quiet hours have been extended indefinitely.'],
    ],
  },
  kitchen: {
    art: 'kitchenWall',
    prop: 'pot',
    pace: 'Commit',
    premise:
      'Record revenue. No raises. The pizza boxes are the only bridge to the executive floor, and they collapse under the weight of one employee.',
    steps: [
      [
        'Free lunch',
        'Read the yellow warning before a pot vents. Try a collapsing box while there is still a counter underneath.',
        'Please expense your own napkins.',
      ],
      [
        'Steam alley',
        'Time three bursts on the low route or cross higher on two fragile boxes. Both paths meet before the manager.',
        'Unlimited PTO. Limited plates.',
      ],
      [
        'Leftovers',
        'Ride a sideways box just long enough to line up a jump to a solid one. Take the upper trail for extra slices.',
        'This box has been in the fridge since the merger.',
      ],
      [
        'Vesting cliff',
        'Two runs of three boxes, with a pot on the counter between them. Each box gives you 0.6 seconds on Normal. Keep moving.',
        'Your options expire when you leave.',
      ],
      [
        'Last slice',
        'Jump one final pot, grab the coffee and reach the elevator. The CEO wants a demo before you go.',
        'Please save the last six boxes for leadership.',
      ],
    ],
  },
  boss: {
    name: 'Executive Suite',
    art: 'suite',
    prop: 'ceo1',
    pace: 'Boss',
    premise:
      'The CEO moves the goalposts every time the demo works. Jump through the green posts to send a slice back. Three hits end the meeting.',
    steps: [
      [
        'Export',
        'Jump over incoming rush tickets. The first goal stays open for 3.35 seconds on Normal. Get between the posts and jump.',
        '“Add an Excel button.”',
      ],
      [
        'Payroll',
        'Step out of the marked column before a ticket drops. A rush follows. The opening is down to 2.65 seconds.',
        '“It should do payroll.”',
      ],
      [
        'Yesterday',
        'Alternate between rushes and drops. Hold your jump for the opening, now just 2.12 seconds. The CEO takes credit on the third hit.',
        '“Can we ship it yesterday?”',
      ],
    ],
  },
  qa: {
    name: 'Works on My Machine',
    art: 'meetingWall',
    prop: 'laptop',
    pace: 'Predict',
    concept: true,
    premise:
      'QA has two identical desks. The same build works on only one. A test light counts down to each switch between DEV and PROD.',
    steps: [
      [
        'Local build',
        'Over solid ground, alternate two dotted and solid platform rows every three seconds. Match the DEV and PROD labels to the lit row.',
        'Bug closed. Couldn’t reproduce it on my laptop.',
      ],
      [
        'Reopen ticket',
        'Cross one gap using a permanent island between two switching builds. Flash the outgoing row twice before it loses collision.',
        'Reproduction steps enclosed. All 47 of them.',
      ],
      [
        'Test coverage',
        'A safe low path has one switch. An optional high path offers three slices and requires two fast changes. Save at the merge.',
        'Coverage reached 100% after we deleted the failing tests.',
      ],
      [
        'Release candidate',
        'Reuse the sign-off button to pin one build in place. Cross before it expires. A missed jump resets the switch to DEV.',
        'QA found it. Sales called it a feature.',
      ],
    ],
  },
  deploy: {
    name: 'Never Deploy on Friday',
    art: 'officeWall',
    prop: 'anita-panic',
    pace: 'React',
    concept: true,
    premise:
      'A release train carries the PDF button to production. Every failed build reverses the belts. The status page stays green.',
    steps: [
      [
        'Build queued',
        'Walk onto a short conveyor over solid ground. Animated arrows show the direction and a bell precedes every reversal.',
        'Your build is first in line behind 86 other builds.',
      ],
      [
        'Rollback',
        'Ride a belt across a gap, then jump to a fixed server rack before the arrows reverse. The rack is a checkpoint.',
        'Rollback complete. We’re back to last Tuesday.',
      ],
      [
        'Incident call',
        'Duck under a sweeping notification on the fixed rack. Jump a low ticket on the next belt. Never demand both inputs together.',
        'All systems operational. Status page last updated Monday.',
      ],
      [
        'Ship it',
        'Cross two belts with a safe island in between. The risky upper trail has coffee. Land on DEPLOY to open the kitchen.',
        'Deployment successful. Please remain available all weekend.',
      ],
    ],
  },
}
