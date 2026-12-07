export const MIN_QUEST_PLAYERS = 5;
export const MAX_QUEST_PLAYERS = 15;

interface Table {
  good: number;
  evil: number;
  /** Team size for chapters 1–5. */
  teams: [number, number, number, number, number];
}

// Official table for 5–10 (identical in Avalon and Polashi); 11–15 is an unofficial house table, tuned from
// simulated games (docs/quest-balance.md): the biggest teams that keep the good side within about 4 points of the
// official 10-player game, so more of a big group plays each round. 12 has the most evil players for its size
// (5 of 12), so its middle rounds stay smaller.
export const TABLES: Record<number, Table> = {
  5: { good: 3, evil: 2, teams: [2, 3, 2, 3, 3] },
  6: { good: 4, evil: 2, teams: [2, 3, 4, 3, 4] },
  7: { good: 4, evil: 3, teams: [2, 3, 3, 4, 4] },
  8: { good: 5, evil: 3, teams: [3, 4, 4, 5, 5] },
  9: { good: 6, evil: 3, teams: [3, 4, 4, 5, 5] },
  10: { good: 6, evil: 4, teams: [3, 4, 4, 5, 5] },
  11: { good: 7, evil: 4, teams: [4, 4, 5, 5, 6] },
  12: { good: 7, evil: 5, teams: [4, 4, 4, 5, 6] },
  13: { good: 8, evil: 5, teams: [4, 4, 5, 5, 6] },
  14: { good: 9, evil: 5, teams: [4, 5, 5, 6, 6] },
  15: { good: 10, evil: 5, teams: [4, 5, 5, 6, 6] },
};

export const tableFor = (players: number): Table => {
  const table = TABLES[players];
  if (!table) throw new Error(`No quest table for ${players} players`);
  return table;
};

export const teamSize = (players: number, chapter: number) => tableFor(players).teams[chapter - 1]!;

/** Team sizes the host chose for a player count: one per chapter, each from 1 to the number of players. */
export interface CustomTeams {
  players: number;
  sizes: number[];
}

export const validTeams = (t: CustomTeams) =>
  t.sizes.length === 5 && t.sizes.every((s) => Number.isInteger(s) && s >= 1 && s <= t.players) && !!TABLES[t.players];

/**
 * The 11–15 house table before December 2026. A game dealt before team sizes were saved with it keeps these, so a
 * game in progress (or saved on a phone) at the update still replays as it was played.
 */
const TEAMS_BEFORE_2026_12: Record<number, number[]> = {
  11: [3, 4, 4, 5, 5],
  12: [3, 4, 4, 5, 5],
  13: [4, 4, 5, 5, 6],
  14: [4, 4, 5, 5, 6],
  15: [4, 4, 5, 5, 6],
};

/** A dealt game's team sizes: the ones saved with it, or for a game dealt before they were saved, those of its time. */
export function setupTeams(setup: { players: unknown[]; teams?: CustomTeams | null }): number[] {
  const n = setup.players.length;
  if (setup.teams && setup.teams.players === n && validTeams(setup.teams)) return setup.teams.sizes;
  return TEAMS_BEFORE_2026_12[n] ?? tableFor(n).teams;
}

/** The team sizes for chapters 1–5: the host's own for this player count if they set some, else the table's. */
export const teamsFor = (players: number, custom?: CustomTeams | null): number[] =>
  custom && custom.players === players && validTeams(custom) ? custom.sizes : tableFor(players).teams;

/** Chapter 4 needs two Betrayals from 7 players up. */
export const failsNeeded = (players: number, chapter: number) => (chapter === 4 && players >= 7 ? 2 : 1);

export const isExperimental = (players: number) => players > 10;

/** How many optional evil powers (Morgana, Mordred, Oberon) fit at this player count. */
export const evilPowerCap = (players: number) => (players <= 6 ? 1 : players <= 9 ? 2 : 3);
