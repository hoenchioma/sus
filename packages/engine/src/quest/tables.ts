export const MIN_QUEST_PLAYERS = 5;
export const MAX_QUEST_PLAYERS = 15;

export type Teams = [number, number, number, number, number];

export interface Table {
  good: number;
  evil: number;
  /** Team size for chapters 1–5. */
  teams: Teams;
}

/**
 * Each preset is balanced on its own table, since the characters in play move the odds a long way: on the one table
 * every game used before, good won 49–55% with no characters (Beginner) but 60–64% with every character that fits
 * (Full) at 5–9 players, and 40–46% at 10–15. Which table a game uses follows its effective rules, not the preset's
 * label: see `questTableId` (balance.ts).
 */
export type QuestTableId = 'beginner' | 'classic' | 'full';

/**
 * Good / evil per player count before December 2026: the official split for 5–10 and the house one for 11–15. Every
 * game dealt before then used it; Beginner and Classic still do, and Full does at 5–8, 10, 11 and 15.
 */
export const QUEST_SIDES: Record<number, { good: number; evil: number }> = {
  5: { good: 3, evil: 2 },
  6: { good: 4, evil: 2 },
  7: { good: 4, evil: 3 },
  8: { good: 5, evil: 3 },
  9: { good: 6, evil: 3 },
  10: { good: 6, evil: 4 },
  11: { good: 7, evil: 4 },
  12: { good: 7, evil: 5 },
  13: { good: 8, evil: 5 },
  14: { good: 9, evil: 5 },
  15: { good: 10, evil: 5 },
};

const row = (players: number, teams: Teams, evil = QUEST_SIDES[players]!.evil): Table => ({ good: players - evil, evil, teams });

// From simulated games (docs/quest-balance.md, "Tables that grow with the player count"). Each preset's table, from 7
// players up, only ever grows as players join: no round's team, nor the total places on teams, nor the good or evil
// count, is smaller at n + 1 players than at n (5–6 keep the official tables). Within that, each sequence was chosen
// as a whole to keep good winning 47–53% of games at middling read skill (and 25–75% for weaker and sharper groups),
// preferring bigger teams; round 1 always leaves out at least one good player, and at 5–10 no round is bigger than
// the official table's biggest. The official 8–10 table stays for Beginner. A split one step from the usual one only
// where team sizes alone couldn't get there: Full at 9 (one evil more) and 12–14 (one evil fewer). One evil fewer at
// 7–8 or more at 5–6 would give evil half the votes. Full at 15 keeps 10 good / 5 evil: Polashi has ten named good
// characters, and an eleventh good player would get a generic card.
const BEGINNER: Record<number, Table> = {
  5: row(5, [2, 3, 2, 3, 3]),
  6: row(6, [2, 3, 4, 3, 4]),
  7: row(7, [3, 3, 4, 4, 4]),
  8: row(8, [3, 4, 4, 5, 5]),
  9: row(9, [3, 4, 4, 5, 5]),
  10: row(10, [3, 4, 4, 5, 5]),
  11: row(11, [4, 4, 5, 5, 5]),
  12: row(12, [4, 4, 5, 5, 6]),
  13: row(13, [4, 5, 5, 5, 6]),
  14: row(14, [4, 5, 5, 6, 7]),
  15: row(15, [5, 5, 5, 6, 7]),
};

// Every character that fits leans good at 7–8 (Percival and the Spy, with three evil) and evil at 10–15 (Oberon), so
// Full wants big teams at 8 and small ones from 10 up. Teams that only grow can't give it both: Full's stay small
// (4/4/4/4/5 from 8, 4/4/4/5/5 from 12), and 8 leans good (about 61%, as on the official table) rather than 10–12 and
// 15 leaning evil. At 5–6 (Percival, and no Spy) no table gets close (good wins about 58–59% whatever the sizes), so it
// keeps the official one; 7 gets as close as the round-1 limit allows.
const FULL: Record<number, Table> = {
  5: BEGINNER[5]!,
  6: BEGINNER[6]!,
  7: row(7, [3, 4, 4, 4, 4]),
  8: row(8, [4, 4, 4, 4, 5]),
  9: row(9, [4, 4, 4, 4, 5], 4),
  10: row(10, [4, 4, 4, 4, 5]),
  11: row(11, [4, 4, 4, 4, 5]),
  12: row(12, [4, 4, 4, 5, 5], 4),
  13: row(13, [4, 4, 4, 5, 5], 4),
  14: row(14, [4, 4, 4, 5, 5], 4),
  15: row(15, [4, 4, 4, 5, 5]),
};

