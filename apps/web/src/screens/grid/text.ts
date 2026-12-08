import { createElement, Fragment, type ReactNode } from 'react';
import type { grid } from '@sus/engine';
import { gameName } from '../../config/games';
import { WORDS_TEXT, type WordsUi } from '../words/text';

type Team = grid.GridTeam;

/** Interface strings for the grid game. Joining and the quota notices come from the word game's. */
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
  hardness: string;
  hardnesses: Record<grid.GridHardness, { name: string; hint: string }>;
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
  /** Before play: the host swaps a word nobody knows. */
  replaceWord: string;
  replaceOffer: string;
  replaceHint: string;
  replaceAsk: (word: ReactNode) => ReactNode;
  replace: string;
  /** Shown to leaders before the first clue: the host swapped these words. */
  replacedNotice: (words: ReactNode) => ReactNode;
  done: string;
  /** `word` is a word off the board, which may be Bangla: the screen passes it in its own font. */
  revealAsk: (word: ReactNode, team: string) => ReactNode;
  reveal: string;
  cancel: string;
  endTurn: string;
  endTurnAsk: (team: string) => string;
  voteHint: (needed: number, of: number) => string;
  votesNeeded: (needed: number, of: number) => string;
  voteEnd: string;
  /** Votes that already make a majority (someone was taken out since): any guesser confirms them. */
  agreed: (word: ReactNode) => ReactNode;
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
  ...pick(WORDS_TEXT.t),
  game: gameName('grid', 'en'),
  board: (n) => `Board ${n}`,
  team: enTeam,
  teamOf: (team) => `${enTeam[team]} team`,
  mode: 'Who picks the words',
  modes: {
    host: { name: 'Host picks', hint: 'The host taps the word the team calls out. Only the host and the two leaders need a phone.' },
    vote: { name: 'Everyone votes', hint: 'Everyone joins on a team. Guessers vote on their phones; most of the team must agree.' },
  },
  hardness: 'Board difficulty',
  hardnesses: {
    easy: { name: 'Easy', hint: 'Words picked at random.' },
    medium: { name: 'Medium', hint: 'A few words share a theme, split between the teams: some clues pull both ways.' },
    hard: { name: 'Hard', hint: 'Many words share themes or have two meanings, and the assassin often hides among them.' },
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
  replaceWord: 'Replace a word',
  replaceOffer: 'A word nobody knows? Swap it before the first clue.',
  replaceHint: 'Tap a word nobody knows to swap it for another. The key stays the same.',
  replaceAsk: (word) => createElement(Fragment, null, 'Replace “', word, '”?'),
  replace: 'Replace',
  replacedNotice: (words) => createElement(Fragment, null, '🔁 New words from the host: ', words),
  done: 'Done',
  revealAsk: (word, team) => createElement(Fragment, null, 'Reveal “', word, `” for ${team}?`),
  reveal: 'Reveal',
  cancel: 'Cancel',
  endTurn: 'End turn',
  endTurnAsk: (team) => `End ${team}’s turn?`,
  voteHint: (needed, of) => `Tap a word to vote. ${en.votesNeeded(needed, of)}`,
  votesNeeded: (needed, of) => `${needed} of ${of} guessers must agree.`,
  voteEnd: 'Vote to end turn',
  agreed: (word) => createElement(Fragment, null, 'Most of the team agrees on “', word, '”.'),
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

/**
 * The grid game's interface: always English, on every phone, the TV and in the spoken lines. Only the board's words
 * follow the room's word language.
 */
export interface GridText {
  /** The interface language, for the room controls every game shares. */
  lang: 'en';
  t: GridUi;
  num: (n: number) => string;
}

export const GRID_TEXT: GridText = { lang: 'en', t: en, num: (n) => String(n) };
