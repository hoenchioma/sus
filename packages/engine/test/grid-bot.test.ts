import { describe, expect, it } from 'vitest';
import { grid, type Env, type Member } from '../src';

const { applyGrid, createGridRoom, gridBot, joinGrid } = grid;
type GridCommand = grid.GridCommand;

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Moves the bots tried, and how many of them `applyGrid` refused, across the whole file. */
const tally = { tries: 0, refused: 0 };

/** Self-service commands: a bot's move never acts for anyone else, nor as the host. */
const OWN_MOVES = new Set<GridCommand['type']>(['pickTeam', 'clue', 'vote']);

/**
 * A test room: a human host (on no team) and `dummies` dummy players. Dummies pick their teams in the lobby (vote
 * mode), the host makes the first two dummies leaders and deals the board.
 */
function testRoom(dummies: number, mode: grid.GridMode, seed: number) {
  const random = rng(seed);
  let n = 0;
  const env = (): Env => ({ now: 0, random, id: () => `id${seed}-${++n}` });
  const r = createGridRoom('GRID', 0);
  const host = (joinGrid(r, 'Host', env()) as Member).id;
  const bots = Array.from({ length: dummies }, (_, i) => (joinGrid(r, `Dummy ${i + 1}`, env()) as Member).id);
  const run = (id: string, cmd: GridCommand) => applyGrid(r, id, cmd, env());
  expect(run(host, { type: 'configure', settings: { mode } })).toBeNull();
  expect(run(host, { type: 'admin', action: { kind: 'leader', team: 'a', player: bots[0]! } })).toBeNull();
  expect(run(host, { type: 'admin', action: { kind: 'leader', team: 'b', player: bots[1]! } })).toBeNull();
  return { r, host, bots, run, env };
}

type Room = ReturnType<typeof testRoom>;

/** One player's move from the bot, applied as them; checks it only touched their own seat. Returns whether it moved. */
function play(g: Room, id: string): boolean {
  const cmd = gridBot.move(g.r, id, g.env());
  if (!cmd) return false;
  expect(OWN_MOVES.has(cmd.type)).toBe(true);
  const before = { ...(g.r.board?.votes ?? {}) };
  const teamsBefore = { ...g.r.teams };
  tally.tries += 1;
  const err = g.run(id, cmd);
  if (err) {
    tally.refused += 1;
    return false;
  }
  // Votes: only theirs is new or changed (a reveal or a turn change clears everyone's).
  const after = g.r.board?.votes ?? {};
  for (const [voter, v] of Object.entries(after)) if (voter !== id) expect(v).toBe(before[voter]);
  for (const [player, team] of Object.entries(g.r.teams)) if (player !== id) expect(team).toBe(teamsBefore[player]);
  return true;
}

/** Dummies move until none has a move left (`Finish this step`). Returns how many moves were made. */
function finishStep(g: Room, players: string[]) {
  let moves = 0;
  for (let round = 0; round < 500; round++) {
    let moved = false;
    for (const id of players) if (play(g, id)) moved = (moves++, true);
    if (!moved) return moves;
  }
  throw new Error('the dummies never settled');
}

/** The host's press, when nobody owes a move. Returns whether there was one. */
function press(g: Room) {
  const cmd = gridBot.advance(g.r, g.env());
  if (!cmd) return false;
  expect(cmd.type).toBe('admin');
  expect(g.run(g.host, cmd)).toBeNull();
  return true;
}

/**
 * Lobby to the end of the board, the dummies on their own and the host pressing when they're done. Returns the steps
 * taken: the moves made and the host's presses.
 */
function playBoard(g: Room, limit = 1000) {
  finishStep(g, g.bots);
  expect(g.run(g.host, { type: 'start' })).toBeNull();
  let steps = 0;
  while (g.r.phase === 'play') {
    if (steps > limit) throw new Error('the board never ended');
    const moves = finishStep(g, g.bots);
    steps += moves;
    if (moves) continue;
    if (!press(g)) throw new Error(`stuck: nobody moves and the host has nothing to press (${g.r.settings.mode})`);
    steps += 1;
  }
  return steps;
}

