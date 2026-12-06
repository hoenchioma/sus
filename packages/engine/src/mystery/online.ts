// The murder mystery party, played on phones. The host picks a story; everyone is cast as a character (extra guests
// beyond the story's cast play detectives). Each phone shows its own character sheet. An intro and three acts are
// narrated by the TV (or read by the host from a script on their phone); at the start of each act, new public
// evidence goes on the board and some phones get private clues and directions. The talking happens in person, at
// the party: the app tracks no turns and never moves an act on by itself. At the end everyone secretly accuses
// someone, ticks off the goals they achieved and the secrets they kept, and the host steps through the reveal.
import { handOverHost, newRejoinCode, peopleOf, type Env, type Member, type RoomPeople } from '../mafia/online';
import { castFor, deliver } from './check';
import { STORIES } from './stories';
import type { Audience, Character, CharacterId, Story, Tone } from './story';

type PlayerId = string;

/** People in one room: a story's characters plus any number of detectives, up to this many. */
export const MAX_MYSTERY_PLAYERS = 20;
/** What a player beyond the story's cast plays: the story's detective role, with no secrets. */
export const DETECTIVE = 'detective';
/** Suggested act lengths the host can pick from, in minutes (0 hides the timer). */
export const ACT_MINUTES = [0, 15, 20, 25, 30] as const;

const HOST_GRACE_MS = 60_000;
const ABSENT_AFTER_MS = 45_000;

/** Who narrates: the TV reads aloud (or the host's phone, without a TV), or the host reads from a script. */
export type NarrationMode = 'tv' | 'host';

export interface MysterySettings {
  /** The story's id, or null until the host picks one. */
  story: string | null;
  narration: NarrationMode;
  /** With the host narrating: whether the host also plays a character, or only narrates. */
  hostPlays: boolean;
  /** A suggested length for each act, shown as a gentle timer; it never moves the game on. 0 hides it. */
  actMinutes: number;
}

export type MysteryPhase = 'lobby' | 'briefing' | 'intro' | 'act' | 'accusation' | 'report' | 'reveal' | 'scores';

/** One thing handed out: a clue, or one of an act's directions, and where it went. */
export interface Delivery {
  /** The clue's id, or `dir:<act>:<index>` for an act's direction. */
  ref: string;
  kind: 'clue' | 'direction';
  act: 0 | 1 | 2 | 3;
  to: Audience;
  /** When it went to a fallback character: who it was written for. */
  insteadOf?: CharacterId;
}

/** A player's own account at the end: the goals they achieved and the secrets that stayed hidden (honour system). */
export interface MysteryReport {
  goals: string[];
  secrets: string[];
  done: boolean;
}

export interface MysteryRoom {
  kind: 'mystery';
  code: string;
  createdAt: number;
  members: Member[];
  hostId: PlayerId | null;
  hostLostAt: number | null;
  settings: MysterySettings;
  phase: MysteryPhase;
  /**
   * Who plays whom: a character id, or `DETECTIVE`. In the lobby it's the planned casting, redrawn whenever the
   * players or the story change; from the start it's fixed. A narrating host has no entry. A removed player keeps
   * their entry (so a rejoin code gives them their character back), but their character goes unplayed meanwhile.
   */
  casting: Record<PlayerId, CharacterId>;
  /** 0 during the briefing and intro; 1–3 from the start of that act. */
  act: 0 | 1 | 2 | 3;
  /** When the current act began, for the suggested timer. */
  actStartedAt: number | null;
  /** Everything handed out so far, in order. */
  deliveries: Delivery[];
  /** Players who have read their character and are ready (during the briefing). */
  ready: PlayerId[];
  accusations: Record<PlayerId, CharacterId>;
  reports: Record<PlayerId, MysteryReport>;
  /** During the reveal: how many of the solution's steps have been read; one past the last shows the secrets. */
  revealStep: number;
  cue: { seq: number; id: string } | null;
  rejoinCodes: Record<string, PlayerId>;
  tvConnected: boolean;
  /** Players the host removed mid-game. They stay away until the host gives them a rejoin code. */
  kicked?: PlayerId[];
  gameId?: string;
  startedAt?: number;
}

export type MysteryCommand =
  | { type: 'join'; name: string }
  | { type: 'leave'; successor?: PlayerId }
  | { type: 'configure'; settings: Partial<MysterySettings> }
  | { type: 'start' }
  | { type: 'ready'; ready: boolean }
  | { type: 'accuse'; target: CharacterId }
  | { type: 'report'; goals: string[]; secrets: string[]; done: boolean }
  | { type: 'admin'; action: MysteryAdmin };

export type MysteryAdmin =
  | { kind: 'kick'; player: PlayerId }
  | { kind: 'rejoinCode'; player: PlayerId }
  | { kind: 'transferHost'; player: PlayerId }
  /** Redraws the casting at random (lobby only). */
  | { kind: 'recast' }
  /** Swaps two players' parts (lobby only). */
  | { kind: 'swap'; a: PlayerId; b: PlayerId }
  /**
   * Moves the game on from `from` (a stage key, see `stageOf`). It names the stage it was sent for, so a double tap,
   * or one that arrives after the game has moved on, does nothing.
   */
  | { kind: 'next'; from: string }
  /** One step back in the reveal, from `from`. */
  | { kind: 'back'; from: string }
  /** Back to the lobby, with the same people, to play again or pick another story. */
  | { kind: 'newGame' };

