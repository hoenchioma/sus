import { resolveRules, type ResolvedRules, type RuleDef, type RuleValue } from '../core/rules';
import { evilPowerCap } from './tables';

export interface QuestRuleCtx {
  rules: Record<string, RuleValue>;
  players: number;
}

const evilPowersBefore = (c: QuestRuleCtx, ids: string[]) => ids.filter((id) => c.rules[id] === true).length;

/** Morgana, Mordred and Oberon share a seat cap; each is locked once the earlier ones fill it. */
const seatLock = (earlier: string[]) => (c: QuestRuleCtx) =>
  evilPowersBefore(c, earlier) >= evilPowerCap(c.players)
    ? `Only ${evilPowerCap(c.players)} extra evil power${evilPowerCap(c.players) > 1 ? 's' : ''} fit at ${c.players} players`
    : null;

/** The Spy's setting in Full: on from 7 players, off below (see `QuestRuleChoices`). */
export const SPY_FROM_7 = 'from7';

const onOff = [
  { value: false, label: 'Off' },
  { value: true, label: 'On' },
];

export const QUEST_RULE_DEFS: RuleDef<QuestRuleCtx>[] = [
  { id: 'percival', label: 'percival', options: onOff, default: false },
  {
    id: 'morgana',
    label: 'morgana',
    options: onOff,
    default: false,
    lockedUnless: (c) => (c.rules.percival === true ? seatLock([])(c) : 'Only fools Percival, so turn Percival on first'),
  },
  { id: 'mordred', label: 'mordred', options: onOff, default: false, lockedUnless: seatLock(['morgana']) },
  { id: 'oberon', label: 'oberon', options: onOff, default: false, lockedUnless: seatLock(['morgana', 'mordred']) },
  // `from7`: on from 7 players, as the rulebook advises (Full's choice); the host's own on or off is kept as set.
  {
    id: 'lady',
    label: 'lady',
    options: [...onOff, { value: SPY_FROM_7, label: 'From 7 players' }],
    default: false,
  },
  {
    id: 'firstCommander',
    label: 'firstCommander',
    options: [
      { value: 'random', label: 'Random' },
      { value: 'host', label: 'Host picks' },
    ],
    default: 'random',
  },
  { id: 'anonymousVotes', label: 'anonymousVotes', options: onOff, default: false },
];

export interface QuestRules {
  percival: boolean;
  morgana: boolean;
  mordred: boolean;
  oberon: boolean;
  lady: boolean;
  firstCommander: 'random' | 'host';
  anonymousVotes: boolean;
}

/**
 * What a room or draft stores. Like the seat cap, what depends on the player count is worked out from these each time
 * (`effectiveQuestRules`), so the lobby follows the count as people join and leave: the Spy set to `from7` is on from
 * 7 players and off below.
 */
export type QuestRuleChoices = Partial<Omit<QuestRules, 'lady'>> & { lady?: boolean | typeof SPY_FROM_7 };

export function resolveQuestRules(chosen: QuestRuleChoices, players: number): ResolvedRules {
  const choices = chosen.lady === SPY_FROM_7 ? { ...chosen, lady: players >= 7 } : chosen;
  return resolveRules(QUEST_RULE_DEFS, choices as Record<string, RuleValue>, (values) => ({ rules: values, players }));
}

export const effectiveQuestRules = (chosen: QuestRuleChoices, players: number) =>
  resolveQuestRules(chosen, players).values as unknown as QuestRules;

/**
 * The presets, in the order the lobby shows them. Full (every character that fits at the player count, and the Spy
 * from 7 players) is the default for a new room and a new one-phone game. Beginner has no extra characters; its id stays `first`
 * (it was "First game") so rooms and drafts saved with it still work. Each one plays with its own team sizes
 * (see `questTableId`).
 */
export const QUEST_PRESETS = {
  full: { label: 'full', rules: { percival: true, morgana: true, mordred: true, oberon: true, lady: SPY_FROM_7 } as QuestRuleChoices },
  classic: { label: 'classic', rules: { percival: true, morgana: true } as QuestRuleChoices },
  first: { label: 'beginner', rules: {} as QuestRuleChoices },
} as const;

export type QuestPresetId = keyof typeof QUEST_PRESETS;

export const DEFAULT_QUEST_PRESET: QuestPresetId = 'full';

/** What a new room's lobby and a new one-phone game start with: the default preset and its characters. */
export const defaultQuestChoice = (): { preset: QuestPresetId; rules: QuestRuleChoices } => ({
  preset: DEFAULT_QUEST_PRESET,
  rules: { ...QUEST_PRESETS[DEFAULT_QUEST_PRESET].rules },
});
