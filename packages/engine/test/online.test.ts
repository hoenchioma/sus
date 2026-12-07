import { describe, expect, it } from 'vitest';
import {
  apply,
  bannedList,
  BANNED_MESSAGE,
  createRoom,
  gameState,
  isBanned,
  join,
  mafiaOffline,
  nextAlarm,
  setConnected,
  tick,
  viewFor,
  HOST_GRACE_MS,
  DUSK_MS,
  type Command,
  type Env,
  type Member,
  type Room,
  type RoleId,
} from '../src';

let ids = 0;
const env = (now = 0, random = () => 0.42): Env => ({ now, random, id: () => `id${++ids}` });

function lobby(names: string[]) {
  const room = createRoom('ABCD', 0);
  const members = names.map((n) => join(room, n, env()) as Member);
  return { room, members };
}

/** Starts a game and then overwrites the dealt roles so tests are deterministic. */
function started(roles: Record<string, RoleId>, settings: Partial<Room['settings']> = {}) {
  const { room, members } = lobby(Object.keys(roles));
  const counts: Partial<Record<RoleId, number>> = {};
  for (const r of Object.values(roles)) counts[r] = (counts[r] ?? 0) + 1;
  const host = members[0]!.id;
  expect(apply(room, host, { type: 'configure', settings: { ...settings, counts } }, env())).toBeNull();
  expect(apply(room, host, { type: 'start' }, env())).toBeNull();
  for (const m of members) room.setup!.roles[m.id] = roles[m.name]!;
  const id = (name: string) => members.find((m) => m.name === name)!.id;
  const run = (name: string, cmd: Command, now = 0) => apply(room, id(name), cmd, env(now));
  for (const m of members) run(m.name, { type: 'seenRole' });
  return { room, members, id, run };
}

const roles = {
  ali: 'mafia',
  bo: 'godfather',
  cy: 'doctor',
  di: 'detective',
  ed: 'villager',
  fa: 'villager',
  gu: 'villager',
} as const;

/** Everyone taps I'm ready, and night falls: the "close your eyes" ends and the first role is called. */
function nightFalls(room: Room, run: (n: string, c: Command, now?: number) => string | null, now = 0) {
  for (const m of room.members) run(m.name, { type: 'ready' }, now);
  expect(room.night?.stage).toBe('dusk');
  tick(room, env(now + DUSK_MS));
}

function answerAll(room: Room, run: (n: string, c: Command) => string | null, choose: (name: string, card: number) => string | null) {
  for (const m of room.members) {
    const cards = room.night?.cards[m.id] ?? [];
    cards.forEach((_, i) => run(m.name, { type: 'pick', card: i, target: choose(m.name, i) }));
  }
}

describe('online room: quick tap night', () => {
  it('gives every living player exactly two picks with identical shapes', () => {
    const { room } = started(roles);
    expect(room.phase).toBe('night');
    for (const m of room.members) expect(room.night!.cards[m.id]).toHaveLength(2);
    const kinds = room.members.map((m) => room.night!.cards[m.id]!.map((c) => c.kind));
    expect(kinds.every((k) => k[1] === 'predictRole')).toBe(true);
  });

  it("uses the Godfather's pick, resolves the night and moves to the day", () => {
    const { room, id, run } = started(roles);
    answerAll(room, run, (name, card) => {
      if (card === 1) return id('ed');
      if (name === 'ali') return id('fa');
      if (name === 'bo') return id('gu');
      if (name === 'cy') return id('cy');
      return id('ali');
    });
    expect(room.night!.stage).toBe('pause');
    tick(room, env(10_000));
    expect(room.phase).toBe('day');
    const state = gameState(room)!;
    expect(state.alive[id('gu')]).toBe(false);
    expect(state.alive[id('fa')]).toBe(true);
    expect(room.announcement?.entries[0]).toMatchObject({ name: 'gu', role: 'villager' });
  });

  it('falls back to a Mafia majority, with ties broken at random, when there is no Godfather', () => {
    const { room, id, run } = started({ ...roles, bo: 'mafia' }, { counts: {} });
    answerAll(room, run, (name, card) => {
      if (card === 1) return null;
      if (name === 'ali') return id('fa');
      if (name === 'bo') return id('gu');
      return null;
    });
    tick(room, env(10_000));
    const dead = room.members.filter((m) => !gameState(room)!.alive[m.id]).map((m) => m.name);
    expect(dead).toHaveLength(1);
    expect(['fa', 'gu']).toContain(dead[0]);
  });

  it('never leaks other roles in a villager or TV view, and shows Mafia their team', () => {
    const { room, id } = started(roles);
    const villager = viewFor(room, id('ed'));
    expect(villager.you?.role).toBe('villager');
    expect(villager.you?.teammates).toEqual([]);
    expect(villager.players.every((p) => p.shownRole === undefined)).toBe(true);
    expect(villager.night?.mafiaVotes).toEqual([]);

    const tv = viewFor(room, 'tv');
    expect(tv.you).toBeNull();
    expect(tv.night?.cards).toEqual([]);
    expect(tv.players.every((p) => p.shownRole === undefined)).toBe(true);

    const mafia = viewFor(room, id('ali'));
    expect(mafia.you?.teammates.map((t) => t.name)).toEqual(['bo']);
  });
});

