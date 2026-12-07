import { useMemo } from 'react';
import type { grid } from '@sus/engine';
import { gameName } from '../../config/games';
import { useStored } from '../../lib/storage';
import { formatNumber, type Lang } from '../../skins/quest';
import { wordsTextIn, type WordsUi } from '../words/text';

type Team = grid.GridTeam;

/** Interface strings for the grid game, in English and Bangla. Joining and the quota notices come from the word game's. */
export interface GridUi
  extends Pick<
    WordsUi,
    | 'join' | 'yourName' | 'roomMissing' | 'home' | 'quotaTitle' | 'quotaBody' | 'quotaBanner' | 'connectTv' | 'gameLabel'
    | 'playNext' | 'tvHint' | 'host' | 'players' | 'waitingForHost' | 'waitingHost' | 'start' | 'wordLanguage' | 'howToPlay'
    | 'makeHost'
  > {
  game: string;
  board: (n: number) => string;
  /** Short team names, used on their own ("Gold") and in phrases. */
  team: Record<Team, string>;
  teamOf: (team: Team) => string;
  mode: string;
  modes: Record<grid.GridMode, { name: string; hint: string }>;
  leader: string;
  leaderOf: (team: Team) => string;
  pickLeader: string;
  noLeader: string;
  teams: string;
  shuffleTeams: string;
  joinTeam: (team: Team) => string;
  moveTo: (team: Team) => string;
  noTeam: string;
  makeLeader: string;
  changeLeader: string;
  /** A team whose leader was taken out mid-board (or between boards): the host picks who takes over the key. */
  needLeader: (team: Team) => string;
  needLeaderHint: string;
  rules: string[];
  problems: Record<string, string>;

  turnOf: (team: Team) => string;
  wordsLeft: string;
  clue: string;
  noClue: string;
  guessesLeft: (n: number) => string;
  yourClue: string;
  clueHint: string;
  clueWord: string;
  clueNumber: string;
  showClue: string;
  changeClue: string;
  showKey: string;
  hideKey: string;
  keyHidden: string;
  hostPickHint: string;
  hostPick: string;
  revealAsk: (word: string, team: string) => string;
  reveal: string;
  cancel: string;
  endTurn: string;
  endTurnAsk: (team: string) => string;
  voteHint: (needed: number, of: number) => string;
  votesNeeded: (needed: number, of: number) => string;
  voteEnd: string;
  /** Votes that already make a majority (someone was taken out since): any guesser confirms them. */
  agreed: (word: string) => string;
  agreedEnd: string;
  firstGuess: string;
  theyGuess: (team: string) => string;
  watching: string;
  bystander: string;
  assassin: string;

  wins: (team: string) => string;
  assassinFound: (team: string) => string;
  stopped: string;
  key: string;
  newBoard: string;
  backToLobby: string;
  endBoard: string;
  cues: Record<string, string>;
}

const enBase = wordsTextIn('en').t;
const bnBase = wordsTextIn('bn').t;
const pick = (base: WordsUi) => ({
  join: base.join,
  yourName: base.yourName,
  roomMissing: base.roomMissing,
  home: base.home,
  quotaTitle: base.quotaTitle,
  quotaBody: base.quotaBody,
  quotaBanner: base.quotaBanner,
  connectTv: base.connectTv,
  gameLabel: base.gameLabel,
  playNext: base.playNext,
  tvHint: base.tvHint,
  host: base.host,
  players: base.players,
  waitingForHost: base.waitingForHost,
  waitingHost: base.waitingHost,
  start: base.start,
  wordLanguage: base.wordLanguage,
  howToPlay: base.howToPlay,
  makeHost: base.makeHost,
});

const enTeam: Record<Team, string> = { a: 'Gold', b: 'Purple' };

