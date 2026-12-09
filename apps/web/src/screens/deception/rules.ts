import type { RuleSlide } from '../../components/RuleSlides';

export const DECEPTION_RULES: RuleSlide[] = [
  {
    eyebrow: 'The cast', title: 'One crime. Many suspects.',
    description: 'Four to twelve people play. The host is the silent Forensic Scientist; everybody else gets visible clue and means cards.',
    steps: [
      { icon: '1', label: 'Forensic Scientist', detail: 'Knows the answer and points to scene evidence. Cannot speak during discussion.' },
      { icon: '2', label: 'Investigators', detail: 'Discuss the cards, read the evidence and try to identify the crime.' },
      { icon: '3', label: 'Murderer', detail: 'Hides among the group and steers guesses away from their cards.' },
    ],
    takeaway: 'With six or more players, the host may add an Accomplice and a Witness.',
  },
  {
    eyebrow: 'Secret setup', title: 'The Murderer chooses two cards.',
    description: 'The Murderer secretly picks one clue and one means from their own hand. Those two cards are the answer.',
    steps: [
      { icon: '1', label: 'Key evidence', detail: 'One clue card from the Murderer hand.' },
      { icon: '2', label: 'Means of murder', detail: 'One means card from that same player.' },
      { icon: '3', label: 'Keep it hidden', detail: 'Only the Scientist and culprits see the answer; the Witness sees the culprits, but not which is which.' },
    ],
    takeaway: 'Look at all cards. Both answer cards belong to the same person.',
  },
  {
    eyebrow: 'Evidence', title: 'Six markers tell a story.',
    description: 'The Scientist marks one option on each scene tile: cause of death, location and four other details.',
    steps: [
      { icon: '1', label: 'Cause', detail: 'What sort of harm happened?' },
      { icon: '2', label: 'Location', detail: 'Where might the crime have happened?' },
      { icon: '3', label: 'Scene details', detail: 'Four more clues narrow the possibilities. Talk through the connections.' },
    ],
    takeaway: 'The Scientist points with markers and stays silent while everyone reasons aloud.',
  },
  {
    eyebrow: 'Three rounds', title: 'Discuss, present, then learn more.',
    description: 'Everyone presents a theory aloud in turn. In rounds two and three, the Scientist replaces one scene tile and marks it.',
    steps: [
      { icon: '1', label: 'Discuss', detail: 'Compare clues and means with the scene markers.' },
      { icon: '2', label: 'Present', detail: 'Each player explains a theory in seating order.' },
      { icon: '3', label: 'New evidence', detail: 'One scene tile changes before the next presentation round.' },
    ],
    takeaway: 'You may try to solve during evidence or presentations; you need not wait for round three.',
  },
  {
    eyebrow: 'Solve attempt', title: 'One badge. One guess.',
    description: 'Select another player and identify their exact clue and means. A wrong guess spends your badge.',
    steps: [
      { icon: '1', label: 'Name a suspect', detail: 'Pick the player whose cards you suspect.' },
      { icon: '2', label: 'Pick both cards', detail: 'Choose one clue and one means from that hand.' },
      { icon: '3', label: 'Reveal the result', detail: 'The exact pair solves the crime. Otherwise your attempt is gone.' },
    ],
    takeaway: 'If nobody on the investigator side can solve, or round three ends, the Murderer wins.',
  },
  {
    eyebrow: 'Optional roles', title: 'A final twist: the Witness.',
    description: 'With an Accomplice and Witness, a correct solve triggers one last chance for the culprits.',
    steps: [
      { icon: '1', label: 'Witness', detail: 'Knows who the two culprits are, without knowing which is the Murderer.' },
      { icon: '2', label: 'Culprits', detail: 'Know the answer and try to blend in during discussion.' },
      { icon: '3', label: 'Final guess', detail: 'If a culprit names the Witness, the Murderer side wins. Otherwise the investigators win.' },
    ],
    takeaway: 'Ready? Close the slides, deal the cards and let the Murderer choose the crime.',
  },
];

