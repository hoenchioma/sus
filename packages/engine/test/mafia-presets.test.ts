import { describe, expect, it } from 'vitest';
import {
  apply,
  balance,
  bandOf,
  callDeadRoles,
  createRoom,
  effectiveRules,
  gameState,
  join,
  mafiaBot,
  presetOf,
  presetSetup,
  PRESETS,
  resolveMafiaRules,
  ROLES,
  RULE_DEFS,
  rulesForNewCount,
  score,
  setupProblems,
  suggestedRoles,
  suggestedRules,
  tick,
  viewFor,
  DUSK_MS,
  type Command,
  type Env,
  type Member,
  type PresetId,
  type Room,
  type RoleId,
} from '../src';

let ids = 0;
const env = (now = 0, random = () => 0.42): Env => ({ now, random, id: () => `id${++ids}` });
const total = (c: Partial<Record<RoleId, number>>) => Object.values(c).reduce((a, b) => a + (b ?? 0), 0);

/** The group's 12-player setup with one Mafia member fewer (a Villager instead): the core of the suggestions at 10–14. */
const PLAYED_12 = { godfather: 1, mafia: 1, serialKiller: 1, detective: 1, doctor: 1, lover: 1, villager: 6 };
const PLAYED_RULES = { loverDayDeath: true, skProtectable: false, votesNeeded: 'half', tieBreak: 'random' };
const CORE = { godfather: 1, mafia: 1, serialKiller: 1, detective: 1, doctor: 1, lover: 1 };
const TOWN = { bodyguard: 1, vigilante: 1, mayor: 1 };

describe('suggested setups', () => {
  it("builds on the group's setup at 12, with one Mafia member fewer, more roles and its house rules", () => {
    expect(suggestedRoles(12)).toEqual({ ...CORE, ...TOWN, jester: 1, villager: 2 });
    expect(suggestedRules(12)).toMatchObject({ ...PLAYED_RULES, noKillNight1: false, jesterEnds: false });
    // 13 is 12 with one more Villager.
    expect(suggestedRoles(13)).toEqual({ ...suggestedRoles(12), villager: 3 });
  });

  it('only ever adds a card as the count grows, one per player, and each rule switches at most once', () => {
    for (const preset of [undefined, 'classic', 'ghosts', 'fewerDeaths', 'beginner', 'hidden'] as const) {
      const switches: Record<string, number> = {};
      for (let n = 5; n < 20; n++) {
        const [now, next] = [suggestedRoles(n, preset), suggestedRoles(n + 1, preset)];
        expect(total(now)).toBe(n);
        expect(total(next)).toBe(n + 1);
        // Every role, Villagers included: never fewer at n + 1 than at n.
        for (const role of Object.keys(now) as RoleId[]) expect(next[role] ?? 0, `${preset ?? 'no preset'}: ${role} at ${n + 1}`).toBeGreaterThanOrEqual(now[role]!);
        const [rulesNow, rulesNext] = [suggestedRules(n, preset), suggestedRules(n + 1, preset)];
        for (const id of new Set([...Object.keys(rulesNow), ...Object.keys(rulesNext)])) {
          if ((rulesNow as Record<string, unknown>)[id] !== (rulesNext as Record<string, unknown>)[id]) switches[id] = (switches[id] ?? 0) + 1;
        }
        // A suggested Jester wins without ending the game.
        if (next.jester) expect(rulesNext.jesterEnds).toBe(false);
      }
      for (const [id, count] of Object.entries(switches)) expect(count, `${preset ?? 'no preset'}: ${id}`).toBeLessThanOrEqual(1);
    }
  });

  it('keeps the whole core from 10 on, in Classic and the presets', () => {
    for (let n = 10; n <= 20; n++) {
      for (const preset of [undefined, 'ghosts', 'fewerDeaths'] as const) {
        for (const role of Object.keys(CORE) as RoleId[]) expect(suggestedRoles(n, preset)[role]).toBeGreaterThanOrEqual(1);
      }
      expect(suggestedRules(n)).toMatchObject(PLAYED_RULES);
    }
  });

  it('builds up to it from 5: the Serial Killer at 6, the Mafia member at 10, the house rules from 8, no kills on night 1 from 14', () => {
    expect(suggestedRoles(5)).toEqual({ godfather: 1, doctor: 1, lover: 1, vigilante: 1, villager: 1 });
    expect(suggestedRoles(6)).toEqual({ ...suggestedRoles(5), serialKiller: 1 });
    expect(suggestedRoles(9)).toEqual({ ...suggestedRoles(6), detective: 1, jester: 1, bodyguard: 1 });
    expect(suggestedRoles(10)).toEqual({ ...suggestedRoles(9), mafia: 1 });
    expect(suggestedRoles(11)).toEqual({ ...CORE, ...TOWN, jester: 1, villager: 1 });
    expect(suggestedRoles(14)).toEqual({ ...suggestedRoles(13), mafia: 2 });
    expect(suggestedRoles(15)).toEqual({ ...suggestedRoles(14), villager: 4 });
    expect(suggestedRoles(17)).toEqual({ ...suggestedRoles(15), villager: 6 });
    expect([7, 8].map((n) => suggestedRules(n).votesNeeded)).toEqual(['majority', 'half']);
    expect([13, 14].map((n) => suggestedRules(n).noKillNight1)).toEqual([false, true]);
    expect(suggestedRules(7)).toMatchObject({ loverDayDeath: false, skProtectable: true, votesNeeded: 'majority', tieBreak: 'bothDie', noKillNight1: false, jesterEnds: true });
    expect(rulesForNewCount(suggestedRules(12), 12, 7)).toMatchObject({ jesterEnds: true, tieBreak: 'bothDie' });
  });

  it('gives every preset a valid setup of the right size at every count', () => {
    for (const preset of Object.keys(PRESETS) as PresetId[]) {
      for (let n = 5; n <= 20; n++) {
        const { counts, rules } = presetSetup(preset, n);
        expect(total(counts)).toBe(n);
        expect(setupProblems(counts)).toEqual([]);
        // Every rule a preset sets is a real rule with a real option.
        for (const [id, value] of Object.entries(rules)) {
          expect(RULE_DEFS.find((d) => d.id === id)?.options.some((o) => o.value === value)).toBe(true);
        }
      }
    }
  });

  it('updates the lobby to the preset when the player count changes', () => {
    const room = createRoom('ABCD', 0);
    const members = Array.from({ length: 11 }, (_, i) => join(room, `p${i}`, env()) as Member);
    expect(apply(room, members[0]!.id, { type: 'configure', settings: { preset: 'fewerDeaths', ...presetSetup('fewerDeaths', 11) } }, env())).toBeNull();
    join(room, 'p11', env());
    expect(room.settings.counts).toEqual(suggestedRoles(12, 'fewerDeaths'));
    expect(room.settings.counts.bodyguard).toBe(1);
    expect(effectiveRules(room.settings.rules, room.settings.counts, 'fewerDeaths')).toMatchObject({ noKillNight1: true, godfatherInnocent: true });
  });
});

