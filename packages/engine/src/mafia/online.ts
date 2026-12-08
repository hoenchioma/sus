import { balance, setupProblems } from './balance';
import { phaseOf, replay, rulesOf, voteInfo, winnerOf } from './game';
import { detectiveResult, holdersOf, nightPrompts, resolveNight, targetProblem } from './night';
import { ROLES, teamOf, type PromptKey, type RoleId, type Team } from './roles';
import { callDeadRoles, isPreset, presetOf, type PresetId, type RoleCounts, type RuleChoices } from './rules';
import { dealRoles, rulesForNewCount, suggestedRoles } from './setup';
import type { Adjustments, DayStep, NightActions, NightStep, PlayerId, Setup, State, Step, Winner } from './types';
import { banMember, isBanned, BANNED_MESSAGE, leaveGame, nextGameMembers, offlinePlayers, takeOut, unban, type Ban, type OutReason } from '../core/people';

export type { Setup, PlayerId };

export type NightStyle = 'quick' | 'narrated';

export interface RoomSettings {
  counts: RoleCounts;
  rules: RuleChoices;
  preset: PresetId;
  skin: string;
  nightStyle: NightStyle;
  sleepSeconds: number;
  discussionSeconds: number;
}

export interface Member {
  id: PlayerId;
  name: string;
  token: string;
  connected: boolean;
  lastSeen: number;
  /**
   * Not in the game being played: the host took them out, they left, or they arrived after it started (`out` says
   * which). They watch, and they're in the next game. A phone that is merely offline is never absent: the game waits
   * for it until the host takes them out.
   */
  absent: boolean;
  out?: OutReason;
  /** Random per-phone ID for stats, so the same phone can be recognised across games. */
  device?: string;
  /**
   * A random key the phone's browser keeps for this app (not for stats): a phone that comes back by name with the
   * same key is the same phone, and gets its seat back without asking the host.
   */
  phone?: string;
  /** Set by the simulated-game tests so their games can be left out of stats. */
  test?: boolean;
  /**
   * A dummy player in a test room (see core/bots.ts): it plays on its own, always counts as connected and here, and is
   * never the host.
   */
  bot?: boolean;
}

/** `predictMafia`: a ghost's guess at someone in the Mafia (any of its roles). */
export type CardKind = 'action' | 'predictDeath' | 'predictRole' | 'predictMafia';

export interface NightCard {
  kind: CardKind;
  key?: PromptKey;
  role?: RoleId;
  /** `undefined` = not answered yet, `null` = no action. */
  target?: PlayerId | null;
  /** A dead player's guess (the "Ghost guesses" rule): answered any time in the night, and the night never waits for it. */
  ghost?: boolean;
}

export interface NightProgress {
  number: number;
  cards: Record<PlayerId, NightCard[]>;
  mafiaVotes: Record<PlayerId, PlayerId | null>;
  chat: { from: PlayerId; text: string }[];
  /** Narrated only. */
  ready: PlayerId[];
  /** Narrated only: awake players who tapped Done for the current role. */
  done: PlayerId[];
  queue: { key: PromptKey; fake: boolean }[];
  current: number;
  /**
   * Narrated: `ready` (everyone taps I'm ready), then `dusk` (night falls: everyone is told to close their eyes, for
   * `DUSK_MS`), then each role in turn `awake` and back to `sleep`. Quick: `awake`, then a short `pause`.
   */
  stage: 'ready' | 'dusk' | 'awake' | 'sleep' | 'pause';
}

export interface DayProgress {
  number: number;
  stage: 'discussion' | 'vote' | 'runoff' | 'hostPick' | 'result';
  votes: Record<PlayerId, PlayerId | 'skip'>;
  ghostVotes: Record<PlayerId, PlayerId>;
  candidates: PlayerId[];
  /** Ghosts who have cast their one vote today (kept across the runoff). */
  ghostsUsed: PlayerId[];
  lastBallots: { voter: string; target: string | null; ghost?: boolean }[];
  mayorRevealed: boolean;
  tally: { player: PlayerId; votes: number }[];
  eliminated: PlayerId[];
}

export interface AnnouncementEntry {
  name: string;
  role?: RoleId;
  team?: Team;
  note?: 'heartbreak' | 'partner' | 'code';
  text?: string;
}

export interface Announcement {
  seq: number;
  kind: 'morning' | 'vote' | 'mayor' | 'host';
  title: string;
  entries: AnnouncementEntry[];
}

export interface Prediction {
  night: number;
  by: PlayerId;
  kind: 'predictDeath' | 'predictRole' | 'predictMafia';
  role?: RoleId;
  target: PlayerId;
  /** Made by a dead player (the "Ghost guesses" rule). */
  ghost?: boolean;
}

/** A message in the ghost chat: only the dead in this game see it. */
export interface GhostMessage {
  from: PlayerId;
  text: string;
}

/** One vote in a day's vote or runoff, kept for stats. */
export interface Ballot {
  day: number;
  runoff: boolean;
  voter: PlayerId;
  /** `null` = skipped. */
  target: PlayerId | null;
  ghost?: boolean;
}

export interface DetectiveCheck {
  night: number;
  target: PlayerId;
  result: 'mafia' | 'innocent' | 'blocked';
}

export interface Room {
  code: string;
  createdAt: number;
  members: Member[];
  hostId: PlayerId | null;
  hostLostAt: number | null;
  /** The host chosen on purpose, who gets the room back when they return (see `chooseHost`). */
  ownerId?: PlayerId | null;
  /** See `RoomPeople.rejoinByName`. */
  rejoinByName?: boolean;
  settings: RoomSettings;
  phase: 'lobby' | 'reveal' | 'night' | 'day' | 'over';
  setup: Setup | null;
  steps: Step[];
  revealed: PlayerId[];
  night: NightProgress | null;
  day: DayProgress | null;
  pendingAdjust: Adjustments;
  predictions: Prediction[];
  /** What each night's Detective check showed, after blocks. Only the Detective sees these. */
  checks?: DetectiveCheck[];
  /** The "Ghost chat" rule's messages, for this game. Only dead players in the game see them. */
  ghostChat?: GhostMessage[];
  /** Each player's last chat message (Mafia or ghost chat) and how many they've sent this phase, to limit the rate. */
  chatSent?: Record<PlayerId, { at: number; phase: number; n: number }>;
  winner: Winner | null;
  endedByHost: boolean;
  deadline: number | null;
  pausedRemaining: number | null;
  announcement: Announcement | null;
  cue: { seq: number; id: string } | null;
  /** A removal (kick or ban) that would end the game, waiting for the host to confirm it. */
  confirmRemove: { player: PlayerId; winner: Winner; ban?: boolean } | null;
  /** See `RoomPeople.banned`. */
  banned?: Ban[];
  tvConnected: boolean;
  /** Identifies one game in this room for stats; a new one each time roles are dealt. */
  gameId?: string;
  startedAt?: number;
  /** Every day's ballots, by player ID (the view's `lastBallots` only holds the latest round, by name). */
  ballots?: Ballot[];
  /** Each Mafia member's kill vote per night. */
  killVotes?: { night: number; by: PlayerId; target: PlayerId | null }[];
  /** The server's note that this game's result has been saved to stats. */
  recorded?: string;
  /** See `RoomPeople.test`. */
  test?: boolean;
}

export type Command =
  | { type: 'join'; name: string }
  | { type: 'leave'; successor?: PlayerId }
  | { type: 'configure'; settings: Partial<RoomSettings> }
  | { type: 'start' }
  | { type: 'seenRole' }
  | { type: 'ready' }
  | { type: 'pick'; card: number; target: PlayerId | null }
  | { type: 'done' }
  | { type: 'chat'; text: string }
  | { type: 'ghostChat'; text: string }
  | { type: 'vote'; target: PlayerId | 'skip' }
  | { type: 'revealMayor' }
  | { type: 'admin'; action: AdminAction };

export type AdminAction =
  /** In the lobby: out of the lobby. In a game: out of this game (their character dies), back for the next one. */
  | { kind: 'kick'; player: PlayerId; confirm?: boolean }
  /** The same as a kick in a game; kept for phones on an older version. */
  | { kind: 'remove'; player: PlayerId; confirm?: boolean }
  /** Out like a kick, and can't come back to the room until unbanned. */
  | { kind: 'ban'; player: PlayerId; confirm?: boolean }
  | { kind: 'unban'; player: PlayerId }
  | { kind: 'cancelRemove' }
  | { kind: 'transferHost'; player: PlayerId }
  | { kind: 'pause' }
  | { kind: 'resume' }
  | { kind: 'extend' }
  | { kind: 'skip' }
  | { kind: 'hostPick'; player: PlayerId | null }
  | { kind: 'continue' }
  | { kind: 'end' }
  | { kind: 'rematch' };

