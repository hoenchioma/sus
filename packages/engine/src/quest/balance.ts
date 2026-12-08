import { effectiveQuestRules, QUEST_PRESETS, type QuestPresetId, type QuestRuleChoices, type QuestRules } from './rules';
import { isExperimental, QUEST_TABLES, validTeams, type CustomTeams, type QuestTableId, type Table } from './tables';

export interface QuestBalance {
  /** Positive favours the good side. */
  score: number;
  breakdown: { label: string; points: number }[];
  warnings: string[];
}

// From simulated games (docs/quest-balance.md): 1 point ≈ 2.5 points of good win rate, 0 ≈ 50%.

/**
 * How each table leans with no characters, per player count, fitted so that each preset on its own table shows
 * what it measured (Beginner's is the measured lean itself). Full and Classic share Beginner's at 5–6.
 */
const BASE: Record<QuestTableId, Record<number, number>> = {
  beginner: { 5: 1.2, 6: 1.5, 7: -0.3, 8: 0.8, 9: 1.4, 10: 1.1, 11: -0.2, 12: -0.4, 13: -1.1, 14: -0.1, 15: -0.7 },
  full: { 7: -2.1, 8: 0.4, 9: -2.7, 10: 1.8, 11: 2.8, 12: 2.8, 13: 4.1, 14: 4.3, 15: 2.7 },
  classic: { 7: -1.7, 8: -1.1, 9: -1.6, 10: -0.8, 11: 0, 12: -0.3, 13: -0.6, 14: 0, 15: -0.8 },
};

/**
 * What each optional character is worth to good. Oberon helps evil (good loses its vote-reading signal); Mordred
 * roughly cancels out (evil wins more rounds, but the last guess hits less often).
 */
function powerPoints(rules: QuestRules, players: number): { label: string; points: number }[] {
  const items: [boolean, string, number][] = [
    [rules.percival, 'percival', players <= 9 ? 4 : players === 10 ? 3 : 2],
    [rules.morgana, 'morgana', -2],
    [rules.mordred, 'mordred', 0],
    [rules.oberon, 'oberon', players <= 6 ? -2 : players <= 9 ? -5 : -6],
    [rules.lady, 'lady', 2],
  ];
  return items.filter(([on]) => on).map(([, label, points]) => ({ label, points }));
}

const CHARACTERS = ['percival', 'morgana', 'mordred', 'oberon', 'lady'] as const;
const charactersOf = (rules: QuestRules) => CHARACTERS.map((c) => rules[c]).join();

const PRESET_TABLE: Record<QuestPresetId, QuestTableId> = { full: 'full', classic: 'classic', first: 'beginner' };

/** A table's base: its own, or that of the table it shares (Full and Classic at 5–6). */
function baseOf(table: QuestTableId, players: number): number {
  const shared = (Object.keys(BASE) as QuestTableId[]).find((id) => BASE[id][players] !== undefined && QUEST_TABLES[id][players] === QUEST_TABLES[table][players]);
  return shared ? BASE[shared][players]! : 0;
}

const lean = (table: QuestTableId, rules: QuestRules, players: number) =>
  baseOf(table, players) + powerPoints(rules, players).reduce((a, b) => a + b.points, 0);

/**
 * Which table a game plays with, from its effective rules (the characters that are on once the seat cap is applied),
 * not from the preset's label:
 * 1. The characters of a preset (Full, Classic or Beginner as they come out at this player count) play with that
 *    preset's table, the one tuned for exactly them.
 * 2. Any other mix plays with whichever of the tables in use at this count the balance meter rates closest to even
 *    for it: e.g. Percival or the Spy alone at 7–8 lean good, so they get Full's bigger teams; Oberon alone at 10+
 *    leans evil, so it gets Full's smaller ones; Full without Oberon at 11+ gets Beginner's.
 */
export function questTableId(chosen: QuestRuleChoices, players: number): QuestTableId {
  const rules = effectiveQuestRules(chosen, players);
  const mine = charactersOf(rules);
  for (const preset of Object.keys(QUEST_PRESETS) as QuestPresetId[]) {
    if (charactersOf(effectiveQuestRules(QUEST_PRESETS[preset].rules, players)) === mine) return PRESET_TABLE[preset];
  }
  const tables = (Object.keys(BASE) as QuestTableId[]).filter((id) => BASE[id][players] !== undefined);
  if (!tables.length) return 'beginner';
  return tables.reduce((best, id) => (Math.abs(lean(id, rules, players)) < Math.abs(lean(best, rules, players)) ? id : best));
}

/** The good/evil split and team sizes for a game with these rules. */
export const tableFor = (players: number, chosen: QuestRuleChoices): Table => {
  const table = QUEST_TABLES[questTableId(chosen, players)][players];
  if (!table) throw new Error(`No quest table for ${players} players`);
  return table;
};

export const teamSize = (players: number, chapter: number, chosen: QuestRuleChoices) => tableFor(players, chosen).teams[chapter - 1]!;

/** The team sizes for chapters 1–5: the host's own for this player count if they set some, else the table's for these rules. */
export const teamsFor = (players: number, chosen: QuestRuleChoices, custom?: CustomTeams | null): number[] =>
  custom && custom.players === players && validTeams(custom) ? custom.sizes : tableFor(players, chosen).teams;

/** How this setup leans, with the table it will play with (a host's own team sizes aren't counted). */
export function questBalance(chosen: QuestRuleChoices, players: number): QuestBalance {
  const rules = effectiveQuestRules(chosen, players);
  const breakdown = powerPoints(rules, players);
  const base = Math.round(baseOf(questTableId(chosen, players), players));
  if (base) breakdown.unshift({ label: 'base', points: base });
  const score = breakdown.reduce((a, b) => a + b.points, 0);

  const warnings: string[] = [];
  // Full's table makes up for Oberon at 10+; the warning is for a mix where nothing does.
  if (rules.oberon && score <= -3) warnings.push('oberonStrong');
  if (rules.lady && players < 7) warnings.push('ladySmall');
  if (isExperimental(players)) warnings.push('experimental');

  return { score, breakdown, warnings };
}
