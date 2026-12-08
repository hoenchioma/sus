import { ROLE_IDS, type RoleId } from './roles';
import { presetOf, type PresetId, type RoleCounts, type RuleChoices } from './rules';
import type { Player, PlayerId } from './types';

type Mix = Partial<Record<RoleId, number>>;

/**
 * The group's setup (a Serial Killer alongside the Godfather and Mafia, with Detective, Doctor and Lover, and the house
 * rules below) with one Mafia member where the group had two: with two it leaned Mafia in simulated games (the Village
 * won about a quarter of them at 12). That core stays at every count from 10 to 14; more roles join it as the group
 * grows (a Bodyguard, Vigilante and Mayor for the town, a Jester, and at 14 a Roleblocker for the Mafia), chosen by
 * simulation to keep the Village winning about 42–52% at middling read skill (see docs/mafia-balance.md).
 */
const GROUP = (villagers: number, extra: Mix): Mix => ({
  godfather: 1,
  mafia: 1,
  serialKiller: 1,
  detective: 1,
  doctor: 1,
  lover: 1,
  ...extra,
  villager: villagers,
});

/** The house rules that group played with, suggested with its setup at 10–14. */
const GROUP_RULES: RuleChoices = { loverDayDeath: true, skProtectable: false, votesNeeded: 'half', tieBreak: 'random' };

const TOWN = { bodyguard: 1, vigilante: 1, mayor: 1 } as const;

// 5–9 and 15 were validated in simulated games (about 40–60% Village wins at middling read skill); 10–14 are the
// group's setup above. 6, 10, 14 and 15 players also need "No kills on night 1" to get there, which suggestedRules
// returns.
const SUGGESTED: Record<number, Mix> = {
  5: { mafia: 1, doctor: 1, villager: 3 },
  6: { mafia: 2, detective: 1, doctor: 1, villager: 2 },
  7: { godfather: 1, mafia: 1, detective: 1, doctor: 1, lover: 1, villager: 2 },
  // 8 and 9 gained a Bodyguard and a Mayor (for two Villagers) with the same balance: more to play with.
  8: { godfather: 1, mafia: 1, detective: 1, doctor: 1, bodyguard: 1, mayor: 1, villager: 2 },
  9: { godfather: 1, mafia: 1, detective: 1, bodyguard: 1, mayor: 1, villager: 4 },
  // Three killers among ten is hard on the town: every town role it can have, and no kills on night 1.
  10: GROUP(1, TOWN),
  11: GROUP(2, TOWN),
  // A Jester (the game goes on when they win) from 12 takes a little from the town; at 13 the Vigilante sits out, and
  // at 14 a Roleblocker joins the Mafia, with no kills on night 1 to make up for most of it.
  12: GROUP(2, { ...TOWN, jester: 1 }),
  13: GROUP(4, { bodyguard: 1, mayor: 1, jester: 1 }),
  14: GROUP(3, { roleblocker: 1, ...TOWN, jester: 1 }),
  15: { godfather: 1, mafia: 3, detective: 1, doctor: 1, bodyguard: 1, lover: 1, vigilante: 1, mayor: 1, villager: 5 },
};

const NO_KILL_NIGHT_1 = new Set([6, 10, 14, 15]);

/** Every rule a suggestion sets, at its default: a player count that doesn't change one puts it back. */
const SUGGESTION_DEFAULTS: RuleChoices = {
  noKillNight1: false,
  loverDayDeath: false,
  skProtectable: true,
  votesNeeded: 'majority',
  tieBreak: 'bothDie',
  jesterEnds: true,
};

/**
 * A preset's own suggestions, where it has them: 8–14 players, each balanced by simulation to keep the Village winning
 * about 42–52% at middling read skill where the roles allow it (see docs/mafia-balance.md). Elsewhere a preset uses
 * the general suggestion.
 */
const PRESET_SUGGESTED: Partial<Record<PresetId, Record<number, { counts: Mix; rules?: RuleChoices }>>> = {
  // Hidden roles and ghost votes cost the Village a few points: a Lover at 8, a Doctor at 9 or no kill on night 1 at
  // 10–11 give them back, and the Vigilante and Roleblocker sit out at 14, where the town does well without them.
  ghosts: {
    8: { counts: { godfather: 1, mafia: 1, detective: 1, doctor: 1, bodyguard: 1, lover: 1, mayor: 1, villager: 1 } },
    9: { counts: { godfather: 1, mafia: 1, detective: 1, doctor: 1, bodyguard: 1, mayor: 1, villager: 3 } },
    10: { counts: SUGGESTED[10]! },
    11: { counts: GROUP(1, { ...TOWN, jester: 1 }), rules: { noKillNight1: true } },
    12: { counts: SUGGESTED[12]! },
    13: { counts: GROUP(3, { ...TOWN, jester: 1 }) },
    14: { counts: GROUP(5, { bodyguard: 1, mayor: 1, jester: 1 }), rules: { noKillNight1: false } },
  },
  // A Bodyguard and no kill on night 1 (the preset's rule) favour the Village; a Godfather who looks innocent to the
  // Detective (also the preset's) gives some of it back. Where the general suggestion already has both (10), the
  // Godfather's cover tips it a little towards the Mafia (about 38%); 14 loses the Jester.
  fewerDeaths: {
    8: { counts: { godfather: 1, mafia: 1, detective: 1, doctor: 1, bodyguard: 1, lover: 1, villager: 2 } },
    9: { counts: SUGGESTED[9]! },
    10: { counts: SUGGESTED[10]! },
    11: { counts: GROUP(1, { ...TOWN, jester: 1 }) },
    12: { counts: SUGGESTED[12]! },
    13: { counts: SUGGESTED[13]! },
    14: { counts: GROUP(4, { roleblocker: 1, ...TOWN }) },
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
  // A suggested Jester wins without ending the game: when it ends it, the Jester wins about a third of simulated games.
  if (suggestedRoles(n, preset).jester) rules.jesterEnds = false;
  if (!preset) return rules;
  Object.assign(rules, presetHolds(preset), PRESET_SUGGESTED[preset]?.[n]?.rules);
  return rules;
}

/**
 * The rules after the player count goes from `from` to `to` (a join or leave in the lobby, a new list of names): each
 * rule the suggestions set moves to the new count's suggestion, unless the host changed it from the old count's.
 * With no suggestion for `from` (fewer than 5 players), the baseline is the rule's default.
 */
export function rulesForNewCount(rules: RuleChoices, from: number, to: number, preset?: PresetId): RuleChoices {
  const before: RuleChoices = from >= MIN_PLAYERS ? suggestedRules(from, preset) : { ...SUGGESTION_DEFAULTS, ...(preset ? presetHolds(preset) : {}) };
  const after = suggestedRules(to, preset);
  const next: Record<string, unknown> = { ...rules };
  for (const [id, value] of Object.entries(after)) {
    const current = (rules as Record<string, unknown>)[id];
    if (current === undefined || current === (before as Record<string, unknown>)[id]) next[id] = value;
  }
  return next as RuleChoices;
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
