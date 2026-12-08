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
      ['3/2', '23233'], ['4/2', '23434'], ['4/3', '33444'], ['5/3', '34455'], ['6/3', '34455'], ['6/4', '34455'],
      ['7/4', '44566'], ['7/5', '44556'], ['8/5', '45556'], ['9/5', '45567'], ['10/5', '55567'],
    ]);
    expect(counts.map((n) => at('full', n))).toEqual([
      ['3/2', '23233'], ['4/2', '23434'], ['4/3', '34444'], ['5/3', '45555'], ['5/4', '44555'], ['6/4', '44444'],
      ['7/4', '33456'], ['8/4', '44456'], ['9/4', '44456'], ['10/4', '44566'], ['11/4', '55566'],
    ]);
    expect(counts.map((n) => at('classic', n))).toEqual([
      ['3/2', '23233'], ['4/2', '23434'], ['4/3', '34444'], ['5/3', '45555'], ['6/3', '45555'], ['6/4', '45555'],
      ['7/4', '44566'], ['7/5', '44556'], ['8/5', '45556'], ['9/5', '45567'], ['10/5', '55567'],
    ]);
    // The official 5–10 table stays for Beginner wherever it was already about even.
    for (const n of [5, 6, 8, 9, 10]) expect(QUEST_TABLES.beginner[n]!.teams).toEqual(setupTeams({ players: Array(n) }));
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

  it('follows the characters that are on, not the preset label', () => {
    const full = QUEST_PRESETS.full.rules;
    // Full's characters as they come out at 5–6 (no room for Mordred or Oberon) still get Full's table.
    expect(questTableId(full, 6)).toBe('full');
    expect(questTableId({ percival: true, morgana: true, lady: true }, 6)).toBe('full');
    // Morgana without Percival is locked, so that's a Beginner game.
    expect(questTableId({ morgana: true }, 12)).toBe('beginner');
    // Oberon alone at 10+ leans evil: Full's table, which makes up for him.
    expect(questTableId({ oberon: true }, 12)).toBe('full');
    expect(tableFor(12, { oberon: true }).evil).toBe(4);
    // Full without Oberon at 10+ would lean good on Full's small teams: Beginner's instead.
    expect(questTableId({ ...full, oberon: false }, 12)).toBe('beginner');
    // Percival or the Spy alone at 7–8 lean good: Full's bigger teams.
    expect(questTableId({ percival: true }, 8)).toBe('full');
    expect(questTableId({ lady: true }, 7)).toBe('full');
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

  it('shows each preset about even on its own table, and how toggled characters lean', () => {
    for (let n = 7; n <= 15; n++) {
      for (const preset of ['full', 'classic', 'first'] as const) {
        // Full at 7–8 gets as close as the limits on team sizes allow: about 54%.
        const allowed = preset === 'full' && n <= 8 ? 2 : 1;
        expect(Math.abs(questBalance(quest.QUEST_PRESETS[preset].rules, n).score)).toBeLessThanOrEqual(allowed);
      }
    }
    // At 5–6 nothing evens out Percival and the Spy: Full leans good there, and the meter says so.
    expect(questBalance(quest.QUEST_PRESETS.full.rules, 5).score).toBeGreaterThanOrEqual(4);
    expect(questBalance({ percival: true, morgana: true }, 8).breakdown).toEqual([
      { label: 'base', points: -2 },
      { label: 'percival', points: 4 },
      { label: 'morgana', points: -2 },
    ]);
    // Oberon alone helps evil a lot, even on the table that suits him best; on Full's own table he's made up for.
    expect(questBalance({ oberon: true }, 8).warnings).toContain('oberonStrong');
    expect(questBalance(quest.QUEST_PRESETS.full.rules, 12).warnings).not.toContain('oberonStrong');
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
});