export function createMysteryRoom(code: string, now: number): MysteryRoom {
  return {
    kind: 'mystery',
    code,
    createdAt: now,
    members: [],
    hostId: null,
    hostLostAt: null,
    settings: { story: null, narration: 'tv', hostPlays: true, actMinutes: 20 },
    phase: 'lobby',
    casting: {},
    act: 0,
    actStartedAt: null,
    deliveries: [],
    ready: [],
    accusations: {},
    reports: {},
    revealStep: 0,
    cue: null,
    rejoinCodes: {},
    tvConnected: false,
  };
}

/* ---------- helpers ---------- */

export const storyById = (id: string | null, library: readonly Story[] = STORIES): Story | undefined =>
  id === null ? undefined : library.find((s) => s.id === id);

const nameOf = (room: MysteryRoom, id: PlayerId) => room.members.find((m) => m.id === id)?.name ?? '?';
const isKicked = (room: MysteryRoom, id: PlayerId) => !!room.kicked?.includes(id);

function cue(room: MysteryRoom, id: string) {
  room.cue = { seq: (room.cue?.seq ?? 0) + 1, id };
}

function shuffle<T>(items: T[], random: () => number) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** Whether the host only narrates (and has no part). */
const hostNarratesOnly = (room: MysteryRoom) => room.settings.narration === 'host' && !room.settings.hostPlays;

/** The people who get a part in the lobby: everyone, except a host who only narrates. */
function lobbyPlayers(room: MysteryRoom): PlayerId[] {
  return room.members.filter((m) => !m.absent && !(hostNarratesOnly(room) && m.id === room.hostId)).map((m) => m.id);
}

/** The characters played with this many people: the story's cast for that count, never past `maxPlayers`. */
export function castForPlayers(story: Story, players: number): Character[] {
  return castFor(story, Math.min(players, story.maxPlayers));
}

/** Deals the parts at random: the story's characters for this many players, then detectives for everyone else. */
function drawCasting(room: MysteryRoom, story: Story | undefined, random: () => number) {
  const people = lobbyPlayers(room);
  if (!story) {
    room.casting = {};
    return;
  }
  const parts = castForPlayers(story, people.length).map((c) => c.id);
  const order = shuffle(people, random);
  room.casting = Object.fromEntries(order.map((id, i) => [id, parts[i] ?? DETECTIVE]));
}

/**
 * Keeps the lobby's casting in step with who is here. Any change to the players redraws it all, so where people
 * joined in the order can't hint at who might be the killer (the killer is always one of the story's core characters).
 */
function syncCasting(room: MysteryRoom, random: () => number, library: readonly Story[], force = false) {
  if (room.phase !== 'lobby') return;
  const people = lobbyPlayers(room);
  const current = Object.keys(room.casting);
  const same = current.length === people.length && people.every((id) => id in room.casting);
  if (!force && same) return;
  drawCasting(room, storyById(room.settings.story, library), random);
}

/** The characters in this game, whether or not anyone is playing them now. */
const castIds = (room: MysteryRoom) => [...new Set(Object.values(room.casting).filter((c) => c !== DETECTIVE))];

/** The characters someone is playing now: a removed player's character goes unplayed. */
function playedCharacters(room: MysteryRoom): Set<CharacterId> {
  const out = new Set<CharacterId>();
  for (const [id, part] of Object.entries(room.casting)) {
    if (part === DETECTIVE || isKicked(room, id) || !room.members.some((m) => m.id === id)) continue;
    out.add(part);
  }
  return out;
}

/** Players who are in the game (with a part) and here now. */
function presentParticipants(room: MysteryRoom): PlayerId[] {
  return room.members.filter((m) => !m.absent && m.id in room.casting && !isKicked(room, m.id)).map((m) => m.id);
}

/** Players who have a character (not detectives) and are here now. */
const presentCharacters = (room: MysteryRoom) => presentParticipants(room).filter((id) => room.casting[id] !== DETECTIVE);

/** A short name for where the game is now, sent back with the host's Next so stale taps do nothing. */
export function stageOf(room: Pick<MysteryRoom, 'phase' | 'act' | 'revealStep'>): string {
  if (room.phase === 'act') return `act:${room.act}`;
  if (room.phase === 'reveal') return `reveal:${room.revealStep}`;
  return room.phase;
}

/* ---------- joining ---------- */

/** A fresh lobby holding the same people, so switching games doesn't make anyone rejoin. */
export function mysteryRoomWithPeople(people: RoomPeople): MysteryRoom | string {
  const carried = peopleOf(people);
  if (carried.members.length > MAX_MYSTERY_PLAYERS) return `This game takes at most ${MAX_MYSTERY_PLAYERS} players`;
  return Object.assign(createMysteryRoom(people.code, people.createdAt), carried);
}

