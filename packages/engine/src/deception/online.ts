import { canStandIn, chooseHost, forgetOwner, handOverHost, hostIsBack, HOST_GRACE_MS, peopleOf, tickHost, type Env, type Member, type RoomPeople } from '../mafia/online';
import { banMember, BANNED_MESSAGE, isBanned, leaveGame, offlinePlayers, takeOut, unban } from '../core/people';
import { CAUSE, CLUES, LOCATIONS, MEANS, SCENES, type SceneTile } from './cards';

type Id = string;
export type Role = 'scientist' | 'murderer' | 'accomplice' | 'witness' | 'investigator';
export type Side = 'investigators' | 'murderer' | 'abandoned';
export interface Hand { clues: string[]; means: string[]; }
export interface TileInPlay { tile: SceneTile; bullet: number | null; }
export interface DeceptionRoom extends RoomPeople {
  kind: 'deception';
  phase: 'lobby' | 'crime' | 'evidence' | 'presentation' | 'reversal' | 'over';
  tutorial: number | null;
  settings: { accomplice: boolean; witness: boolean; cards: 3 | 4 | 5 };
  roles: Record<Id, Role>;
  hands: Record<Id, Hand>;
  solution: { clue: number; means: number } | null;
  round: number;
  tiles: TileInPlay[];
  freshTile: number | null;
  deck: SceneTile[];
  nextSpeaker: number;
  badges: Id[];
  winner: Side | null;
  gameId?: string | null;
  startedAt?: number | null;
  recorded?: string | null;
  cue: { seq: number; id: string } | null;
}

export type DeceptionCommand =
  | { type: 'leave'; successor?: Id }
  | { type: 'configure'; settings: Partial<DeceptionRoom['settings']> }
  | { type: 'tutorial'; index: number | null }
  | { type: 'start' }
  | { type: 'crime'; clue: number; means: number }
  | { type: 'bullet'; tile: number; option: number }
  | { type: 'next'; discard?: number }
  | { type: 'solve'; player: Id; clue: number; means: number }
  | { type: 'reversal'; player: Id }
  | { type: 'admin'; action: { kind: 'kick' | 'ban' | 'unban' | 'transferHost'; player: Id } | { kind: 'end' | 'lobby' } };

const player = (room: DeceptionRoom, id: Id) => room.members.find((m) => m.id === id);
const murderer = (room: DeceptionRoom) => Object.keys(room.roles).find((id) => room.roles[id] === 'murderer');
const scientist = (room: DeceptionRoom) => Object.keys(room.roles).find((id) => room.roles[id] === 'scientist');
const witness = (room: DeceptionRoom) => Object.keys(room.roles).find((id) => room.roles[id] === 'witness');
const accomplice = (room: DeceptionRoom) => Object.keys(room.roles).find((id) => room.roles[id] === 'accomplice');
const active = (room: DeceptionRoom, id: Id) => !!room.roles[id] && !!player(room, id) && !player(room, id)!.absent;
const canStillSolve = (room: DeceptionRoom) => room.badges.some((id) =>
  active(room, id) && !['murderer', 'accomplice'].includes(room.roles[id]!));

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}
function cue(room: DeceptionRoom, id: string) {
  room.cue = { seq: (room.cue?.seq ?? 0) + 1, id };
}

export function createDeceptionRoom(code: string, now: number): DeceptionRoom {
  return {
    kind: 'deception', code, createdAt: now, members: [], hostId: null, hostLostAt: null, tvConnected: false,
    phase: 'lobby', tutorial: null, settings: { accomplice: false, witness: false, cards: 4 }, roles: {}, hands: {},
    solution: null, round: 0, tiles: [], freshTile: null, deck: [], nextSpeaker: 0, badges: [], winner: null, cue: null,
    gameId: null, startedAt: null, recorded: null,
  };
}

export function deceptionRoomWithPeople(previous: RoomPeople): DeceptionRoom | string {
  const carried = peopleOf(previous);
  if (carried.members.length > 12) return 'This game takes at most 12 players';
  return Object.assign(createDeceptionRoom(previous.code, previous.createdAt), carried);
}

export function joinDeception(room: DeceptionRoom, name: string, env: Env): Member | string {
  const clean = name.trim().slice(0, 20);
  if (!clean) return 'Enter a name';
  if (isBanned(room, { name: clean })) return BANNED_MESSAGE;
  if (room.members.some((m) => m.name.toLowerCase() === clean.toLowerCase())) return 'That name is taken';
  if (room.members.length >= 12) return 'The room is full';
  const member: Member = {
    id: env.id(), token: env.id(), name: clean, connected: true, lastSeen: env.now,
    absent: room.phase !== 'lobby', ...(room.phase !== 'lobby' ? { out: 'watching' as const } : {}),
  };
  room.members.push(member);
  if (!room.hostId) chooseHost(room, member, env.now);
  return member;
}

