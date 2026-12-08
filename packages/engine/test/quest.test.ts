import { describe, expect, it } from 'vitest';
import { quest } from '../src';

const { applyQuestStep, cardFaces, dealQuest, failsNeeded, initialQuestState, knowledgeOf, questBalance, questDeck, questStepProblem, replayQuest, resolveQuestRules, ritualScript, setupTeams, tableFor } = quest;
type QuestRole = quest.QuestRole;
type QuestSetup = quest.QuestSetup;
type QuestStep = quest.QuestStep;

const ids = (n: number) => Array.from({ length: n }, (_, i) => `p${i}`);

function setupWith(roles: QuestRole[], rules: quest.QuestRuleChoices = {}, firstCommander = 0): QuestSetup {
  const players = ids(roles.length).map((id) => ({ id, name: id }));
  return {
    players,
    roles: Object.fromEntries(players.map((p, i) => [p.id, roles[i]!])),
    cards: {},
    rules,
    firstCommander,
  };
}

const five: QuestRole[] = ['merlin', 'servant', 'servant', 'assassin', 'minion'];

const allYes = (s: QuestSetup) => ({ kind: 'vote' as const, votes: Object.fromEntries(s.players.map((p) => [p.id, true])) });
const allNo = (s: QuestSetup) => ({ kind: 'vote' as const, votes: Object.fromEntries(s.players.map((p) => [p.id, false])) });
const play = (team: string[], betray: string[] = []) => ({
  kind: 'chapter' as const,
  plays: Object.fromEntries(team.map((id) => [id, betray.includes(id) ? ('betray' as const) : ('success' as const)])),
});

