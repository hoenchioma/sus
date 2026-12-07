// GAME NAMES: edit the display names of the games here.
//
// Every screen that names a game or skin (home, game pickers, "Play … next" buttons, phone and TV headers, the
// app description) reads it from this file, so a rename here is a rename everywhere. `en` is the English name and
// `bn` the Bangla one; leave `bn` out to use the English name in both. Keep the ids on the left (mafia, werewolf,
// polashi, avalon, words, grid, mystery) as they are: the code and saved rooms use them.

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
  words: { en: 'Chameleon', bn: 'গিরগিটি' },
  grid: { en: 'Word Grid', bn: 'শব্দের ছক' },
  mystery: { en: 'Murder Mystery', bn: 'খুনের রহস্য' },
} satisfies Record<string, GameName>;

export type GameNameId = keyof typeof GAME_NAMES;

/** A game's or skin's display name in the given language, falling back to English. */
export function gameName(id: GameNameId, lang: NameLang = 'en'): string {
  const entry: GameName = GAME_NAMES[id];
  return (lang === 'bn' ? entry.bn : undefined) ?? entry.en;
}

/** The families the host can pick between; each room plays one of them at a time. */
export type GameFamily = 'mafia' | 'quest' | 'words' | 'grid' | 'mystery';

/**
 * The label for a family in the game pickers. Polashi and the two word games are played in Bangla too, so the pickers show their
 * Bangla names by default, the way the home screen always has; pass `lang` to get one language throughout. The murder
 * mystery's stories are in English, so it shows its English name unless asked for Bangla.
 */
export function familyLabel(family: GameFamily, lang?: NameLang): string {
  if (family === 'mafia') return `${gameName('mafia', lang)} · ${gameName('werewolf', lang)}`;
  if (family === 'quest') return `${gameName('polashi', lang ?? 'bn')} · ${gameName('avalon', lang)}`;
  if (family === 'grid') return gameName('grid', lang ?? 'bn');
  if (family === 'mystery') return gameName('mystery', lang);
  return gameName('words', lang ?? 'bn');
}
