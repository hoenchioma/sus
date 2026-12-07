import { describe, expect, it } from 'vitest';
import { grid, type Env, type Member } from '../src';

const { applyGrid, createGridRoom, gridNextAlarm, joinGrid, setGridConnected, tickGrid, useGridRejoinCode, viewGrid, GRID_WORD_LISTS, otherTeam } = grid;
type GridRoom = grid.GridRoom;
type GridTeam = grid.GridTeam;

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A room with `players` phones. Player 0 hosts; players 1 and 2 lead teams a and b. In vote mode, the rest are dealt
 * out to the teams alternately (3 → a, 4 → b, …).
 */
function room(players: number, mode: grid.GridMode = 'host', seed = 1) {
  const random = rng(seed);
  let n = 0;
  let now = 0;
  const env = (): Env => ({ now, random, id: () => `id${seed}-${++n}` });
  const r = createGridRoom('GRID', 0);
  const members = Array.from({ length: players }, (_, i) => joinGrid(r, `P${i}`, env()) as Member);
  const host = members[0]!.id;
  const run = (id: string, cmd: grid.GridCommand) => applyGrid(r, id, cmd, env());
  const admin = (action: grid.GridAdmin) => run(host, { type: 'admin', action });
  expect(run(host, { type: 'configure', settings: { mode } })).toBeNull();
  expect(admin({ kind: 'leader', team: 'a', player: members[1]!.id })).toBeNull();
  expect(admin({ kind: 'leader', team: 'b', player: members[2]!.id })).toBeNull();
  if (mode === 'vote') members.slice(3).forEach((m, i) => run(m.id, { type: 'pickTeam', team: i % 2 ? 'b' : 'a' }));
  return { r, members, host, run, admin, env, advance: (ms: number) => (now += ms) };
}

const cardsOf = (r: GridRoom, kind: grid.CardKind) => r.board!.cards.flatMap((c, i) => (c.kind === kind && !c.revealed ? [i] : []));
const leaderOf = (r: GridRoom, team: GridTeam) => r.leaders[team]!;

describe('grid game deal', () => {
  it('deals 25 different words: 9 for the starting team, 8 for the other, 7 bystanders and 1 assassin', () => {
    const starters = new Set<GridTeam>();
    for (let seed = 1; seed <= 12; seed++) {
      const { r, run, host } = room(3, 'host', seed);
      expect(run(host, { type: 'start' })).toBeNull();
      const b = r.board!;
      expect(b.cards).toHaveLength(25);
      expect(new Set(b.cards.map((c) => c.word)).size).toBe(25);
      expect(b.cards.every((c) => GRID_WORD_LISTS.en.includes(c.word) && !c.revealed)).toBe(true);
      const count = (kind: grid.CardKind) => b.cards.filter((c) => c.kind === kind).length;
      expect(count(b.starter)).toBe(9);
      expect(count(otherTeam(b.starter))).toBe(8);
      expect(count('neutral')).toBe(7);
      expect(count('assassin')).toBe(1);
      expect(b.turn).toBe(b.starter);
      starters.add(b.starter);
    }
    // Either team can start.
    expect(starters.size).toBe(2);
  });

  it('deals in Bangla when asked, and keeps recent words off the next board', () => {
    const { r, run, host, admin } = room(3);
    run(host, { type: 'configure', settings: { lang: 'bn' } });
    run(host, { type: 'start' });
    const first = r.board!.cards.map((c) => c.word);
    expect(first.every((w) => GRID_WORD_LISTS.bn.includes(w) && /[ঀ-৿]/.test(w))).toBe(true);
    admin({ kind: 'end' });
    expect(admin({ kind: 'newBoard' })).toBeNull();
    expect(r.board!.number).toBe(2);
    expect(r.board!.cards.some((c) => first.includes(c.word))).toBe(false);
  });

  it('has long enough lists of short, single, distinct words', () => {
    for (const list of Object.values(GRID_WORD_LISTS)) {
      expect(list.length).toBeGreaterThanOrEqual(280);
      expect(new Set(list).size).toBe(list.length);
      expect(list.every((w) => w.length <= 10 && !/\s/.test(w))).toBe(true);
    }
  });

  it('needs two different leaders, and in vote mode two players a team', () => {
    const r = createGridRoom('GRID', 0);
    let n = 0;
    const env = (): Env => ({ now: 0, random: rng(3), id: () => `x${++n}` });
    const [h, p1, p2, p3] = ['H', 'A', 'B', 'C'].map((name) => joinGrid(r, name, env()) as Member);
    const admin = (action: grid.GridAdmin) => applyGrid(r, h!.id, { type: 'admin', action }, env());
    expect(applyGrid(r, h!.id, { type: 'start' }, env())).toBe('Choose a leader for each team');
    admin({ kind: 'leader', team: 'a', player: p1!.id });
    // Making the same player lead the other team moves them, so a team is left without a leader.
    admin({ kind: 'leader', team: 'b', player: p1!.id });
    expect(r.leaders).toEqual({ a: null, b: p1!.id });
    expect(applyGrid(r, h!.id, { type: 'start' }, env())).toBe('Choose a leader for each team');
    admin({ kind: 'leader', team: 'a', player: p2!.id });
    expect(applyGrid(r, p3!.id, { type: 'start' }, env())).toBe('Only the host can start');
    applyGrid(r, h!.id, { type: 'configure', settings: { mode: 'vote' } }, env());
    expect(viewGrid(r, h!.id).problem).toBe('Each team needs at least 2 players');
    expect(applyGrid(r, h!.id, { type: 'start' }, env())).toBe('Each team needs at least 2 players');
    applyGrid(r, h!.id, { type: 'pickTeam', team: 'a' }, env());
    applyGrid(r, p3!.id, { type: 'pickTeam', team: 'b' }, env());
    expect(viewGrid(r, h!.id).problem).toBeNull();
    expect(applyGrid(r, h!.id, { type: 'start' }, env())).toBeNull();
    // Teams stay put during a board.
    expect(applyGrid(r, p3!.id, { type: 'pickTeam', team: 'a' }, env())).toBe('Teams change between boards');
    expect(admin({ kind: 'shuffleTeams' })).toBe('Teams change between boards');
  });

  it('shuffles teams evenly, keeping the leaders on theirs', () => {
    const { r, admin, members } = room(8, 'vote', 5);
    for (let i = 0; i < 5; i++) {
      expect(admin({ kind: 'shuffleTeams' })).toBeNull();
      const a = members.filter((m) => r.teams[m.id] === 'a').length;
      expect(Object.keys(r.teams)).toHaveLength(8);
      expect(Math.abs(a - (8 - a))).toBeLessThanOrEqual(1);
      expect(r.teams[members[1]!.id]).toBe('a');
      expect(r.teams[members[2]!.id]).toBe('b');
    }
  });
});