export function joinMystery(room: MysteryRoom, name: string, env: Env, library: readonly Story[] = STORIES): Member | string {
  const clean = name.trim().slice(0, 20);
  if (!clean) return 'Enter a name';
  if (room.members.some((m) => m.name.toLowerCase() === clean.toLowerCase())) return 'That name is taken';
  if (room.members.length >= MAX_MYSTERY_PLAYERS) return 'The room is full';
  const member: Member = { id: env.id(), name: clean, token: env.id(), connected: true, lastSeen: env.now, absent: false };
  room.members.push(member);
  room.hostId ??= member.id;
  // Someone arriving once the story has started plays a detective: no secrets, just solving.
  if (room.phase === 'lobby') syncCasting(room, env.random, library);
  else room.casting[member.id] = DETECTIVE;
  return member;
}

export function useMysteryRejoinCode(room: MysteryRoom, code: string, env: Env): Member | null {
  const id = room.rejoinCodes[code.toUpperCase()];
  const member = room.members.find((m) => m.id === id);
  if (!member) return null;
  delete room.rejoinCodes[code.toUpperCase()];
  member.token = env.id();
  member.absent = false;
  member.connected = true;
  // A removed player let back in gets their character back (it went unplayed meanwhile).
  room.kicked = room.kicked?.filter((id) => id !== member.id);
  room.hostId ??= member.id;
  return member;
}

export function setMysteryConnected(room: MysteryRoom, playerId: PlayerId, connected: boolean, now: number) {
  const member = room.members.find((m) => m.id === playerId);
  if (!member) return;
  // A removed player only comes back through a rejoin code; an old socket or token mustn't bring them back.
  if (isKicked(room, playerId)) {
    member.connected = false;
    return;
  }
  member.connected = connected;
  member.lastSeen = now;
  if (connected) member.absent = false;
  if (playerId === room.hostId) room.hostLostAt = connected ? null : now;
  if (connected && room.hostId === null) {
    room.hostId = playerId;
    room.hostLostAt = null;
  }
}

/* ---------- the evening ---------- */

/**
 * Hands out what the story has for this act: its clues (0 = with the briefing) and, from act 1, its directions,
 * each to its character, or its fallback when that character isn't played (`deliver`, as the checker does). A key
 * clue that would reach nobody (its character's player was removed) goes on the public board instead, so the
 * mystery stays solvable.
 */
function handOut(room: MysteryRoom, story: Story, act: 0 | 1 | 2 | 3) {
  const played = playedCharacters(room);
  for (const clue of story.clues) {
    if (clue.act !== act) continue;
    const to = deliver(clue.to, clue.fallback, played) ?? (clue.key ? 'public' : null);
    if (to === null) continue;
    room.deliveries.push({ ref: clue.id, kind: 'clue', act, to, ...(to !== clue.to && to !== 'public' ? { insteadOf: clue.to } : {}) });
  }
  if (act === 0) return;
  story.acts[act - 1]!.directions.forEach((d, i) => {
    const to = deliver(d.to, d.fallback, played);
    if (to === null) return;
    room.deliveries.push({ ref: `dir:${act}:${i}`, kind: 'direction', act, to, ...(to !== d.to && to !== 'public' ? { insteadOf: d.to } : {}) });
  });
}

/**
 * A removed player's character goes unplayed, so the clues it already had would never be read: each goes on to its
 * fallback now, as if the act were starting, and a key clue with nowhere else to go goes on the public board.
 */
function handOnClues(room: MysteryRoom, story: Story, character: CharacterId) {
  if (room.phase === 'reveal' || room.phase === 'scores') return;
  const played = playedCharacters(room);
  for (const d of [...room.deliveries]) {
    if (d.kind !== 'clue' || d.to !== character) continue;
    const clue = story.clues.find((c) => c.id === d.ref);
    if (!clue) continue;
    const to = deliver(clue.to, clue.fallback, played) ?? (clue.key ? 'public' : null);
    if (to === null || room.deliveries.some((x) => x.ref === d.ref && x.to === to)) continue;
    room.deliveries.push({ ref: d.ref, kind: 'clue', act: room.act, to, ...(to !== 'public' ? { insteadOf: character } : {}) });
  }
}

function startStory(room: MysteryRoom, story: Story, env: Env) {
  room.phase = 'briefing';
  room.act = 0;
  room.actStartedAt = null;
  room.deliveries = [];
  room.ready = [];
  room.accusations = {};
  room.reports = {};
  room.revealStep = 0;
  room.gameId = env.id();
  room.startedAt = env.now;
  room.kicked = [];
  handOut(room, story, 0);
  cue(room, 'briefing');
}

/** Moves on one stage. Acts only ever move on when the host says so. */
function advance(room: MysteryRoom, story: Story, env: Env) {
  switch (room.phase) {
    case 'briefing':
      room.phase = 'intro';
      cue(room, 'intro');
      return;
    case 'intro':
    case 'act':
      if (room.phase === 'act' && room.act === 3) {
        room.phase = 'accusation';
        room.actStartedAt = null;
        cue(room, 'accusation');
        return;
      }
      room.phase = 'act';
      room.act = (room.act + 1) as 1 | 2 | 3;
      room.actStartedAt = env.now;
      handOut(room, story, room.act);
      cue(room, `act:${room.act}`);
      return;
    case 'accusation':
      room.phase = 'report';
      cue(room, 'report');
      return;
    case 'report':
      room.phase = 'reveal';
      room.revealStep = 0;
      cue(room, 'reveal:0');
      return;
    case 'reveal':
      if (room.revealStep < story.solution.reveal.length) {
        room.revealStep += 1;
        cue(room, room.revealStep < story.solution.reveal.length ? `reveal:${room.revealStep}` : 'secrets');
      } else {
        room.phase = 'scores';
        cue(room, 'scores');
      }
      return;
    default:
      return;
  }
}

