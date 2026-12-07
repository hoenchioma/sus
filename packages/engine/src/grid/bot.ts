// Dummy players for test rooms of the grid game (see `core/bots.ts`). In both modes a leader types a clue on their
// team's turn. In vote mode the guessers vote: for a random hidden word, sometimes for ending the turn once the team
// has guessed, and, when the votes are split, over to a choice someone else made, so a vote always settles. In the
// mode where the host picks the words, the guessers have nothing to do on their phones: `advance` taps what the team
// called out, as the host would.
import type { JumpTarget, GameBot } from '../core/bots';
import type { Env } from '../mafia/online';
import { GRID_WORD_LISTS } from './wordlists';
import type { GridBoard, GridCommand, GridRoom, GridTeam } from './online';

/** How often a guesser (or the host, picking for the team) ends the turn instead of guessing, once the team has guessed. */
const END_TURN_CHANCE = 0.25;
/** How often a guesser who hasn't voted joins a choice someone has already made, rather than picking their own. */
const JOIN_CHANCE = 0.6;

const pick = <T>(items: readonly T[], random: () => number): T | undefined => items[Math.floor(random() * items.length)];

const hiddenCards = (b: GridBoard) => b.cards.flatMap((c, i) => (c.revealed ? [] : [i]));

/** The guessers whose votes count now (as in `online.ts`): the team's players in this board, leader aside, nobody who led it. */
function guessersOf(room: GridRoom, team: GridTeam) {
  const b = room.board;
  return room.members.filter((m) => !m.absent && room.teams[m.id] === team && room.leaders[team] !== m.id && !b?.sawKey?.includes(m.id));
}

/** A word from the game's lists that isn't on the board, and fits as a clue (one word, not too long). */
function clueWord(room: GridRoom, b: GridBoard, random: () => number): string {
  const onBoard = new Set(b.cards.map((c) => c.word.toLocaleLowerCase()));
  const words = GRID_WORD_LISTS[room.settings.lang].filter((w) => !onBoard.has(w.toLocaleLowerCase()) && !/\s/.test(w) && w.length <= 24);
  return pick(words, random) ?? 'clue';
}

/** A guesser's vote in vote mode, or null while they wait for the others. */
function voteMove(room: GridRoom, b: GridBoard, playerId: string, random: () => number): GridCommand | null {
  const guessers = guessersOf(room, b.turn);
  if (!guessers.some((m) => m.id === playerId)) return null;
  const counts = new Map<number | 'end', number>();
  for (const m of guessers) {
    const v = b.votes[m.id];
    if (v !== undefined) counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  const legal = (v: number | 'end') => (v === 'end' ? b.guesses > 0 : !b.cards[v]?.revealed);
  // A choice that already has a majority (left over after someone was taken out) waits for a vote for it.
  const needed = Math.floor(guessers.length / 2) + 1;
  for (const [choice, n] of counts) if (n >= needed && legal(choice)) return { type: 'vote', card: choice };
  const mine = b.votes[playerId];
  const others = [...counts].filter(([choice]) => choice !== mine && legal(choice));
  const best = Math.max(0, ...others.map(([, n]) => n));
  const leading = others.filter(([, n]) => n === best).map(([choice]) => choice);
  if (mine === undefined) {
    if (leading.length && random() < JOIN_CHANCE) return { type: 'vote', card: pick(leading, random)! };
    if (b.guesses > 0 && random() < END_TURN_CHANCE) return { type: 'vote', card: 'end' };
    const card = pick(hiddenCards(b), random);
    return card === undefined ? null : { type: 'vote', card };
  }
  // Already voted: move over to a choice at least as popular as theirs, so a split vote comes together.
  if (!leading.length || best < (counts.get(mine) ?? 0)) return null;
  return { type: 'vote', card: pick(leading, random)! };
}

/** What the host taps for the guessing team: a random hidden word, or (once they've guessed) ending the turn. */
function hostPick(b: GridBoard, random: () => number): GridCommand | null {
  if (b.guesses > 0 && random() < END_TURN_CHANCE) return { type: 'admin', action: { kind: 'endTurn', team: b.turn } };
  const card = pick(hiddenCards(b), random);
  return card === undefined ? null : { type: 'admin', action: { kind: 'reveal', card, team: b.turn } };
}

const TURN = 'turn@';
const END = 'end@';

export const gridBot: GameBot<GridRoom, GridCommand> = {
  move(room: GridRoom, playerId: string, env: Env): GridCommand | null {
    const me = room.members.find((m) => m.id === playerId);
    if (!me || me.absent) return null;
    const leads = room.leaders.a === playerId || room.leaders.b === playerId;
    if (room.phase === 'lobby') {
      // In vote mode everyone plays on a team: a dummy without one joins the smaller (leaders already have theirs).
      if (room.settings.mode !== 'vote' || leads || room.teams[playerId]) return null;
      const size = (t: GridTeam) => room.members.filter((m) => !m.absent && room.teams[m.id] === t).length;
      const team: GridTeam = size('a') === size('b') ? (env.random() < 0.5 ? 'a' : 'b') : size('a') < size('b') ? 'a' : 'b';
      return { type: 'pickTeam', team };
    }
    const b = room.phase === 'play' ? room.board : null;
    if (!b) return null;
    if (room.leaders[b.turn] === playerId) {
      if (b.clue || b.guesses > 0) return null;
      const hidden = hiddenCards(b).filter((i) => b.cards[i]!.kind === b.turn).length;
      const count = 1 + Math.floor(env.random() * Math.min(3, Math.max(1, hidden)));
      return { type: 'clue', word: clueWord(room, b, env.random), count };
    }
    if (room.settings.mode !== 'vote') return null;
    return voteMove(room, b, playerId, env.random);
  },

  advance(room: GridRoom, env: Env): GridCommand | null {
    const b = room.phase === 'play' ? room.board : null;
    if (!b) return null;
    // In vote mode the guessers settle it themselves; the host only steps in for a team with nobody to vote.
    if (room.settings.mode === 'vote' && guessersOf(room, b.turn).length) return null;
    return hostPick(b, env.random);
  },

  skipTimer() {
    // The grid game has no countdowns.
  },

  targets(room: GridRoom): JumpTarget[] {
    const b = room.phase === 'play' ? room.board : null;
    if (!b) return [];
    return [
      // The cue moves on with every turn change (and the board's end), and with nothing else mid-board.
      { id: `${TURN}${room.cue?.seq ?? 0}`, label: 'Next turn · পরের পালা' },
      { id: `${END}${b.number}`, label: 'End of the board · ছকের শেষ' },
    ];
  },

  reached(room: GridRoom, target: string): boolean {
    const n = Number(target.slice(target.indexOf('@') + 1));
    if (target.startsWith(TURN)) return room.phase !== 'play' || (room.cue?.seq ?? 0) > n;
    if (target.startsWith(END)) return room.phase !== 'play' || (room.board?.number ?? 0) > n;
    return true;
  },
};