describe('online room: day vote', () => {
  function toDay() {
    const s = started(roles, { discussionSeconds: 30 });
    answerAll(s.room, s.run, () => null);
    tick(s.room, env(10_000));
    tick(s.room, env(60_000));
    expect(s.room.day?.stage).toBe('vote');
    return s;
  }

  it('eliminates a player with a strict majority', () => {
    const { room, id, run } = toDay();
    for (const n of ['ali', 'bo', 'cy', 'di']) run(n, { type: 'vote', target: id('ed') });
    for (const n of ['ed', 'fa', 'gu']) run(n, { type: 'vote', target: 'skip' });
    expect(room.day?.stage).toBe('result');
    expect(gameState(room)!.alive[id('ed')]).toBe(false);
  });

  it('runs a runoff without a majority and kills both on a second tie', () => {
    const { room, id, run } = toDay();
    run('ali', { type: 'vote', target: id('cy') });
    run('bo', { type: 'vote', target: id('cy') });
    run('cy', { type: 'vote', target: id('di') });
    run('di', { type: 'vote', target: id('di') });
    for (const n of ['ed', 'fa', 'gu']) run(n, { type: 'vote', target: 'skip' });
    expect(room.day?.stage).toBe('runoff');
    expect(room.day?.candidates.sort()).toEqual([id('cy'), id('di')].sort());

    run('ali', { type: 'vote', target: id('cy') });
    run('bo', { type: 'vote', target: id('cy') });
    run('cy', { type: 'vote', target: id('di') });
    run('di', { type: 'vote', target: id('di') });
    for (const n of ['ed', 'fa', 'gu']) run(n, { type: 'vote', target: 'skip' });
    const state = gameState(room)!;
    expect(state.alive[id('cy')]).toBe(false);
    expect(state.alive[id('di')]).toBe(false);
  });
});

describe('online room: narrated night', () => {
  it('calls roles in order and waits for the sleep timer between them', () => {
    const { room, id, run } = started(roles, { nightStyle: 'narrated', sleepSeconds: 3 });
    expect(room.night?.stage).toBe('ready');
    nightFalls(room, run);
    expect(room.night?.stage).toBe('awake');
    expect(room.night?.queue.map((q) => q.key)).toEqual(['mafia', 'doctor', 'detective']);

    expect(viewFor(room, id('ed')).night?.awake).toBe(false);
    expect(viewFor(room, id('ali')).night?.awake).toBe(true);
    run('bo', { type: 'pick', card: 0, target: id('gu') });
    run('ali', { type: 'pick', card: 0, target: id('gu') });
    expect(viewFor(room, id('ali')).night?.mafiaVotes).toHaveLength(2);
    run('ali', { type: 'done' });
    expect(room.night?.stage).toBe('awake');
    run('bo', { type: 'done' });
    expect(room.night?.stage).toBe('sleep');
    tick(room, env(3_000));
    expect(room.night?.queue[room.night.current]?.key).toBe('doctor');
    run('cy', { type: 'pick', card: 0, target: id('gu') });
    run('cy', { type: 'done' });
    tick(room, env(6_000));
    run('di', { type: 'pick', card: 0, target: id('ali') });
    expect(viewFor(room, id('di')).night?.cards[0]?.result).toBe('mafia');
    run('di', { type: 'done' });
    tick(room, env(9_000));
    expect(room.phase).toBe('day');
    expect(gameState(room)!.alive[id('gu')]).toBe(true);
  });

  it('asks everyone to get ready, then lets night fall before anyone is called', () => {
    const { room, id, run } = started(roles, { nightStyle: 'narrated', sleepSeconds: 3 });
    // The ready stage has its own cue: the night sound and "close your eyes" wait until everyone is ready.
    expect(room.night?.stage).toBe('ready');
    expect(room.cue?.id).toBe('nightReady');
    expect(viewFor(room, id('ed')).night).toMatchObject({ needReady: true, calling: null, duskEnds: null });
    for (const m of room.members.slice(0, -1)) run(m.name, { type: 'ready' }, 1_000);
    expect(room.night?.stage).toBe('ready');
    expect(room.cue?.id).toBe('nightReady');

    run('gu', { type: 'ready' }, 2_000);
    expect(room.night?.stage).toBe('dusk');
    expect(room.cue?.id).toBe('night');
    expect(room.deadline).toBe(2_000 + DUSK_MS);
    expect(nextAlarm(room)).toBe(2_000 + DUSK_MS);
    for (const m of [...room.members.map((m) => m.id), 'tv' as const]) {
      const night = viewFor(room, m).night!;
      expect(night).toMatchObject({ stage: 'dusk', awake: false, calling: null, cards: [], needReady: false, duskEnds: 2_000 + DUSK_MS });
      // The usual night rule holds: no deadline goes out at night.
      expect(viewFor(room, m).deadline).toBeNull();
    }
    // Nobody is woken early: not by a pick, not by the host's skip, not by a tick before the time is up.
    expect(run('ali', { type: 'pick', card: 0, target: id('gu') }, 3_000)).toBe('Not now');
    expect(run('ali', { type: 'chat', text: 'hi' }, 3_000)).toBe('Not now');
    run('ali', { type: 'admin', action: { kind: 'skip' } }, 3_000);
    tick(room, env(2_000 + DUSK_MS - 1));
    expect(room.night?.stage).toBe('dusk');
    expect(viewFor(room, id('ali')).night?.awake).toBe(false);

    tick(room, env(2_000 + DUSK_MS));
    expect(room.night?.stage).toBe('awake');
    expect(room.cue?.id).toBe('wake:mafia');
    expect(viewFor(room, id('ali')).night).toMatchObject({ awake: true, calling: 'mafia', duskEnds: null });
    expect(viewFor(room, id('ed')).night?.awake).toBe(false);
  });

  it("lets night fall when the host stops waiting for someone who isn't ready", () => {
    const { room, id, run } = started(roles, { nightStyle: 'narrated' });
    run('ali', { type: 'ready' });
    run('ali', { type: 'admin', action: { kind: 'skip' } }, 500);
    expect(room.night?.stage).toBe('dusk');
    expect(room.cue?.id).toBe('night');
    expect(room.deadline).toBe(500 + DUSK_MS);
    tick(room, env(500 + DUSK_MS));
    expect(viewFor(room, id('ali')).night?.awake).toBe(true);
  });

  it('lets night fall when the last player not ready leaves', () => {
    const { room, run } = started(roles, { nightStyle: 'narrated' });
    for (const m of room.members.filter((m) => m.name !== 'gu')) run(m.name, { type: 'ready' });
    run('gu', { type: 'leave' }, 700);
    expect(room.night?.stage).toBe('dusk');
    expect(room.deadline).toBe(700 + DUSK_MS);
  });

  it('keeps going when a player is kicked while night falls', () => {
    const { room, id, run } = started(roles, { nightStyle: 'narrated', rules: { deathReveal: 'none' } });
    for (const m of room.members) run(m.name, { type: 'ready' });
    run('ali', { type: 'admin', action: { kind: 'kick', player: id('cy') } }, 1_000);
    expect(room.night?.stage).toBe('dusk');
    tick(room, env(DUSK_MS));
    expect(room.night?.stage).toBe('awake');
    expect(room.cue?.id).toBe('wake:mafia');
  });

  it('plays the night sound as soon as a quick night starts', () => {
    const { room } = started(roles);
    expect(room.night?.stage).toBe('awake');
    expect(room.cue?.id).toBe('night');
  });
});

