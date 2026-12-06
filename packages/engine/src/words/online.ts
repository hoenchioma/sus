// The hidden-word game, played on phones. Everyone but one player (the impostor) is shown a secret word from a
// topic; the impostor only knows the topic. Each player says one clue word out loud, then everyone votes in secret
// for the impostor. A caught impostor gets one guess at the word to escape. Points carry across rounds.
import { peopleOf, type Env, type Member, type RoomPeople } from '../mafia/online';
import { TOPICS, topicById, type Word, type WordLang } from './topics';

type PlayerId = string;

export const MIN_WORDS_PLAYERS = 3;
export const MAX_WORDS_PLAYERS = 12;

const HOST_GRACE_MS = 60_000;
const ABSENT_AFTER_MS = 45_000;

export interface WordsSettings {
  /** Language the words are dealt in. Each phone can still show its own interface language. */
  lang: WordLang;
  /** Topic ids to draw from; empty means all. */
  topics: string[];
  /** Seconds to talk it over after the clues, or 0 to go straight to the vote. */
  discussionSeconds: number;
  /** How many times everyone gives a clue before the vote (1–3). Older rooms may not have it: treat as 1. */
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
  /** Speaking order for clues. */
  order: PlayerId[];
  /**
   * Clue turns taken so far, across all clue rounds: the speaker is `order[turn % order.length]`, and clue round
   * `floor(turn / order.length) + 1`. It only ever grows, so a command sent for an earlier turn can't match again.
   */
  turn: number;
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
  settings: WordsSettings;
  phase: 'lobby' | 'round' | 'over';
  round: WordsRound | null;
  /** Finished rounds, for the scoreboard and stats. */
  history: WordsRound[];
  scores: Record<PlayerId, number>;
  deadline: number | null;
  pausedRemaining: number | null;
  cue: { seq: number; id: string } | null;
  rejoinCodes: Record<string, PlayerId>;
  tvConnected: boolean;
  /** Players the host removed mid-game. They stay away until the host gives them a rejoin code. */
  kicked?: PlayerId[];
  /** Identifies one game (a run of rounds) in this room for stats. */
  gameId?: string;
  startedAt?: number;
  recorded?: string;
}

export type WordsCommand =
  | { type: 'join'; name: string }
  | { type: 'leave'; successor?: PlayerId }
  | { type: 'configure'; settings: Partial<WordsSettings> }
  | { type: 'start' }
  | { type: 'seen' }
  /** `turn` is the clue turn it was sent for, so a double tap or a late message can't end the next speaker's turn. */
  | { type: 'clueDone'; turn: number }
  | { type: 'vote'; target: PlayerId }
  | { type: 'guess'; word: number }
  | { type: 'admin'; action: WordsAdmin };

export type WordsAdmin =
  | { kind: 'kick'; player: PlayerId }
  | { kind: 'rejoinCode'; player: PlayerId }
  | { kind: 'transferHost'; player: PlayerId }
  /** Says which stage (and, for clues, which turn) it was sent for; a skip that arrives after that has passed does nothing. */
  | { kind: 'skip'; stage: WordsStage; turn?: number }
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
    rejoinCodes: {},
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
  // Newcomers can join in the lobby or between rounds; they're dealt in from the next round.
  if (room.phase === 'round' && room.round?.stage !== 'result') return 'Wait for this round to finish';
  if (room.members.some((m) => m.name.toLowerCase() === clean.toLowerCase())) return 'That name is taken';
  if (room.members.length >= MAX_WORDS_PLAYERS) return 'The room is full';
  const member: Member = { id: env.id(), name: clean, token: env.id(), connected: true, lastSeen: env.now, absent: false };
  room.members.push(member);
  room.hostId ??= member.id;
  return member;
}

export function useWordsRejoinCode(room: WordsRoom, code: string, env: Env): Member | null {
  const id = room.rejoinCodes[code.toUpperCase()];
  const member = room.members.find((m) => m.id === id);
  if (!member) return null;
  delete room.rejoinCodes[code.toUpperCase()];
  member.token = env.id();
  member.absent = false;
  member.connected = true;
  room.kicked = room.kicked?.filter((id) => id !== member.id);
  room.hostId ??= member.id;
  return member;
}

export function setWordsConnected(room: WordsRoom, playerId: PlayerId, connected: boolean, now: number) {
  const member = room.members.find((m) => m.id === playerId);
  if (!member) return;
  // A removed player only comes back through a rejoin code; an old socket or token mustn't bring them back.
  if (room.kicked?.includes(playerId)) {
    member.connected = false;
    return;
  }
  member.connected = connected;
  member.lastSeen = now;
  if (connected) member.absent = false;
  if (playerId === room.hostId) room.hostLostAt = connected ? null : now;
  // The host left while everyone else was away for a moment: whoever comes back first takes over.
  if (connected && room.hostId === null) {
    room.hostId = playerId;
    room.hostLostAt = null;
  }
}