export function setDeceptionConnected(room: DeceptionRoom, id: Id, on: boolean, now: number) {
  const member = player(room, id);
  if (!member) return;
  member.connected = on;
  member.lastSeen = now;
  if (!on) {
    if (id === room.hostId) room.hostLostAt = now;
  } else {
    if (member.absent && !member.out) member.absent = false;
    hostIsBack(room, member);
  }
}

export const deceptionOffline = (room: DeceptionRoom) =>
  room.phase === 'lobby' || room.phase === 'over' ? [] : offlinePlayers(room, (m) => !!room.roles[m.id]);

function reset(room: DeceptionRoom) {
  room.phase = 'lobby';
  room.gameId = null; room.startedAt = null; room.recorded = null;
  room.tutorial = null;
  room.roles = {};
  room.hands = {};
  room.solution = null;
  room.round = 0;
  room.tiles = [];
  room.freshTile = null;
  room.deck = [];
  room.badges = [];
  room.winner = null;
  room.members = peopleOf(room).members;
}

function finish(room: DeceptionRoom, winner: Side) {
  room.phase = 'over';
  room.winner = winner;
  cue(room, winner);
}

export function applyDeception(room: DeceptionRoom, id: Id, raw: DeceptionCommand, env: Env): string | null {
  if (!raw || typeof raw !== 'object' || typeof raw.type !== 'string') return 'Unknown action';
  const me = player(room, id);
  if (!me || me.absent) return 'You are watching this game';
  const host = id === room.hostId;
  const isScientist = id === scientist(room);
  switch (raw.type) {
    case 'tutorial':
      if (!host || room.phase !== 'lobby') return 'Only the host can show the rules before the game';
      if (raw.index !== null && (!Number.isInteger(raw.index) || raw.index < 0 || raw.index > 5))
        return 'Pick a rules slide';
      room.tutorial = raw.index;
      return null;
    case 'configure': {
      if (!host || room.phase !== 'lobby') return 'Only the host can change setup';
      const s = raw.settings;
      if (!s || typeof s !== 'object') return 'Invalid setup';
      if (s.accomplice !== undefined && typeof s.accomplice !== 'boolean') return 'Invalid setup';
      if (s.witness !== undefined && typeof s.witness !== 'boolean') return 'Invalid setup';
      if (s.cards !== undefined && !([3, 4, 5] as unknown[]).includes(s.cards)) return 'Invalid card count';
      room.settings = {
        accomplice: s.accomplice ?? room.settings.accomplice,
        witness: s.witness ?? room.settings.witness,
        cards: s.cards ?? room.settings.cards,
      };
      if (!room.settings.accomplice) room.settings.witness = false;
      return null;
    }
    case 'start': {
      if (!host || room.phase !== 'lobby') return 'Only the host can start';
      const players = room.members.filter((m) => !m.absent);
      if (players.length < 4 || players.length > 12) return 'Need 4-12 players';
      if (room.settings.accomplice && players.length < 6) return 'Accomplice needs 6 players';
      if (room.settings.witness && !room.settings.accomplice) return 'Witness needs an accomplice';
      // The host runs the room, and acts as the silent Forensic Scientist.
      room.ownerId = id;
      room.gameId = env.id(); room.startedAt = env.now; room.recorded = null;
      const remaining = shuffle(players.filter((m) => m.id !== id), env.random);
      room.roles = Object.fromEntries(players.map((m) => [m.id, 'investigator' as Role]));
      room.roles[id] = 'scientist';
      room.roles[remaining[0]!.id] = 'murderer';
      if (room.settings.accomplice) room.roles[remaining[1]!.id] = 'accomplice';
      if (room.settings.witness) room.roles[remaining[2]!.id] = 'witness';
      const n = room.settings.cards;
      const clues = shuffle(CLUES, env.random);
      const means = shuffle(MEANS, env.random);
      room.hands = Object.fromEntries(players.filter((m) => m.id !== id).map((m, i) =>
        [m.id, { clues: clues.slice(i * n, (i + 1) * n), means: means.slice(i * n, (i + 1) * n) }]));
      room.badges = players.filter((m) => m.id !== id).map((m) => m.id);
      room.deck = shuffle(SCENES, env.random);
      const location = shuffle(LOCATIONS, env.random)[0]!;
      room.tiles = [CAUSE, location, ...room.deck.splice(0, 4)].map((tile) => ({ tile, bullet: null }));
      room.solution = null;
      room.round = 1;
      room.freshTile = null;
      room.nextSpeaker = 0;
      room.phase = 'crime';
      room.tutorial = null;
      cue(room, 'closeEyes');
      return null;
    }
    case 'crime': {
      if (room.phase !== 'crime' || id !== murderer(room)) return 'Only the murderer chooses the crime';
      const hand = room.hands[id];
      if (!hand || !Number.isInteger(raw.clue) || !Number.isInteger(raw.means) ||
          raw.clue < 0 || raw.clue >= hand.clues.length || raw.means < 0 || raw.means >= hand.means.length)
        return 'Pick one clue and one means from your cards';
      room.solution = { clue: raw.clue, means: raw.means };
      room.phase = 'evidence';
      cue(room, 'discuss');
      return null;
    }
    case 'bullet': {
      if (!isScientist || room.phase !== 'evidence') return 'Only the scientist places markers';
      const tile = room.tiles[raw.tile];
      if (!Number.isInteger(raw.tile) || !tile || !Number.isInteger(raw.option) ||
          raw.option < 0 || raw.option >= tile.tile.options.length) return 'Pick an option on a scene tile';
      if (room.round > 1 && raw.tile !== room.freshTile) return 'Only the new scene tile can be marked';
      tile.bullet = raw.option;
      return null;
    }
    case 'next': {
      if (!isScientist) return 'Only the scientist advances the round';
      if (room.phase === 'evidence') {
        if (room.tiles.some((t) => t.bullet === null)) return 'Place all six markers first';
        room.phase = 'presentation';
        const seat = room.members.findIndex((m) => m.id === scientist(room));
        room.nextSpeaker = (seat + 1) % room.members.length;
        for (let i = 0; i < room.members.length && room.members[room.nextSpeaker]?.absent; i++)
          room.nextSpeaker = (room.nextSpeaker + 1) % room.members.length;
        room.freshTile = null;
        cue(room, 'present');
        return null;
      }
      if (room.phase !== 'presentation') return 'Not now';
      // In-person presentations are spoken; the scientist advances after each speaker.
      for (let i = 0; i < room.members.length; i++) {
        const next = (room.nextSpeaker + 1) % room.members.length;
        const m = room.members[next]!;
        if (m.id === scientist(room)) {
          if (room.round === 3) {
            finish(room, 'murderer');
            return null;
          }
          const discard = raw.discard;
          if (discard === undefined || !Number.isInteger(discard) || discard < 2 || discard >= 6)
            return 'Choose an orange tile to replace';
          // This branch must not advance the speaker until a valid replacement is supplied.
          const replacement = room.deck.shift();
          if (!replacement) return 'No scene tiles remain';
          room.tiles[discard] = { tile: replacement, bullet: null };
          room.freshTile = discard;
          room.nextSpeaker = next;
          room.round++;
          room.phase = 'evidence';
          cue(room, 'newEvidence');
          return null;
        }
        room.nextSpeaker = next;
        if (!m.absent) return null;
      }
      return null;
    }
    case 'solve': {
      if (!['evidence', 'presentation'].includes(room.phase)) return 'Not now';
      if (id === scientist(room) || !room.badges.includes(id)) return 'You have no solve attempt left';
      if (raw.player === id || !active(room, raw.player) || raw.player === scientist(room))
        return 'Choose another player';
      const hand = room.hands[raw.player];
      if (!hand || !Number.isInteger(raw.clue) || !Number.isInteger(raw.means) ||
          raw.clue < 0 || raw.clue >= hand.clues.length || raw.means < 0 || raw.means >= hand.means.length)
        return 'Choose a clue and a means from the same player';
      room.badges = room.badges.filter((v) => v !== id);
      const yes = raw.player === murderer(room) && raw.clue === room.solution?.clue && raw.means === room.solution?.means;
      if (yes) {
        if (witness(room)) room.phase = 'reversal';
        else finish(room, 'investigators');
      } else if (!canStillSolve(room)) finish(room, 'murderer');
      cue(room, yes ? 'solved' : 'wrong');
      return null;
    }
    case 'reversal': {
      if (room.phase !== 'reversal' || ![murderer(room), accomplice(room)].includes(id))
        return 'Only the culprits make the final guess';
      if (!active(room, raw.player) || [murderer(room), accomplice(room), scientist(room)].includes(raw.player))
        return 'Choose a possible witness';
      finish(room, raw.player === witness(room) ? 'murderer' : 'investigators');
      return null;
    }
    case 'leave': {
      const next = raw.successor ? player(room, raw.successor) : room.members.find((m) => m.id !== id && m.connected && !m.absent);
      if (isScientist && room.phase !== 'lobby' && room.phase !== 'over') return 'The scientist must finish this game before leaving';
      if (host && next?.id === id) return 'Pick another host';
      if (room.phase === 'lobby' || room.phase === 'over') room.members = room.members.filter((m) => m.id !== id);
      else leaveGame(me, env);
      if (id === murderer(room) && room.phase !== 'lobby' && room.phase !== 'over') finish(room, 'investigators');
      if (id === witness(room) && room.phase === 'reversal') finish(room, 'investigators');
      if ((room.phase === 'evidence' || room.phase === 'presentation') && !canStillSolve(room))
        finish(room, 'murderer');
      if (host) handOverHost(room, next, env.now);
      forgetOwner(room, id);
      return null;
    }
    case 'admin': {
      if (!host) return 'Only the host can do that';
      const a = raw.action;
      if (!a || typeof a !== 'object') return 'Unknown action';
      if (room.phase !== 'lobby' && room.phase !== 'over' && !isScientist && a.kind !== 'lobby')
        return 'Only the original scientist can control this game';
      if (a.kind === 'end') {
        if (room.phase === 'lobby' || room.phase === 'over') return 'Not now';
        finish(room, 'abandoned');
        return null;
      }
      if (a.kind === 'lobby') {
        reset(room);
        return null;
      }
      if (!('player' in a)) return 'Unknown action';
      const target = player(room, a.player);
      if (a.kind === 'unban') return unban(room, a.player) ? null : 'Not banned';
      if (!target || target.id === id) return 'Pick another player';
      if (a.kind === 'transferHost') {
        if (room.phase !== 'lobby' && room.phase !== 'over') return 'Finish this game before changing scientist';
        if (target.absent || target.bot) return 'Pick a player in the game';
        handOverHost(room, target, env.now);
        return null;
      }
      if (a.kind !== 'kick' && a.kind !== 'ban') return 'Unknown action';
      forgetOwner(room, target.id);
      if (a.kind === 'ban') banMember(room, target, env);
      if (room.phase === 'lobby' || room.phase === 'over') room.members = room.members.filter((m) => m.id !== target.id);
      else if (a.kind === 'kick') takeOut(target, 'kicked');
      if (target.id === murderer(room) && room.phase !== 'lobby' && room.phase !== 'over') {
        finish(room, 'investigators');
        return null;
      }
      if (target.id === witness(room) && room.phase === 'reversal') {
        finish(room, 'investigators');
        return null;
      }
      // Finish when no investigator still in the game can solve.
      if (room.phase !== 'lobby' && room.phase !== 'over' && room.phase !== 'reversal' && !canStillSolve(room))
        finish(room, 'murderer');
      return null;
    }
    default: return 'Unknown action';
  }
}