describe('grid bot', () => {
  for (const mode of ['host', 'vote'] as const) {
    it(`plays a board from the lobby to the end (${mode} mode)`, () => {
      const steps: number[] = [];
      for (let seed = 1; seed <= 60; seed++) {
        const g = testRoom(mode === 'vote' ? 4 + (seed % 6) : 2 + (seed % 3), mode, seed);
        steps.push(playBoard(g));
        expect(g.r.phase).toBe('over');
        expect(g.r.board!.winner).not.toBeNull();
        if (mode === 'vote') for (const id of g.bots) expect(g.r.teams[id]).toBeDefined();
      }
      console.log(`grid ${mode} mode: 60 boards, at most ${Math.max(...steps)} steps (mean ${(steps.reduce((a, b) => a + b, 0) / steps.length).toFixed(1)})`);
    });

    it(`jumps to each target from the start (${mode} mode)`, () => {
      for (let seed = 1; seed <= 30; seed++) {
        const probe = testRoom(4, mode, seed);
        finishStep(probe, probe.bots);
        expect(probe.run(probe.host, { type: 'start' })).toBeNull();
        const targets = gridBot.targets(probe.r);
        expect(targets.map((t) => t.label)).toEqual(['Next turn · পরের পালা', 'End of the board · ছকের শেষ']);
        for (const t of targets) {
          // A fresh room in the same state for each target.
          const g = testRoom(4, mode, seed);
          finishStep(g, g.bots);
          expect(g.run(g.host, { type: 'start' })).toBeNull();
          const turn = g.r.board!.turn;
          const id = gridBot.targets(g.r).find((x) => x.label === t.label)!.id;
          expect(gridBot.reached(g.r, id)).toBe(false);
          let steps = 0;
          // Everyone (humans too) moves, the host presses, until the point is reached.
          while (!gridBot.reached(g.r, id)) {
            if (++steps > 500) throw new Error(`never reached ${t.label}`);
            gridBot.skipTimer(g.r, g.env());
            if (finishStep(g, [g.host, ...g.bots])) continue;
            if (!press(g)) throw new Error(`stuck before ${t.label}`);
          }
          if (t.label.startsWith('Next turn')) expect(g.r.phase === 'over' || g.r.board!.turn !== turn).toBe(true);
          else expect(g.r.phase).toBe('over');
          expect(gridBot.targets(g.r).some((x) => x.id === id)).toBe(false);
        }
      }
    });
  }

  it('gives a clue that is not on the board, with a number from 1 to 3', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const g = testRoom(2, 'host', seed);
      expect(g.run(g.host, { type: 'start' })).toBeNull();
      const leader = g.r.leaders[g.r.board!.turn]!;
      const other = g.r.leaders[g.r.board!.turn === 'a' ? 'b' : 'a']!;
      expect(gridBot.move(g.r, other, g.env())).toBeNull();
      const cmd = gridBot.move(g.r, leader, g.env());
      expect(cmd?.type).toBe('clue');
      if (cmd?.type !== 'clue') return;
      expect(g.r.board!.cards.some((c) => c.word.toLowerCase() === cmd.word.toLowerCase())).toBe(false);
      expect(cmd.count).toBeGreaterThanOrEqual(1);
      expect(cmd.count).toBeLessThanOrEqual(3);
      expect(g.run(leader, cmd)).toBeNull();
      // Once given, the leader has nothing more to do this turn.
      expect(gridBot.move(g.r, leader, g.env())).toBeNull();
    }
  });

  it('in host mode the dummies have nothing to do but the clue; the host picks', () => {
    const g = testRoom(4, 'host', 7);
    expect(g.run(g.host, { type: 'start' })).toBeNull();
    for (const id of g.bots.slice(2)) expect(gridBot.move(g.r, id, g.env())).toBeNull();
    expect(gridBot.move(g.r, g.host, g.env())).toBeNull();
    const cmd = gridBot.advance(g.r, g.env());
    expect(cmd).toMatchObject({ type: 'admin', action: { kind: 'reveal', team: g.r.board!.turn } });
  });

  it('a split vote comes together', () => {
    const g = testRoom(6, 'vote', 3);
    finishStep(g, g.bots);
    expect(g.run(g.host, { type: 'start' })).toBeNull();
    const b = g.r.board!;
    const guessers = g.bots.filter((id) => g.r.teams[id] === b.turn && g.r.leaders[b.turn] !== id);
    expect(guessers.length).toBeGreaterThanOrEqual(2);
    // Every guesser on a different word: nobody has a majority.
    const hidden = b.cards.flatMap((c, i) => (c.revealed ? [] : [i]));
    guessers.forEach((id, i) => expect(g.run(id, { type: 'vote', card: hidden[i]! })).toBeNull());
    expect(b.guesses).toBe(0);
    finishStep(g, guessers);
    expect(b.cards.some((c) => c.revealed)).toBe(true);
  });

  it('vote mode: the host steps in only for a team with nobody to vote', () => {
    const g = testRoom(4, 'vote', 5);
    finishStep(g, g.bots);
    expect(g.run(g.host, { type: 'start' })).toBeNull();
    expect(gridBot.advance(g.r, g.env())).toBeNull();
    const turn = g.r.board!.turn;
    for (const id of g.bots) if (g.r.teams[id] === turn && g.r.leaders[turn] !== id) g.run(g.host, { type: 'admin', action: { kind: 'kick', player: id } });
    expect(gridBot.advance(g.r, g.env())).toMatchObject({ type: 'admin', action: { kind: 'reveal', team: turn } });
  });

  it('has nothing for someone out of the board, nor in the lobby (host mode), nor once it is over', () => {
    const g = testRoom(5, 'vote', 2);
    finishStep(g, g.bots);
    expect(g.run(g.host, { type: 'start' })).toBeNull();
    const turn = g.r.board!.turn;
    const guesser = g.bots.find((id) => g.r.teams[id] === turn && g.r.leaders[turn] !== id)!;
    expect(gridBot.move(g.r, guesser, g.env())).not.toBeNull();
    expect(g.run(g.host, { type: 'admin', action: { kind: 'kick', player: guesser } })).toBeNull();
    expect(gridBot.move(g.r, guesser, g.env())).toBeNull();
    expect(gridBot.move(g.r, 'nobody', g.env())).toBeNull();
    // A newcomer mid-board watches.
    const late = (joinGrid(g.r, 'Late', g.env()) as Member).id;
    expect(gridBot.move(g.r, late, g.env())).toBeNull();
    expect(g.run(g.host, { type: 'admin', action: { kind: 'end' } })).toBeNull();
    for (const id of [g.host, ...g.bots]) expect(gridBot.move(g.r, id, g.env())).toBeNull();
    expect(gridBot.advance(g.r, g.env())).toBeNull();
    expect(gridBot.targets(g.r)).toEqual([]);

    const h = testRoom(4, 'host', 2);
    for (const id of [h.host, ...h.bots]) expect(gridBot.move(h.r, id, h.env())).toBeNull();
    expect(gridBot.advance(h.r, h.env())).toBeNull();
    expect(gridBot.targets(h.r)).toEqual([]);
  });

  it('rarely makes a move the game refuses', () => {
    const rate = tally.tries ? tally.refused / tally.tries : 0;
    console.log(`grid bot: ${tally.refused} of ${tally.tries} moves refused (${(rate * 100).toFixed(2)}%)`);
    expect(tally.tries).toBeGreaterThan(1000);
    expect(rate).toBeLessThan(0.02);
  });
});
