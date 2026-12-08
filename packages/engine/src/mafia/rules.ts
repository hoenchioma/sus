import { resolveRules, type ResolvedRules, type RuleDef, type RuleValue } from '../core/rules';
import type { RoleId } from './roles';

export type RoleCounts = Partial<Record<RoleId, number>>;

export interface RuleCtx {
  rules: Record<string, RuleValue>;
  roles: RoleCounts;
}

/**
 * A Mafia rule, with where it's set: `roles` are the roles whose power it changes (it's shown under the first of them
 * in play, in the Roles tab), and `online` rules only exist with everyone on their phones (hidden in one-phone mode).
 */
export interface MafiaRuleDef extends RuleDef<RuleCtx> {
  roles?: RoleId[];
  online?: boolean;
}

const has = (ctx: RuleCtx, ...roles: RoleId[]) => roles.some((r) => (ctx.roles[r] ?? 0) > 0);

export const RULE_DEFS: MafiaRuleDef[] = [
  {
    id: 'deathReveal',
    label: 'Role revealed on death',
    options: [
      { value: 'full', label: 'Full role' },
      { value: 'team', label: 'Team only' },
      { value: 'none', label: 'Nothing' },
    ],
    default: 'full',
  },
  {
    id: 'protectorsAlternate',
    label: 'Protectors must alternate',
    description: "Doctor, Bodyguard and Lover can't pick the same player two nights in a row (themselves included).",
    options: [
      { value: true, label: 'On' },
      { value: false, label: 'Off' },
    ],
    default: true,
    appliesIf: (c) => has(c, 'doctor', 'bodyguard', 'lover'),
    roles: ['doctor', 'bodyguard', 'lover'],
  },
  {
    id: 'doctorSelf',
    label: 'Doctor can protect themselves',
    options: [
      { value: 'always', label: 'Always' },
      { value: 'once', label: 'Once per game' },
      { value: 'never', label: 'Never' },
    ],
    default: 'always',
    appliesIf: (c) => has(c, 'doctor'),
    roles: ['doctor'],
  },
  {
    id: 'loverSelf',
    label: 'Lover can protect themselves',
    options: [
      { value: false, label: 'No' },
      { value: true, label: 'Yes' },
    ],
    default: false,
    appliesIf: (c) => has(c, 'lover'),
    roles: ['lover'],
  },
  {
    id: 'loverDayDeath',
    label: 'Partner dies when the Lover is voted out',
    description: "Off: only the Lover's night deaths take the partner with them.",
    options: [
      { value: false, label: 'No' },
      { value: true, label: 'Yes' },
    ],
    default: false,
    appliesIf: (c) => has(c, 'lover'),
    // Unless roles are fully revealed, the partner dying with a voted-out Lover would give both of them away.
    lockedUnless: (c) => (c.rules.deathReveal === 'full' ? null : 'Off unless roles are fully revealed on death'),
    lockedValue: false,
    roles: ['lover'],
  },
  {
    id: 'noKillNight1',
    label: 'No kills on night 1',
    options: [
      { value: false, label: 'Off' },
      { value: true, label: 'On' },
    ],
    default: false,
  },
  {
    id: 'skProtectable',
    label: 'Protection stops the Serial Killer',
    options: [
      { value: true, label: 'Yes' },
      { value: false, label: 'No' },
    ],
    default: true,
    appliesIf: (c) => has(c, 'serialKiller'),
    roles: ['serialKiller'],
  },
  {
    id: 'godfatherInnocent',
    label: 'Godfather looks innocent to the Detective',
    options: [
      { value: false, label: 'No' },
      { value: true, label: 'Yes' },
    ],
    default: false,
    appliesIf: (c) => has(c, 'godfather'),
    // A lone Godfather who looks innocent would leave the Detective nobody to find.
    lockedUnless: (c) =>
      !has(c, 'detective') ? 'Needs a Detective in play' : !has(c, 'mafia', 'roleblocker') ? 'Needs another Mafia member in play' : null,
    roles: ['godfather'],
  },
  {
    id: 'votesNeeded',
    label: 'Votes needed to eliminate',
    options: [
      { value: 'majority', label: 'Strict majority' },
      { value: 'half', label: 'At least half' },
      { value: 'plurality', label: 'Most votes' },
    ],
    default: 'majority',
  },
  {
    id: 'tieBreak',
    label: 'If the runoff is still tied',
    description: 'No majority or a tie leads to a runoff between the top two first.',
    options: [
      { value: 'bothDie', label: 'Both die' },
      { value: 'host', label: 'Host picks' },
      { value: 'random', label: 'Random' },
      { value: 'nobody', label: 'Nobody dies' },
    ],
    default: 'bothDie',
  },
  {
    id: 'jesterEnds',
    label: 'Voting out the Jester',
    options: [
      { value: true, label: 'Ends the game' },
      { value: false, label: 'Jester wins, game goes on' },
    ],
    default: true,
    appliesIf: (c) => has(c, 'jester'),
  },
  {
    id: 'deadRoleReminder',
    label: 'Still call dead roles at night',
    description: "Auto: off while roles are fully revealed on death. Always on when they aren't, so the calls don't tell who has died.",
    options: [
      { value: 'auto', label: 'Auto' },
      { value: 'on', label: 'On' },
      { value: 'off', label: 'Off' },
    ],
    default: 'auto',
    // With roles hidden on death, skipping a dead role's call would tell everyone who died; nothing may turn it off.
    lockedUnless: (c) => (c.rules.deathReveal === 'full' ? null : 'Always on unless roles are fully revealed on death'),
    lockedValue: 'on',
  },
  {
    id: 'deadCanTalk',
    label: 'Dead players can talk',
    options: [
      { value: false, label: 'No' },
      { value: true, label: 'Yes' },
    ],
    default: false,
    lockedUnless: (c) =>
      c.rules.deathReveal === 'none' ? null : 'Only when nothing is revealed on death',
  },
  {
    id: 'ghostChat',
    label: 'Ghost chat',
    description: "Dead players chat on their phones. Only the dead see it, and it never shows anyone's role.",
    options: [
      { value: false, label: 'Off' },
      { value: true, label: 'On' },
    ],
    default: false,
    online: true,
  },
  {
    id: 'ghostGuess',
    label: 'Ghost guesses',
    description: 'Each night, every dead player guesses who dies and who is in the Mafia. Scored at the end.',
    options: [
      { value: false, label: 'Off' },
      { value: true, label: 'On' },
    ],
    default: false,
    online: true,
  },
  {
    id: 'ghostVote',
    label: 'Ghost vote (one use each)',
    options: [
      { value: false, label: 'Off' },
      { value: true, label: 'On' },
    ],
    default: false,
    lockedUnless: (c) => (c.rules.deadCanTalk === true || c.rules.ghostChat === true ? null : 'Needs "Dead players can talk" or "Ghost chat"'),
  },
];