describe('grid game turns', () => {
  it('lets a team keep guessing its own words, and ends the turn on a bystander or the other team', () => {
    const { r, run, host, admin } = room(3);
    run(host, { type: 'start' });
    const team = r.board!.turn;
    admin({ kind: 'reveal', card: cardsOf(r, team)[0]!, team });
    admin({ kind: 'reveal', card: cardsOf(r, team)[0]!, team });
    expect(r.board!.turn).toBe(team);
    expect(r.board!.guesses).toBe(2);
    admin({ kind: 'reveal', card: cardsOf(r, 'neutral')[0]!, team });
    expect(r.board!.turn).toBe(otherTeam(team));
    expect(r.board!.guesses).toBe(0);
    const next = otherTeam(team);
    const before = cardsOf(r, team).length;
    admin({ kind: 'reveal', card: cardsOf(r, team)[0]!, team: next });
    // The other team's word counts for them, and ends this turn.
    expect(cardsOf(r, team)).toHaveLength(before - 1);
    expect(r.board!.turn).toBe(team);
    expect(viewGrid(r, 'tv').board!.left[team]).toBe(before - 1);
  });

  it('ignores a reveal or end-turn tap meant for a turn that has passed', () => {
    const { r, run, host, admin } = room(3);
    run(host, { type: 'start' });
    const team = r.board!.turn;
    expect(admin({ kind: 'endTurn', team })).toBeNull();
    expect(r.board!.turn).toBe(otherTeam(team));
    // The second half of a double tap.
    expect(admin({ kind: 'endTurn', team })).toBeNull();
    expect(r.board!.turn).toBe(otherTeam(team));
    const card = cardsOf(r, 'neutral')[0]!;
    expect(admin({ kind: 'reveal', card, team })).toBeNull();
    expect(r.board!.cards[card]!.revealed).toBe(false);
    // Only the host reveals in host mode; leaders and others can't.
    expect(run(leaderOf(r, 'a'), { type: 'admin', action: { kind: 'reveal', card, team: r.board!.turn } })).toBe('Only the host can do that');
    expect(run(leaderOf(r, 'a'), { type: 'vote', card })).toBe('The host picks the words in this game');
  });

  it('limits a typed clue to number + 1 guesses, and only without one is there no limit', () => {
    const { r, run, host, admin } = room(3, 'host', 7);
    run(host, { type: 'start' });
    const team = r.board!.turn;
    const leader = leaderOf(r, team);
    expect(run(leaderOf(r, otherTeam(team)), { type: 'clue', word: 'sea', count: 2 })).toBe('Only the leader whose turn it is gives the clue');
    expect(run(leader, { type: 'clue', word: 'two words', count: 2 })).toBe('One word only');
    expect(run(leader, { type: 'clue', word: 'sea', count: 0 })).toBe('Pick a number from 1 to 9');
    expect(run(leader, { type: 'clue', word: r.board!.cards[0]!.word.toUpperCase(), count: 1 })).toBe("The clue can't be a word on the board");
    expect(run(leader, { type: 'clue', word: 'sea', count: 1 })).toBeNull();
    expect(viewGrid(r, 'tv').board!.clue).toEqual({ word: 'sea', count: 1 });
    expect(viewGrid(r, 'tv').board!.guessesLeft).toBe(2);
    admin({ kind: 'reveal', card: cardsOf(r, team)[0]!, team });
    expect(run(leader, { type: 'clue', word: 'lake', count: 3 })).toBe('The guessing has started');
    expect(viewGrid(r, 'tv').board!.guessesLeft).toBe(1);
    admin({ kind: 'reveal', card: cardsOf(r, team)[0]!, team });
    // Two right guesses on a clue for 1: the turn is over.
    expect(r.board!.turn).toBe(otherTeam(team));
    expect(r.board!.clue).toBeNull();
    // Without a clue, a team can keep going as long as it's right.
    const other = otherTeam(team);
    for (let i = 0; i < 6; i++) admin({ kind: 'reveal', card: cardsOf(r, other)[0]!, team: other });
    expect(r.board!.turn).toBe(other);
    expect(r.board!.guesses).toBe(6);
  });

  it('loses the game for the team that finds the assassin', () => {
    const { r, run, host, admin } = room(3);
    run(host, { type: 'start' });
    const team = r.board!.turn;
    admin({ kind: 'reveal', card: cardsOf(r, 'assassin')[0]!, team });
    expect(r.phase).toBe('over');
    expect(r.board!.winner).toBe(otherTeam(team));
    expect(r.board!.ending).toBe('assassin');
    expect(r.cue!.id).toBe('assassin');
    expect(admin({ kind: 'reveal', card: cardsOf(r, team)[0]!, team })).toBeNull();
    expect(cardsOf(r, team)).toHaveLength(9);
  });

  it("wins for a team whose last word is revealed on the other team's turn", () => {
    const { r, run, host, admin } = room(3, 'host', 11);
    run(host, { type: 'start' });
    const starter = r.board!.turn;
    const other = otherTeam(starter);
    // Reveal all but one of the other team's words by hand, without moving the turn.
    for (const i of cardsOf(r, other).slice(1)) r.board!.cards[i]!.revealed = true;
    admin({ kind: 'reveal', card: cardsOf(r, other)[0]!, team: starter });
    expect(r.phase).toBe('over');
    expect(r.board!.winner).toBe(other);
    expect(r.board!.ending).toBe('words');
    expect(r.cue!.id).toBe(`win:${other}`);
  });

  it('wins for a team that finds all its words', () => {
    const { r, run, host, admin } = room(3, 'host', 12);
    run(host, { type: 'start' });
    const team = r.board!.turn;
    while (r.phase === 'play') admin({ kind: 'reveal', card: cardsOf(r, team)[0]!, team });
    expect(r.board!.winner).toBe(team);
    expect(cardsOf(r, team)).toHaveLength(0);
  });
});

