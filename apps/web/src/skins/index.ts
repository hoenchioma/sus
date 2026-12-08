import type { PromptKey, RoleId, Team, Winner } from '@sus/engine';
import { gameName } from '../config/games';

export type SkinId = 'mafia' | 'werewolf';

interface RoleText {
  name: string;
  /** The power in one line, shown in its own colour under the lore. */
  blurb: string;
  /** A short in-world story that hints at the power without the rules (those can change with the setup). */
  lore: string;
}

export interface Skin {
  id: SkinId;
  label: string;
  roles: Record<RoleId, RoleText>;
  teams: Record<Team, string>;
  prompts: Record<PromptKey, string>;
  wins: Record<Winner, string>;
}

const mafia: Skin = {
  id: 'mafia',
  label: gameName('mafia'),
  roles: {
    villager: {
      name: 'Civilian',
      blurb: 'No special power. You vote by day like everyone else.',
      lore: "Runs a bakery, has three cats and zero secrets. A model citizen who has never once missed a town hall meeting.",
    },
    mafia: {
      name: 'Mafia',
      blurb: 'Choose someone to eliminate with your team each night.',
      lore: "Apparently in the olive oil business, though they've never imported a single drop. Every night the family meets up to decide who gets a special delivery.",
    },
    godfather: {
      name: 'Godfather',
      blurb: 'Leads the Mafia and has the final say on the kill.',
      lore: "“Retired” for twenty years and still in the front row of every town meeting. The family can bicker all night about who to visit; Grandpa has the last word.",
    },
    roleblocker: {
      name: 'Roleblocker',
      blurb: "Mafia. Cancel one player's ability each night.",
      lore: "Has an uncanny gift for turning up in the wrong place at exactly the right time. Knocks on your door at midnight “just to chat” and leaves at dawn. Nothing gets done. The family adores him.",
    },
    doctor: {
      name: 'Doctor',
      blurb: 'Protect one player from being killed each night.',
      lore: "Failed medical school twice, brings her stethoscope to dinner parties, and somehow nobody dies on her watch. Each night she sneaks into one house with her little bag.",
    },
    detective: {
      name: 'Detective',
      blurb: 'Check one player each night: Mafia or not?',
      lore: "Wears a trench coat in July and keeps a corkboard of red string he won't let anyone see. Each night he tails one person home and finds out what they're really up to.",
    },
    bodyguard: {
      name: 'Bodyguard',
      blurb: 'Guard one player. If they are attacked, you die instead.',
      lore: "A retired wrestler who takes “guarding” very literally: he sleeps on your doormat. Anything that comes for you in the night has to get through him first.",
    },
    lover: {
      name: 'Lover',
      blurb: 'Protect a partner each night. If you die, so do they.',
      lore: "Obsessed, a bit of a stalker, and alarmingly good at black magic. Every night she casts a spell to keep the one she loves safe. It ties their hearts together, and leaves them so woozy the next day they can't even raise a hand.",
    },
    vigilante: {
      name: 'Vigilante',
      blurb: 'Once per game, kill one player at night.',
      lore: "Has an insane sense of justice, a dramatic cape and exactly one bullet, kept in a velvet box. He's waiting for the night he's absolutely sure.",
    },
    mayor: {
      name: 'Mayor',
      blurb: 'Reveal yourself in the day and your vote counts twice.',
      lore: "Corrupt to the bone. Nobody remembers electing him, and once he pins on his chain of office, his ballots somehow always get counted twice.",
    },
    serialKiller: {
      name: 'Serial Killer',
      blurb: 'Kill one player every night. Win by being the last one standing.',
      lore: "The quiet neighbour who waters his plants at 3 a.m. and owns too many shovels. Works alone, can't stand the Mafia either, and plans to be the last one left in town.",
    },
    jester: {
      name: 'Jester',
      blurb: 'Get yourself voted out and you win.',
      lore: "A bit cracked in the head. He's rigged the town hall with fireworks, and if the town ever gangs up on him and throws him out, he lights the fuse, cackling all the way.",
    },
  },
  teams: { village: 'Town', mafia: 'Mafia', neutral: 'Neutral' },
  prompts: {
    roleblocker: 'Roleblocker, who do you block?',
    mafia: 'Mafia, who do you eliminate?',
    serialKiller: 'Serial Killer, who do you kill?',
    vigilante: 'Vigilante, do you take a shot?',
    bodyguard: 'Bodyguard, who do you guard?',
    doctor: 'Doctor, who do you protect?',
    lover: 'Lover, who do you protect tonight?',
    detective: 'Detective, who do you check?',
  },
  wins: {
    village: 'The Town wins',
    mafia: 'The Mafia wins',
    serialKiller: 'The Serial Killer wins',
    jester: 'The Jester wins',
    draw: 'Nobody survived',
  },
};

