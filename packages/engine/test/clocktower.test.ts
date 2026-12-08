import { describe, expect, it } from 'vitest';
import { applyClocktower, createClocktowerRoom, joinClocktower, setClocktowerConnected, tickClocktower, viewClocktower, type ClocktowerCommand } from '../src/clocktower';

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
  it('syncs lobby rules slides without letting a player control the TV', () => {
    let n = 0;
    const env = { now: 100, random: () => 0.3, id: () => `id-${++n}` };
    const room = createClocktowerRoom('RULE', env.now);
    for (let i = 0; i < 6; i++) joinClocktower(room, `Person ${i}`, env);
    const host = room.hostId!, other = room.members.find((m) => m.id !== host)!.id;
    expect(applyClocktower(room, other, { type: 'tutorial', index: 0 }, env)).toBe('Only the host can show the rules before the game');
    expect(applyClocktower(room, host, { type: 'tutorial', index: 2 }, env)).toBeNull();
    expect(viewClocktower(room, 'tv').tutorial).toBe(2);
    expect(applyClocktower(room, host, { type: 'start' }, env)).toBeNull();
    expect(viewClocktower(room, other).tutorial).toBeNull();
  });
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
      expect(send(host, { type: 'leave' })).toBe('The Storyteller must finish this game before leaving');
      room.hostLostAt = env.now - 100_000;
      expect(tickClocktower(room, env)).toBe(true);
      expect(room.phase).toBe('night');
      expect(room.hostId).not.toBe(host);
      expect(viewClocktower(room, room.hostId!).grimoire).toBeNull();
      expect(viewClocktower(room, host).grimoire).toEqual(room.seats);
      expect(send(room.hostId!, { type: 'admin', action: { kind: 'dawn' } })).toBe('Only the original Storyteller can rule on this game');
      expect(send(room.hostId!, { type: 'admin', action: { kind: 'lobby' } })).toBeNull();
      expect(room.phase).toBe('lobby');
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
    expect(send(b, { type: 'nominate', player: c })).toBeNull();
  });

  it('does not count removed players in a vote threshold', () => {
    const { room, host, send } = setup();
    expect(send(host, { type: 'admin', action: { kind: 'dawn' } })).toBeNull();
    const [a, b, c, d] = Object.keys(room.seats) as [string, string, string, string];
    for (const id of [c, d]) expect(send(host, { type: 'admin', action: { kind: 'kick', player: id } })).toBeNull();
    expect(send(a, { type: 'nominate', player: b })).toBeNull();
    expect(send(a, { type: 'vote', yes: true })).toBeNull();
    expect(send(b, { type: 'vote', yes: true })).toBeNull();
    expect(send(host, { type: 'admin', action: { kind: 'closeVote' } })).toBeNull();
    expect(room.marked).toBe(b);
  });

  it('keeps a stand-in Storyteller as owner when the first host returns', () => {
    let next = 0;
    const env = { now: 100, random: () => 0.3, id: () => `id-${++next}` };
    const room = createClocktowerRoom('HOST', env.now);
    for (let i = 0; i < 7; i++) joinClocktower(room, `Person ${i}`, env);
    const first = room.hostId!;
    setClocktowerConnected(room, first, false, env.now - 100_000);
    expect(tickClocktower(room, env)).toBe(true);
    const storyteller = room.hostId!;
    expect(storyteller).not.toBe(first);
    expect(applyClocktower(room, storyteller, { type: 'start' }, env)).toBeNull();
    setClocktowerConnected(room, first, true, env.now);
    expect(room.hostId).toBe(storyteller);
    expect(viewClocktower(room, first).grimoire).toBeNull();
    expect(viewClocktower(room, storyteller).grimoire).toEqual(room.seats);
  });

  it('allows a temporary host to leave without handing out the Grimoire', () => {
    const { room, env, host, send } = setup();
    setClocktowerConnected(room, host, false, env.now - 100_000);
    expect(tickClocktower(room, env)).toBe(true);
    const standIn = room.hostId!;
    expect(send(standIn, { type: 'leave' })).toBeNull();
    expect(room.phase).toBe('night');
    expect(room.hostId).not.toBe(standIn);
    expect(viewClocktower(room, room.hostId!).grimoire).toBeNull();
  });

  it('does not let a watcher change the evil introduction threshold', () => {
    let next = 0;
    const env = { now: 100, random: () => 0.2, id: () => `id-${++next}` };
    const room = createClocktowerRoom('SMAL', env.now);
    for (let i = 0; i < 7; i++) joinClocktower(room, `Person ${i}`, env);
    expect(applyClocktower(room, room.hostId!, { type: 'start' }, env)).toBeNull();
    const evil = Object.keys(room.seats).find((id) => room.seats[id]?.team === 'evil')!;
    expect(viewClocktower(room, evil).you?.evilTeam).toEqual([]);
    joinClocktower(room, 'Watcher', env);
    expect(viewClocktower(room, evil).you?.evilTeam).toEqual([]);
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

  it('accepts a Ravenkeeper choice after their night death', () => {
    const { room, host, send } = setup();
    const [id, target] = Object.keys(room.seats) as [string, string];
    expect(send(host, { type: 'admin', action: { kind: 'role', player: id, role: 'ravenkeeper' } })).toBeNull();
    expect(send(host, { type: 'admin', action: { kind: 'dawn' } })).toBeNull();
    expect(send(host, { type: 'admin', action: { kind: 'nextNight' } })).toBeNull();
    expect(send(host, { type: 'admin', action: { kind: 'life', player: id, alive: false } })).toBeNull();
    while (room.queue[room.wake] !== 'ravenkeeper' && room.wake < room.queue.length)
      expect(send(host, { type: 'admin', action: { kind: 'nextWake' } })).toBeNull();
    expect(viewClocktower(room, id).current).toBe('ravenkeeper');
    expect(send(id, { type: 'choose', targets: [target] })).toBeNull();
    expect(room.choices[id]).toEqual([target]);
  });

  it('also accepts a dead Drunk shown the Ravenkeeper, without exposing the real role', () => {
    const { room, host, send } = setup();
    const [id, target] = Object.keys(room.seats) as [string, string];
    expect(send(host, { type: 'admin', action: { kind: 'role', player: id, role: 'drunk', shown: 'ravenkeeper' } })).toBeNull();
    expect(send(host, { type: 'admin', action: { kind: 'dawn' } })).toBeNull();
    expect(send(host, { type: 'admin', action: { kind: 'nextNight' } })).toBeNull();
    expect(send(host, { type: 'admin', action: { kind: 'life', player: id, alive: false } })).toBeNull();
    while (room.queue[room.wake] !== 'ravenkeeper' && room.wake < room.queue.length)
      expect(send(host, { type: 'admin', action: { kind: 'nextWake' } })).toBeNull();
    expect(viewClocktower(room, id).current).toBe('ravenkeeper');
    expect(send(id, { type: 'choose', targets: [target] })).toBeNull();
    expect(room.choices[id]).toEqual([target]);
    expect(viewClocktower(room, id).you?.role).toBe('ravenkeeper');
  });

  it('never reveals the Lunatic through a wake or missing Demon introduction', () => {
    let next = 0;
    const env = { now: 100, id: () => `id-${++next}`, random: () => 0.3 };
    const room = createClocktowerRoom('LUNA', env.now);
    for (let i = 0; i < 8; i++) joinClocktower(room, `Person ${i}`, env);
    const host = room.hostId!;
    const send = (id: string, command: ClocktowerCommand) => applyClocktower(room, id, command, env);
    expect(send(host, { type: 'configure', script: 'badMoonRising' })).toBeNull();
    expect(send(host, { type: 'configure', outsiderAdjustment: 1,
      selected: [...room.selected.filter((id) => id !== room.selected.find((r) =>
        room.script === 'badMoonRising' && ['grandmother', 'sailor', 'chambermaid', 'exorcist', 'innkeeper'].includes(r))),
      'lunatic'] })).toBeNull();
    expect(send(host, { type: 'start' })).toBeNull();
    const id = Object.keys(room.seats).find((id) => room.seats[id]?.role === 'lunatic')!;
    const view = viewClocktower(room, id);
    expect(view.current).toBe(room.seats[id]?.shown === 'pukka' ? 'pukka' : null);
    expect(view.current).not.toBe('lunatic');
    expect(view.you?.role).toBe(room.seats[id]?.shown);
    expect(view.you?.evilTeam).toHaveLength(1);
    expect(view.you?.bluffs).toHaveLength(3);
    expect(view.grimoire).toBeNull();
    for (const other of Object.keys(room.seats).filter((p) => p !== id)) {
      const theirView = viewClocktower(room, other);
      expect(theirView.grimoire).toBeNull();
      expect(theirView.you?.role).toBe(room.seats[other]?.shown);
    }
  });

  it('keeps hand-picked characters when another player joins the lobby', () => {
    let next = 0;
    const env = { now: 100, id: () => `id-${++next}`, random: () => 0.4 };
    const room = createClocktowerRoom('PICK', env.now);
    for (let i = 0; i < 8; i++) joinClocktower(room, `Person ${i}`, env);
    const host = room.hostId!;
    const selected = ['mayor', 'soldier', 'virgin', 'slayer', 'undertaker', 'poisoner', 'imp'];
    expect(applyClocktower(room, host, { type: 'configure', selected }, env)).toBeNull();
    joinClocktower(room, 'Late arrival', env);
    expect(room.selected).toContain('mayor');
    expect(room.selected).toContain('soldier');
    expect(room.selected).toContain('virgin');
    expect(room.selected).toContain('slayer');
  });
});