describe('grid game votes', () => {
  /** 7 phones: the host (P0, guesser on a), leaders P1 (a) and P2 (b), guessers P3, P5 (a) and P4, P6 (b). */
  function voteRoom(seed = 21) {
    const t = room(7, 'vote', seed);
    t.run(t.host, { type: 'pickTeam', team: 'a' });
    expect(t.run(t.host, { type: 'start' })).toBeNull();
    const team = t.r.board!.turn;
    const guessers = t.members.filter((m) => t.r.teams[m.id] === team && t.r.leaders[team] !== m.id);
    return { ...t, team, guessers };
  }

  it('reveals a word once a strict majority of the guessing team votes for it', () => {
    const { r, run, team, guessers, members } = voteRoom();
    expect(guessers.length).toBe(team === 'a' ? 3 : 2);
    const card = cardsOf(r, team)[0]!;
    // The other team and the leaders can't vote.
    const outsider = members.find((m) => r.teams[m.id] === otherTeam(team) && r.leaders[otherTeam(team)] !== m.id)!;
    expect(run(outsider.id, { type: 'vote', card })).toBe("It's not your team's turn");
    expect(run(leaderOf(r, team), { type: 'vote', card })).toBe('Leaders give the clues, not the guesses');
    expect(run(guessers[0]!.id, { type: 'vote', card: 'end' })).toBe('Make at least one guess first');
    run(guessers[0]!.id, { type: 'vote', card });
    if (guessers.length === 3) {
      expect(r.board!.cards[card]!.revealed).toBe(false);
      expect(viewGrid(r, 'tv').board!.votes).toEqual([{ voter: guessers[0]!.id, choice: card }]);
      expect(viewGrid(r, 'tv').board!.needed).toBe(2);
      // A split vote reveals nothing.
      run(guessers[1]!.id, { type: 'vote', card: cardsOf(r, team)[1]! });
      expect(r.board!.guesses).toBe(0);
      run(guessers[1]!.id, { type: 'vote', card });
    } else {
      expect(r.board!.cards[card]!.revealed).toBe(false);
      run(guessers[1]!.id, { type: 'vote', card });
    }
    expect(r.board!.cards[card]!.revealed).toBe(true);
    expect(r.board!.votes).toEqual({});
    expect(r.board!.turn).toBe(team);
  });

  it('ends the turn by majority vote after a guess, and the host can reveal or end it directly', () => {
    const { r, run, admin, team, guessers } = voteRoom(22);
    admin({ kind: 'reveal', card: cardsOf(r, team)[0]!, team });
    expect(r.board!.guesses).toBe(1);
    for (const g of guessers) run(g.id, { type: 'vote', card: 'end' });
    expect(r.board!.turn).toBe(otherTeam(team));
    const next = otherTeam(team);
    expect(admin({ kind: 'endTurn', team: next })).toBeNull();
    expect(r.board!.turn).toBe(team);
  });

  it("counts only connected guessers, but a phone dropping never settles a vote on its own", () => {
    const { r, run, team, guessers, env } = voteRoom(23);
    // Put three guessers on the turn's team, so one vote isn't a majority.
    if (guessers.length === 2) {
      const extra = r.members.find((m) => r.teams[m.id] === otherTeam(team) && r.leaders[otherTeam(team)] !== m.id)!;
      r.teams[extra.id] = team;
      guessers.push(extra);
    }
    const card = cardsOf(r, team)[0]!;
    run(guessers[0]!.id, { type: 'vote', card });
    run(guessers[1]!.id, { type: 'vote', card: null });
    expect(r.board!.cards[card]!.revealed).toBe(false);
    // Two of three phones drop: a lone "what about this?" vote must not turn into a reveal by itself.
    setGridConnected(r, guessers[1]!.id, false, env().now);
    setGridConnected(r, guessers[2]!.id, false, env().now);
    expect(r.board!.cards[card]!.revealed).toBe(false);
    // The one still here is a majority of those here, once they vote again.
    run(guessers[0]!.id, { type: 'vote', card });
    expect(r.board!.cards[card]!.revealed).toBe(true);
  });

  it('keeps a leader replaced mid-board out of the voting until the next board', () => {
    const { r, run, team, admin } = voteRoom(41);
    const old = r.leaders[team]!;
    const next = r.members.find((m) => r.teams[m.id] === team && m.id !== old)!;
    expect(admin({ kind: 'leader', team, player: next.id })).toBeNull();
    expect(viewGrid(r, old).you!.canVote).toBe(false);
    expect(run(old, { type: 'vote', card: cardsOf(r, team)[0]! })).toMatch(/sit out/);
    expect(r.board!.votes[old]).toBeUndefined();
  });

  it('takes back a vote with null and moves a vote to another word', () => {
    const { r, run, team, guessers } = voteRoom(24);
    const [c1, c2] = cardsOf(r, 'neutral');
    run(guessers[0]!.id, { type: 'vote', card: c1! });
    run(guessers[0]!.id, { type: 'vote', card: c2! });
    expect(r.board!.votes[guessers[0]!.id]).toBe(c2);
    run(guessers[0]!.id, { type: 'vote', card: null });
    expect(r.board!.votes[guessers[0]!.id]).toBeUndefined();
    expect(run(guessers[0]!.id, { type: 'vote', card: 99 })).toBe('Pick a word that is still hidden');
    expect(r.board!.turn).toBe(team);
  });
});

