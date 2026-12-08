import { ROLE_IDS, type RoleId } from './roles';
import { presetOf, type PresetId, type RoleCounts, type RuleChoices } from './rules';
import type { Player, PlayerId } from './types';

type Mix = Partial<Record<RoleId, number>>;

/**
 * The setup a group played and liked at 12 (a Serial Killer alongside the Mafia), scaled to 10–14 by changing only
 * the number of Villagers: simulation found that keeps the Village / Mafia / Serial Killer split closest to the
 * 12-player game (see docs/mafia-balance.md). It leans Mafia, more so at 10–11.
 */
const GROUP = (villagers: number): Mix => ({ godfather: 1, mafia: 2, serialKiller: 1, detective: 1, doctor: 1, lover: 1, villager: villagers });

/** The house rules that group played with, suggested with its setup at 10–14. */
const GROUP_RULES: RuleChoices = { loverDayDeath: true, skProtectable: false, votesNeeded: 'half', tieBreak: 'random', deadRoleReminder: 'off' };

// 5–9 and 15 were validated in simulated games (about 40–60% Village wins at middling read skill); 10–14 are the
// group's setup above. 6 and 15 players also need "No kills on night 1" to get there, which suggestedRules returns.
const SUGGESTED: Record<number, Mix> = {
  5: { mafia: 1, doctor: 1, villager: 3 },
  6: { mafia: 2, detective: 1, doctor: 1, villager: 2 },
  7: { godfather: 1, mafia: 1, detective: 1, doctor: 1, lover: 1, villager: 2 },
  8: { godfather: 1, mafia: 1, detective: 1, doctor: 1, villager: 4 },
  9: { godfather: 1, mafia: 1, detective: 1, villager: 6 },
  10: GROUP(3),
  11: GROUP(4),
  12: GROUP(5),
  13: GROUP(6),
  14: GROUP(7),
  15: { godfather: 1, mafia: 3, detective: 1, doctor: 1, bodyguard: 1, lover: 1, vigilante: 1, mayor: 1, villager: 5 },
};

const NO_KILL_NIGHT_1 = new Set([6, 15]);

/** Every rule a suggestion sets, at its default: a player count that doesn't change one puts it back. */
const SUGGESTION_DEFAULTS: RuleChoices = {
  noKillNight1: false,
  loverDayDeath: false,
  skProtectable: true,
  votesNeeded: 'majority',
  tieBreak: 'bothDie',
  deadRoleReminder: 'auto',
};

/**
 * A preset's own suggestions, where it has them: 8–14 players, each balanced by simulation so the Village wins about as
 * often as with the Classic suggestion for the same count (see docs/mafia-balance.md). Elsewhere a preset uses the
 * general suggestion.
 */
const PRESET_SUGGESTED: Partial<Record<PresetId, Record<number, { counts: Mix; rules?: RuleChoices }>>> = {
  // Hidden roles and ghost votes cost the Village a few points; an extra protector, or no kill on night 1, gives them back.
  ghosts: {
    8: { counts: { godfather: 1, mafia: 1, detective: 1, doctor: 1, bodyguard: 1, lover: 1, villager: 2 } },
    9: { counts: { godfather: 1, mafia: 1, detective: 1, doctor: 1, villager: 5 } },
    10: { counts: GROUP(3), rules: { noKillNight1: true } },
    11: { counts: GROUP(4), rules: { noKillNight1: true } },
    12: { counts: GROUP(5), rules: { noKillNight1: true } },
    13: { counts: GROUP(6), rules: { noKillNight1: true } },
    14: { counts: GROUP(7), rules: { noKillNight1: true } },
  },
  // An extra Bodyguard and no kill on night 1 (the preset's rule) favour the Village; a Godfather who looks innocent
  // to the Detective (also the preset's) gives it back. An extra Roleblocker or Mafia member instead would cost the
  // Village 15–25 points.
  fewerDeaths: {
    8: { counts: { godfather: 1, mafia: 1, detective: 1, doctor: 1, bodyguard: 1, villager: 3 } },
    9: { counts: { godfather: 1, mafia: 1, detective: 1, bodyguard: 1, villager: 5 } },
    10: { counts: { ...GROUP(2), bodyguard: 1 } },
    11: { counts: { ...GROUP(3), bodyguard: 1 } },
    12: { counts: { ...GROUP(4), bodyguard: 1 } },
    // From 13, a Roleblocker in place of one Mafia member brings it closer still.
    13: { counts: { ...GROUP(5), mafia: 1, roleblocker: 1, bodyguard: 1 } },
    14: { counts: { ...GROUP(6), mafia: 1, roleblocker: 1, bodyguard: 1 } },
  },
};

export const MIN_PLAYERS = 5;
export const MAX_PLAYERS = 15;

const clampPlayers = (players: number) => Math.max(MIN_PLAYERS, Math.min(MAX_PLAYERS, players));

/** The rules a preset sets that the per-count suggestions also touch, so a new player count doesn't undo them. */
function presetHolds(preset: PresetId): RuleChoices {
  const p = presetOf(preset);
  const all: RuleChoices = { ...p.rules, ...p.forced };
  return Object.fromEntries(Object.entries(all).filter(([id]) => id in SUGGESTION_DEFAULTS)) as RuleChoices;
}

/**
 * Rule settings that go with the suggested mix for this many players (applied together with it, whenever the player
 * count changes). It names every rule any count sets, so moving from one count to another leaves none behind.
 */
export function suggestedRules(players: number, preset?: PresetId): RuleChoices {
  const n = clampPlayers(players);
  const rules: RuleChoices = { ...SUGGESTION_DEFAULTS, noKillNight1: NO_KILL_NIGHT_1.has(n) };
  if (n >= 10 && n <= 14) Object.assign(rules, GROUP_RULES);
  if (!preset) return rules;
  Object.assign(rules, presetHolds(preset), PRESET_SUGGESTED[preset]?.[n]?.rules);
  return rules;
}

export function suggestedRoles(players: number, preset?: PresetId): RoleCounts {
  const n = clampPlayers(players);
  const own = preset ? PRESET_SUGGESTED[preset]?.[n] : undefined;
  const mix: RoleCounts = { ...(own?.counts ?? SUGGESTED[n]) };
  if (players > MAX_PLAYERS) mix.villager = (mix.villager ?? 0) + players - MAX_PLAYERS;
  return mix;
}

/**
 * What choosing a preset sets for this many players: its suggested roles, and its rules on top of the defaults (so
 * nothing from an earlier preset is left behind).
 */
export function presetSetup(preset: PresetId, players: number): { counts: RoleCounts; rules: RuleChoices } {
  const p = presetOf(preset);
  return { counts: suggestedRoles(players, preset), rules: { ...p.rules, ...p.forced, ...suggestedRules(players, preset) } };
}

export function rolesList(counts: RoleCounts): RoleId[] {
  return ROLE_IDS.flatMap((role) => Array<RoleId>(counts[role] ?? 0).fill(role));
}

export function dealRoles(players: Player[], counts: RoleCounts, random = Math.random): Record<PlayerId, RoleId> {
  const deck = rolesList(counts);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j]!, deck[i]!];
  }
  return Object.fromEntries(players.map((p, i) => [p.id, deck[i] ?? 'villager']));
}
