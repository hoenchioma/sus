// The team word game on a 5×5 grid, mostly played on the TV. Two teams each have a leader; the leaders' phones show
// which words are their team's. On a team's turn its leader says a one-word clue and a number out loud (and may type
// them, which shows them on the TV and limits the team to number + 1 guesses). Guessing a word reveals it: your own
// team's word lets you go on, a bystander or the other team's word ends the turn, and the assassin loses the game.
// A team wins once all its words are revealed, whoever revealed the last one.
//
// Two ways to pick the words: the host taps what the guessing team calls out ('host'), or every guesser votes on
// their phone and a strict majority of the team's guessers reveals the word ('vote').
//
// Who is in a board follows the rules every game shares (`core/people.ts`): a phone that goes offline stays in it and
// is waited for; a player the host kicks, who leaves, or who arrives mid-board watches it, and is back for the next
// board (and in the next lobby); a banned player is out until unbanned.
import { canStandIn, chooseHost, forgetOwner, HOST_GRACE_MS, handOverHost, hostIsBack, peopleOf, tickHost, type Env, type Member, type RoomPeople } from '../mafia/online';
import { banMember, BANNED_MESSAGE, isBanned, leaveGame, nextGameMembers, offlinePlayers, takeOut, unban, type Ban, type OutReason } from '../core/people';
import type { WordLang } from '../words/topics';
import { GRID_WORD_LISTS } from './wordlists';
import { GRID_THEMES, isLinkWord, themesOfWord, type GridTheme } from './themes';

type PlayerId = string;

export type GridTeam = 'a' | 'b';
export const GRID_TEAMS: GridTeam[] = ['a', 'b'];
export type CardKind = GridTeam | 'neutral' | 'assassin';
export type GridMode = 'host' | 'vote';
/** How linked the board's words are: at random, or with clusters of words that share a theme, split between kinds. */
export type GridHardness = 'easy' | 'medium' | 'hard';
export const GRID_HARDNESS: GridHardness[] = ['easy', 'medium', 'hard'];

export const GRID_CARDS = 25;
/** The starting team has one word more, to make up for going first. */
export const STARTER_WORDS = 9;
export const OTHER_WORDS = 8;
export const NEUTRAL_WORDS = 7;
export const MAX_GRID_PLAYERS = 20;
/** In vote mode: a leader and at least one guesser. */
export const MIN_TEAM_PLAYERS = 2;
export const MAX_CLUE_COUNT = 9;
/** Words dealt recently are kept off the next boards while the list has enough others. */
const RECENT_WORDS = 150;
/** Words the host may replace on one board before play: enough for the odd unknown word, not for re-rolling it. */
export const MAX_REPLACES = 10;

export const otherTeam = (team: GridTeam): GridTeam => (team === 'a' ? 'b' : 'a');

export interface GridSettings {
  mode: GridMode;
  /** The language the board is dealt in. The interface around it is always English. */
  lang: WordLang;
  /** Missing in rooms saved before it existed: see `hardnessOf`. */
  hardness?: GridHardness;
}

/** The room's board hardness; a room saved before the setting existed deals medium boards. */
export const hardnessOf = (settings: GridSettings): GridHardness => settings.hardness ?? 'medium';

export interface GridCard {
  word: string;
  kind: CardKind;
  revealed: boolean;
}

export interface GridClue {
  word: string;
  count: number;
}

export interface GridBoard {
  number: number;
  starter: GridTeam;
  cards: GridCard[];
  turn: GridTeam;
  /** Only if the leader typed it; then the team may make at most `count + 1` guesses this turn. */
  clue: GridClue | null;
  /** Words revealed this turn. */
  guesses: number;
  /** Vote mode: each guesser's choice this turn (a card index, or ending the turn). Cleared after every reveal. */
  votes: Record<PlayerId, number | 'end'>;
  winner: GridTeam | null;
  ending: 'words' | 'assassin' | 'host' | null;
  /** The card revealed last, for the TV to point at. */
  last: number | null;
  /** Leaders replaced or taken out during this board: they've seen the key, so they don't vote until the next one. */
  sawKey?: PlayerId[];
  /** Cards whose word the host replaced before play, in order (a card can appear more than once). */
  replaced?: number[];
}

export interface GridRoom {
  kind: 'grid';
  code: string;
  createdAt: number;
  members: Member[];
  hostId: PlayerId | null;
  hostLostAt: number | null;
  ownerId?: PlayerId | null;
  /** See `RoomPeople.rejoinByName`. */
  rejoinByName?: boolean;
  settings: GridSettings;
  leaders: Record<GridTeam, PlayerId | null>;
  /** Who is on which team. Only vote mode uses it beyond the leaders. */
  teams: Record<PlayerId, GridTeam>;
  phase: 'lobby' | 'play' | 'over';
  board: GridBoard | null;
  boards: number;
  recent: string[];
  cue: { seq: number; id: string } | null;
  tvConnected: boolean;
  /** See `RoomPeople.banned`. */
  banned?: Ban[];
}

