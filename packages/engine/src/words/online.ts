// The hidden-word game, played on phones. Everyone but one player (the impostor) is shown a secret word from a
// topic; the impostor only knows the topic. Players go round the table saying one clue word each, out loud: the app
// shows the order but tracks no turns, and the host moves on when everyone has spoken. Then everyone votes in secret
// for the impostor. A caught impostor gets one guess at the word to escape. Points carry across rounds.
import { canStandIn, chooseHost, forgetOwner, handOverHost, hostIsBack, peopleOf, tickHost, type Env, type Member, type RoomPeople } from '../mafia/online';
import { banMember, BANNED_MESSAGE, isBanned, leaveGame, nextGameMembers, offlinePlayers, takeOut, unban, type Ban, type OutReason } from '../core/people';
import { TOPICS, topicById, type Word, type WordLang } from './topics';

type PlayerId = string;

/** How recently a phone may have dropped and still be dealt into a new round. */
export const DEAL_GRACE_MS = 30_000;
export const MIN_WORDS_PLAYERS = 3;
export const MAX_WORDS_PLAYERS = 12;

const HOST_GRACE_MS = 60_000;

export interface WordsSettings {
  /** Language the words (and topic names) are dealt in. The interface around them is always English. */
  lang: WordLang;
  /** Topic ids to draw from; empty means all. */
  topics: string[];
  /** Seconds to talk it over after the clues, or 0 to go straight to the vote. */
  discussionSeconds: number;
  /**
   * How many times round the table the players go before the vote (1–3). It's only shown as an instruction; nothing
   * counts turns. Older rooms may not have it: treat as 1.
   */
  clueRounds?: number;
}

export const MAX_CLUE_ROUNDS = 3;

export type WordsStage = 'reveal' | 'clues' | 'discuss' | 'vote' | 'guess' | 'result';

export interface WordsRound {
  number: number;
  topic: string;
  /** Index into the topic's words. */
  word: number;
  impostor: PlayerId;
  /** Speaking order for clues, shuffled when the round is dealt. Shown as a list; nobody's turn is tracked. */
  order: PlayerId[];
  /** Times round the table, fixed when the round is dealt. */
  clueRounds?: number;
  stage: WordsStage;
  seen: PlayerId[];
  votes: Record<PlayerId, PlayerId>;
  /**
   * Every one of the topic's word indexes, shuffled once when the round is dealt. Everyone sees the words in this
   * order, and a caught impostor guesses from it. Rounds saved before the grid existed don't have it: see `gridOf`.
   */
  grid?: number[];
  /** Older rounds only: the 8 words offered to a caught impostor, before the grid replaced them. */
  choices?: number[];
  guess: number | null;
  caught: boolean | null;
  /** Points each player gained this round. */
  points: Record<PlayerId, number>;
}

export interface WordsRoom {
  kind: 'words';
  code: string;
  createdAt: number;
  members: Member[];
  hostId: PlayerId | null;
  hostLostAt: number | null;
  /** The host chosen on purpose, who gets the room back when they return (see `chooseHost`). */
  ownerId?: PlayerId | null;
  /** See `RoomPeople.rejoinByName`. */
  rejoinByName?: boolean;
  settings: WordsSettings;
  phase: 'lobby' | 'round' | 'over';
  round: WordsRound | null;
  /** Finished rounds, for the scoreboard and stats. */
  history: WordsRound[];
  scores: Record<PlayerId, number>;
  deadline: number | null;
  pausedRemaining: number | null;
  cue: { seq: number; id: string } | null;
  tvConnected: boolean;
  /** See `RoomPeople.banned`. */
  banned?: Ban[];
  /** Identifies one game (a run of rounds) in this room for stats. */
  gameId?: string;
  startedAt?: number;
  recorded?: string;
  /** See `RoomPeople.test`. */
  test?: boolean;
}

export type WordsCommand =
  | { type: 'join'; name: string }
  | { type: 'leave'; successor?: PlayerId }
  | { type: 'configure'; settings: Partial<WordsSettings> }
  | { type: 'start' }
  | { type: 'seen' }
  | { type: 'vote'; target: PlayerId }
  | { type: 'guess'; word: number }
  | { type: 'admin'; action: WordsAdmin };