export interface Env {
  now: number;
  random: () => number;
  id: () => string;
}

export const HOST_GRACE_MS = 60_000;

/*
 * The host is whoever was chosen: the first to join, or whoever the host handed over to (`ownerId`). If the host's
 * phone drops for longer than the grace period, the next person who's really here stands in, and the chosen host
 * takes the room back as soon as they return. The chosen host leaving or handing over passes it on for good; someone
 * standing in who hands over passes on only the standing in.
 */

/** Makes the first person in a room its chosen host. */
export function chooseHost(room: RoomPeople, first: Member, now: number) {
  room.hostId = first.id;
  room.ownerId = first.id;
  room.hostLostAt = first.connected ? null : now;
}

/** The host hands over (or leaves, naming who takes over); if the new host's phone is off, the grace timer starts. */
export function handOverHost(room: RoomPeople, next: Member | undefined, now: number): Member | undefined {
  // A dummy (test rooms) is never the host: the next person who is really here takes it instead.
  if (next?.bot) next = room.members.find((m) => !m.bot && !m.absent && m.connected && m.id !== room.hostId);
  const chosen = room.ownerId == null || room.ownerId === room.hostId;
  room.hostId = next?.id ?? null;
  if (chosen) room.ownerId = room.hostId;
  room.hostLostAt = next && !next.connected ? now : null;
  return next;
}

/** A player who leaves or is taken out stops being the host the room goes back to. */
export function forgetOwner(room: RoomPeople, playerId: PlayerId) {
  if (room.ownerId === playerId) room.ownerId = room.hostId === playerId ? null : room.hostId;
}

/**
 * A player's phone is back (reconnected, or back in by name). The chosen host takes the room back
 * from whoever stood in, and with nobody hosting, whoever is back first takes it. True when they became host.
 */
export function hostIsBack(room: RoomPeople, member: Member): boolean {
  // Someone opening a dummy's phone (test rooms) doesn't make the dummy the host.
  if (member.bot) return false;
  if (member.id === room.hostId) {
    room.hostLostAt = null;
    return false;
  }
  // Someone out of the game (kicked, left, watching) only takes the room when nobody in the game is here to.
  if (member.absent && room.members.some((m) => m.id !== member.id && m.connected && !m.absent)) return false;
  if (room.hostId !== null && room.ownerId !== member.id) return false;
  room.hostId = member.id;
  room.ownerId ??= member.id;
  room.hostLostAt = null;
  return true;
}

/**
 * Moves the host on when it's needed: nobody holds it (the first person here takes it), the host's phone has been
 * gone past the grace period (the next person here in seating order stands in until the chosen host returns), or the
 * host is out of the game (they only held it while nobody in the game was here) and someone in the game is back.
 * Returns the new host, if it changed.
 */
export function tickHost(room: RoomPeople, now: number): Member | null {
  const here = (m: Member) => m.connected && !m.absent && !m.bot;
  const host = room.members.find((m) => m.id === room.hostId);
  const after = () => {
    const start = room.members.findIndex((m) => m.id === room.hostId);
    return [...room.members.slice(start + 1), ...room.members.slice(0, start)].find(here);
  };
  let next: Member | undefined;
  if (room.hostId === null) next = room.members.find(here);
  else if (host?.absent) next = after();
  else if (room.hostLostAt !== null && now >= room.hostLostAt + HOST_GRACE_MS) next = after();
  if (!next) return null;
  // A host out of the game isn't the one the room goes back to.
  if (host?.absent && room.ownerId === host.id) room.ownerId = next.id;
  room.ownerId ??= room.hostId ?? next.id;
  room.hostId = next.id;
  room.hostLostAt = null;
  return next;
}

const RESULT_MS = 10_000;
/** How many ghost chat messages a game keeps (the oldest go first). */
const GHOST_CHAT_KEEP = 100;
/** A player's chat messages (Mafia or ghost chat): at most one a second, and so many each night or day. */
const CHAT_GAP_MS = 1_000;
const CHAT_PER_PHASE = 40;

/** Why this chat message is refused (too soon after the last, or too many this phase); counts it when it isn't. */
function chatLimit(room: Room, playerId: PlayerId, now: number): string | null {
  const phase = room.steps.length;
  const last = room.chatSent?.[playerId];
  const sent = last?.phase === phase ? last.n : 0;
  if (last && now >= last.at && now - last.at < CHAT_GAP_MS) return 'Slow down a little';
  if (sent >= CHAT_PER_PHASE) return "That's enough messages for now";
  (room.chatSent ??= {})[playerId] = { at: now, phase, n: sent + 1 };
  return null;
}

/** How long a narrated night's "close your eyes" lasts before the first role is called. */
export const DUSK_MS = 6_000;

export function createRoom(code: string, now: number): Room {
  return {
    code,
    createdAt: now,
    members: [],
    hostId: null,
    hostLostAt: null,
    settings: {
      counts: {},
      rules: {},
      preset: 'classic',
      skin: 'mafia',
      nightStyle: 'quick',
      sleepSeconds: 3,
      discussionSeconds: 180,
    },
    phase: 'lobby',
    setup: null,
    steps: [],
    revealed: [],
    night: null,
    day: null,
    pendingAdjust: {},
    predictions: [],
    winner: null,
    endedByHost: false,
    deadline: null,
    pausedRemaining: null,
    announcement: null,
    cue: null,
    confirmRemove: null,
    tvConnected: false,
  };
}

export const gameState = (room: Room): State | null =>
  room.setup ? replay(room.setup, room.steps).states.at(-1)! : null;

/**
 * The game as it stands right now: players taken out during this phase count as dead straight away (the step that
 * records it is only written when the phase ends), so nobody can vote for them, pick them, or wait for them.
 */
function liveState(room: Room): State | null {
  const state = gameState(room);
  if (!state || !Object.keys(room.pendingAdjust).length) return state;
  const live = structuredClone(state);
  for (const [id, alive] of Object.entries(room.pendingAdjust)) live.alive[id] = alive;
  return live;
}

/** In the game being played: dealt a role in it, and not taken out. */
const inGame = (room: Room, m: Member) => !m.absent && !!room.setup && room.setup.roles[m.id] !== undefined;

const isActive = (m: Member) => !m.absent;
const memberName = (room: Room, id: PlayerId) => room.members.find((m) => m.id === id)?.name ?? '?';

function announce(room: Room, kind: Announcement['kind'], title: string, entries: AnnouncementEntry[] = []) {
  room.announcement = { seq: (room.announcement?.seq ?? 0) + 1, kind, title, entries };
}

function cue(room: Room, id: string) {
  room.cue = { seq: (room.cue?.seq ?? 0) + 1, id };
}

function livingActive(room: Room, state: State) {
  return room.members.filter((m) => state.alive[m.id] && isActive(m)).map((m) => m.id);
}

/* ---------- joining & connection ---------- */

/** Joins the lobby; after the game has started, a newcomer watches it and is in the next one. */
export function join(room: Room, name: string, env: Env): Member | string {
  const clean = name.trim().slice(0, 20);
  if (!clean) return 'Enter a name';
  if (isBanned(room, { name: clean })) return BANNED_MESSAGE;
  if (room.members.some((m) => m.name.toLowerCase() === clean.toLowerCase())) return 'That name is taken';
  if (room.members.length >= 20) return 'The room is full';
  const member: Member = { id: env.id(), name: clean, token: env.id(), connected: true, lastSeen: env.now, absent: false };
  if (room.phase !== 'lobby') takeOut(member, 'watching');
  room.members.push(member);
  if (room.hostId === null) chooseHost(room, member, env.now);
  syncCounts(room);
  return member;
}

/** A phone opened or closed. Being offline doesn't take anyone out of the game: it waits for them. */
export function setConnected(room: Room, playerId: PlayerId, connected: boolean, now: number) {
  const member = room.members.find((m) => m.id === playerId);
  if (!member) return;
  member.connected = connected;
  member.lastSeen = now;
  if (!connected) {
    if (playerId === room.hostId) room.hostLostAt = now;
    return;
  }
  // A player marked away by the old absence timer (before players were only ever taken out on purpose) is simply back.
  if (member.absent && member.out === undefined) member.absent = false;
  if (hostIsBack(room, member)) announce(room, 'host', `${member.name} is now the host`);
}

/** Players the game is waiting on whose phones are offline, for the host's notification. */
export function mafiaOffline(room: Room) {
  if (room.phase === 'lobby' || room.phase === 'over') return [];
  const state = liveState(room);
  return offlinePlayers(room, (m) => inGame(room, m) && (room.phase === 'reveal' || !!state?.alive[m.id]));
}

