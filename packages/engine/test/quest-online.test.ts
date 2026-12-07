import { describe, expect, it } from 'vitest';
import * as mafia from '../src';
import { quest, type Env, type Member } from '../src';
import { expectAnonymous } from './helpers';

const { applyQuest, createQuestRoom, joinQuest, questNextAlarm, questRoomState, setQuestConnected, tickQuest, viewQuest, knowledgeOf, sideOf } = quest;
type QuestRoom = quest.QuestRoom;

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function room(players: number, settings: Partial<QuestRoom['settings']> = {}, seed = 1) {
  const random = rng(seed);
  let n = 0;
  let now = 0;
  const env = (): Env => ({ now, random, id: () => `id${seed}-${++n}` });
  const r = createQuestRoom('QEST', 0);
  const members = Array.from({ length: players }, (_, i) => joinQuest(r, `P${i}`, env()) as Member);
  const host = () => r.hostId!;
  expect(applyQuest(r, host(), { type: 'configure', settings }, env())).toBeNull();
  expect(applyQuest(r, host(), { type: 'start' }, env())).toBeNull();
  return { r, members, env, random, advance: (ms: number) => (now += ms) };
}

describe('quest room', () => {
  it('plays a full game through phones: reveal, propose, secret votes, cards, guess', () => {
    const { r, members, env } = room(5);
    for (const m of members) applyQuest(r, m.id, { type: 'seenRole' }, env());
    expect(r.phase).toBe('game');

    const roleOf = (id: string) => r.setup!.roles[id]!;
    const good = members.filter((m) => sideOf(roleOf(m.id)) === 'good');
    for (let guard = 0; guard < 30 && r.phase === 'game'; guard++) {
      const s = questRoomState(r)!;
      if (s.phase === 'propose') {
        const size = viewQuest(r, s.commander).board!.teams[s.chapter - 1]!;
        expect(applyQuest(r, s.commander, { type: 'propose', team: good.slice(0, size).map((m) => m.id).concat(members.map((m) => m.id)).filter((v, i, a) => a.indexOf(v) === i).slice(0, size) }, env())).toBeNull();
      } else if (s.phase === 'vote') {
        for (const m of members) applyQuest(r, m.id, { type: 'vote', approve: true }, env());
      } else if (s.phase === 'chapter') {
        for (const id of s.team!) applyQuest(r, id, { type: 'play', card: 'success' }, env());
      } else if (s.phase === 'guess') {
        const assassin = members.find((m) => roleOf(m.id) === 'assassin')!;
        expect(viewQuest(r, assassin.id).you?.canGuess).toBe(true);
        const notMerlin = good.find((m) => roleOf(m.id) !== 'merlin')!;
        expect(applyQuest(r, assassin.id, { type: 'guess', target: notMerlin.id }, env())).toBeNull();
      }
    }
    expect(r.phase).toBe('over');
    expect(viewQuest(r, 'tv').outcome).toMatchObject({ winner: 'good', reason: 'missed' });
  });

  it('keeps votes and cards secret until everyone is in, and refuses a good Betrayal', () => {
    const { r, members, env } = room(5);
    for (const m of members) applyQuest(r, m.id, { type: 'seenRole' }, env());
    const s = questRoomState(r)!;
    const team = members.slice(0, 2).map((m) => m.id);
    applyQuest(r, s.commander, { type: 'propose', team }, env());
    applyQuest(r, members[0]!.id, { type: 'vote', approve: false }, env());
    const peek = viewQuest(r, members[1]!.id);
    expect(peek.board?.votesIn).toBe(1);
    expect(peek.board?.lastVote).toBeNull();
    for (const m of members.slice(1)) applyQuest(r, m.id, { type: 'vote', approve: true }, env());
    expect(r.announcement).toMatchObject({ kind: 'vote', approved: true, yes: 4, no: 1 });
    const goodOnTeam = team.find((id) => sideOf(r.setup!.roles[id]!) === 'good');
    if (goodOnTeam) expect(applyQuest(r, goodOnTeam, { type: 'play', card: 'betray' }, env())).toMatch(/only play Success/);
  });

  it('shows each player only what their character knows', () => {
    const { r, members } = room(10, { rules: { percival: true, morgana: true, mordred: true, oberon: true } });
    for (const m of members) {
      const v = viewQuest(r, m.id);
      const k = knowledgeOf(r.setup!, m.id);
      expect(v.you?.knows.kind).toBe(k.kind);
      expect(v.you?.knows.players.map((p) => p.name).sort()).toEqual((k.kind === 'none' ? [] : k.players.map((id) => r.members.find((x) => x.id === id)!.name)).sort());
      expect(v.players.every((p) => p.role === undefined)).toBe(true);
    }
    expect(viewQuest(r, 'tv').you).toBeNull();
  });

  it("doesn't wait for absent players and lets the host skip a stuck Commander", () => {
    const { r, members, env, advance } = room(6);
    for (const m of members) applyQuest(r, m.id, { type: 'seenRole' }, env());
    const s = questRoomState(r)!;
    const away = members.find((m) => m.id !== s.commander && m.id !== r.hostId)!;
    setQuestConnected(r, away.id, false, env().now);
    advance(50_000);
    tickQuest(r, env());
    expect(away.absent).toBe(true);
    applyQuest(r, r.hostId!, { type: 'admin', action: { kind: 'skip' } }, env());
    expect(questRoomState(r)!.phase).toBe('vote');
    for (const m of members) if (m.id !== away.id) applyQuest(r, m.id, { type: 'vote', approve: false }, env());
    expect(questRoomState(r)!.votes).toHaveLength(1);
    expect(questRoomState(r)!.votes[0]!.votes[away.id]).toBe(true);
  });

  it('lets the host undo the last public step only', () => {
    const { r, members, env } = room(5);
    for (const m of members) applyQuest(r, m.id, { type: 'seenRole' }, env());
    const s = questRoomState(r)!;
    applyQuest(r, s.commander, { type: 'propose', team: members.slice(0, 2).map((m) => m.id) }, env());
    expect(applyQuest(r, r.hostId!, { type: 'admin', action: { kind: 'undo' } }, env())).toBeNull();
    expect(questRoomState(r)!.phase).toBe('propose');
  });
});

