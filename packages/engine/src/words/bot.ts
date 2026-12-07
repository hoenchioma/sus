// Dummy players for the hidden-word game's test rooms. Clues are said out loud and nothing tracks them, so a dummy's
// moves are: looking at the word, the vote, and (as a caught impostor) the guess on the word grid.
import type { GameBot, JumpTarget } from '../core/bots';
import { gridOf, type WordsCommand, type WordsRoom } from './online';

const pick = <T>(items: T[], random: () => number): T | undefined => items[Math.floor(random() * items.length)];
const bnDigits = (n: number) => String(n).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]!);

/** Where the room is: round N's stages count up from 10N, its scores are 10N + 9, and the final scoreboard is past all. */
function position(room: WordsRoom): number {
  if (room.phase === 'over') return Infinity;
  const r = room.round;
  if (room.phase !== 'round' || !r) return -1;
  return 10 * r.number + (r.stage === 'result' ? 9 : 0);
}

function positionOf(target: string): number | null {
  const match = /^(round|scores):(\d+)$/.exec(target);
  if (!match) return null;
  return 10 * Number(match[2]) + (match[1] === 'scores' ? 9 : 0);
}

export const wordsBot: GameBot<WordsRoom, WordsCommand> = {
  move(room, playerId, env) {
    const member = room.members.find((m) => m.id === playerId);
    const r = room.phase === 'round' ? room.round : null;
    if (!member || member.absent || !r || !r.order.includes(playerId)) return null;
    switch (r.stage) {
      case 'reveal':
        return r.seen.includes(playerId) ? null : { type: 'seen' };
      case 'vote': {
        if (r.votes[playerId] !== undefined) return null;
        const target = pick(r.order.filter((id) => id !== playerId), env.random);
        return target ? { type: 'vote', target } : null;
      }
      case 'guess': {
        if (playerId !== r.impostor) return null;
        const word = pick(gridOf(r), env.random);
        return word === undefined ? null : { type: 'guess', word };
      }
      default:
        return null;
    }
  },

  advance(room) {
    const r = room.phase === 'round' ? room.round : null;
    if (!r) return null;
    // The host's Next: ending the clues, the talk, a vote or a guess that waits for someone, then the next round.
    if (r.stage === 'result') return { type: 'admin', action: { kind: 'nextRound' } };
    return { type: 'admin', action: { kind: 'skip', stage: r.stage } };
  },

  skipTimer(room, env) {
    if (room.deadline !== null) room.deadline = env.now;
  },

  targets(room) {
    const here = position(room);
    const r = room.round;
    if (here < 0 || here === Infinity || !r) return [];
    const out: JumpTarget[] = [];
    if (r.stage !== 'result') out.push({ id: `scores:${r.number}`, label: `Round ${r.number} scores · রাউন্ড ${bnDigits(r.number)}-এর স্কোর` });
    for (let n = r.number + 1; n <= r.number + 3; n++) out.push({ id: `round:${n}`, label: `Round ${n} · রাউন্ড ${bnDigits(n)}` });
    return out;
  },

  reached(room, target) {
    const goal = positionOf(target);
    return goal !== null && position(room) >= goal;
  },
};