export type GridCommand =
  | { type: 'join'; name: string }
  | { type: 'leave'; successor?: PlayerId }
  | { type: 'configure'; settings: Partial<GridSettings> }
  /** A player picks their own team (or none), between boards. */
  | { type: 'pickTeam'; team: GridTeam | null }
  | { type: 'start' }
  | { type: 'clue'; word: string; count: number }
  /** Vote mode: a guesser's choice, or `null` to take their vote back. */
  | { type: 'vote'; card: number | 'end' | null }
  | { type: 'admin'; action: GridAdmin };

export type GridAdmin =
  | { kind: 'leader'; team: GridTeam; player: PlayerId | null }
  | { kind: 'team'; player: PlayerId; team: GridTeam | null }
  | { kind: 'shuffleTeams' }
  /** Says whose turn it was meant for, so a tap that lands after the turn has passed does nothing. */
  | { kind: 'reveal'; card: number; team: GridTeam }
  | { kind: 'endTurn'; team: GridTeam }
  /**
   * Before play starts: swaps a word nobody knows for another, keeping the card's kind. See `boardUntouched`. Says which
   * word it was meant for, so a repeated tap doesn't replace the new word too.
   */
  | { kind: 'replaceWord'; card: number; word?: string }
  /** In the lobby: out of the lobby. During a board: out of it, watching, and back for the next one. */
  | { kind: 'kick'; player: PlayerId }
  /** Out like a kick, and can't come back to the room until unbanned. */
  | { kind: 'ban'; player: PlayerId }
  | { kind: 'unban'; player: PlayerId }
  | { kind: 'transferHost'; player: PlayerId }
  /** Stops the board; the key is shown. */
  | { kind: 'end' }
  /** Deals a new board with the same teams and leaders. */
  | { kind: 'newBoard' }
  | { kind: 'lobby' };

export function createGridRoom(code: string, now: number): GridRoom {
  return {
    kind: 'grid',
    code,
    createdAt: now,
    members: [],
    hostId: null,
    hostLostAt: null,
    settings: { mode: 'host', lang: 'en', hardness: 'medium' },
    leaders: { a: null, b: null },
    teams: {},
    phase: 'lobby',
    board: null,
    boards: 0,
    recent: [],
    cue: null,
    tvConnected: false,
  };
}

const here = (m: Member) => m.connected && !m.absent;
const nameOf = (room: GridRoom, id: PlayerId) => room.members.find((m) => m.id === id)?.name ?? '?';