/** A timer still due after a tick would make the server's alarm fire again straight away, forever. */
function expectNoOverdueAlarm(due: number | null, now: number) {
  if (due !== null && due <= now) throw new Error(`alarm overdue after tick: due ${due}, now ${now}`);
}

describe('fuzz: quest rooms', () => {
  const GAMES = Number(process.env.FUZZ_GAMES ?? 40);
  const RULES: quest.QuestRuleChoices[] = [{}, { percival: true, morgana: true }, { percival: true, morgana: true, mordred: true, oberon: true, lady: true }, { lady: true, anonymousVotes: true }];

  function play(seed: number) {
    const random = rng(seed);
    const players = 5 + Math.floor(random() * 11);
    const { r, members, env, advance } = room(players, { rules: RULES[seed % RULES.length], skin: seed % 2 ? 'polashi' : 'avalon' }, seed);
    const pick = <T,>(a: T[]) => a[Math.floor(random() * a.length)]!;
    let loops = 0;
    while (r.phase !== 'over' && loops++ < 3000) {
      advance(Math.floor(random() * 3000));
      tickQuest(r, env());
      expectNoOverdueAlarm(questNextAlarm(r), env().now);
      const roll = random();
      const someone = pick(members);
      if (roll < 0.02) setQuestConnected(r, someone.id, false, env().now);
      else if (roll < 0.06) setQuestConnected(r, someone.id, true, env().now);
      else if (roll < 0.065) applyQuest(r, r.hostId!, { type: 'admin', action: { kind: 'undo' } }, env());
      else if (roll < 0.075) applyQuest(r, r.hostId!, { type: 'admin', action: { kind: 'skip' } }, env());
      if (!r.hostId) r.hostId = members[0]!.id;

      for (const m of members) {
        if (m.absent || !m.connected) continue;
        const v = viewQuest(r, m.id);
        expect(v.players.every((p) => (r.phase === 'over') === (p.role !== undefined))).toBe(true);
        if (v.you?.side === 'good') expect(v.you.knows.players.every((p) => p.role === undefined)).toBe(true);
        if (r.phase === 'reveal' && !v.you?.seenRole) applyQuest(r, m.id, { type: 'seenRole' }, env());
        const s = questRoomState(r);
        if (r.phase !== 'game' || !s) continue;
        if (s.phase === 'propose' && s.commander === m.id) {
          const size = v.board!.teams[s.chapter - 1]!;
          const team = [...members].sort(() => random() - 0.5).slice(0, size).map((x) => x.id);
          expect(applyQuest(r, m.id, { type: 'propose', team }, env())).toBeNull();
        } else if (s.phase === 'vote' && v.you?.myVote === undefined) {
          applyQuest(r, m.id, { type: 'vote', approve: random() < 0.6 }, env());
        } else if (s.phase === 'chapter' && s.team?.includes(m.id) && !v.you?.myPlay) {
          const card = v.you?.side === 'evil' && random() < 0.6 ? 'betray' : 'success';
          expect(applyQuest(r, m.id, { type: 'play', card }, env())).toBeNull();
        } else if (s.phase === 'spy' && s.spy === m.id) {
          const options = members.filter((x) => !s.pastSpies.includes(x.id));
          expect(applyQuest(r, m.id, { type: 'spy', target: pick(options).id }, env())).toBeNull();
        } else if (s.phase === 'guess' && v.you?.canGuess) {
          const good = members.filter((x) => sideOf(r.setup!.roles[x.id]!) === 'good');
          expect(applyQuest(r, m.id, { type: 'guess', target: pick(good).id }, env())).toBeNull();
        }
      }
      if (r.phase === 'game' && random() < 0.02) applyQuest(r, r.hostId!, { type: 'admin', action: { kind: 'skip' } }, env());
    }
    // The end of every real game: all phones close and nobody comes back for a long time.
    for (const m of members) setQuestConnected(r, m.id, false, env().now);
    for (const later of [60_000, 10 * 60_000, 24 * 3600_000]) {
      advance(later);
      tickQuest(r, env());
      expectNoOverdueAlarm(questNextAlarm(r), env().now);
    }
    if (r.phase !== 'over') throw new Error(`seed ${seed} stuck: ${JSON.stringify(questRoomState(r)?.phase)}`);
    const record = mafia.questRoomRecord(r, { endedAt: env().now })!;
    expectAnonymous(record, members);
    expect(record.winner).toBe(questRoomState(r)!.winner);
    // The same game, uploaded as if it had been played on one phone, must pass the server's checks.
    const upload = mafia.trackerRecord({ family: 'quest', id: `quest-${String(seed).padStart(8, '0')}-0000-4000-8000-000000000000`, skin: r.settings.skin, setup: r.setup, steps: r.steps }, 1);
    if (typeof upload === 'string') throw new Error(upload);
    expect(upload.seats.map((s) => s.won)).toEqual(record.seats.map((s) => s.won));
    return questRoomState(r)!.reason;
  }

  it(`plays ${GAMES} random quest games to the end`, () => {
    const reasons = Array.from({ length: GAMES }, (_, i) => play(i + 1));
    expect(new Set(reasons).size).toBeGreaterThan(2);
  }, 300_000);
});

