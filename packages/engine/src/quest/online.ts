import { canStandIn, chooseHost, forgetOwner, handOverHost, hostIsBack, peopleOf, tickHost, type Env, type Member, type RoomPeople } from '../mafia/online';
import { banMember, BANNED_MESSAGE, isBanned, leaveGame, nextGameMembers, offlinePlayers, takeOut, unban, type Ban, type OutReason } from '../core/people';
import { questBalance, tableFor, type QuestBalance } from './balance';
import { cardFaces, type QuestSkinId } from './cards';
import {
  applyQuestStep,
  dealQuest,
  questState,
  questStepProblem,
  type PlayerId,
  type QuestSetup,
  type QuestState,
  type QuestStep,
} from './game';
import { knowledgeOf } from './knowledge';
import { sideOf, type QuestRole, type Side } from './roles';
import { defaultQuestChoice, type QuestPresetId, type QuestRuleChoices } from './rules';
import { failsNeeded, MAX_QUEST_PLAYERS, MIN_QUEST_PLAYERS, setupTeams, validTeams, type CustomTeams, type Table } from './tables';

export interface QuestSettings {
  rules: QuestRuleChoices;
  preset: QuestPresetId;
  skin: QuestSkinId;
  /** Seconds for the proposal/discussion timer, or 0 for no timer. */
  discussionSeconds: number;
  /** Seat index of the first Commander when the host picks; otherwise random. */
  firstCommander: number | null;
  /** Team sizes per chapter chosen by the host, for the player count they were chosen at; otherwise the table's. */
  teams?: CustomTeams | null;
}

export interface QuestAnnouncement {
  seq: number;
  kind: 'vote' | 'chapter' | 'spy' | 'host';
  approved?: boolean;
  votes?: { name: string; approve: boolean }[];
  yes?: number;
  no?: number;
  successes?: number;
  betrayals?: number;
  chapterWinner?: Side;
  chapter?: number;
  spy?: string;
  target?: string;
  /** Host events are keys so each phone shows them in its own language. */
  hostEvent?: 'newHost' | 'undo';
  name?: string;
}

export interface QuestRoom {
  kind: 'quest';
  code: string;
  createdAt: number;
  members: Member[];
  hostId: PlayerId | null;
  hostLostAt: number | null;
  /** The host chosen on purpose, who gets the room back when they return (see `chooseHost`). */
  ownerId?: PlayerId | null;
  /** See `RoomPeople.rejoinByName`. */
  rejoinByName?: boolean;
  /** See `RoomPeople.banned`. */
  banned?: Ban[];
  settings: QuestSettings;
  phase: 'lobby' | 'reveal' | 'game' | 'over';
  setup: QuestSetup | null;
  steps: QuestStep[];
  revealed: PlayerId[];
  pendingVotes: Record<PlayerId, boolean>;
  pendingPlays: Record<PlayerId, 'success' | 'betray'>;
  deadline: number | null;
  pausedRemaining: number | null;
  /** The host paused the game: nobody can propose, vote or play until they resume (the timer, if any, stops too). */
  paused?: boolean;
  announcement: QuestAnnouncement | null;
  cue: { seq: number; id: string } | null;
  tvConnected: boolean;
  endedByHost: boolean;
  /** Identifies one game in this room for stats; a new one each time roles are dealt. */
  gameId?: string;
  startedAt?: number;
  /** The server's note that this game's result has been saved to stats. */
  recorded?: string;
  /** See `RoomPeople.test`. */
  test?: boolean;
}

export type QuestCommand =
  | { type: 'join'; name: string }
  | { type: 'leave'; successor?: PlayerId }
  | { type: 'configure'; settings: Partial<QuestSettings> }
  /** Moves a player `by` seats along (negative is up), shifting the others: the ↑↓ buttons and dragging. */
  | { type: 'seat'; player: PlayerId; by: number }
  | { type: 'start' }
  | { type: 'seenRole' }
  | { type: 'propose'; team: PlayerId[] }
  | { type: 'vote'; approve: boolean }
  | { type: 'play'; card: 'success' | 'betray' }
  | { type: 'spy'; target: PlayerId }
  | { type: 'guess'; target: PlayerId }
  | { type: 'admin'; action: QuestAdmin };