describe('grid game views', () => {
  const leak = (v: grid.GridRoomView) => v.board!.cards.some((c) => !c.revealed && c.kind !== null);

  it('shows the key only to the two leaders until the board is over', () => {
    for (const mode of ['host', 'vote'] as const) {
      const { r, run, host, admin, members } = room(7, mode, 31);
      if (mode === 'vote') run(host, { type: 'pickTeam', team: 'a' });
      run(host, { type: 'start' });
      const team = r.board!.turn;
      admin({ kind: 'reveal', card: cardsOf(r, team)[0]!, team });
      for (const m of members) {
        const v = viewGrid(r, m.id);
        const isLeader = m.id === r.leaders.a || m.id === r.leaders.b;
        expect(leak(v)).toBe(isLeader);
        if (isLeader) expect(v.board!.cards.map((c) => c.kind)).toEqual(r.board!.cards.map((c) => c.kind));
        // Revealed cards show their colour to everyone.
        expect(v.board!.cards.filter((c) => c.revealed).every((c) => c.kind === team)).toBe(true);
        if (!isLeader) expect(JSON.stringify(v)).not.toMatch(/assassin|neutral/);
      }
      const tv = viewGrid(r, 'tv');
      expect(tv.you).toBeNull();
      expect(leak(tv)).toBe(false);
      expect(JSON.stringify(tv)).not.toMatch(/assassin|neutral/);
      admin({ kind: 'end' });
      expect(r.board!.ending).toBe('host');
      const after = viewGrid(r, 'tv');
      expect(after.board!.cards.every((c) => c.kind !== null)).toBe(true);
      expect(after.board!.winner).toBeNull();
    }
  });

  it('moves the key with the leader slot when the host replaces a leader mid-board', () => {
    const { r, run, host, admin, members } = room(4, 'host', 32);
    run(host, { type: 'start' });
    const old = r.leaders.a!;
    expect(admin({ kind: 'leader', team: 'a', player: r.leaders.b })).toBe('They lead the other team');
    expect(admin({ kind: 'leader', team: 'a', player: null })).toBe('Each team needs a leader');
    expect(admin({ kind: 'leader', team: 'a', player: members[3]!.id })).toBeNull();
    expect(leak(viewGrid(r, old))).toBe(false);
    expect(leak(viewGrid(r, members[3]!.id))).toBe(true);
  });
});