export interface Rules {
  deathReveal: 'full' | 'team' | 'none';
  protectorsAlternate: boolean;
  doctorSelf: 'always' | 'once' | 'never';
  loverSelf: boolean;
  loverDayDeath: boolean;
  noKillNight1: boolean;
  skProtectable: boolean;
  godfatherInnocent: boolean;
  votesNeeded: 'majority' | 'half' | 'plurality';
  tieBreak: 'bothDie' | 'host' | 'random' | 'nobody';
  jesterEnds: boolean;
  deadRoleReminder: 'auto' | 'on' | 'off';
  deadCanTalk: boolean;
  ghostChat: boolean;
  ghostGuess: boolean;
  ghostVote: boolean;
}

export type RuleChoices = Partial<Rules>;

/**
 * Resolves the chosen rules for the roles in play. A preset's `forced` rules win over the choices and show as locked
 * (e.g. the Ghosts preset never reveals roles on death).
 */
export function resolveMafiaRules(chosen: RuleChoices, roles: RoleCounts, preset?: PresetId): ResolvedRules {
  const forced = preset ? presetOf(preset).forced ?? {} : {};
  const resolved = resolveRules(RULE_DEFS, { ...chosen, ...forced } as Record<string, RuleValue>, (values) => ({ rules: values, roles }));
  for (const id of Object.keys(forced)) {
    if (resolved.status[id]?.kind === 'normal') resolved.status[id] = { kind: 'locked', reason: `Set by the ${presetOf(preset!).label} preset` };
  }
  return resolved;
}

export function effectiveRules(chosen: RuleChoices, roles: RoleCounts, preset?: PresetId): Rules {
  return resolveMafiaRules(chosen, roles, preset).values as unknown as Rules;
}

/** Whether a narrated night still calls roles whose holders are dead: always, unless roles are fully revealed on death. */
export const callDeadRoles = (rules: Rules) => rules.deathReveal !== 'full' || rules.deadRoleReminder === 'on';

export interface Preset {
  label: string;
  /** One line for the lobby. */
  description: string;
  /** Rules set when the preset is chosen (on top of the defaults); the host can change them after. */
  rules: RuleChoices;
  /** Rules held while the preset is on: shown locked, and applied whatever was chosen. */
  forced?: RuleChoices;
  hideComplexRoles: boolean;
  /** Only with everyone on their phones (not offered in one-phone mode). */
  online?: boolean;
}

export const PRESETS: Record<'classic' | 'beginner' | 'hidden' | 'ghosts' | 'fewerDeaths', Preset> = {
  classic: { label: 'Classic', description: 'The suggested mix and the standard rules.', rules: {}, hideComplexRoles: false },
  beginner: { label: 'Beginner', description: 'Classic rules with only the simpler roles; the trickier ones are tucked away.', rules: {}, hideComplexRoles: true },
  hidden: {
    label: 'Hidden roles',
    description: 'Nothing is revealed on death; the dead can talk and have one ghost vote.',
    rules: { deathReveal: 'none', deadCanTalk: true, ghostVote: true },
    hideComplexRoles: false,
  },
  ghosts: {
    label: 'Ghosts',
    description: 'Roles stay secret on death, and the dead keep playing: a ghost chat, nightly guesses and one ghost vote.',
    rules: { ghostChat: true, ghostGuess: true, ghostVote: true },
    // Calling dead roles at night too keeps the narration from telling who has died (and, with nothing revealed, a
    // voted-out Lover never takes their partner with them: see the loverDayDeath rule).
    forced: { deathReveal: 'none', deadRoleReminder: 'on' },
    hideComplexRoles: false,
    online: true,
  },
  fewerDeaths: {
    label: 'Fewer early deaths',
    description: "No kill on night 1 and the Bodyguard dealt early, in the Lover's place, so everyone plays longer; once the Godfather has a partner, he looks innocent to make up for it.",
    rules: { noKillNight1: true, godfatherInnocent: true },
    hideComplexRoles: false,
  },
};

export type PresetId = keyof typeof PRESETS;

/** A preset by id; an unknown id (a room saved by a newer version, say) is Classic. */
export const presetOf = (id: string | undefined): Preset => (isPreset(id) ? PRESETS[id] : PRESETS.classic);

/** A preset's own id (not one inherited from Object, like `constructor`). */
export const isPreset = (id: unknown): id is PresetId => typeof id === 'string' && Object.hasOwn(PRESETS, id);
