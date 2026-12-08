import { describe, expect, it } from 'vitest';
import {
  apply,
  balance,
  bandOf,
  createRoom,
  effectiveRules,
  gameState,
  join,
  mafiaBot,
  presetOf,
  presetSetup,
  PRESETS,
  resolveMafiaRules,
  RULE_DEFS,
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

const PLAYED_12 = { godfather: 1, mafia: 2, serialKiller: 1, detective: 1, doctor: 1, lover: 1, villager: 5 };
const PLAYED_RULES = { loverDayDeath: true, skProtectable: false, votesNeeded: 'half', tieBreak: 'random', deadRoleReminder: 'off' };

describe('suggested setups', () => {
  it('suggests the setup the group played at 12, with its house rules', () => {
    expect(suggestedRoles(12)).toEqual(PLAYED_12);
    expect(suggestedRules(12)).toMatchObject({ ...PLAYED_RULES, noKillNight1: false });
  });

  it('scales it to 10, 11, 13 and 14 by the number of Villagers only', () => {
    for (const n of [10, 11, 13, 14]) {
      expect(suggestedRoles(n)).toEqual({ ...PLAYED_12, villager: n - 7 });
      expect(suggestedRules(n)).toMatchObject(PLAYED_RULES);
    }
  });

  it('keeps the other sizes as they were, and puts the 10–14 house rules back when the count leaves that range', () => {
    expect(suggestedRoles(8)).toEqual({ godfather: 1, mafia: 1, detective: 1, doctor: 1, villager: 4 });
    expect(suggestedRoles(9)).toEqual({ godfather: 1, mafia: 1, detective: 1, villager: 6 });
    expect(suggestedRoles(15)).toEqual({ godfather: 1, mafia: 3, detective: 1, doctor: 1, bodyguard: 1, lover: 1, vigilante: 1, mayor: 1, villager: 5 });
    expect(suggestedRules(15).noKillNight1).toBe(true);
    expect(suggestedRules(9)).toMatchObject({ loverDayDeath: false, skProtectable: true, votesNeeded: 'majority', tieBreak: 'bothDie', deadRoleReminder: 'auto', noKillNight1: false });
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
    const withVillager = score({ ...PLAYED_12, serialKiller: 0, villager: 6 }, {}).score;
    expect(withSk - withVillager).toBe(-5 - 2);
    expect(score(PLAYED_12, { skProtectable: false }).score).toBe(withSk - 1);
    expect(balance(PLAYED_12, {}).breakdown.some((b) => b.label === 'serialKiller')).toBe(true);
  });

  it('says the group setup leans Mafia, as the simulations do', () => {
    expect(bandOf(score(suggestedRoles(12), suggestedRules(12)).score)).toBe('leans-mafia');
    expect(balance(suggestedRoles(12), suggestedRules(12)).neutralThreat).toBe('high');
    expect(balance(suggestedRoles(12), suggestedRules(12)).warnings).not.toContain('The neutral roles will likely dominate this game.');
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

  it('Fewer early deaths: no kill on night 1, an extra Bodyguard, a Godfather who looks innocent', () => {
    for (let n = 8; n <= 14; n++) {
      const { counts, rules } = presetSetup('fewerDeaths', n);
      expect(counts.bodyguard).toBe(1);
      expect(effectiveRules(rules, counts, 'fewerDeaths')).toMatchObject({ noKillNight1: true, godfatherInnocent: true });
    }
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