export function tickDeception(room: DeceptionRoom, env: Env): boolean {
  return tickHost(room, env.now) !== null;
}
export function deceptionNextAlarm(room: DeceptionRoom): number | null {
  return room.hostLostAt !== null && canStandIn(room) ? room.hostLostAt + HOST_GRACE_MS : null;
}

/** Construct a fresh view for each socket. The TV and watchers never receive hidden roles or the answer. */
export function viewDeception(room: DeceptionRoom, viewer: Id | 'tv') {
  const me = viewer === 'tv' ? undefined : player(room, viewer);
  const playing = me && !me.absent && !!room.roles[me.id];
  const role = playing ? room.roles[me.id] : undefined;
  const closed = room.phase === 'over';
  const culprit = murderer(room);
  const solution = culprit && room.solution ? {
    player: culprit, clue: room.hands[culprit]?.clues[room.solution.clue],
    means: room.hands[culprit]?.means[room.solution.means],
  } : null;
  return {
    kind: 'deception' as const, code: room.code, phase: room.phase, tutorial: room.tutorial, round: room.round,
    players: room.members.map((m) => ({ id: m.id, name: m.name, connected: m.connected, absent: m.absent, out: m.out,
      isHost: m.id === room.hostId, hand: room.phase === 'lobby' ? null : room.hands[m.id] ?? null,
      badge: room.badges.includes(m.id) })),
    you: me ? { id: me.id, name: me.name, isHost: me.id === room.hostId, out: me.out, role } : null,
    settings: room.settings, tiles: room.tiles, freshTile: room.freshTile,
    nextSpeaker: room.members[room.nextSpeaker]?.id ?? null,
    // The murderer and accomplice know the answer. The witness sees the two culprits but not which is which.
    solution: closed || role === 'scientist' || role === 'murderer' || role === 'accomplice' ? solution : null,
    suspects: closed || role === 'scientist' || role === 'murderer' || role === 'accomplice'
      ? [culprit, accomplice(room)].filter((v): v is string => !!v)
      : role === 'witness' ? [culprit, accomplice(room)].filter((v): v is string => !!v).sort() : [],
    roles: closed ? room.roles : undefined,
    winner: room.winner, cue: room.cue, tvConnected: room.tvConnected,
  };
}