/* ---------- rounds ---------- */

function startRound(room: WordsRoom, env: Env): string | null {
  // Only phones that are here now: one that went to sleep a while ago would be marked away moments later, holding
  // up the reveal or, as the impostor, leaving the group a round it can't win.
  const players = room.members.filter((m) => m.connected && !m.absent).map((m) => m.id);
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
    turn: 0,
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
const totalTurns = (r: WordsRound) => r.order.length * (r.clueRounds ?? 1);
/** Whose clue turn it is, or undefined once every clue round is done. */
const speakerOf = (r: WordsRound) => (r.turn < totalTurns(r) ? r.order[r.turn % r.order.length] : undefined);

/** Moves past clue turns that belong to players who have left. */
function settleClues(room: WordsRoom, env: Env) {
  const r = room.round!;
  while (r.turn < totalTurns(r) && !isPresent(room, speakerOf(r)!)) r.turn += 1;
  if (r.turn >= totalTurns(r)) startDiscussion(room, env);
}

function startClues(room: WordsRoom, env: Env) {
  room.round!.stage = 'clues';
  cue(room, 'clues');
  settleClues(room, env);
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
  // Someone who left or was removed comes back by reconnecting (or with a rejoin code), never by sending commands.
  if (member.absent) return "You're not in this game";
  member.lastSeen = env.now;
  const isHost = room.hostId === playerId;
  // Round commands only count while a round is being played; once the host ends the game, the round is frozen.
  const r = room.phase === 'round' ? room.round : null;

  switch (cmd.type) {
    case 'join':
      return 'Already joined';

    case 'leave': {
      if (room.phase === 'lobby') room.members = room.members.filter((m) => m.id !== playerId);
      else {
        member.absent = true;
        member.connected = false;
      }
      if (isHost) {
        const next = room.members.find((m) => m.id === cmd.successor && !m.absent) ?? room.members.find((m) => m.connected && !m.absent && m.id !== playerId);
        room.hostId = next?.id ?? null;
        room.hostLostAt = null;
      }
      afterPresenceChange(room, env);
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
      if (!r || r.stage !== 'reveal') return null;
      if (!r.seen.includes(playerId)) r.seen.push(playerId);
      afterPresenceChange(room, env);
      return null;
    }

    case 'clueDone': {
      if (!r || r.stage !== 'clues') return 'Not now';
      // Sent for a turn that has already ended (a double tap, or the host skipped it): nothing to do.
      if (cmd.turn !== r.turn) return null;
      if (speakerOf(r) !== playerId && !isHost) return "It's not your turn";
      r.turn += 1;
      settleClues(room, env);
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
  }
}

function admin(room: WordsRoom, action: WordsAdmin, env: Env): string | null {
  const r = room.phase === 'round' ? room.round : null;
  switch (action.kind) {
    case 'kick': {
      if (action.player === room.hostId) return null;
      if (room.phase === 'lobby') room.members = room.members.filter((m) => m.id !== action.player);
      else {
        const m = room.members.find((x) => x.id === action.player);
        if (m) {
          m.absent = true;
          m.connected = false;
          // Their saved token stops working, so reconnecting can't undo this, and the server closes their sockets.
          // The host can still let them back in with a rejoin code.
          m.token = env.id();
          if (!room.kicked?.includes(m.id)) room.kicked = [...(room.kicked ?? []), m.id];
        }
      }
      afterPresenceChange(room, env);
      return null;
    }
    case 'rejoinCode': {
      const code = env.id().replace(/[^A-Z0-9]/gi, '').slice(0, 5).toUpperCase();
      for (const [existing, id] of Object.entries(room.rejoinCodes)) if (id === action.player) delete room.rejoinCodes[existing];
      room.rejoinCodes[code] = action.player;
      return null;
    }
    case 'transferHost': {
      const next = room.members.find((m) => m.id === action.player);
      if (!next) return null;
      room.hostId = next.id;
      room.hostLostAt = next.connected ? null : env.now;
      return null;
    }
    case 'skip':
      // A skip meant for a stage or clue turn that has already passed (e.g. it crossed with the speaker's own Done)
      // must not skip the next one too.
      if (!r || action.stage !== r.stage || (r.stage === 'clues' && action.turn !== r.turn)) return null;
      if (r.stage === 'reveal') startClues(room, env);
      else if (r.stage === 'clues') {
        r.turn += 1;
        settleClues(room, env);
      } else if (r.stage === 'discuss') startVote(room);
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
      room.members = room.members.filter((m) => !m.absent);
      room.kicked = [];
      return null;
  }
}

function afterPresenceChange(room: WordsRoom, env: Env) {
  const r = room.round;
  if (room.phase !== 'round' || !r) return;
  if (r.stage === 'reveal' && present(room).every((m) => !r.order.includes(m.id) || r.seen.includes(m.id))) startClues(room, env);
  else if (r.stage === 'clues') settleClues(room, env);
  else if (r.stage === 'vote') tryCloseVote(room);
  else if (r.stage === 'guess' && !isPresent(room, r.impostor)) finishRound(room);
}

/* ---------- timers ---------- */

export function wordsNextAlarm(room: WordsRoom): number | null {
  const times: number[] = [];
  if (room.deadline !== null) times.push(room.deadline);
  // Handing the host over needs someone connected to take it; when everyone has left, a reconnect does it instead.
  if (room.hostId && room.hostLostAt !== null && room.members.some((m) => m.connected && !m.absent && m.id !== room.hostId)) {
    times.push(room.hostLostAt + HOST_GRACE_MS);
  }
  if (room.phase === 'round') {
    for (const m of room.members) if (!m.connected && !m.absent) times.push(m.lastSeen + ABSENT_AFTER_MS);
  }
  return times.length ? Math.min(...times) : null;
}

export function tickWords(room: WordsRoom, env: Env) {
  if (room.hostId === null) {
    // Nobody was around to take over when the host left; the first person here now does.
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
  if (room.phase === 'round') {
    let changed = false;
    for (const m of room.members) {
      if (!m.connected && !m.absent && env.now >= m.lastSeen + ABSENT_AFTER_MS) {
        m.absent = true;
        changed = true;
      }
    }
    if (changed) afterPresenceChange(room, env);
  }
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
  players: { id: PlayerId; name: string; connected: boolean; absent: boolean; isHost: boolean; score: number }[];
  you: {
    id: PlayerId;
    name: string;
    isHost: boolean;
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
    order: PlayerId[];
    turn: PlayerId | null;
    /** Which clue turn it is; `clueDone` and a clue-turn skip send it back. */
    turnIndex: number;
    /** Which time round the table this is (from 1), and how many there are. */
    clueRound: number;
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
  rejoinCodes: { code: string; name: string }[] | null;
  tvConnected: boolean;
}

/** A word as text in both languages, so every phone shows the same thing whatever topics list it was built with. */
function wordAt(topic: string, index: number): Word {
  const word = topicById(topic)?.words[index];
  return word ? { en: word.en, bn: word.bn } : { en: '?', bn: '?' };
}

export function viewWords(room: WordsRoom, viewer: PlayerId | 'tv'): WordsRoomView {
  const me = viewer === 'tv' ? undefined : room.members.find((m) => m.id === viewer);
  const r = room.round;
  const inRound = !!me && !!r && r.order.includes(me.id);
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
    players: room.members.map((m) => ({ id: m.id, name: m.name, connected: m.connected, absent: m.absent, isHost: m.id === room.hostId, score: room.scores[m.id] ?? 0 })),
    you: me
      ? {
          id: me.id,
          name: me.name,
          isHost: me.id === room.hostId,
          inRound,
          impostor: inRound && r!.impostor === me.id,
          word: inRound && r!.impostor !== me.id ? wordAt(r!.topic, r!.word) : null,
          wordCell: inRound && r!.impostor !== me.id ? cellOf(r!.word) : null,
          seen: !!r?.seen.includes(me.id),
          myVote: r?.votes[me.id],
          choices: r?.stage === 'guess' && r.impostor === me.id ? gridWords : [],
        }
      : null,
    round: r
      ? {
          number: r.number,
          topic: r.topic,
          topicName: { ...(topicById(r.topic)?.name ?? { en: r.topic, bn: r.topic }) },
          grid: gridWords,
          stage: r.stage,
          order: r.order,
          turn: r.stage === 'clues' ? speakerOf(r) ?? null : null,
          turnIndex: r.turn,
          clueRound: Math.min(Math.floor(r.turn / r.order.length), (r.clueRounds ?? 1) - 1) + 1,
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
    rejoinCodes: me && me.id === room.hostId ? Object.entries(room.rejoinCodes).map(([code, id]) => ({ code, name: nameOf(room, id) })) : null,
    tvConnected: room.tvConnected,
  };
}
