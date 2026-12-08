import { describe, expect, it } from 'vitest';
import { apply, isRetiredRoom, join, quest, RELOAD_TV, reloadToken, reopenRetiredRoom, viewFor, type Env, type Member } from '../src';

let ids = 0;
const env = (now = 1000): Env => ({ now, random: () => 0.42, id: () => `new${++ids}` });

const member = (id: string, extra: Partial<Member> = {}): Member => ({ id, name: id, token: `t-${id}`, connected: true, lastSeen: 500, absent: false, ...extra });

/** A murder mystery room as the server stored it before the game was removed: mid-story, with every kind of person. */
function storedMystery(extra: Record<string, unknown> = {}) {
  return {
    kind: 'mystery',
    code: 'MYST',
    createdAt: 100,
    members: [
      member('host'),
      member('ana', { phone: 'phone-ana', device: 'device-ana' }),
      member('ben', { connected: false }),
      // Kicked and still here: in the next lobby.
      member('cy', { absent: true, out: 'kicked' }),
      // Left and gone: not carried over.
      member('dee', { absent: true, out: 'left', connected: false }),
      // Banned: kept out.
      member('eve', { absent: true, out: 'banned', connected: false }),
      member('fay'),
      member('gus'),
    ],
    hostId: 'host',
    hostLostAt: null,
    ownerId: 'host',
    rejoinByName: false,
    banned: [{ id: 'eve', name: 'eve', phone: 'phone-eve', tokens: ['t-eve'], at: 400 }],
    tvConnected: true,
    settings: { story: 'seance-gala', narration: 'tv', hostPlays: true, actMinutes: 20 },
    phase: 'act',
    casting: { host: 'medium', ana: 'butler' },
    act: 2,
    actStartedAt: 900,
    deliveries: [{ act: 1, to: 'ana', clue: 'x' }],
    ready: ['host', 'ana'],
    accusations: {},
    reports: {},
    revealStep: 0,
    cue: { seq: 7, id: 'act:2' },
    dropped: ['dee'],
    gameId: 'g1',
    startedAt: 600,
    ...extra,
  };
}

describe('rooms of a retired game (the murder mystery)', () => {
  it('only touches rooms of a retired game', () => {
    expect(isRetiredRoom(storedMystery())).toBe(true);
    expect(isRetiredRoom(quest.createQuestRoom('QQQQ', 0))).toBe(false);
    expect(reopenRetiredRoom(quest.createQuestRoom('QQQQ', 0))).toBeNull();
    expect(reopenRetiredRoom({ code: 'MAFI', members: [] })).toBeNull();
  });

  it('reopens as a Mafia lobby with the same people, host, bans and room options', () => {
    const { room, reload } = reopenRetiredRoom(storedMystery())!;
    expect('kind' in room).toBe(false);
    expect(room.phase).toBe('lobby');
    expect(room.code).toBe('MYST');
    expect(room.createdAt).toBe(100);
    expect(room.members.map((m) => m.id)).toEqual(['host', 'ana', 'ben', 'cy', 'fay', 'gus']);
    expect(room.members.every((m) => !m.absent && m.out === undefined)).toBe(true);
    // Seats keep their tokens, phones and devices, so every phone comes straight back in.
    expect(room.members.find((m) => m.id === 'ana')).toMatchObject({ token: 't-ana', phone: 'phone-ana', device: 'device-ana' });
    expect(room.hostId).toBe('host');
    expect(room.ownerId).toBe('host');
    expect(room.rejoinByName).toBe(false);
    expect(room.banned).toEqual([{ id: 'eve', name: 'eve', phone: 'phone-eve', tokens: ['t-eve'], at: 400 }]);
    expect(room.test).toBeUndefined();
    // Nothing of the story is left on the room.
    for (const key of ['casting', 'deliveries', 'accusations', 'reports', 'dropped', 'act', 'revealStep']) expect(room).not.toHaveProperty(key);
    expect(room.cue).toBeNull();
    // Every seat carried over, every seat left behind (by its token: its old screen may still be open), and a few TVs
    // are told to reload once.
    expect(reload).toEqual(['host', 'ana', 'ben', 'cy', 'fay', 'gus', reloadToken('t-dee'), reloadToken('t-eve'), RELOAD_TV, RELOAD_TV, RELOAD_TV]);
  });

  it('plays on as Mafia: views, bans and a new game work', () => {
    const { room } = reopenRetiredRoom(storedMystery())!;
    expect(viewFor(room, 'ana').you?.name).toBe('ana');
    expect(viewFor(room, 'tv').phase).toBe('lobby');
    expect(join(room, 'eve', env())).toMatch(/banned/);
    expect(typeof join(room, 'hal', env())).toBe('object');
    expect(apply(room, 'host', { type: 'start' }, env())).toBeNull();
    expect(room.phase).not.toBe('lobby');
  });

  it('keeps a test room a test room, and a host who left hands the room on', () => {
    const stored = storedMystery({ test: true, hostId: 'dee', ownerId: 'dee', tvConnected: false });
    const { room, reload } = reopenRetiredRoom(stored)!;
    expect(room.test).toBe(true);
    expect(room.hostId).toBe('host');
    // A TV that wasn't saved as connected may still be showing the old screen.
    expect(reload.filter((s) => s === RELOAD_TV)).toHaveLength(3);
  });

  it("doesn't ask a dummy's screen to reload", () => {
    const stored = storedMystery();
    (stored.members as Member[]).find((m) => m.id === 'ana')!.bot = true;
    const { reload } = reopenRetiredRoom(stored)!;
    expect(reload).not.toContain('ana');
    expect(reload).toContain('ben');
  });

  it('survives a damaged record', () => {
    const { room, reload } = reopenRetiredRoom({ kind: 'mystery', code: 'MYST' })!;
    expect(room.phase).toBe('lobby');
    expect(room.members).toEqual([]);
    expect(room.hostId).toBeNull();
    expect(reload).toEqual([RELOAD_TV, RELOAD_TV, RELOAD_TV]);
  });
});
