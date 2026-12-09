import { describe, expect, it } from 'vitest';
import { jumpTo } from '../src/core/dummies';
import { deceptionRoomRecord, clocktowerRoomRecord } from '../src/stats';
import { applyDeception, createDeceptionRoom, joinDeception, deceptionBot } from '../src/deception';
import { applyClocktower, createClocktowerRoom, joinClocktower, clocktowerBot } from '../src/clocktower';

function env() {
  let n = 0;
  return { now: 100, id: () => `id-${++n}`, random: () => 0.31 };
}

describe('new games in test mode and result records', () => {
  it('simulates Deception from the deal to an ending, then records anonymous seats', () => {
    const e = env();
    const room = createDeceptionRoom('DECP', e.now);
    for (let i = 0; i < 6; i++) {
      const member = joinDeception(room, `Player ${i}`, e);
      if (typeof member === 'string') throw new Error(member);
      if (i) member.bot = true;
    }
    expect(applyDeception(room, room.hostId!, { type: 'configure',
      settings: { accomplice: true, witness: true } }, e)).toBeNull();
    expect(applyDeception(room, room.hostId!, { type: 'start' }, e)).toBeNull();
    expect(jumpTo(room, { bot: deceptionBot, apply: applyDeception, tick: () => {} }, 'over', e).reached).toBe(true);
    const record = deceptionRoomRecord(room, { endedAt: 500 });
    expect(record?.family).toBe('deception');
    expect(record?.winner).not.toBe('none');
    expect(record?.seats).toHaveLength(6);
    expect(record?.seats.filter((s) => s.host).map((s) => s.role)).toEqual(['scientist']);
    expect(JSON.stringify(record?.timeline)).not.toContain('id-');
  });

  for (const script of ['troubleBrewing', 'badMoonRising', 'sectsAndViolets'] as const) {
    it(`simulates ${script} with a human Storyteller and records the ruling`, () => {
      const e = env();
      const room = createClocktowerRoom('CLCK', e.now);
      const players = script === 'troubleBrewing' ? 5 : 7;
      for (let i = 0; i <= players; i++) {
        const member = joinClocktower(room, `Player ${i}`, e);
        if (typeof member === 'string') throw new Error(member);
        if (i) member.bot = true;
      }
      if (script !== 'troubleBrewing')
        expect(applyClocktower(room, room.hostId!, { type: 'configure', script }, e)).toBeNull();
      expect(applyClocktower(room, room.hostId!, { type: 'start' }, e)).toBeNull();
      expect(jumpTo(room, { bot: clocktowerBot, apply: applyClocktower, tick: () => {} }, 'over', e).reached).toBe(true);
      const record = clocktowerRoomRecord(room, { endedAt: 500 });
      expect(record?.skin).toBe(script);
      expect(record?.winner).toBe('good');
      expect(record?.rounds).toBe(3);
      expect(record?.seats).toHaveLength(players + 1);
      expect(record?.seats.find((s) => s.role === 'storyteller')?.host).toBe(true);
      expect(JSON.stringify(record?.timeline)).not.toContain('id-');
    });
  }
});

