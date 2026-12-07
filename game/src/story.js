// The words of Gull Rock: every line of dialogue, narration and flavour text in
// the game, kept apart from the rules so the story can be read on its own. Old
// Tam remembers what Milo has done: his lines change as the flags change, and
// the cat does too.

export const SPEAKER = {
  MILO: 'Milo',
  TAM: 'Old Tam',
  NARRATOR: '',
};

/**
 * What Tam says when Milo talks to him. `flags` is the world's flag set, so the
 * old keeper answers differently once Milo has the matches, the oil, or the lit
 * lamp behind him.
 */
export function tamLines(flags) {
  if (flags.lampLit) {
    return [
      { speaker: SPEAKER.TAM, text: 'There she burns! Look at her go, lad — the Starling will see us from ten miles out.' },
      { speaker: SPEAKER.MILO, text: 'We did it, Tam. Gull Rock shines again.' },
      { speaker: SPEAKER.TAM, text: 'Aye. You did it. I just sat by the fire and supervised, as is proper for a keeper of my years.' },
    ];
  }
  if (flags.lampOiled) {
    return [
      { speaker: SPEAKER.TAM, text: 'The wick is oiled, then? Good. Now a flame, quick — the Starling is already past the point.' },
      { speaker: SPEAKER.MILO, text: 'The matches are in my pocket. I am going up.' },
    ];
  }
  if (flags.hasMatches && flags.canFilled) {
    return [
      { speaker: SPEAKER.TAM, text: 'Matches and a full can! You are a proper keeper already, lad. Up the stairs — oil first, then flame.' },
    ];
  }
  if (flags.hasMatches) {
    return [
      { speaker: SPEAKER.TAM, text: 'You got the matches down! Now fill the can at the barrel — the lamp drinks a full can, no less.' },
    ];
  }
  if (flags.talkedTam) {
    return [
      { speaker: SPEAKER.TAM, text: 'The matches are up on the high shelf, lad. My knee will not climb a stool any more — but yours will.' },
    ];
  }
  return [
    { speaker: SPEAKER.TAM, text: 'Milo! The great lamp has gone dark, and the mail ship Starling is due before dawn. If she cannot see us, she will break on the rocks.' },
    { speaker: SPEAKER.MILO, text: 'I will relight it, Tam. What does the lamp need?' },
    { speaker: SPEAKER.TAM, text: 'Oil and a flame, lad. The oil can is on the table — empty, mind — and the matches are up on the high shelf. My knee is no good for climbing. Yours is.' },
  ];
}

