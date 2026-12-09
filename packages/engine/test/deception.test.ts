import { describe, expect, it } from 'vitest';
import { applyDeception, createDeceptionRoom, deceptionRoomWithPeople, joinDeception, setDeceptionConnected, tickDeception, viewDeception, type DeceptionCommand } from '../src/deception';

function setup(count = 6, witness = true) {
  let n = 0;
  const env = { now: 100, random: () => 0.35, id: () => `id-${++n}` };
  const room = createDeceptionRoom('ABCD', env.now);
  for (let i = 0; i < count; i++) expect(typeof joinDeception(room, `Player ${i}`, env)).toBe('object');
  const host = room.hostId!;
  const send = (id: string, command: DeceptionCommand) => applyDeception(room, id, command, env);
  if (witness) expect(send(host, { type: 'configure', settings: { accomplice: true, witness: true } })).toBeNull();
  expect(send(host, { type: 'start' })).toBeNull();
  return { room, env, host, send };
}

describe('Deception on phones', () => {
  it('lets only the lobby host advance synchronized how-to slides', () => {
    let n = 0;
    const env = { now: 100, random: () => 0.3, id: () => `id-${++n}` };
    const room = createDeceptionRoom('RULE', env.now);
    for (let i = 0; i < 4; i++) joinDeception(room, `Person ${i}`, env);
    const host = room.hostId!, other = room.members.find((m) => m.id !== host)!.id;
    expect(applyDeception(room, other, { type: 'tutorial', index: 0 }, env)).toBe('Only the host can show the rules before the game');
    expect(applyDeception(room, host, { type: 'tutorial', index: 3 }, env)).toBeNull();
    expect(viewDeception(room, 'tv').tutorial).toBe(3);
    expect(viewDeception(room, other).tutorial).toBe(3);
    expect(applyDeception(room, host, { type: 'tutorial', index: 6 }, env)).toBe('Pick a rules slide');
    expect(applyDeception(room, host, { type: 'start' }, env)).toBeNull();
    expect(viewDeception(room, 'tv').tutorial).toBeNull();
  });

  it('does not store arbitrary client keys in settings', () => {
    let n = 0;
    const env = { now: 100, random: () => 0.3, id: () => `id-${++n}` };
    const room = createDeceptionRoom('SAFE', env.now);
    joinDeception(room, 'Host', env);
    const command = { type: 'configure', settings: { cards: 5, junk: 'ignored' } } as unknown as DeceptionCommand;
    expect(applyDeception(room, room.hostId!, command, env)).toBeNull();
    expect(room.settings).toEqual({ accomplice: false, witness: false, cards: 5 });
  });
  it('removes a banned player from the lobby and frees their seat', () => {
    let n = 0;
    const env = { now: 100, random: () => 0.3, id: () => `id-${++n}` };
    const room = createDeceptionRoom('BAN', env.now);
    joinDeception(room, 'Host', env);
    joinDeception(room, 'Guest', env);
    const guest = room.members.find((m) => m.name === 'Guest')!;
    expect(applyDeception(room, room.hostId!, { type: 'admin', action: { kind: 'ban', player: guest.id } }, env)).toBeNull();
    expect(room.members.some((m) => m.id === guest.id)).toBe(false);
    expect(viewDeception(room, 'tv').players.some((p) => p.id === guest.id)).toBe(false);
  });
  it('refuses a switch from a room with more than twelve players', () => {
    let n = 0;
    const env = { now: 100, random: () => 0.3, id: () => `id-${++n}` };
    const room = createDeceptionRoom('FULL', env.now);
    for (let i = 0; i < 12; i++) joinDeception(room, `Player ${i}`, env);
    room.members.push({ ...room.members[0]!, id: 'extra', name: 'Extra' });
    expect(deceptionRoomWithPeople(room)).toBe('This game takes at most 12 players');
  });
  it('deals public cards but keeps the roles and answer out of other phones and the TV', () => {
    const { room, send } = setup();
    const killer = Object.keys(room.roles).find((id) => room.roles[id] === 'murderer')!;
    const witness = Object.keys(room.roles).find((id) => room.roles[id] === 'witness')!;
    const other = Object.keys(room.roles).find((id) => room.roles[id] === 'investigator')!;
    expect(send(killer, { type: 'crime', clue: 1, means: 2 })).toBeNull();
    const publicView = viewDeception(room, other);
    expect(publicView.players.find((p) => p.id === killer)?.hand?.clues).toHaveLength(4);
    expect(publicView.solution).toBeNull();
    expect(publicView.suspects).toEqual([]);
    expect(publicView.roles).toBeUndefined();
    const tv = viewDeception(room, 'tv');
    expect(tv.solution).toBeNull();
    expect(tv.suspects).toEqual([]);
    expect(tv.roles).toBeUndefined();
    expect(viewDeception(room, witness).suspects).toEqual(
      [killer, Object.keys(room.roles).find((id) => room.roles[id] === 'accomplice')!].sort());
    expect(viewDeception(room, witness).solution).toBeNull();
    expect(viewDeception(room, killer).solution?.clue).toBe(room.hands[killer]?.clues[1]);
  });

  it('requires six markers, swaps only an orange tile, then finishes after three presentation rounds', () => {
    const { room, send, host } = setup(4, false);
    const killer = Object.keys(room.roles).find((id) => room.roles[id] === 'murderer')!;
    expect(send(killer, { type: 'crime', clue: 0, means: 0 })).toBeNull();
    expect(send(host, { type: 'next' })).toBe('Place all six markers first');
    for (let round = 1; round <= 3; round++) {
      for (let tile = 0; tile < 6; tile++) {
        if (room.tiles[tile]?.bullet === null) expect(send(host, { type: 'bullet', tile, option: 0 })).toBeNull();
      }
      expect(send(host, { type: 'next' })).toBeNull();
      expect(room.phase).toBe('presentation');
      for (let speaker = 0; speaker < 2; speaker++) {
        expect(send(host, { type: 'next', discard: 2 })).toBeNull();
      }
      if (round < 3) {
        expect(send(host, { type: 'next', discard: 1 })).toBe('Choose an orange tile to replace');
        expect(room.phase).toBe('presentation');
        expect(send(host, { type: 'next', discard: 2 })).toBeNull();
        expect(room.tiles[0]?.tile.id).toBe('cause');
        expect(room.tiles[1]?.tile.id.startsWith('location')).toBe(true);
        expect(room.tiles[2]?.bullet).toBeNull();
      } else {
        expect(send(host, { type: 'next' })).toBeNull();
        expect(room.phase).toBe('over');
        expect(room.winner).toBe('murderer');
      }
    }
  });

  it('spends one badge per wrong solve and makes the Witness reversal decide a correct solve', () => {
    const { room, send } = setup();
    const killer = Object.keys(room.roles).find((id) => room.roles[id] === 'murderer')!;
    const witness = Object.keys(room.roles).find((id) => room.roles[id] === 'witness')!;
    const other = Object.keys(room.roles).find((id) => room.roles[id] === 'investigator')!;
    expect(send(killer, { type: 'crime', clue: 1, means: 2 })).toBeNull();
    expect(send(other, { type: 'solve', player: other, clue: 1, means: 2 })).toBe('Choose another player');
    expect(send(other, { type: 'solve', player: killer, clue: 0, means: 2 })).toBeNull();
    expect(send(other, { type: 'solve', player: killer, clue: 1, means: 2 })).toBe('You have no solve attempt left');
    const another = Object.keys(room.roles).find((id) => room.roles[id] === 'investigator' && id !== other)!;
    expect(send(another, { type: 'solve', player: killer, clue: 1, means: 2 })).toBeNull();
    expect(room.phase).toBe('reversal');
    expect(send(killer, { type: 'reversal', player: witness })).toBeNull();
    expect(room.winner).toBe('murderer');
    expect(viewDeception(room, 'tv').roles).toEqual(room.roles);
  });

  it('deals five of each card at full capacity and resolves a departing murderer', () => {
    let n = 0;
    const env = { now: 100, random: () => 0.35, id: () => `id-${++n}` };
    const room = createDeceptionRoom('FIVE', env.now);
    for (let i = 0; i < 12; i++) joinDeception(room, `Person ${i}`, env);
    const host = room.hostId!;
    expect(applyDeception(room, host, { type: 'configure', settings: { cards: 5 } }, env)).toBeNull();
    expect(applyDeception(room, host, { type: 'start' }, env)).toBeNull();
    expect(Object.values(room.hands)).toHaveLength(11);
    for (const hand of Object.values(room.hands)) {
      expect(hand.clues).toHaveLength(5);
      expect(hand.means).toHaveLength(5);
    }
    const killer = Object.keys(room.roles).find((id) => room.roles[id] === 'murderer')!;
    expect(applyDeception(room, killer, { type: 'leave' }, env)).toBeNull();
    expect(room.winner).toBe('investigators');
  });

  it('locks previous evidence markers after a tile replacement', () => {
    const { room, send, host } = setup(4, false);
    const killer = Object.keys(room.roles).find((id) => room.roles[id] === 'murderer')!;
    expect(send(killer, { type: 'crime', clue: 0, means: 0 })).toBeNull();
    for (let tile = 0; tile < 6; tile++) expect(send(host, { type: 'bullet', tile, option: 0 })).toBeNull();
    expect(send(host, { type: 'next' })).toBeNull();
    for (let i = 0; i < 3; i++) expect(send(host, { type: 'next', discard: 2 })).toBeNull();
    expect(room.round).toBe(2);
    expect(send(host, { type: 'bullet', tile: 0, option: 1 })).toBe('Only the new scene tile can be marked');
    expect(send(host, { type: 'bullet', tile: 2, option: 1 })).toBeNull();
    expect(send(host, { type: 'bullet', tile: 2, option: 2 })).toBeNull();
    expect(room.tiles[2]?.bullet).toBe(2);
  });

  it('preserves the game and answer when the scientist disconnects, then restores control', () => {
    const { room, env, host, send } = setup(4, false);
    const killer = Object.keys(room.roles).find((id) => room.roles[id] === 'murderer')!;
    expect(send(killer, { type: 'crime', clue: 0, means: 0 })).toBeNull();
    room.hostLostAt = env.now - 100_000;
    room.members.find((m) => m.id === host)!.connected = false;
    expect(tickDeception(room, env)).toBe(true);
    expect(room.phase).toBe('evidence');
    expect(room.hostId).not.toBe(host);
    const standIn = room.hostId!;
    expect(viewDeception(room, standIn).solution).toBeNull();
    expect(room.roles[host]).toBe('scientist');
    expect(send(standIn, { type: 'admin', action: { kind: 'kick', player: killer } })).toBe('Only the original scientist can control this game');
    expect(send(standIn, { type: 'admin', action: { kind: 'end' } })).toBe('Only the original scientist can control this game');
    setDeceptionConnected(room, host, true, env.now);
    expect(room.hostId).toBe(host);
    expect(viewDeception(room, host).solution).not.toBeNull();
    expect(send(host, { type: 'bullet', tile: 0, option: 0 })).toBeNull();
  });

  it('lets a stand-in abandon a stranded game without revealing its answer', () => {
    const { room, env, host, send } = setup(4, false);
    const killer = Object.keys(room.roles).find((id) => room.roles[id] === 'murderer')!;
    expect(send(killer, { type: 'crime', clue: 0, means: 0 })).toBeNull();
    room.members.find((m) => m.id === host)!.connected = false;
    room.hostLostAt = env.now - 100_000;
    expect(tickDeception(room, env)).toBe(true);
    const standIn = room.hostId!;
    expect(viewDeception(room, standIn).solution).toBeNull();
    expect(send(standIn, { type: 'admin', action: { kind: 'lobby' } })).toBeNull();
    expect(room.phase).toBe('lobby');
    expect(room.solution).toBeNull();
    expect(room.winner).toBeNull();
  });

  it('ending early records no winner', () => {
    const { room, host, send } = setup(4, false);
    expect(send(host, { type: 'admin', action: { kind: 'end' } })).toBeNull();
    expect(room.winner).toBe('abandoned');
  });

  it('skips an absent first presenter', () => {
    const { room, host, send } = setup(4, false);
    const killer = Object.keys(room.roles).find((id) => room.roles[id] === 'murderer')!;
    expect(send(killer, { type: 'crime', clue: 0, means: 0 })).toBeNull();
    for (let tile = 0; tile < 6; tile++) expect(send(host, { type: 'bullet', tile, option: 0 })).toBeNull();
    const first = room.members[(room.members.findIndex((m) => m.id === host) + 1) % room.members.length]!;
    if (first.id === killer) {
      const other = room.members.find((m) => m.id !== host && m.id !== killer)!;
      room.members.splice(room.members.indexOf(first), 1);
      room.members.push(first);
      other.absent = true;
    } else first.absent = true;
    expect(send(host, { type: 'next' })).toBeNull();
    expect(room.members[room.nextSpeaker]?.absent).toBeFalsy();
  });

  it('does not award the murderer a win when someone is kicked during Witness reversal', () => {
    const { room, host, send } = setup();
    const killer = Object.keys(room.roles).find((id) => room.roles[id] === 'murderer')!;
    const witness = Object.keys(room.roles).find((id) => room.roles[id] === 'witness')!;
    const investigator = Object.keys(room.roles).find((id) => room.roles[id] === 'investigator')!;
    expect(send(killer, { type: 'crime', clue: 0, means: 0 })).toBeNull();
    expect(send(investigator, { type: 'solve', player: killer, clue: 0, means: 0 })).toBeNull();
    expect(room.phase).toBe('reversal');
    expect(send(host, { type: 'admin', action: { kind: 'kick', player: investigator } })).toBeNull();
    expect(room.phase).toBe('reversal');
    expect(send(host, { type: 'admin', action: { kind: 'kick', player: witness } })).toBeNull();
    expect(room.winner).toBe('investigators');
  });

  it('does not let the first room host reclaim the Scientist seat mid-game', () => {
    let next = 0;
    const env = { now: 100, random: () => 0.3, id: () => `id-${++next}` };
    const room = createDeceptionRoom('HOST', env.now);
    for (let i = 0; i < 5; i++) joinDeception(room, `Person ${i}`, env);
    const first = room.hostId!;
    setDeceptionConnected(room, first, false, env.now - 100_000);
    expect(tickDeception(room, env)).toBe(true);
    const scientist = room.hostId!;
    expect(scientist).not.toBe(first);
    expect(applyDeception(room, scientist, { type: 'start' }, env)).toBeNull();
    setDeceptionConnected(room, first, true, env.now);
    expect(room.hostId).toBe(scientist);
    expect(room.roles[scientist]).toBe('scientist');
    expect(viewDeception(room, first).you?.isHost).toBe(false);
    expect(applyDeception(room, first, { type: 'admin', action: { kind: 'end' } }, env)).toBe('Only the host can do that');
  });

  it('ends when the last investigator with a solve badge leaves', () => {
    const { room, send } = setup(4, false);
    const killer = Object.keys(room.roles).find((id) => room.roles[id] === 'murderer')!;
    expect(send(killer, { type: 'crime', clue: 0, means: 0 })).toBeNull();
    const investigators = Object.keys(room.roles).filter((id) => room.roles[id] === 'investigator');
    for (const id of investigators) expect(send(id, { type: 'leave' })).toBeNull();
    expect(room.winner).toBe('murderer');
  });
});