/** Who is in a room, independent of the game being played there. */
export interface RoomPeople {
  code: string;
  createdAt: number;
  members: Member[];
  hostId: PlayerId | null;
  hostLostAt: number | null;
  /** The host chosen on purpose, who gets the room back when they return; absent in rooms saved before it existed. */
  ownerId?: PlayerId | null;
  tvConnected: boolean;
  /**
   * The host's option, on unless they turn it off: a name identifies a player, so joining with the name of someone
   * in the room gives their seat back (from another phone, once the host allows it).
   */
  rejoinByName?: boolean;
  /** Players the host banned: none of them can join the room again until unbanned. */
  banned?: Ban[];
  /**
   * A test room: made at /test, never recorded in the stats, and the only kind of room that takes dummy players and the
   * host's test controls. Only set when the room is created; it stays through game switches.
   */
  test?: boolean;
}

/**
 * Whether someone other than the host is here to stand in for a host whose phone dropped (dummies never do), so the
 * grace timer is worth an alarm.
 */
export const canStandIn = (room: RoomPeople) => room.members.some((m) => m.connected && !m.absent && !m.bot && m.id !== room.hostId);

/** The people to carry into the next game (see `nextGameMembers`), with the host kept if they are. */
export function peopleOf(room: RoomPeople): RoomPeople {
  const members = nextGameMembers(room);
  const hostStays = members.some((m) => m.id === room.hostId);
  return {
    code: room.code,
    createdAt: room.createdAt,
    members,
    hostId: hostStays ? room.hostId : members.find((m) => m.connected && !m.bot)?.id ?? members.find((m) => !m.bot)?.id ?? null,
    hostLostAt: hostStays ? room.hostLostAt : null,
    ownerId: members.some((m) => m.id === room.ownerId) ? room.ownerId : hostStays ? room.hostId : null,
    tvConnected: room.tvConnected,
    rejoinByName: room.rejoinByName,
    banned: room.banned ? [...room.banned] : undefined,
    ...(room.test ? { test: true } : {}),
  };
}

/** A fresh Mafia lobby holding the same people, so switching games doesn't make anyone rejoin. */
export function roomWithPeople(people: RoomPeople): Room {
  const room = createRoom(people.code, people.createdAt);
  Object.assign(room, peopleOf(people));
  syncCounts(room);
  return room;
}

function syncCounts(room: Room) {
  if (room.phase !== 'lobby') return;
  const total = Object.values(room.settings.counts).reduce((a, b) => a + (b ?? 0), 0);
  if (total !== room.members.length && room.members.length >= 5) {
    // The rules the host changed from the old count's suggestion stay as they are.
    room.settings.rules = rulesForNewCount(room.settings.rules, total, room.members.length, room.settings.preset);
    room.settings.counts = suggestedRoles(room.members.length, room.settings.preset);
  }
}

/* ---------- night ---------- */

function startNight(room: Room, env: Env) {
  const setup = room.setup!;
  const state = liveState(room)!;
  const number = phaseOf(room.steps.length).number;
  room.phase = 'night';
  room.day = null;
  room.night = {
    number,
    cards: {},
    mafiaVotes: {},
    chat: [],
    ready: [],
    done: [],
    queue: [],
    current: 0,
    stage: room.settings.nightStyle === 'narrated' ? 'ready' : 'awake',
  };
  room.deadline = null;

  if (room.settings.nightStyle === 'quick') {
    const rules = rulesOf(setup);
    const active = new Map(nightPrompts(setup, state, number, rules).filter((p) => !p.disabled).map((p) => [p.key, p]));
    const inPlay = [...new Set(Object.values(setup.roles))].filter((r) => r !== 'villager');
    const living = livingActive(room, state);
    const killers = living.filter((id) => teamOf(setup.roles[id]!) === 'mafia' && setup.roles[id] !== 'roleblocker');
    for (const id of living) {
      const role = setup.roles[id]!;
      const key: PromptKey | undefined = teamOf(role) === 'mafia' && role !== 'roleblocker' ? 'mafia' : ROLES[role].prompt;
      const first: NightCard = key && active.has(key) ? { kind: 'action', key } : { kind: 'predictDeath' };
      // With no other Mafia left, the Roleblocker makes the kill as their second card (still two cards).
      if (role === 'roleblocker' && killers.length === 0 && active.has('mafia')) {
        room.night.cards[id] = [first, { kind: 'action', key: 'mafia' }];
        continue;
      }
      const known = (r: RoleId) => r === role || (teamOf(role) === 'mafia' && teamOf(r) === 'mafia');
      const pool = inPlay.filter((r) => !known(r));
      const guess = pool[Math.floor(env.random() * pool.length)] ?? 'villager';
      room.night.cards[id] = [first, { kind: 'predictRole', role: guess }];
    }
  } else {
    const rules = rulesOf(setup);
    const call = callDeadRoles(rules);
    room.night.queue = nightPrompts(setup, state, number, rules)
      .filter((p) => p.alive || call)
      .map((p) => ({ key: p.key, fake: !p.alive || !!p.disabled }));
  }
  // Each dead player gets the same two guesses (who dies tonight, and someone in the Mafia), answered whenever they
  // like: a dead Mafia member's phone looks like anyone else's (their Mafia guesses just aren't scored; see `stats`).
  if (rulesOf(setup).ghostGuess) {
    for (const m of room.members) {
      if (inGame(room, m) && !state.alive[m.id]) room.night.cards[m.id] = [{ kind: 'predictDeath', ghost: true }, { kind: 'predictMafia', ghost: true }];
    }
  }
  // A quick night starts at once. A narrated one first waits for everyone to say they're ready; night falls after.
  cue(room, room.settings.nightStyle === 'narrated' ? 'nightReady' : 'night');
}

/**
 * Everyone is ready (or the host stopped waiting): night falls. Every phone says to close your eyes, with the night
 * sound and voice, and nobody is called until that has had time to happen.
 */
function startDusk(room: Room, env: Env) {
  room.night!.stage = 'dusk';
  room.deadline = env.now + DUSK_MS;
  cue(room, 'night');
}

function holdersAwake(room: Room, key: PromptKey, state: State) {
  return holdersOf(room.setup!, key).filter((id) => state.alive[id] && !room.members.find((m) => m.id === id)?.absent);
}

function wakeCurrent(room: Room, env: Env) {
  const night = room.night!;
  const entry = night.queue[night.current];
  if (!entry) return finishNight(room, env);
  const state = liveState(room)!;
  night.stage = 'awake';
  cue(room, `wake:${entry.key}`);
  // A role whose holder has been taken out since nightfall is called like a dead one, so the timing gives nothing away.
  if (entry.fake || !holdersAwake(room, entry.key, state).length) {
    room.deadline = env.now + 5000 + Math.floor(env.random() * 5000);
    return;
  }
  room.deadline = null;
  night.done = [];
  for (const id of holdersAwake(room, entry.key, state)) {
    const key = entry.key === 'mafia' ? 'mafia' : entry.key;
    night.cards[id] = [...(night.cards[id] ?? []), { kind: 'action', key }];
  }
}

function sleepCurrent(room: Room, env: Env) {
  const night = room.night!;
  const entry = night.queue[night.current];
  night.stage = 'sleep';
  if (entry) cue(room, `sleep:${entry.key}`);
  room.deadline = env.now + room.settings.sleepSeconds * 1000;
}

function mafiaKill(room: Room, state: State, random: () => number): PlayerId | null {
  const setup = room.setup!;
  const night = room.night!;
  const godfather = room.members.find((m) => setup.roles[m.id] === 'godfather' && state.alive[m.id]);
  if (godfather && night.mafiaVotes[godfather.id] !== undefined) return night.mafiaVotes[godfather.id] ?? null;
  const counts = new Map<PlayerId, number>();
  for (const target of Object.values(night.mafiaVotes)) if (target) counts.set(target, (counts.get(target) ?? 0) + 1);
  if (!counts.size) return null;
  const top = Math.max(...counts.values());
  const tied = [...counts].filter(([, n]) => n === top).map(([id]) => id);
  return tied[Math.floor(random() * tied.length)]!;
}

function nightActions(room: Room, state: State, random: () => number): NightActions {
  const actions: NightActions = {};
  for (const cards of Object.values(room.night!.cards)) {
    for (const card of cards) {
      if (card.kind === 'action' && card.key && card.key !== 'mafia' && card.target !== undefined) actions[card.key] = card.target;
    }
  }
  actions.mafia = mafiaKill(room, state, random);
  return actions;
}

