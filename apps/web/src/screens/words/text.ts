import { CONNECT_TV_EN, type ConnectTvText } from '../../components/ConnectTv';
import { gameName } from '../../config/games';

/** Interface strings for the word game. */
export interface WordsUi {
  game: string;
  join: string;
  yourName: string;
  roomMissing: (code: string) => string;
  home: string;
  quotaTitle: string;
  quotaBody: (time: string) => string;
  quotaBanner: (time: string) => string;
  connectTv: ConnectTvText;
  gameLabel: string;
  playNext: (game: string) => string;
  tvHint: string;

  host: string;
  players: string;
  waitingForHost: string;
  waitingHost: string;
  start: string;
  needPlayers: (n: number) => string;
  wordLanguage: string;
  topics: string;
  allTopics: string;
  timer: string;
  clueRounds: string;
  clueRoundsHint: string;
  off: string;
  secs: (n: number) => string;
  mins: (n: number) => string;
  howToPlay: string;
  rules: string[];
  scoring: string[];

  round: (n: number) => string;
  holdToSee: string;
  /** On the grid of words: holding it lights up your word (the impostor's lights up nothing). */
  holdGrid: string;
  gotIt: string;
  waitingForOthers: string;
  seen: (n: number, of: number) => string;
  topic: string;
  secretWord: string;
  wordHint: string;
  /** Under the impostor's one-word card: the explanation lives here, in small print. */
  impostorHint: string;
  sitOut: string;

  clues: string;
  /** Above the speaking order: go round once, or twice, or 3 times. */
  goRound: (times: number) => string;
  /** The host's button that ends the clues, and where it goes next. */
  cluesDone: (toDiscussion: boolean) => string;
  /** What everyone but the host sees instead of that button. */
  hostMovesOn: string;
  order: string;

  discuss: string;
  discussHint: string;

  vote: string;
  voteHint: string;
  votesIn: (n: number, of: number) => string;
  voted: string;

  caught: string;
  guessPrompt: string;
  guessWaiting: string;

  escaped: string;
  guessed: string;
  caughtOut: string;
  impostorWas: string;
  wordWas: string;
  theirGuess: string;
  votes: string;
  noVotes: string;
  points: string;
  scores: string;
  finalScores: string;
  winner: (names: string[]) => string;
  nextRound: string;
  endGame: string;
  newGame: string;
  newGameHint: string;

  skip: Record<'reveal' | 'clues' | 'discuss' | 'vote' | 'guess', string>;
  remove: string;
  makeHost: string;
  cues: Record<string, string>;
}