describe('balance meter', () => {
  it('counts the Serial Killer against the town (it kills villagers too), a point more when unstoppable', () => {
    const withSk = score(PLAYED_12, {}).score;
    const withVillager = score({ ...PLAYED_12, serialKiller: 0, villager: PLAYED_12.villager + 1 }, {}).score;
    expect(withSk - withVillager).toBe(-5 - 2);
    expect(score(PLAYED_12, { skProtectable: false }).score).toBe(withSk - 1);
    expect(balance(PLAYED_12, {}).breakdown.some((b) => b.label === 'serialKiller')).toBe(true);
  });

  it('reads the suggestions at 10–14 and their presets as Balanced, as the simulations do', () => {
    for (let n = 10; n <= 14; n++) {
      for (const preset of ['classic', 'ghosts', 'fewerDeaths'] as const) {
        const { counts, rules } = presetSetup(preset, n);
        expect(bandOf(score(counts, rules).score)).toBe('balanced');
      }
      expect(balance(suggestedRoles(n), suggestedRules(n)).neutralThreat).toBe('high');
      expect(balance(suggestedRoles(n), suggestedRules(n)).warnings).not.toContain('The neutral roles will likely dominate this game.');
    }
    // The group's own setup, with two Mafia members, still reads as leaning Mafia.
    expect(bandOf(score({ ...PLAYED_12, mafia: 2, villager: 5 }, suggestedRules(12)).score)).toBe('leans-mafia');
  });
});