export type QuestAdmin =
  /** In the lobby: out of the lobby. In a game: out of this game (the seat stays), back for the next one. */
  | { kind: 'kick'; player: PlayerId }
  /** Out like a kick, and can't come back to the room until unbanned. */
  | { kind: 'ban'; player: PlayerId }
  | { kind: 'unban'; player: PlayerId }
  | { kind: 'transferHost'; player: PlayerId }
  | { kind: 'pause' }
  | { kind: 'resume' }
  | { kind: 'extend' }
  | { kind: 'skip' }
  | { kind: 'undo' }
  | { kind: 'end' }
  | { kind: 'rematch' };

const HOST_GRACE_MS = 60_000;

export function createQuestRoom(code: string, now: number, skin: QuestSkinId = 'polashi'): QuestRoom {
  return {
    kind: 'quest',
    code,
    createdAt: now,
    members: [],
    hostId: null,
    hostLostAt: null,
    settings: { ...defaultQuestChoice(), skin, discussionSeconds: 0, firstCommander: null },
    phase: 'lobby',
    setup: null,
    steps: [],
    revealed: [],
    pendingVotes: {},
    pendingPlays: {},
    deadline: null,
    pausedRemaining: null,
    announcement: null,
    cue: null,
    tvConnected: false,
    endedByHost: false,
  };
}

const nameOf = (room: QuestRoom, id: PlayerId) => room.members.find((m) => m.id === id)?.name ?? '?';
/** Everyone the game waits for: not taken out, and dealt in (people who arrived mid-game watch). Offline counts. */
const present = (room: QuestRoom) => room.members.filter((m) => !m.absent);
const isPresent = (room: QuestRoom, id: PlayerId) => !room.members.find((m) => m.id === id)?.absent;
/** Dealt a seat in the game being played (or anyone, before one is dealt). */
const seated = (room: QuestRoom, id: PlayerId) => !room.setup || room.setup.roles[id] !== undefined;

export const questRoomState = (room: QuestRoom): QuestState | null => (room.setup ? questState(room.setup, room.steps) : null);

function announce(room: QuestRoom, a: Omit<QuestAnnouncement, 'seq'>) {
  room.announcement = { ...a, seq: (room.announcement?.seq ?? 0) + 1 };
}

function cue(room: QuestRoom, id: string) {
  room.cue = { seq: (room.cue?.seq ?? 0) + 1, id };
}

/** Paused by the host; a room saved before the flag existed was paused when its timer was. */
const isPaused = (room: QuestRoom) => room.paused ?? room.pausedRemaining !== null;

function startTimer(room: QuestRoom, now: number) {
  const ms = room.settings.discussionSeconds * 1000;
  // While paused (the host may still skip or undo), the new timer waits, full, for the resume.
  const paused = isPaused(room);
  room.deadline = ms && !paused ? now + ms : null;
  room.pausedRemaining = ms && paused ? ms : null;
}

/* ---------- joining ---------- */

/** A fresh Polashi/Avalon lobby holding the same people, so switching games doesn't make anyone rejoin. */
export function questRoomWithPeople(people: RoomPeople, skin: QuestSkinId = 'polashi'): QuestRoom | string {
  const carried = peopleOf(people);
  if (carried.members.length > MAX_QUEST_PLAYERS) return `Polashi and Avalon take at most ${MAX_QUEST_PLAYERS} players`;
  return Object.assign(createQuestRoom(people.code, people.createdAt, skin), carried);
}

/** Joins the lobby; after the game has started, a newcomer watches it and is in the next one. */
export function joinQuest(room: QuestRoom, name: string, env: Env): Member | string {
  const clean = name.trim().slice(0, 20);
  if (!clean) return 'Enter a name';
  if (isBanned(room, { name: clean })) return BANNED_MESSAGE;
  if (room.members.some((m) => m.name.toLowerCase() === clean.toLowerCase())) return 'That name is taken';
  if (room.members.length >= MAX_QUEST_PLAYERS) return 'The room is full';
  const member: Member = { id: env.id(), name: clean, token: env.id(), connected: true, lastSeen: env.now, absent: false };
  if (room.phase !== 'lobby') takeOut(member, 'watching');
  room.members.push(member);
  if (room.hostId === null) chooseHost(room, member, env.now);
  return member;
}

