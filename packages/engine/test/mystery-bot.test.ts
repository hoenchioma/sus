import { describe, expect, it } from 'vitest';
import { mystery, type Env, type Member } from '../src';
import { FIXTURE } from './fixtures/story';

const { applyMystery, createMysteryRoom, joinMystery, mysteryBot, mysteryBotFor, DETECTIVE, STORIES } = mystery;
type MysteryRoom = mystery.MysteryRoom;
type MysteryCommand = mystery.MysteryCommand;
type Story = mystery.Story;

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Moves the bots tried, and how many of them `applyMystery` refused, across the whole file. */
const tally = { tries: 0, refused: 0 };

/** Self-service commands: a bot's move never acts for anyone else, nor as the host. */
const OWN_MOVES = new Set<MysteryCommand['type']>(['ready', 'accuse', 'report']);

const REAL = STORIES[0]!;

/**
 * A test room for `story`: a human host and `dummies` dummy players, started (so at the briefing). The act clock is
 * on (20 minutes) unless the settings say otherwise.
 */
function testRoom(story: Story, dummies: number, seed: number, settings: Partial<mystery.MysterySettings> = {}) {
  const library = story === REAL ? STORIES : [story];
  const bot = story === REAL ? mysteryBot : mysteryBotFor(library);
  const random = rng(seed);
  let n = 0;
  let now = 1_000;
  const env = (): Env => ({ now, random, id: () => `id${seed}-${++n}` });
  const r = createMysteryRoom('MYST', 0);
  const host = (joinMystery(r, 'Host', env(), library) as Member).id;
  const bots = Array.from({ length: dummies }, (_, i) => (joinMystery(r, `Dummy ${i + 1}`, env(), library) as Member).id);
  const run = (id: string, cmd: MysteryCommand) => applyMystery(r, id, cmd, env(), library);
  expect(run(host, { type: 'configure', settings: { story: story.id, ...settings } })).toBeNull();
  expect(run(host, { type: 'start' })).toBeNull();
  expect(r.phase).toBe('briefing');
  return { r, host, bots, run, env, bot, story, wait: (ms: number) => (now += ms) };
}

type Room = ReturnType<typeof testRoom>;

/** What a move may change: the mover's own entries, never anyone else's. */
const othersOf = (r: MysteryRoom, id: string) =>
  JSON.stringify({
    ready: r.ready.filter((x) => x !== id),
    accusations: Object.entries(r.accusations).filter(([x]) => x !== id),
    reports: Object.entries(r.reports).filter(([x]) => x !== id),
    casting: r.casting,
  });

/** One player's move from the bot, applied as them. Returns whether they moved. */
function play(g: Room, id: string): boolean {
  const cmd = g.bot.move(g.r, id, g.env());
  if (!cmd) return false;
  expect(OWN_MOVES.has(cmd.type)).toBe(true);
  const before = othersOf(g.r, id);
  tally.tries += 1;
  const err = g.run(id, cmd);
  if (err) {
    tally.refused += 1;
    return false;
  }
  expect(othersOf(g.r, id)).toBe(before);
  return true;
}

/** Everyone listed moves until none has a move left. Returns how many moves were made. */
function finishStep(g: Room, players: string[]) {
  let moves = 0;
  for (let round = 0; round < 20; round++) {
    let moved = false;
    for (const id of players) if (play(g, id)) moved = (moves++, true);
    if (!moved) return moves;
  }
  throw new Error('the players never settled');
}

/** The host's Next. Returns whether there was one. */
function press(g: Room) {
  const cmd = g.bot.advance(g.r, g.env());
  if (!cmd) return false;
  expect(cmd).toMatchObject({ type: 'admin', action: { kind: 'next' } });
  expect(g.run(g.host, cmd)).toBeNull();
  return true;
}

/** Briefing to the scores, the dummies on their own and the host pressing Next when they're done. Returns the steps. */
function playStory(g: Room, limit = 200) {
  let steps = 0;
  while (g.r.phase !== 'scores') {
    if (steps > limit) throw new Error('the story never ended');
    const moves = finishStep(g, g.bots);
    steps += moves;
    if (moves) continue;
    if (!press(g)) throw new Error(`stuck at ${g.r.phase}`);
    steps += 1;
  }
  return steps;
}