/** True when every awake player who has something to answer has answered it. */
function nightAnswered(room: Room, state: State): boolean {
  const night = room.night!;
  const waiting = (id: PlayerId) => night.cards[id]?.some((c) => c.target === undefined) ?? false;
  if (room.settings.nightStyle === 'quick') return livingActive(room, state).every((id) => !waiting(id));
  const entry = night.queue[night.current];
  if (!entry || entry.fake) return false;
  return holdersAwake(room, entry.key, state).every((id) => !waiting(id) && night.done.includes(id));
}

function afterAnswer(room: Room, env: Env) {
  const state = gameState(room)!;
  if (!nightAnswered(room, state)) return;
  if (room.settings.nightStyle === 'quick') {
    room.night!.stage = 'pause';
    room.deadline = env.now + 1500 + Math.floor(env.random() * 2500);
  } else {
    sleepCurrent(room, env);
  }
}

function finishNight(room: Room, env: Env) {
  const setup = room.setup!;
  const before = gameState(room)!;
  const night = room.night!;
  const step: NightStep = { kind: 'night', actions: nightActions(room, before, env.random) };
  if (Object.keys(room.pendingAdjust).length) step.adjust = room.pendingAdjust;
  room.pendingAdjust = {};
  for (const [by, cards] of Object.entries(night.cards)) {
    for (const card of cards) {
      if (card.kind !== 'action' && card.target) {
        room.predictions.push({ night: night.number, by, kind: card.kind, role: card.role, target: card.target, ...(card.ghost ? { ghost: true } : {}) });
      }
    }
  }
  for (const [by, target] of Object.entries(night.mafiaVotes)) (room.killVotes ??= []).push({ night: night.number, by, target });
  // The Detective's answer goes through the same resolution as every other power, so a block stops it.
  const resolved = resolveNight(setup, before, night.number, step.actions, rulesOf(setup));
  const check = resolved.events.find((e) => e.type === 'check');
  if (check?.type === 'check') (room.checks ??= []).push({ night: night.number, target: check.target, result: check.result });
  else if (step.actions.detective && resolved.events.some((e) => e.type === 'blocked' && e.key === 'detective')) {
    (room.checks ??= []).push({ night: night.number, target: step.actions.detective, result: 'blocked' });
  }
  room.steps.push(step);
  const after = gameState(room)!;
  const rules = rulesOf(setup);
  const died = after.deaths.filter((d) => d.step === room.steps.length - 1);
  const entries = died.map((d) => revealed(room, d.player, d.cause === 'heartbreak' ? 'heartbreak' : undefined));
  // Unless roles are fully revealed, the order of the night's deaths mustn't hint at who was the Lover either.
  if (rules.deathReveal !== 'full') entries.sort((a, b) => memberOrder(room, a.name) - memberOrder(room, b.name));
  if (after.loverPartner && after.alive[after.loverPartner]) {
    entries.push({ name: memberName(room, after.loverPartner), note: 'partner' });
  }
  announce(room, 'morning', died.length ? 'Not everyone woke up' : 'Everyone woke up', entries);
  cue(room, died.length ? 'dawn:death' : 'dawn');
  room.night = null;
  if (!checkWinner(room, after, rules)) startDay(room, env);
}

function revealed(room: Room, player: PlayerId, note?: AnnouncementEntry['note']): AnnouncementEntry {
  const setup = room.setup!;
  const rules = rulesOf(setup);
  const role = setup.roles[player]!;
  const name = memberName(room, player);
  if (rules.deathReveal === 'full') return { name, role, note };
  // "Died of heartbreak" would tell everyone the other death was the Lover: with roles hidden, a death is just a death.
  const shown = note === 'heartbreak' ? undefined : note;
  if (rules.deathReveal === 'team') return { name, team: teamOf(role), note: shown };
  return { name, note: shown };
}

const memberOrder = (room: Room, name: string) => room.members.findIndex((m) => m.name === name);

/* ---------- day ---------- */

function startDay(room: Room, env: Env) {
  room.phase = 'day';
  room.day = {
    number: phaseOf(room.steps.length).number,
    stage: 'discussion',
    votes: {},
    ghostVotes: {},
    candidates: [],
    ghostsUsed: [],
    lastBallots: [],
    mayorRevealed: false,
    tally: [],
    eliminated: [],
  };
  room.deadline = env.now + room.settings.discussionSeconds * 1000;
}

function eligibleVoters(room: Room, state: State) {
  const info = voteInfo(room.setup!, state, rulesOf(room.setup!));
  return info.voters.filter((id) => !room.members.find((m) => m.id === id)?.absent);
}

function dayState(room: Room): State {
  const state = structuredClone(liveState(room)!);
  if (room.day?.mayorRevealed) state.mayorRevealed = true;
  return state;
}

function openVote(room: Room) {
  room.day!.stage = 'vote';
  room.deadline = null;
  cue(room, 'vote');
}

function weightOf(room: Room, state: State, voter: PlayerId) {
  return state.mayorRevealed && room.setup!.roles[voter] === 'mayor' ? 2 : 1;
}

function tallyVotes(room: Room, state: State) {
  const day = room.day!;
  const totals = new Map<PlayerId, number>();
  for (const [voter, target] of Object.entries(day.votes)) {
    if (target === 'skip') continue;
    if (day.stage === 'runoff' && !day.candidates.includes(target)) continue;
    totals.set(target, (totals.get(target) ?? 0) + weightOf(room, state, voter));
  }
  for (const target of Object.values(day.ghostVotes)) {
    if (day.stage === 'runoff' && !day.candidates.includes(target)) continue;
    totals.set(target, (totals.get(target) ?? 0) + 1);
  }
  return [...totals].map(([player, votes]) => ({ player, votes })).sort((a, b) => b.votes - a.votes);
}

function shuffle<T>(items: T[], random: () => number) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

function closeVote(room: Room, env: Env) {
  const day = room.day!;
  const state = dayState(room);
  const rules = rulesOf(room.setup!);
  const tally = tallyVotes(room, state);
  day.tally = tally;
  day.lastBallots = [
    ...Object.entries(day.votes).map(([voter, target]) => ({ voter: memberName(room, voter), target: target === 'skip' ? null : memberName(room, target) })),
    ...Object.entries(day.ghostVotes).map(([voter, target]) => ({ voter: memberName(room, voter), target: memberName(room, target), ghost: true })),
  ];
  const runoff = day.stage === 'runoff';
  for (const [voter, target] of Object.entries(day.votes)) (room.ballots ??= []).push({ day: day.number, runoff, voter, target: target === 'skip' ? null : target });
  for (const [voter, target] of Object.entries(day.ghostVotes)) (room.ballots ??= []).push({ day: day.number, runoff, voter, target, ghost: true });
  const top = tally[0];
  if (!top) return finishDay(room, [], env);
  const tiedTop = tally.filter((t) => t.votes === top.votes);

  if (day.stage === 'vote') {
    const needed = voteInfo(room.setup!, state, rules).needed;
    if (tiedTop.length === 1 && (needed === null || top.votes >= needed)) return finishDay(room, [top.player], env);
    // Runoff between the top two. Shuffling before the (stable) sort breaks ties for a seat at random.
    day.candidates = shuffle(tally, env.random)
      .sort((a, b) => b.votes - a.votes)
      .slice(0, 2)
      .map((t) => t.player);
    if (day.candidates.length < 2) return finishDay(room, [], env);
    day.stage = 'runoff';
    day.ghostsUsed = [...new Set([...day.ghostsUsed, ...Object.keys(day.ghostVotes)])];
    day.votes = {};
    day.ghostVotes = {};
    cue(room, 'vote');
    return;
  }

  if (tiedTop.length === 1) return finishDay(room, [top.player], env);
  switch (rules.tieBreak) {
    case 'bothDie':
      return finishDay(room, day.candidates, env);
    case 'random':
      return finishDay(room, [day.candidates[Math.floor(env.random() * day.candidates.length)]!], env);
    case 'nobody':
      return finishDay(room, [], env);
    case 'host':
      day.stage = 'hostPick';
  }
}

function finishDay(room: Room, eliminated: PlayerId[], env: Env) {
  const day = room.day!;
  const step: DayStep = {
    kind: 'day',
    eliminated,
    mayorRevealed: day.mayorRevealed || undefined,
    ghostVotes: [...new Set([...day.ghostsUsed, ...Object.keys(day.ghostVotes)])],
  };
  if (Object.keys(room.pendingAdjust).length) step.adjust = room.pendingAdjust;
  room.pendingAdjust = {};
  room.steps.push(step);
  day.stage = 'result';
  day.eliminated = eliminated;
  const after = gameState(room)!;
  const extra = after.deaths.filter((d) => d.step === room.steps.length - 1 && !eliminated.includes(d.player));
  announce(
    room,
    'vote',
    eliminated.length ? `${eliminated.map((id) => memberName(room, id)).join(' & ')} ${eliminated.length > 1 ? 'are' : 'is'} out` : 'Nobody was voted out',
    [...eliminated.map((id) => revealed(room, id)), ...extra.map((d) => revealed(room, d.player, 'heartbreak'))],
  );
  cue(room, eliminated.length ? 'result:death' : 'result');
  if (!checkWinner(room, after, rulesOf(room.setup!))) room.deadline = env.now + RESULT_MS;
}