/** A phone opened or closed. Being offline doesn't take anyone out of the game: it waits for them. */
export function setQuestConnected(room: QuestRoom, playerId: PlayerId, connected: boolean, now: number) {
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
  if (hostIsBack(room, member)) announce(room, { kind: 'host', hostEvent: 'newHost', name: member.name });
}

/** Players the game is waiting on whose phones are offline, for the host's notification. */
export function questOffline(room: QuestRoom) {
  if (room.phase !== 'reveal' && room.phase !== 'game') return [];
  return offlinePlayers(room, (m) => seated(room, m.id));
}

/* ---------- steps ---------- */

function commit(room: QuestRoom, step: QuestStep, env: Env): string | null {
  const state = questRoomState(room)!;
  const problem = questStepProblem(room.setup!, state, step);
  if (problem) return problem;
  room.steps.push(step);
  const next = applyQuestStep(room.setup!, state, step);

  if (step.kind === 'vote') {
    const last = next.votes.at(-1)!;
    const yes = Object.values(step.votes).filter(Boolean).length;
    announce(room, {
      kind: 'vote',
      approved: last.approved,
      yes,
      no: Object.keys(step.votes).length - yes,
      votes: room.setup!.rules.anonymousVotes ? undefined : room.setup!.players.map((p) => ({ name: p.name, approve: step.votes[p.id]! })),
    });
    cue(room, last.approved ? 'approved' : 'rejected');
  } else if (step.kind === 'chapter') {
    const result = next.results.at(-1)!;
    announce(room, {
      kind: 'chapter',
      chapter: result.chapter,
      successes: result.team.length - result.betrayals,
      betrayals: result.betrayals,
      chapterWinner: result.winner,
    });
    cue(room, result.winner === 'good' ? 'chapterWon' : 'chapterLost');
  } else if (step.kind === 'spy') {
    announce(room, { kind: 'spy', spy: nameOf(room, state.spy!), target: nameOf(room, step.target) });
    cue(room, 'spy');
  }

  room.pendingVotes = {};
  room.pendingPlays = {};
  if (next.phase === 'over') {
    room.phase = 'over';
    room.deadline = null;
    cue(room, next.winner === 'good' ? 'goodWins' : 'evilWins');
  } else {
    if (next.phase === 'guess') cue(room, 'lastChance');
    if (next.phase === 'propose' && step.kind !== 'propose') cue(room, 'newCommander');
    if (next.phase === 'vote') cue(room, 'vote');
    startTimer(room, env.now);
  }
  return null;
}

function tryFinishVote(room: QuestRoom, env: Env, force = false) {
  const players = room.setup!.players;
  const waiting = players.filter((p) => room.pendingVotes[p.id] === undefined && isPresent(room, p.id));
  if (waiting.length && !force) return;
  // Anyone who is away (or hasn't voted when the host skips) counts as approving.
  const votes = Object.fromEntries(players.map((p) => [p.id, room.pendingVotes[p.id] ?? true]));
  commit(room, { kind: 'vote', votes }, env);
}

function tryFinishChapter(room: QuestRoom, env: Env, force = false) {
  const team = questRoomState(room)!.team ?? [];
  const waiting = team.filter((id) => room.pendingPlays[id] === undefined && isPresent(room, id));
  if (waiting.length && !force) return;
  const plays = Object.fromEntries(team.map((id) => [id, room.pendingPlays[id] ?? ('success' as const)]));
  commit(room, { kind: 'chapter', plays }, env);
}

/* ---------- commands ---------- */