describe('quest team sizes', () => {
  it("uses the host's team sizes for the player count they were set at, and rejects impossible ones", () => {
    const r = createQuestRoom('TEAM', 0);
    let n = 0;
    const env = (): Env => ({ now: 0, random: rng(3), id: () => `t-${++n}` });
    const members = Array.from({ length: 5 }, (_, i) => joinQuest(r, `P${i}`, env()) as Member);
    const host = members[0]!.id;
    expect(applyQuest(r, host, { type: 'configure', settings: { teams: { players: 5, sizes: [2, 2, 2, 6, 2] } } }, env())).not.toBeNull();
    expect(applyQuest(r, host, { type: 'configure', settings: { teams: { players: 5, sizes: [2, 2, 2, 2] } } }, env())).not.toBeNull();
    expect(applyQuest(r, host, { type: 'configure', settings: { teams: { players: 5, sizes: [3, 3, 3, 4, 4] } } }, env())).toBeNull();
    expect(applyQuest(r, host, { type: 'start' }, env())).toBeNull();
    for (const m of members) applyQuest(r, m.id, { type: 'seenRole' }, env());
    expect(viewQuest(r, host).board?.teams).toEqual([3, 3, 3, 4, 4]);
    const commander = questRoomState(r)!.commander;
    expect(applyQuest(r, commander, { type: 'propose', team: members.slice(0, 2).map((m) => m.id) }, env())).toMatch(/3/);
    expect(applyQuest(r, commander, { type: 'propose', team: members.slice(0, 3).map((m) => m.id) }, env())).toBeNull();
  });

  it('falls back to the table when the player count changed since the sizes were set', () => {
    const r = createQuestRoom('TEAM', 0);
    let n = 0;
    const env = (): Env => ({ now: 0, random: rng(4), id: () => `u-${++n}` });
    const members = Array.from({ length: 6 }, (_, i) => joinQuest(r, `P${i}`, env()) as Member);
    expect(applyQuest(r, members[0]!.id, { type: 'configure', settings: { teams: { players: 5, sizes: [3, 3, 3, 3, 3] } } }, env())).toBeNull();
    expect(applyQuest(r, members[0]!.id, { type: 'start' }, env())).toBeNull();
    expect(viewQuest(r, members[0]!.id).board?.teams).toEqual([2, 3, 4, 3, 4]);
  });
});