const en: GridUi = {
  ...pick(enBase),
  game: gameName('grid', 'en'),
  board: (n) => `Board ${n}`,
  team: enTeam,
  teamOf: (team) => `${enTeam[team]} team`,
  mode: 'Who picks the words',
  modes: {
    host: { name: 'Host picks', hint: 'The host taps the word the team calls out. Only the host and the two leaders need a phone.' },
    vote: { name: 'Everyone votes', hint: 'Everyone joins on a team. Guessers vote on their phones; most of the team must agree.' },
  },
  leader: 'Leader',
  leaderOf: (team) => `${enTeam[team]} leader`,
  pickLeader: 'Tap a player to make them leader.',
  noLeader: 'No leader yet',
  teams: 'Teams',
  shuffleTeams: 'Shuffle teams',
  joinTeam: (team) => `Join ${enTeam[team]}`,
  moveTo: (team) => `→ ${enTeam[team]}`,
  noTeam: 'No team yet',
  makeLeader: 'Make leader',
  changeLeader: 'Change a leader',
  needLeader: (team) => `${enTeam[team]} has no leader`,
  needLeaderHint: 'Pick who takes over the key. They see the colours on their phone.',
  rules: [
    'Two teams, Gold and Purple, each with a leader. The leaders see which of the 25 words are their team’s.',
    'On your turn, your leader says one word and a number out loud: a clue that links that many of your words.',
    'Guess a word: your own lets you keep going, a bystander or the other team’s word ends your turn.',
    'Find all your words first to win. Reveal the assassin and your team loses at once.',
  ],
  problems: {},

  turnOf: (team) => `${enTeam[team]}’s turn`,
  wordsLeft: 'words left',
  clue: 'Clue',
  noClue: 'The leader says the clue out loud',
  guessesLeft: (n) => (n === 1 ? '1 guess left' : `${n} guesses left`),
  yourClue: 'Your clue',
  clueHint: 'Say it out loud. Typing it is optional: it shows on the TV and allows number + 1 guesses.',
  clueWord: 'One word',
  clueNumber: 'Number',
  showClue: 'Show on TV',
  changeClue: 'Change',
  showKey: 'Show colours',
  hideKey: 'Hide colours',
  keyHidden: 'Colours hidden',
  hostPickHint: 'Tap the word the team calls out.',
  hostPick: 'Host picks',
  revealAsk: (word, team) => `Reveal “${word}” for ${team}?`,
  reveal: 'Reveal',
  cancel: 'Cancel',
  endTurn: 'End turn',
  endTurnAsk: (team) => `End ${team}’s turn?`,
  voteHint: (needed, of) => `Tap a word to vote. ${en.votesNeeded(needed, of)}`,
  votesNeeded: (needed, of) => `${needed} of ${of} guessers must agree.`,
  voteEnd: 'Vote to end turn',
  agreed: (word) => `Most of the team agrees on “${word}”.`,
  agreedEnd: 'Most of the team agrees to end the turn.',
  firstGuess: 'Make one guess first',
  theyGuess: (team) => `${team} is guessing`,
  watching: 'You’re watching this board.',
  bystander: 'Bystander',
  assassin: 'Assassin',

  wins: (team) => `${team} wins!`,
  assassinFound: (team) => `${team} found the assassin`,
  stopped: 'Board stopped',
  key: 'The key',
  newBoard: 'New board',
  backToLobby: 'Back to the lobby',
  endBoard: 'End this board',
  cues: {
    'turn:a': 'Gold’s turn.',
    'turn:b': 'Purple’s turn.',
    assassin: 'The assassin!',
    'win:a': 'Gold wins!',
    'win:b': 'Purple wins!',
    over: 'Board over.',
  },
};

const bd = (n: number) => formatNumber(n, 'bn');
const bnTeam: Record<Team, string> = { a: 'সোনালি', b: 'বেগুনি' };

