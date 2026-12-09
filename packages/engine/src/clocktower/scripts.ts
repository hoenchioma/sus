export type ScriptId = 'troubleBrewing' | 'badMoonRising' | 'sectsAndViolets';
export type RoleType = 'townsfolk' | 'outsider' | 'minion' | 'demon';
export interface Character { id: string; name: string; type: RoleType; ability: string; }
const make = (type: RoleType, rows: [string, string][]): Character[] =>
  rows.map(([name, ability]) => ({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, ''), name, type, ability }));

export const TROUBLE_BREWING: Character[] = [
  ...make('townsfolk', [
    ['Washerwoman', 'On night one, learn a Townsfolk and two possible players.'],
    ['Librarian', 'On night one, learn an Outsider and two possible players, or that none are in play.'],
    ['Investigator', 'On night one, learn a Minion and two possible players.'],
    ['Chef', 'On night one, learn how many adjacent evil pairs there are.'],
    ['Empath', 'Each night, learn how many of your nearest alive neighbors are evil.'],
    ['Fortune Teller', 'Each night, choose two players and learn whether one registers as a Demon.'],
    ['Undertaker', 'Each night after the first, learn who was executed today.'],
    ['Monk', 'Each night after the first, protect another player from the Demon.'],
    ['Ravenkeeper', 'If killed at night, choose a player and learn their character.'],
    ['Virgin', 'The first Townsfolk to nominate you may be executed immediately.'],
    ['Slayer', 'Once by day, name a player; if they are the Demon, they may die.'],
    ['Soldier', 'You are safe from the Demon.'],
    ['Mayor', 'With three alive and no execution, good may win; a night death may be redirected.'],
  ]),
  ...make('outsider', [
    ['Butler', 'Each night choose a master; tomorrow vote only when they vote.'],
    ['Drunk', 'You believe you are a Townsfolk but have no ability.'],
    ['Recluse', 'You may register as evil or as a Minion or Demon.'],
    ['Saint', 'If executed, your team loses.'],
  ]),
  ...make('minion', [
    ['Poisoner', 'Each night poison a player through the next day.'],
    ['Spy', 'Each night see the Grimoire; you may register as good.'],
    ['Scarlet Woman', 'If the Demon dies with at least five alive, you may become the Demon.'],
    ['Baron', 'Add two Outsiders and remove two Townsfolk at setup.'],
  ]),
  ...make('demon', [['Imp', 'Each night after the first kill a player; choosing yourself may pass the Demon to a Minion.']]),
];

export const BAD_MOON_RISING: Character[] = [
  ...make('townsfolk', [
    ['Grandmother', 'Know a good player and character; die if the Demon kills them.'],
    ['Sailor', 'Each night pick an alive player; one of you is drunk and you cannot die.'],
    ['Chambermaid', 'Each night pick two alive players; learn how many woke due to their ability.'],
    ['Exorcist', 'Each night after the first pick a player; a Demon picked cannot wake tonight.'],
    ['Innkeeper', 'Each night after the first protect two players; one is drunk.'],
    ['Gambler', 'Each night after the first guess a player and character; die if wrong.'],
    ['Gossip', 'Each day make a public claim; if true a player may die tonight.'],
    ['Courtier', 'Once at night name a character; it is drunk for three nights and days.'],
    ['Professor', 'Once at night after the first resurrect a dead Townsfolk.'],
    ['Minstrel', 'When a Minion is executed, others are drunk until tomorrow dusk.'],
    ['Tea Lady', 'If both alive neighbors are good, they cannot die.'],
    ['Pacifist', 'A good player executed may survive.'],
    ['Fool', 'The first time you would die, you survive.'],
  ]),
  ...make('outsider', [
    ['Goon', 'The first player targeting you each night is drunk; you take their alignment.'],
    ['Lunatic', 'You think you are the Demon; the real Demon knows your choices.'],
    ['Tinker', 'You may die at any time.'],
    ['Moonchild', 'When you learn you died, choose an alive player; if good, they die tonight.'],
  ]),
  ...make('minion', [
    ['Godfather', 'Know the Outsiders; if one died today, choose a player to kill tonight.'],
    ["Devil's Advocate", 'Each night protect a living player from execution tomorrow.'],
    ['Assassin', 'Once at night after the first kill a player despite protection.'],
    ['Mastermind', 'When the Demon is executed, play one more day.'],
  ]),
  ...make('demon', [
    ['Zombuul', 'If nobody died today, kill tonight; your first death may look real.'],
    ['Pukka', 'Poison a player each night; the previously poisoned player dies.'],
    ['Shabaloth', 'Kill two players each night after the first; one may return.'],
    ['Po', 'Kill one, or skip a night to kill three the next night.'],
  ]),
];

