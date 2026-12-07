import { describe, expect, it } from 'vitest';
import { mystery } from '../src';

const { checkStory, castFor, STORIES } = mystery;
type Story = mystery.Story;

/** A minimal story that passes the checker, to mutate in the tests below. */
function sample(): Story {
  const ch = (id: string, core: boolean, extra: Partial<mystery.Character> = {}): mystery.Character => ({
    id, name: id, role: 'guest', pronouns: 'they/them', core, costume: '', publicBio: '', backstory: '',
    secrets: [{ id: `${id}-s`, text: 'a secret', weight: 1 }], goals: [{ id: `${id}-g`, text: 'a goal', points: 1 }], knows: [], ...extra,
  });
  const act = (directions: mystery.Act['directions']): mystery.Act => ({ title: 'Act', narration: 'Something happens.', directions });
  const all = ['a', 'b', 'c', 'd', 'e'];
  return {
    id: 'sample', title: 'Sample', tagline: '', tone: 'spooky', setting: '', minPlayers: 4, maxPlayers: 5,
    intro: '', victim: { name: 'V', description: '' },
    characters: [ch('a', true, { killer: true, killerTruth: 'I did it.' }), ch('b', true), ch('c', true), ch('d', true), ch('e', false)],
    acts: [act(all.map((to) => ({ to, text: 'x', fallback: 'public' as const }))), act(all.map((to) => ({ to, text: 'y', fallback: 'public' as const }))), act([])],
    clues: [
      { id: 'c1', text: '', act: 1, to: 'public', pointsTo: ['a', 'b', 'c'] },
      { id: 'c2', text: '', act: 2, to: 'public', pointsTo: ['b', 'c', 'd'] },
      { id: 'k1', text: '', act: 3, to: 'b', pointsTo: ['a', 'b'], key: true },
      { id: 'k2', text: '', act: 3, to: 'e', fallback: 'c', pointsTo: ['a', 'd'], key: true },
    ],
    solution: { killer: 'a', how: '', why: '', reveal: ['It was a.'] },
    detectiveRole: { name: 'Detective', brief: '' },
  };
}

describe('mystery story checker', () => {
  it('accepts a well-formed story at every player count', () => {
    expect(checkStory(sample())).toEqual([]);
    expect(castFor(sample(), 4).map((c) => c.id)).toEqual(['a', 'b', 'c', 'd']);
  });

  it('catches an optional character holding a clue with no fallback', () => {
    const s = sample();
    delete s.clues[3]!.fallback;
    expect(checkStory(s).join('\n')).toMatch(/k2 goes to optional character e and needs a fallback/);
  });

  it('catches key clues that point at more than the killer', () => {
    const s = sample();
    s.clues[3]!.pointsTo = ['a', 'b'];
    expect(checkStory(s).join('\n')).toMatch(/key clues together point at a, b/);
  });

  it('catches a killer who is the obvious suspect early', () => {
    const s = sample();
    s.clues.push({ id: 'early', text: '', act: 1, to: 'public', pointsTo: ['a'] }, { id: 'early2', text: '', act: 1, to: 'public', pointsTo: ['a'] });
    expect(checkStory(s).join('\n')).toMatch(/after act 1, the killer is the single most suspected/);
  });

  it('catches a character with nothing new to do', () => {
    const s = sample();
    s.acts[1].directions = s.acts[1].directions.filter((d) => d.to !== 'd');
    expect(checkStory(s).join('\n')).toMatch(/d gets new private material in only 1 act/);
  });

  it('catches a non-core killer and too few key clues', () => {
    const s = sample();
    s.characters[0]!.core = false;
    s.clues = s.clues.filter((c) => c.id !== 'k2');
    const out = checkStory(s).join('\n');
    expect(out).toMatch(/killer must be a core character/);
    expect(out).toMatch(/at least two key clues/);
  });
});

describe('mystery stories', () => {
  it('have unique ids', () => {
    expect(new Set(STORIES.map((s) => s.id)).size).toBe(STORIES.length);
  });
  for (const story of STORIES) {
    it(`${story.id} passes the checker at every player count`, () => {
      expect(checkStory(story)).toEqual([]);
    });
  }
});