export function applyQuest(room: QuestRoom, playerId: PlayerId, cmd: QuestCommand, env: Env): string | null {
  const member = room.members.find((m) => m.id === playerId);
  if (!member) return 'Unknown player';
  member.lastSeen = env.now;
  const isHost = room.hostId === playerId;
  const state = questRoomState(room);
  // Someone out of this game (taken out, left, or watching) can't play in it, from any phone; they can still leave,
  // and a host can still run the room.
  if (member.absent && cmd.type !== 'leave' && !(cmd.type === 'admin' && isHost)) return "You're not in this game";
  if (isPaused(room) && room.phase === 'game' && ['propose', 'vote', 'play', 'spy', 'guess'].includes(cmd.type)) return 'The host has paused the game';

  switch (cmd.type) {
    case 'join':
      return 'Already joined';

    case 'leave': {
      forgetOwner(room, playerId);
      if (room.phase === 'lobby') room.members = room.members.filter((m) => m.id !== playerId);
      // Out of this game: their seat stays, approving teams and playing Success.
      else leaveGame(member, env);
      if (isHost) {
        const next = room.members.find((m) => m.id === cmd.successor && !m.absent) ?? room.members.find((m) => m.connected && !m.absent && m.id !== playerId);
        const host = handOverHost(room, next, env.now);
        if (host) announce(room, { kind: 'host', hostEvent: 'newHost', name: host.name });
      }
      afterPresenceChange(room, env);
      return null;
    }

    case 'configure':
      if (!isHost) return 'Only the host can change settings';
      if (room.phase !== 'lobby') return 'The game has started';
      if (cmd.settings.teams && !validTeams(cmd.settings.teams)) return 'Each team needs 1 to as many players as there are';
      room.settings = { ...room.settings, ...cmd.settings };
      return null;

    case 'seat': {
      if (!isHost || room.phase !== 'lobby') return 'Only the host can change seats in the lobby';
      const i = room.members.findIndex((m) => m.id === cmd.player);
      if (i < 0 || !Number.isInteger(cmd.by)) return null;
      const j = Math.max(0, Math.min(room.members.length - 1, i + cmd.by));
      const [moved] = room.members.splice(i, 1);
      room.members.splice(j, 0, moved!);
      return null;
    }

    case 'start': {
      if (!isHost) return 'Only the host can start';
      if (room.phase !== 'lobby') return 'Already started';
      const n = room.members.length;
      if (n < MIN_QUEST_PLAYERS) return `Needs at least ${MIN_QUEST_PLAYERS} players`;
      const players = room.members.map((m) => ({ id: m.id, name: m.name }));
      const first = room.settings.firstCommander !== null && room.settings.firstCommander < n ? room.settings.firstCommander : undefined;
      room.setup = dealQuest(players, room.settings.rules, env.random, cardFaces(room.settings.skin), first);
      if (room.settings.teams?.players === n) room.setup.teams = room.settings.teams;
      room.steps = [];
      room.revealed = [];
      room.pendingVotes = {};
      room.pendingPlays = {};
      room.endedByHost = false;
      room.announcement = null;
      room.gameId = env.id();
      room.startedAt = env.now;
      room.phase = 'reveal';
      return null;
    }

    case 'seenRole':
      if (room.phase !== 'reveal') return null;
      if (!room.revealed.includes(playerId)) room.revealed.push(playerId);
      afterPresenceChange(room, env);
      return null;

    case 'propose':
      if (room.phase !== 'game' || state?.phase !== 'propose') return 'Not now';
      if (state.commander !== playerId) return 'Only the Commander proposes the team';
      return commit(room, { kind: 'propose', team: cmd.team }, env);

    case 'vote':
      if (room.phase !== 'game' || state?.phase !== 'vote') return 'Not now';
      room.pendingVotes[playerId] = cmd.approve;
      tryFinishVote(room, env);
      return null;

    case 'play': {
      if (room.phase !== 'game' || state?.phase !== 'chapter') return 'Not now';
      if (!state.team?.includes(playerId)) return "You're not on this team";
      if (cmd.card === 'betray' && sideOf(room.setup!.roles[playerId]!) === 'good') return 'You can only play Success';
      room.pendingPlays[playerId] = cmd.card;
      tryFinishChapter(room, env);
      return null;
    }

    case 'spy':
      if (room.phase !== 'game' || state?.phase !== 'spy') return 'Not now';
      if (state.spy !== playerId) return 'Only the Spy can inspect';
      return commit(room, { kind: 'spy', target: cmd.target }, env);

    case 'guess': {
      if (room.phase !== 'game' || state?.phase !== 'guess') return 'Not now';
      const role = room.setup!.roles[playerId]!;
      const assassin = room.members.find((m) => room.setup!.roles[m.id] === 'assassin');
      const assassinAway = !assassin || assassin.absent;
      if (role !== 'assassin' && !(assassinAway && sideOf(role) === 'evil')) return 'Only the Assassin makes the final guess';
      return commit(room, { kind: 'guess', target: cmd.target }, env);
    }

    case 'admin':
      if (!isHost) return 'Only the host can do that';
      return admin(room, cmd.action, env);

    default:
      // E.g. a phone still running an older version of the app.
      return 'Not now';
  }
}