describe('presets', () => {
  it('Ghosts never reveals roles on death, and shows the rule locked', () => {
    const r = resolveMafiaRules({ ...presetSetup('ghosts', 12).rules, deathReveal: 'full' }, suggestedRoles(12, 'ghosts'), 'ghosts');
    expect(r.values.deathReveal).toBe('none');
    expect(r.status.deathReveal).toEqual({ kind: 'locked', reason: 'Set by the Ghosts preset' });
    // Dead roles are still called at night, so the narration can't tell who has died.
    expect(r.values.deadRoleReminder).toBe('on');
    expect(r.values).toMatchObject({ ghostChat: true, ghostGuess: true, ghostVote: true, deadCanTalk: false });
  });

  it('unlocks the ghost vote with the ghost chat, without the dead talking out loud', () => {
    expect(resolveMafiaRules({ ghostVote: true }, {}).values.ghostVote).toBe(false);
    expect(resolveMafiaRules({ ghostChat: true, ghostVote: true }, {}).values.ghostVote).toBe(true);
  });

  it('Fewer early deaths: no kill on night 1, a Bodyguard, a Godfather who looks innocent (with a Detective and another Mafia member)', () => {
    for (let n = 5; n <= 20; n++) {
      const { counts, rules } = presetSetup('fewerDeaths', n);
      expect(counts.bodyguard).toBe(1);
      expect(effectiveRules(rules, counts, 'fewerDeaths')).toMatchObject({ noKillNight1: true, godfatherInnocent: !!counts.detective && !!counts.mafia });
    }
    // At 7–9 the Godfather is the only Mafia member: looking innocent, the Detective could never find anyone.
    const r = resolveMafiaRules(presetSetup('fewerDeaths', 9).rules, suggestedRoles(9, 'fewerDeaths'), 'fewerDeaths');
    expect(suggestedRoles(9, 'fewerDeaths')).toMatchObject({ godfather: 1, detective: 1 });
    expect(r.values.godfatherInnocent).toBe(false);
    expect(r.status.godfatherInnocent).toEqual({ kind: 'locked', reason: 'Needs another Mafia member in play' });
    expect(resolveMafiaRules({ godfatherInnocent: true }, { godfather: 1, detective: 1, roleblocker: 1, villager: 4 }).values.godfatherInnocent).toBe(true);
    expect(resolveMafiaRules({ godfatherInnocent: true }, { godfather: 1, mafia: 1, villager: 5 }).status.godfatherInnocent).toEqual({ kind: 'locked', reason: 'Needs a Detective in play' });
  });

  it("Fewer early deaths deals Classic's cards with the Bodyguard and the Lover trading places", () => {
    for (let n = 5; n <= 20; n++) {
      const classic = suggestedRoles(n);
      const fewer = suggestedRoles(n, 'fewerDeaths');
      if (n >= 9) expect(fewer).toEqual(classic);
      else {
        // Until 9, where Classic adds the Bodyguard and Fewer early deaths adds the Lover.
        const { lover, ...rest } = classic;
        expect(lover).toBe(1);
        expect(fewer).toEqual({ ...rest, bodyguard: 1 });
      }
    }
  });

  it('Ghosts: the same cards as Classic, no kill on night 1 from 10, and the Lover never taking their partner on a vote', () => {
    for (let n = 5; n <= 20; n++) {
      const { counts, rules } = presetSetup('ghosts', n);
      expect(counts).toEqual(suggestedRoles(n));
      expect(rules.noKillNight1).toBe(n >= 10);
      expect(rules.loverDayDeath).toBe(false);
      const r = resolveMafiaRules({ ...rules, loverDayDeath: true }, { ...counts, lover: 1 }, 'ghosts');
      expect(r.values.loverDayDeath).toBe(false);
      expect(r.status.loverDayDeath).toEqual({ kind: 'locked', reason: 'Off unless roles are fully revealed on death' });
    }
    // Moving between counts keeps it off, though Classic turns it on from 8.
    expect(rulesForNewCount(suggestedRules(7, 'ghosts'), 7, 12, 'ghosts').loverDayDeath).toBe(false);
  });

  it("never takes a voted-out Lover's partner unless roles are fully revealed, in every preset and setup", () => {
    for (const preset of [undefined, ...Object.keys(PRESETS)] as (PresetId | undefined)[]) {
      for (let n = 5; n <= 20; n++) {
        const { counts, rules } = preset ? presetSetup(preset, n) : { counts: suggestedRoles(n), rules: suggestedRules(n) };
        const withLover = { ...counts, lover: 1 };
        for (const deathReveal of ['full', 'team', 'none'] as const) {
          // Whatever was chosen, the host's reveal choice or the preset's decides.
          const r = resolveMafiaRules({ ...rules, deathReveal, loverDayDeath: true }, withLover, preset);
          if (r.values.deathReveal === 'full') expect(r.values.loverDayDeath).toBe(true);
          else {
            expect(r.values.loverDayDeath, `${preset ?? 'no preset'} at ${n}, ${deathReveal}`).toBe(false);
            expect(r.status.loverDayDeath).toEqual({ kind: 'locked', reason: 'Off unless roles are fully revealed on death' });
          }
        }
        // A preset that hides roles doesn't suggest it either.
        if (preset && effectiveRules(rules, withLover, preset).deathReveal !== 'full') expect(rules.loverDayDeath).toBe(false);
      }
    }
    // The Hidden roles preset, past 8 where Classic turns it on.
    expect(effectiveRules(presetSetup('hidden', 12).rules, suggestedRoles(12, 'hidden'), 'hidden').loverDayDeath).toBe(false);
  });

  it('Beginner deals its own order without the trickier roles, every role in by 11', () => {
    const complex = (Object.keys(ROLES) as RoleId[]).filter((r) => ROLES[r].complex);
    expect(complex.sort()).toEqual(['jester', 'roleblocker', 'serialKiller', 'vigilante']);
    for (let n = 5; n <= 20; n++) {
      const { counts, rules } = presetSetup('beginner', n);
      for (const role of complex) expect(counts[role] ?? 0, `${role} at ${n}`).toBe(0);
      expect(rules.noKillNight1).toBe(n >= 10);
      expect(rules.votesNeeded).toBe(n >= 8 ? 'half' : 'majority');
    }
    expect(suggestedRoles(5, 'beginner')).toEqual({ godfather: 1, detective: 1, doctor: 1, mayor: 1, villager: 1 });
    expect(suggestedRoles(6, 'beginner')).toEqual({ ...suggestedRoles(5, 'beginner'), mafia: 1 });
    expect(suggestedRoles(11, 'beginner')).toEqual({ godfather: 1, mafia: 2, detective: 1, doctor: 1, bodyguard: 1, lover: 1, mayor: 1, villager: 3 });
    expect(suggestedRoles(15, 'beginner')).toEqual({ godfather: 1, mafia: 3, detective: 1, doctor: 1, bodyguard: 1, lover: 1, mayor: 1, villager: 6 });
    // Unlike Classic, which deals the Vigilante from 5, the Serial Killer from 6 and the Jester from 8.
    expect(suggestedRoles(8)).toMatchObject({ vigilante: 1, serialKiller: 1, jester: 1 });
  });

  it('treats an unknown preset (from a newer version, say) as Classic', () => {
    expect(presetOf('nope')).toBe(PRESETS.classic);
    expect(effectiveRules({}, PLAYED_12, 'nope' as PresetId).deathReveal).toBe('full');
  });
});