const bn: GridUi = {
  ...pick(bnBase),
  game: gameName('grid', 'bn'),
  board: (n) => `ছক ${bd(n)}`,
  team: bnTeam,
  teamOf: (team) => `${bnTeam[team]} দল`,
  mode: 'শব্দ কে বাছবেন',
  modes: {
    host: { name: 'হোস্ট বাছবেন', hint: 'দল যে শব্দ বলবে, হোস্ট সেটায় চাপ দেবেন। শুধু হোস্ট আর দুই দলনেতার ফোন লাগবে।' },
    vote: { name: 'সবাই ভোট দেবেন', hint: 'সবাই কোনো এক দলে যোগ দেবেন। আন্দাজকারীরা ফোনে ভোট দেবেন; দলের বেশিরভাগকে একমত হতে হবে।' },
  },
  leader: 'দলনেতা',
  leaderOf: (team) => `${bnTeam[team]} দলনেতা`,
  pickLeader: 'দলনেতা করতে কারও নামে চাপ দিন।',
  noLeader: 'এখনো দলনেতা নেই',
  teams: 'দল',
  shuffleTeams: 'দল এলোমেলো করুন',
  joinTeam: (team) => `${bnTeam[team]} দলে যান`,
  moveTo: (team) => `→ ${bnTeam[team]}`,
  noTeam: 'এখনো কোনো দলে নেই',
  makeLeader: 'দলনেতা করুন',
  changeLeader: 'দলনেতা বদলান',
  needLeader: (team) => `${bnTeam[team]} দলের দলনেতা নেই`,
  needLeaderHint: 'কে উত্তর দেখবেন, বাছুন। তিনি নিজের ফোনে রং দেখবেন।',
  rules: [
    'দুই দল, সোনালি আর বেগুনি, প্রত্যেক দলে একজন দলনেতা। ২৫টা শব্দের কোনগুলো নিজের দলের, তা শুধু দলনেতারা দেখেন।',
    'নিজের পালায় দলনেতা জোরে একটা শব্দ আর একটা সংখ্যা বলেন: এমন সূত্র, যা দলের ততগুলো শব্দকে মেলায়।',
    'একটা শব্দ আন্দাজ করুন: নিজের দলের হলে আবার আন্দাজ করা যায়, নিরপেক্ষ বা অন্য দলের হলে পালা শেষ।',
    'আগে নিজের সব শব্দ খুঁজে পেলে জয়। ঘাতক খুলে ফেললে সঙ্গে সঙ্গে হার।',
  ],
  problems: {
    'Choose a leader for each team': 'প্রত্যেক দলের একজন দলনেতা বাছুন',
    'The two leaders must be different players': 'দুই দলনেতা আলাদা খেলোয়াড় হতে হবে',
    'Each team needs at least 2 players': 'প্রত্যেক দলে কমপক্ষে ২ জন লাগবে',
  },

  turnOf: (team) => `${bnTeam[team]} দলের পালা`,
  wordsLeft: 'শব্দ বাকি',
  clue: 'সূত্র',
  noClue: 'দলনেতা জোরে সূত্র বলবেন',
  guessesLeft: (n) => `আর ${bd(n)}টা আন্দাজ`,
  yourClue: 'আপনার সূত্র',
  clueHint: 'জোরে বলুন। লিখে দেওয়া ঐচ্ছিক: লিখলে টিভিতে দেখাবে, আর সংখ্যার চেয়ে একটা বেশি আন্দাজ করা যাবে।',
  clueWord: 'একটা শব্দ',
  clueNumber: 'সংখ্যা',
  showClue: 'টিভিতে দেখান',
  changeClue: 'বদলান',
  showKey: 'রং দেখান',
  hideKey: 'রং লুকান',
  keyHidden: 'রং লুকানো আছে',
  hostPickHint: 'দল যে শব্দ বলবে, সেটায় চাপ দিন।',
  hostPick: 'হোস্ট বাছবেন',
  revealAsk: (word, team) => `${team} দলের জন্য “${word}” খুলবেন?`,
  reveal: 'খুলুন',
  cancel: 'বাতিল',
  endTurn: 'পালা শেষ',
  endTurnAsk: (team) => `${team} দলের পালা শেষ করবেন?`,
  voteHint: (needed, of) => `ভোট দিতে শব্দে চাপ দিন। ${bn.votesNeeded(needed, of)}`,
  votesNeeded: (needed, of) => `${bd(of)} জনের মধ্যে ${bd(needed)} জন একমত হলে খুলবে।`,
  voteEnd: 'পালা শেষের ভোট',
  agreed: (word) => `দলের বেশিরভাগ “${word}”-এ একমত।`,
  agreedEnd: 'দলের বেশিরভাগ পালা শেষ করতে একমত।',
  firstGuess: 'আগে একটা আন্দাজ করুন',
  theyGuess: (team) => `${team} দল আন্দাজ করছে`,
  watching: 'আপনি এই ছকটা দেখছেন।',
  bystander: 'নিরপেক্ষ',
  assassin: 'ঘাতক',

  wins: (team) => `${team} দল জিতেছে!`,
  assassinFound: (team) => `${team} দল ঘাতক খুলে ফেলেছে`,
  stopped: 'ছক থামানো হয়েছে',
  key: 'উত্তর',
  newBoard: 'নতুন ছক',
  backToLobby: 'লবিতে ফিরুন',
  endBoard: 'এই ছক শেষ করুন',
  cues: {
    'turn:a': 'সোনালি দলের পালা।',
    'turn:b': 'বেগুনি দলের পালা।',
    assassin: 'ঘাতক!',
    'win:a': 'সোনালি দল জিতেছে!',
    'win:b': 'বেগুনি দল জিতেছে!',
    over: 'ছক শেষ।',
  },
};

export interface GridText {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: GridUi;
  num: (n: number) => string;
  font: string;
}

function textFor(lang: Lang, setLang: (l: Lang) => void): GridText {
  return { lang, setLang, t: lang === 'bn' ? bn : en, num: (n) => formatNumber(n, lang), font: lang === 'bn' ? 'font-bangla' : '' };
}

/** The phone's own interface language, shared with the other games (`sus.lang`). */
export function useGridText(): GridText {
  const [lang, setLang] = useStored<Lang>('sus.lang', 'bn');
  return useMemo(() => textFor(lang, setLang), [lang, setLang]);
}

/** A fixed language, e.g. the TV following the room's word language. */
export function gridTextIn(lang: Lang): GridText {
  return textFor(lang, () => {});
}
