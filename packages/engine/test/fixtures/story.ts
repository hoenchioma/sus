// A small story for the engine tests only (never listed in STORIES). Every private text carries a marker, like
// BACKSTORY-b or PRIVATE-1-c, so the tests can check that nothing reaches a phone, or the TV, it isn't meant for.
import type { mystery } from '../../src';

type Character = mystery.Character;

const character = (id: string, core: boolean, extra: Partial<Character> = {}): Character => ({
  id,
  name: `Name-${id}`,
  role: `Role-${id}`,
  pronouns: 'they/them',
  core,
  costume: `COSTUME-${id}`,
  publicBio: `Bio-${id}`,
  backstory: `BACKSTORY-${id}`,
  secrets: [
    { id: `${id}-s1`, text: `SECRET-${id}-1`, weight: 2 },
    { id: `${id}-s2`, text: `SECRET-${id}-2`, weight: 1 },
  ],
  goals: [
    { id: `${id}-g1`, text: `GOAL-${id}-1`, points: 2 },
    { id: `${id}-g2`, text: `GOAL-${id}-2`, points: 1 },
  ],
  knows: [`KNOWS-${id}`],
  ...extra,
});

const direction = (act: number, to: string, fallback?: mystery.Audience) => ({ to, text: `DIR-${act}-${to}`, ...(fallback ? { fallback } : {}) });

/** Four core characters (a is the killer) and two optional ones (e, f), for 4–6 players. */
export const FIXTURE: mystery.Story = {
  id: 'fixture',
  title: 'The Test Manor',
  tagline: 'Somebody did it.',
  tone: 'spooky-comedic',
  setting: 'A manor, tonight',
  minPlayers: 4,
  maxPlayers: 6,
  intro: 'INTRO: Welcome to the manor.',
  victim: { name: 'Lord Victim', description: 'Recently deceased.' },
  characters: [
    character('a', true, { killer: true, killerTruth: 'KILLER-TRUTH-a' }),
    character('b', true),
    character('c', true),
    character('d', true),
    character('e', false),
    character('f', false),
  ],
  acts: [
    {
      title: 'The body',
      narration: 'NARRATION-1',
      hostNotes: 'HOSTNOTES-1',
      directions: [direction(1, 'a'), direction(1, 'b'), direction(1, 'c'), direction(1, 'd'), direction(1, 'e'), direction(1, 'f', 'b')],
    },
    {
      title: 'The will',
      narration: 'NARRATION-2',
      directions: [direction(2, 'a'), direction(2, 'b'), direction(2, 'c'), direction(2, 'd'), direction(2, 'e'), direction(2, 'f', 'b')],
    },
    { title: 'The storm', narration: 'NARRATION-3', hostNotes: 'HOSTNOTES-3', directions: [] },
  ],
  clues: [
    { id: 'o1', text: 'PUBLIC-0', act: 0, to: 'public', pointsTo: [] },
    { id: 'o2', text: 'PRIVATE-0-b', act: 0, to: 'b', pointsTo: [] },
    { id: 'c1', text: 'PUBLIC-1', act: 1, to: 'public', pointsTo: ['a', 'b', 'c'] },
    { id: 'c1c', text: 'PRIVATE-1-c', act: 1, to: 'c', pointsTo: ['d'] },
    { id: 'c1e', text: 'PRIVATE-1-e', act: 1, to: 'e', fallback: 'd', pointsTo: ['b'] },
    { id: 'c2', text: 'PUBLIC-2', act: 2, to: 'public', pointsTo: ['b', 'c', 'd'] },
    { id: 'c2a', text: 'PRIVATE-2-a', act: 2, to: 'a', pointsTo: ['c'] },
    { id: 'k1', text: 'KEY-3-b', act: 3, to: 'b', pointsTo: ['a', 'b'], key: true },
    { id: 'k2', text: 'KEY-3-f', act: 3, to: 'f', fallback: 'c', pointsTo: ['a', 'd'], key: true },
    { id: 'c3', text: 'PUBLIC-3', act: 3, to: 'public', pointsTo: ['d'] },
  ],
  solution: { killer: 'a', how: 'SOLUTION-HOW', why: 'SOLUTION-WHY', reveal: ['REVEAL-1', 'REVEAL-2', 'REVEAL-3'] },
  detectiveRole: { name: 'Inspector', brief: 'Solve it.' },
};
