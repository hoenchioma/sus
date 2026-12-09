// A human Storyteller adjudicates abilities. The engine keeps secret roles, night order, nominations, votes and
// public life state; it never guesses whether a poisoned ability works or a character registers differently.
import { canStandIn, chooseHost, forgetOwner, handOverHost, hostIsBack, HOST_GRACE_MS, peopleOf, tickHost, type Env, type Member, type RoomPeople } from '../mafia/online';
import { banMember, BANNED_MESSAGE, isBanned, leaveGame, offlinePlayers, takeOut, unban } from '../core/people';
import { distribution, SCRIPTS, type RoleType, type ScriptId } from './scripts';

type Id = string;
type Team = 'good' | 'evil';
interface Seat { role: string; shown: string; team: Team; alive: boolean; deadVote: boolean; note: string; }
interface Nomination { by: Id; target: Id; yes: Id[]; }
interface Ballot { by: Id; target: Id; votes: number; }
export interface ClocktowerRoom extends RoomPeople {
  kind: 'clocktower';
  phase: 'lobby' | 'night' | 'day' | 'over';
  tutorial: number | null;
  script: ScriptId;
  selected: string[];
  /** Some characters modify the Outsider count; the Storyteller chooses the resulting legal bag. */
  outsiderAdjustment: number;
  seats: Record<Id, Seat>;
  storytellerId: Id | null;
  bluffs: string[];
  lunaticInfo: Record<Id, { evilTeam: Id[]; bluffs: string[] }>;
  night: number;
  day: number;
  wake: number;
  queue: string[];
  choices: Record<Id, Id[]>;
  messages: Record<Id, string>;
  nomination: Nomination | null;
  nominated: Id[];
  nominators: Id[];
  ballots: Ballot[];
  marked: Id | null;
  high: number;
  winner: Team | null;
  gameId?: string | null;
  startedAt?: number | null;
  recorded?: string | null;
  cue: { seq: number; id: string } | null;
}

export type ClocktowerCommand =
  | { type: 'leave'; successor?: Id }
  | { type: 'configure'; script?: ScriptId; selected?: string[]; outsiderAdjustment?: number }
  | { type: 'tutorial'; index: number | null }
  | { type: 'start' }
  | { type: 'choose'; targets: Id[] }
  | { type: 'nominate'; player: Id }
  | { type: 'vote'; yes: boolean }
  | { type: 'admin'; action:
      | { kind: 'nextWake' | 'dawn' | 'nextNight' | 'closeVote' | 'closeDay' | 'lobby' }
      | { kind: 'message'; player: Id; text: string }
      | { kind: 'life'; player: Id; alive: boolean }
      | { kind: 'role'; player: Id; role: string; shown?: string; team?: Team }
      | { kind: 'note'; player: Id; text: string }
      | { kind: 'nominate'; by: Id; player: Id }
      | { kind: 'end'; winner: Team }
      | { kind: 'kick' | 'ban' | 'unban' | 'transferHost'; player: Id }
    };

const validScript = (id: string): id is ScriptId => Object.prototype.hasOwnProperty.call(SCRIPTS, id);
const roleDef = (room: ClocktowerRoom, id: string) => SCRIPTS[room.script].roles.find((r) => r.id === id);
const player = (room: ClocktowerRoom, id: Id) => room.members.find((m) => m.id === id);
const playing = (room: ClocktowerRoom, id: Id) => !!room.seats[id] && !player(room, id)?.absent;
const town = (room: ClocktowerRoom) => room.members.filter((m) => m.id !== room.hostId && !m.absent);
const roleCount = (selected: string[], room: ClocktowerRoom, kind: RoleType) =>
  selected.filter((id) => roleDef(room, id)?.type === kind).length;
const isId = (room: ClocktowerRoom, id: Id) => !!player(room, id);