describe('online room: hosts and absent players', () => {
  it('hands host powers to the next connected player after the grace period', () => {
    const { room, members } = lobby(['ali', 'bo', 'cy', 'di', 'ed']);
    setConnected(room, members[0]!.id, false, 0);
    tick(room, env(HOST_GRACE_MS - 1));
    expect(room.hostId).toBe(members[0]!.id);
    tick(room, env(HOST_GRACE_MS));
    expect(room.hostId).toBe(members[1]!.id);
  });

  it('does not keep an overdue host-handover alarm when everyone has left', () => {
    const { room, members } = lobby(['ali', 'bo', 'cy']);
    for (const m of members) setConnected(room, m.id, false, 0);
    // Nobody can take over, so there is nothing to wake up for; an overdue alarm here used to fire in a loop.
    tick(room, env(HOST_GRACE_MS * 10));
    expect(nextAlarm(room)).toBeNull();

    setConnected(room, members[2]!.id, true, HOST_GRACE_MS * 10);
    expect(nextAlarm(room)).toBe(HOST_GRACE_MS);
    tick(room, env(HOST_GRACE_MS * 10));
    expect(room.hostId).toBe(members[2]!.id);
    expect(nextAlarm(room)).toBeNull();
  });

  it('finds a new host when the host leaves while everyone else is briefly disconnected', () => {
    const { room, members } = started({ ali: 'mafia', bo: 'villager', cy: 'villager', di: 'villager', ed: 'villager' });
    for (const m of members.slice(1)) setConnected(room, m.id, false, 0);
    apply(room, members[0]!.id, { type: 'leave' }, env());
    expect(room.hostId).toBeNull();
    // The next phone to come back takes over.
    setConnected(room, members[2]!.id, true, 1000);
    expect(room.hostId).toBe(members[2]!.id);

    // Or, if someone was already connected when the host went missing, the next tick hands it over.
    room.hostId = null;
    tick(room, env(2000));
    expect(room.hostId).toBe(members[2]!.id);
  });

  it('gives the host back to the chosen host when their phone returns', () => {
    const { room, members } = lobby(['ali', 'bo', 'cy', 'di', 'ed']);
    const [ali, bo, cy] = members as [Member, Member, Member];
    // bo's phone drops too, without telling anyone: only phones still here can stand in.
    setConnected(room, bo.id, false, 0);
    setConnected(room, ali.id, false, 0);
    tick(room, env(HOST_GRACE_MS));
    expect(room.hostId).toBe(cy.id);
    // ali is back: the room is theirs again, with no grace period to wait out.
    setConnected(room, ali.id, true, HOST_GRACE_MS + 5_000);
    expect(room.hostId).toBe(ali.id);
    expect(room.hostLostAt).toBeNull();
    // bo coming back changes nothing.
    setConnected(room, bo.id, true, HOST_GRACE_MS + 6_000);
    expect(room.hostId).toBe(ali.id);
  });

  it("keeps the chosen host's claim through a stand-in handing over, but not after they hand over themselves", () => {
    const { room, members } = lobby(['ali', 'bo', 'cy', 'di', 'ed']);
    const [ali, bo, cy, di] = members as [Member, Member, Member, Member];
    setConnected(room, ali.id, false, 0);
    tick(room, env(HOST_GRACE_MS));
    expect(room.hostId).toBe(bo.id);
    // bo, standing in, hands over to cy: ali still gets it back.
    apply(room, bo.id, { type: 'admin', action: { kind: 'transferHost', player: cy.id } }, env(HOST_GRACE_MS + 1));
    expect(room.hostId).toBe(cy.id);
    setConnected(room, ali.id, true, HOST_GRACE_MS + 2);
    expect(room.hostId).toBe(ali.id);
    // ali hands over to di on purpose: di keeps it through ali's comings and goings.
    apply(room, ali.id, { type: 'admin', action: { kind: 'transferHost', player: di.id } }, env(HOST_GRACE_MS + 3));
    setConnected(room, ali.id, false, HOST_GRACE_MS + 4);
    setConnected(room, ali.id, true, HOST_GRACE_MS + 5);
    expect(room.hostId).toBe(di.id);
  });

  it("doesn't give the host back to a chosen host who left or was removed", () => {
    const { room, id, run } = started({ ali: 'mafia', bo: 'villager', cy: 'villager', di: 'villager', ed: 'mafia' });
    setConnected(room, id('ali'), false, 0);
    tick(room, env(HOST_GRACE_MS));
    expect(room.hostId).toBe(id('bo'));
    run('bo', { type: 'admin', action: { kind: 'remove', player: id('ali'), confirm: true } });
    setConnected(room, id('ali'), true, HOST_GRACE_MS + 10);
    expect(room.hostId).toBe(id('bo'));
  });

  it('lets a leaving host pick a successor', () => {
    const { room, members } = lobby(['ali', 'bo', 'cy', 'di', 'ed']);
    apply(room, members[0]!.id, { type: 'leave', successor: members[3]!.id }, env());
    expect(room.hostId).toBe(members[3]!.id);
  });

  it('asks the host to confirm a removal that would end the game', () => {
    const { room, id, run } = started({ ali: 'villager', bo: 'villager', cy: 'villager', di: 'villager', ed: 'mafia' });
    run('ali', { type: 'admin', action: { kind: 'remove', player: id('ed') } });
    expect(room.confirmRemove).toMatchObject({ player: id('ed'), winner: 'village' });
    expect(room.phase).toBe('night');
    run('ali', { type: 'admin', action: { kind: 'remove', player: id('ed'), confirm: true } });
    expect(room.phase).toBe('over');
    expect(room.winner).toBe('village');
  });

  it("doesn't wait for a player who left", () => {
    const { room, id, run } = started(roles);
    run('gu', { type: 'leave' });
    answerAll(room, run, () => null);
    expect(room.night?.stage).toBe('pause');
    expect(room.night?.cards[id('gu')]).toBeUndefined();
  });
});