/* ---------- online: the Ghosts preset ---------- */

const roles = {
  ali: 'mafia',
  bo: 'godfather',
  cy: 'doctor',
  di: 'detective',
  ed: 'villager',
  fa: 'villager',
  gu: 'villager',
  hu: 'villager',
} as const;

function ghostGame(settings: Partial<Room['settings']> = {}, cast: Record<string, RoleId> = roles) {
  const room = createRoom('ABCD', 0);
  const members = Object.keys(cast).map((n) => join(room, n, env()) as Member);
  const counts: Partial<Record<RoleId, number>> = {};
  for (const r of Object.values(cast)) counts[r] = (counts[r] ?? 0) + 1;
  const host = members[0]!.id;
  const rules = { ghostChat: true, ghostGuess: true, ghostVote: true, deathReveal: 'full' as const };
  expect(apply(room, host, { type: 'configure', settings: { preset: 'ghosts', counts, rules, discussionSeconds: 30, ...settings } }, env())).toBeNull();
  expect(apply(room, host, { type: 'start' }, env())).toBeNull();
  for (const m of members) room.setup!.roles[m.id] = cast[m.name]!;
  const id = (name: string) => members.find((m) => m.name === name)!.id;
  const run = (name: string, cmd: Command, now = 0) => apply(room, id(name), cmd, env(now));
  for (const m of members) run(m.name, { type: 'seenRole' });
  return { room, id, run };
}

/** A quick night where the Mafia kill `victim` and nobody else acts; ghost guesses are left to the test. */
function quickNight(g: ReturnType<typeof ghostGame>, victim: string | null, now = 0) {
  const { room, run, id } = g;
  for (const m of room.members) {
    if (!gameState(room)!.alive[m.id]) continue;
    room.night!.cards[m.id]!.forEach((card, i) => {
      const kill = card.kind === 'action' && card.key === 'mafia' && victim;
      run(m.name, { type: 'pick', card: i, target: kill ? id(victim) : null }, now);
    });
  }
  tick(room, env(now + 10_000));
}

/** Night 1 (a quick one) kills ed; day 1 votes nobody out; night 2 begins, in `nightStyle`. */
function toNightTwo(settings: Partial<Room['settings']> = {}, nightStyle: Room['settings']['nightStyle'] = 'quick') {
  const g = ghostGame(settings);
  quickNight(g, 'ed');
  expect(g.room.phase).toBe('day');
  g.run('ali', { type: 'admin', action: { kind: 'continue' } });
  for (const m of g.room.members) if (gameState(g.room)!.alive[m.id]) g.run(m.name, { type: 'vote', target: 'skip' });
  expect(g.room.day?.stage).toBe('result');
  g.room.settings.nightStyle = nightStyle;
  g.run('ali', { type: 'admin', action: { kind: 'continue' } });
  expect(g.room.phase).toBe('night');
  return g;
}