/** "A, B & C" */
const listOf = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}` : names[0] ?? '');

const en: WordsUi = {
  game: gameName('words', 'en'),
  join: 'Join',
  yourName: 'Your name',
  roomMissing: (code) => `Room ${code} not found`,
  home: 'Home',
  quotaTitle: 'Phone games are paused',
  quotaBody: (time) => `Today's free server allowance is used up. Phone games work again at ${time}.`,
  quotaBanner: (time) => `The server can't save games until ${time}. This game keeps going, but if every phone drops it may be lost.`,
  connectTv: CONNECT_TV_EN,
  gameLabel: 'Game',
  playNext: (game) => `Play ${game} next`,
  tvHint: 'TV screen: open this on any big screen',

  host: 'Host',
  players: 'Players',
  waitingForHost: 'Waiting for the host to start…',
  waitingHost: 'Waiting for the host…',
  start: 'Start',
  needPlayers: (n) => `Need at least ${n} players`,
  wordLanguage: 'Words in',
  topics: 'Topics',
  allTopics: 'All topics',
  timer: 'Discussion timer',
  clueRounds: 'Clue rounds',
  clueRoundsHint: 'How many times round the table before the vote. More rounds help small groups.',
  off: 'Off',
  secs: (n) => `${n}s`,
  mins: (n) => `${n} min`,
  howToPlay: 'How to play',
  rules: [
    "Everyone sees the same secret word, except one impostor who only sees the topic. All of the topic's words are on a grid on every phone.",
    'Going round in the order shown, each player says one clue word out loud. Prove you know the word without giving it away.',
    'Talk it over, then vote in secret for the impostor. A tie lets the impostor escape.',
    'A caught impostor gets one guess at the word, from the grid, to escape.',
  ],
  scoring: ['Impostor escapes: impostor +2', 'Caught but guesses the word: impostor +1', 'Otherwise: everyone else +1'],

  round: (n) => `Round ${n}`,
  holdToSee: 'Hold to see your word',
  holdGrid: 'Hold the grid to see your word',
  gotIt: 'Got it',
  waitingForOthers: 'Waiting for everyone…',
  seen: (n, of) => `${n} of ${of} have looked`,
  topic: 'Topic',
  secretWord: 'The secret word',
  wordHint: 'Give a one-word clue that shows you know it, without giving it away.',
  impostorHint: "You're the impostor and don't know the word. Listen, then give a clue that fits.",
  sitOut: "You joined mid-round. You'll be dealt in next round.",

  clues: 'Clues',
  goRound: (times) => (times === 1 ? 'Go round in this order' : times === 2 ? 'Go round twice in this order' : `Go round ${times} times in this order`),
  cluesDone: (toDiscussion) => `Clues done → ${toDiscussion ? 'discussion' : 'vote'}`,
  hostMovesOn: 'One clue word each, out loud. The host moves on when everyone has spoken.',
  order: 'Speaking order',

  discuss: 'Talk it over',
  discussHint: 'Who was bluffing? The vote starts when the timer runs out.',

  vote: 'Who is the impostor?',
  voteHint: 'Votes stay secret until everyone has voted. You can change yours until then.',
  votesIn: (n, of) => `${n} of ${of} voted`,
  voted: 'Vote saved',

  caught: 'The impostor was caught!',
  guessPrompt: 'You were caught. Tap the secret word on the grid to escape.',
  guessWaiting: 'They get one guess at the word…',

  escaped: 'The impostor got away',
  guessed: 'Caught, but they guessed the word',
  caughtOut: 'Caught! Everyone else scores',
  impostorWas: 'The impostor',
  wordWas: 'The word',
  theirGuess: 'Their guess',
  votes: 'Votes',
  noVotes: 'No votes',
  points: 'Points this round',
  scores: 'Scores',
  finalScores: 'Final scores',
  winner: (names) => `${listOf(names)} ${names.length > 1 ? 'win' : 'wins'}`,
  nextRound: 'Next round',
  endGame: 'End game',
  newGame: 'New game with this room',
  newGameHint: 'Back to the lobby; scores start again.',

  skip: {
    reveal: 'Stop waiting and start the clues',
    clues: 'End the clues now',
    discuss: 'Start the vote now',
    vote: 'Close the vote now',
    guess: 'Skip the guess',
  },
  remove: 'Remove',
  makeHost: 'Make host',
  cues: {
    reveal: 'Look at your word.',
    clues: 'Time for clues. One word each.',
    discuss: 'Talk it over.',
    vote: 'Time to vote.',
    guess: 'The impostor was caught. One last guess.',
    impostorWins: 'The impostor wins this round.',
    groupWins: 'The group wins this round.',
    over: 'Game over.',
  },
};

/**
 * The word game's interface: always English, on every phone, the TV and in the spoken lines. Only the words (the
 * secret word, the grid, the impostor's card and the topic names) follow the room's word language.
 */
export interface WordsText {
  /** The interface language, for the room controls every game shares. */
  lang: 'en';
  t: WordsUi;
  num: (n: number) => string;
  time: (seconds: number) => string;
}

export const WORDS_TEXT: WordsText = {
  lang: 'en',
  t: en,
  num: (n) => String(n),
  time: (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`,
};
