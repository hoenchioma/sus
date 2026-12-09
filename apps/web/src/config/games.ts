// GAME NAMES: edit the display names of the games here.
//
// Every screen that names a game or skin (home, game pickers, "Play … next" buttons, phone and TV headers, the
// app description) reads it from this file, so a rename here is a rename everywhere. `en` is the English name and
// `bn` the Bangla one; leave `bn` out to use the English name in both. Keep the ids on the left (mafia, werewolf,
// polashi, avalon, words, grid) as they are: the code and saved rooms use them.
//
// Every game is named in English on the buttons and in the pickers, except Polashi: it is a Bangla game, so its name
// there is always the Bangla one (see `familyLabel`). The other Bangla names show only where a screen asks for them:
// Polashi's "Play … next" buttons when its screen is in Bangla.

export type NameLang = 'en' | 'bn';

export interface GameName {
  en: string;
  bn?: string;
}

export const GAME_NAMES = {
  mafia: { en: 'Mafia', bn: 'মাফিয়া' },
  werewolf: { en: 'Werewolf', bn: 'ওয়্যারউলফ' },
  polashi: { en: 'Polashi', bn: 'পলাশী' },
  avalon: { en: 'Avalon' },
  words: { en: 'Chameleon' },
  grid: { en: 'Codenames' },
  deception: { en: 'Deception: Murder in Hong Kong' },
  clocktower: { en: 'Blood on the Clocktower' },
} satisfies Record<string, GameName>;

export type GameNameId = keyof typeof GAME_NAMES;

/** A game's or skin's display name in the given language, falling back to English. */
export function gameName(id: GameNameId, lang: NameLang = 'en'): string {
  const entry: GameName = GAME_NAMES[id];
  return (lang === 'bn' ? entry.bn : undefined) ?? entry.en;
}

/** The families the host can pick between; each room plays one of them at a time. */
export type GameFamily = 'mafia' | 'quest' | 'words' | 'grid' | 'deception' | 'clocktower';

/**
 * The label for a family on the game buttons and pickers (the home screen, the lobby's game picker, "Play … next").
 * In English, except Polashi's name, which is always Bangla: the quest button reads "পলাশী · Avalon". A screen shown
 * in Bangla can pass `lang: 'bn'` for the Bangla names; today only Polashi's "Play … next" buttons do.
 */
export function familyLabel(family: GameFamily, lang: NameLang = 'en'): string {
  if (family === 'mafia') return `${gameName('mafia', lang)} · ${gameName('werewolf', lang)}`;
  if (family === 'quest') return `${gameName('polashi', 'bn')} · ${gameName('avalon', lang)}`;
  return gameName(family, lang);
}