describe('online room: playtest regressions', () => {
  it('locks the Detective after one check but lets the Mafia change their vote', () => {
    const { room, id, run } = started(roles);
    const detCard = room.night!.cards[id('di')]!.findIndex((c) => c.key === 'detective');
    expect(run('di', { type: 'pick', card: detCard, target: id('ali') })).toBeNull();
    expect(run('di', { type: 'pick', card: detCard, target: id('bo') })).toBe('Already chosen');
    expect(run('ali', { type: 'pick', card: 0, target: id('ed') })).toBeNull();
    expect(run('ali', { type: 'pick', card: 0, target: id('fa') })).toBeNull();
  });

  it('gives a lone Roleblocker the kill in a quick night', () => {
    const { room, id } = started({ rb: 'roleblocker', cy: 'doctor', di: 'detective', ed: 'villager', fa: 'villager', gu: 'villager' }, { rules: {} });
    expect(room.night!.cards[id('rb')]!.map((c) => c.key)).toEqual(['roleblocker', 'mafia']);
  });

  it("doesn't eliminate anyone when only one player gets votes without a majority", () => {
    const s = started(roles, { discussionSeconds: 30 });
    answerAll(s.room, s.run, () => null);
    tick(s.room, env(10_000));
    tick(s.room, env(60_000));
    s.run('ali', { type: 'vote', target: s.id('gu') });
    for (const n of ['bo', 'cy', 'di', 'ed', 'fa', 'gu']) s.run(n, { type: 'vote', target: 'skip' });
    expect(s.room.day?.eliminated).toEqual([]);
    expect(s.room.day?.stage).toBe('result');
  });

  it('never sends night timers to phones (they would reveal fake calls for dead roles)', () => {
    const { room, id, run } = started(roles, { nightStyle: 'narrated', rules: { deathReveal: 'none' } });
    nightFalls(room, run);
    expect(viewFor(room, id('ed')).deadline).toBeNull();
    expect(viewFor(room, 'tv').deadline).toBeNull();
    expect(viewFor(room, 'tv').night?.duskEnds).toBeNull();
  });

  it('only lets the Mayor reveal while the day is still deciding', () => {
    const s = started({ ...roles, gu: 'mayor' }, { discussionSeconds: 30 });
    answerAll(s.room, s.run, () => null);
    tick(s.room, env(10_000));
    tick(s.room, env(60_000));
    for (const m of s.room.members) s.run(m.name, { type: 'vote', target: 'skip' });
    expect(s.room.day?.stage).toBe('result');
    expect(s.run('gu', { type: 'revealMayor' })).toBe('Not now');
  });

  it('reveals who voted for whom once the round closes', () => {
    const s = started(roles, { discussionSeconds: 30 });
    answerAll(s.room, s.run, () => null);
    tick(s.room, env(10_000));
    tick(s.room, env(60_000));
    for (const n of ['ali', 'bo', 'cy', 'di']) s.run(n, { type: 'vote', target: s.id('ed') });
    for (const n of ['ed', 'fa', 'gu']) s.run(n, { type: 'vote', target: 'skip' });
    const ballots = viewFor(s.room, s.id('fa')).day!.ballots;
    expect(ballots).toContainEqual({ voter: 'ali', target: 'ed' });
    expect(ballots).toContainEqual({ voter: 'gu', target: null });
  });

  it('uses up a ghost vote even when the day goes to a runoff', () => {
    const s = started(roles, { discussionSeconds: 30, rules: { deathReveal: 'none', deadCanTalk: true, ghostVote: true } });
    answerAll(s.room, s.run, (name, card) => (card === 0 && (name === 'ali' || name === 'bo') ? s.id('gu') : null));
    tick(s.room, env(10_000));
    tick(s.room, env(60_000));
    expect(gameState(s.room)!.alive[s.id('gu')]).toBe(false);
    expect(s.run('gu', { type: 'vote', target: s.id('cy') })).toBeNull();
    s.run('ali', { type: 'vote', target: s.id('cy') });
    s.run('bo', { type: 'vote', target: s.id('di') });
    s.run('cy', { type: 'vote', target: s.id('di') });
    for (const n of ['di', 'ed', 'fa']) s.run(n, { type: 'vote', target: 'skip' });
    expect(s.room.day?.stage).toBe('runoff');
    expect(s.run('gu', { type: 'vote', target: s.id('cy') })).toBe('No vote left');
    expect(viewFor(s.room, s.id('gu')).you?.ghostVote).toBe(false);
  });
});