describe('grid game host and presence', () => {
  it('hands the host over when their phone is gone, and back when it returns', () => {
    const { r, run, host, members, env, advance } = room(4);
    run(host, { type: 'start' });
    setGridConnected(r, host, false, env().now);
    expect(gridNextAlarm(r)).toBe(env().now + 45_000);
    advance(60_000);
    tickGrid(r, env());
    expect(r.hostId).toBe(members[1]!.id);
    expect(members[0]!.absent).toBe(true);
    // The stand-in can run the board.
    const team = r.board!.turn;
    expect(applyGrid(r, members[1]!.id, { type: 'admin', action: { kind: 'endTurn', team } }, env())).toBeNull();
    setGridConnected(r, host, true, env().now);
    expect(r.hostId).toBe(host);
    expect(members[0]!.absent).toBe(false);
  });

  it('carries the room over from another game, and lets a removed player back only with a rejoin code', () => {
    const { r, run, host, admin, members, env } = room(4);
    run(host, { type: 'start' });
    admin({ kind: 'kick', player: members[3]!.id });
    expect(members[3]!.absent).toBe(true);
    setGridConnected(r, members[3]!.id, true, env().now);
    expect(members[3]!.absent).toBe(true);
    admin({ kind: 'rejoinCode', player: members[3]!.id });
    const code = viewGrid(r, host).rejoinCodes![0]!.code;
    expect(useGridRejoinCode(r, code, env())?.id).toBe(members[3]!.id);
    expect(members[3]!.absent).toBe(false);

    const next = grid.gridRoomWithPeople(r);
    if (typeof next === 'string') throw new Error(next);
    expect(next.kind).toBe('grid');
    expect(next.members.map((m) => m.id)).toEqual(r.members.map((m) => m.id));
    expect(next.hostId).toBe(host);
    expect(next.phase).toBe('lobby');
  });

  it('goes back to the lobby keeping teams and leaders, and drops whoever left', () => {
    const { r, run, host, admin, members } = room(6, 'vote', 41);
    run(host, { type: 'pickTeam', team: 'b' });
    run(host, { type: 'start' });
    run(members[5]!.id, { type: 'leave' });
    admin({ kind: 'end' });
    expect(admin({ kind: 'lobby' })).toBeNull();
    expect(r.phase).toBe('lobby');
    expect(r.members.map((m) => m.id)).not.toContain(members[5]!.id);
    expect(r.teams[members[5]!.id]).toBeUndefined();
    expect(r.leaders).toEqual({ a: members[1]!.id, b: members[2]!.id });
  });
});