function afterVote(room: Room, env: Env) {
  const state = dayState(room);
  const voters = eligibleVoters(room, state);
  if (voters.every((id) => room.day!.votes[id] !== undefined)) closeVote(room, env);
}

/* ---------- end ---------- */

function checkWinner(room: Room, state: State, rules: ReturnType<typeof rulesOf>): boolean {
  const winner = winnerOf(room.setup!, state, rules);
  if (!winner) return false;
  endGame(room, winner);
  return true;
}

function endGame(room: Room, winner: Winner) {
  room.phase = 'over';
  room.winner = winner;
  room.deadline = null;
  room.night = null;
  cue(room, 'win');
}

/* ---------- commands ---------- */

export function apply(room: Room, playerId: PlayerId, cmd: Command, env: Env): string | null {
  const member = room.members.find((m) => m.id === playerId);
  if (!member) return 'Unknown player';
  member.lastSeen = env.now;
  const isHost = room.hostId === playerId;
  const state = liveState(room);
  // Someone out of this game (taken out, left, or watching) can't play in it, from any phone; they can still leave,
  // and a host can still run the room.
  if (member.absent && cmd.type !== 'leave' && !(cmd.type === 'admin' && isHost)) return "You're not in this game";

  switch (cmd.type) {
    case 'join':
      return 'Already joined';

    case 'leave': {
      forgetOwner(room, playerId);
      if (room.phase === 'lobby') {
        room.members = room.members.filter((m) => m.id !== playerId);
      } else {
        // Out of this game the same way as a removal (their character dies), without asking the host.
        removeFromGame(room, member, 'left', env, true);
      }
      if (isHost) {
        const next = room.members.find((m) => m.id === cmd.successor && !m.absent) ?? room.members.find((m) => m.connected && !m.absent && m.id !== playerId);
        const host = handOverHost(room, next, env.now);
        if (host) announce(room, 'host', `${host.name} is now the host`);
      }
      syncCounts(room);
      afterPresenceChange(room, env);
      return null;
    }

    case 'configure': {
      if (!isHost) return 'Only the host can change settings';
      if (room.phase !== 'lobby') return 'The game has started';
      room.settings = { ...room.settings, ...cmd.settings };
      if (!isPreset(room.settings.preset)) room.settings.preset = 'classic';
      // A preset's forced rules (the Ghosts preset never reveals roles) hold whatever else is sent.
      room.settings.rules = { ...room.settings.rules, ...presetOf(room.settings.preset).forced };
      room.settings.sleepSeconds = Math.max(3, Math.min(10, room.settings.sleepSeconds));
      room.settings.discussionSeconds = Math.max(30, Math.min(900, room.settings.discussionSeconds));
      return null;
    }

    case 'start': {
      if (!isHost) return 'Only the host can start';
      if (room.phase !== 'lobby') return 'Already started';
      const total = Object.values(room.settings.counts).reduce((a, b) => a + (b ?? 0), 0);
      if (total !== room.members.length) return 'Role count must match the number of players';
      const problems = setupProblems(room.settings.counts);
      if (problems.length) return problems[0]!;
      const players = room.members.map((m) => ({ id: m.id, name: m.name }));
      const rules = { ...room.settings.rules, ...presetOf(room.settings.preset).forced };
      room.setup = { players, roles: dealRoles(players, room.settings.counts, env.random), rules };
      room.steps = [];
      room.revealed = [];
      room.predictions = [];
      room.checks = [];
      room.ghostChat = [];
      room.chatSent = {};
      room.ballots = [];
      room.killVotes = [];
      room.gameId = env.id();
      room.startedAt = env.now;
      room.winner = null;
      room.endedByHost = false;
      room.phase = 'reveal';
      room.announcement = null;
      return null;
    }

    case 'seenRole': {
      if (room.phase !== 'reveal') return null;
      if (!room.revealed.includes(playerId)) room.revealed.push(playerId);
      afterPresenceChange(room, env);
      return null;
    }

    case 'ready': {
      const night = room.night;
      if (room.phase !== 'night' || !night || night.stage !== 'ready') return null;
      if (!night.ready.includes(playerId)) night.ready.push(playerId);
      if (livingActive(room, state!).every((id) => night.ready.includes(id))) startDusk(room, env);
      return null;
    }

    case 'pick': {
      const night = room.night;
      const card = night?.cards[playerId]?.[cmd.card];
      if (card?.ghost && room.phase === 'night' && night) {
        // A ghost's guess: any time in the night, at a living player, once. The night doesn't wait for it, so it
        // moves nothing on either.
        if (state!.alive[playerId]) return 'Not now';
        if (!cmd.target || !state!.alive[cmd.target]) return 'Pick a living player';
        if (card.target !== undefined) return 'Already chosen';
        card.target = cmd.target;
        return null;
      }
      if (room.phase !== 'night' || !night || !card || night.stage === 'pause' || night.stage === 'sleep' || night.stage === 'dusk') return 'Not now';
      if (!state!.alive[playerId]) return "You're out";
      if (cmd.target && !state!.alive[cmd.target]) return 'Pick a living player';
      if (card.kind === 'action' && card.key && cmd.target) {
        const problem = actionProblem(room, state!, card.key, cmd.target);
        if (problem) return problem;
      }
      if (card.target !== undefined && card.key !== 'mafia') return 'Already chosen';
      card.target = cmd.target;
      if (card.kind === 'action' && card.key === 'mafia') night.mafiaVotes[playerId] = cmd.target;
      afterAnswer(room, env);
      return null;
    }

    case 'done': {
      const night = room.night;
      if (!night || room.settings.nightStyle !== 'narrated' || night.stage !== 'awake') return null;
      if (night.cards[playerId]?.some((c) => c.target === undefined)) return 'Make your choice first';
      if (!night.done.includes(playerId)) night.done.push(playerId);
      afterAnswer(room, env);
      return null;
    }

    case 'chat': {
      const night = room.night;
      const role = room.setup?.roles[playerId];
      if (!night || room.settings.nightStyle !== 'narrated' || !role || teamOf(role) !== 'mafia') return 'Chat is only for the Mafia in a narrated night';
      const entry = night.queue[night.current];
      if (night.stage !== 'awake' || entry?.key !== 'mafia') return 'Not now';
      // Only the living Mafia are awake: a dead member has no say (and sees nothing of it).
      if (!inGame(room, member) || !state!.alive[playerId]) return "You're out";
      const text = String(cmd.text ?? '').trim().slice(0, 140);
      if (!text) return null;
      const problem = chatLimit(room, playerId, env.now);
      if (problem) return problem;
      night.chat.push({ from: playerId, text });
      return null;
    }

    case 'ghostChat': {
      const setup = room.setup;
      if (!setup || (room.phase !== 'night' && room.phase !== 'day') || !rulesOf(setup).ghostChat) return 'The ghost chat is closed';
      if (!inGame(room, member) || state!.alive[playerId]) return 'Only the dead can use the ghost chat';
      const text = String(cmd.text ?? '').trim().slice(0, 140);
      if (!text) return null;
      const problem = chatLimit(room, playerId, env.now);
      if (problem) return problem;
      room.ghostChat = [...(room.ghostChat ?? []), { from: playerId, text }].slice(-GHOST_CHAT_KEEP);
      return null;
    }

    case 'vote': {
      const day = room.day;
      if (room.phase !== 'day' || !day || (day.stage !== 'vote' && day.stage !== 'runoff')) return 'Voting is closed';
      const ds = dayState(room);
      if (cmd.target !== 'skip' && !ds.alive[cmd.target]) return 'Pick a living player';
      if (day.stage === 'runoff' && cmd.target !== 'skip' && !day.candidates.includes(cmd.target)) return 'Pick one of the two';
      if (ds.alive[playerId]) {
        if (!eligibleVoters(room, ds).includes(playerId)) return "You can't vote today";
        day.votes[playerId] = cmd.target;
      } else {
        const info = voteInfo(room.setup!, ds, rulesOf(room.setup!));
        if (!info.ghostsAvailable.includes(playerId) || day.ghostsUsed.includes(playerId) || cmd.target === 'skip') return 'No vote left';
        day.ghostVotes[playerId] = cmd.target;
      }
      afterVote(room, env);
      return null;
    }

    case 'revealMayor': {
      const day = room.day;
      if (!day || !['discussion', 'vote', 'runoff'].includes(day.stage)) return 'Not now';
      if (room.setup?.roles[playerId] !== 'mayor' || !state?.alive[playerId] || state.mayorRevealed || day.mayorRevealed) return null;
      day.mayorRevealed = true;
      announce(room, 'mayor', `${member.name} revealed their role`, [{ name: member.name, role: 'mayor' }]);
      return null;
    }

    case 'admin':
      if (!isHost) return 'Only the host can do that';
      return admin(room, cmd.action, env);

    default:
      // E.g. a phone still running an older version of the app.
      return 'Not now';
  }
}

