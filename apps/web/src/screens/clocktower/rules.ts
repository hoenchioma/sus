import type { RuleSlide } from '../../components/RuleSlides';

export const CLOCKTOWER_RULES: RuleSlide[] = [
  {
    eyebrow: 'The cast', title: 'A town with a hidden Demon.',
    description: 'Five to fifteen players join alongside one Storyteller. The Storyteller chooses a script and runs the game.',
    steps: [
      { icon: '??', label: 'Storyteller', detail: 'Deals characters, wakes players, gives information and rules on every ability.' },
      { icon: '???', label: 'Good team', detail: 'Townsfolk and Outsiders share information and hunt the Demon.' },
      { icon: '??', label: 'Evil team', detail: 'The Demon and Minions bluff and try to survive.' },
    ],
    takeaway: 'Choose Trouble Brewing, Bad Moon Rising or Sects & Violets. The latter two need seven or more players.',
  },
  {
    eyebrow: 'Private roles', title: 'Your character is yours to reveal or bluff.',
    description: 'Hold your phone to see your character privately. Other players do not see your role or the Storyteller's Grimoire.',
    steps: [
      { icon: '??', label: 'Character', detail: 'Read your ability and keep your phone private.' },
      { icon: '??', label: 'Team', detail: 'Evil usually learns its teammates and possible bluff characters.' },
      { icon: '??', label: 'Uncertainty', detail: 'Some characters may receive misleading information. The Storyteller handles it.' },
    ],
    takeaway: 'What you say aloud can be true, a mistake or a deliberate bluff.',
  },
  {
    eyebrow: 'Night', title: 'Close your eyes. Wake when called.',
    description: 'The Storyteller follows the script's night order. A waking player may choose targets and receive private information.',
    steps: [
      { icon: '??', label: 'Night falls', detail: 'Everyone closes their eyes and keeps their phone hidden.' },
      { icon: '??', label: 'Choose', detail: 'If asked, tap up to three players and send the choice privately.' },
      { icon: '??', label: 'Storyteller rules', detail: 'The Storyteller decides ability effects, poisoning, deaths and what each player learns.' },
    ],
    takeaway: 'The phone tracks choices; the human Storyteller decides what happens.',
  },
  {
    eyebrow: 'Day', title: 'Talk. Share clues. Nominate.',
    description: 'When dawn comes, everyone may discuss privately or as a group. Living players may nominate once each day.',
    steps: [
      { icon: '??', label: 'Discuss', detail: 'Compare claims, suspicions and information from the night.' },
      { icon: '??', label: 'Nominate', detail: 'A living player nominates someone; each nominee may be nominated once per day.' },
      { icon: '??', label: 'Even the dead', detail: 'Dead players cannot nominate, but they can still be nominated.' },
    ],
    takeaway: 'The Storyteller opens and closes each vote.',
  },
  {
    eyebrow: 'Voting', title: 'A majority can mark an execution.',
    description: 'A nomination needs at least half of the living players' votes and must beat the day's current top vote.',
    steps: [
      { icon: '?', label: 'Vote yes or no', detail: 'Living players may vote on every nomination.' },
      { icon: '???', label: 'One final vote', detail: 'A dead player has one vote left for the rest of the game.' },
      { icon: '??', label: 'Highest wins', detail: 'The highest qualifying vote is marked. A tie leaves nobody marked.' },
    ],
    takeaway: 'The Storyteller applies the execution and any special character effect.',
  },
  {
    eyebrow: 'Victory', title: 'Find the Demon before evil takes over.',
    description: 'The Storyteller resolves special abilities and declares the winner. A death or execution may have an exception.',
    steps: [
      { icon: '???', label: 'Good's goal', detail: 'Execute the Demon, subject to character effects and special endings.' },
      { icon: '??', label: 'Evil's goal', detail: 'Keep the Demon alive until the town is down to two living players.' },
      { icon: '??', label: 'Storyteller call', detail: 'Check the chosen script and resolve exceptions before ending the game.' },
    ],
    takeaway: 'Ready? Close the slides. The Storyteller picks characters and starts the first night.',
  },
];