function shuffle<T>(items: T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
function cue(room: ClocktowerRoom, id: string) {
  room.cue = { seq: (room.cue?.seq ?? 0) + 1, id };
}
function queueFor(room: ClocktowerRoom) {
  const order = room.night === 1 ? SCRIPTS[room.script].first : SCRIPTS[room.script].later;
  return order.filter((id) => Object.values(room.seats).some((seat) =>
    seat.alive && (seat.role === id || (seat.role === 'drunk' && seat.shown === id))));
}
function suggested(room: ClocktowerRoom) {
  const n = town(room).length;
  const counts = distribution(Math.max(5, Math.min(15, n)));
  return (['demon', 'minion', 'outsider', 'townsfolk'] as RoleType[])
    .flatMap((kind) => SCRIPTS[room.script].roles.filter((r) => r.type === kind).slice(0, counts[kind]).map((r) => r.id));
}
function reconcileSelection(room: ClocktowerRoom) {
  const n = Math.max(5, Math.min(15, town(room).length));
  const base = distribution(n);
  const wanted = { ...base, townsfolk: base.townsfolk - room.outsiderAdjustment,
    outsider: base.outsider + room.outsiderAdjustment };
  const selected = [...room.selected];
  for (const type of ['demon', 'minion', 'outsider', 'townsfolk'] as RoleType[]) {
    while (selected.filter((id) => roleDef(room, id)?.type === type).length > wanted[type]) {
      const index = selected.findLastIndex((id) => roleDef(room, id)?.type === type);
      if (index < 0) break;
      selected.splice(index, 1);
    }
    for (const role of SCRIPTS[room.script].roles.filter((r) => r.type === type)) {
      if (selected.filter((id) => roleDef(room, id)?.type === type).length >= wanted[type]) break;
      if (!selected.includes(role.id)) selected.push(role.id);
    }
  }
  room.selected = selected;
}
function fakeLunaticInfo(room: ClocktowerRoom, id: Id, random: () => number) {
  const minions = Object.values(room.seats).filter((s) => roleDef(room, s.role)?.type === 'minion').length;
  return {
    evilTeam: shuffle(room.members.filter((m) => m.id !== id && room.seats[m.id]?.team === 'good')
      .map((m) => m.id), random).slice(0, minions),
    bluffs: shuffle(SCRIPTS[room.script].roles.filter((r) =>
      (r.type === 'townsfolk' || r.type === 'outsider') && !room.selected.includes(r.id))
      .map((r) => r.id), random).slice(0, 3),
  };
}

export function createClocktowerRoom(code: string, now: number): ClocktowerRoom {
  return {
    kind: 'clocktower', code, createdAt: now, members: [], hostId: null, hostLostAt: null, tvConnected: false,
    phase: 'lobby', tutorial: null, script: 'troubleBrewing', selected: [], outsiderAdjustment: 0, seats: {}, storytellerId: null,
    bluffs: [], lunaticInfo: {}, night: 0,
    day: 0, wake: 0, queue: [], choices: {}, messages: {}, nomination: null, nominated: [], nominators: [],
    ballots: [], marked: null, high: 0, winner: null, cue: null,
    gameId: null, startedAt: null, recorded: null,
  };
}
export function clocktowerRoomWithPeople(previous: RoomPeople): ClocktowerRoom {
  const room = createClocktowerRoom(previous.code, previous.createdAt);
  Object.assign(room, peopleOf(previous));
  return room;
}
export function joinClocktower(room: ClocktowerRoom, name: string, env: Env): Member | string {
  const clean = name.trim().slice(0, 20);
  if (!clean) return 'Enter a name';
  if (isBanned(room, { name: clean })) return BANNED_MESSAGE;
  if (room.members.some((m) => m.name.toLowerCase() === clean.toLowerCase())) return 'That name is taken';
  if (room.members.length >= 16) return 'The room is full';
  const m: Member = { id: env.id(), token: env.id(), name: clean, connected: true, lastSeen: env.now,
    absent: room.phase !== 'lobby', ...(room.phase !== 'lobby' ? { out: 'watching' as const } : {}) };
  room.members.push(m);
  if (!room.hostId) chooseHost(room, m, env.now);
  if (room.phase === 'lobby') reconcileSelection(room);
  return m;
}
export function setClocktowerConnected(room: ClocktowerRoom, id: Id, on: boolean, now: number) {
  const m = player(room, id);
  if (!m) return;
  m.connected = on;
  m.lastSeen = now;
  if (!on) {
    if (id === room.hostId) room.hostLostAt = now;
  } else {
    if (m.absent && !m.out) m.absent = false;
    hostIsBack(room, m);
  }
}
export const clocktowerOffline = (room: ClocktowerRoom) =>
  room.phase === 'lobby' || room.phase === 'over' ? [] : offlinePlayers(room, (m) => !!room.seats[m.id]);
// A player may not inherit the Grimoire during a game just because the Storyteller's phone goes quiet.
export const clocktowerNextAlarm = (room: ClocktowerRoom) =>
  room.hostLostAt !== null && canStandIn(room)
    ? room.hostLostAt + HOST_GRACE_MS : null;
export const tickClocktower = (room: ClocktowerRoom, env: Env) => tickHost(room, env.now) !== null;

function startNight(room: ClocktowerRoom) {
  room.night++;
  room.phase = 'night';
  room.queue = queueFor(room);
  room.wake = 0;
  room.choices = {};
  room.messages = {};
  cue(room, 'night');
}
function nominate(room: ClocktowerRoom, by: Id, target: Id): string | null {
  if (room.phase !== 'day' || room.nomination) return 'Not during a vote';
  if (!playing(room, by) || !room.seats[by]?.alive || room.nominators.includes(by)) return 'Nominator must be alive and unused today';
  if (!playing(room, target) || room.nominated.includes(target))
    return 'Nominee must be unused today';
  room.nominators.push(by);
  room.nominated.push(target);
  room.nomination = { by, target, yes: [] };
  cue(room, 'nomination');
  return null;
}
function reset(room: ClocktowerRoom) {
  room.phase = 'lobby'; room.gameId = null; room.startedAt = null; room.recorded = null;
  room.tutorial = null; room.seats = {}; room.storytellerId = null; room.bluffs = [];
  room.lunaticInfo = {}; room.outsiderAdjustment = 0; room.night = 0; room.day = 0; room.queue = [];
  room.choices = {}; room.messages = {}; room.nomination = null; room.ballots = [];
  room.marked = null; room.high = 0; room.winner = null;
  room.members = peopleOf(room).members;
  room.selected = suggested(room);
}

export function applyClocktower(room: ClocktowerRoom, id: Id, raw: ClocktowerCommand, env: Env): string | null {
  if (!raw || typeof raw !== 'object' || typeof raw.type !== 'string') return 'Unknown action';
  const me = player(room, id);
  if (!me || me.absent) return 'You are watching this game';
  const host = id === room.hostId;
  const storyteller = id === room.storytellerId;
  switch (raw.type) {
    case 'tutorial':
      if (!host || room.phase !== 'lobby') return 'Only the host can show the rules before the game';
      if (raw.index !== null && (!Number.isInteger(raw.index) || raw.index < 0 || raw.index > 5))
        return 'Pick a rules slide';
      room.tutorial = raw.index;
      return null;
    case 'configure': {
      if (!host || room.phase !== 'lobby') return 'Only the Storyteller changes setup';
      if (raw.script !== undefined) {
        if (!validScript(raw.script)) return 'Unknown script';
        room.script = raw.script;
        room.selected = suggested(room);
        room.outsiderAdjustment = 0;
      }
      if (raw.outsiderAdjustment !== undefined) {
        if (!Number.isInteger(raw.outsiderAdjustment) || Math.abs(raw.outsiderAdjustment) > 2)
          return 'Outsider adjustment must be between -2 and 2';
        room.outsiderAdjustment = raw.outsiderAdjustment;
        if (raw.selected === undefined) reconcileSelection(room);
      }
      if (raw.selected !== undefined) {
        if (!Array.isArray(raw.selected) || new Set(raw.selected).size !== raw.selected.length ||
            raw.selected.some((v) => typeof v !== 'string' || !roleDef(room, v))) return 'Pick unique roles from this script';
        room.selected = raw.selected;
      }
      return null;
    }
    case 'start': {
      if (!host || room.phase !== 'lobby') return 'Only the Storyteller can start';
      const members = town(room);
      const n = members.length;
      if (n < SCRIPTS[room.script].min || n > 15) return `Need ${SCRIPTS[room.script].min}-15 players plus a Storyteller`;
      const base = distribution(n), adjustment = room.outsiderAdjustment;
      if (room.selected.length !== n ||
          roleCount(room.selected, room, 'townsfolk') !== base.townsfolk - adjustment ||
          roleCount(room.selected, room, 'outsider') !== base.outsider + adjustment ||
          roleCount(room.selected, room, 'minion') !== base.minion ||
          roleCount(room.selected, room, 'demon') !== 1) return 'Role counts do not match the player count';
      const roles = shuffle(room.selected, env.random);
      room.storytellerId = id;
      room.ownerId = id;
      room.gameId = env.id(); room.startedAt = env.now; room.recorded = null;
      room.tutorial = null;
      room.bluffs = shuffle(SCRIPTS[room.script].roles.filter((r) =>
        (r.type === 'townsfolk' || r.type === 'outsider') && !room.selected.includes(r.id)).map((r) => r.id),
      env.random).slice(0, 3);
      room.seats = Object.fromEntries(members.map((m, i) => {
        const role = roles[i]!;
        const kind = roleDef(room, role)!.type;
        let shown = role;
        if (role === 'drunk') shown = shuffle(SCRIPTS[room.script].roles.filter((r) =>
          r.type === 'townsfolk' && !room.selected.includes(r.id) && !room.bluffs.includes(r.id)),
        env.random)[0]?.id ?? 'washerwoman';
        if (role === 'lunatic') shown = shuffle(SCRIPTS[room.script].roles.filter((r) => r.type === 'demon' &&
          !room.selected.includes(r.id)), env.random)[0]?.id ?? room.selected.find((r) => roleDef(room, r)?.type === 'demon')!;
        return [m.id, { role, shown, team: kind === 'minion' || kind === 'demon' ? 'evil' : 'good',
          alive: true, deadVote: true, note: '' } satisfies Seat];
      }));
      room.lunaticInfo = Object.fromEntries(Object.entries(room.seats).filter(([, seat]) => seat.role === 'lunatic')
        .map(([id]) => [id, fakeLunaticInfo(room, id, env.random)]));
      room.day = 0; room.night = 0; room.nominated = []; room.nominators = [];
      room.ballots = []; room.marked = null; room.high = 0; room.winner = null;
      startNight(room);
      return null;
    }
    case 'choose': {
      if (room.phase !== 'night' || !playing(room, id) ||
          (!room.seats[id]?.alive && !['ravenkeeper', 'moonchild'].includes(
            room.seats[id]?.role === 'drunk' ? room.seats[id]!.shown : room.seats[id]?.role ?? '')))
        return 'Not your night action';
      const current = room.queue[room.wake];
      if (!current || (room.seats[id]?.role !== current &&
          !(room.seats[id]?.role === 'drunk' && room.seats[id]?.shown === current)))
        return 'Wait for your character to wake';
      if (room.seats[id]?.role === 'lunatic' && room.night === 1 && room.seats[id]?.shown !== 'pukka')
        return 'Wait for your character to wake';
      if (!Array.isArray(raw.targets) || raw.targets.length > 3 ||
          raw.targets.some((v) => typeof v !== 'string' || !isId(room, v))) return 'Pick up to three players';
      room.choices[id] = [...raw.targets];
      return null;
    }
    case 'nominate': return nominate(room, id, raw.player);
    case 'vote': {
      if (room.phase !== 'day' || !room.nomination || !playing(room, id)) return 'Not during a vote';
      const seat = room.seats[id]!;
      if (!seat.alive && !seat.deadVote) return 'Your last vote was used';
      room.nomination.yes = room.nomination.yes.filter((v) => v !== id);
      if (raw.yes === true) room.nomination.yes.push(id);
      else if (raw.yes !== false) return 'Choose yes or no';
      return null;
    }
    case 'leave': {
      const next = raw.successor ? player(room, raw.successor) : room.members.find((m) => m.id !== id && m.connected && !m.absent);
      if (host && storyteller && room.phase !== 'lobby' && room.phase !== 'over')
        return 'The Storyteller must finish this game before leaving';
      if (room.phase === 'lobby' || room.phase === 'over') room.members = room.members.filter((m) => m.id !== id);
      else leaveGame(me, env);
      if (room.phase === 'lobby') reconcileSelection(room);
      if (host) handOverHost(room, next, env.now);
      forgetOwner(room, id);
      return null;
    }
    case 'admin': {
      if (!host) return 'Only the Storyteller can do that';
      const a = raw.action;
      if (!a || typeof a !== 'object') return 'Unknown action';
      if (!storyteller && room.phase !== 'lobby' && room.phase !== 'over' && a.kind !== 'lobby')
        return 'Only the original Storyteller can rule on this game';
      switch (a.kind) {
        case 'nextWake':
          if (room.phase !== 'night' || room.wake >= room.queue.length) return 'Night is ready for dawn';
          room.wake++;
          cue(room, 'wake');
          return null;
        case 'dawn':
          if (room.phase !== 'night') return 'Not night';
          room.phase = 'day'; room.day++; room.nomination = null; room.nominated = [];
          room.nominators = []; room.ballots = []; room.high = 0; room.marked = null;
          cue(room, 'dawn');
          return null;
        case 'nextNight':
          if (room.phase !== 'day' || room.nomination) return 'Close the vote first';
          startNight(room);
          return null;
        case 'nominate': return nominate(room, a.by, a.player);
        case 'closeVote': {
          if (room.phase !== 'day' || !room.nomination) return 'No nomination open';
          const nomination = room.nomination;
          const yes = nomination.yes.filter((v) => playing(room, v) &&
            (room.seats[v]?.alive || room.seats[v]?.deadVote));
          for (const id of yes) if (!room.seats[id]!.alive) room.seats[id]!.deadVote = false;
          const votes = yes.length;
          room.ballots.push({ by: nomination.by, target: nomination.target, votes });
          const alive = Object.entries(room.seats).filter(([id, seat]) => seat.alive && playing(room, id)).length;
          if (votes >= Math.ceil(alive / 2) && votes >= room.high) {
            room.marked = votes > room.high ? nomination.target : null;
            room.high = votes;
          }
          room.nomination = null;
          cue(room, 'vote');
          return null;
        }
        case 'closeDay': {
          if (room.phase !== 'day' || room.nomination) return 'Close the vote first';
          // The Storyteller applies the execution with Life; effects such as Pacifist, Saint and Evil Twin need a ruling.
          cue(room, 'execution');
          return null;
        }
        case 'message':
          if (!playing(room, a.player) || typeof a.text !== 'string' || a.text.length > 300)
            return 'Pick a player and a short message';
          room.messages[a.player] = a.text;
          return null;
        case 'note':
          if (!room.seats[a.player] || typeof a.text !== 'string' || a.text.length > 200)
            return 'Pick a player and a short note';
          room.seats[a.player]!.note = a.text;
          return null;
        case 'life':
          if (!room.seats[a.player] || typeof a.alive !== 'boolean') return 'Pick a player';
          room.seats[a.player]!.alive = a.alive;
          if (!a.alive) room.seats[a.player]!.deadVote = true;
          cue(room, a.alive ? 'revived' : 'death');
          return null;
        case 'role': {
          const def = roleDef(room, a.role);
          if (!room.seats[a.player] || !def || (a.team !== undefined && a.team !== 'good' && a.team !== 'evil'))
            return 'Pick a player and character from this script';
          if (a.shown !== undefined && !roleDef(room, a.shown)) return 'Shown character must be on this script';
          room.seats[a.player]!.role = a.role;
          const shown = a.shown ?? (a.role === 'lunatic'
            ? shuffle(SCRIPTS[room.script].roles.filter((r) => r.type === 'demon' &&
              !room.selected.includes(r.id)), env.random)[0]?.id ?? 'zombuul'
            : a.role === 'drunk'
              ? shuffle(SCRIPTS[room.script].roles.filter((r) => r.type === 'townsfolk' &&
                !room.selected.includes(r.id) && !room.bluffs.includes(r.id)), env.random)[0]?.id ?? 'washerwoman'
              : a.role);
          room.seats[a.player]!.shown = shown;
          room.seats[a.player]!.team = a.team ?? (def.type === 'minion' || def.type === 'demon' ? 'evil' : 'good');
          if (a.role === 'lunatic') room.lunaticInfo[a.player] = fakeLunaticInfo(room, a.player, env.random);
          else delete room.lunaticInfo[a.player];
          return null;
        }
        case 'end':
          if (a.winner !== 'good' && a.winner !== 'evil') return 'Pick a winner';
          room.winner = a.winner; room.phase = 'over'; cue(room, 'over');
          return null;
        case 'lobby':
          reset(room);
          return null;
        case 'unban':
          return unban(room, a.player) ? null : 'Not banned';
        case 'transferHost': {
          if (room.phase !== 'lobby' && room.phase !== 'over') return 'Finish this game before changing Storyteller';
          const next = player(room, a.player);
          if (!next || next.bot || next.absent) return 'Pick someone in the room';
          handOverHost(room, next, env.now);
          return null;
        }
        case 'kick':
        case 'ban': {
          const target = player(room, a.player);
          if (!target || target.id === id) return 'Pick another player';
          if (a.kind === 'ban') banMember(room, target, env);
          else if (room.phase === 'lobby' || room.phase === 'over')
            room.members = room.members.filter((m) => m.id !== target.id);
          else takeOut(target, 'kicked');
          if (room.phase === 'lobby') reconcileSelection(room);
          return null;
        }
      }
    }
    default: return 'Unknown action';
  }
}

/** The Storyteller alone receives the Grimoire. A player sees only their shown character and private message. */
export function viewClocktower(room: ClocktowerRoom, viewer: Id | 'tv') {
  const me = viewer === 'tv' ? undefined : player(room, viewer);
  const storyteller = !!me && me.id === (room.storytellerId ?? room.hostId);
  const seat = me && !me.absent ? room.seats[me.id] : undefined;
  const current = room.queue[room.wake] ?? null;
  const publicSeats = room.members.filter((m) => m.id !== (room.storytellerId ?? room.hostId)).map((m) => ({
    id: m.id, name: m.name, connected: m.connected, absent: m.absent, alive: room.seats[m.id]?.alive ?? true,
    deadVote: room.seats[m.id]?.alive === false && room.seats[m.id]?.deadVote === true,
  }));
  return {
    kind: 'clocktower' as const, code: room.code, phase: room.phase, tutorial: room.tutorial, script: room.script,
    selected: storyteller || room.phase === 'over' ? room.selected : null,
    outsiderAdjustment: storyteller || room.phase === 'over' ? room.outsiderAdjustment : null,
    day: room.day, night: room.night,
    players: publicSeats, members: room.members.map((m) => ({ id: m.id, name: m.name, connected: m.connected,
      absent: m.absent, out: m.out, isHost: m.id === room.hostId })),
    you: me ? { id: me.id, name: me.name, isHost: me.id === room.hostId, isStoryteller: storyteller, out: me.out,
      role: seat?.shown, message: seat ? room.messages[me.id] ?? null : null,
      evilTeam: Object.keys(room.seats).length >= 7 ? (seat?.role === 'lunatic'
        ? room.lunaticInfo[me.id]?.evilTeam ?? [] : seat?.team === 'evil'
          ? Object.entries(room.seats).filter(([id, other]) => id !== me.id && other.team === 'evil')
            .map(([id]) => id) : []).map((id) => ({ id, name: player(room, id)?.name ?? '' })) : [],
      bluffs: seat?.role === 'lunatic' ? room.lunaticInfo[me.id]?.bluffs ?? []
        : seat && roleDef(room, seat.role)?.type === 'demon' ? room.bluffs : [],
    } : null,
    grimoire: storyteller || room.phase === 'over' ? room.seats : null,
    bluffs: storyteller || room.phase === 'over' ? room.bluffs : null,
    choices: storyteller ? room.choices : null,
    queue: storyteller ? room.queue : null,
    wake: storyteller ? room.wake : null,
    current: room.phase !== 'night' ? null : storyteller ? current
      : seat?.role === 'lunatic' ? current === 'lunatic' && (room.night > 1 || seat.shown === 'pukka')
        ? seat.shown : null
      : seat && (seat.role === current || (seat.role === 'drunk' && seat.shown === current))
        ? seat.shown : null,
    nominated: room.nominated, nominators: room.nominators, nomination: room.nomination && {
      by: room.nomination.by, target: room.nomination.target,
      yes: storyteller || room.phase === 'over' ? room.nomination.yes : [],
      count: storyteller ? room.nomination.yes.length : null,
    },
    ballots: room.ballots, marked: room.marked, high: room.high, winner: room.winner,
    cue: room.cue, tvConnected: room.tvConnected,
  };
}

