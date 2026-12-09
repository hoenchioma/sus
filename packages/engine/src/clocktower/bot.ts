// Test-room helpers, with the Storyteller's rulings simulated only for jumping ahead.
import type { GameBot, JumpTarget } from '../core/bots';
import type { ClocktowerCommand, ClocktowerRoom } from './online';

const pick = <T>(items: T[], random: () => number): T | undefined =>
  items[Math.floor(random() * items.length)];

export const clocktowerBot: GameBot<ClocktowerRoom, ClocktowerCommand> = {
  move(room, id, env) {
    if (!room.seats[id] || room.members.find((m) => m.id === id)?.absent) return null;
    const seat = room.seats[id]!;
    if (room.phase === 'night') {
      const current = room.queue[room.wake];
      if (!current || room.choices[id] ||
          !(seat.role === current || (seat.role === 'drunk' && seat.shown === current)) ||
          (seat.role === 'lunatic' && room.night === 1 && seat.shown !== 'pukka'))
        return null;
      const target = pick(Object.keys(room.seats), env.random);
      return { type: 'choose', targets: target ? [target] : [] };
    }
    if (room.phase !== 'day') return null;
    if (room.nomination) {
      if (room.nomination.yes.includes(id) || (!seat.alive && !seat.deadVote)) return null;
      return { type: 'vote', yes: true };
    }
    if (!seat.alive || room.nominators.includes(id)) return null;
    const target = pick(Object.keys(room.seats).filter((p) => !room.nominated.includes(p) &&
      !room.members.find((m) => m.id === p)?.absent), env.random);
    return target ? { type: 'nominate', player: target } : null;
  },
  advance(room) {
    if (room.phase === 'night') return { type: 'admin', action: {
      kind: room.wake < room.queue.length ? 'nextWake' : 'dawn',
    } };
    if (room.phase === 'day') {
      if (room.nomination) return { type: 'admin', action: { kind: 'closeVote' } };
      // A simulated Storyteller can finish after three days; real games still require a human ruling.
      if (room.day >= 3) return { type: 'admin', action: { kind: 'end', winner: 'good' } };
      return { type: 'admin', action: { kind: 'nextNight' } };
    }
    return null;
  },
  skipTimer() {},
  targets(room) {
    if (room.phase === 'lobby' || room.phase === 'over') return [];
    const at = room.phase === 'night' ? room.night * 2 - 1 : room.day * 2;
    const targets: JumpTarget[] = [];
    for (let day = 1; day <= 3; day++) {
      if (at < day * 2) targets.push({ id: `day:${day}`, label: `Day ${day}` });
    }
    targets.push({ id: 'over', label: 'Game over (simulated ruling)' });
    return targets;
  },
  reached(room, target) {
    if (target === 'over') return room.phase === 'over';
    const match = /^day:([123])$/.exec(target);
    return !!match && (room.phase === 'over' || room.day >= Number(match[1]));
  },
};