describe('quest seats and vote history', () => {
  it('moves a player several seats at once, shifting the others', () => {
    const r = createQuestRoom('SEAT', 0);
    let n = 0;
    const env = (): Env => ({ now: 0, random: rng(5), id: () => `s-${++n}` });
    const members = Array.from({ length: 6 }, (_, i) => joinQuest(r, `P${i}`, env()) as Member);
    const host = members[0]!.id;
    expect(applyQuest(r, host, { type: 'seat', player: members[1]!.id, by: 3 }, env())).toBeNull();
    expect(r.members.map((m) => m.name)).toEqual(['P0', 'P2', 'P3', 'P4', 'P1', 'P5']);
    expect(applyQuest(r, host, { type: 'seat', player: members[5]!.id, by: -10 }, env())).toBeNull();
    expect(r.members.map((m) => m.name)).toEqual(['P5', 'P0', 'P2', 'P3', 'P4', 'P1']);
    expect(applyQuest(r, members[2]!.id, { type: 'seat', player: host, by: 1 }, env())).not.toBeNull();
  });

  it('shows every team vote so far, with only the counts while votes are secret', () => {
    for (const secret of [false, true]) {
      const { r, members, env } = room(5, { rules: { anonymousVotes: secret } });
      for (const m of members) applyQuest(r, m.id, { type: 'seenRole' }, env());
      const state = questRoomState(r)!;
      const team = members.slice(0, quest.teamsFor(5, r.setup!.teams)[0]!).map((m) => m.id);
      applyQuest(r, state.commander, { type: 'propose', team }, env());
      members.forEach((m, i) => applyQuest(r, m.id, { type: 'vote', approve: i < 2 }, env()));
      const history = viewQuest(r, members[0]!.id).board!.history;
      expect(history).toHaveLength(1);
      expect(history[0]).toMatchObject({ chapter: 1, approved: false, yes: 2, no: 3 });
      expect(history[0]!.votes).toEqual(secret ? null : members.map((m, i) => ({ name: m.name, approve: i < 2 })));
    }
  });
});