/**
 * Takes a player out of the game being played: kicked, banned or left. A player still alive in it dies, revealed as
 * the house rules say, as the phase ends. If that would end the game, the host is asked first (not for a player who
 * leaves).
 */
function removeFromGame(room: Room, target: Member, reason: 'kicked' | 'banned' | 'left', env: Env, confirm = false): string | null {
  const state = liveState(room);
  const playing = !!state && room.phase !== 'over' && inGame(room, target) && !!state.alive[target.id];
  let winner: Winner | null = null;
  if (playing) {
    const hypothetical = structuredClone(state);
    hypothetical.alive[target.id] = false;
    winner = winnerOf(room.setup!, hypothetical, rulesOf(room.setup!));
    if (winner && !confirm) {
      room.confirmRemove = { player: target.id, winner, ...(reason === 'banned' ? { ban: true } : {}) };
      return null;
    }
  }
  // A player leaving doesn't wipe the host's pending confirmation about someone else.
  if (reason !== 'left' || room.confirmRemove?.player === target.id) room.confirmRemove = null;
  forgetOwner(room, target.id);
  if (reason === 'banned') banMember(room, target, env);
  else if (reason === 'left') leaveGame(target, env);
  else takeOut(target, reason);
  if (!playing) return null;
  room.pendingAdjust[target.id] = false;
  // Whatever they had picked tonight no longer counts.
  if (room.night) {
    const night = room.night;
    delete night.cards[target.id];
    delete night.mafiaVotes[target.id];
    // Picks aimed at them are asked again (the Mafia can choose another victim, the Doctor another player), as long
    // as their turn is still on: every pick in a quick night, the role that's awake in a narrated one.
    const quick = room.settings.nightStyle === 'quick';
    const entry = night.queue[night.current];
    const askedNow = (id: PlayerId) => quick || (night.stage === 'awake' && !!entry && holdersOf(room.setup!, entry.key).includes(id));
    for (const [id, cards] of Object.entries(night.cards)) {
      for (const card of cards) {
        // A ghost's guess is open all night, so one aimed at them is always asked again.
        if (card.target !== target.id || !(askedNow(id) || card.ghost)) continue;
        card.target = undefined;
        if (!card.ghost) night.done = night.done.filter((d) => d !== id);
      }
    }
    for (const [voter, choice] of Object.entries(night.mafiaVotes)) if (choice === target.id && askedNow(voter)) delete night.mafiaVotes[voter];
    // Everyone had answered and the night was about to end: it waits for the new answers instead.
    if (quick && night.stage === 'pause' && Object.values(night.cards).some((cs) => cs.some((c) => c.target === undefined && !c.ghost))) {
      night.stage = 'awake';
      room.deadline = null;
    }
    // In a narrated night, the role that's awake can't fall asleep the moment its holder is taken out: that would say
    // whose role it was. Like a role called for nobody, it sleeps after a random while.
    if (!quick && night.stage === 'awake' && entry && !entry.fake && !holdersAwake(room, entry.key, liveState(room)!).length && !winner) {
      room.deadline = env.now + 5000 + Math.floor(env.random() * 5000);
      return null;
    }
  }
  // Their vote no longer counts, and votes for them can be cast again.
  if (room.day) {
    delete room.day.votes[target.id];
    delete room.day.ghostVotes[target.id];
    for (const [voter, choice] of Object.entries(room.day.votes)) if (choice === target.id) delete room.day.votes[voter];
    for (const [voter, choice] of Object.entries(room.day.ghostVotes)) if (choice === target.id) delete room.day.ghostVotes[voter];
  }
  if (winner) {
    if (room.phase === 'night') room.steps.push({ kind: 'night', actions: {}, adjust: room.pendingAdjust });
    else room.steps.push({ kind: 'day', eliminated: [], adjust: room.pendingAdjust });
    room.pendingAdjust = {};
    endGame(room, winner);
    return null;
  }
  afterPresenceChange(room, env);
  return null;
}

function actionProblem(room: Room, state: State, key: PromptKey, target: PlayerId) {
  const rules = rulesOf(room.setup!);
  const setup = room.setup!;
  // The same per-target rules the phones show (no checking yourself, alternating protectors…), enforced here too.
  if (key !== 'mafia') {
    const problem = targetProblem(setup, state, key, target, rules);
    if (problem) return problem;
  }
  if (key === 'mafia' || key === 'roleblocker') {
    const role = setup.roles[target]!;
    if (teamOf(role) === 'mafia') return "That's a teammate";
  }
  const problems = nightPrompts(setup, state, room.night!.number, rules).find((p) => p.key === key)?.disabled;
  if (problems) return problems;
  return null;
}

function admin(room: Room, action: AdminAction, env: Env): string | null {
  switch (action.kind) {
    case 'kick':
    case 'remove':
    case 'ban': {
      const target = room.members.find((m) => m.id === action.player);
      if (!target) return null;
      if (target.id === room.hostId) return "You can't remove yourself";
      if (room.phase === 'lobby') {
        // Out of the lobby; a kicked player can join again, a banned one can't.
        forgetOwner(room, target.id);
        if (action.kind === 'ban') banMember(room, target, env);
        room.members = room.members.filter((m) => m.id !== target.id);
        syncCounts(room);
        return null;
      }
      return removeFromGame(room, target, action.kind === 'ban' ? 'banned' : 'kicked', env, action.confirm);
    }

    case 'unban':
      unban(room, action.player);
      return null;

    case 'cancelRemove':
      room.confirmRemove = null;
      return null;

    case 'transferHost': {
      const next = room.members.find((m) => m.id === action.player && !m.absent);
      if (!next) return null;
      const host = handOverHost(room, next, env.now);
      if (host) announce(room, 'host', `${host.name} is now the host`);
      return null;
    }

    case 'pause':
      if (room.deadline && room.pausedRemaining === null) {
        room.pausedRemaining = Math.max(0, room.deadline - env.now);
        room.deadline = null;
      }
      return null;

    case 'resume':
      if (room.pausedRemaining !== null) {
        room.deadline = env.now + room.pausedRemaining;
        room.pausedRemaining = null;
      }
      return null;

    case 'extend':
      if (room.deadline) room.deadline += 30_000;
      else if (room.pausedRemaining !== null) room.pausedRemaining += 30_000;
      return null;

    case 'skip':
      skipWaiting(room, env);
      return null;

    case 'hostPick':
      if (room.day?.stage === 'hostPick') finishDay(room, action.player ? [action.player] : [], env);
      return null;

    case 'continue':
      if (room.phase === 'day' && room.day?.stage === 'result') startNight(room, env);
      else if (room.phase === 'day' && room.day?.stage === 'discussion') openVote(room);
      return null;

    case 'end':
      room.endedByHost = true;
      endGame(room, 'draw');
      return null;

    case 'rematch':
      room.phase = 'lobby';
      room.setup = null;
      room.steps = [];
      room.night = null;
      room.day = null;
      room.winner = null;
      room.announcement = null;
      room.deadline = null;
      room.pendingAdjust = {};
      room.confirmRemove = null;
      room.members = nextGameMembers(room);
      if (room.hostId && !room.members.some((m) => m.id === room.hostId)) handOverHost(room, room.members.find((m) => m.connected), env.now);
      syncCounts(room);
      return null;

    default:
      return 'Not now';
  }
}

/** Host "skip waiting": treat everyone who hasn't answered as no action / abstain. */
function skipWaiting(room: Room, env: Env) {
  if (room.phase === 'reveal') return startNight(room, env);
  if (room.phase === 'night' && room.night) {
    const night = room.night;
    if (night.stage === 'ready') return startDusk(room, env);
    // Night is falling: it takes a few seconds, and nobody may be woken before everyone has closed their eyes.
    if (night.stage === 'dusk') return;
    if (room.settings.nightStyle === 'quick') {
      for (const cards of Object.values(night.cards)) for (const c of cards) c.target ??= null;
      return finishNight(room, env);
    }
    if (night.stage === 'awake') {
      for (const cards of Object.values(night.cards)) for (const c of cards) c.target ??= null;
      return sleepCurrent(room, env);
    }
    return tick(room, { ...env, now: Infinity });
  }
  if (room.phase === 'day' && room.day) {
    if (room.day.stage === 'discussion') return openVote(room);
    if (room.day.stage === 'vote' || room.day.stage === 'runoff') return closeVote(room, env);
  }
}