export type WordsAdmin =
  /** In the lobby: out of the lobby. In a game: sits out the rest of it, back for the next one. */
  | { kind: 'kick'; player: PlayerId }
  /** Out like a kick, and can't come back to the room until unbanned. */
  | { kind: 'ban'; player: PlayerId }
  | { kind: 'unban'; player: PlayerId }
  | { kind: 'transferHost'; player: PlayerId }
  /**
   * Moves the round on from `stage`: also how the host ends the clues. It says which stage it was sent for, so a
   * double tap, or one that arrives after the round has moved on, does nothing.
   */
  | { kind: 'skip'; stage: WordsStage }
  | { kind: 'nextRound' }
  | { kind: 'end' }
  | { kind: 'newGame' };

export function createWordsRoom(code: string, now: number): WordsRoom {
  return {
    kind: 'words',
    code,
    createdAt: now,
    members: [],
    hostId: null,
    hostLostAt: null,
    settings: { lang: 'en', topics: [], discussionSeconds: 60, clueRounds: 1 },
    phase: 'lobby',
    round: null,
    history: [],
    scores: {},
    deadline: null,
    pausedRemaining: null,
    cue: null,
    tvConnected: false,
  };
}

const present = (room: WordsRoom) => room.members.filter((m) => !m.absent);
const isPresent = (room: WordsRoom, id: PlayerId) => !!room.members.find((m) => m.id === id && !m.absent);
const nameOf = (room: WordsRoom, id: PlayerId) => room.members.find((m) => m.id === id)?.name ?? '?';

