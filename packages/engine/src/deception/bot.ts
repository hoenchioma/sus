// Test-room moves. The Scientist is a human host; dummies play the other seats.
import type { GameBot, JumpTarget } from '../core/bots';
import type { DeceptionCommand, DeceptionRoom } from './online';

const pick = <T>(items: T[], random: () => number): T | undefined =>
  items[Math.floor(random() * items.length)];

export const deceptionBot: GameBot<DeceptionRoom, DeceptionCommand> = {
  move(room, id, env) {
    if (room.members.find((m) => m.id === id)?.absent) return null;
    const role = room.roles[id];
    if (!role) return null;
    if (room.phase === 'crime' && role === 'murderer') {
      const hand = room.hands[id];
      return hand ? { type: 'crime', clue: Math.floor(env.random() * hand.clues.length),
        means: Math.floor(env.random() * hand.means.length) } : null;
    }
    if (room.phase === 'reversal' && (role === 'murderer' || role === 'accomplice')) {
      const possible = room.members.filter((m) => !m.absent &&
        !['scientist', 'murderer', 'accomplice'].includes(room.roles[m.id] ?? ''));
      const target = pick(possible, env.random);
      return target ? { type: 'reversal', player: target.id } : null;
    }
    // Leave early rounds for the host to explore. In round 3, spend remaining solve attempts.
    if ((room.phase === 'evidence' || room.phase === 'presentation') && room.round >= 3 &&
        (role === 'investigator' || role === 'witness') && room.badges.includes(id)) {
      const suspects = room.members.filter((m) => m.id !== id && !m.absent && room.hands[m.id]);
      const target = pick(suspects, env.random);
      const hand = target && room.hands[target.id];
      return target && hand ? { type: 'solve', player: target.id,
        clue: Math.floor(env.random() * hand.clues.length),
        means: Math.floor(env.random() * hand.means.length) } : null;
    }
    return null;
  },
  advance(room) {
    if (room.phase === 'evidence') {
      const tile = room.tiles.findIndex((t) => t.bullet === null);
      return tile >= 0 ? { type: 'bullet', tile, option: 0 } : { type: 'next' };
    }
    if (room.phase === 'presentation') return { type: 'next', discard: 2 };
    return null;
  },
  skipTimer() {},
  targets(room) {
    if (room.phase === 'lobby' || room.phase === 'over') return [];
    const targets: JumpTarget[] = [2, 3].filter((n) => room.round < n)
      .map((n) => ({ id: `round:${n}`, label: `Round ${n}` }));
    targets.push({ id: 'over', label: 'Game over' });
    return targets;
  },
  reached(room, target) {
    if (target === 'over') return room.phase === 'over';
    const match = /^round:([23])$/.exec(target);
    return !!match && room.round >= Number(match[1]);
  },
};