describe('quest host controls', () => {
  it('pauses the whole game, timer or not, until the host resumes', () => {
    const { r, members, env, advance } = room(5, { discussionSeconds: 60 });
    const host = r.hostId!;
    for (const m of members) applyQuest(r, m.id, { type: 'seenRole' }, env());
    const commander = questRoomState(r)!.commander;
    const team = members.slice(0, quest.teamsFor(5, r.setup!.teams)[0]!).map((m) => m.id);
    expect(applyQuest(r, host, { type: 'admin', action: { kind: 'pause' } }, env())).toBeNull();
    expect(viewQuest(r, members[1]!.id).paused).toBe(true);
    expect(r.deadline).toBeNull();
    expect(applyQuest(r, commander, { type: 'propose', team }, env())).toMatch(/paused/);
    advance(120_000);
    tickQuest(r, env());
    expect(questRoomState(r)!.phase).toBe('propose');
    expect(applyQuest(r, host, { type: 'admin', action: { kind: 'resume' } }, env())).toBeNull();
    expect(viewQuest(r, members[1]!.id).paused).toBe(false);
    expect(r.deadline).toBe(env().now + 60_000);
    expect(applyQuest(r, commander, { type: 'propose', team }, env())).toBeNull();
  });

  it("removes anyone mid-game for good: their phone can't come back without a rejoin code, and they count as approving", () => {
    const { r, members, env } = room(5);
    const host = r.hostId!;
    for (const m of members) applyQuest(r, m.id, { type: 'seenRole' }, env());
    const gone = members.find((m) => m.id !== host)!;
    const token = gone.token;
    expect(applyQuest(r, host, { type: 'admin', action: { kind: 'kick', player: gone.id } }, env())).toBeNull();
    expect(gone.absent).toBe(true);
    expect(gone.token).not.toBe(token);
    // The host can't remove themselves this way.
    applyQuest(r, host, { type: 'admin', action: { kind: 'kick', player: host } }, env());
    expect(r.members.find((m) => m.id === host)!.absent).toBe(false);
    const commander = questRoomState(r)!.commander === gone.id ? null : questRoomState(r)!.commander;
    if (commander) {
      const team = members.slice(0, quest.teamsFor(5, r.setup!.teams)[0]!).map((m) => m.id);
      applyQuest(r, commander, { type: 'propose', team }, env());
      for (const m of members) if (m.id !== gone.id) applyQuest(r, m.id, { type: 'vote', approve: false }, env());
      expect(questRoomState(r)!.votes.at(-1)!.votes[gone.id]).toBe(true);
    }
  });
});

describe('quest games across a table change', () => {
  it('saves the team sizes with every dealt game', () => {
    const setup = quest.dealQuest(Array.from({ length: 11 }, (_, i) => ({ id: `p${i}`, name: `P${i}` })), {}, rng(9));
    expect(setup.teams).toEqual({ players: 11, sizes: [4, 4, 5, 5, 6] });
  });

  it('replays a game dealt before sizes were saved with the table of its time, and keeps it playable', () => {
    const setup = quest.dealQuest(Array.from({ length: 11 }, (_, i) => ({ id: `p${i}`, name: `P${i}` })), {}, rng(10), undefined, 0);
    delete setup.teams; // as saved before December 2026
    expect(quest.setupTeams(setup)).toEqual([3, 4, 4, 5, 5]);
    const ids = setup.players.map((p) => p.id);
    const steps: quest.QuestStep[] = [
      { kind: 'propose', team: ids.slice(0, 3) },
      { kind: 'vote', votes: Object.fromEntries(ids.map((id) => [id, true])) },
      { kind: 'chapter', plays: Object.fromEntries(ids.slice(0, 3).map((id) => [id, 'success' as const])) },
    ];
    const replay = quest.replayQuest(setup, steps);
    expect(replay.invalidFrom).toBeNull();
    expect(replay.states.at(-1)!.results).toHaveLength(1);
    // Round 2 still wants 4, as it did then.
    expect(quest.questStepProblem(setup, replay.states.at(-1)!, { kind: 'propose', team: ids.slice(0, 4) })).toBeNull();
  });
});

describe('quest pause, old rooms', () => {
  it('treats a room paused before the pause flag existed as paused, and +30 s while paused adds to the timer', () => {
    const { r, members, env } = room(5, { discussionSeconds: 60 });
    for (const m of members) applyQuest(r, m.id, { type: 'seenRole' }, env());
    const host = r.hostId!;
    applyQuest(r, host, { type: 'admin', action: { kind: 'pause' } }, env());
    delete r.paused; // as saved by the old code, which only kept the timer's remainder
    const commander = questRoomState(r)!.commander;
    const team = members.slice(0, 2).map((m) => m.id);
    expect(applyQuest(r, commander, { type: 'propose', team }, env())).toMatch(/paused/);
    const left = r.pausedRemaining!;
    applyQuest(r, host, { type: 'admin', action: { kind: 'extend' } }, env());
    expect(r.pausedRemaining).toBe(left + 30_000);
    applyQuest(r, host, { type: 'admin', action: { kind: 'resume' } }, env());
    expect(applyQuest(r, commander, { type: 'propose', team }, env())).toBeNull();
  });
});