export const LINES = {
  intro: [
    { speaker: SPEAKER.NARRATOR, text: 'Gull Rock lighthouse. A stormy night, and the great lamp has gone dark.' },
    { speaker: SPEAKER.NARRATOR, text: 'The mail ship Starling is due before dawn. Talk to Old Tam — he knows what the lamp needs.' },
  ],
  matchesTooHigh: [
    { speaker: SPEAKER.MILO, text: 'The matches are up on the high shelf — far too high for me. If only I could stand on something…' },
  ],
  stoolMoved: [
    { speaker: SPEAKER.MILO, text: 'There. The stool is under the shelf now. The matches are within reach.' },
  ],
  stoolAgain: [
    { speaker: SPEAKER.MILO, text: 'The stool is already where I need it, under the shelf.' },
  ],
  tookMatches: [
    { speaker: SPEAKER.MILO, text: 'Got them — a box of matches, dry as a bone. Tam keeps them wrapped in oilcloth.' },
  ],
  tookOilCan: [
    { speaker: SPEAKER.MILO, text: 'The oil can. Empty, just as Tam said. The barrel in the corner should fill it.' },
  ],
  noCanAtBarrel: [
    { speaker: SPEAKER.MILO, text: 'Lamp oil, thick and dark. I need the can from the table to carry any of it.' },
  ],
  filledCan: [
    { speaker: SPEAKER.MILO, text: 'Full to the brim. The lamp drinks a whole can, Tam says — well, here is a whole can.' },
  ],
  canAlreadyFull: [
    { speaker: SPEAKER.MILO, text: 'The can is already full. No sense in pouring oil back into the barrel.' },
  ],
  windowLook: [
    { speaker: SPEAKER.MILO, text: 'Rain hammers the glass. Somewhere out in that black, the Starling is feeling her way toward the rocks.' },
  ],
  windowLookLit: [
    { speaker: SPEAKER.MILO, text: 'Through the rain, far off — the Starling, turning for the light. She saw us.' },
  ],
  fireplaceLook: [
    { speaker: SPEAKER.MILO, text: 'The fire pops and sighs. It is the only warm thing in the cottage tonight — besides Tam, of course.' },
  ],
  catFirst: [
    { speaker: SPEAKER.MILO, text: 'Mackerel, curled tight on the rug, pretending the storm is not happening.' },
    { speaker: SPEAKER.NARRATOR, text: 'Mackerel purrs, very loudly, and kneads the rug with one paw.' },
  ],
  catAgain: [
    { speaker: SPEAKER.MILO, text: 'Mackerel purrs even louder this time, as if to say: yes, yes, the lamp, but also — chin scratches.' },
  ],
  lampDry: [
    { speaker: SPEAKER.MILO, text: 'The great lamp stands dark, its wick dry as bone. It needs oil before any flame will take.' },
  ],
  lampOiledLook: [
    { speaker: SPEAKER.MILO, text: 'The wick glistens with oil. Now it only wants a flame.' },
  ],
  pouredOil: [
    { speaker: SPEAKER.MILO, text: 'Oil, slow and gold, down into the lamp. The wick drinks it in.' },
  ],
  matchesOnDryLamp: [
    { speaker: SPEAKER.MILO, text: 'A match would only fizzle on a dry wick. Oil first — then flame.' },
  ],
  needOilFirst: [
    { speaker: SPEAKER.MILO, text: 'The wick needs oil first. I have the can — select it in my pocket, then click the lamp.' },
  ],
  needMatches: [
    { speaker: SPEAKER.MILO, text: 'The wick is oiled and waiting. I need the matches — select them in my pocket, then click the lamp.' },
  ],
  useMatchesOnTam: [
    { speaker: SPEAKER.TAM, text: 'Ha! Save your matches for the lamp, lad. I am already lit enough by this fire.' },
  ],
  useOilOnTam: [
    { speaker: SPEAKER.TAM, text: 'Oil is for the lamp, not for an old keeper. Though my knee could do with some, some days…' },
  ],
  useMatchesOnCat: [
    { speaker: SPEAKER.MILO, text: 'No. Mackerel is a cat, not a lamp. Some lines a keeper does not cross.' },
  ],
  useOilOnCat: [
    { speaker: SPEAKER.MILO, text: 'Mackerel eyes the can, unimpressed. She is a cat, not a lamp.' },
  ],
  useCanOnBarrel: [
    { speaker: SPEAKER.MILO, text: 'The can is already dipped — the barrel is where it gets filled.' },
  ],
  useMatchesOnBarrel: [
    { speaker: SPEAKER.MILO, text: 'Matches near an open barrel of lamp oil? Tam would tan my hide. Oil first — in the lamp, not the barrel.' },
  ],
  logbook: [
    { speaker: SPEAKER.NARRATOR, text: 'The keeper’s log, in Tam’s careful hand: “Storm rising. Lamp dark at nine bells. Sent Milo. The boy will do.”' },
  ],
  lensLook: [
    { speaker: SPEAKER.MILO, text: 'The great lens, cold and dark. When the lamp burns behind it, its light can be seen ten miles out to sea.' },
  ],
  seaLook: [
    { speaker: SPEAKER.MILO, text: 'The sea heaves black under the rain. Somewhere out there, the Starling is coming — and she cannot see us yet.' },
  ],
  seaLookLit: [
    { speaker: SPEAKER.MILO, text: 'Our beam sweeps the waves, and far off — the Starling, turning safe toward the light.' },
  ],
  stairsUp: [
    { speaker: SPEAKER.MILO, text: 'Up the winding stairs, to the lamp room.' },
  ],
  litLamp: [
    { speaker: SPEAKER.MILO, text: 'The match catches — and the great lamp wakes, gold and roaring!' },
    { speaker: SPEAKER.NARRATOR, text: 'Light pours out over the black sea. Somewhere far off, a ship’s horn answers: three long blasts. The Starling is safe.' },
  ],
  ending: [
    { speaker: SPEAKER.NARRATOR, text: 'The End — Gull Rock shines again. Milo, apprentice keeper, lit the lamp before dawn.' },
  ],
};