function afterPresenceChange(room: MysteryRoom) {
  // The briefing ends once everyone here has read their part and is ready; the acts wait for the host.
  if (room.phase === 'briefing') {
    const waiting = presentParticipants(room);
    if (waiting.length && waiting.every((id) => room.ready.includes(id))) {
      room.phase = 'intro';
      cue(room, 'intro');
    }
  }
}

/* ---------- commands ---------- */

export function applyMystery(room: MysteryRoom, playerId: PlayerId, cmd: MysteryCommand, env: Env, library: readonly Story[] = STORIES): string | null {
  const member = room.members.find((m) => m.id === playerId);
  if (!member) return 'Unknown player';
  if (member.absent) return "You're not in this game";
  member.lastSeen = env.now;
  const isHost = room.hostId === playerId;
  const story = storyById(room.settings.story, library);

  switch (cmd.type) {
    case 'join':
      return 'Already joined';

    case 'leave': {
      if (room.phase === 'lobby') room.members = room.members.filter((m) => m.id !== playerId);
      else {
        // They keep their character: their phone can come back, or the host can give them a rejoin code.
        member.absent = true;
        member.connected = false;
      }
      if (isHost) {
        const next = room.members.find((m) => m.id === cmd.successor && !m.absent) ?? room.members.find((m) => m.connected && !m.absent && m.id !== playerId);
        handOverHost(room, next, env.now);
      }
      syncCasting(room, env.random, library);
      afterPresenceChange(room);
      return null;
    }

    case 'configure': {
      if (!isHost) return 'Only the host can change settings';
      const s = cmd.settings ?? {};
      // The act timer and who narrates can change at any time (say the TV goes off); the story and the casting can't.
      if (typeof s.actMinutes === 'number' && Number.isFinite(s.actMinutes)) room.settings.actMinutes = Math.max(0, Math.min(60, Math.round(s.actMinutes)));
      if (room.phase !== 'lobby') {
        if (s.narration === 'tv' || s.narration === 'host') room.settings.narration = s.narration;
        return s.story !== undefined || s.hostPlays !== undefined ? 'The story has started' : null;
      }
      const before = JSON.stringify([room.settings.story, room.settings.narration, room.settings.hostPlays]);
      if (s.story === null || (typeof s.story === 'string' && storyById(s.story, library))) room.settings.story = s.story;
      if (s.narration === 'tv' || s.narration === 'host') room.settings.narration = s.narration;
      if (typeof s.hostPlays === 'boolean') room.settings.hostPlays = s.hostPlays;
      if (JSON.stringify([room.settings.story, room.settings.narration, room.settings.hostPlays]) !== before) syncCasting(room, env.random, library, true);
      return null;
    }

    case 'start': {
      if (!isHost) return 'Only the host can start';
      if (room.phase !== 'lobby') return 'Already started';
      if (!story) return 'Pick a story first';
      const people = lobbyPlayers(room);
      if (people.length < story.minPlayers) return `This story needs at least ${story.minPlayers} players`;
      syncCasting(room, env.random, library);
      // Every character in the cast must have a player.
      const parts = castForPlayers(story, people.length).map((c) => c.id);
      const cast = new Set(Object.values(room.casting));
      if (!parts.every((id) => cast.has(id))) drawCasting(room, story, env.random);
      startStory(room, story, env);
      return null;
    }

    case 'ready': {
      if (room.phase !== 'briefing') return null;
      if (!(playerId in room.casting)) return null;
      room.ready = room.ready.filter((id) => id !== playerId);
      if (cmd.ready !== false) room.ready.push(playerId);
      afterPresenceChange(room);
      return null;
    }

    case 'accuse': {
      if (room.phase !== 'accusation') return 'The accusation is closed';
      if (!(playerId in room.casting)) return "You're not playing this story";
      if (!castIds(room).includes(cmd.target)) return 'Pick one of the characters';
      if (room.casting[playerId] === cmd.target) return "You can't accuse yourself";
      room.accusations[playerId] = cmd.target;
      return null;
    }

    case 'report': {
      if (room.phase !== 'report') return 'Not now';
      const part = room.casting[playerId];
      const character = part && part !== DETECTIVE ? story?.characters.find((c) => c.id === part) : undefined;
      if (!character) return 'Only characters report goals and secrets';
      const goals = Array.isArray(cmd.goals) ? cmd.goals : [];
      const secrets = Array.isArray(cmd.secrets) ? cmd.secrets : [];
      room.reports[playerId] = {
        goals: character.goals.filter((g) => goals.includes(g.id)).map((g) => g.id),
        secrets: character.secrets.filter((s) => secrets.includes(s.id)).map((s) => s.id),
        done: cmd.done === true,
      };
      return null;
    }

    case 'admin':
      if (!isHost) return 'Only the host can do that';
      return admin(room, cmd.action, env, library);

    default:
      return 'Not now';
  }
}