function afterPresenceChange(room: Room, env: Env) {
  if (room.phase === 'reveal' && room.members.filter((m) => inGame(room, m)).every((m) => room.revealed.includes(m.id))) startNight(room, env);
  else if (room.phase === 'night' && room.night) {
    const state = gameState(room)!;
    if (room.night.stage === 'ready' && livingActive(room, state).every((id) => room.night!.ready.includes(id))) startDusk(room, env);
    else if (room.night.stage === 'awake') afterAnswer(room, env);
  } else if (room.phase === 'day' && room.day && (room.day.stage === 'vote' || room.day.stage === 'runoff')) afterVote(room, env);
}

/* ---------- timers ---------- */

export function nextAlarm(room: Room): number | null {
  const times = [room.deadline];
  // Handing the host over needs someone connected to take it; when everyone has left, a reconnect does it instead.
  if (room.hostId && room.hostLostAt !== null && canStandIn(room)) {
    times.push(room.hostLostAt + HOST_GRACE_MS);
  }
  const valid = times.filter((t): t is number => t !== null);
  return valid.length ? Math.min(...valid) : null;
}

export function tick(room: Room, env: Env) {
  const newHost = tickHost(room, env.now);
  if (newHost) announce(room, 'host', `${newHost.name} is now the host`);

  if (room.deadline === null || env.now < room.deadline) return;
  room.deadline = null;

  if (room.phase === 'night' && room.night) {
    const night = room.night;
    if (room.settings.nightStyle === 'quick') return finishNight(room, env);
    if (night.stage === 'dusk') return wakeCurrent(room, env);
    if (night.stage === 'awake') return sleepCurrent(room, env);
    if (night.stage === 'sleep') {
      night.current += 1;
      return wakeCurrent(room, env);
    }
  }
  if (room.phase === 'day' && room.day) {
    if (room.day.stage === 'discussion') return openVote(room);
    if (room.day.stage === 'result') return startNight(room, env);
  }
}

/* ---------- views ---------- */

export interface PlayerSummary {
  id: PlayerId;
  name: string;
  alive: boolean;
  connected: boolean;
  /** Out of this game (see `Member.absent`); `out` says why. */
  absent: boolean;
  out?: OutReason;
  isHost: boolean;
  /** Public role info per the death-reveal rule (or everything once the game is over). */
  shownRole?: RoleId;
  shownTeam?: string;
}

export interface CardView extends NightCard {
  index: number;
  options: { id: PlayerId; name: string; disabled?: string }[];
  result?: 'mafia' | 'innocent';
  /**
   * The Detective was blocked tonight, so there's no answer. A separate field rather than a third `result`,
   * because an older app version still open on a phone would read any unknown result as "innocent".
   */
  blocked?: boolean;
}

export interface RoomView {
  code: string;
  phase: Room['phase'];
  you: {
    id: PlayerId;
    name: string;
    isHost: boolean;
    alive: boolean;
    role?: RoleId;
    teammates: { id: PlayerId; name: string; role: RoleId }[];
    seenRole: boolean;
    canVote: boolean;
    ghostVote: boolean;
    myVote?: PlayerId | 'skip';
    isMayor: boolean;
    /** The Detective's own checks so far, by name. */
    checks: { night: number; name: string; result: DetectiveCheck['result'] }[];
    /** Set when you're out of this game: you watch, with nothing private, and you're in the next one. */
    out: OutReason | null;
  } | null;
  /** The people in the game being played (everyone, in the lobby). */
  players: PlayerSummary[];
  /** People in the room who aren't in this game because they arrived after it started. */
  watchers: { id: PlayerId; name: string; connected: boolean }[];
  hostName: string | null;
  settings: RoomSettings;
  balance: ReturnType<typeof balance> | null;
  night: {
    number: number;
    style: NightStyle;
    stage: NightProgress['stage'];
    calling: PromptKey | null;
    awake: boolean;
    cards: CardView[];
    mafiaVotes: { voter: string; target: string | null }[];
    chat: { from: string; text: string }[];
    readyCount: number;
    needReady: boolean;
    youDone: boolean;
    /**
     * While night falls (`dusk`), when the first role is called (server time): it gives nothing away, unlike the
     * other night timers. Null otherwise, and while the host has paused it.
     */
    duskEnds: number | null;
  } | null;
  day: {
    number: number;
    stage: DayProgress['stage'];
    candidates: PlayerId[];
    votesCast: number;
    voters: number;
    needed: number | null;
    totalVotes: number;
    blockedPartner: string | null;
    tally: { name: string; votes: number }[];
    /** Who voted for whom, revealed together once a round closes. */
    ballots: { voter: string; target: string | null; ghost?: boolean }[];
    mayorRevealed: boolean;
  } | null;
  deadline: number | null;
  paused: boolean;
  announcement: Announcement | null;
  cue: Room['cue'];
  winner: Winner | null;
  endedByHost: boolean;
  stats: {
    oracle: string | null;
    mostSuspected: string | null;
    pokerFace: string | null;
    /** The "Ghost guesses" scores: each dead player who guessed, best first. */
    ghosts?: { name: string; right: number; guesses: number }[];
  } | null;
  /**
   * The dead's own screen in this game (the "Ghost chat" and "Ghost guesses" rules): only a dead player in the game
   * gets it, never the living, a watcher or the TV. Names only: nothing here says anyone's role.
   */
  ghost: {
    /** Null when the ghost chat is off. */
    chat: { from: string; text: string; you: boolean }[] | null;
    /** Tonight's guesses (empty by day, or with guesses off). */
    cards: CardView[];
  } | null;
  host: {
    confirmRemove: { name: string; player: PlayerId; winner: Winner; ban?: boolean } | null;
  } | null;
  tvConnected: boolean;
}