function cue(room: WordsRoom, id: string) {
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

/* ---------- joining ---------- */

/** A fresh lobby holding the same people, so switching games doesn't make anyone rejoin. */
export function wordsRoomWithPeople(people: RoomPeople): WordsRoom | string {
  const carried = peopleOf(people);
  if (carried.members.length > MAX_WORDS_PLAYERS) return `This game takes at most ${MAX_WORDS_PLAYERS} players`;
  return Object.assign(createWordsRoom(people.code, people.createdAt), carried);
}

export function joinWords(room: WordsRoom, name: string, env: Env): Member | string {
  const clean = name.trim().slice(0, 20);
  if (!clean) return 'Enter a name';
  if (isBanned(room, { name: clean })) return BANNED_MESSAGE;
  // Newcomers can join at any time: in the middle of a round they watch it, and they're dealt in from the next one.
  if (room.members.some((m) => m.name.toLowerCase() === clean.toLowerCase())) return 'That name is taken';
  if (room.members.length >= MAX_WORDS_PLAYERS) return 'The room is full';
  const member: Member = { id: env.id(), name: clean, token: env.id(), connected: true, lastSeen: env.now, absent: false };
  room.members.push(member);
  if (room.hostId === null) chooseHost(room, member, env.now);
  return member;
}

/** A phone opened or closed. Being offline doesn't take anyone out of the round: it waits for them. */
export function setWordsConnected(room: WordsRoom, playerId: PlayerId, connected: boolean, now: number) {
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
  hostIsBack(room, member);
}

/** Players the round is waiting on whose phones are offline, for the host's notification. */
export function wordsOffline(room: WordsRoom) {
  const r = room.round;
  if (room.phase !== 'round' || !r || r.stage === 'result') return [];
  return offlinePlayers(room, (m) => r.order.includes(m.id));
}

/* ---------- rounds ---------- */

function startRound(room: WordsRoom, env: Env): string | null {
  // Only phones that are here: one that went to sleep a while ago would hold up the reveal or, as the impostor, leave
  // the group a round it can't win. A phone that dropped only a moment ago (a reload, a switch to another app, a
  // Wi-Fi blip just as the host starts the round) is still dealt in: it's back in seconds.
  const here = (m: Member) => !m.absent && (m.connected || env.now - m.lastSeen < DEAL_GRACE_MS);
  const players = room.members.filter(here).map((m) => m.id);
  if (players.length < MIN_WORDS_PLAYERS) return `Needs at least ${MIN_WORDS_PLAYERS} players connected`;
  const pool = room.settings.topics.length ? TOPICS.filter((t) => room.settings.topics.includes(t.id)) : TOPICS;
  const topic = pool[Math.floor(env.random() * pool.length)] ?? TOPICS[0]!;
  const word = Math.floor(env.random() * topic.words.length);
  room.round = {
    number: room.history.length + 1,
    topic: topic.id,
    word,
    impostor: players[Math.floor(env.random() * players.length)]!,
    order: shuffle(players, env.random),
    clueRounds: clueRoundsOf(room.settings),
    stage: 'reveal',
    seen: [],
    votes: {},
    // Shuffled on its own, so where the word sits on the grid says nothing about which word it is.
    grid: shuffle(topic.words.map((_, i) => i), env.random),
    guess: null,
    caught: null,
    points: {},
  };
  room.phase = 'round';
  room.deadline = null;
  cue(room, 'reveal');
  return null;
}

/**
 * The round's grid of word indexes. A round saved before the grid existed falls back to the words its impostor was
 * offered, or else to all of the topic's words in their usual order.
 */
export function gridOf(r: WordsRound): number[] {
  if (r.grid?.length) return r.grid;
  if (r.choices?.length) return r.choices;
  return (topicById(r.topic)?.words ?? []).map((_, i) => i);
}

const clueRoundsOf = (settings: WordsSettings) => Math.max(1, Math.min(MAX_CLUE_ROUNDS, Math.round(settings.clueRounds ?? 1)));

/** The clues are said out loud, with no turns tracked: the stage lasts until the host ends it. */
function startClues(room: WordsRoom) {
  room.round!.stage = 'clues';
  cue(room, 'clues');
}

function startDiscussion(room: WordsRoom, env: Env) {
  const r = room.round!;
  if (!room.settings.discussionSeconds) return startVote(room);
  r.stage = 'discuss';
  room.deadline = env.now + room.settings.discussionSeconds * 1000;
  cue(room, 'discuss');
}

function startVote(room: WordsRoom) {
  room.round!.stage = 'vote';
  room.deadline = null;
  cue(room, 'vote');
}

/** Closes the vote once everyone present has voted (or when the host skips). Only a clear top vote catches. */
function tryCloseVote(room: WordsRoom, force = false) {
  const r = room.round!;
  const voters = present(room).filter((m) => r.order.includes(m.id));
  if (!force && !voters.every((m) => r.votes[m.id] !== undefined)) return;
  const tally = new Map<PlayerId, number>();
  for (const target of Object.values(r.votes)) tally.set(target, (tally.get(target) ?? 0) + 1);
  const top = Math.max(0, ...tally.values());
  const leaders = [...tally].filter(([, n]) => n === top).map(([id]) => id);
  r.caught = top > 0 && leaders.length === 1 && leaders[0] === r.impostor;
  if (r.caught && isPresent(room, r.impostor)) {
    r.stage = 'guess';
    cue(room, 'guess');
  } else {
    finishRound(room);
  }
}

/**
 * Scoring: an impostor who isn't caught gets 2; a caught impostor who names the word gets 1; otherwise everyone
 * else gets 1.
 */
function finishRound(room: WordsRoom) {
  const r = room.round!;
  const escaped = !r.caught;
  const guessed = !!r.caught && r.guess === r.word;
  if (escaped) r.points[r.impostor] = 2;
  else if (guessed) r.points[r.impostor] = 1;
  else for (const id of r.order) if (id !== r.impostor) r.points[id] = 1;
  for (const [id, p] of Object.entries(r.points)) room.scores[id] = (room.scores[id] ?? 0) + p;
  r.stage = 'result';
  room.deadline = null;
  room.history.push(structuredClone(r));
  cue(room, escaped || guessed ? 'impostorWins' : 'groupWins');
}

/* ---------- commands ---------- */

export function applyWords(room: WordsRoom, playerId: PlayerId, cmd: WordsCommand, env: Env): string | null {
  const member = room.members.find((m) => m.id === playerId);
  if (!member) return 'Unknown player';
  const isHost = room.hostId === playerId;
  // Someone out of this game (taken out, or left and back to watch) can't play in it, from any phone; they can still
  // leave, and a host can still run the room.
  if (member.absent && cmd.type !== 'leave' && !(cmd.type === 'admin' && isHost)) return "You're not in this game";
  member.lastSeen = env.now;
  // Round commands only count while a round is being played; once the host ends the game, the round is frozen.
  const r = room.phase === 'round' ? room.round : null;

  switch (cmd.type) {
    case 'join':
      return 'Already joined';

    case 'leave': {
      forgetOwner(room, playerId);
      if (room.phase === 'lobby') room.members = room.members.filter((m) => m.id !== playerId);
      // Out of this game: they sit out the rest of it, and their score stays on the board.
      else leaveGame(member, env);
      if (isHost) {
        const next = room.members.find((m) => m.id === cmd.successor && !m.absent) ?? room.members.find((m) => m.connected && !m.absent && m.id !== playerId);
        handOverHost(room, next, env.now);
      }
      afterPresenceChange(room);
      return null;
    }

    case 'configure': {
      if (!isHost) return 'Only the host can change settings';
      if (room.phase === 'round' && r?.stage !== 'result') return 'Finish this round first';
      const s = cmd.settings;
      if (s.lang === 'en' || s.lang === 'bn') room.settings.lang = s.lang;
      if (Array.isArray(s.topics)) {
        const valid = s.topics.filter((id) => typeof id === 'string' && !!topicById(id));
        room.settings.topics = [...new Set(valid)].slice(0, TOPICS.length);
      }
      if (typeof s.discussionSeconds === 'number') room.settings.discussionSeconds = Math.max(0, Math.min(600, Math.round(s.discussionSeconds)));
      if (typeof s.clueRounds === 'number' && Number.isFinite(s.clueRounds)) room.settings.clueRounds = clueRoundsOf({ ...room.settings, clueRounds: s.clueRounds });
      return null;
    }

    case 'start': {
      if (!isHost) return 'Only the host can start';
      if (room.phase !== 'lobby') return 'Already started';
      room.history = [];
      room.scores = {};
      room.gameId = env.id();
      room.startedAt = env.now;
      return startRound(room, env);
    }

    case 'seen': {
      if (!r || r.stage !== 'reveal' || !r.order.includes(playerId)) return null;
      if (!r.seen.includes(playerId)) r.seen.push(playerId);
      afterPresenceChange(room);
      return null;
    }

    case 'vote': {
      if (!r || r.stage !== 'vote') return 'Voting is closed';
      if (!r.order.includes(playerId)) return "You're not in this round";
      if (cmd.target === playerId) return "You can't vote for yourself";
      if (!r.order.includes(cmd.target)) return 'Pick a player in this round';
      r.votes[playerId] = cmd.target;
      tryCloseVote(room);
      return null;
    }

    case 'guess': {
      if (!r || r.stage !== 'guess') return 'Not now';
      if (playerId !== r.impostor) return 'Only the impostor guesses';
      if (!gridOf(r).includes(cmd.word)) return 'Pick one of the words';
      r.guess = cmd.word;
      finishRound(room);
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

function admin(room: WordsRoom, action: WordsAdmin, env: Env): string | null {
  const r = room.phase === 'round' ? room.round : null;
  switch (action.kind) {
    case 'kick':
    case 'ban': {
      const m = room.members.find((x) => x.id === action.player);
      if (!m) return null;
      if (m.id === room.hostId) return "You can't remove yourself";
      forgetOwner(room, m.id);
      if (action.kind === 'ban') banMember(room, m, env);
      if (room.phase === 'lobby') room.members = room.members.filter((x) => x.id !== m.id);
      // Out of this game: they sit out the rest of it, watching; their phone stays connected.
      else takeOut(m, action.kind === 'ban' ? 'banned' : 'kicked');
      afterPresenceChange(room);
      return null;
    }
    case 'unban':
      unban(room, action.player);
      return null;
    case 'transferHost': {
      const next = room.members.find((m) => m.id === action.player && !m.absent);
      if (!next) return null;
      handOverHost(room, next, env.now);
      return null;
    }
    case 'skip':
      // A skip meant for a stage that has already passed (a double tap, or one sent just as the round moved on) must
      // not skip the next stage too.
      if (!r || action.stage !== r.stage) return null;
      if (r.stage === 'reveal') startClues(room);
      else if (r.stage === 'clues') startDiscussion(room, env);
      else if (r.stage === 'discuss') startVote(room);
      else if (r.stage === 'vote') tryCloseVote(room, true);
      else if (r.stage === 'guess') finishRound(room);
      return null;
    case 'nextRound':
      if (room.phase !== 'round' || r?.stage !== 'result') return 'Finish this round first';
      return startRound(room, env);
    case 'end':
      if (room.phase !== 'round') return null;
      room.phase = 'over';
      room.deadline = null;
      cue(room, 'over');
      return null;
    case 'newGame':
      room.phase = 'lobby';
      room.round = null;
      room.history = [];
      room.scores = {};
      room.deadline = null;
      room.members = nextGameMembers(room);
      if (room.hostId && !room.members.some((m) => m.id === room.hostId)) handOverHost(room, room.members.find((m) => m.connected), env.now);
      return null;
    default:
      return 'Not now';
  }
}

function afterPresenceChange(room: WordsRoom) {
  const r = room.round;
  if (room.phase !== 'round' || !r) return;
  // A vote from someone who is out of the game no longer counts.
  if (r.stage === 'vote') for (const m of room.members) if (m.absent) delete r.votes[m.id];
  if (r.stage === 'reveal' && present(room).every((m) => !r.order.includes(m.id) || r.seen.includes(m.id))) startClues(room);
  else if (r.stage === 'vote') tryCloseVote(room);
  else if (r.stage === 'guess' && !isPresent(room, r.impostor)) finishRound(room);
}

/* ---------- timers ---------- */

export function wordsNextAlarm(room: WordsRoom): number | null {
  const times: number[] = [];
  if (room.deadline !== null) times.push(room.deadline);
  // Handing the host over needs someone connected to take it; when everyone has left, a reconnect does it instead.
  if (room.hostId && room.hostLostAt !== null && canStandIn(room)) {
    times.push(room.hostLostAt + HOST_GRACE_MS);
  }
  return times.length ? Math.min(...times) : null;
}

export function tickWords(room: WordsRoom, env: Env) {
  tickHost(room, env.now);
  if (room.deadline !== null && env.now >= room.deadline) {
    room.deadline = null;
    if (room.round?.stage === 'discuss') startVote(room);
  }
}

/* ---------- views ---------- */

export interface WordChoice extends Word {
  id: number;
}

export interface WordsRoomView {
  kind: 'words';
  code: string;
  phase: WordsRoom['phase'];
  settings: WordsSettings;
  hostName: string | null;
  /** `absent`: out of this game (kicked or left); `out` says why. */
  players: { id: PlayerId; name: string; connected: boolean; absent: boolean; out?: OutReason; isHost: boolean; score: number }[];
  you: {
    id: PlayerId;
    name: string;
    isHost: boolean;
    /** Set when you're out of this game: you watch, with nothing private, and you're in the next one. */
    out: OutReason | null;
    /** Dealt into this round (and not taken out since). */
    inRound: boolean;
    /** Only the impostor's own phone ever learns this. */
    impostor: boolean;
    /** The secret word, for everyone in the round but the impostor. */
    word: Word | null;
    seen: boolean;
    myVote?: PlayerId;
    /**
     * Which cell of `round.grid` holds the secret word: only for players in the round who aren't the impostor (they
     * already know the word). Never for the impostor, a player sitting the round out, or the TV.
     */
    wordCell: number | null;
    /**
     * Words to guess from, only for a caught impostor while they guess: the whole grid, in grid order. `id` is what
     * the guess command sends back. Phones from before the grid read this too.
     */
    choices: WordChoice[];
  } | null;
  round: {
    number: number;
    topic: string;
    /**
     * Words travel as text, not as indexes into each phone's own copy of the topics, so phones on different app
     * versions still agree on what the word is.
     */
    topicName: Word;
    /** All of the topic's words, in this round's grid order: the same for every phone and the TV. */
    grid: WordChoice[];
    stage: WordsStage;
    /** The speaking order: shown as a plain numbered list, with no current speaker. */
    order: PlayerId[];
    /** How many times round the table the clues go, as an instruction to the players. */
    clueRounds: number;
    seenCount: number;
    votesIn: number;
    voters: number;
    /** Shown once the round is over. */
    result: {
      impostor: PlayerId;
      word: Word;
      caught: boolean;
      guess: Word | null;
      /** The cells of `grid` holding the word and the impostor's guess, to mark them on the grid. */
      wordCell: number | null;
      guessCell: number | null;
      /** Whether a caught impostor named the word. */
      guessedRight: boolean;
      votes: { voter: string; target: string }[];
      points: Record<PlayerId, number>;
    } | null;
  } | null;
  deadline: number | null;
  rounds: number;
  cue: WordsRoom['cue'];
  tvConnected: boolean;
}

/**
 * A word as text, so every phone shows the same thing whatever topics list it was built with. Its Bangla is sent only
 * if it has some; phones show the English in its place (see `wordText`).
 */
const asText = (word: Word): Word => (word.bn?.trim() ? { en: word.en, bn: word.bn } : { en: word.en });

function wordAt(topic: string, index: number): Word {
  const word = topicById(topic)?.words[index];
  return word ? asText(word) : { en: '?' };
}

export function viewWords(room: WordsRoom, viewer: PlayerId | 'tv'): WordsRoomView {
  const me = viewer === 'tv' ? undefined : room.members.find((m) => m.id === viewer);
  const r = room.round;
  // Someone taken out of the game sees nothing private, even for a round they were dealt into.
  const inRound = !!me && !me.absent && !!r && r.order.includes(me.id);
  const over = r?.stage === 'result';
  const grid = r ? gridOf(r) : [];
  const gridWords = r ? grid.map((id) => ({ id, ...wordAt(r.topic, id) })) : [];
  /** Where a word index sits on the grid, or null if it isn't there. */
  const cellOf = (index: number | null) => (index === null || !grid.includes(index) ? null : grid.indexOf(index));
  return {
    kind: 'words',
    code: room.code,
    phase: room.phase,
    settings: room.settings,
    hostName: room.hostId ? nameOf(room, room.hostId) : null,
    players: room.members.map((m) => ({ id: m.id, name: m.name, connected: m.connected, absent: m.absent, out: m.out, isHost: m.id === room.hostId, score: room.scores[m.id] ?? 0 })),
    you: me
      ? {
          id: me.id,
          name: me.name,
          isHost: me.id === room.hostId,
          out: me.absent ? me.out ?? 'kicked' : null,
          inRound,
          impostor: inRound && r!.impostor === me.id,
          word: inRound && r!.impostor !== me.id ? wordAt(r!.topic, r!.word) : null,
          wordCell: inRound && r!.impostor !== me.id ? cellOf(r!.word) : null,
          seen: !!r?.seen.includes(me.id),
          myVote: inRound ? r?.votes[me.id] : undefined,
          choices: inRound && r?.stage === 'guess' && r.impostor === me.id ? gridWords : [],
        }
      : null,
    round: r
      ? {
          number: r.number,
          topic: r.topic,
          topicName: asText(topicById(r.topic)?.name ?? { en: r.topic }),
          grid: gridWords,
          stage: r.stage,
          order: r.order,
          clueRounds: r.clueRounds ?? 1,
          seenCount: r.seen.length,
          votesIn: Object.keys(r.votes).length,
          voters: present(room).filter((m) => r.order.includes(m.id)).length,
          result: over
            ? {
                impostor: r.impostor,
                word: wordAt(r.topic, r.word),
                caught: !!r.caught,
                guess: r.guess === null ? null : wordAt(r.topic, r.guess),
                wordCell: cellOf(r.word),
                guessCell: cellOf(r.guess),
                guessedRight: !!r.caught && r.guess === r.word,
                votes: Object.entries(r.votes).map(([voter, target]) => ({ voter: nameOf(room, voter), target: nameOf(room, target) })),
                points: r.points,
              }
            : null,
        }
      : null,
    deadline: room.deadline,
    rounds: room.history.length,
    cue: room.cue,
    tvConnected: room.tvConnected,
  };
}
