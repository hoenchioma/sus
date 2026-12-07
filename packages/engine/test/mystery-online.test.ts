import { describe, expect, it } from 'vitest';
import { bannedList, BANNED_MESSAGE, isBanned, mystery, type Env, type Member } from '../src';
import { FIXTURE } from './fixtures/story';

const {
  applyMystery,
  checkStory,
  createMysteryRoom,
  joinMystery,
  mysteryNextAlarm,
  mysteryOffline,
  mysteryRoomWithPeople,
  setMysteryConnected,
  stageOf,
  tickMystery,
  viewMystery,
  DETECTIVE,
} = mystery;
type MysteryRoom = mystery.MysteryRoom;
type Command = mystery.MysteryCommand;

const LIBRARY = [FIXTURE];

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A lobby with `players` people and the fixture story picked. */
function lobby(players: number, seed = 1, settings: Partial<mystery.MysterySettings> = {}) {
  const random = rng(seed);
  let n = 0;
  let now = 1_000;
  const env = (): Env => ({ now, random, id: () => `id${seed}-${++n}` });
  const r = createMysteryRoom('MYST', 0);
  const members = Array.from({ length: players }, (_, i) => joinMystery(r, `P${i}`, env(), LIBRARY) as Member);
  const host = members[0]!.id;
  const run = (id: string, cmd: Command) => applyMystery(r, id, cmd, env(), LIBRARY);
  expect(run(host, { type: 'configure', settings: { story: 'fixture', ...settings } })).toBeNull();
  const view = (viewer: string) => viewMystery(r, viewer, LIBRARY);
  const tick = () => tickMystery(r, env(), LIBRARY);
  return { r, members, host, run, env, view, tick, advance: (ms: number) => (now += ms) };
}

type Game = ReturnType<typeof lobby>;

/** Starts the story. */
function started(players: number, seed = 1, settings: Partial<mystery.MysterySettings> = {}) {
  const g = lobby(players, seed, settings);
  expect(g.run(g.host, { type: 'start' })).toBeNull();
  expect(g.r.phase).toBe('briefing');
  return g;
}

/** The host's Next, for the stage the room is on now. */
const next = (g: Game) => g.run(g.host, { type: 'admin', action: { kind: 'next', from: stageOf(g.r) } });

/** Who plays character `c`. */
const playerOf = (r: MysteryRoom, c: string) => Object.entries(r.casting).find(([, x]) => x === c)?.[0];

/** Everyone ready, then on to act `act`. */
function toAct(g: Game, act: number) {
  for (const id of Object.keys(g.r.casting)) g.run(id, { type: 'ready', ready: true });
  expect(g.r.phase).toBe('intro');
  while (g.r.act < act) expect(next(g)).toBeNull();
  expect(g.r.phase).toBe('act');
}

/** Every private marker in the fixture, by the character it belongs to. */
const PRIVATE: Record<string, RegExp> = Object.fromEntries(
  ['a', 'b', 'c', 'd', 'e', 'f'].map((c) => [c, new RegExp(`(BACKSTORY|SECRET|GOAL|KNOWS|COSTUME)-${c}\\b|DIR-\\d-${c}\\b|PRIVATE-\\d-${c}\\b|KEY-3-${c}\\b`)]),
);
const ANY_PRIVATE = /BACKSTORY|SECRET-|GOAL-|KNOWS-|COSTUME-|DIR-|PRIVATE-|KEY-|KILLER-TRUTH|SOLUTION-|REVEAL-|HOSTNOTES|"killer":true/;

describe('mystery lobby', () => {
  it('lists the stories, and casts the story at random with detectives past its cast', () => {
    const g = lobby(8, 3);
    const v = g.view(g.host);
    expect(v.stories.map((s) => s.id)).toEqual(['fixture']);
    expect(v.stories[0]).toMatchObject({ title: 'The Test Manor', tone: 'spooky-comedic', minPlayers: 4, maxPlayers: 6 });
    const parts = Object.values(g.r.casting);
    expect(parts.filter((p) => p === DETECTIVE)).toHaveLength(2);
    expect(parts.filter((p) => p !== DETECTIVE).sort()).toEqual(['a', 'b', 'c', 'd', 'e', 'f']);
    // The lobby shows the casting: names, roles and public bios only.
    expect(v.cast).toHaveLength(6);
    expect(JSON.stringify(v)).not.toMatch(ANY_PRIVATE);
    expect(JSON.stringify(g.view('tv'))).not.toMatch(ANY_PRIVATE);
  });

  it('casts only the core characters with as many players as the story needs', () => {
    const g = lobby(4);
    expect(Object.values(g.r.casting).sort()).toEqual(['a', 'b', 'c', 'd']);
    const five = lobby(5);
    expect(Object.values(five.r.casting).sort()).toEqual(['a', 'b', 'c', 'd', 'e']);
  });

  it('redraws the whole casting when someone joins, so the order people came in says nothing', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed < 30; seed++) {
      const g = lobby(4, seed);
      joinMystery(g.r, 'Late', g.env(), LIBRARY);
      const late = g.r.members.at(-1)!.id;
      seen.add(g.r.casting[late]!);
      expect(Object.keys(g.r.casting)).toHaveLength(5);
    }
    // The newcomer doesn't always get the new optional character.
    expect(seen.size).toBeGreaterThan(2);
  });

  it('lets the host re-roll and swap two players, only in the lobby', () => {
    const g = lobby(6, 5);
    const [x, y] = [g.members[1]!.id, g.members[2]!.id];
    const before = { ...g.r.casting };
    expect(g.run(g.members[1]!.id, { type: 'admin', action: { kind: 'swap', a: x, b: y } })).toBe('Only the host can do that');
    expect(g.run(g.host, { type: 'admin', action: { kind: 'swap', a: x, b: y } })).toBeNull();
    expect(g.r.casting[x]).toBe(before[y]);
    expect(g.r.casting[y]).toBe(before[x]);
    let changed = false;
    for (let i = 0; i < 10 && !changed; i++) {
      g.run(g.host, { type: 'admin', action: { kind: 'recast' } });
      changed = JSON.stringify(g.r.casting) !== JSON.stringify(before);
    }
    expect(changed).toBe(true);
    expect(g.run(g.host, { type: 'start' })).toBeNull();
    expect(g.run(g.host, { type: 'admin', action: { kind: 'recast' } })).toBe('The story has started');
    expect(g.run(g.host, { type: 'admin', action: { kind: 'swap', a: x, b: y } })).toBe('The story has started');
  });

  it('leaves a narrating host out of the casting only if they choose to just narrate', () => {
    const g = lobby(5, 2, { narration: 'host' });
    expect(g.r.settings.hostPlays).toBe(true);
    expect(g.host in g.r.casting).toBe(true);
    g.run(g.host, { type: 'configure', settings: { hostPlays: false } });
    expect(g.host in g.r.casting).toBe(false);
    expect(Object.values(g.r.casting).sort()).toEqual(['a', 'b', 'c', 'd']);
    // With the TV narrating, the host always plays.
    g.run(g.host, { type: 'configure', settings: { narration: 'tv' } });
    expect(g.host in g.r.casting).toBe(true);
    g.run(g.host, { type: 'configure', settings: { narration: 'host' } });
    expect(g.run(g.host, { type: 'start' })).toBeNull();
    const v = g.view(g.host);
    expect(v.you!.part).toBe('none');
    expect(v.you!.sheet).toBeNull();
    expect(v.you!.script).not.toBeNull();
  });

  it('needs a story and enough players to start', () => {
    const g = lobby(3);
    expect(g.run(g.host, { type: 'start' })).toBe('This story needs at least 4 players');
    g.run(g.host, { type: 'configure', settings: { story: null } });
    expect(g.run(g.host, { type: 'start' })).toBe('Pick a story first');
    expect(g.run(g.host, { type: 'configure', settings: { story: 'nope' } })).toBeNull();
    expect(g.r.settings.story).toBeNull();
    expect(g.run(g.members[1]!.id, { type: 'start' })).toBe('Only the host can start');
  });

  it('carries people over from another game', () => {
    const g = lobby(4);
    const r = mysteryRoomWithPeople(g.r);
    expect(typeof r).not.toBe('string');
    expect((r as MysteryRoom).members).toHaveLength(4);
    expect((r as MysteryRoom).kind).toBe('mystery');
  });
});