export function viewFor(room: Room, viewer: PlayerId | 'tv'): RoomView {
  const setup = room.setup;
  const state = liveState(room);
  const rules = setup ? rulesOf(setup) : null;
  const over = room.phase === 'over';
  const found = viewer === 'tv' ? undefined : room.members.find((m) => m.id === viewer);
  // Someone out of this game sees it as a watcher does: nothing private, nothing to do.
  const me = found && !found.absent ? found : undefined;
  const myRole = me && setup ? setup.roles[me.id] : undefined;
  const dayState_ = room.phase === 'day' ? dayState(room) : state;
  const dealt = (m: Member) => !setup || setup.roles[m.id] !== undefined;

  const players: PlayerSummary[] = room.members.filter(dealt).map((m) => {
    const alive = state ? !!state.alive[m.id] : true;
    const role = setup?.roles[m.id];
    let shownRole: RoleId | undefined;
    let shownTeam: string | undefined;
    if (role && (over || (!alive && rules?.deathReveal === 'full'))) shownRole = role;
    else if (role && !alive && rules?.deathReveal === 'team') shownTeam = teamOf(role);
    return { id: m.id, name: m.name, alive, connected: m.connected, absent: m.absent, out: m.out, isHost: room.hostId === m.id, shownRole, shownTeam };
  });

  let you: RoomView['you'] = null;
  if (me) {
    const alive = state ? !!state.alive[me.id] : true;
    const info = setup && dayState_ ? voteInfo(setup, dayState_, rules!) : null;
    const teammates =
      myRole && teamOf(myRole) === 'mafia' && setup
        ? room.members
            .filter((m) => m.id !== me.id && setup.roles[m.id] && teamOf(setup.roles[m.id]!) === 'mafia')
            .map((m) => ({ id: m.id, name: m.name, role: setup.roles[m.id]! }))
        : [];
    you = {
      id: me.id,
      name: me.name,
      isHost: room.hostId === me.id,
      alive,
      role: myRole,
      teammates,
      seenRole: room.revealed.includes(me.id),
      canVote: !!info && info.voters.includes(me.id),
      ghostVote: !!info && info.ghostsAvailable.includes(me.id) && !room.day?.ghostVotes[me.id] && !room.day?.ghostsUsed.includes(me.id),
      myVote: room.day?.votes[me.id] ?? room.day?.ghostVotes[me.id],
      isMayor: myRole === 'mayor',
      checks: myRole === 'detective' ? (room.checks ?? []).map((c) => ({ night: c.night, name: memberName(room, c.target), result: c.result })) : [],
      out: null,
    };
  } else if (found) {
    you = {
      id: found.id,
      name: found.name,
      isHost: room.hostId === found.id,
      alive: false,
      teammates: [],
      seenRole: true,
      canVote: false,
      ghostVote: false,
      isMayor: false,
      checks: [],
      out: found.out ?? 'watching',
    };
  }

  let night: RoomView['night'] = null;
  if (room.night && setup && state) {
    const n = room.night;
    const entry = n.queue[n.current];
    const calling = room.settings.nightStyle === 'narrated' && n.stage !== 'ready' && n.stage !== 'dusk' ? entry?.key ?? null : null;
    const awake =
      !!me && (room.settings.nightStyle === 'quick' || (n.stage === 'awake' && !!entry && holdersOf(setup, entry.key).includes(me.id) && !!state.alive[me.id]));
    const living = room.members.filter((m) => dealt(m) && state.alive[m.id]);
      const cards: CardView[] = awake && me
      ? (n.cards[me.id] ?? []).map((card, index) => ({
            ...card,
            index,
            options: living.map((m) => ({
              id: m.id,
              name: m.name,
              disabled:
                card.kind === 'action' && card.key
                  ? cardProblem(room, state, card.key, m.id) ?? undefined
                  : m.id === me.id ? 'You' : undefined,
            })),
          ...(card.kind === 'action' && card.key === 'detective' && card.target ? liveCheck(room, card.target) : {}),
        }))
      : [];
    // Only the living Mafia see their team's votes and chat: a dead member (whose ghost guesses are scored) doesn't.
    const showMafia = !!myRole && teamOf(myRole) === 'mafia' && awake && !!me && !!state.alive[me.id];
    night = {
      number: n.number,
      style: room.settings.nightStyle,
      stage: n.stage,
      calling,
      awake,
      cards: room.settings.nightStyle === 'narrated' && entry ? cards.filter((c) => c.key === entry.key) : cards,
      mafiaVotes: showMafia
        ? Object.entries(n.mafiaVotes).map(([voter, target]) => ({ voter: memberName(room, voter), target: target ? memberName(room, target) : null }))
        : [],
      chat: showMafia && room.settings.nightStyle === 'narrated' ? n.chat.map((c) => ({ from: memberName(room, c.from), text: c.text })) : [],
      readyCount: n.ready.length,
      needReady: n.stage === 'ready' && !!me && !n.ready.includes(me.id) && !!state.alive[me.id],
      youDone: !!me && n.done.includes(me.id),
      duskEnds: n.stage === 'dusk' ? room.deadline : null,
    };
  }

  let day: RoomView['day'] = null;
  if (room.day && setup && dayState_) {
    const info = voteInfo(setup, dayState_, rules!);
    day = {
      number: room.day.number,
      stage: room.day.stage,
      candidates: room.day.candidates,
      votesCast: eligibleVoters(room, dayState_).filter((id) => room.day!.votes[id] !== undefined).length,
      voters: eligibleVoters(room, dayState_).length,
      needed: info.needed,
      totalVotes: info.votes,
      blockedPartner: info.blockedPartner ? memberName(room, info.blockedPartner) : null,
      tally: room.day.stage === 'result' || room.day.stage === 'runoff' || room.day.stage === 'hostPick'
        ? room.day.tally.map((t) => ({ name: memberName(room, t.player), votes: t.votes }))
        : [],
      ballots: room.day.stage === 'vote' || room.day.stage === 'discussion' ? [] : room.day.lastBallots,
      mayorRevealed: dayState_.mayorRevealed,
    };
  }

  let ghost: RoomView['ghost'] = null;
  if (me && setup && state && rules && !state.alive[me.id] && (room.phase === 'night' || room.phase === 'day') && (rules.ghostChat || rules.ghostGuess)) {
    const living = room.members.filter((m) => dealt(m) && state.alive[m.id]);
    ghost = {
      chat: rules.ghostChat ? (room.ghostChat ?? []).map((c) => ({ from: memberName(room, c.from), text: c.text, you: c.from === me.id })) : null,
      cards: (room.night?.cards[me.id] ?? [])
        .map((card, index) => ({ ...card, index, options: living.map((m) => ({ id: m.id, name: m.name })) }))
        .filter((card) => card.ghost),
    };
  }

  const host = found && room.hostId === found.id
    ? {
        confirmRemove: room.confirmRemove
          ? { ...room.confirmRemove, name: memberName(room, room.confirmRemove.player) }
          : null,
      }
    : null;

  return {
    code: room.code,
    phase: room.phase,
    you,
    players,
    watchers: room.members.filter((m) => !dealt(m)).map((m) => ({ id: m.id, name: m.name, connected: m.connected })),
    hostName: room.hostId ? memberName(room, room.hostId) : null,
    settings: room.settings,
    balance: room.phase === 'lobby' ? balance(room.settings.counts, room.settings.rules) : null,
    night,
    day,
    // Night timers can reveal which roles are dead (fake calls), so phones and the TV never see them.
    deadline: room.phase === 'night' ? null : room.deadline,
    paused: room.phase === 'night' ? false : room.pausedRemaining !== null,
    announcement: room.announcement,
    cue: room.cue,
    winner: room.winner,
    endedByHost: room.endedByHost,
    stats: over ? stats(room) : null,
    ghost,
    host,
    tvConnected: room.tvConnected,
  };
}

/**
 * What the Detective's card shows straight after they pick. Only in a narrated night, where the Roleblocker has
 * already acted (they're called first), so a block can be honoured; on a quick night everyone picks at once and the
 * answer waits for the morning.
 */
function liveCheck(room: Room, target: PlayerId): Pick<CardView, 'result' | 'blocked'> {
  if (room.settings.nightStyle !== 'narrated') return {};
  const setup = room.setup!;
  const night = room.night!;
  const detective = holdersOf(setup, 'detective')[0];
  const blocker = holdersOf(setup, 'roleblocker')[0];
  const blockedBy = blocker ? night.cards[blocker]?.find((c) => c.kind === 'action' && c.key === 'roleblocker')?.target : undefined;
  if (detective && blockedBy === detective) return { blocked: true };
  return { result: detectiveResult(setup, target, rulesOf(setup)) };
}

function cardProblem(room: Room, state: State, key: PromptKey, target: PlayerId): string | null {
  const setup = room.setup!;
  if (key === 'mafia') return teamOf(setup.roles[target]!) === 'mafia' ? 'Mafia' : null;
  const rules = rulesOf(setup);
  // Reuse the tracker's validation so online and Mode 1 behave the same.
  return targetProblem(setup, state, key, target, rules);
}


function stats(room: Room): RoomView['stats'] {
  const setup = room.setup;
  if (!setup) return null;
  const correct = new Map<PlayerId, number>();
  const suspected = new Map<PlayerId, number>();
  const ghosts = new Map<PlayerId, { right: number; guesses: number }>();
  const final = gameState(room)!;
  for (const p of room.predictions) {
    // Someone from the Mafia knows who's in it: their guesses at it count for nothing.
    if (p.kind === 'predictMafia' && teamOf(setup.roles[p.by] ?? 'villager') === 'mafia') continue;
    const right = predictionRight(room, final, p);
    if (p.kind === 'predictMafia' || (p.kind === 'predictRole' && p.role && teamOf(p.role) === 'mafia')) {
      suspected.set(p.target, (suspected.get(p.target) ?? 0) + 1);
    }
    if (right) correct.set(p.by, (correct.get(p.by) ?? 0) + 1);
    if (p.ghost) {
      const g = ghosts.get(p.by) ?? { right: 0, guesses: 0 };
      g.guesses += 1;
      if (right) g.right += 1;
      ghosts.set(p.by, g);
    }
  }
  const best = (m: Map<PlayerId, number>) => {
    const top = [...m].sort((a, b) => b[1] - a[1])[0];
    return top ? memberName(room, top[0]) : null;
  };
  const mafia = room.members.filter((m) => setup.roles[m.id] && teamOf(setup.roles[m.id]!) === 'mafia');
  const poker = mafia.sort((a, b) => (suspected.get(a.id) ?? 0) - (suspected.get(b.id) ?? 0))[0];
  return {
    oracle: best(correct),
    mostSuspected: best(suspected),
    pokerFace: poker?.name ?? null,
    ...(ghosts.size
      ? { ghosts: [...ghosts].map(([id, g]) => ({ name: memberName(room, id), ...g })).sort((a, b) => b.right - a.right || a.guesses - b.guesses) }
      : {}),
  };
}

/** Whether a guess came true: the player died that very night, has that role, or is in the Mafia. */
function predictionRight(room: Room, final: State, p: Prediction): boolean {
  const role = room.setup!.roles[p.target];
  if (!role) return false;
  if (p.kind === 'predictRole') return role === p.role;
  if (p.kind === 'predictMafia') return teamOf(role) === 'mafia';
  const death = final.deaths.find((d) => d.player === p.target);
  return !!death && room.steps[death.step]?.kind === 'night' && phaseOf(death.step).number === p.night;
}