// Classic (Percival and Morgana) leans good at 7–10 on Beginner's table, so its teams are bigger there and stay a
// step ahead of Beginner's from 11 up. At 5–6 nothing gets closer than the official table.
const CLASSIC: Record<number, Table> = {
  5: BEGINNER[5]!,
  6: BEGINNER[6]!,
  7: row(7, [3, 4, 4, 4, 4]),
  8: row(8, [3, 4, 5, 5, 5]),
  9: row(9, [4, 5, 5, 5, 5]),
  10: row(10, [4, 5, 5, 5, 5]),
  11: row(11, [4, 5, 5, 5, 6]),
  12: row(12, [4, 5, 5, 5, 6]),
  13: row(13, [4, 5, 5, 6, 6]),
  14: row(14, [4, 5, 5, 6, 7]),
  15: row(15, [5, 5, 5, 6, 7]),
};

export const QUEST_TABLES: Record<QuestTableId, Record<number, Table>> = { beginner: BEGINNER, classic: CLASSIC, full: FULL };

/** One table, by id. Which one a game uses is `tableFor` (balance.ts), from its rules. */
export const questTable = (id: QuestTableId, players: number): Table => {
  const table = QUEST_TABLES[id][players];
  if (!table) throw new Error(`No quest table for ${players} players`);
  return table;
};

/** Team sizes the host chose for a player count: one per chapter, each from 1 to the number of players. */
export interface CustomTeams {
  players: number;
  sizes: number[];
}

export const validTeams = (t: CustomTeams) =>
  t.sizes.length === 5 && t.sizes.every((s) => Number.isInteger(s) && s >= 1 && s <= t.players) && !!QUEST_SIDES[t.players];

/**
 * The one table every game used before team sizes were saved with it (before December 2026): the official 5–10
 * table and the house 11–15 table of that time. A game dealt then has no sizes of its own, so it replays with these
 * whatever the tables say now.
 */
const TEAMS_BEFORE_2026_12: Record<number, number[]> = {
  5: [2, 3, 2, 3, 3],
  6: [2, 3, 4, 3, 4],
  7: [2, 3, 3, 4, 4],
  8: [3, 4, 4, 5, 5],
  9: [3, 4, 4, 5, 5],
  10: [3, 4, 4, 5, 5],
  11: [3, 4, 4, 5, 5],
  12: [3, 4, 4, 5, 5],
  13: [4, 4, 5, 5, 6],
  14: [4, 4, 5, 5, 6],
  15: [4, 4, 5, 5, 6],
};

/**
 * A dealt game's team sizes: the ones saved with it (the table's for its rules when it was dealt, or the host's own),
 * or for a game dealt before they were saved, those of its time.
 */
export function setupTeams(setup: { players: unknown[]; teams?: CustomTeams | null }): number[] {
  const n = setup.players.length;
  if (setup.teams && setup.teams.players === n && validTeams(setup.teams)) return setup.teams.sizes;
  const old = TEAMS_BEFORE_2026_12[n];
  if (!old) throw new Error(`No quest table for ${n} players`);
  return old;
}

/** Chapter 4 needs two Betrayals from 7 players up. */
export const failsNeeded = (players: number, chapter: number) => (chapter === 4 && players >= 7 ? 2 : 1);

export const isExperimental = (players: number) => players > 10;

/** How many optional evil powers (Morgana, Mordred, Oberon) fit at this player count. */
export const evilPowerCap = (players: number) => (players <= 6 ? 1 : players <= 9 ? 2 : 3);