describe('online room: the Roleblocker stops the Detective', () => {
  const withBlocker = { ali: 'mafia', bo: 'roleblocker', cy: 'doctor', di: 'detective', ed: 'villager', fa: 'villager', gu: 'villager' } as const;

  it('holds a quick night answer until morning, and shows nothing when blocked', () => {
    for (const blocked of [true, false]) {
      const { room, id, run } = started(withBlocker);
      answerAll(room, run, (name, card) => {
        if (card === 1) return null;
        if (name === 'bo') return blocked ? id('di') : id('ed');
        if (name === 'di') return id('ali');
        return null;
      });
      // Everyone picks at once, so the answer can't show on the card.
      expect(viewFor(room, id('di')).night!.cards.every((c) => c.result === undefined)).toBe(true);
      tick(room, env(10_000));
      expect(room.phase).toBe('day');
      expect(viewFor(room, id('di')).you!.checks).toEqual([{ night: 1, name: 'ali', result: blocked ? 'blocked' : 'mafia' }]);
      // Nobody else sees the Detective's checks.
      expect(viewFor(room, id('ed')).you!.checks).toEqual([]);
    }
  });

  it("refuses a pick the phone would grey out, like the Detective checking themselves", () => {
    const { room, id, run } = started(withBlocker);
    const card = room.night!.cards[id('di')]!.findIndex((c) => c.key === 'detective');
    expect(run('di', { type: 'pick', card, target: id('di') })).not.toBeNull();
    expect(run('di', { type: 'pick', card, target: id('ali') })).toBeNull();
  });

  it('shows "blocked" on the card in a narrated night, where the Roleblocker acts first', () => {
    const { room, id, run } = started(withBlocker, { nightStyle: 'narrated', sleepSeconds: 3 });
    nightFalls(room, run);
    let now = 0;
    let shown: string | undefined;
    for (let i = 0; i < 40 && room.phase === 'night'; i++) {
      for (const m of room.members) {
        const view = viewFor(room, m.id);
        if (!view.night?.awake) continue;
        for (const card of view.night.cards) {
          if (card.target !== undefined) continue;
          const target = m.name === 'bo' ? id('di') : m.name === 'di' ? id('ali') : m.name === 'ali' ? id('ed') : null;
          run(m.name, { type: 'pick', card: card.index, target }, now);
          if (m.name === 'di') shown = viewFor(room, m.id).night!.cards[0]!.blocked ? 'blocked' : viewFor(room, m.id).night!.cards[0]!.result;
        }
        run(m.name, { type: 'done' }, now);
      }
      now += 6_000;
      tick(room, env(now));
    }
    expect(shown).toBe('blocked');
    expect(room.checks).toEqual([{ night: 1, target: id('ali'), result: 'blocked' }]);
  });
});