const werewolf: Skin = {
  id: 'werewolf',
  label: gameName('werewolf'),
  roles: {
    villager: {
      name: 'Villager',
      blurb: 'No special power. You vote by day like everyone else.',
      lore: "Keeps goats, talks to them, and is fairly sure one of them is a werewolf. A model villager who has never once missed a village meeting.",
    },
    mafia: {
      name: 'Werewolf',
      blurb: 'Choose someone to kill with your pack each night.',
      lore: "Bakes bread by day and howls by night; very defensive about the hair in the bread. Every full moon the pack picks one door to scratch at.",
    },
    godfather: {
      name: 'Alpha Wolf',
      blurb: 'Leads the Werewolves and has the final say on the kill.',
      lore: "Big, grey and extremely dramatic about it. The pack can howl their opinions all night; the Alpha picks the menu.",
    },
    roleblocker: {
      name: 'Witch',
      blurb: "Werewolf ally. Block one player's ability each night.",
      lore: "Sides with the wolves, mostly out of spite. Brews a sleeping draught every night, and whoever she slips it to snores right through their big moment.",
    },
    doctor: {
      name: 'Healer',
      blurb: 'Protect one player from the wolves each night.',
      lore: "Talks to her herbs and swears they talk back. Each night she leaves one poultice on a doorstep, and it can mend even a wolf bite.",
    },
    detective: {
      name: 'Seer',
      blurb: 'Check one player each night: Werewolf or not?',
      lore: "Stares into a cracked crystal ball that only works if you whack it twice. Each night it shows one face, and whether there's fur under the skin.",
    },
    bodyguard: {
      name: 'Guardian',
      blurb: 'Guard one player. If they are attacked, you die instead.',
      lore: "A rusty old knight who hasn't taken his armour off since 1987. He stands guard at one door each night; if the wolves come for it, they get him instead.",
    },
    lover: {
      name: 'Lover',
      blurb: 'Protect a partner each night. If you die, so do they.',
      lore: "Lovestruck, a bit of a stalker, and dabbling in moon magic. Each night she ties her heart to the one she loves to keep them safe. Come morning they're so dizzy they can't even raise a hand.",
    },
    vigilante: {
      name: 'Hunter',
      blurb: 'Once per game, kill one player at night.',
      lore: "Has hunted wolves for forty years, still talks about the one that got away, and keeps exactly one silver arrow for it. One shot. He's waiting.",
    },
    mayor: {
      name: 'Elder',
      blurb: 'Reveal yourself in the day and your vote counts twice.',
      lore: "The oldest, loudest person in the village, who rewrote the meeting rules in his own favour. Once he stands up and announces himself, his word counts twice.",
    },
    serialKiller: {
      name: 'Lone Wolf',
      blurb: 'Kill one player every night. Win by being the last one standing.',
      lore: "Too weird even for the pack. Hunts alone, eats alone, and won't rest until he's the only thing left howling in these woods.",
    },
    jester: {
      name: 'Fool',
      blurb: 'Get yourself voted out and you win.',
      lore: "The village fool, cracked as a dropped egg. He's hidden a barrel of gunpowder under the well, and if the village ever turns on him and runs him out, up it goes, and he laughs last.",
    },
  },
  teams: { village: 'Village', mafia: 'Werewolves', neutral: 'Loners' },
  prompts: {
    roleblocker: 'Witch, who do you hex?',
    mafia: 'Werewolves, who do you hunt?',
    serialKiller: 'Lone Wolf, who do you hunt?',
    vigilante: 'Hunter, do you fire your arrow?',
    bodyguard: 'Guardian, who do you guard?',
    doctor: 'Healer, who do you protect?',
    lover: 'Lover, who do you protect tonight?',
    detective: 'Seer, who do you gaze at?',
  },
  wins: {
    village: 'The Village wins',
    mafia: 'The Werewolves win',
    serialKiller: 'The Lone Wolf wins',
    jester: 'The Fool wins',
    draw: 'Nobody survived',
  },
};

export const SKINS: Record<SkinId, Skin> = { mafia, werewolf };