describe('mystery evening', () => {
  it('runs briefing, intro, three acts, accusation, report, reveal and scores, only when the host says', () => {
    const g = started(6, 7);
    expect(g.r.cue?.id).toBe('briefing');
    // The intro waits for everyone to be ready (or the host).
    const ids = Object.keys(g.r.casting);
    for (const id of ids.slice(1)) g.run(id, { type: 'ready', ready: true });
    expect(g.r.phase).toBe('briefing');
    expect(g.view('tv').progress).toMatchObject({ ready: 5, of: 6 });
    g.run(ids[1]!, { type: 'ready', ready: false });
    expect(g.view('tv').progress.ready).toBe(4);
    g.run(ids[1]!, { type: 'ready', ready: true });
    g.run(ids[0]!, { type: 'ready', ready: true });
    expect(g.r.phase).toBe('intro');
    expect(g.view('tv').narration).toMatchObject({ key: 'intro', text: 'INTRO: Welcome to the manor.' });

    // The act timer is only shown: nothing moves on by itself.
    expect(next(g)).toBeNull();
    expect(stageOf(g.r)).toBe('act:1');
    expect(g.view('tv').actStartedAt).toBe(g.env().now);
    g.advance(3 * 60 * 60_000);
    g.tick();
    expect(stageOf(g.r)).toBe('act:1');
    expect(mysteryNextAlarm(g.r)).toBeNull();

    // A stale Next (a double tap) does nothing; only the host can move on.
    expect(g.run(g.host, { type: 'admin', action: { kind: 'next', from: 'intro' } })).toBeNull();
    expect(stageOf(g.r)).toBe('act:1');
    expect(g.run(ids.find((id) => id !== g.host)!, { type: 'admin', action: { kind: 'next', from: 'act:1' } })).toBe('Only the host can do that');
    next(g);
    next(g);
    expect(stageOf(g.r)).toBe('act:3');
    expect(g.view('tv').narration).toMatchObject({ key: 'act:3', title: 'Act 3: The storm', text: 'NARRATION-3' });
    expect(g.view('tv').chapters.map((c) => c.key)).toEqual(['intro', 'act:1', 'act:2', 'act:3']);
    next(g);
    expect(g.r.phase).toBe('accusation');
    next(g);
    expect(g.r.phase).toBe('report');
    next(g);
    expect(stageOf(g.r)).toBe('reveal:0');
    expect(g.view('tv').reveal).toMatchObject({ step: 0, total: 3, steps: ['REVEAL-1'], solution: null, secrets: null });
    next(g);
    // The host can step back in the reveal, but a stale Back does nothing.
    expect(g.run(g.host, { type: 'admin', action: { kind: 'back', from: 'reveal:0' } })).toBeNull();
    expect(g.r.revealStep).toBe(1);
    g.run(g.host, { type: 'admin', action: { kind: 'back', from: 'reveal:1' } });
    expect(g.r.revealStep).toBe(0);
    next(g);
    next(g);
    expect(g.view('tv').reveal!.steps).toEqual(['REVEAL-1', 'REVEAL-2', 'REVEAL-3']);
    next(g);
    expect(g.r.cue?.id).toBe('secrets');
    const final = g.view('tv').reveal!;
    expect(final.solution).toEqual({ killer: 'a', how: 'SOLUTION-HOW', why: 'SOLUTION-WHY' });
    expect(final.secrets!.map((c) => c.character).sort()).toEqual(['a', 'b', 'c', 'd', 'e', 'f']);
    expect(final.secrets!.find((c) => c.character === 'a')!.killer).toBe(true);
    next(g);
    expect(g.r.phase).toBe('scores');
    expect(g.view('tv').scores).toHaveLength(6);
    // Nothing past the scores.
    expect(next(g)).toBeNull();
    expect(g.r.phase).toBe('scores');
  });

  it('hands out each act its clues and directions, to the right character or its fallback', () => {
    const g = started(4, 11);
    const inbox = (c: string) => g.view(playerOf(g.r, c)!).you!.inbox.map((i) => i.text);
    // The briefing: the opening clues.
    expect(g.view('tv').evidence.map((e) => e.text)).toEqual(['PUBLIC-0']);
    expect(inbox('b')).toEqual(['PRIVATE-0-b']);
    expect(inbox('a')).toEqual([]);
    toAct(g, 1);
    expect(g.view('tv').evidence.map((e) => e.text)).toEqual(['PUBLIC-1', 'PUBLIC-0']);
    expect(inbox('c')).toEqual(['DIR-1-c', 'PRIVATE-1-c']);
    // e isn't played with 4: their clue goes to d (marked as meant for e); e's direction has no fallback and is dropped;
    // f's direction falls back to b.
    const d = g.view(playerOf(g.r, 'd')!).you!.inbox;
    expect(d.map((i) => i.text)).toEqual(['DIR-1-d', 'PRIVATE-1-e']);
    expect(d.find((i) => i.text === 'PRIVATE-1-e')!.insteadOf).toBe('Name-e');
    expect(inbox('b')).toEqual(['DIR-1-f', 'DIR-1-b', 'PRIVATE-0-b']);
    next(g);
    expect(inbox('a')).toEqual(['DIR-2-a', 'PRIVATE-2-a', 'DIR-1-a']);
    next(g);
    expect(inbox('b')[0]).toBe('KEY-3-b');
    expect(inbox('c')[0]).toBe('KEY-3-f');
    expect(g.view('tv').evidence[0]!.text).toBe('PUBLIC-3');
    // Items carry the act they came in and stable ids, newest first.
    const items = g.view(playerOf(g.r, 'c')!).you!.inbox;
    expect(items.map((i) => i.act)).toEqual([3, 2, 1, 1]);
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
    // Ids say nothing about the story (a clue's own id, like "k2", might hint that it's a key clue).
    for (const i of [...items, ...g.view('tv').evidence]) expect(i.id).toMatch(/^d\d+$/);
  });

  it('with six players, every character gets their own material and no fallbacks fire', () => {
    const g = started(6, 12);
    toAct(g, 3);
    expect(g.view(playerOf(g.r, 'e')!).you!.inbox.map((i) => i.text)).toEqual(['DIR-2-e', 'DIR-1-e', 'PRIVATE-1-e']);
    expect(g.view(playerOf(g.r, 'f')!).you!.inbox.map((i) => i.text)).toEqual(['KEY-3-f', 'DIR-2-f', 'DIR-1-f']);
    expect(g.view(playerOf(g.r, 'd')!).you!.inbox.map((i) => i.text)).not.toContain('PRIVATE-1-e');
    expect(g.r.deliveries.some((d) => d.insteadOf)).toBe(false);
  });

  it("never shows a character's private material to another phone or the TV", () => {
    for (const settings of [{ narration: 'tv' as const }, { narration: 'host' as const }, { narration: 'host' as const, hostPlays: false }]) {
      const g = started(8, 21, settings);
      const check = () => {
        const tv = JSON.stringify(g.view('tv'));
        if (g.r.phase !== 'reveal' && g.r.phase !== 'scores') expect(tv).not.toMatch(ANY_PRIVATE);
        else expect(tv).not.toMatch(/BACKSTORY|GOAL-|KNOWS-|COSTUME-|DIR-|PRIVATE-|KEY-|KILLER-TRUTH|HOSTNOTES/);
        for (const m of g.r.members) {
          const v = g.view(m.id);
          const text = JSON.stringify(v);
          const mine = g.r.casting[m.id];
          for (const [c, marker] of Object.entries(PRIVATE)) {
            // In the reveal, every character's secrets are shown to everyone, and only them.
            const shown = g.r.phase === 'reveal' || g.r.phase === 'scores' ? text.replace(/SECRET-\w-\d/g, '') : text;
            if (c !== mine) expect(shown, `${m.name} (${mine}) sees ${c}'s material in ${stageOf(g.r)}`).not.toMatch(marker);
          }
          if (mine !== 'a') expect(text).not.toMatch(g.r.phase === 'reveal' || g.r.phase === 'scores' ? /KILLER-TRUTH/ : /KILLER-TRUTH|"killer":true/);
          if (g.r.phase !== 'reveal' && g.r.phase !== 'scores') expect(text).not.toMatch(/SOLUTION-|REVEAL-/);
          // Stage notes are for a narrating host only.
          if (!(m.id === g.r.hostId && g.r.settings.narration === 'host')) expect(text).not.toMatch(/HOSTNOTES/);
          // Who has (or hasn't) accused or reported is never shown: only counts.
          if (g.r.phase !== 'scores') expect(text.match(/"accused":("|null)/g) ?? []).toHaveLength(1);
        }
      };
      check();
      for (const id of Object.keys(g.r.casting)) g.run(id, { type: 'ready', ready: true });
      while (g.r.phase !== 'scores') {
        check();
        if (g.r.phase === 'accusation') {
          for (const id of Object.keys(g.r.casting)) g.run(id, { type: 'accuse', target: g.r.casting[id] === 'b' ? 'c' : 'b' });
          check();
        }
        if (g.r.phase === 'report') {
          for (const id of Object.keys(g.r.casting)) g.run(id, { type: 'report', goals: [], secrets: [`${g.r.casting[id]}-s1`], done: true });
          check();
        }
        next(g);
      }
      check();
      // A narrating host sees their notes; the act-1 view had them.
    }
  });

  it("shows a character their whole sheet, and the killer the truth, but nobody else's", () => {
    const g = started(5, 31);
    const killer = g.view(playerOf(g.r, 'a')!).you!;
    expect(killer.part).toBe('character');
    expect(killer.sheet).toMatchObject({
      id: 'a',
      backstory: 'BACKSTORY-a',
      costume: 'COSTUME-a',
      killer: true,
      killerTruth: 'KILLER-TRUTH-a',
      knows: ['KNOWS-a'],
    });
    expect(killer.sheet!.secrets.map((s) => s.text)).toEqual(['SECRET-a-1', 'SECRET-a-2']);
    expect(killer.sheet!.goals.map((s) => s.points)).toEqual([2, 1]);
    const b = g.view(playerOf(g.r, 'b')!).you!.sheet!;
    expect(b.killer).toBe(false);
    expect(b.killerTruth).toBeNull();
    // The cast list: names, roles, public bios and who plays them, for everyone.
    const cast = g.view('tv').cast;
    expect(cast.map((c) => c.id)).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(Object.keys(cast[0]!).sort()).toEqual(['id', 'name', 'player', 'playerName', 'pronouns', 'publicBio', 'role']);
  });

  it("gives the host's script the narration, the act's public clues and (when the host reads) the stage notes", () => {
    const g = started(5, 41, { narration: 'host' });
    expect(g.view(g.host).you!.script).toMatchObject({ passage: null, next: 'Start the intro' });
    toAct(g, 1);
    const script = g.view(g.host).you!.script!;
    expect(script).toMatchObject({ passage: { text: 'NARRATION-1' }, notes: 'HOSTNOTES-1', clues: ['PUBLIC-1'], next: 'Start act 2' });
    // Nobody else gets a script.
    expect(g.view(g.members[1]!.id).you!.script).toBeNull();
    // With the TV narrating, the host still gets the controls and the text, but no stage notes.
    g.run(g.host, { type: 'configure', settings: { narration: 'tv' } });
    expect(g.view(g.host).you!.script!.notes).toBeNull();
    expect(g.run(g.host, { type: 'configure', settings: { story: null } })).toBe('The story has started');
  });

  it('takes a secret accusation from everyone, killer included, and only counts go out', () => {
    const g = started(7, 51);
    toAct(g, 3);
    const accuse = (id: string, target: string) => g.run(id, { type: 'accuse', target });
    const killer = playerOf(g.r, 'a')!;
    const detective = Object.keys(g.r.casting).find((id) => g.r.casting[id] === DETECTIVE)!;
    expect(accuse(killer, 'b')).toBe('The accusation is closed');
    next(g);
    expect(accuse(killer, 'a')).toBe("You can't accuse yourself");
    expect(accuse(killer, 'zz')).toBe('Pick one of the characters');
    expect(accuse(killer, DETECTIVE)).toBe('Pick one of the characters');
    expect(accuse(killer, 'b')).toBeNull();
    expect(accuse(detective, 'a')).toBeNull();
    // Changing your mind is fine until the host closes it.
    expect(accuse(detective, 'c')).toBeNull();
    expect(accuse(detective, 'a')).toBeNull();
    expect(g.view('tv').progress).toMatchObject({ accused: 2, of: 7 });
    expect(g.view(killer).you!.accused).toBe('b');
    expect(g.view(detective).you!.accused).toBe('a');
    // Everyone accusing doesn't close it: the host does.
    for (const id of Object.keys(g.r.casting)) if (!g.r.accusations[id]) accuse(id, g.r.casting[id] === 'b' ? 'c' : 'b');
    expect(g.r.phase).toBe('accusation');
    next(g);
    expect(accuse(detective, 'b')).toBe('The accusation is closed');
    expect(g.r.accusations[detective]).toBe('a');
  });

  it('takes an honest report of goals and secrets, only from characters, only ids from their own sheet', () => {
    const g = started(7, 61);
    toAct(g, 3);
    next(g);
    const b = playerOf(g.r, 'b')!;
    const detective = Object.keys(g.r.casting).find((id) => g.r.casting[id] === DETECTIVE)!;
    expect(g.run(b, { type: 'report', goals: ['b-g1'], secrets: [], done: true })).toBe('Not now');
    next(g);
    expect(g.run(b, { type: 'report', goals: ['b-g1', 'a-g1', 'b-g2'], secrets: ['b-s2', 'c-s1'], done: false })).toBeNull();
    expect(g.r.reports[b]).toEqual({ goals: ['b-g1', 'b-g2'], secrets: ['b-s2'], done: false });
    expect(g.view('tv').progress.reported).toBe(0);
    g.run(b, { type: 'report', goals: ['b-g1'], secrets: ['b-s2'], done: true });
    expect(g.view('tv').progress).toMatchObject({ reported: 1, characters: 6 });
    expect(g.run(detective, { type: 'report', goals: [], secrets: [], done: true })).toBe('Only characters report goals and secrets');
  });

  it('scores +3 for naming the killer, goals, kept secrets and +5 for a killer who mostly got away', () => {
    const play = (accusers: number) => {
      const g = started(6, 71);
      toAct(g, 3);
      next(g);
      const killer = playerOf(g.r, 'a')!;
      const others = Object.keys(g.r.casting).filter((id) => id !== killer);
      others.forEach((id, i) => g.run(id, { type: 'accuse', target: i < accusers ? 'a' : g.r.casting[id] === 'b' ? 'c' : 'b' }));
      g.run(killer, { type: 'accuse', target: 'b' });
      next(g);
      g.run(killer, { type: 'report', goals: ['a-g1'], secrets: ['a-s1', 'a-s2'], done: true });
      const b = playerOf(g.r, 'b')!;
      g.run(b, { type: 'report', goals: ['b-g1', 'b-g2'], secrets: ['b-s2'], done: true });
      while (g.r.phase !== 'scores') next(g);
      return { g, killer, b, scores: g.view('tv').scores! };
    };
    // 2 of 5 accused the killer: fewer than half, so the killer escapes.
    {
      const { killer, b, scores, g } = play(2);
      const k = scores.find((s) => s.player === killer)!;
      expect(k).toMatchObject({ accusation: 0, goals: 2, secrets: 3, escape: 5, total: 10, partName: 'Name-a', accusedName: 'Name-b' });
      const bRow = scores.find((s) => s.player === b)!;
      expect(bRow.goals).toBe(3);
      expect(bRow.secrets).toBe(1);
      const right = scores.filter((s) => s.accused === 'a');
      expect(right).toHaveLength(2);
      for (const s of right) expect(s.accusation).toBe(3);
      expect(scores[0]!.total).toBeGreaterThanOrEqual(scores.at(-1)!.total);
      // Secrets in the reveal show what each player reported.
      const secrets = g.view('tv').reveal!.secrets!.find((c) => c.character === 'b')!.secrets;
      expect(secrets.map((s) => s.kept)).toEqual([false, true]);
    }
    // 3 of 5: not fewer than half.
    expect(play(3).scores.find((s) => s.part === 'a')!.escape).toBe(0);
  });
});

describe('mystery people', () => {
  /** A started game of `players` (fixture story) whose host doesn't play any of `characters`. */
  function startedWithout(players: number, characters: string[], seed: number, settings: Partial<mystery.MysterySettings> = {}) {
    for (let tries = 0; tries < 40; tries++) {
      const g = started(players, seed + tries, settings);
      if (!characters.some((c) => playerOf(g.r, c) === g.host)) return g;
    }
    throw new Error('no seed casts the host elsewhere');
  }
  const kick = (g: Game, player: string) => g.run(g.host, { type: 'admin', action: { kind: 'kick', player } });
  const member = (g: Game, id: string) => g.r.members.find((m) => m.id === id)!;
  /** Nothing private in a view, for someone out of the story before the reveal. */
  const nothingPrivate = (g: Game, id: string) => {
    const { evidence, ...v } = g.view(id);
    expect(v.you!.sheet).toBeNull();
    expect(v.you!.inbox).toEqual([]);
    expect(v.you!.part).toBe('none');
    expect(v.you!.out).not.toBeNull();
    expect(JSON.stringify(v)).not.toMatch(ANY_PRIVATE);
    // The evidence board is the same for everyone (a key clue with nowhere else to go can be on it).
    expect(evidence).toEqual(g.view('tv').evidence);
  };

  it('has no rejoin codes', () => {
    const g = started(4, 71);
    expect('rejoinCodes' in g.r).toBe(false);
    expect('rejoinCodes' in g.view(g.host)).toBe(false);
    expect('useMysteryRejoinCode' in mystery).toBe(false);
    expect(g.run(g.host, { type: 'admin', action: { kind: 'rejoinCode', player: g.members[1]!.id } as unknown as mystery.MysteryAdmin })).toBe('Not now');
  });

  it('keeps an offline player their character, with no absence timer, and waits for them', () => {
    const g = startedWithout(5, ['c'], 81);
    const c = playerOf(g.r, 'c')!;
    setMysteryConnected(g.r, c, false, g.env().now);
    // The host is told, and nobody else; the briefing waits for them however long they're gone.
    expect(mysteryOffline(g.r)).toEqual([{ id: c, name: member(g, c).name, since: g.env().now }]);
    for (const id of Object.keys(g.r.casting)) if (id !== c) g.run(id, { type: 'ready', ready: true });
    expect(mysteryNextAlarm(g.r)).toBeNull();
    g.advance(10 * 60_000);
    g.tick();
    expect(member(g, c).absent).toBe(false);
    expect(g.r.phase).toBe('briefing');
    expect(g.view('tv').progress).toMatchObject({ ready: 4, of: 5 });
    // The host's Next still moves on.
    next(g);
    next(g);
    next(g);
    expect(stageOf(g.r)).toBe('act:2');
    expect(g.r.casting[c]).toBe('c');
    expect(g.view('tv').cast.find((x) => x.id === 'c')!.player).toBe(c);
    // The accusation and the report count them as still to come.
    next(g);
    next(g);
    expect(g.r.phase).toBe('accusation');
    for (const id of Object.keys(g.r.casting)) if (id !== c) g.run(id, { type: 'accuse', target: g.r.casting[id] === 'b' ? 'd' : 'b' });
    expect(g.view('tv').progress).toMatchObject({ accused: 4, of: 5 });
    // Back again (the saved token reconnects): same character, and the items are waiting; the notice goes.
    setMysteryConnected(g.r, c, true, g.env().now);
    expect(mysteryOffline(g.r)).toEqual([]);
    const v = g.view(c).you!;
    expect(v.out).toBeNull();
    expect(v.sheet!.id).toBe('c');
    expect(v.inbox.map((i) => i.text)).toEqual(expect.arrayContaining(['DIR-2-c', 'DIR-1-c', 'PRIVATE-1-c']));
    expect(g.run(c, { type: 'accuse', target: 'a' })).toBeNull();
    expect(g.view('tv').progress).toMatchObject({ accused: 5, of: 5 });
    // At the reveal, phones are locked while everyone watches the TV: no notice.
    next(g);
    next(g);
    setMysteryConnected(g.r, c, false, g.env().now);
    expect(mysteryOffline(g.r)).toEqual([]);
  });

  it("doesn't tell the host about their own phone, a narrating host, or anyone out of the story", () => {
    const g = startedWithout(5, ['b'], 85, { narration: 'host', hostPlays: false });
    const b = playerOf(g.r, 'b')!;
    kick(g, b);
    setMysteryConnected(g.r, b, false, g.env().now);
    setMysteryConnected(g.r, g.host, false, g.env().now);
    expect(mysteryOffline(g.r)).toEqual([]);
    expect(mysteryOffline(lobby(4).r)).toEqual([]);
  });

  it("kicks a player out of the story: their character goes unplayed and its clues, already delivered too, go to fallbacks", () => {
    const g = startedWithout(6, ['e'], 91);
    toAct(g, 1);
    const e = playerOf(g.r, 'e')!;
    const d = playerOf(g.r, 'd')!;
    const other = g.members.find((m) => m.id !== g.host && m.id !== e)!.id;
    expect(g.view(e).you!.inbox.map((i) => i.text)).toEqual(['DIR-1-e', 'PRIVATE-1-e']);
    expect(g.run(other, { type: 'admin', action: { kind: 'kick', player: e } })).toBe('Only the host can do that');
    expect(kick(g, e)).toBeNull();
    // Out, but their phone stays connected, watching with nothing private.
    expect(member(g, e)).toMatchObject({ absent: true, out: 'kicked', connected: true });
    expect(g.view(e).you!.out).toBe('kicked');
    nothingPrivate(g, e);
    // Nobody else is given the character, and the cast list shows it unplayed.
    expect(Object.values(g.r.casting).filter((x) => x === 'e')).toHaveLength(1);
    expect(g.view('tv').cast.find((x) => x.id === 'e')!.player).toBeNull();
    expect(g.view('tv').players.find((p) => p.id === e)).toMatchObject({ part: null, absent: true, out: 'kicked' });
    // The clue e already had goes on to its fallback, d, marked as meant for e.
    const handed = g.view(d).you!.inbox.find((i) => i.text === 'PRIVATE-1-e')!;
    expect(handed.insteadOf).toBe('Name-e');
    // Their phone coming back (or a reconnect) doesn't put them back in the story.
    setMysteryConnected(g.r, e, false, g.env().now);
    setMysteryConnected(g.r, e, true, g.env().now);
    expect(member(g, e).absent).toBe(true);
    nothingPrivate(g, e);
    // They can't act in the story.
    for (const cmd of [{ type: 'ready', ready: true }, { type: 'accuse', target: 'a' }, { type: 'report', goals: [], secrets: [], done: true }] as Command[]) {
      expect(g.run(e, cmd)).toBe("You're not in this game");
    }
    // Kicking them again hands nothing on twice.
    const count = g.r.deliveries.length;
    expect(kick(g, e)).toBeNull();
    expect(g.r.deliveries).toHaveLength(count);
    // The next lobby has them back in.
    while (g.r.phase !== 'scores') next(g);
    expect(g.view('tv').scores!.map((s) => s.player)).not.toContain(e);
    g.run(g.host, { type: 'admin', action: { kind: 'newGame' } });
    expect(member(g, e)).toMatchObject({ absent: false });
    expect(member(g, e).out).toBeUndefined();
    expect(e in g.r.casting).toBe(true);
  });

  it("puts an unplayed character's key clue with no fallback on the public board, now or when it arrives", () => {
    // Dropped in act 2: act 3's key clue for b has nowhere to go but the board.
    let g = startedWithout(4, ['b'], 101);
    toAct(g, 2);
    kick(g, playerOf(g.r, 'b')!);
    next(g);
    expect(g.view('tv').evidence.map((e) => e.text)).toContain('KEY-3-b');
    // Dropped after act 3's clues arrived: the one b already had goes on the board; f's goes to its fallback, c.
    g = startedWithout(6, ['b', 'f'], 111);
    toAct(g, 3);
    const b = playerOf(g.r, 'b')!;
    const f = playerOf(g.r, 'f')!;
    const c = playerOf(g.r, 'c')!;
    expect(g.view('tv').evidence.map((e) => e.text)).not.toContain('KEY-3-b');
    kick(g, b);
    expect(g.view('tv').evidence.map((e) => e.text)).toContain('KEY-3-b');
    kick(g, f);
    expect(g.view(c).you!.inbox.find((i) => i.text === 'KEY-3-f')!.insteadOf).toBe('Name-f');
    nothingPrivate(g, b);
    nothingPrivate(g, f);
  });

  it('a player who leaves mid-story is out like a kick: character unplayed, phones closed, back by name to watch', () => {
    const g = startedWithout(6, ['e'], 121);
    toAct(g, 1);
    const e = playerOf(g.r, 'e')!;
    const d = playerOf(g.r, 'd')!;
    const token = member(g, e).token;
    expect(g.run(e, { type: 'leave' })).toBeNull();
    // Every phone on the seat is closed (a new token), and the character's clue goes on.
    expect(member(g, e)).toMatchObject({ absent: true, out: 'left', connected: false });
    expect(member(g, e).token).not.toBe(token);
    expect(g.view(d).you!.inbox.map((i) => i.text)).toContain('PRIVATE-1-e');
    expect(g.view('tv').cast.find((x) => x.id === 'e')!.player).toBeNull();
    // Offline but out: not something the host waits for.
    expect(mysteryOffline(g.r)).toEqual([]);
    // Back by name (the server seats the phone): they watch, with nothing private.
    setMysteryConnected(g.r, e, true, g.env().now);
    expect(g.view(e).you!.out).toBe('left');
    nothingPrivate(g, e);
    expect(g.run(e, { type: 'ready', ready: true })).toBe("You're not in this game");
    // Their accusation wouldn't count either; they're in the next lobby.
    while (g.r.phase !== 'scores') next(g);
    g.run(g.host, { type: 'admin', action: { kind: 'newGame' } });
    expect(g.r.members.map((m) => m.id)).toContain(e);
    expect(member(g, e).absent).toBe(false);
  });

  it("doesn't carry someone who left and never came back into the next lobby", () => {
    const g = started(6, 131);
    toAct(g, 2);
    const away = g.members.find((m) => m.id !== g.host)!.id;
    g.run(away, { type: 'leave' });
    expect(g.run(g.host, { type: 'admin', action: { kind: 'newGame' } })).toBeNull();
    expect(g.r.phase).toBe('lobby');
    expect(g.r.members.map((m) => m.id)).not.toContain(away);
    expect(Object.keys(g.r.casting)).toHaveLength(5);
    expect(g.r.deliveries).toEqual([]);
    expect(g.r.settings.story).toBe('fixture');
    expect(g.run(g.host, { type: 'start' })).toBeNull();
  });

  it('bans a player: out of the story, every way back refused until unbanned, and not in the next lobby', () => {
    const g = startedWithout(6, ['e'], 141);
    toAct(g, 1);
    const e = playerOf(g.r, 'e')!;
    const m = member(g, e);
    m.phone = 'phone-of-e';
    const token = m.token;
    expect(g.run(g.host, { type: 'admin', action: { kind: 'ban', player: e } })).toBeNull();
    expect(m).toMatchObject({ absent: true, out: 'banned', connected: false });
    expect(m.token).not.toBe(token);
    expect(g.view(playerOf(g.r, 'd')!).you!.inbox.map((i) => i.text)).toContain('PRIVATE-1-e');
    nothingPrivate(g, e);
    // Their name, phone and old token are all refused.
    expect(isBanned(g.r, { name: m.name.toUpperCase() })).toBe(true);
    expect(isBanned(g.r, { phone: 'phone-of-e' })).toBe(true);
    expect(isBanned(g.r, { token })).toBe(true);
    expect(joinMystery(g.r, ` ${m.name} `, g.env(), LIBRARY)).toBe(BANNED_MESSAGE);
    expect(bannedList(g.r)).toEqual([{ id: e, name: m.name }]);
    // Unbanned, they're simply out of this story, and back for the next one.
    expect(g.run(g.host, { type: 'admin', action: { kind: 'unban', player: e } })).toBeNull();
    expect(bannedList(g.r)).toEqual([]);
    expect(m.out).toBe('kicked');
    setMysteryConnected(g.r, e, true, g.env().now);
    nothingPrivate(g, e);
    // Banned again and left banned, they're not in the next lobby.
    g.run(g.host, { type: 'admin', action: { kind: 'ban', player: e } });
    while (g.r.phase !== 'scores') next(g);
    g.run(g.host, { type: 'admin', action: { kind: 'newGame' } });
    expect(g.r.members.map((x) => x.id)).not.toContain(e);
  });

  it('in the lobby, a kick removes someone (who can join again) and a ban keeps them out', () => {
    const g = lobby(5, 151);
    const p1 = g.members[1]!;
    expect(kick(g, p1.id)).toBeNull();
    expect(g.r.members.map((m) => m.id)).not.toContain(p1.id);
    expect(p1.id in g.r.casting).toBe(false);
    expect(Object.keys(g.r.casting)).toHaveLength(4);
    const again = joinMystery(g.r, p1.name, g.env(), LIBRARY) as Member;
    expect(typeof again).toBe('object');
    expect(Object.keys(g.r.casting)).toHaveLength(5);
    expect(g.run(g.host, { type: 'admin', action: { kind: 'ban', player: again.id } })).toBeNull();
    expect(g.r.members.map((m) => m.id)).not.toContain(again.id);
    expect(joinMystery(g.r, p1.name, g.env(), LIBRARY)).toBe(BANNED_MESSAGE);
    expect(kick(g, g.host)).toBe("You can't remove yourself");
  });

  it("never shows anyone out of the story a sheet, an inbox, the truth card or the host's notes", () => {
    for (const settings of [{ narration: 'tv' as const }, { narration: 'host' as const }]) {
      const g = startedWithout(6, ['a', 'b', 'e'], 161, settings);
      toAct(g, 1);
      const [a, b, e] = [playerOf(g.r, 'a')!, playerOf(g.r, 'b')!, playerOf(g.r, 'e')!];
      kick(g, a);
      g.run(b, { type: 'leave' });
      setMysteryConnected(g.r, b, true, g.env().now);
      g.run(g.host, { type: 'admin', action: { kind: 'ban', player: e } });
      while (g.r.phase === 'act' || g.r.phase === 'accusation' || g.r.phase === 'report') {
        for (const id of [a, b, e]) {
          nothingPrivate(g, id);
          // The killer's player, out of the story, isn't told so.
          expect(JSON.stringify(g.view(id))).not.toMatch(/"killer":true|KILLER-TRUTH/);
        }
        next(g);
      }
      // From the reveal on, everything they see is what everyone sees.
      for (const id of [a, b, e]) {
        const v = g.view(id);
        expect(v.you!.sheet).toBeNull();
        expect(v.you!.inbox).toEqual([]);
        expect(JSON.stringify(v)).not.toMatch(/BACKSTORY|GOAL-|KNOWS-|COSTUME-|DIR-|PRIVATE-|KILLER-TRUTH|HOSTNOTES/);
      }
    }
  });

  it("doesn't score anyone dropped from the story, or count their accusation", () => {
    const g = startedWithout(5, ['b', 'c'], 171);
    toAct(g, 3);
    next(g);
    expect(g.r.phase).toBe('accusation');
    const ids = Object.keys(g.r.casting);
    // Two of the four others name the killer: not fewer than half, so the killer doesn't get away...
    const others = ids.filter((id) => g.r.casting[id] !== 'a');
    const b = playerOf(g.r, 'b')!;
    const c = playerOf(g.r, 'c')!;
    for (const id of others) g.run(id, { type: 'accuse', target: id === b || id === c ? 'a' : 'b' });
    g.run(playerOf(g.r, 'a')!, { type: 'accuse', target: 'b' });
    // ...until one of them is taken out: then one of three did, and the killer gets away.
    kick(g, c);
    expect(g.view('tv').progress).toMatchObject({ accused: 4, of: 4 });
    while (g.r.phase !== 'scores') next(g);
    const scores = g.view('tv').scores!;
    expect(scores.map((s) => s.player)).not.toContain(c);
    expect(scores.find((s) => s.part === 'a')!.escape).toBe(5);
  });

  it('keeps someone taken out at the reveal in its results, with nothing private on their phone', () => {
    const g = startedWithout(5, ['b'], 181);
    toAct(g, 3);
    while (g.r.phase !== 'reveal') next(g);
    const b = playerOf(g.r, 'b')!;
    kick(g, b);
    expect(g.view(b).you!.sheet).toBeNull();
    expect(g.view(b).you!.out).toBe('kicked');
    while ((g.r.phase as string) !== 'scores') next(g);
    expect(g.view('tv').scores!.map((s) => s.player)).toContain(b);
    expect(g.view('tv').cast.find((c) => c.id === 'b')!.player).toBe(b);
  });

  it("doesn't mark locked phones away at the reveal, so another story keeps everyone", () => {
    const g = started(5, 121);
    toAct(g, 1);
    for (let i = 0; i < 10 && g.r.phase !== 'reveal'; i++) next(g);
    expect(g.r.phase).toBe('reveal');
    for (const m of g.r.members) if (m.id !== g.host) setMysteryConnected(g.r, m.id, false, g.env().now);
    expect(mysteryNextAlarm(g.r)).toBeNull();
    g.advance(120_000);
    g.tick();
    expect(g.r.members.every((m) => !m.absent)).toBe(true);
    while (g.r.phase !== 'scores') expect(next(g)).toBeNull();
    expect(g.run(g.host, { type: 'admin', action: { kind: 'newGame' } })).toBeNull();
    expect(g.r.members).toHaveLength(5);
  });

  it('casts a latecomer as a detective while the story is played, and lets one who comes after the accusation watch', () => {
    const g = started(4, 111);
    toAct(g, 2);
    const late = joinMystery(g.r, 'Late', g.env(), LIBRARY) as Member;
    expect(g.r.casting[late.id]).toBe(DETECTIVE);
    const v = g.view(late.id).you!;
    expect(v.part).toBe('detective');
    expect(v.out).toBeNull();
    expect(v.sheet).toBeNull();
    expect(g.view(late.id).story!.detective).toEqual({ name: 'Inspector', brief: 'Solve it.' });
    expect(JSON.stringify(g.view(late.id))).not.toMatch(ANY_PRIVATE);
    // A detective is in the story: the host hears if their phone drops.
    setMysteryConnected(g.r, late.id, false, g.env().now);
    expect(mysteryOffline(g.r).map((p) => p.id)).toEqual([late.id]);
    while (g.r.phase !== 'report') next(g);
    const later = joinMystery(g.r, 'Later', g.env(), LIBRARY) as Member;
    expect(later.id in g.r.casting).toBe(false);
    expect(g.view(later.id).you).toMatchObject({ out: 'watching', part: 'none' });
    while ((g.r.phase as string) !== 'scores') next(g);
    expect(g.view('tv').scores!.map((s) => s.player)).not.toContain(later.id);
    g.run(g.host, { type: 'admin', action: { kind: 'newGame' } });
    expect(g.r.members.find((m) => m.id === later.id)!.absent).toBe(false);
    expect(later.id in g.r.casting).toBe(true);
  });

  it('hands the host over like the other games, and gives it back when the chosen host returns', () => {
    const g = started(5, 121);
    const successor = g.members[2]!.id;
    expect(g.run(g.host, { type: 'leave', successor })).toBeNull();
    expect(g.r.hostId).toBe(successor);
    // A host whose phone drops is replaced after the grace period by the next one here...
    setMysteryConnected(g.r, successor, false, g.env().now);
    expect(mysteryNextAlarm(g.r)).toBe(g.env().now + 60_000);
    g.advance(60_000);
    g.tick();
    expect(g.r.hostId).toBe(g.members[3]!.id);
    // ...and gets the room back on returning.
    setMysteryConnected(g.r, successor, true, g.env().now);
    expect(g.r.hostId).toBe(successor);
    expect(g.run(successor, { type: 'admin', action: { kind: 'transferHost', player: g.members[4]!.id } })).toBeNull();
    expect(g.r.hostId).toBe(g.members[4]!.id);
    // Not to someone out of the story.
    expect(g.run(g.members[4]!.id, { type: 'admin', action: { kind: 'transferHost', player: g.host } })).toBeNull();
    expect(g.r.hostId).toBe(g.members[4]!.id);
  });

  it('with a host who only narrates, whoever takes over as host narrates', () => {
    // In the lobby: a stand-in host narrates and the casting is redrawn around them; the chosen host, back, narrates again.
    const g = lobby(6, 191, { narration: 'host', hostPlays: false });
    expect(g.host in g.r.casting).toBe(false);
    setMysteryConnected(g.r, g.host, false, g.env().now);
    g.advance(60_000);
    g.tick();
    const standIn = g.r.hostId!;
    expect(standIn).not.toBe(g.host);
    expect(standIn in g.r.casting).toBe(false);
    expect(g.host in g.r.casting).toBe(true);
    expect(Object.keys(g.r.casting)).toHaveLength(5);
    // (The tests pass their own story library; the server uses the default one.)
    setMysteryConnected(g.r, g.host, true, g.env().now, g.env().random, LIBRARY);
    expect(g.r.hostId).toBe(g.host);
    expect(g.host in g.r.casting).toBe(false);
    expect(standIn in g.r.casting).toBe(true);
    // Mid-story: the narrator leaves; their successor gets the script (and keeps their own part).
    expect(g.run(g.host, { type: 'start' })).toBeNull();
    toAct(g, 1);
    const successor = Object.keys(g.r.casting)[0]!;
    const part = g.r.casting[successor];
    expect(g.view(successor).you!.script).toBeNull();
    g.run(g.host, { type: 'leave', successor });
    expect(g.r.hostId).toBe(successor);
    const v = g.view(successor).you!;
    expect(v.script!.passage!.key).toBe('act:1');
    expect(v.script!.notes).toBe('HOSTNOTES-1');
    expect(g.r.casting[successor]).toBe(part);
    expect(g.view(g.host).you!.script).toBeNull();
  });

  it("lets someone out of the story host only while nobody in it is here, and they can still set the narration", () => {
    const g = started(5);
    toAct(g, 1);
    const k = g.members[4]!.id;
    expect(g.run(g.host, { type: 'admin', action: { kind: 'kick', player: k } })).toBeNull();
    // Every phone in the story goes quiet, and the host leaves without naming anyone.
    for (const m of g.members.slice(1, 4)) setMysteryConnected(g.r, m.id, false, 0);
    expect(g.run(g.host, { type: 'leave' })).toBeNull();
    expect(g.r.hostId).toBeNull();
    setMysteryConnected(g.r, k, false, 0);
    setMysteryConnected(g.r, k, true, 0);
    expect(g.r.hostId).toBe(k);
    // Hosting, they can run the evening, narration included, though they don't play in it.
    expect(g.run(k, { type: 'configure', settings: { narration: 'host' } })).toBeNull();
    expect(g.r.settings.narration).toBe('host');
    expect(g.run(k, { type: 'ready', ready: true })).toBe("You're not in this game");
    // Someone in the story is back: the room is theirs.
    setMysteryConnected(g.r, g.members[2]!.id, true, 0);
    g.tick();
    expect(g.r.hostId).toBe(g.members[2]!.id);
  });

  it('lets a phone marked away by the old absence timer back in (rooms saved before it went)', () => {
    const g = started(5);
    toAct(g, 1);
    const m = g.r.members[3]!;
    m.absent = true; // as the old timer left it, with no reason
    setMysteryConnected(g.r, m.id, false, 0);
    setMysteryConnected(g.r, m.id, true, 0);
    expect(m.absent).toBe(false);
  });

  it('carries the room options and bans into another game and back', () => {
    const g = lobby(4, 201);
    g.r.rejoinByName = false;
    const p1 = g.members[1]!;
    g.run(g.host, { type: 'admin', action: { kind: 'ban', player: p1.id } });
    const r = mysteryRoomWithPeople(g.r) as MysteryRoom;
    expect(r.rejoinByName).toBe(false);
    expect(bannedList(r)).toEqual([{ id: p1.id, name: p1.name }]);
    expect(r.ownerId).toBe(g.host);
  });

  it('ignores stale and out-of-place commands', () => {
    const g = started(4, 141);
    const someone = g.members[1]!.id;
    expect(g.run(someone, { type: 'accuse', target: 'a' })).toBe('The accusation is closed');
    expect(g.run(someone, { type: 'report', goals: [], secrets: [], done: true })).toBe('Not now');
    expect(g.run(g.host, { type: 'admin', action: { kind: 'back', from: 'briefing' } })).toBeNull();
    expect(g.run(g.host, { type: 'admin', action: { kind: 'next', from: 'act:1' } })).toBeNull();
    expect(g.r.phase).toBe('briefing');
    expect(g.run(g.host, { type: 'start' })).toBe('Already started');
    expect(g.run(someone, { type: 'join', name: 'x' })).toBe('Already joined');
    expect(g.run(someone, { type: 'nonsense' } as unknown as Command)).toBe('Not now');
    // The act timer can change at any time; it's only a display.
    expect(g.run(g.host, { type: 'configure', settings: { actMinutes: 99 } })).toBeNull();
    expect(g.r.settings.actMinutes).toBe(60);
    // Ready outside the briefing does nothing.
    toAct(g, 1);
    const before = [...g.r.ready];
    g.run(someone, { type: 'ready', ready: false });
    expect(g.r.ready).toEqual(before);
  });
});

describe('mystery fixture', () => {
  it('passes the story checker', () => {
    expect(checkStory(FIXTURE)).toEqual([]);
  });
});