describe('quest tables', () => {
  const { QUEST_PRESETS, QUEST_TABLES, questTableId, setupTeams } = quest;
  const at = (preset: quest.QuestPresetId, n: number) => {
    const t = tableFor(n, QUEST_PRESETS[preset].rules);
    return [`${t.good}/${t.evil}`, t.teams.join('')];
  };

  it('gives each preset its own table, per player count', () => {
    const counts = [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
    expect(counts.map((n) => at('first', n))).toEqual([
      ['3/2', '23233'], ['4/2', '23434'], ['4/3', '23344'], ['5/3', '34455'], ['6/3', '34455'], ['6/4', '34455'],
      ['7/4', '34456'], ['7/5', '34456'], ['8/5', '44456'], ['9/5', '44456'], ['10/5', '45556'],
    ]);
    expect(counts.map((n) => at('full', n))).toEqual([
      ['3/2', '23233'], ['4/2', '23434'], ['4/3', '23344'], ['5/3', '34455'], ['5/4', '34455'], ['6/4', '34455'],
      ['7/4', '34455'], ['8/4', '34456'], ['9/4', '34456'], ['10/4', '34456'], ['10/5', '34456'],
    ]);
    expect(counts.map((n) => at('classic', n))).toEqual([
      ['3/2', '23233'], ['4/2', '23434'], ['4/3', '23344'], ['5/3', '34455'], ['6/3', '34455'], ['6/4', '34455'],
      ['7/4', '44456'], ['7/5', '44456'], ['8/5', '44556'], ['9/5', '44567'], ['10/5', '44567'],
    ]);
    // 5–10 is the rulebook's table for every preset: its team sizes, and its split but for Full at 9 (one evil more).
    for (const id of ['beginner', 'classic', 'full'] as const) {
      for (let n = 5; n <= 10; n++) {
        expect(QUEST_TABLES[id][n]!.teams, `${id} ${n}`).toEqual(setupTeams({ players: Array(n) }));
        expect(QUEST_TABLES[id][n]!.evil, `${id} ${n}`).toBe(id === 'full' && n === 9 ? 4 : quest.QUEST_SIDES[n]!.evil);
      }
    }
  });

  it('keeps every table playable: good outnumbers evil, rounds never shrink (the official 5 and 6 aside), every evil character that fits has a seat', () => {
    for (const id of ['beginner', 'classic', 'full'] as const) {
      for (let n = 5; n <= 15; n++) {
        const { good, evil, teams } = QUEST_TABLES[id][n]!;
        expect(good + evil).toBe(n);
        expect(evil).toBeLessThan(good);
        expect(teams.every((s) => s >= 2 && s <= good)).toBe(true);
        if (n > 6) expect(teams.every((s, i) => i === 0 || s >= teams[i - 1]!)).toBe(true);
        // Every evil character that fits still has a seat.
        expect(evil).toBeGreaterThanOrEqual(1 + quest.evilPowerCap(n));
      }
    }
    expect(failsNeeded(6, 4)).toBe(1);
    expect(failsNeeded(7, 4)).toBe(2);
    expect(failsNeeded(15, 4)).toBe(2);
    expect(failsNeeded(15, 5)).toBe(1);
  });

  it('grows gradually from 7 players up: no round, total, good or evil count ever shrinks as players join', () => {
    for (const id of ['beginner', 'classic', 'full'] as const) {
      for (let n = 7; n < 15; n++) {
        const a = QUEST_TABLES[id][n]!;
        const b = QUEST_TABLES[id][n + 1]!;
        const where = `${id} ${n} → ${n + 1}`;
        b.teams.forEach((s, i) => expect(s, `${where}, round ${i + 1}`).toBeGreaterThanOrEqual(a.teams[i]!));
        const sum = (t: number[]) => t.reduce((x, y) => x + y, 0);
        expect(sum(b.teams) - sum(a.teams), `${where}, places`).toBeGreaterThanOrEqual(0);
        // The rulebook's own 7 → 8 step adds 5 places; every other step at most 3.
        expect(sum(b.teams) - sum(a.teams), `${where}, places`).toBeLessThanOrEqual(n === 7 ? 5 : 3);
        expect(b.good, `${where}, good`).toBeGreaterThanOrEqual(a.good);
        expect(b.evil, `${where}, evil`).toBeGreaterThanOrEqual(a.evil);
      }
    }
  });

  it('follows the characters that are on, not the preset label', () => {
    const full = QUEST_PRESETS.full.rules;
    // Full's characters as they come out at 5–6 (no room for Mordred or Oberon, no Spy) still get Full's table, which
    // there is the official one that every mix plays with.
    expect(questTableId(full, 6)).toBe('full');
    for (const rules of [{}, { percival: true, morgana: true, lady: true }, { ...full, lady: true }]) expect(tableFor(6, rules)).toBe(QUEST_TABLES.full[6]);
    // Morgana without Percival is locked, so that's a Beginner game.
    expect(questTableId({ morgana: true }, 12)).toBe('beginner');
    // Oberon alone at 10+ leans evil: Full's table, which makes up for him.
    expect(questTableId({ oberon: true }, 12)).toBe('full');
    expect(tableFor(12, { oberon: true }).evil).toBe(4);
    // At 15, Full's table keeps 10 good / 5 evil with smaller teams, for Full and for Oberon's mixes that use it.
    for (const rules of [full, { oberon: true }, { ...full, lady: false }, { percival: true, oberon: true }]) {
      expect(tableFor(15, rules)).toEqual({ good: 10, evil: 5, teams: [3, 4, 4, 5, 6] });
    }
    // Full without Oberon at 10+ would lean good on Full's small teams: Beginner's instead.
    expect(questTableId({ ...full, oberon: false }, 12)).toBe('beginner');
    // At 5–10 every table has the rulebook's sizes, so any mix plays them; only the split at 9 differs. Percival or
    // the Spy alone at 9 lean good, so they get Full's one evil more there.
    for (const rules of [{ percival: true }, { lady: true }, { oberon: true }, {}]) {
      for (const n of [7, 8, 10]) expect(tableFor(n, rules).teams).toEqual(setupTeams({ players: Array(n) }));
    }
    expect(tableFor(9, { percival: true }).evil).toBe(4);
    expect(tableFor(9, { lady: true }).evil).toBe(4);
    expect(tableFor(9, { oberon: true }).evil).toBe(3);
    // Rules that don't change who is in play don't change the table.
    expect(tableFor(10, { ...full, anonymousVotes: true, firstCommander: 'host' })).toBe(tableFor(10, full));
  });

  it('deals the split of the table for these rules', () => {
    const deck = questDeck(12, QUEST_PRESETS.full.rules);
    expect(deck.filter((r) => ['assassin', 'morgana', 'mordred', 'oberon', 'minion'].includes(r)).sort()).toEqual(['assassin', 'mordred', 'morgana', 'oberon']);
    expect(questDeck(12, {}).filter((r) => r === 'minion')).toHaveLength(4);
    expect(questDeck(9, QUEST_PRESETS.full.rules).sort()).toEqual(['assassin', 'merlin', 'minion', 'mordred', 'morgana', 'percival', 'servant', 'servant', 'servant']);
  });
});

describe('quest rules', () => {
  it('locks Morgana unless Percival is on', () => {
    expect(resolveQuestRules({ morgana: true }, 7).status.morgana?.kind).toBe('locked');
    expect(resolveQuestRules({ percival: true, morgana: true }, 7).values.morgana).toBe(true);
  });

  it('caps the extra evil powers by player count', () => {
    const all = { percival: true, morgana: true, mordred: true, oberon: true };
    const at = (n: number) => resolveQuestRules(all, n).values;
    expect([at(5).morgana, at(5).mordred, at(5).oberon]).toEqual([true, false, false]);
    expect([at(7).morgana, at(7).mordred, at(7).oberon]).toEqual([true, true, false]);
    expect([at(10).morgana, at(10).mordred, at(10).oberon]).toEqual([true, true, true]);
  });

  it('builds a deck with the right sides and every enabled power', () => {
    const deck = questDeck(10, { percival: true, morgana: true, mordred: true, oberon: true });
    expect(deck.filter((r) => ['merlin', 'percival', 'servant'].includes(r))).toHaveLength(6);
    expect(deck).toEqual(expect.arrayContaining(['merlin', 'percival', 'assassin', 'morgana', 'mordred', 'oberon']));
  });

  it('warns about the Spy below 7 players and marks 11+ as experimental', () => {
    expect(questBalance({ lady: true }, 6).warnings).toContain('ladySmall');
    expect(questBalance({}, 12).warnings).toContain('experimental');
  });

  it("leaves Full's Spy out below 7 players and brings it in from 7, unless the host set it", () => {
    const full = quest.QUEST_PRESETS.full.rules;
    const spyAt = (rules: quest.QuestRuleChoices, n: number) => quest.effectiveQuestRules(rules, n).lady;
    expect([5, 6, 7, 8, 15].map((n) => spyAt(full, n))).toEqual([false, false, true, true, true]);
    // So a small room opens without the Spy warning, and the same choice follows the room as it grows.
    expect(questBalance(full, 5).warnings).not.toContain('ladySmall');
    expect(questBalance(full, 6).warnings).not.toContain('ladySmall');
    expect(questBalance(full, 6).breakdown.map((b) => b.label)).not.toContain('lady');
    expect(questBalance(full, 7).breakdown.map((b) => b.label)).toContain('lady');
    // The host's own choice stays as set, whatever the count.
    expect(spyAt({ ...full, lady: true }, 5)).toBe(true);
    expect(questBalance({ ...full, lady: true }, 6).warnings).toContain('ladySmall');
    expect(spyAt({ ...full, lady: false }, 9)).toBe(false);
    // Beginner and Classic have no Spy, as before; the setting isn't shown as locked.
    expect(spyAt(quest.QUEST_PRESETS.classic.rules, 9)).toBe(false);
    expect(spyAt({}, 9)).toBe(false);
    expect(resolveQuestRules(full, 6).status.lady).toEqual({ kind: 'normal' });
    // A game dealt at 6 has no Spy phase; one dealt at 7 does.
    const deal = (n: number) => initialQuestState(dealQuest(ids(n).map((id) => ({ id, name: id })), full, () => 0.5));
    expect(deal(6).spy).toBeNull();
    expect(deal(7).spy).not.toBeNull();
  });

  it('shows each preset about even on its own table, and how toggled characters lean', () => {
    // From 11 up each preset's own table keeps it within 2 points (5 points of win rate) of even.
    for (let n = 11; n <= 15; n++) {
      for (const preset of ['full', 'classic', 'first'] as const) {
        expect(Math.abs(questBalance(quest.QUEST_PRESETS[preset].rules, n).score), `${preset} ${n}`).toBeLessThanOrEqual(2);
      }
    }
    // At 5–10 it's the rulebook's table, about even for the base game. The meter shows how the characters lean on it:
    // Full leans good at 7–8 (Percival and the Spy against three evil) and evil at 10 (Oberon); Classic a little good.
    expect([5, 6, 7, 8, 9, 10].map((n) => questBalance(quest.QUEST_PRESETS.first.rules, n).score).every((x) => Math.abs(x) <= 1)).toBe(true);
    expect([7, 8, 9, 10].map((n) => questBalance(quest.QUEST_PRESETS.full.rules, n).score)).toEqual([5, 4, 0, -4]);
    expect([7, 8, 9, 10].map((n) => questBalance(quest.QUEST_PRESETS.classic.rules, n).score)).toEqual([3, 2, 2, 0]);
    // At 5–6 nothing evens out Percival: Full (without the Spy there) leans good, and the meter says so.
    expect(questBalance(quest.QUEST_PRESETS.full.rules, 5).score).toBe(2);
    expect(questBalance({ ...quest.QUEST_PRESETS.full.rules, lady: true }, 5).score).toBe(4);
    // On the rulebook's table at 8 the base rounds to 0, so only the characters are listed.
    expect(questBalance({ percival: true, morgana: true }, 8).breakdown).toEqual([
      { label: 'percival', points: 4 },
      { label: 'morgana', points: -2 },
    ]);
    // Oberon alone helps evil a lot, even on the table that suits him best; on Full's own table he's made up for.
    expect(questBalance({ oberon: true }, 8).warnings).toContain('oberonStrong');
    expect(questBalance(quest.QUEST_PRESETS.full.rules, 12).warnings).not.toContain('oberonStrong');
    // At 10 Full plays the rulebook's table, where Oberon tips it towards evil (about 42%): the default room says so.
    expect(questBalance(quest.QUEST_PRESETS.full.rules, 10).warnings).toContain('oberonStrong');
  });
});

describe('quest knowledge', () => {
  const s = setupWith(['merlin', 'percival', 'servant', 'assassin', 'morgana', 'mordred', 'oberon', 'servant', 'servant', 'servant']);

  it('shows Merlin every evil player except Mordred', () => {
    expect(knowledgeOf(s, 'p0')).toEqual({ kind: 'evil', players: ['p3', 'p4', 'p6'] });
  });
  it('shows Percival Merlin and Morgana', () => {
    expect(knowledgeOf(s, 'p1')).toEqual({ kind: 'merlinCandidates', players: ['p0', 'p4'] });
  });
  it('hides Oberon from evil and evil from Oberon', () => {
    expect(knowledgeOf(s, 'p3')).toEqual({ kind: 'team', players: ['p4', 'p5'] });
    expect(knowledgeOf(s, 'p6')).toEqual({ kind: 'none' });
  });
  it('drops ritual lines for powers that are off', () => {
    expect(ritualScript(setupWith(five))).not.toContain('percivalOpen');
    expect(ritualScript(s)).toEqual(expect.arrayContaining(['evilOpenNotOberon', 'evilThumbsNotMordred', 'merlinMorganaThumbs']));
  });
});

describe('quest flow', () => {
  it('rotates the Commander left after a rejection and after a chapter', () => {
    const s = setupWith(five, {}, 1);
    let st = initialQuestState(s);
    expect(st.commander).toBe('p1');
    st = applyQuestStep(s, st, { kind: 'propose', team: ['p1', 'p2'] });
    st = applyQuestStep(s, st, allNo(s));
    expect(st.commander).toBe('p2');
    expect(st.rejections).toBe(1);
    st = applyQuestStep(s, st, { kind: 'propose', team: ['p1', 'p2'] });
    st = applyQuestStep(s, st, allYes(s));
    st = applyQuestStep(s, st, play(['p1', 'p2']));
    expect(st.commander).toBe('p3');
    expect(st.rejections).toBe(0);
    expect(st.results[0]?.winner).toBe('good');
  });

  it('gives evil the game on the fifth rejection in a chapter', () => {
    const s = setupWith(five);
    const steps: QuestStep[] = [];
    for (let i = 0; i < 5; i++) steps.push({ kind: 'propose', team: ['p0', 'p1'] }, allNo(s));
    const end = replayQuest(s, steps).states.at(-1)!;
    expect(end).toMatchObject({ phase: 'over', winner: 'evil', reason: 'rejections' });
  });

  it('needs two Betrayals on chapter 4 at 7+ players', () => {
    const roles: QuestRole[] = ['merlin', 'servant', 'servant', 'servant', 'assassin', 'minion', 'minion'];
    const s = setupWith(roles);
    const steps: QuestStep[] = [];
    const run = (size: number, betray: string[]) => {
      const team = ids(7).slice(0, size).concat(betray.filter((b) => !ids(7).slice(0, size).includes(b))).slice(-size);
      steps.push({ kind: 'propose', team }, allYes(s), play(team, betray));
    };
    run(setupTeams(s)[0]!, []);
    run(setupTeams(s)[1]!, ['p4']);
    run(setupTeams(s)[2]!, []);
    run(setupTeams(s)[3]!, ['p4']);
    const st = replayQuest(s, steps).states.at(-1)!;
    expect(st.results.map((r) => r.winner)).toEqual(['good', 'evil', 'good', 'good']);
    expect(st.phase).toBe('guess');
  });

  it('rejects votes from anyone who is not seated', () => {
    const s = setupWith(five);
    let st = applyQuestStep(s, initialQuestState(s), { kind: 'propose', team: ['p0', 'p1'] });
    expect(questStepProblem(s, st, { kind: 'vote', votes: { ...allNo(s).votes, ghost: true, ghost2: true } })).toMatch(/seated/);
    st = applyQuestStep(s, st, allNo(s));
    expect(st.rejections).toBe(1);
  });

  it('rejects a good player playing Betrayal and a wrong team size', () => {
    const s = setupWith(five);
    let st = initialQuestState(s);
    expect(questStepProblem(s, st, { kind: 'propose', team: ['p0'] })).toMatch(/needs 2/);
    st = applyQuestStep(s, st, { kind: 'propose', team: ['p0', 'p1'] });
    st = applyQuestStep(s, st, allYes(s));
    expect(questStepProblem(s, st, play(['p0', 'p1'], ['p1']))).toMatch(/only play Success/);
  });

  it('lets evil win by guessing Merlin and lose by missing', () => {
    const s = setupWith(five);
    const good: QuestStep[] = [];
    for (const size of [2, 3, 2]) {
      const team = ids(5).slice(0, size);
      good.push({ kind: 'propose', team }, allYes(s), play(team));
    }
    expect(replayQuest(s, [...good, { kind: 'guess', target: 'p0' }]).states.at(-1)).toMatchObject({ winner: 'evil', reason: 'guessed' });
    expect(replayQuest(s, [...good, { kind: 'guess', target: 'p1' }]).states.at(-1)).toMatchObject({ winner: 'good', reason: 'missed' });
    expect(questStepProblem(s, replayQuest(s, good).states.at(-1)!, { kind: 'guess', target: 'p3' })).toMatch(/good side/);
  });

  it('runs the Spy from the right of the first Commander, after chapters 2–4, with no repeat inspections', () => {
    const roles: QuestRole[] = ['merlin', 'servant', 'servant', 'servant', 'assassin', 'minion', 'minion'];
    const s = setupWith(roles, { lady: true }, 2);
    let st = initialQuestState(s);
    expect(st.spy).toBe('p1');
    const chapter = (betray: string[] = []) => {
      const team = ids(7).slice(7 - setupTeams(s)[st.chapter - 1]!);
      st = applyQuestStep(s, st, { kind: 'propose', team });
      st = applyQuestStep(s, st, allYes(s));
      st = applyQuestStep(s, st, play(team, betray));
    };
    chapter();
    expect(st.phase).toBe('propose');
    chapter(['p4']);
    expect(st.phase).toBe('spy');
    expect(questStepProblem(s, st, { kind: 'spy', target: 'p1' })).toMatch(/themselves/);
    st = applyQuestStep(s, st, { kind: 'spy', target: 'p4' });
    expect(st.spyChecks[0]).toMatchObject({ spy: 'p1', target: 'p4', side: 'evil' });
    chapter();
    expect(st.phase).toBe('spy');
    expect(st.spy).toBe('p4');
    expect(questStepProblem(s, st, { kind: 'spy', target: 'p1' })).toMatch(/already been/);
  });

  it('flags later steps that become illegal after an earlier edit', () => {
    const s = setupWith(five);
    const steps: QuestStep[] = [{ kind: 'propose', team: ['p0', 'p1'] }, allYes(s), play(['p0', 'p1'])];
    steps[0] = { kind: 'propose', team: ['p3', 'p4'] };
    const r = replayQuest(s, steps);
    expect(r.invalidFrom).toBe(2);
  });
});

describe('quest dealing', () => {
  it('deals named Polashi cards, using the 11–15 extras only once the original ten run out', () => {
    let seed = 7;
    const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const players = ids(15).map((id) => ({ id, name: id }));
    const setup = dealQuest(players, { percival: true }, random, cardFaces('polashi'));
    const faces = Object.values(setup.cards);
    expect(new Set(faces).size).toBe(15);
    expect(faces).toEqual(expect.arrayContaining(['mirMadan', 'mohonLal', 'mirJafar', 'siraj', 'lutfunnesa', 'deBusi', 'saintFrey', 'ghoseti', 'rayDurlov', 'umichad']));
    const small = dealQuest(ids(10).map((id) => ({ id, name: id })), {}, random, cardFaces('polashi'));
    expect(Object.values(small.cards)).not.toEqual(expect.arrayContaining(['robertClive']));
    expect(Object.values(small.cards)).toContain('mohonLal');
  });

  // Every mix of characters a host can choose, including Full's Spy from 7 players.
  const mixes: quest.QuestRuleChoices[] = [];
  for (let bits = 0; bits < 16; bits++) {
    for (const lady of [false, true, quest.SPY_FROM_7] as const) {
      const [percival, morgana, mordred, oberon] = [1, 2, 4, 8].map((b) => (bits & b) !== 0);
      mixes.push({ percival, morgana, mordred, oberon, lady });
    }
  }
  const generic = new Set(Object.keys(quest.QUEST_ROLES));

  it('gives every Polashi card a name of its own at 5–15 players, whatever the characters (no generic Avalon face)', () => {
    let seed = 11;
    const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let n = 5; n <= 15; n++) {
      const players = ids(n).map((id) => ({ id, name: id }));
      for (const rules of mixes) {
        // Polashi has ten named good characters and six named evil ones.
        const { good, evil } = tableFor(n, rules);
        expect(good, `${n} players, ${JSON.stringify(rules)}`).toBeLessThanOrEqual(10);
        expect(evil).toBeLessThanOrEqual(6);
        for (let deal = 0; deal < 3; deal++) {
          const faces = Object.values(dealQuest(players, rules, random, cardFaces('polashi')).cards);
          expect(faces.filter((f) => generic.has(f)), `${n} players, ${JSON.stringify(rules)}`).toEqual([]);
          expect(new Set(faces).size).toBe(n);
        }
      }
    }
  });

  it('deals Avalon its own role cards, as before', () => {
    let seed = 5;
    const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (const n of [5, 10, 15]) {
      for (const rules of mixes) {
        const setup = dealQuest(ids(n).map((id) => ({ id, name: id })), rules, random, cardFaces('avalon'));
        expect(setup.cards).toEqual(setup.roles);
      }
    }
  });
});