describe('online room: offline, kick, leave, ban and newcomers', () => {
  /** The game on to the first day's vote, with nobody dead. */
  function toVote() {
    const s = started(roles, { discussionSeconds: 30 });
    answerAll(s.room, s.run, () => null);
    tick(s.room, env(10_000));
    expect(s.room.phase).toBe('day');
    s.run('ali', { type: 'admin', action: { kind: 'continue' } });
    expect(s.room.day?.stage).toBe('vote');
    return s;
  }

  it('waits for an offline player, with no timer taking them out, until the host skips; back, they carry on', () => {
    const { room, id, run } = started(roles);
    setConnected(room, id('gu'), false, 0);
    expect(mafiaOffline(room).map((p) => p.name)).toEqual(['gu']);
    for (const m of room.members) if (m.name !== 'gu') room.night!.cards[m.id]!.forEach((_, i) => run(m.name, { type: 'pick', card: i, target: null }));
    tick(room, env(30 * 60_000));
    expect(nextAlarm(room)).toBeNull();
    expect(room.members.find((m) => m.name === 'gu')!.absent).toBe(false);
    expect(room.night?.stage).toBe('awake');
    // Back: they answer, and the night moves on.
    setConnected(room, id('gu'), true, 30 * 60_000);
    expect(mafiaOffline(room)).toEqual([]);
    room.night!.cards[id('gu')]!.forEach((_, i) => run('gu', { type: 'pick', card: i, target: null }));
    expect(room.night?.stage).toBe('pause');

    // The host's skip moves on without someone who stays offline, with no action for them.
    const t = toVote();
    setConnected(t.room, t.id('gu'), false, 0);
    for (const n of ['ali', 'bo', 'cy', 'di', 'ed', 'fa']) t.run(n, { type: 'vote', target: 'skip' });
    expect(t.room.day?.stage).toBe('vote');
    t.run('ali', { type: 'admin', action: { kind: 'skip' } });
    expect(t.room.day?.stage).toBe('result');
  });

  it("someone out of the game holds the host only while nobody in it is here, and hands it on when someone is", () => {
    const { room, id, run } = started(roles);
    expect(run('ali', { type: 'admin', action: { kind: 'kick', player: id('gu') } })).toBeNull();
    // Every phone in the game goes quiet, then the host leaves without naming anyone: nobody can take over.
    for (const n of ['bo', 'cy', 'di', 'ed', 'fa']) setConnected(room, id(n), false, 0);
    run('ali', { type: 'leave' });
    expect(room.hostId).toBeNull();
    // The kicked player's phone reloads: with nobody in the game here, the room is theirs for now.
    setConnected(room, id('gu'), false, 1000);
    setConnected(room, id('gu'), true, 1000);
    expect(room.hostId).toBe(id('gu'));
    // A player in the game is back: they take it at once, and the kicked phone doesn't take it back.
    setConnected(room, id('cy'), true, 2000);
    tick(room, env(2000));
    expect(room.hostId).toBe(id('cy'));
    setConnected(room, id('gu'), false, 3000);
    setConnected(room, id('gu'), true, 3000);
    tick(room, env(3000));
    expect(room.hostId).toBe(id('cy'));
    // While someone in the game is here, a reconnecting kicked phone never takes an empty host seat.
    room.hostId = null;
    setConnected(room, id('gu'), false, 4000);
    setConnected(room, id('gu'), true, 4000);
    expect(room.hostId).toBeNull();
    tick(room, env(4000));
    expect(room.hostId).toBe(id('cy'));
  });

  it('asks again for night picks aimed at a player taken out, even after everyone had answered', () => {
    const { room, id, run } = started(roles);
    for (const m of room.members) {
      room.night!.cards[m.id]!.forEach((card, i) => {
        const target = card.kind === 'action' && (card.key === 'mafia' || card.key === 'doctor') ? id('ed') : null;
        run(m.name, { type: 'pick', card: i, target });
      });
    }
    expect(room.night!.stage).toBe('pause');
    run('ali', { type: 'admin', action: { kind: 'kick', player: id('ed') } });
    // The Mafia's votes and the Doctor's save on ed are open again, and the night waits for them.
    expect(Object.values(room.night!.mafiaVotes)).not.toContain(id('ed'));
    expect(room.night!.cards[id('ali')]!.some((c) => c.key === 'mafia' && c.target === undefined)).toBe(true);
    expect(room.night!.cards[id('cy')]!.some((c) => c.key === 'doctor' && c.target === undefined)).toBe(true);
    expect(room.night!.stage).toBe('awake');
    expect(room.deadline).toBeNull();
  });

  it('keeps a narrated role awake for a random while when its only holder is taken out during its turn', () => {
    const { room, id, run } = started(roles, { nightStyle: 'narrated', sleepSeconds: 3, rules: { deathReveal: 'none' } });
    nightFalls(room, run);
    let now = DUSK_MS;
    for (let i = 0; i < 30; i++) {
      const night = room.night!;
      const entry = night.queue[night.current]!;
      if (night.stage === 'awake' && entry.key === 'doctor' && !entry.fake) break;
      for (const m of room.members) {
        const view = viewFor(room, m.id);
        if (!view.night?.awake) continue;
        for (const card of view.night.cards) if (card.target === undefined) run(m.name, { type: 'pick', card: card.index, target: null }, now);
        run(m.name, { type: 'done' }, now);
      }
      now += 6_000;
      tick(room, env(now));
    }
    expect(room.cue?.id).toBe('wake:doctor');
    run('ali', { type: 'admin', action: { kind: 'kick', player: id('cy') } }, now);
    // Not "Doctor, close your eyes" the moment cy goes: that would say cy was the Doctor.
    expect(room.cue?.id).toBe('wake:doctor');
    expect(room.deadline! - now).toBeGreaterThanOrEqual(5000);
    expect(room.deadline! - now).toBeLessThan(10_000);
  });

  it('lets a player marked away by the old absence timer back in when their phone reconnects', () => {
    const { room, id } = started(roles);
    const ed = room.members.find((m) => m.name === 'ed')!;
    ed.absent = true;
    delete ed.out;
    setConnected(room, id('ed'), true, 0);
    expect(ed.absent).toBe(false);
  });

  it("kick mid-game: dies with the usual reveal, can't act from any phone, watches, and is in the next lobby", () => {
    const { room, id, run } = toVote();
    const gu = room.members.find((m) => m.name === 'gu')!;
    const token = gu.token;
    run('ed', { type: 'vote', target: id('gu') });
    expect(run('ali', { type: 'admin', action: { kind: 'kick', player: id('gu') } })).toBeNull();
    expect(gu).toMatchObject({ absent: true, out: 'kicked', connected: true, token });
    // Dead straight away: nobody can vote for them, and a vote for them can be cast again.
    expect(room.day!.votes[id('ed')]).toBeUndefined();
    expect(run('ed', { type: 'vote', target: id('gu') })).toBe('Pick a living player');
    expect(run('gu', { type: 'vote', target: id('ed') })).toBe("You're not in this game");
    expect(run('gu', { type: 'revealMayor' })).toBe("You're not in this game");
    // Their phone: out, nothing private.
    const v = viewFor(room, id('gu'));
    expect(v.you).toMatchObject({ out: 'kicked', teammates: [], canVote: false, ghostVote: false });
    expect(v.you?.role).toBeUndefined();
    expect(v.players.find((p) => p.id === id('gu'))).toMatchObject({ alive: false, absent: true, out: 'kicked' });
    // Reconnecting changes nothing.
    setConnected(room, id('gu'), false, 0);
    setConnected(room, id('gu'), true, 0);
    expect(gu.absent).toBe(true);
    // The vote no longer waits for them, and the day's step records the death.
    for (const n of ['ali', 'bo', 'cy', 'di', 'ed', 'fa']) run(n, { type: 'vote', target: 'skip' });
    expect(room.day?.stage).toBe('result');
    expect(gameState(room)!.alive[id('gu')]).toBe(false);
    // Next game: they're in the lobby.
    run('ali', { type: 'admin', action: { kind: 'end' } });
    run('ali', { type: 'admin', action: { kind: 'rematch' } });
    expect(room.members.find((m) => m.id === id('gu'))).toMatchObject({ absent: false });
    expect(room.members).toHaveLength(7);
  });

  it("kick in the lobby: out of the lobby; they can join again; the host can't kick themselves", () => {
    const { room, members } = lobby(['ali', 'bo', 'cy', 'di', 'ed']);
    expect(apply(room, members[0]!.id, { type: 'admin', action: { kind: 'kick', player: members[1]!.id } }, env())).toBeNull();
    expect(room.members.map((m) => m.name)).toEqual(['ali', 'cy', 'di', 'ed']);
    expect(typeof join(room, 'bo', env())).toBe('object');
    expect(apply(room, members[0]!.id, { type: 'admin', action: { kind: 'kick', player: members[0]!.id } }, env())).toMatch(/yourself/);
  });

  it('leave mid-game: their character dies, every phone on the seat is closed, and they watch if they come back', () => {
    const { room, id, run } = toVote();
    const gu = room.members.find((m) => m.name === 'gu')!;
    const token = gu.token;
    expect(run('gu', { type: 'leave' })).toBeNull();
    expect(gu).toMatchObject({ absent: true, out: 'left', connected: false });
    expect(gu.token).not.toBe(token);
    expect(run('gu', { type: 'vote', target: id('ed') })).toBe("You're not in this game");
    expect(viewFor(room, id('gu')).players.find((p) => p.id === id('gu'))?.alive).toBe(false);
    // Back by name (the server puts them in their seat): watching.
    setConnected(room, id('gu'), true, 0);
    expect(viewFor(room, id('gu')).you?.out).toBe('left');
    run('ali', { type: 'admin', action: { kind: 'end' } });
    run('ali', { type: 'admin', action: { kind: 'rematch' } });
    expect(room.members.find((m) => m.id === id('gu'))?.absent).toBe(false);

    // Someone who leaves and doesn't come back isn't in the next lobby.
    const t = toVote();
    t.run('gu', { type: 'leave' });
    t.run('ali', { type: 'admin', action: { kind: 'end' } });
    t.run('ali', { type: 'admin', action: { kind: 'rematch' } });
    expect(t.room.members.map((m) => m.name)).not.toContain('gu');
  });

  it('a leave that ends the game ends it, without asking the host', () => {
    const { room, run } = started({ ali: 'villager', bo: 'villager', cy: 'villager', di: 'villager', ed: 'mafia' });
    run('ed', { type: 'leave' });
    expect(room.phase).toBe('over');
    expect(room.winner).toBe('village');
  });

  it('ban: asks first if it would end the game; then out, and token, phone, device and name are blocked until unbanned', () => {
    const { room, id, run } = started({ ali: 'villager', bo: 'villager', cy: 'villager', di: 'villager', ed: 'mafia', fa: 'mafia', gu: 'villager' });
    const ed = room.members.find((m) => m.name === 'ed')!;
    ed.phone = '00112233445566778899';
    ed.device = 'dev-ed';
    const token = ed.token;
    expect(run('ali', { type: 'admin', action: { kind: 'ban', player: id('ed') } })).toBeNull();
    expect(ed).toMatchObject({ absent: true, out: 'banned', connected: false });
    expect(ed.token).not.toBe(token);
    for (const who of [{ token }, { phone: ed.phone }, { device: 'dev-ed' }, { name: 'ED' }]) expect(isBanned(room, who)).toBe(true);
    expect(join(room, 'Ed', env())).toBe(BANNED_MESSAGE);
    expect(run('ed', { type: 'pick', card: 0, target: id('ali') })).toBe("You're not in this game");
    expect(bannedList(room)).toEqual([{ id: id('ed'), name: 'ed' }]);
    // Banning the last Mafia would end the game: the host confirms first, and the ban goes ahead.
    expect(run('ali', { type: 'admin', action: { kind: 'ban', player: id('fa') } })).toBeNull();
    expect(room.confirmRemove).toMatchObject({ player: id('fa'), winner: 'village', ban: true });
    expect(viewFor(room, id('ali')).host?.confirmRemove).toMatchObject({ name: 'fa', ban: true });
    run('ali', { type: 'admin', action: { kind: 'ban', player: id('fa'), confirm: true } });
    expect(room.phase).toBe('over');
    expect(bannedList(room).map((b) => b.name)).toEqual(['ed', 'fa']);
    // Banned players aren't carried into the next game; unbanned, they can join again.
    run('ali', { type: 'admin', action: { kind: 'rematch' } });
    expect(room.members.map((m) => m.name)).toEqual(['ali', 'bo', 'cy', 'di', 'gu']);
    run('ali', { type: 'admin', action: { kind: 'unban', player: id('ed') } });
    expect(isBanned(room, { token, phone: '00112233445566778899', device: 'dev-ed', name: 'ed' })).toBe(false);
    expect(typeof join(room, 'ed', env())).toBe('object');
    expect(isBanned(room, { name: 'fa' })).toBe(true);
  });

  it('newcomers mid-game watch it, with nothing private, and are in the next lobby', () => {
    const { room, run } = toVote();
    const late = join(room, 'Late', env()) as Member;
    expect(late).toMatchObject({ absent: true, out: 'watching' });
    expect(join(room, 'late', env())).toBe('That name is taken');
    expect(apply(room, late.id, { type: 'vote', target: 'skip' }, env())).toBe("You're not in this game");
    const v = viewFor(room, late.id);
    expect(v.you).toMatchObject({ out: 'watching', teammates: [], canVote: false });
    expect(v.you?.role).toBeUndefined();
    expect(v.players.some((p) => p.id === late.id)).toBe(false);
    expect(v.watchers).toEqual([{ id: late.id, name: 'Late', connected: true }]);
    // The vote doesn't wait for them.
    for (const n of Object.keys(roles)) run(n, { type: 'vote', target: 'skip' });
    expect(room.day?.stage).toBe('result');
    run('ali', { type: 'admin', action: { kind: 'end' } });
    run('ali', { type: 'admin', action: { kind: 'rematch' } });
    expect(room.members.find((m) => m.id === late.id)).toMatchObject({ absent: false });
    expect(Object.values(room.settings.counts).reduce((a, b) => a + (b ?? 0), 0)).toBe(8);
  });
});