function admin(room: QuestRoom, action: QuestAdmin, env: Env): string | null {
  const state = questRoomState(room);
  switch (action.kind) {
    case 'kick':
    case 'ban': {
      const m = room.members.find((x) => x.id === action.player);
      if (!m) return null;
      if (m.id === room.hostId) return "You can't remove yourself";
      forgetOwner(room, m.id);
      if (action.kind === 'ban') banMember(room, m, env);
      if (room.phase === 'lobby') room.members = room.members.filter((x) => x.id !== m.id);
      else {
        // Out of this game; their phone stays connected and watches. The seat stays: it approves and plays Success.
        takeOut(m, action.kind === 'ban' ? 'banned' : 'kicked');
        afterPresenceChange(room, env);
      }
      return null;
    }
    case 'unban':
      unban(room, action.player);
      return null;
    case 'transferHost': {
      const next = room.members.find((m) => m.id === action.player && !m.absent);
      if (!next) return null;
      const host = handOverHost(room, next, env.now);
      if (host) announce(room, { kind: 'host', hostEvent: 'newHost', name: host.name });
      return null;
    }
    case 'pause':
      if (room.phase !== 'game') return null;
      room.paused = true;
      if (room.deadline) {
        room.pausedRemaining = Math.max(0, room.deadline - env.now);
        room.deadline = null;
      }
      return null;
    case 'resume':
      room.paused = false;
      if (room.pausedRemaining !== null) {
        room.deadline = env.now + room.pausedRemaining;
        room.pausedRemaining = null;
      }
      afterPresenceChange(room, env);
      return null;
    case 'extend':
      if (room.deadline) room.deadline += 30_000;
      else if (room.pausedRemaining !== null) room.pausedRemaining += 30_000;
      return null;
    case 'skip':
      if (room.phase === 'reveal') return startGame(room, env);
      if (!state || room.phase !== 'game') return null;
      if (state.phase === 'vote') tryFinishVote(room, env, true);
      else if (state.phase === 'chapter') tryFinishChapter(room, env, true);
      else if (state.phase === 'propose') {
        // The Commander is stuck or away: the app proposes a random team for them.
        const size = setupTeams(room.setup!)[state.chapter - 1]!;
        const team = shuffleIds(room.setup!.players.map((p) => p.id), env.random).slice(0, size);
        commit(room, { kind: 'propose', team }, env);
      } else if (state.phase === 'spy') {
        const options = room.setup!.players.map((p) => p.id).filter((id) => !state.pastSpies.includes(id));
        if (options.length) commit(room, { kind: 'spy', target: options[Math.floor(env.random() * options.length)]! }, env);
      } else if (state.phase === 'guess') {
        // Nobody on the evil side is there to name Merlin (or they're stuck): the app guesses at random for them.
        const good = room.setup!.players.map((p) => p.id).filter((id) => sideOf(room.setup!.roles[id]!) === 'good');
        if (good.length) commit(room, { kind: 'guess', target: good[Math.floor(env.random() * good.length)]! }, env);
      }
      return null;
    case 'undo': {
      // Only a public step can be undone, and only the last one.
      const last = room.steps.at(-1);
      if (!last || last.kind === 'chapter' || last.kind === 'spy' || last.kind === 'guess') return 'Nothing public to undo';
      room.steps.pop();
      room.pendingVotes = {};
      if (room.phase === 'over') room.phase = 'game';
      room.endedByHost = false;
      announce(room, { kind: 'host', hostEvent: 'undo' });
      return null;
    }
    case 'end':
      room.endedByHost = true;
      room.phase = 'over';
      room.deadline = null;
      return null;
    case 'rematch':
      room.phase = 'lobby';
      room.setup = null;
      room.steps = [];
      room.announcement = null;
      room.deadline = null;
      room.members = nextGameMembers(room);
      if (room.hostId && !room.members.some((m) => m.id === room.hostId)) handOverHost(room, room.members.find((m) => m.connected), env.now);
      return null;
    default:
      return 'Not now';
  }
}

