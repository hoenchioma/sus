import { ROLE_IDS, type RoleId } from './roles';
import { presetOf, type PresetId, type RoleCounts, type RuleChoices } from './rules';
import type { Player, PlayerId } from './types';

/**
 * The suggested setups, as one deal order: n players get the first n cards. So a bigger game only ever adds a card to
 * a smaller one (no role leaves, and no Villager turns into a role), and each step adds one.
 *
 * 12 is the setup a group played and liked (Godfather, Mafia, Serial Killer, Detective, Doctor, Lover; they had a
 * second Mafia member, which leaned Mafia in simulated games) with a Bodyguard, Vigilante, Mayor and Jester, and 13 is
 * the same with one more Villager. Below that the order builds up to it: a lone Godfather with a Doctor, Lover and
 * Vigilante at 5, the Serial Killer from 6 and the Mafia member at 10, so the core is in every setup from 10 on. Above
 * it a second Mafia member at 14 (with no kills on night 1) and Villagers. The order was chosen by simulation over
 * whole sequences to keep the Village near 42–52% at middling read skill; each killer added costs the Village about
 * 15–20 points, so the steps that add one (6 and 10) land below that and the steps before them (5 and 9) a little
 * above (see docs/mafia-balance.md).
 */
const DEAL: readonly RoleId[] = [
  'godfather', 'doctor', 'lover', 'vigilante', 'villager', // 5
  'serialKiller', // 6
  'detective', // 7
  'jester', // 8
  'bodyguard', // 9
  'mafia', // 10
  'mayor', // 11
  'villager', // 12
  'villager', // 13
  'mafia', // 14
  'villager', // 15
];

/**
 * Beginner's own order, with none of the trickier roles (Serial Killer, Vigilante, Jester, Roleblocker): the Godfather
 * with a Detective, Doctor and Mayor at 5, then Mafia members at 6, 10 and 13 and the Bodyguard (7), Lover (11) and
 * Villagers in between. With no Serial Killer, each Mafia member is the step that costs the Village 15–25 points, so
 * no kills on night 1 comes in at 10, with the second one. Chosen by simulation over whole sequences like Classic's
 * (see docs/mafia-balance.md).
 */
const BEGINNER_DEAL: readonly RoleId[] = [
  'godfather', 'detective', 'doctor', 'mayor', 'villager', // 5
  'mafia', // 6
  'bodyguard', // 7
  'villager', // 8
  'villager', // 9
  'mafia', // 10
  'lover', // 11
  'villager', // 12
  'mafia', // 13
  'villager', // 14
  'villager', // 15
];

/** A deal order with two cards trading places. */
function swapped(order: readonly RoleId[], a: RoleId, b: RoleId): RoleId[] {
  const i = order.indexOf(a);
  const j = order.indexOf(b);
  const next = [...order];
  [next[i], next[j]] = [next[j]!, next[i]!];
  return next;
}

/**
 * A preset's own deal order and night-1 rule, where it has them. Each differs from Classic by the same change at every
 * count:
 * - Ghosts deals the same cards; hidden roles and ghost votes cost the Village a few points, so no kills on night 1
 *   comes in at 10 rather than 14.
 * - Fewer early deaths (no kill on night 1 and a Godfather who looks innocent, the preset's own rules) deals the
 *   Bodyguard from the start, in the Lover's place: the Lover joins at 9, where Classic adds the Bodyguard. The
 *   Godfather only looks innocent with another Mafia member in play (from 10), so at 7–9 the Detective can find him,
 *   and 9 leans towards the Village (about 62%): every other order that keeps the Detective in by 10 does as well.
 */
const PRESET_DEAL: Partial<Record<PresetId, readonly RoleId[]>> = { fewerDeaths: swapped(DEAL, 'lover', 'bodyguard'), beginner: BEGINNER_DEAL };
const NO_KILL_NIGHT_1_FROM: Partial<Record<PresetId, number>> & { classic: number } = { classic: 14, ghosts: 10, beginner: 10 };

/**
 * The house rules the group played with (the Lover's partner dying when the Lover is voted out, an unstoppable Serial
 * Killer, "at least half" the votes and a random pick on a tied runoff), suggested from 8 players: without them the
 * Serial Killer games at 8–9 lean towards the Village (about 52% and 61%, against 46% and 54% with them).
 */
const GROUP_RULES: RuleChoices = { loverDayDeath: true, skProtectable: false, votesNeeded: 'half', tieBreak: 'random' };
/** Fewer early deaths turns them on a count earlier: without them its 7 reads as leaning towards the Village. */
const GROUP_RULES_FROM: Partial<Record<PresetId, number>> & { classic: number } = { classic: 8, fewerDeaths: 7 };

/** Every rule a suggestion sets, at its default: a player count that doesn't change one puts it back. */
const SUGGESTION_DEFAULTS: RuleChoices = {
  noKillNight1: false,
  loverDayDeath: false,
  skProtectable: true,
  votesNeeded: 'majority',
  tieBreak: 'bothDie',
  jesterEnds: true,
};

export const MIN_PLAYERS = 5;
/** The largest count with its own suggestion; above it, each player adds a Villager. */
export const MAX_PLAYERS = DEAL.length;

const clampPlayers = (players: number) => Math.max(MIN_PLAYERS, Math.min(MAX_PLAYERS, players));

/** The rules a preset sets that the per-count suggestions also touch, so a new player count doesn't undo them. */
function presetHolds(preset: PresetId): RuleChoices {
  const p = presetOf(preset);
  const all: RuleChoices = { ...p.rules, ...p.forced };
  return Object.fromEntries(Object.entries(all).filter(([id]) => id in SUGGESTION_DEFAULTS)) as RuleChoices;
}

/** Whether a preset reveals less than the full role on death. */
const hidesRoles = (preset: PresetId) => (presetOf(preset).forced?.deathReveal ?? presetOf(preset).rules.deathReveal ?? 'full') !== 'full';

/**
 * Rule settings that go with the suggested mix for this many players (applied together with it, whenever the player
 * count changes). It names every rule any count sets, so moving from one count to another leaves none behind.
 */
export function suggestedRules(players: number, preset?: PresetId): RuleChoices {
  const n = clampPlayers(players);
  const nk1From = (preset && NO_KILL_NIGHT_1_FROM[preset]) || NO_KILL_NIGHT_1_FROM.classic;
  const rules: RuleChoices = { ...SUGGESTION_DEFAULTS, noKillNight1: n >= nk1From };
  if (n >= ((preset && GROUP_RULES_FROM[preset]) || GROUP_RULES_FROM.classic)) Object.assign(rules, GROUP_RULES);
  // With roles hidden on death, the Lover's day death is locked off (it would give the Lover and partner away).
  if (preset && hidesRoles(preset)) rules.loverDayDeath = false;
  // A suggested Jester wins without ending the game: when it ends it, the Jester wins about a third of simulated games.
  if (suggestedRoles(n, preset).jester) rules.jesterEnds = false;
  if (preset) Object.assign(rules, presetHolds(preset));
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
  const deal = (preset && PRESET_DEAL[preset]) || DEAL;
  const mix: RoleCounts = {};
  for (const role of deal.slice(0, clampPlayers(players))) mix[role] = (mix[role] ?? 0) + 1;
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