function admin(room: MysteryRoom, action: MysteryAdmin, env: Env, library: readonly Story[]): string | null {
  const story = storyById(room.settings.story, library);
  switch (action.kind) {
    case 'kick': {
      if (action.player === room.hostId) return null;
      if (room.phase === 'lobby') {
        room.members = room.members.filter((m) => m.id !== action.player);
        syncCasting(room, env.random, library);
      } else {
        const m = room.members.find((x) => x.id === action.player);
        if (m && !isKicked(room, m.id)) {
          m.absent = true;
          m.connected = false;
          // Their saved token stops working, so reconnecting can't undo this; the server closes their sockets. Their
          // character goes unplayed (nobody else gets it): from now on its clues go to their fallbacks.
          m.token = env.id();
          room.kicked = [...(room.kicked ?? []), m.id];
          const part = room.casting[m.id];
          if (story && part && part !== DETECTIVE) handOnClues(room, story, part);
        }
      }
      afterPresenceChange(room);
      return null;
    }
    case 'rejoinCode': {
      if (!room.members.some((m) => m.id === action.player)) return null;
      const code = newRejoinCode(room.rejoinCodes);
      for (const [existing, id] of Object.entries(room.rejoinCodes)) if (id === action.player) delete room.rejoinCodes[existing];
      room.rejoinCodes[code] = action.player;
      return null;
    }
    case 'transferHost': {
      const next = room.members.find((m) => m.id === action.player && !m.absent);
      if (!next) return null;
      room.hostId = next.id;
      room.hostLostAt = next.connected ? null : env.now;
      // With a narrating host, the new host takes over the narration and the old one gets a part.
      syncCasting(room, env.random, library);
      return null;
    }
    case 'recast':
      if (room.phase !== 'lobby') return 'The story has started';
      drawCasting(room, story, env.random);
      return null;
    case 'swap': {
      if (room.phase !== 'lobby') return 'The story has started';
      const a = room.casting[action.a];
      const b = room.casting[action.b];
      if (a === undefined || b === undefined || action.a === action.b) return null;
      room.casting[action.a] = b;
      room.casting[action.b] = a;
      return null;
    }
    case 'next':
      if (room.phase === 'lobby' || room.phase === 'scores' || !story || action.from !== stageOf(room)) return null;
      advance(room, story, env);
      return null;
    case 'back':
      if (room.phase !== 'reveal' || action.from !== stageOf(room) || room.revealStep === 0) return null;
      room.revealStep -= 1;
      return null;
    case 'newGame':
      if (room.phase === 'lobby') return null;
      room.phase = 'lobby';
      room.act = 0;
      room.actStartedAt = null;
      room.deliveries = [];
      room.ready = [];
      room.accusations = {};
      room.reports = {};
      room.revealStep = 0;
      room.members = room.members.filter((m) => !m.absent);
      room.kicked = [];
      room.casting = {};
      syncCasting(room, env.random, library, true);
      cue(room, 'lobby');
      return null;
    default:
      return 'Not now';
  }
}

/* ---------- timers ---------- */

/**
 * Phones that drop are marked away only while the story is being played: not in the lobby, and not at the reveal and
 * scores, where everyone is watching the TV with their phone locked (and "Play another story" keeps only those here).
 */
const tracksAbsence = (room: MysteryRoom) => room.phase !== 'lobby' && room.phase !== 'reveal' && room.phase !== 'scores';

export function mysteryNextAlarm(room: MysteryRoom): number | null {
  const times: number[] = [];
  if (room.hostId && room.hostLostAt !== null && room.members.some((m) => m.connected && !m.absent && m.id !== room.hostId)) {
    times.push(room.hostLostAt + HOST_GRACE_MS);
  }
  if (tracksAbsence(room)) {
    for (const m of room.members) if (!m.connected && !m.absent) times.push(m.lastSeen + ABSENT_AFTER_MS);
  }
  return times.length ? Math.min(...times) : null;
}

export function tickMystery(room: MysteryRoom, env: Env, library: readonly Story[] = STORIES) {
  const hostBefore = room.hostId;
  if (room.hostId === null) {
    const next = room.members.find((m) => m.connected && !m.absent);
    if (next) room.hostId = next.id;
  }
  if (room.hostId && room.hostLostAt !== null && env.now >= room.hostLostAt + HOST_GRACE_MS) {
    const start = room.members.findIndex((m) => m.id === room.hostId);
    const next = [...room.members.slice(start + 1), ...room.members.slice(0, start)].find((m) => m.connected && !m.absent);
    if (next) {
      room.hostId = next.id;
      room.hostLostAt = null;
    }
  }
  if (room.hostId !== hostBefore) syncCasting(room, env.random, library);
  if (tracksAbsence(room)) {
    let changed = false;
    for (const m of room.members) {
      if (!m.connected && !m.absent && env.now >= m.lastSeen + ABSENT_AFTER_MS) {
        m.absent = true;
        changed = true;
      }
    }
    if (changed) afterPresenceChange(room);
  }
}

/* ---------- scoring ---------- */

