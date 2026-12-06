import { useMemo } from 'react';
import { CONNECT_TV_EN, type ConnectTvText } from '../../components/ConnectTv';
import { gameName } from '../../config/games';
import { useStored } from '../../lib/storage';
import { formatNumber, uiText, type Lang } from '../../skins/quest';

/** Interface strings for the word game, in English and Bangla. */
export interface WordsUi {
  game: string;
  join: string;
  yourName: string;
  rejoinCode: string;
  rejoinHint: string;
  useRejoinCode: string;
  joinNew: string;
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
  leave: string;
  away: string;
  cues: Record<string, string>;
}

/** "A, B & C" */
const listOf = (names: string[], and: string) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} ${and} ${names[names.length - 1]}` : names[0] ?? '');

const en: WordsUi = {
  game: gameName('words', 'en'),
  join: 'Join',
  yourName: 'Your name',
  rejoinCode: 'Rejoin code',
  rejoinHint: 'Enter it on the new phone under "Use a rejoin code".',
  useRejoinCode: 'Already in this game? Use a rejoin code',
  joinNew: 'Join as a new player',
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
  winner: (names) => `${listOf(names, '&')} ${names.length > 1 ? 'win' : 'wins'}`,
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
  leave: 'Leave room',
  away: 'away',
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

const bd = (n: number) => formatNumber(n, 'bn');
const bnQuest = uiText('polashi', 'bn');

const bn: WordsUi = {
  game: gameName('words', 'bn'),
  join: bnQuest.join,
  yourName: bnQuest.yourName,
  rejoinCode: bnQuest.rejoinCode,
  rejoinHint: bnQuest.rejoinHint,
  useRejoinCode: bnQuest.useRejoinCode,
  joinNew: bnQuest.joinNew,
  roomMissing: bnQuest.roomMissing,
  home: bnQuest.home,
  quotaTitle: bnQuest.quotaTitle,
  quotaBody: (time) => `আজকের ফ্রি সার্ভারের সীমা শেষ। ${time}-এ ফোনে খেলা আবার চালু হবে।`,
  quotaBanner: bnQuest.quotaBanner,
  connectTv: bnQuest.connectTv,
  gameLabel: bnQuest.gameLabel,
  playNext: bnQuest.playNext,
  tvHint: bnQuest.tvHint,

  host: 'হোস্ট',
  players: 'খেলোয়াড়',
  waitingForHost: 'হোস্ট শুরু করার অপেক্ষা…',
  waitingHost: 'হোস্টের অপেক্ষা…',
  start: 'শুরু',
  needPlayers: (n) => `কমপক্ষে ${bd(n)} জন খেলোয়াড় দরকার`,
  wordLanguage: 'শব্দের ভাষা',
  topics: 'বিষয়',
  allTopics: 'সব বিষয়',
  timer: 'আলোচনার সময়',
  clueRounds: 'সূত্রের পালা',
  clueRoundsHint: 'ভোটের আগে কতবার ঘুরে সূত্র বলা হবে। ছোট দলে বেশি পালা ভালো।',
  off: 'বন্ধ',
  secs: (n) => `${bd(n)} সেকেন্ড`,
  mins: (n) => `${bd(n)} মিনিট`,
  howToPlay: 'কীভাবে খেলবেন',
  rules: [
    'সবাই একই গোপন শব্দ দেখবেন, শুধু একজন ছদ্মবেশী দেখবেন কেবল বিষয়টা। বিষয়ের সব শব্দ সবার ফোনে একটা ছকে থাকে।',
    'দেখানো ক্রমে পালা করে প্রত্যেকে জোরে একটা সূত্র-শব্দ বলবেন। শব্দটা যে জানেন তা বোঝান, কিন্তু ফাঁস করবেন না।',
    'আলোচনার পর গোপনে ছদ্মবেশীকে ভোট দিন। ভোট সমান হলে ছদ্মবেশী পালিয়ে যায়।',
    'ধরা পড়া ছদ্মবেশী ছক থেকে শব্দটা একবার আন্দাজ করে পালানোর সুযোগ পায়।',
  ],
  scoring: ['ছদ্মবেশী পালালে: ছদ্মবেশী +২', 'ধরা পড়েও শব্দ মিলালে: ছদ্মবেশী +১', 'নইলে: বাকি সবাই +১'],

  round: (n) => `রাউন্ড ${bd(n)}`,
  holdToSee: 'আপনার শব্দ দেখতে চেপে ধরুন',
  holdGrid: 'নিজের শব্দ দেখতে ছকটা চেপে ধরুন',
  gotIt: 'বুঝেছি',
  waitingForOthers: 'সবার জন্য অপেক্ষা…',
  seen: (n, of) => `${bd(of)} জনের মধ্যে ${bd(n)} জন দেখেছেন`,
  topic: 'বিষয়',
  secretWord: 'গোপন শব্দ',
  wordHint: 'এমন একটা সূত্র-শব্দ বলুন যাতে বোঝা যায় আপনি জানেন, কিন্তু শব্দটা ফাঁস না হয়।',
  impostorHint: 'আপনিই ছদ্মবেশী, শব্দটা আপনি জানেন না। অন্যদের কথা শুনে মানানসই একটা সূত্র বলুন।',
  sitOut: 'আপনি রাউন্ডের মাঝে এসেছেন। পরের রাউন্ড থেকে খেলবেন।',

  clues: 'সূত্র',
  goRound: (times) => (times === 1 ? 'এই ক্রমে পালা করে বলুন' : times === 2 ? 'এই ক্রমে দুবার ঘুরে বলুন' : `এই ক্রমে ${bd(times)} বার ঘুরে বলুন`),
  cluesDone: (toDiscussion) => `সূত্র শেষ → ${toDiscussion ? 'আলোচনা' : 'ভোট'}`,
  hostMovesOn: 'একেকজন জোরে একটা করে সূত্র-শব্দ। সবার বলা হলে হোস্ট এগিয়ে নেবেন।',
  order: 'বলার ক্রম',

  discuss: 'আলোচনা করুন',
  discussHint: 'কে ভান করছিল? সময় শেষ হলে ভোট শুরু হবে।',

  vote: 'ছদ্মবেশী কে?',
  voteHint: 'সবাই ভোট না দেওয়া পর্যন্ত ভোট গোপন থাকে। ততক্ষণ ভোট বদলানো যায়।',
  votesIn: (n, of) => `${bd(of)} জনের মধ্যে ${bd(n)} জন ভোট দিয়েছেন`,
  voted: 'ভোট নেওয়া হয়েছে',

  caught: 'ছদ্মবেশী ধরা পড়েছে!',
  guessPrompt: 'আপনি ধরা পড়েছেন। পালাতে ছক থেকে গোপন শব্দটা বেছে নিন।',
  guessWaiting: 'শব্দটা আন্দাজের একটাই সুযোগ…',

  escaped: 'ছদ্মবেশী পালিয়ে গেছে',
  guessed: 'ধরা পড়েছে, কিন্তু শব্দ মিলিয়ে ফেলেছে',
  caughtOut: 'ধরা পড়েছে! বাকি সবাই পয়েন্ট পেলেন',
  impostorWas: 'ছদ্মবেশী',
  wordWas: 'শব্দ',
  theirGuess: 'তার আন্দাজ',
  votes: 'ভোট',
  noVotes: 'কোনো ভোট নেই',
  points: 'এই রাউন্ডের পয়েন্ট',
  scores: 'স্কোর',
  finalScores: 'চূড়ান্ত স্কোর',
  winner: (names) => `${listOf(names, 'ও')} জয়ী`,
  nextRound: 'পরের রাউন্ড',
  endGame: 'খেলা শেষ',
  newGame: 'এই রুমে নতুন খেলা',
  newGameHint: 'লবিতে ফিরে যাবে; স্কোর আবার শূন্য থেকে।',

  skip: {
    reveal: 'অপেক্ষা বাদ দিয়ে সূত্র শুরু',
    clues: 'এখনই সূত্র শেষ',
    discuss: 'এখনই ভোট শুরু',
    vote: 'এখনই ভোট বন্ধ',
    guess: 'আন্দাজ বাদ দিন',
  },
  remove: 'বাদ দিন',
  makeHost: 'হোস্ট করুন',
  leave: bnQuest.leave,
  away: 'অনুপস্থিত',
  cues: {
    reveal: 'নিজের শব্দটা দেখে নিন।',
    clues: 'এবার সূত্র বলার পালা। একেকজন একটা করে শব্দ।',
    discuss: 'আলোচনা করুন।',
    vote: 'ভোট দেওয়ার সময়।',
    guess: 'ছদ্মবেশী ধরা পড়েছে। শেষ সুযোগ।',
    impostorWins: 'এই রাউন্ডে ছদ্মবেশী জয়ী।',
    groupWins: 'এই রাউন্ডে বাকিরা জয়ী।',
    over: 'খেলা শেষ।',
  },
};

export interface WordsText {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: WordsUi;
  num: (n: number) => string;
  time: (seconds: number) => string;
  font: string;
}

function textFor(lang: Lang, setLang: (l: Lang) => void): WordsText {
  return {
    lang,
    setLang,
    t: lang === 'bn' ? bn : en,
    num: (n) => formatNumber(n, lang),
    time: (seconds) => {
      const str = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
      return lang === 'bn' ? str.replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]!) : str;
    },
    font: lang === 'bn' ? 'font-bangla' : '',
  };
}

/** The phone's own interface language, shared with Polashi (`sus.lang`). */
export function useWordsText(): WordsText {
  const [lang, setLang] = useStored<Lang>('sus.lang', 'bn');
  return useMemo(() => textFor(lang, setLang), [lang, setLang]);
}

/** A fixed language, e.g. the TV following the room's word language. */
export function wordsTextIn(lang: Lang): WordsText {
  return textFor(lang, () => {});
}