describe('online: the Ghosts preset', () => {
  it('reveals nothing on death even if the host asked for full reveals', () => {
    const g = ghostGame();
    expect(g.room.settings.rules.deathReveal).toBe('none');
    expect(g.room.setup!.rules.deathReveal).toBe('none');
    quickNight(g, 'ed');
    expect(g.room.announcement?.entries[0]).toEqual({ name: 'ed' });
    for (const viewer of [g.id('fa'), g.id('ed'), 'tv' as const]) {
      expect(viewFor(g.room, viewer).players.find((p) => p.name === 'ed')).toMatchObject({ alive: false, shownRole: undefined, shownTeam: undefined });
    }
  });

  it('opens the ghost chat to the dead only: never to the living, a watcher or the TV', () => {
    const g = toNightTwo();
    const late = join(g.room, 'zed', env()) as Member;
    expect(g.run('fa', { type: 'ghostChat', text: 'hello?' })).toBe('Only the dead can use the ghost chat');
    expect(apply(g.room, late.id, { type: 'ghostChat', text: 'hi' }, env())).toBe("You're not in this game");
    expect(g.run('ed', { type: 'ghostChat', text: 'It was bo, I am sure' })).toBeNull();

    const ghost = viewFor(g.room, g.id('ed')).ghost!;
    expect(ghost.chat).toEqual([{ from: 'ed', text: 'It was bo, I am sure', you: true }]);
    for (const viewer of [g.id('fa'), g.id('ali'), late.id, 'tv' as const]) {
      const view = viewFor(g.room, viewer);
      expect(view.ghost).toBeNull();
      expect(JSON.stringify(view)).not.toContain('I am sure');
    }
  });

  it("never shows a role in the ghost chat or the ghost's guesses, even a dead Mafia member's", () => {
    const g = ghostGame({}, { ...roles, ed: 'mafia', ali: 'villager' });
    quickNight(g, 'fa');
    // Day 1: ed (Mafia) is voted out and joins fa among the dead.
    g.run('ali', { type: 'admin', action: { kind: 'continue' } });
    for (const m of g.room.members) if (gameState(g.room)!.alive[m.id]) g.run(m.name, { type: 'vote', target: g.id('ed') });
    expect(gameState(g.room)!.alive[g.id('ed')]).toBe(false);
    g.run('ed', { type: 'ghostChat', text: 'gg' });
    const view = viewFor(g.room, g.id('fa'));
    const text = JSON.stringify(view.ghost);
    for (const role of ['mafia', 'godfather', 'doctor', 'detective', 'villager']) expect(text).not.toContain(`"${role}"`);
    expect(view.players.every((p) => p.shownRole === undefined && p.shownTeam === undefined)).toBe(true);
    expect(view.you?.teammates).toEqual([]);
  });

  it('gives each dead player two guesses a night, which the night never waits for', () => {
    const g = toNightTwo();
    const cards = g.room.night!.cards[g.id('ed')]!;
    expect(cards.map((c) => [c.kind, c.ghost])).toEqual([['predictDeath', true], ['predictMafia', true]]);
    expect(viewFor(g.room, g.id('ed')).ghost!.cards.map((c) => c.kind)).toEqual(['predictDeath', 'predictMafia']);
    // The living don't see a dead player's cards, and the TV sees none.
    expect(viewFor(g.room, g.id('fa')).ghost).toBeNull();
    expect(viewFor(g.room, 'tv').night?.cards).toEqual([]);

    // Everyone living answers; the night ends although the ghost hasn't guessed.
    quickNight(g, 'fa');
    expect(g.room.phase).toBe('day');
  });

  it("only lets the dead make ghost guesses, at the living, once each", () => {
    const g = toNightTwo();
    expect(g.run('ed', { type: 'pick', card: 0, target: g.id('ed') })).toBe('Pick a living player');
    expect(g.run('ed', { type: 'pick', card: 0, target: g.id('fa') })).toBeNull();
    expect(g.run('ed', { type: 'pick', card: 0, target: g.id('gu') })).toBe('Already chosen');
    // A living player's own cards are theirs: their second card isn't a ghost card.
    expect(g.room.night!.cards[g.id('fa')]!.some((c) => c.ghost)).toBe(false);
  });

  it('scores the guesses on the end screen and counts them for the Oracle', () => {
    const g = toNightTwo();
    expect(g.run('ed', { type: 'pick', card: 0, target: g.id('fa') })).toBeNull();
    expect(g.run('ed', { type: 'pick', card: 1, target: g.id('bo') })).toBeNull();
    quickNight(g, 'fa');
    expect(gameState(g.room)!.alive[g.id('fa')]).toBe(false);
    g.run('ali', { type: 'admin', action: { kind: 'end' } });
    const stats = viewFor(g.room, g.id('gu')).stats!;
    expect(stats.ghosts).toEqual([{ name: 'ed', right: 2, guesses: 2 }]);
    expect(stats.oracle).toBe('ed');
    expect(g.room.predictions.filter((p) => p.ghost).map((p) => p.kind)).toEqual(['predictDeath', 'predictMafia']);
  });

  it("gives a dead Mafia member the same guesses as anyone (so their phone says nothing), and doesn't score their Mafia guess", () => {
    const g = ghostGame({}, { ...roles, ed: 'mafia', ali: 'villager' });
    quickNight(g, 'fa');
    g.run('ali', { type: 'admin', action: { kind: 'continue' } });
    for (const m of g.room.members) if (gameState(g.room)!.alive[m.id]) g.run(m.name, { type: 'vote', target: g.id('ed') });
    g.run('ali', { type: 'admin', action: { kind: 'continue' } });
    const shapes = (name: string) => viewFor(g.room, g.id(name)).ghost!.cards.map(({ kind, ghost, role }) => ({ kind, ghost, role }));
    expect(shapes('ed')).toEqual(shapes('fa'));
    expect(g.run('ed', { type: 'pick', card: 1, target: g.id('bo') })).toBeNull();
    expect(g.run('fa', { type: 'pick', card: 1, target: g.id('bo') })).toBeNull();
    quickNight(g, null);
    g.run('ali', { type: 'admin', action: { kind: 'end' } });
    const scores = viewFor(g.room, g.id('ali')).stats!.ghosts!;
    expect(scores.find((s) => s.name === 'fa')).toEqual({ name: 'fa', right: 1, guesses: 1 });
    expect(scores.find((s) => s.name === 'ed')).toBeUndefined();
  });

  it("doesn't let a ghost's guess move a narrated night on", () => {
    const g = toNightTwo({ sleepSeconds: 3 }, 'narrated');
    for (const m of g.room.members) if (gameState(g.room)!.alive[m.id]) g.run(m.name, { type: 'ready' });
    tick(g.room, env(DUSK_MS));
    const night = g.room.night!;
    expect(night.stage).toBe('awake');
    const before = { stage: night.stage, current: night.current, deadline: g.room.deadline, cue: g.room.cue?.seq };
    expect(g.run('ed', { type: 'pick', card: 0, target: g.id('fa') }, DUSK_MS)).toBeNull();
    expect({ stage: night.stage, current: night.current, deadline: g.room.deadline, cue: g.room.cue?.seq }).toEqual(before);
    // The ghost sees its guesses whatever role is being called, and its phone isn't blacked out by the narration.
    expect(viewFor(g.room, g.id('ed')).ghost!.cards).toHaveLength(2);
    expect(viewFor(g.room, g.id('ed')).night?.awake).toBe(false);
  });

  it('lets dead dummies (test rooms) make their ghost guesses', () => {
    const g = toNightTwo();
    const cmd = mafiaBot.move(g.room, g.id('ed'), env());
    expect(cmd).toMatchObject({ type: 'pick', card: 0 });
    expect(g.run('ed', cmd!)).toBeNull();
  });

  it('keeps the chat off and gives no ghost screen with the rules off', () => {
    const g = toNightTwo({ preset: 'classic', rules: { ghostChat: false, ghostGuess: false } });
    expect(g.run('ed', { type: 'ghostChat', text: 'hi' })).toBe('The ghost chat is closed');
    expect(viewFor(g.room, g.id('ed')).ghost).toBeNull();
    expect(g.room.night!.cards[g.id('ed')]).toBeUndefined();
  });

  it('loads a room saved before the Ghosts preset existed', () => {
    const g = toNightTwo({ preset: 'hidden', rules: { deathReveal: 'none', deadCanTalk: true, ghostVote: true } });
    const old = JSON.parse(JSON.stringify(g.room)) as Room;
    delete old.ghostChat;
    for (const cards of Object.values(old.night!.cards)) for (const c of cards) delete c.ghost;
    for (const viewer of [...old.members.map((m) => m.id), 'tv' as const]) expect(() => viewFor(old, viewer)).not.toThrow();
    expect(viewFor(old, g.id('ed')).ghost).toBeNull();
    expect(apply(old, g.id('ed'), { type: 'ghostChat', text: 'hi' }, env())).toBe('The ghost chat is closed');
    quickNight({ ...g, room: old, run: (n, c, now = 0) => apply(old, g.id(n), c, env(now)) }, 'fa');
    expect(old.phase).toBe('day');
  });

  it("won't take an unknown preset from a phone", () => {
    const room = createRoom('ABCD', 0);
    const host = join(room, 'ali', env()) as Member;
    expect(apply(room, host.id, { type: 'configure', settings: { preset: 'nope' as PresetId } }, env())).toBeNull();
    expect(room.settings.preset).toBe('classic');
  });
});