export const ACCUSE_POINTS = 3;
export const KILLER_ESCAPE_POINTS = 5;

export interface MysteryScore {
  player: PlayerId;
  name: string;
  /** Their character's id, or `DETECTIVE`. */
  part: CharacterId;
  accused: CharacterId | null;
  /** +3 for accusing the killer. */
  accusation: number;
  /** The points of the goals they ticked. */
  goals: number;
  /** The weights of the secrets they kept. */
  secrets: number;
  /** +5 for the killer if fewer than half accused them. */
  escape: number;
  total: number;
}

/**
 * Everyone's points: +3 for accusing the killer; each goal ticked as achieved, worth its points; each secret ticked
 * as kept, worth its weight; and +5 for the killer if fewer than half of the others accused them.
 */
export function scoresOf(room: MysteryRoom, story: Story): MysteryScore[] {
  const killer = story.solution.killer;
  const killerPlayer = Object.entries(room.casting).find(([, c]) => c === killer)?.[0];
  const others = Object.entries(room.accusations).filter(([id]) => id !== killerPlayer);
  const onKiller = others.filter(([, target]) => target === killer).length;
  const escaped = onKiller * 2 < others.length || others.length === 0;
  const rows: MysteryScore[] = [];
  for (const [id, part] of Object.entries(room.casting)) {
    if (isKicked(room, id) || !room.members.some((m) => m.id === id)) continue;
    const character = part === DETECTIVE ? undefined : story.characters.find((c) => c.id === part);
    const report = room.reports[id];
    const accused = room.accusations[id] ?? null;
    const accusation = accused === killer ? ACCUSE_POINTS : 0;
    const goals = character ? character.goals.filter((g) => report?.goals.includes(g.id)).reduce((a, g) => a + g.points, 0) : 0;
    const secrets = character ? character.secrets.filter((s) => report?.secrets.includes(s.id)).reduce((a, s) => a + s.weight, 0) : 0;
    const escape = part === killer && escaped ? KILLER_ESCAPE_POINTS : 0;
    rows.push({ player: id, name: nameOf(room, id), part, accused, accusation, goals, secrets, escape, total: accusation + goals + secrets + escape });
  }
  return rows.sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
}

/* ---------- views ---------- */

/** A story as listed in the lobby: what anyone may know before it starts. */
export interface StoryCard {
  id: string;
  title: string;
  tagline: string;
  tone: Tone;
  setting: string;
  minPlayers: number;
  maxPlayers: number;
}

/** A character as everyone at the party knows them. */
export interface CastMember {
  id: CharacterId;
  name: string;
  role: string;
  pronouns: string;
  publicBio: string;
  /** Who plays them, or null if nobody does (their player was removed). */
  player: PlayerId | null;
  playerName: string | null;
}

/** Everything on a character's own sheet. Only that character's phone ever gets it. */
export interface CharacterSheet {
  id: CharacterId;
  name: string;
  role: string;
  pronouns: string;
  costume: string;
  publicBio: string;
  backstory: string;
  secrets: { id: string; text: string; weight: number }[];
  goals: { id: string; text: string; points: number }[];
  knows: string[];
  killer: boolean;
  /** The killer's true account; only on the killer's own sheet. */
  killerTruth: string | null;
}

/** Something handed out, as its receiver sees it. */
export interface MysteryItem {
  /** Stable for the game: use it to remember what's been read. */
  id: string;
  kind: 'clue' | 'direction';
  act: number;
  text: string;
  /** When it reached this phone as a fallback: the name of the character it was written for. */
  insteadOf: string | null;
}

/** A passage read aloud: the intro, an act's narration, or a reveal step. */
export interface Passage {
  key: string;
  title: string;
  text: string;
}

export interface MysteryRoomView {
  kind: 'mystery';
  code: string;
  phase: MysteryPhase;
  /** Where the game is, as the host's Next sends it back (see `stageOf`). */
  stage: string;
  /** Identifies this playthrough, e.g. for a phone to remember which items it has read. */
  gameId: string | null;
  settings: MysterySettings;
  hostName: string | null;
  players: { id: PlayerId; name: string; connected: boolean; absent: boolean; isHost: boolean; part: CharacterId | null }[];
  /** Every story, for the lobby. */
  stories: StoryCard[];
  /** The chosen story's public side, or null. */
  story: (StoryCard & { intro: string; victim: { name: string; description: string }; detective: { name: string; brief: string }; acts: string[] }) | null;
  /** The characters played (in the lobby: to be played), with who plays them. */
  cast: CastMember[];
  act: number;
  actStartedAt: number | null;
  /** The passage for now: what the TV shows and reads aloud. */
  narration: Passage | null;
  /** The intro and every act's narration so far, oldest first. */
  chapters: Passage[];
  /** Public evidence so far, newest first. */
  evidence: MysteryItem[];
  /** Counts only: never who. */
  progress: { ready: number; accused: number; reported: number; of: number; characters: number };
  you: {
    id: PlayerId;
    name: string;
    isHost: boolean;
    /** What you are this game. A narrating host, or someone who arrives as it ends, may have no part. */
    part: 'character' | 'detective' | 'none';
    sheet: CharacterSheet | null;
    /** Your private clues and directions, newest first. */
    inbox: MysteryItem[];
    ready: boolean;
    accused: CharacterId | null;
    report: MysteryReport | null;
    /** The host's script: what to read aloud now, the story's stage notes (host narration only) and the next step. */
    script: { passage: Passage | null; notes: string | null; clues: string[]; next: string | null } | null;
  } | null;
  /** From the reveal on. */
  reveal: {
    step: number;
    total: number;
    /** The steps read so far. */
    steps: string[];
    /** Once every step is read: the killer, how and why, and every character's secrets with what their player reported. */
    solution: { killer: CharacterId; how: string; why: string } | null;
    secrets: { character: CharacterId; name: string; playerName: string | null; killer: boolean; secrets: { text: string; weight: number; kept: boolean | null }[] }[] | null;
  } | null;
  /** On the final screen: everyone's points and who accused whom. */
  scores: (MysteryScore & { partName: string; accusedName: string | null })[] | null;
  cue: MysteryRoom['cue'];
  rejoinCodes: { code: string; name: string }[] | null;
  tvConnected: boolean;
}