function cue(room: GridRoom, id: string) {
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

/** The team a player plays for: their leader slot, else (in vote mode) the team they're on. */
export function teamOf(room: GridRoom, id: PlayerId): GridTeam | null {
  if (room.leaders.a === id) return 'a';
  if (room.leaders.b === id) return 'b';
  return room.settings.mode === 'vote' ? room.teams[id] ?? null : null;
}

/**
 * The guessers whose votes count now: the team's players in this board, leader aside, and nobody who led this board.
 * A guesser whose phone is offline still counts: the vote waits for them, so a phone dropping never changes the
 * majority (and never settles a vote). The host can take them out of the board, or reveal the word directly.
 */
function guessersOf(room: GridRoom, team: GridTeam) {
  return room.members.filter((m) => !m.absent && room.teams[m.id] === team && room.leaders[team] !== m.id && !room.board?.sawKey?.includes(m.id));
}

/** Votes needed to reveal a word or end the turn: a strict majority of the team's guessers. */
const majority = (guessers: number) => Math.floor(guessers / 2) + 1;

/* ---------- joining ---------- */

/** A fresh lobby holding the same people, so switching games doesn't make anyone rejoin. */
export function gridRoomWithPeople(people: RoomPeople): GridRoom | string {
  const carried = peopleOf(people);
  if (carried.members.length > MAX_GRID_PLAYERS) return `This game takes at most ${MAX_GRID_PLAYERS} players`;
  return Object.assign(createGridRoom(people.code, people.createdAt), carried);
}

/** Joins the room at any time: mid-board a newcomer watches, and is in the next board (in vote mode, once on a team). */
export function joinGrid(room: GridRoom, name: string, env: Env): Member | string {
  const clean = name.trim().slice(0, 20);
  if (!clean) return 'Enter a name';
  if (isBanned(room, { name: clean })) return BANNED_MESSAGE;
  if (room.members.some((m) => m.name.toLowerCase() === clean.toLowerCase())) return 'That name is taken';
  if (room.members.length >= MAX_GRID_PLAYERS) return 'The room is full';
  const member: Member = { id: env.id(), name: clean, token: env.id(), connected: true, lastSeen: env.now, absent: false };
  if (room.phase === 'play') takeOut(member, 'watching');
  room.members.push(member);
  if (room.hostId === null) chooseHost(room, member, env.now);
  return member;
}

/**
 * A phone opened or closed. Being offline doesn't take anyone out of the board: it waits for them. Votes are settled
 * only by someone voting, so a phone dropping never turns a teammate's lone "what about this?" into a reveal.
 */
export function setGridConnected(room: GridRoom, playerId: PlayerId, connected: boolean, now: number) {
  const member = room.members.find((m) => m.id === playerId);
  if (!member) return;
  member.connected = connected;
  member.lastSeen = now;
  if (!connected) {
    if (playerId === room.hostId) room.hostLostAt = now;
    return;
  }
  // Out of a board that has since ended (or marked away by the old absence timer): back in for the next one.
  if (member.absent && member.out !== 'banned' && (room.phase !== 'play' || member.out === undefined)) backIn(member);
  hostIsBack(room, member);
}

/** In-board players whose phones are offline and whom the board needs (leaders, and in vote mode guessers), for the host. */
export function gridOffline(room: GridRoom) {
  const b = room.board;
  if (room.phase !== 'play' || !b) return [];
  const needed = (m: Member) =>
    GRID_TEAMS.some((t) => room.leaders[t] === m.id) || (room.settings.mode === 'vote' && !!room.teams[m.id] && !b.sawKey?.includes(m.id));
  return offlinePlayers(room, needed);
}

function backIn(member: Member) {
  member.absent = false;
  delete member.out;
}

/** Everyone out of the board who is here (and not banned) is back in, for the next board. */
function everyoneBackIn(room: GridRoom) {
  const banned = new Set((room.banned ?? []).map((b) => b.id));
  for (const m of room.members) if (m.absent && m.connected && m.out !== 'banned' && !banned.has(m.id)) backIn(m);
}

/**
 * Takes a player out of the board being played (or between boards): they watch, and can't act. A leader stops leading
 * (the host picks the team's new leader; mid-board they count as having seen the key); a guesser's vote is dropped.
 * Nothing is recounted here: a vote is only settled by someone voting.
 */
function outOfBoard(room: GridRoom, member: Member, reason: OutReason) {
  takeOut(member, reason);
  const b = room.phase === 'play' ? room.board : null;
  for (const team of GRID_TEAMS) {
    if (room.leaders[team] !== member.id) continue;
    room.leaders[team] = null;
    if (b && !b.sawKey?.includes(member.id)) b.sawKey = [...(b.sawKey ?? []), member.id];
  }
  if (room.board) delete room.board.votes[member.id];
}

/** Takes a player out of the lobby for good: off their team and out of any leader slot. */
function dropFromLobby(room: GridRoom, id: PlayerId) {
  room.members = room.members.filter((m) => m.id !== id);
  delete room.teams[id];
  for (const team of GRID_TEAMS) if (room.leaders[team] === id) room.leaders[team] = null;
}

/** Puts a player on a team between boards. Leading the other team stops when they move. */
function setTeam(room: GridRoom, id: PlayerId, team: GridTeam | null) {
  for (const t of GRID_TEAMS) if (room.leaders[t] === id && t !== team) room.leaders[t] = null;
  if (team) room.teams[id] = team;
  else delete room.teams[id];
}

/* ---------- boards ---------- */

/** Why a board can't be dealt now, or null. */
export function startProblem(room: GridRoom): string | null {
  const { a, b } = room.leaders;
  const present = (id: PlayerId | null) => !!id && room.members.some((m) => m.id === id && !m.absent);
  if (!present(a) || !present(b)) return 'Choose a leader for each team';
  if (a === b) return 'The two leaders must be different players';
  if (room.settings.mode === 'vote') {
    for (const team of GRID_TEAMS) {
      const players = room.members.filter((m) => !m.absent && room.teams[m.id] === team);
      if (players.length < MIN_TEAM_PLAYERS) return `Each team needs at least ${MIN_TEAM_PLAYERS} players`;
    }
  }
  return null;
}

/** How many clusters of linked words a board gets at each hardness, and how they're made. */
const CLUSTERS: Record<Exclude<GridHardness, 'easy'>, { count: number; min: number; max: number; linkWeight: number; assassin: number }> = {
  // Two small clusters among random words: a clue has to steer around a near miss or two.
  medium: { count: 2, min: 3, max: 4, linkWeight: 1, assassin: 0.3 },
  // Four bigger clusters, favouring words with two meanings (which tie the clusters to each other), and usually the
  // assassin hiding in one of them.
  hard: { count: 4, min: 4, max: 5, linkWeight: 4, assassin: 0.75 },
};

export interface DealtBoard {
  starter: GridTeam;
  cards: { word: string; kind: CardKind }[];
  /** The linked words dealt on purpose (by card index), one cluster per theme. Easy boards have none. */
  clusters: { theme: GridTheme; cards: number[] }[];
}

/** Picks `n` different items, each with a chance in proportion to its weight. */
function weightedPicks<T>(items: readonly T[], n: number, weight: (item: T) => number, random: () => number): T[] {
  const left = [...items];
  const out: T[] = [];
  while (out.length < n && left.length) {
    let r = random() * left.reduce((sum, item) => sum + weight(item), 0);
    let i = 0;
    while (i < left.length - 1 && (r -= weight(left[i]!)) >= 0) i++;
    out.push(left.splice(i, 1)[0]!);
  }
  return out;
}

/**
 * Deals a board's 25 words and their kinds, keeping recent words off it while the list has enough others. Easy: the
 * words at random. Medium and hard: a few themes each give several words (a cluster), the rest are random; each
 * cluster is split across kinds (always a word of each team, on bigger ones a bystander or the assassin too), so a
 * clue for one team's words in it also pulls towards the other team's. Uses only `random`.
 */
export function dealBoard(lang: WordLang, hardness: GridHardness, recent: readonly string[], random: () => number): DealtBoard {
  const list = GRID_WORD_LISTS[lang];
  const fresh = list.filter((w) => !recent.includes(w));
  const pool = fresh.length >= GRID_CARDS ? fresh : list;
  if (hardness === 'easy') {
    const words = shuffle(pool, random).slice(0, GRID_CARDS);
    const starter: GridTeam = random() < 0.5 ? 'a' : 'b';
    const kinds = shuffle<CardKind>(
      [
        ...Array<CardKind>(STARTER_WORDS).fill(starter),
        ...Array<CardKind>(OTHER_WORDS).fill(otherTeam(starter)),
        ...Array<CardKind>(NEUTRAL_WORDS).fill('neutral'),
        'assassin',
      ],
      random,
    );
    return { starter, cards: words.map((word, i) => ({ word, kind: kinds[i]! })), clusters: [] };
  }
  const shape = CLUSTERS[hardness];
  const starter: GridTeam = random() < 0.5 ? 'a' : 'b';
  const available = new Set(pool);
  const clusters: { theme: GridTheme; words: string[] }[] = [];
  for (const theme of shuffle(Object.keys(GRID_THEMES[lang]) as GridTheme[], random)) {
    if (clusters.length >= shape.count) break;
    const size = shape.min + Math.floor(random() * (shape.max - shape.min + 1));
    const options = GRID_THEMES[lang][theme].filter((w) => available.has(w));
    if (options.length < size) continue;
    const words = weightedPicks(options, size, (w) => (isLinkWord(lang, w) ? shape.linkWeight : 1), random);
    for (const w of words) available.delete(w);
    clusters.push({ theme, words });
  }
  const linked = clusters.reduce((n, c) => n + c.words.length, 0);
  const filler = shuffle([...available], random).slice(0, GRID_CARDS - linked);

  // The kinds still to hand out.
  const left: Record<CardKind, number> = { a: 0, b: 0, neutral: NEUTRAL_WORDS, assassin: 1 };
  left[starter] = STARTER_WORDS;
  left[otherTeam(starter)] = OTHER_WORDS;
  const take = (kind: CardKind): CardKind => {
    left[kind] -= 1;
    return kind;
  };
  // Any kind but the assassin, in proportion to how many of each are left.
  const draw = (): CardKind => take(weightedPicks((['a', 'b', 'neutral'] as const).filter((k) => left[k] > 0), 1, (k) => left[k], random)[0]!);
  const withAssassin = clusters.length && random() < shape.assassin ? Math.floor(random() * clusters.length) : -1;
  const entries: { word: string; kind: CardKind; cluster: number }[] = [];
  clusters.forEach((c, i) => {
    const kinds: CardKind[] = [take('a'), take('b')];
    if (i === withAssassin) kinds.push(take('assassin'));
    else if (c.words.length >= 4) kinds.push(take('neutral'));
    while (kinds.length < c.words.length) kinds.push(draw());
    shuffle(kinds, random).forEach((kind, j) => entries.push({ word: c.words[j]!, kind, cluster: i }));
  });
  const rest = shuffle(
    (Object.keys(left) as CardKind[]).flatMap((k) => Array<CardKind>(left[k]).fill(k)),
    random,
  );
  filler.forEach((word, i) => entries.push({ word, kind: rest[i]!, cluster: -1 }));
  const placed = shuffle(entries, random);
  return {
    starter,
    cards: placed.map(({ word, kind }) => ({ word, kind })),
    clusters: clusters.map((c, i) => ({ theme: c.theme, cards: placed.flatMap((e, j) => (e.cluster === i ? [j] : [])) })),
  };
}

/**
 * A word to put in place of `old` on the board: never one on it, and off recent boards while the list has others.
 * On medium and hard boards, a word from one of the old word's themes if one is free (the theme with the most words
 * on the board first), so the board stays as linked as it was; otherwise any word.
 */
export function replacementWord(lang: WordLang, hardness: GridHardness, board: readonly string[], recent: readonly string[], old: string, random: () => number): string | null {
  const onBoard = new Set(board);
  const fresh = (w: string) => !onBoard.has(w) && !recent.includes(w);
  const pick = (words: string[]) => (words.length ? words[Math.floor(random() * words.length)]! : null);
  if (hardness !== 'easy') {
    const themes = themesOfWord(lang, old)
      .map((theme) => ({ theme, n: GRID_THEMES[lang][theme].filter((w) => w !== old && onBoard.has(w)).length }))
      .sort((x, y) => y.n - x.n);
    for (const { theme } of themes) {
      const word = pick(GRID_THEMES[lang][theme].filter(fresh));
      if (word) return word;
    }
  }
  const list = GRID_WORD_LISTS[lang];
  return pick(list.filter(fresh)) ?? pick(list.filter((w) => !onBoard.has(w)));
}

/** Nothing has happened on the board yet: no clue typed, no vote, no word revealed, the first turn still on. */
export const boardUntouched = (b: GridBoard) =>
  b.turn === b.starter && b.guesses === 0 && !b.clue && Object.keys(b.votes).length === 0 && b.cards.every((c) => !c.revealed);

function deal(room: GridRoom, env: Env): string | null {
  everyoneBackIn(room);
  const problem = startProblem(room);
  if (problem) return problem;
  // Leaders are on their own teams, whatever the mode, so switching to vote mode later keeps them there.
  for (const team of GRID_TEAMS) room.teams[room.leaders[team]!] = team;
  const { starter, cards } = dealBoard(room.settings.lang, hardnessOf(room.settings), room.recent, env.random);
  room.boards += 1;
  room.board = {
    number: room.boards,
    starter,
    cards: cards.map(({ word, kind }) => ({ word, kind, revealed: false })),
    turn: starter,
    clue: null,
    guesses: 0,
    votes: {},
    winner: null,
    ending: null,
    last: null,
  };
  room.recent = [...room.recent, ...cards.map((c) => c.word)].slice(-RECENT_WORDS);
  room.phase = 'play';
  cue(room, `turn:${starter}`);
  return null;
}

function endTurn(room: GridRoom) {
  const b = room.board!;
  b.turn = otherTeam(b.turn);
  b.clue = null;
  b.guesses = 0;
  b.votes = {};
  cue(room, `turn:${b.turn}`);
}

function finish(room: GridRoom, winner: GridTeam | null, ending: NonNullable<GridBoard['ending']>) {
  const b = room.board!;
  b.winner = winner;
  b.ending = ending;
  b.votes = {};
  room.phase = 'over';
  // The board is over: whoever sat it out and is here plays the next one.
  everyoneBackIn(room);
  cue(room, ending === 'assassin' ? 'assassin' : ending === 'host' ? 'over' : `win:${winner}`);
}

/** Reveals a card for the team whose turn it is, and plays out what it means. */
function reveal(room: GridRoom, index: number) {
  const b = room.board!;
  const card = b.cards[index]!;
  const team = b.turn;
  card.revealed = true;
  b.last = index;
  b.guesses += 1;
  b.votes = {};
  if (card.kind === 'assassin') return finish(room, otherTeam(team), 'assassin');
  // Either team can finish here: revealing the other team's last word wins it for them.
  for (const t of GRID_TEAMS) if (b.cards.every((c) => c.kind !== t || c.revealed)) return finish(room, t, 'words');
  if (card.kind !== team) return endTurn(room);
  if (b.clue && b.guesses >= b.clue.count + 1) endTurn(room);
}

/** Vote mode: acts on a choice that a strict majority of the guessing team's guessers agree on. */
/**
 * Settles the choice just voted for, if a majority of the team's guessers now agree on it. Only that choice: after
 * someone is taken out, an older choice can already have a majority, and it waits for a vote for it, so a guesser who
 * votes for something else (or takes their vote back) never reveals it.
 */
function countVotes(room: GridRoom, cast: number | 'end') {
  const b = room.phase === 'play' ? room.board : null;
  if (!b || room.settings.mode !== 'vote') return;
  const guessers = guessersOf(room, b.turn);
  if (!guessers.length) return;
  const n = guessers.filter((m) => b.votes[m.id] === cast).length;
  if (n < majority(guessers.length)) return;
  if (cast === 'end') {
    if (b.guesses > 0) endTurn(room);
  } else if (!b.cards[cast]?.revealed) {
    reveal(room, cast);
  }
}

/* ---------- commands ---------- */

const isCard = (room: GridRoom, card: unknown): card is number =>
  typeof card === 'number' && Number.isInteger(card) && card >= 0 && card < (room.board?.cards.length ?? 0);

export function applyGrid(room: GridRoom, playerId: PlayerId, cmd: GridCommand, env: Env): string | null {
  const member = room.members.find((m) => m.id === playerId);
  if (!member) return 'Unknown player';
  const isHost = room.hostId === playerId;
  // Someone out of this board (taken out, left and back to watch, or arrived mid-board) can't play in it, from any
  // phone; they can still leave, and a host can still run the room.
  if (member.absent && cmd.type !== 'leave' && !(cmd.type === 'admin' && isHost)) return "You're not in this game";
  member.lastSeen = env.now;
  const b = room.phase === 'play' ? room.board : null;

  switch (cmd.type) {
    case 'join':
      return 'Already joined';

    case 'leave': {
      forgetOwner(room, playerId);
      if (room.phase === 'lobby') dropFromLobby(room, playerId);
      else {
        // Out of this board (every phone on the seat is closed); back by name, they watch it.
        leaveGame(member, env);
        outOfBoard(room, member, 'left');
      }
      if (isHost) {
        const next = room.members.find((m) => m.id === cmd.successor && !m.absent) ?? room.members.find((m) => here(m) && m.id !== playerId);
        handOverHost(room, next, env.now);
      }
      return null;
    }

    case 'configure': {
      if (!isHost) return 'Only the host can change settings';
      if (room.phase === 'play') return 'Finish this board first';
      const s = cmd.settings ?? {};
      if (s.mode === 'host' || s.mode === 'vote') room.settings.mode = s.mode;
      if (s.lang === 'en' || s.lang === 'bn') room.settings.lang = s.lang;
      if (GRID_HARDNESS.includes(s.hardness as GridHardness)) room.settings.hardness = s.hardness;
      return null;
    }

    case 'pickTeam': {
      if (room.phase === 'play') return 'Teams change between boards';
      if (cmd.team !== null && cmd.team !== 'a' && cmd.team !== 'b') return 'Pick a team';
      setTeam(room, playerId, cmd.team);
      return null;
    }

    case 'start': {
      if (!isHost) return 'Only the host can start';
      if (room.phase !== 'lobby') return 'Already started';
      return deal(room, env);
    }

    case 'clue': {
      if (!b) return 'Not now';
      if (room.leaders[b.turn] !== playerId) return "Only the leader whose turn it is gives the clue";
      if (b.guesses > 0) return 'The guessing has started';
      const word = String(cmd.word ?? '').trim();
      if (!word) return 'Type the clue';
      if (/\s/.test(word)) return 'One word only';
      if (word.length > 24) return 'That clue is too long';
      const count = Number(cmd.count);
      if (!Number.isInteger(count) || count < 1 || count > MAX_CLUE_COUNT) return `Pick a number from 1 to ${MAX_CLUE_COUNT}`;
      if (b.cards.some((c) => !c.revealed && c.word.toLocaleLowerCase() === word.toLocaleLowerCase())) return "The clue can't be a word on the board";
      b.clue = { word, count };
      return null;
    }

    case 'vote': {
      if (!b) return 'Not now';
      if (room.settings.mode !== 'vote') return 'The host picks the words in this game';
      if (room.leaders[b.turn] === playerId) return 'Leaders give the clues, not the guesses';
      if (room.teams[playerId] !== b.turn) return "It's not your team's turn";
      if (b.sawKey?.includes(playerId)) return 'You led this board, so you sit out the guessing until the next one';
      if (cmd.card === null) delete b.votes[playerId];
      else if (cmd.card === 'end') {
        if (b.guesses === 0) return 'Make at least one guess first';
        b.votes[playerId] = 'end';
      } else {
        if (!isCard(room, cmd.card) || b.cards[cmd.card]!.revealed) return 'Pick a word that is still hidden';
        b.votes[playerId] = cmd.card;
      }
      if (cmd.card !== null) countVotes(room, cmd.card);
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

function admin(room: GridRoom, action: GridAdmin, env: Env): string | null {
  const b = room.phase === 'play' ? room.board : null;
  switch (action.kind) {
    case 'leader': {
      if (action.team !== 'a' && action.team !== 'b') return 'Pick a team';
      const player = action.player === null ? null : room.members.find((m) => m.id === action.player && !m.absent);
      if (action.player !== null && !player) return 'Pick a player who is here';
      if (!b) {
        if (player) setTeam(room, player.id, action.team);
        room.leaders[action.team] = player?.id ?? null;
        return null;
      }
      // Mid-board, e.g. a leader's phone died or the leader was taken out: someone else on that team takes over the key.
      if (!player) return 'Each team needs a leader';
      if (room.leaders[otherTeam(action.team)] === player.id) return 'They lead the other team';
      if (room.settings.mode === 'vote' && room.teams[player.id] !== action.team) return 'Pick someone on that team';
      const old = room.leaders[action.team];
      if (old && old !== player.id) b.sawKey = [...(b.sawKey ?? []), old];
      room.leaders[action.team] = player.id;
      room.teams[player.id] = action.team;
      delete b.votes[player.id];
      if (old) delete b.votes[old];
      return null;
    }
    case 'team': {
      if (b) return 'Teams change between boards';
      if (action.team !== null && action.team !== 'a' && action.team !== 'b') return 'Pick a team';
      if (!room.members.some((m) => m.id === action.player)) return null;
      setTeam(room, action.player, action.team);
      return null;
    }
    case 'shuffleTeams': {
      if (b) return 'Teams change between boards';
      // Leaders stay on their teams; everyone else is dealt out so the teams differ by one at most.
      const sizes = { a: 0, b: 0 };
      const teams: Record<PlayerId, GridTeam> = {};
      for (const team of GRID_TEAMS) {
        const leader = room.leaders[team];
        if (leader) {
          teams[leader] = team;
          sizes[team] += 1;
        }
      }
      const rest = room.members.filter((m) => !m.absent && !teams[m.id]);
      for (const m of shuffle(rest, env.random)) {
        const team: GridTeam = sizes.a === sizes.b ? (env.random() < 0.5 ? 'a' : 'b') : sizes.a < sizes.b ? 'a' : 'b';
        teams[m.id] = team;
        sizes[team] += 1;
      }
      room.teams = teams;
      return null;
    }
    case 'reveal': {
      // Sent for a turn that has passed (or a board that's over): the host saw a stale screen.
      if (!b || action.team !== b.turn) return null;
      if (!isCard(room, action.card)) return 'Pick a word';
      if (b.cards[action.card]!.revealed) return null;
      reveal(room, action.card);
      return null;
    }
    case 'replaceWord': {
      // Only while nobody has used the board: a clue or a guess may already have built on the word.
      if (!b || !boardUntouched(b)) return 'Words can only be replaced before play starts';
      if (!isCard(room, action.card)) return 'Pick a word';
      // A host who leads a team (or did on this board) has seen the key: swapping words would let them steer the board.
      if (GRID_TEAMS.some((t) => room.leaders[t] === room.hostId) || b.sawKey?.includes(room.hostId!)) return "You've seen the key, so you can't replace words";
      const card = b.cards[action.card]!;
      if (action.word !== undefined && action.word !== card.word) return null;
      if ((b.replaced?.length ?? 0) >= MAX_REPLACES) return `At most ${MAX_REPLACES} words can be replaced on one board`;
      const words = b.cards.map((c) => c.word);
      const word = replacementWord(room.settings.lang, hardnessOf(room.settings), words, room.recent, card.word, env.random);
      if (!word) return 'There is no other word to put there';
      // The kind stays, so the leaders' keys don't change.
      card.word = word;
      b.replaced = [...(b.replaced ?? []), action.card];
      room.recent = [...room.recent, word].slice(-RECENT_WORDS);
      return null;
    }
    case 'endTurn':
      // A double tap, or one sent just as the turn ended some other way, mustn't end the next team's turn too.
      if (!b || action.team !== b.turn) return null;
      endTurn(room);
      return null;
    case 'kick':
    case 'ban': {
      const m = room.members.find((x) => x.id === action.player);
      if (!m) return null;
      if (m.id === room.hostId) return "You can't remove yourself";
      forgetOwner(room, m.id);
      if (action.kind === 'ban') banMember(room, m, env);
      if (room.phase === 'lobby') dropFromLobby(room, m.id);
      // Out of this board: they watch the rest of it, their phone still connected (unless banned).
      else outOfBoard(room, m, action.kind === 'ban' ? 'banned' : 'kicked');
      return null;
    }
    case 'unban':
      unban(room, action.player);
      return null;
    case 'transferHost': {
      const next = room.members.find((m) => m.id === action.player && !m.absent);
      if (next) handOverHost(room, next, env.now);
      return null;
    }
    case 'end':
      if (!b) return null;
      finish(room, null, 'host');
      return null;
    case 'newBoard':
      if (room.phase !== 'over') return 'Finish this board first';
      return deal(room, env);
    case 'lobby': {
      room.phase = 'lobby';
      room.board = null;
      // Everyone here is in the lobby, those who sat the board out too; nobody banned, nor anyone out and gone.
      const next = nextGameMembers(room);
      for (const m of room.members) if (!next.some((n) => n.id === m.id)) dropFromLobby(room, m.id);
      room.members = next;
      if (room.hostId && !room.members.some((m) => m.id === room.hostId)) handOverHost(room, room.members.find((m) => m.connected), env.now);
      return null;
    }
    default:
      return 'Not now';
  }
}

/* ---------- timers ---------- */

export function gridNextAlarm(room: GridRoom): number | null {
  const times: number[] = [];
  // Handing the host over needs someone connected to take it; when everyone has left, a reconnect does it instead.
  if (room.hostId && room.hostLostAt !== null && canStandIn(room)) times.push(room.hostLostAt + HOST_GRACE_MS);
  return times.length ? Math.min(...times) : null;
}

export function tickGrid(room: GridRoom, env: Env) {
  tickHost(room, env.now);
}

/* ---------- views ---------- */

export interface GridCardView {
  word: string;
  /** Only for a revealed card, on a leader's phone, or once the board is over. Null means "not for you". */
  kind: CardKind | null;
  revealed: boolean;
}

export interface GridRoomView {
  kind: 'grid';
  code: string;
  phase: GridRoom['phase'];
  settings: Required<GridSettings>;
  hostName: string | null;
  /** `absent`: out of this board (kicked, left, banned, or arrived mid-board); `out` says why. */
  players: { id: PlayerId; name: string; connected: boolean; absent: boolean; out?: OutReason; isHost: boolean; team: GridTeam | null; leader: GridTeam | null }[];
  leaders: Record<GridTeam, PlayerId | null>;
  /** Why the host can't deal a board yet, if they can't. */
  problem: string | null;
  you: {
    id: PlayerId;
    name: string;
    isHost: boolean;
    /** Set when you're out of this board: you watch, with nothing private, and you're in the next one. */
    out: OutReason | null;
    team: GridTeam | null;
    /** The team this phone leads, if any. */
    leader: GridTeam | null;
    /** Vote mode: on the team whose turn it is, and not its leader. */
    canVote: boolean;
    /** The host, before play, who hasn't led a team on this board: they may replace a word. */
    canReplace: boolean;
    vote: number | 'end' | null;
  } | null;
  board: {
    number: number;
    starter: GridTeam;
    turn: GridTeam;
    cards: GridCardView[];
    /** Hidden words left per team. */
    left: Record<GridTeam, number>;
    clue: GridClue | null;
    guesses: number;
    /** Only with a typed clue. */
    guessesLeft: number | null;
    /** Vote mode: the votes that count now, for the guessing team. */
    votes: { voter: PlayerId; choice: number | 'end' }[];
    voters: number;
    needed: number;
    winner: GridTeam | null;
    ending: GridBoard['ending'];
    last: number | null;
    /** Nothing has happened on the board yet, so the host can still replace a word (see `boardUntouched`). */
    fresh: boolean;
    /** Until the first clue: the cards whose word the host replaced, so leaders planning it notice the new words. */
    replaced: number[];
  } | null;
  cue: GridRoom['cue'];
  tvConnected: boolean;
}

export function viewGrid(room: GridRoom, viewer: PlayerId | 'tv'): GridRoomView {
  const me = viewer === 'tv' ? undefined : room.members.find((m) => m.id === viewer);
  const b = room.board;
  // Nobody out of the board leads in it (taking a leader out empties their slot; this is a second line of defence).
  const myLead = me && !me.absent ? GRID_TEAMS.find((t) => room.leaders[t] === me.id) ?? null : null;
  // The key: a current leader's phone during play, and everyone once the board is over. Never the TV mid-board, nor a
  // leader who was replaced or taken out.
  const seesKey = !!b && (room.phase === 'over' || (room.phase === 'play' && myLead !== null));
  const voting = room.phase === 'play' && !!b && room.settings.mode === 'vote';
  const guessers = voting ? guessersOf(room, b!.turn) : [];
  const myTeam = me ? teamOf(room, me.id) : null;
  return {
    kind: 'grid',
    code: room.code,
    phase: room.phase,
    settings: { ...room.settings, hardness: hardnessOf(room.settings) },
    hostName: room.hostId ? nameOf(room, room.hostId) : null,
    players: room.members.map((m) => ({
      id: m.id,
      name: m.name,
      connected: m.connected,
      absent: m.absent,
      out: m.out,
      isHost: m.id === room.hostId,
      team: teamOf(room, m.id),
      leader: GRID_TEAMS.find((t) => room.leaders[t] === m.id) ?? null,
    })),
    leaders: room.leaders,
    problem: room.phase === 'play' ? null : startProblem(room),
    you: me
      ? {
          id: me.id,
          name: me.name,
          isHost: me.id === room.hostId,
          out: me.absent ? me.out ?? 'kicked' : null,
          team: myTeam,
          leader: myLead,
          canVote: voting && !me.absent && myLead === null && myTeam === b!.turn && !b!.sawKey?.includes(me.id),
          canReplace: room.phase === 'play' && !!b && boardUntouched(b) && me.id === room.hostId && myLead === null && !b.sawKey?.includes(me.id),
          vote: !me.absent ? b?.votes[me.id] ?? null : null,
        }
      : null,
    board: b
      ? {
          number: b.number,
          starter: b.starter,
          turn: b.turn,
          cards: b.cards.map((c) => ({ word: c.word, kind: c.revealed || seesKey ? c.kind : null, revealed: c.revealed })),
          left: { a: b.cards.filter((c) => c.kind === 'a' && !c.revealed).length, b: b.cards.filter((c) => c.kind === 'b' && !c.revealed).length },
          clue: b.clue,
          guesses: b.guesses,
          guessesLeft: b.clue ? Math.max(0, b.clue.count + 1 - b.guesses) : null,
          votes: guessers.flatMap((m) => (b.votes[m.id] === undefined ? [] : [{ voter: m.id, choice: b.votes[m.id]! }])),
          voters: guessers.length,
          needed: majority(guessers.length),
          winner: b.winner,
          ending: b.ending,
          last: b.last,
          fresh: room.phase === 'play' && boardUntouched(b),
          // Until the first clue (a guesser's early vote doesn't count): that's when leaders plan around the words.
          replaced: room.phase === 'play' && !b.clue && b.guesses === 0 && b.turn === b.starter && b.cards.every((c) => !c.revealed) ? [...new Set(b.replaced ?? [])] : [],
        }
      : null,
    cue: room.cue,
    tvConnected: room.tvConnected,
  };
}