/* ---------- fixes from the review of the presets ---------- */

describe('dead roles are always called while roles are hidden on death', () => {
  it("doesn't turn the calls off in any suggestion", () => {
    for (let n = 5; n <= 15; n++) expect(suggestedRules(n).deadRoleReminder).toBeUndefined();
  });

  it('keeps them on for every preset and count, whatever was chosen, unless roles are fully revealed', () => {
    for (const preset of Object.keys(PRESETS) as PresetId[]) {
      for (let n = 5; n <= 15; n++) {
        const { counts, rules } = presetSetup(preset, n);
        for (const deathReveal of ['team', 'none'] as const) {
          const chosen = { ...rules, deathReveal, deadRoleReminder: 'off' as const };
          expect(callDeadRoles(effectiveRules(chosen, counts, preset))).toBe(true);
          expect(resolveMafiaRules(chosen, counts, preset).status.deadRoleReminder?.kind).toBe('locked');
        }
      }
    }
    // With full reveals the host still chooses.
    expect(callDeadRoles(effectiveRules({ deadRoleReminder: 'off' }, PLAYED_12))).toBe(false);
    expect(callDeadRoles(effectiveRules({ deadRoleReminder: 'on' }, PLAYED_12))).toBe(true);
  });

  it('still calls a dead Doctor in a narrated night with Hidden roles at 12', () => {
    const room = createRoom('ABCD', 0);
    const members = Array.from({ length: 12 }, (_, i) => join(room, `p${i}`, env()) as Member);
    const host = members[0]!.id;
    expect(apply(room, host, { type: 'configure', settings: { preset: 'hidden', ...presetSetup('hidden', 12) } }, env())).toBeNull();
    expect(apply(room, host, { type: 'start' }, env())).toBeNull();
    const cast: RoleId[] = ['godfather', 'mafia', 'serialKiller', 'detective', 'doctor', 'lover', 'villager', 'villager', 'villager', 'villager', 'villager', 'villager'];
    members.forEach((m, i) => (room.setup!.roles[m.id] = cast[i]!));
    for (const m of members) apply(room, m.id, { type: 'seenRole' }, env());
    const doctor = members[4]!.id;
    for (const m of members) {
      room.night!.cards[m.id]!.forEach((c, i) => apply(room, m.id, { type: 'pick', card: i, target: c.kind === 'action' && c.key === 'mafia' ? doctor : null }, env()));
    }
    tick(room, env(10_000));
    expect(gameState(room)!.alive[doctor]).toBe(false);
    apply(room, host, { type: 'admin', action: { kind: 'continue' } }, env());
    for (const m of members) if (gameState(room)!.alive[m.id]) apply(room, m.id, { type: 'vote', target: 'skip' }, env());
    room.settings.nightStyle = 'narrated';
    apply(room, host, { type: 'admin', action: { kind: 'continue' } }, env());
    expect(room.phase).toBe('night');
    expect(room.night!.queue.map((q) => q.key)).toContain('doctor');
  });
});