export const storyCard = (s: Story): StoryCard => ({
  id: s.id,
  title: s.title,
  tagline: s.tagline,
  tone: s.tone,
  setting: s.setting,
  minPlayers: s.minPlayers,
  maxPlayers: s.maxPlayers,
});

function itemText(story: Story, d: Delivery): string {
  if (d.kind === 'clue') return story.clues.find((c) => c.id === d.ref)?.text ?? '';
  const [, act, index] = d.ref.split(':');
  return story.acts[Number(act) - 1]?.directions[Number(index)]?.text ?? '';
}

/**
 * The deliveries that pass `keep`, newest first, as their receivers see them. Their ids are their places in the
 * game's list of deliveries: stable for the game, and saying nothing about the story (a clue's own id might).
 */
function items(story: Story, deliveries: Delivery[], keep: (d: Delivery) => boolean): MysteryItem[] {
  const charName = (id: CharacterId | undefined) => (id ? story.characters.find((c) => c.id === id)?.name ?? null : null);
  return deliveries
    .map((d, i) => ({ d, i }))
    .filter(({ d }) => keep(d))
    .reverse()
    .map(({ d, i }) => ({ id: `d${i}`, kind: d.kind, act: d.act, text: itemText(story, d), insteadOf: charName(d.insteadOf) }));
}

/** The passage read aloud at this point of the game, if any. */
function passageNow(room: MysteryRoom, story: Story): Passage | null {
  if (room.phase === 'intro') return { key: 'intro', title: story.title, text: story.intro };
  if (room.phase === 'act') {
    const act = story.acts[room.act - 1]!;
    return { key: `act:${room.act}`, title: `Act ${room.act}: ${act.title}`, text: act.narration };
  }
  if (room.phase === 'reveal' && room.revealStep < story.solution.reveal.length) {
    return { key: `reveal:${room.revealStep}`, title: 'The reveal', text: story.solution.reveal[room.revealStep]! };
  }
  return null;
}

const NEXT_LABEL: Record<string, string> = {
  briefing: 'Start the intro',
  intro: 'Start act 1',
  'act:1': 'Start act 2',
  'act:2': 'Start act 3',
  'act:3': 'Call for the accusation',
  accusation: 'Close the accusation',
  report: 'Start the reveal',
};

function nextLabel(room: MysteryRoom, story: Story): string | null {
  if (room.phase === 'reveal') return room.revealStep < story.solution.reveal.length ? 'Next' : 'Show the scores';
  return NEXT_LABEL[stageOf(room)] ?? null;
}