export const SECTS_AND_VIOLETS: Character[] = [
  ...make('townsfolk', [
    ['Clockmaker', 'On night one learn the distance to the nearest Demon and Minion.'],
    ['Dreamer', 'Each night learn one good and one evil possible character for a player.'],
    ['Snake Charmer', 'Each night choose a player; if Demon, swap characters and alignments.'],
    ['Mathematician', 'Each night learn how many abilities malfunctioned due to another character.'],
    ['Flowergirl', 'Each night after the first learn if a Demon voted today.'],
    ['Town Crier', 'Each night after the first learn if a Minion nominated today.'],
    ['Oracle', 'Each night after the first learn how many dead players are evil.'],
    ['Savant', 'Each day hear two private statements, one true and one false.'],
    ['Seamstress', 'Once at night learn if two players share an alignment.'],
    ['Philosopher', 'Once at night gain a good character ability.'],
    ['Artist', 'Once by day ask the Storyteller one yes/no question.'],
    ['Juggler', 'On day one guess characters; learn how many were right tonight.'],
    ['Sage', 'If the Demon kills you, learn two possible Demon players.'],
  ]),
  ...make('outsider', [
    ['Mutant', 'If openly claiming Outsider, you may be executed.'],
    ['Sweetheart', 'When you die, one player is drunk for the rest of the game.'],
    ['Barber', "After you die, the Demon may swap two players' characters."],
    ['Klutz', 'On death name an alive player; if evil, good loses.'],
  ]),
  ...make('minion', [
    ['Evil Twin', 'You know a good twin; good cannot win while both live.'],
    ['Witch', 'Each night curse a player; if they nominate tomorrow, they may die.'],
    ['Cerenovus', 'Each night make a player claim a good character tomorrow.'],
    ['Pit-Hag', 'Each night after the first change a player to an out-of-play character.'],
  ]),
  ...make('demon', [
    ['Fang Gu', 'Kill each night after the first; the first Outsider hit may become the Demon.'],
    ['Vigormortis', 'Kill each night after the first; killed Minions retain abilities.'],
    ['No Dashii', 'Kill each night after the first; nearest Townsfolk neighbors are poisoned.'],
    ['Vortox', 'Kill each night after the first; Townsfolk info is false.'],
  ]),
];

export const SCRIPTS: Record<ScriptId, { name: string; min: number; roles: Character[]; first: string[]; later: string[] }> = {
  troubleBrewing: {
    name: 'Trouble Brewing', min: 5, roles: TROUBLE_BREWING,
    first: ['poisoner', 'washerwoman', 'librarian', 'investigator', 'chef', 'empath', 'fortuneteller', 'butler', 'spy'],
    later: ['poisoner', 'monk', 'scarletwoman', 'imp', 'ravenkeeper', 'empath', 'fortuneteller', 'undertaker', 'butler', 'spy'],
  },
  badMoonRising: {
    name: 'Bad Moon Rising', min: 7, roles: BAD_MOON_RISING,
    first: ['lunatic', 'sailor', 'courtier', 'godfather', 'devilsadvocate', 'pukka', 'grandmother', 'chambermaid'],
    later: ['sailor', 'courtier', 'innkeeper', 'gambler', 'devilsadvocate', 'lunatic', 'exorcist', 'zombuul', 'pukka',
      'shabaloth', 'po', 'assassin', 'godfather', 'gossip', 'professor', 'tinker', 'moonchild', 'grandmother', 'chambermaid'],
  },
  sectsAndViolets: {
    name: 'Sects & Violets', min: 7, roles: SECTS_AND_VIOLETS,
    first: ['philosopher', 'snakecharmer', 'eviltwin', 'witch', 'cerenovus', 'clockmaker', 'dreamer', 'seamstress', 'mathematician'],
    later: ['philosopher', 'snakecharmer', 'witch', 'cerenovus', 'pithag', 'fanggu', 'nodashii', 'vortox',
      'vigormortis', 'barber', 'sweetheart', 'sage', 'dreamer', 'flowergirl', 'towncrier', 'oracle', 'seamstress',
      'juggler', 'mathematician'],
  },
};

export const distribution = (n: number): Record<RoleType, number> => {
  const table: Record<number, [number, number, number, number]> = {
    5: [3, 0, 1, 1], 6: [3, 1, 1, 1], 7: [5, 0, 1, 1], 8: [5, 1, 1, 1], 9: [5, 2, 1, 1],
    10: [7, 0, 2, 1], 11: [7, 1, 2, 1], 12: [7, 2, 2, 1], 13: [9, 0, 3, 1],
    14: [9, 1, 3, 1], 15: [9, 2, 3, 1],
  };
  const [townsfolk, outsider, minion, demon] = table[n] ?? table[15]!;
  return { townsfolk, outsider, minion, demon };
};