describe("a dead Mafia member doesn't see the living Mafia's night", () => {
  const cast = { ...roles, ed: 'mafia', ali: 'villager' } as Record<string, RoleId>;

  /** ed (Mafia) is voted out on day 1; night 2 begins in `nightStyle`. */
  function deadMafia(nightStyle: Room['settings']['nightStyle']) {
    const g = ghostGame({}, cast);
    quickNight(g, 'fa');
    g.run('ali', { type: 'admin', action: { kind: 'continue' } });
    for (const m of g.room.members) if (gameState(g.room)!.alive[m.id]) g.run(m.name, { type: 'vote', target: g.id('ed') });
    expect(gameState(g.room)!.alive[g.id('ed')]).toBe(false);
    g.room.settings.nightStyle = nightStyle;
    g.run('ali', { type: 'admin', action: { kind: 'continue' } });
    expect(g.room.phase).toBe('night');
    return g;
  }

  it('in a quick night: no kill votes while they make their ghost guesses', () => {
    const g = deadMafia('quick');
    const card = g.room.night!.cards[g.id('bo')]!.findIndex((c) => c.kind === 'action' && c.key === 'mafia');
    expect(g.run('bo', { type: 'pick', card, target: g.id('hu') })).toBeNull();
    expect(viewFor(g.room, g.id('bo')).night!.mafiaVotes).toEqual([{ voter: 'bo', target: 'hu' }]);
    const dead = viewFor(g.room, g.id('ed'));
    expect(dead.ghost!.cards).toHaveLength(2);
    expect(dead.night!.mafiaVotes).toEqual([]);
  });

  it("in a narrated night: can't post in the Mafia chat, and doesn't see it", () => {
    const g = deadMafia('narrated');
    for (const m of g.room.members) if (gameState(g.room)!.alive[m.id]) g.run(m.name, { type: 'ready' });
    tick(g.room, env(DUSK_MS));
    expect(g.room.night!.queue[g.room.night!.current]?.key).toBe('mafia');
    expect(g.run('bo', { type: 'chat', text: 'hu?' }, DUSK_MS)).toBeNull();
    expect(g.run('ed', { type: 'chat', text: 'pick hu' }, DUSK_MS + 5_000)).toBe("You're out");
    expect(viewFor(g.room, g.id('bo')).night!.chat).toEqual([{ from: 'bo', text: 'hu?' }]);
    expect(viewFor(g.room, g.id('ed')).night!.chat).toEqual([]);
  });
});