export function viewMystery(room: MysteryRoom, viewer: PlayerId | 'tv', library: readonly Story[] = STORIES): MysteryRoomView {
  const me = viewer === 'tv' ? undefined : room.members.find((m) => m.id === viewer);
  const story = storyById(room.settings.story, library);
  const started = room.phase !== 'lobby';
  const played = playedCharacters(room);
  const playerOf = (character: CharacterId) =>
    Object.entries(room.casting).find(([id, c]) => c === character && !isKicked(room, id) && room.members.some((m) => m.id === id))?.[0] ?? null;

  const castCharacters = story ? (started ? castIds(room) : [...new Set(Object.values(room.casting))].filter((c) => c !== DETECTIVE)) : [];
  const cast: CastMember[] = story
    ? story.characters
        .filter((c) => castCharacters.includes(c.id))
        .map((c) => {
          const player = started ? (played.has(c.id) ? playerOf(c.id) : null) : (Object.entries(room.casting).find(([, x]) => x === c.id)?.[0] ?? null);
          return { id: c.id, name: c.name, role: c.role, pronouns: c.pronouns, publicBio: c.publicBio, player, playerName: player ? nameOf(room, player) : null };
        })
    : [];

  const chapters: Passage[] = [];
  if (story && started && room.phase !== 'briefing') {
    chapters.push({ key: 'intro', title: story.title, text: story.intro });
    for (let a = 1; a <= room.act; a++) chapters.push({ key: `act:${a}`, title: `Act ${a}: ${story.acts[a - 1]!.title}`, text: story.acts[a - 1]!.narration });
  }

  const myPart = me ? room.casting[me.id] : undefined;
  const myCharacter = story && me && myPart && myPart !== DETECTIVE && started && !isKicked(room, me.id) ? story.characters.find((c) => c.id === myPart) : undefined;
  const isHost = !!me && me.id === room.hostId;
  const narration = story && started ? passageNow(room, story) : null;

  const finalStep = !!story && ((room.phase === 'reveal' && room.revealStep >= story.solution.reveal.length) || room.phase === 'scores');
  const participants = presentParticipants(room);
  const characters = presentCharacters(room);

  return {
    kind: 'mystery',
    code: room.code,
    phase: room.phase,
    stage: stageOf(room),
    gameId: started ? room.gameId ?? null : null,
    settings: room.settings,
    hostName: room.hostId ? nameOf(room, room.hostId) : null,
    players: room.members.map((m) => ({
      id: m.id,
      name: m.name,
      connected: m.connected,
      absent: m.absent,
      isHost: m.id === room.hostId,
      part: isKicked(room, m.id) ? null : room.casting[m.id] ?? null,
    })),
    stories: library.map(storyCard),
    story: story
      ? {
          ...storyCard(story),
          intro: story.intro,
          victim: { name: story.victim.name, description: story.victim.description },
          detective: { name: story.detectiveRole.name, brief: story.detectiveRole.brief },
          acts: story.acts.map((a) => a.title),
        }
      : null,
    cast,
    act: room.act,
    actStartedAt: room.phase === 'act' ? room.actStartedAt : null,
    narration,
    chapters,
    evidence: story && started ? items(story, room.deliveries, (d) => d.to === 'public') : [],
    progress: {
      ready: participants.filter((id) => room.ready.includes(id)).length,
      accused: participants.filter((id) => room.accusations[id] !== undefined).length,
      reported: characters.filter((id) => room.reports[id]?.done).length,
      of: participants.length,
      characters: characters.length,
    },
    you: me
      ? {
          id: me.id,
          name: me.name,
          isHost,
          part: myPart === undefined || isKicked(room, me.id) ? 'none' : myPart === DETECTIVE ? 'detective' : 'character',
          sheet: myCharacter
            ? {
                id: myCharacter.id,
                name: myCharacter.name,
                role: myCharacter.role,
                pronouns: myCharacter.pronouns,
                costume: myCharacter.costume,
                publicBio: myCharacter.publicBio,
                backstory: myCharacter.backstory,
                secrets: myCharacter.secrets.map((s) => ({ id: s.id, text: s.text, weight: s.weight })),
                goals: myCharacter.goals.map((g) => ({ id: g.id, text: g.text, points: g.points })),
                knows: [...myCharacter.knows],
                killer: !!myCharacter.killer,
                killerTruth: myCharacter.killer ? myCharacter.killerTruth ?? null : null,
              }
            : null,
          inbox: story && myCharacter && !isKicked(room, me.id) ? items(story, room.deliveries, (d) => d.to === myCharacter.id) : [],
          ready: room.ready.includes(me.id),
          accused: room.accusations[me.id] ?? null,
          report: room.reports[me.id] ?? null,
          script:
            isHost && story && started
              ? {
                  passage: narration,
                  notes: room.settings.narration === 'host' && room.phase === 'act' ? story.acts[room.act - 1]!.hostNotes ?? null : null,
                  clues:
                    room.phase === 'act' || room.phase === 'briefing' || room.phase === 'intro'
                      ? items(story, room.deliveries, (d) => d.to === 'public' && d.act === room.act).reverse().map((i) => i.text)
                      : [],
                  next: nextLabel(room, story),
                }
              : null,
        }
      : null,
    reveal:
      story && (room.phase === 'reveal' || room.phase === 'scores')
        ? {
            step: room.phase === 'scores' ? story.solution.reveal.length : room.revealStep,
            total: story.solution.reveal.length,
            steps: story.solution.reveal.slice(0, room.phase === 'scores' ? undefined : room.revealStep + 1),
            solution: finalStep ? { killer: story.solution.killer, how: story.solution.how, why: story.solution.why } : null,
            secrets: finalStep
              ? story.characters
                  .filter((c) => castIds(room).includes(c.id))
                  .map((c) => {
                    const player = playerOf(c.id);
                    const report = player ? room.reports[player] : undefined;
                    return {
                      character: c.id,
                      name: c.name,
                      playerName: player ? nameOf(room, player) : null,
                      killer: !!c.killer,
                      secrets: c.secrets.map((s) => ({ text: s.text, weight: s.weight, kept: report ? report.secrets.includes(s.id) : null })),
                    };
                  })
              : null,
          }
        : null,
    scores:
      story && room.phase === 'scores'
        ? scoresOf(room, story).map((row) => ({
            ...row,
            partName: row.part === DETECTIVE ? story.detectiveRole.name : story.characters.find((c) => c.id === row.part)?.name ?? '?',
            accusedName: row.accused ? story.characters.find((c) => c.id === row.accused)?.name ?? '?' : null,
          }))
        : null,
    cue: room.cue,
    rejoinCodes: isHost ? Object.entries(room.rejoinCodes).map(([code, id]) => ({ code, name: nameOf(room, id) })) : null,
    tvConnected: room.tvConnected,
  };
}