function shuffleIds(ids: PlayerId[], random: () => number) {
  const out = [...ids];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

function startGame(room: QuestRoom, env: Env) {
  room.phase = 'game';
  room.paused = false;
  cue(room, 'newCommander');
  startTimer(room, env.now);
  return null;
}

function afterPresenceChange(room: QuestRoom, env: Env) {
  if (room.phase === 'reveal' && present(room).every((m) => room.revealed.includes(m.id))) startGame(room, env);
  if (room.phase !== 'game' || isPaused(room)) return;
  const state = questRoomState(room)!;
  if (state.phase === 'vote') tryFinishVote(room, env);
  if (state.phase === 'chapter') tryFinishChapter(room, env);
}

/* ---------- timers ---------- */

export function questNextAlarm(room: QuestRoom): number | null {
  const times: number[] = [];
  // Handing the host over needs someone connected to take it; when everyone has left, a reconnect does it instead.
  if (room.hostId && room.hostLostAt !== null && canStandIn(room)) {
    times.push(room.hostLostAt + HOST_GRACE_MS);
  }
  return times.length ? Math.min(...times) : null;
}

export function tickQuest(room: QuestRoom, env: Env) {
  const newHost = tickHost(room, env.now);
  if (newHost) announce(room, { kind: 'host', hostEvent: 'newHost', name: newHost.name });
}

/* ---------- views ---------- */

export interface QuestRoomView {
  kind: 'quest';
  code: string;
  phase: QuestRoom['phase'];
  settings: QuestSettings;
  balance: QuestBalance | null;
  /**
   * In the lobby, the split and standard team sizes these rules get at this player count, as this server deals them.
   * The lobby shows these rather than working them out itself, so a phone on an older copy of the app still shows
   * the sizes the game will use. A server from before this field sends none, and the phone works them out.
   */
  table?: Table | null;
  hostName: string | null;
  /** The seats of the game being played (everyone, in the lobby). `absent`: out of this game, the seat stays. */
  players: { id: PlayerId; name: string; connected: boolean; absent: boolean; out?: OutReason; isHost: boolean; role?: QuestRole; card?: string }[];
  /** People in the room who aren't in this game because they arrived after it started. */
  watchers: { id: PlayerId; name: string; connected: boolean }[];
  you: {
    id: PlayerId;
    name: string;
    isHost: boolean;
    /** Set when you're out of this game: you watch, with nothing private, and you're in the next one. */
    out: OutReason | null;
    role?: QuestRole;
    card?: string;
    side?: Side;
    knows: { kind: 'none' | 'evil' | 'merlinCandidates' | 'team'; players: { name: string; card?: string; role?: QuestRole }[] };
    seenRole: boolean;
    myVote?: boolean;
    myPlay?: 'success' | 'betray';
    canGuess: boolean;
    spyResults: { target: string; side: Side }[];
  } | null;
  board: {
    chapter: number;
    teams: number[];
    doubleFail: boolean[];
    results: { winner: Side; betrayals: number }[];
    rejections: number;
    commander: PlayerId;
    team: PlayerId[] | null;
    phase: QuestState['phase'];
    spy: PlayerId | null;
    pastSpies: PlayerId[];
    votesIn: number;
    playsIn: number;
    lastVote: QuestState['votes'][number] | null;
    /** Every team vote so far, oldest first; with secret votes, only the counts until the game is over. */
    history: { chapter: number; commander: string; team: string[]; approved: boolean; yes: number; no: number; votes: { name: string; approve: boolean }[] | null }[];
  } | null;
  outcome: { winner: Side | null; reason: QuestState['reason']; guess: string | null; endedByHost: boolean } | null;
  deadline: number | null;
  paused: boolean;
  announcement: QuestAnnouncement | null;
  cue: QuestRoom['cue'];
  tvConnected: boolean;
}

export function viewQuest(room: QuestRoom, viewer: PlayerId | 'tv'): QuestRoomView {
  const setup = room.setup;
  const state = questRoomState(room);
  const over = room.phase === 'over';
  const found = viewer === 'tv' ? undefined : room.members.find((m) => m.id === viewer);
  // Someone out of this game sees it as a watcher does: nothing private, nothing to do.
  const me = found && !found.absent ? found : undefined;
  const n = setup ? setup.players.length : room.members.length;
  const anonymous = !!setup?.rules.anonymousVotes;

  let you: QuestRoomView['you'] = null;
  if (found && !me) {
    you = {
      id: found.id,
      name: found.name,
      isHost: room.hostId === found.id,
      out: found.out ?? 'watching',
      knows: { kind: 'none', players: [] },
      seenRole: true,
      canGuess: false,
      spyResults: [],
    };
  } else if (me) {
    const role = setup?.roles[me.id];
    const k = setup && role ? knowledgeOf(setup, me.id) : { kind: 'none' as const };
    const evilGuessing = state?.phase === 'guess' && role && sideOf(role) === 'evil';
    const assassin = room.members.find((m) => setup?.roles[m.id] === 'assassin');
    you = {
      id: me.id,
      name: me.name,
      isHost: room.hostId === me.id,
      out: null,
      role,
      card: setup?.cards[me.id],
      side: role ? sideOf(role) : undefined,
      knows: {
        kind: evilGuessing ? 'team' : k.kind,
        players: (evilGuessing
          ? room.members.filter((m) => m.id !== me.id && setup!.roles[m.id] && sideOf(setup!.roles[m.id]!) === 'evil').map((m) => m.id)
          : k.kind === 'none' ? [] : k.players
        ).map((id) => ({
          name: nameOf(room, id),
          card: k.kind === 'team' || evilGuessing ? setup!.cards[id] : undefined,
          role: evilGuessing ? setup!.roles[id] : undefined,
        })),
      },
      seenRole: room.revealed.includes(me.id),
      myVote: room.pendingVotes[me.id],
      myPlay: room.pendingPlays[me.id],
      canGuess: !!evilGuessing && (role === 'assassin' || !assassin || assassin.absent),
      spyResults: (state?.spyChecks ?? []).filter((c) => c.spy === me.id).map((c) => ({ target: nameOf(room, c.target), side: c.side })),
    };
  }

  const board: QuestRoomView['board'] =
    state && setup
      ? {
          chapter: state.chapter,
          teams: setupTeams(setup),
          doubleFail: [1, 2, 3, 4, 5].map((c) => failsNeeded(n, c) === 2),
          results: state.results.map((r) => ({ winner: r.winner, betrayals: r.betrayals })),
          rejections: state.rejections,
          commander: state.commander,
          team: state.team,
          phase: state.phase,
          spy: state.spy,
          pastSpies: state.pastSpies,
          votesIn: Object.keys(room.pendingVotes).length,
          playsIn: Object.keys(room.pendingPlays).length,
          lastVote: state.votes.at(-1)
            ? { ...state.votes.at(-1)!, votes: anonymous && !over ? {} : state.votes.at(-1)!.votes }
            : null,
          history: state.votes.map((v) => {
            const ballots = Object.values(v.votes);
            return {
              chapter: v.chapter,
              commander: nameOf(room, v.commander),
              team: v.team.map((id) => nameOf(room, id)),
              approved: v.approved,
              yes: ballots.filter(Boolean).length,
              no: ballots.filter((x) => !x).length,
              votes: anonymous && !over ? null : setup!.players.map((p) => ({ name: p.name, approve: v.votes[p.id]! })),
            };
          }),
        }
      : null;

  return {
    kind: 'quest',
    code: room.code,
    phase: room.phase,
    settings: room.settings,
    balance: room.phase === 'lobby' && n >= MIN_QUEST_PLAYERS ? questBalance(room.settings.rules, n) : null,
    table: room.phase === 'lobby' && n >= MIN_QUEST_PLAYERS && n <= MAX_QUEST_PLAYERS ? tableFor(n, room.settings.rules) : null,
    hostName: room.hostId ? nameOf(room, room.hostId) : null,
    players: room.members.filter((m) => seated(room, m.id)).map((m) => ({
      id: m.id,
      name: m.name,
      connected: m.connected,
      absent: m.absent,
      out: m.out,
      isHost: room.hostId === m.id,
      role: over && setup ? setup.roles[m.id] : undefined,
      card: over && setup ? setup.cards[m.id] : undefined,
    })),
    watchers: room.members.filter((m) => !seated(room, m.id)).map((m) => ({ id: m.id, name: m.name, connected: m.connected })),
    you,
    board,
    outcome: over
      ? { winner: state?.winner ?? null, reason: state?.reason ?? null, guess: state?.guess ? nameOf(room, state.guess) : null, endedByHost: room.endedByHost }
      : null,
    deadline: room.deadline,
    paused: room.phase === 'game' && isPaused(room),
    announcement: room.announcement,
    cue: room.cue,
    tvConnected: room.tvConnected,
  };
}