describe('chat rate limits', () => {
  it('takes at most one ghost chat message a second from each player, and so many a phase', () => {
    const g = toNightTwo();
    expect(g.run('ed', { type: 'ghostChat', text: 'one' }, 1_000)).toBeNull();
    expect(g.run('ed', { type: 'ghostChat', text: 'two' }, 1_500)).toBe('Slow down a little');
    expect(g.run('ed', { type: 'ghostChat', text: 'three' }, 2_000)).toBeNull();
    expect(g.room.ghostChat!.map((c) => c.text)).toEqual(['one', 'three']);
    let now = 2_000;
    let refused: string | null = null;
    for (let i = 0; i < 100 && !refused; i++) refused = g.run('ed', { type: 'ghostChat', text: `m${i}` }, (now += 1_000));
    expect(refused).toBe("That's enough messages for now");
    const sent = g.room.ghostChat!.length;
    expect(sent).toBeLessThan(60);
    // A new phase (the next day) opens it again.
    quickNight(g, null, now);
    expect(g.room.phase).toBe('day');
    expect(g.run('ed', { type: 'ghostChat', text: 'morning' }, now + 20_000)).toBeNull();
  });

  it('limits the Mafia chat the same way', () => {
    const g = toNightTwo({ sleepSeconds: 3 }, 'narrated');
    for (const m of g.room.members) if (gameState(g.room)!.alive[m.id]) g.run(m.name, { type: 'ready' });
    tick(g.room, env(DUSK_MS));
    expect(g.room.night!.queue[g.room.night!.current]?.key).toBe('mafia');
    expect(g.run('ali', { type: 'chat', text: '👍 Agreed' }, DUSK_MS)).toBeNull();
    expect(g.run('ali', { type: 'chat', text: '👍 Agreed' }, DUSK_MS + 200)).toBe('Slow down a little');
    expect(g.run('bo', { type: 'chat', text: 'ok' }, DUSK_MS + 200)).toBeNull();
    expect(g.room.night!.chat).toHaveLength(2);
  });
});

describe('lobby joins and leaves keep the rules the host chose', () => {
  it('moves only the rules the host left at the suggestion', () => {
    const room = createRoom('ABCD', 0);
    const members = Array.from({ length: 11 }, (_, i) => join(room, `p${i}`, env()) as Member);
    expect(room.settings.rules).toMatchObject({ votesNeeded: 'half', tieBreak: 'random' });
    const host = members[0]!.id;
    expect(apply(room, host, { type: 'configure', settings: { rules: { ...room.settings.rules, votesNeeded: 'majority', deathReveal: 'team' } } }, env())).toBeNull();
    join(room, 'p11', env());
    expect(room.settings.counts).toEqual(suggestedRoles(12));
    expect(room.settings.rules).toMatchObject({ votesNeeded: 'majority', deathReveal: 'team', tieBreak: 'random' });
    // Down to 7: the rule the host didn't touch follows the suggestion; theirs stay.
    for (const m of members.slice(6)) apply(room, m.id, { type: 'leave' }, env());
    expect(room.members).toHaveLength(7);
    expect(room.settings.counts).toEqual(suggestedRoles(7));
    expect(room.settings.rules).toMatchObject({ votesNeeded: 'majority', deathReveal: 'team', tieBreak: 'bothDie', loverDayDeath: false });
  });

  it('works out the same for a list of names', () => {
    expect(rulesForNewCount({ ...suggestedRules(7), votesNeeded: 'plurality' }, 7, 12)).toMatchObject({ votesNeeded: 'plurality', tieBreak: 'random', loverDayDeath: true });
    expect(rulesForNewCount({}, 0, 12)).toMatchObject(suggestedRules(12));
    expect(rulesForNewCount({ tieBreak: 'host' }, 0, 12).tieBreak).toBe('host');
  });
});

describe('presets from a phone', () => {
  it('only takes a preset of its own, not one inherited from Object', () => {
    for (const id of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) {
      expect(presetOf(id)).toBe(PRESETS.classic);
      const room = createRoom('ABCD', 0);
      const host = join(room, 'ali', env()) as Member;
      expect(apply(room, host.id, { type: 'configure', settings: { preset: id as PresetId } }, env())).toBeNull();
      expect(room.settings.preset).toBe('classic');
      expect(() => viewFor(room, host.id)).not.toThrow();
    }
  });
});

describe('heartbreak with hidden roles', () => {
  const cast = { ali: 'mafia', bo: 'godfather', cy: 'lover', di: 'detective', ed: 'villager', fa: 'villager', gu: 'villager', hu: 'villager' } as Record<string, RoleId>;

  /** Night 1: the Lover spends the night with ed, and the Mafia kill the Lover. */
  function loverKilled(deathReveal: 'full' | 'team' | 'none') {
    const g = ghostGame({ preset: 'classic', rules: { deathReveal } }, cast);
    const { room, run, id } = g;
    for (const m of room.members) {
      room.night!.cards[m.id]!.forEach((card, i) => {
        const target = card.kind !== 'action' ? null : card.key === 'mafia' ? id('cy') : card.key === 'lover' ? id('ed') : null;
        run(m.name, { type: 'pick', card: i, target });
      });
    }
    tick(room, env(10_000));
    expect(gameState(room)!.alive[id('cy')]).toBe(false);
    expect(gameState(room)!.alive[id('ed')]).toBe(false);
    return room.announcement!.entries;
  }

  it("doesn't say who died of heartbreak (which would name the Lover) unless roles are fully revealed", () => {
    expect(loverKilled('none')).toEqual([{ name: 'cy' }, { name: 'ed' }]);
    expect(loverKilled('team')).toEqual([{ name: 'cy', team: 'village' }, { name: 'ed', team: 'village' }]);
    expect(loverKilled('full')).toEqual([{ name: 'cy', role: 'lover' }, { name: 'ed', role: 'villager', note: 'heartbreak' }]);
  });
});
