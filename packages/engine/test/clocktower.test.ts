import { describe, expect, it } from 'vitest';
import { applyClocktower, createClocktowerRoom, joinClocktower, tickClocktower, viewClocktower, type ClocktowerCommand } from '../src/clocktower';

function setup(script: 'troubleBrewing' | 'badMoonRising' | 'sectsAndViolets' = 'troubleBrewing') {
  let next = 0;
  const env = { now: 100, id: () => `id-${++next}`, random: () => 0.2 };
  const room = createClocktowerRoom('ABCD', env.now);
  const count = script === 'troubleBrewing' ? 5 : 7;
  for (let i = 0; i <= count; i++) expect(typeof joinClocktower(room, `Person ${i}`, env)).toBe('object');
  const host = room.hostId!;
  const send = (id: string, command: ClocktowerCommand) => applyClocktower(room, id, command, env);
  if (script !== 'troubleBrewing') expect(send(host, { type: 'configure', script })).toBeNull();
  expect(send(host, { type: 'start' })).toBeNull();
  return { room, env, host, send };
}

describe('Clocktower with a human Storyteller', () => {
  for (const script of ['troubleBrewing', 'badMoonRising', 'sectsAndViolets'] as const) {
    it(`deals ${script} and protects the Grimoire`, () => {
      const { room, env, host, send } = setup(script);
      expect(Object.keys(room.seats)).toHaveLength(script === 'troubleBrewing' ? 5 : 7);
      const id = Object.keys(room.seats)[0]!;
      const theirs = viewClocktower(room, id);
      expect(theirs.you?.role).toBe(room.seats[id]?.shown);
      expect(theirs.grimoire).toBeNull();
      expect(theirs.selected).toBeNull();
      expect(theirs.choices).toBeNull();
      expect(viewClocktower(room, 'tv').grimoire).toBeNull();
      expect(viewClocktower(room, host).grimoire).toEqual(room.seats);
      expect(send(id, { type: 'admin', action: { kind: 'end', winner: 'good' } })).toBe('Only the Storyteller can do that');
      expect(send(host, { type: 'leave' })).toBe('Hand the Storyteller seat over before leaving');
      room.hostLostAt = env.now - 100_000;
      expect(tickClocktower(room, env)).toBe(false);
      expect(room.hostId).toBe(host);
    });
  }

  it('allows only one nomination per player and counts the final dead vote once', () => {
    const { room, host, send } = setup();
    expect(send(host, { type: 'admin', action: { kind: 'dawn' } })).toBeNull();
    const [a, b, c, d] = Object.keys(room.seats) as [string, string, string, string];
    expect(send(a, { type: 'nominate', player: b })).toBeNull();
    expect(send(a, { type: 'nominate', player: c })).toBe('Not during a vote');
    expect(send(host, { type: 'admin', action: { kind: 'life', player: c, alive: false } })).toBeNull();
    for (const id of [a, b, c]) expect(send(id, { type: 'vote', yes: true })).toBeNull();
    expect(send(host, { type: 'admin', action: { kind: 'closeVote' } })).toBeNull();
    expect(room.marked).toBe(b);
    expect(room.seats[c]?.deadVote).toBe(false);
    expect(send(a, { type: 'nominate', player: d })).toBe('Nominator must be alive and unused today');
    expect(send(d, { type: 'nominate', player: a })).toBeNull();
    expect(send(c, { type: 'vote', yes: true })).toBe('Your last vote was used');
    for (const id of [a, b, d]) expect(send(id, { type: 'vote', yes: true })).toBeNull();
    expect(send(host, { type: 'admin', action: { kind: 'closeVote' } })).toBeNull();
    expect(room.marked).toBeNull();
    expect(room.high).toBe(3);
  });

  it('wakes the Drunk as the character they were shown', () => {
    const { room, host, send } = setup();
    const id = Object.keys(room.seats)[0]!;
    expect(send(host, { type: 'admin', action: { kind: 'role', player: id, role: 'drunk', shown: 'empath' } })).toBeNull();
    expect(send(host, { type: 'admin', action: { kind: 'dawn' } })).toBeNull();
    expect(send(host, { type: 'admin', action: { kind: 'nextNight' } })).toBeNull();
    while (room.queue[room.wake] !== 'empath' && room.wake < room.queue.length)
      expect(send(host, { type: 'admin', action: { kind: 'nextWake' } })).toBeNull();
    expect(viewClocktower(room, id).current).toBe('empath');
    expect(send(id, { type: 'choose', targets: [] })).toBeNull();
    expect(viewClocktower(room, id).you?.role).toBe('empath');
    expect(viewClocktower(room, id).grimoire).toBeNull();
  });
});