const cases: [string, Story, number[]][] = [
  ['the test story', FIXTURE, [3, 4, 5, 6]],
  [`a real story (${REAL.title})`, REAL, [REAL.minPlayers - 1, REAL.maxPlayers - 1, REAL.maxPlayers + 1]],
];

describe('mystery bot', () => {
  for (const [name, story, sizes] of cases) {
    it(`plays ${name} from the start to the scores`, () => {
      const steps: number[] = [];
      for (const dummies of sizes) {
        for (let seed = 1; seed <= 10; seed++) {
          const g = testRoom(story, dummies, seed);
          steps.push(playStory(g));
          expect(g.r.phase).toBe('scores');
          // Every dummy in the story accused someone (never their own character), and every dummy character reported.
          for (const id of g.bots) {
            const part = g.r.casting[id]!;
            expect(g.r.accusations[id]).toBeDefined();
            expect(g.r.accusations[id]).not.toBe(part);
            if (part !== DETECTIVE) expect(g.r.reports[id]?.done).toBe(true);
            else expect(g.r.reports[id]).toBeUndefined();
          }
          expect(g.bot.advance(g.r, g.env())).toBeNull();
          expect(g.bot.targets(g.r)).toEqual([]);
        }
      }
      console.log(`mystery, ${name}: ${steps.length} stories, at most ${Math.max(...steps)} steps (mean ${(steps.reduce((a, b) => a + b, 0) / steps.length).toFixed(1)})`);
    });

    it(`jumps to each target from the start (${name})`, () => {
      const labels = ['Act 1', 'Act 2', 'Act 3', 'Accusation', 'Report', 'Reveal', 'Scores'];
      const dummies = story.minPlayers;
      for (let seed = 1; seed <= 5; seed++) {
        const probe = testRoom(story, dummies, seed);
        expect(probe.bot.targets(probe.r).map((t) => t.label)).toEqual(labels);
        for (const label of labels) {
          const g = testRoom(story, dummies, seed);
          const id = g.bot.targets(g.r).find((t) => t.label === label)!.id;
          expect(g.bot.reached(g.r, id)).toBe(false);
          let steps = 0;
          // Everyone (the host too) moves, the host presses Next and the clock is ended, until the point is reached.
          while (!g.bot.reached(g.r, id)) {
            if (++steps > 100) throw new Error(`never reached ${label}`);
            g.bot.skipTimer(g.r, g.env());
            if (finishStep(g, [g.host, ...g.bots])) continue;
            if (!press(g)) throw new Error(`stuck before ${label}`);
          }
          const where = mystery.stageOf(g.r);
          const expected: Record<string, string> = {
            'Act 1': 'act:1',
            'Act 2': 'act:2',
            'Act 3': 'act:3',
            Accusation: 'accusation',
            Report: 'report',
            Reveal: 'reveal:0',
            Scores: 'scores',
          };
          // It stops right there, not a stage later.
          expect(where).toBe(expected[label]);
          // Only points still ahead are offered from here.
          const ahead = g.bot.targets(g.r).map((t) => t.label);
          expect(ahead).toEqual(labels.slice(labels.indexOf(label) + 1));
          if (label === 'Report') {
            // The host plays too, so everyone, the host included, accused someone on the way.
            for (const p of [g.host, ...g.bots]) expect(g.r.accusations[p]).toBeDefined();
          }
        }
      }
    });
  }

  it('ends the act clock, and only during an act with a clock', () => {
    const g = testRoom(FIXTURE, 4, 1);
    g.bot.skipTimer(g.r, g.env());
    expect(g.r.actStartedAt).toBeNull();
    finishStep(g, [g.host, ...g.bots]);
    expect(g.r.phase).toBe('intro');
    press(g);
    expect(g.r.phase).toBe('act');
    const started = g.r.actStartedAt!;
    g.wait(60_000);
    g.bot.skipTimer(g.r, g.env());
    expect(g.r.actStartedAt).toBe(g.env().now - 20 * 60_000);
    expect(g.r.actStartedAt!).toBeLessThan(started);
    // Ending it moves nothing on.
    expect(mystery.stageOf(g.r)).toBe('act:1');
    // Again: the clock has already run out, so nothing changes.
    const ended = g.r.actStartedAt;
    g.bot.skipTimer(g.r, g.env());
    expect(g.r.actStartedAt).toBe(ended);

    const off = testRoom(FIXTURE, 4, 1, { actMinutes: 0 });
    finishStep(off, [off.host, ...off.bots]);
    press(off);
    const at = off.r.actStartedAt;
    off.bot.skipTimer(off.r, off.env());
    expect(off.r.actStartedAt).toBe(at);
  });

  it('has nothing for someone out of the story, a host who only narrates, or a detective at the report', () => {
    const g = testRoom(FIXTURE, 5, 2, { narration: 'host', hostPlays: false });
    expect(g.r.casting[g.host]).toBeUndefined();
    expect(g.bot.move(g.r, g.host, g.env())).toBeNull();
    expect(g.bot.move(g.r, 'nobody', g.env())).toBeNull();
    const kicked = g.bots[0]!;
    expect(g.bot.move(g.r, kicked, g.env())).toEqual({ type: 'ready', ready: true });
    expect(g.run(g.host, { type: 'admin', action: { kind: 'kick', player: kicked } })).toBeNull();
    expect(g.bot.move(g.r, kicked, g.env())).toBeNull();
    // Someone who arrives after the accusation watches.
    while (g.r.phase !== 'report') if (!finishStep(g, g.bots)) press(g);
    const late = (joinMystery(g.r, 'Late', g.env(), [FIXTURE]) as Member).id;
    expect(g.bot.move(g.r, late, g.env())).toBeNull();
    expect(g.bot.move(g.r, kicked, g.env())).toBeNull();

    // A detective (6 dummies + a playing host = 7 people, the cast stops at 6) has no report to make.
    const d = testRoom(FIXTURE, 6, 3);
    const detective = Object.entries(d.r.casting).find(([, c]) => c === DETECTIVE)![0];
    while (d.r.phase !== 'report') if (!finishStep(d, [d.host, ...d.bots])) press(d);
    expect(d.bot.move(d.r, detective, d.env())).toBeNull();
    expect(d.r.accusations[detective]).toBeDefined();
  });

  it('reports only goals and secrets from its own sheet', () => {
    const g = testRoom(FIXTURE, 5, 4);
    while (g.r.phase !== 'report') if (!finishStep(g, g.bots)) press(g);
    for (const id of g.bots) {
      const cmd = g.bot.move(g.r, id, g.env());
      const character = FIXTURE.characters.find((c) => c.id === g.r.casting[id]);
      if (!character) continue;
      expect(cmd?.type).toBe('report');
      if (cmd?.type !== 'report') continue;
      for (const goal of cmd.goals) expect(character.goals.map((x) => x.id)).toContain(goal);
      for (const secret of cmd.secrets) expect(character.secrets.map((x) => x.id)).toContain(secret);
    }
  });

  it('a target from an earlier playthrough counts as passed', () => {
    const g = testRoom(FIXTURE, 4, 5);
    const id = g.bot.targets(g.r).find((t) => t.label === 'Scores')!.id;
    expect(g.run(g.host, { type: 'admin', action: { kind: 'newGame' } })).toBeNull();
    expect(g.bot.reached(g.r, id)).toBe(true);
    expect(g.bot.targets(g.r)).toEqual([]);
    expect(g.bot.advance(g.r, g.env())).toBeNull();
    expect(g.run(g.host, { type: 'start' })).toBeNull();
    expect(g.bot.reached(g.r, id)).toBe(true);
    expect(g.bot.targets(g.r).length).toBe(7);
  });

  it('rarely makes a move the game refuses', () => {
    const rate = tally.tries ? tally.refused / tally.tries : 0;
    console.log(`mystery bot: ${tally.refused} of ${tally.tries} moves refused (${(rate * 100).toFixed(2)}%)`);
    expect(tally.tries).toBeGreaterThan(500);
    expect(rate).toBeLessThan(0.02);
  });
});