describe('quest room timers', () => {
  it('gives the host back to the chosen host when their phone returns', () => {
    const { r, members, env, advance } = room(5);
    const host = r.hostId!;
    setQuestConnected(r, host, false, env().now);
    advance(60_000);
    tickQuest(r, env());
    expect(r.hostId).toBe(members[1]!.id);
    setQuestConnected(r, host, true, env().now);
    expect(r.hostId).toBe(host);
  });

  it('finds a new host when the host leaves while everyone else is briefly disconnected', () => {
    const { r, members, env } = room(5);
    const host = r.hostId!;
    for (const m of members) if (m.id !== host) setQuestConnected(r, m.id, false, 0);
    applyQuest(r, host, { type: 'leave' }, env());
    expect(r.hostId).toBeNull();
    const back = members.find((m) => m.id !== host)!;
    setQuestConnected(r, back.id, true, 1000);
    expect(r.hostId).toBe(back.id);

    // Or, if someone was already connected when the host went missing, the next tick hands it over.
    r.hostId = null;
    tickQuest(r, env());
    expect(r.hostId).toBe(back.id);
  });

  it('does not keep an overdue host-handover alarm when everyone has left', () => {
    const { r, members, env, advance } = room(5);
    for (const m of members) setQuestConnected(r, m.id, false, 0);
    advance(10 * 60_000);
    tickQuest(r, env());
    // Nobody can take over, so there is nothing to wake up for; an overdue alarm here used to fire in a loop.
    const due = questNextAlarm(r);
    expect(due === null || due > 10 * 60_000).toBe(true);

    const host = r.hostId;
    setQuestConnected(r, members[3]!.id, true, 10 * 60_000);
    tickQuest(r, env());
    expect(r.hostId).not.toBe(host);
    expect(r.hostId).toBe(members[3]!.id);
  });
});

describe('switching games in one room', () => {
  const { roomWithPeople } = mafia;
  const people = (n: number) => {
    const r = mafia.createRoom('SWAP', 0);
    const env = (): Env => ({ now: 0, random: () => 0.5, id: () => `p${Math.random()}` });
    const members = Array.from({ length: n }, (_, i) => mafia.join(r, `P${i}`, env()) as Member);
    return { r, members };
  };

  it('keeps everyone, their tokens, the host and rejoin codes, both ways', () => {
    const { r, members } = people(7);
    r.hostId = members[2]!.id;
    r.rejoinCodes = { ABCDE: members[4]!.id };
    const q = quest.questRoomWithPeople(r, 'avalon') as QuestRoom;
    expect(q.kind).toBe('quest');
    expect(q.settings.skin).toBe('avalon');
    expect(q.phase).toBe('lobby');
    expect(q.members.map((m) => [m.id, m.token])).toEqual(members.map((m) => [m.id, m.token]));
    expect(q.hostId).toBe(members[2]!.id);
    expect(q.rejoinCodes).toEqual({ ABCDE: members[4]!.id });

    const back = roomWithPeople(q);
    expect('kind' in back).toBe(false);
    expect(back.members.map((m) => m.id)).toEqual(members.map((m) => m.id));
    expect(back.hostId).toBe(members[2]!.id);
    // A Mafia lobby suggests roles for whoever is there, like it does when people join.
    expect(Object.values(back.settings.counts).reduce((a, b) => a + (b ?? 0), 0)).toBe(7);
  });

  it('leaves absent players behind and hands the host on if they were one of them', () => {
    const { r, members } = people(6);
    members[0]!.absent = true;
    members[0]!.connected = false;
    r.hostId = members[0]!.id;
    const q = quest.questRoomWithPeople(r) as QuestRoom;
    expect(q.members).toHaveLength(5);
    expect(q.hostId).toBe(members[1]!.id);
  });

  it('refuses to move more players into Polashi/Avalon than it supports', () => {
    const { r } = people(16);
    expect(quest.questRoomWithPeople(r)).toMatch(/at most 15 players/);
  });
});
