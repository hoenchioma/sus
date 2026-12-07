// Test rooms: the Mafia, Polashi/Avalon and hidden-word dummies play whole games on their own, every move legal and
// only ever their own, and the host's jumps reach where they point.
import { describe, expect, it } from 'vitest';
import {
  apply,
  createRoom,
  dummyMoves,
  dummyTurn,
  finishStep,
  join,
  jumpTo,
  mafiaBot,
  quest,
  tick,
  words,
  type BotGame,
  type Env,
  type GameBot,
  type Member,
  type Room,
  type RoleCounts,
  type RuleChoices,
} from '../src';

/** A seeded random source, so a failing game can be replayed. */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeEnv(seed: number): Env {
  let n = 0;
  return { now: 1_000_000, random: seeded(seed), id: () => `id${seed}-${++n}` };
}

const NAMES = ['Ana', 'Bo', 'Cy', 'Di', 'Ed', 'Fa', 'Gu', 'Hu', 'Io', 'Jo'];

const mafiaGame: BotGame<Room, Parameters<typeof apply>[2]> = { bot: mafiaBot, apply, tick };
const questGame: BotGame<quest.QuestRoom, quest.QuestCommand> = { bot: quest.questBot, apply: quest.applyQuest, tick: quest.tickQuest };
const wordsGame: BotGame<words.WordsRoom, words.WordsCommand> = { bot: words.wordsBot, apply: words.applyWords, tick: words.tickWords };

function mafiaRoom(seed: number, players: number, counts: RoleCounts, settings: Partial<Room['settings']> = {}, rules: RuleChoices = {}) {
  const env = makeEnv(seed);
  const room = createRoom('TEST', 0);
  room.test = true;
  for (const name of NAMES.slice(0, players)) (join(room, name, env) as Member).bot = true;
  const host = room.hostId!;
  expect(apply(room, host, { type: 'configure', settings: { ...settings, counts, rules } }, env)).toBeNull();
  expect(apply(room, host, { type: 'start' }, env)).toBeNull();
  return { room, env };
}

function questRoom(seed: number, players: number, rules: quest.QuestRuleChoices = {}, skin: quest.QuestSkinId = 'polashi') {
  const env = makeEnv(seed);
  const room = quest.createQuestRoom('TEST', 0, skin);
  room.test = true;
  for (const name of NAMES.slice(0, players)) (quest.joinQuest(room, name, env) as Member).bot = true;
  expect(quest.applyQuest(room, room.hostId!, { type: 'configure', settings: { rules } }, env)).toBeNull();
  expect(quest.applyQuest(room, room.hostId!, { type: 'start' }, env)).toBeNull();
  return { room, env };
}

function wordsRoom(seed: number, players: number) {
  const env = makeEnv(seed);
  const room = words.createWordsRoom('TEST', 0);
  room.test = true;
  for (const name of NAMES.slice(0, players)) (words.joinWords(room, name, env) as Member).bot = true;
  expect(words.applyWords(room, room.hostId!, { type: 'start' }, env)).toBeNull();
  return { room, env };
}

/**
 * Plays a game the way the dummies and the host's jump do, one move at a time, checking each move: it is accepted, and
 * nobody else's choices change while the game stays on the same step.
 */
function playChecked<R extends { members: Member[]; hostId: string | null }, C>(
  room: R,
  game: BotGame<R, C>,
  env: Env,
  done: (room: R) => boolean,
  stepOf: (room: R) => string,
  choiceOf: (room: R, id: string) => unknown,
  cap = 3000,
) {
  for (let steps = 0; steps < cap; steps++) {
    if (done(room)) return steps;
    const moves = dummyMoves(room, game, env);
    const move = moves[Math.floor(env.random() * moves.length)];
    if (move) {
      const stage = stepOf(room);
      const others = room.members.filter((m) => m.id !== move.id).map((m) => JSON.stringify(choiceOf(room, m.id)));
      const error = game.apply(room, move.id, move.cmd, env);
      expect(error, `${JSON.stringify(move.cmd)} at ${stage}`).toBeNull();
      if (stepOf(room) === stage) expect(room.members.filter((m) => m.id !== move.id).map((m) => JSON.stringify(choiceOf(room, m.id)))).toEqual(others);
      continue;
    }
    const before = JSON.stringify(room);
    const press = game.bot.advance(room, env);
    if (press !== null) game.apply(room, room.hostId!, press, env);
    if (JSON.stringify(room) !== before) continue;
    game.bot.skipTimer(room, env);
    game.tick(room, env);
    if (JSON.stringify(room) === before) throw new Error(`stuck at ${stepOf(room)}`);
  }
  throw new Error(`not done after ${cap} steps, at ${stepOf(room)}`);
}

const mafiaStep = (room: Room) => `${room.phase}/${room.night ? `n${room.night.number}:${room.night.stage}:${room.night.current}` : ''}${room.day ? `d${room.day.number}:${room.day.stage}` : ''}`;
const mafiaChoice = (room: Room, id: string) => [
  room.revealed.includes(id),
  room.night?.cards[id],
  room.night?.mafiaVotes[id],
  room.night?.ready.includes(id),
  room.night?.done.includes(id),
  room.day?.votes[id],
  room.day?.ghostVotes[id],
];

const questStep = (room: quest.QuestRoom) => `${room.phase}/${room.steps.length}`;
const questChoice = (room: quest.QuestRoom, id: string) => [room.revealed.includes(id), room.pendingVotes[id], room.pendingPlays[id]];

const wordsStep = (room: words.WordsRoom) => `${room.phase}/${room.round?.number}:${room.round?.stage}`;
const wordsChoice = (room: words.WordsRoom, id: string) => [room.round?.seen.includes(id), room.round?.votes[id]];

const CLASSIC: RoleCounts = { mafia: 2, doctor: 1, detective: 1, villager: 3 };
const BUSY: RoleCounts = { mafia: 1, godfather: 1, roleblocker: 1, doctor: 1, detective: 1, bodyguard: 1, mayor: 1, vigilante: 1, lover: 1, jester: 1 };

describe('Mafia dummies', () => {
  it.each([
    ['quick night', 7, CLASSIC, {}, {}],
    ['narrated night', 7, CLASSIC, { nightStyle: 'narrated' as const }, {}],
    ['every power, ghost votes, host breaks ties', 10, BUSY, {}, { deathReveal: 'none', deadCanTalk: true, ghostVote: true, tieBreak: 'host', votesNeeded: 'plurality' }],
    ['every power, narrated', 10, BUSY, { nightStyle: 'narrated' as const }, { tieBreak: 'random', protectorsAlternate: true }],
  ])('play a whole game on their own (%s)', (_, players, counts, settings, rules) => {
    for (let seed = 1; seed <= 12; seed++) {
      const { room, env } = mafiaRoom(seed, players, counts, settings, rules as RuleChoices);
      const steps = playChecked(room, mafiaGame, env, (r) => r.phase === 'over', mafiaStep, mafiaChoice);
      expect(room.winner).not.toBeNull();
      expect(steps).toBeLessThan(3000);
    }
  });

  it('jumps reach every point offered', () => {
    const { room } = mafiaRoom(3, 7, CLASSIC);
    const targets = mafiaBot.targets(room);
    expect(targets.map((t) => t.id)).toEqual(['night:1', 'day:1', 'night:2', 'day:2', 'over']);
    for (const [i, target] of targets.entries()) {
      const copy = structuredClone(room);
      const result = jumpTo(copy, mafiaGame, target.id, makeEnv(100 + i));
      expect(result.reached, target.id).toBe(true);
      expect(mafiaBot.reached(copy, target.id)).toBe(true);
      if (target.id === 'over') expect(copy.phase).toBe('over');
      if (target.id === 'day:2' && copy.phase !== 'over') expect(copy.day?.number).toBe(2);
    }
  });

  it('jumps work in a narrated night and move people too', () => {
    const { room } = mafiaRoom(4, 7, CLASSIC, { nightStyle: 'narrated' });
    // One real person among the dummies: a jump plays for them as well.
    room.members[0]!.bot = false;
    const result = jumpTo(room, mafiaGame, 'night:2', makeEnv(9));
    expect(result.reached).toBe(true);
    expect(room.phase === 'over' || room.night?.number === 2).toBe(true);
  });

  it('wait for night to fall in a narrated night, and the test timer skip ends it', () => {
    const { room, env } = mafiaRoom(6, 7, CLASSIC, { nightStyle: 'narrated' });
    finishStep(room, mafiaGame, env);
    expect(room.night?.stage).toBe('dusk');
    // Nobody has a move and there's nothing for the host to press: everyone is closing their eyes.
    for (const m of room.members) expect(mafiaBot.move(room, m.id, env)).toBeNull();
    expect(mafiaBot.advance(room, env)).toBeNull();
    mafiaBot.skipTimer(room, env);
    tick(room, env);
    expect(room.night?.stage).toBe('awake');
    expect(room.cue?.id).toBe(`wake:${room.night!.queue[0]!.key}`);
  });

  it("finish step leaves alone a dummy whose phone a person has open", () => {
    const { room, env } = mafiaRoom(5, 7, CLASSIC);
    const held = room.members[1]!;
    finishStep(room, mafiaGame, env, new Set([held.id]));
    expect(room.revealed).not.toContain(held.id);
    expect(room.revealed).toHaveLength(6);
  });

  it('a host who leaves hands over to a person, never a dummy, and the announcement names who it really went to', () => {
    const env = makeEnv(3);
    const room = createRoom('TEST', 0);
    room.test = true;
    const tester = join(room, 'Tester', env) as Member;
    for (const name of ['Dummy 1', 'Dummy 2', 'Dummy 3']) (join(room, name, env) as Member).bot = true;
    const guest = join(room, 'Guest', env) as Member;
    expect(apply(room, tester.id, { type: 'configure', settings: { counts: { mafia: 1, villager: 4 } } }, env)).toBeNull();
    expect(apply(room, tester.id, { type: 'start' }, env)).toBeNull();
    expect(apply(room, tester.id, { type: 'leave' }, env)).toBeNull();
    expect(room.hostId).toBe(guest.id);
    expect(JSON.stringify(room)).toContain('Guest is now the host');
    expect(JSON.stringify(room)).not.toContain('Dummy 1 is now the host');
  });

  it('finish step makes every owed dummy move and nobody else', () => {
    const { room, env } = mafiaRoom(5, 7, CLASSIC);
    const person = room.members[0]!;
    person.bot = false;
    finishStep(room, mafiaGame, env);
    // Everyone but the person has seen their role, so the game still waits on them.
    expect(room.phase).toBe('reveal');
    expect(room.revealed).not.toContain(person.id);
    expect(room.revealed).toHaveLength(6);
    apply(room, person.id, { type: 'seenRole' }, env);
    expect(room.phase).toBe('night');
    finishStep(room, mafiaGame, env);
    // Every dummy answered both night cards; only the person's are open.
    for (const m of room.members) {
      const open = room.night?.cards[m.id]?.some((c) => c.target === undefined) ?? false;
      expect(open).toBe(m.id === person.id);
    }
  });

  it('a dummy someone is playing from its phone waits for them', () => {
    const { room, env } = mafiaRoom(6, 7, CLASSIC);
    const held = new Set(room.members.slice(1, 3).map((m) => m.id));
    for (let i = 0; i < 20; i++) dummyTurn(room, mafiaGame, env, held);
    for (const id of held) expect(room.revealed).not.toContain(id);
    expect(dummyMoves(room, mafiaGame, env, held)).toEqual([]);
  });

  it('offers nothing in the lobby or once the game is over', () => {
    const room = createRoom('TEST', 0);
    expect(mafiaBot.targets(room)).toEqual([]);
    expect(mafiaBot.advance(room, makeEnv(1))).toBeNull();
    const { room: done } = mafiaRoom(8, 7, CLASSIC);
    jumpTo(done, mafiaGame, 'over', makeEnv(2));
    expect(mafiaBot.targets(done)).toEqual([]);
    expect(mafiaBot.advance(done, makeEnv(2))).toBeNull();
  });
});

describe('Polashi/Avalon dummies', () => {
  it.each([
    ['plain', 5, {}],
    ['every power and the Spy', 10, { percival: true, morgana: true, mordred: true, oberon: true, lady: true }],
    ['big table', 15, { percival: true, morgana: true, lady: true }],
  ])('play a whole game on their own (%s)', (_, players, rules) => {
    const endings = new Set<string>();
    for (let seed = 1; seed <= 15; seed++) {
      const { room, env } = questRoom(seed, players, rules);
      playChecked(room, questGame, env, (r) => r.phase === 'over', questStep, questChoice);
      const state = quest.questRoomState(room)!;
      expect(state.winner).not.toBeNull();
      endings.add(state.reason!);
    }
    // Evil dummies do betray: games are lost on chapters, not only won.
    expect(endings.has('chapters') || endings.has('rejections')).toBe(true);
  });

  it('jumps reach every point offered', () => {
    const { room } = questRoom(2, 7, { lady: true });
    const targets = quest.questBot.targets(room);
    expect(targets.map((t) => t.id)).toEqual(['chapter:1', 'chapter:2', 'chapter:3', 'chapter:4', 'chapter:5', 'guess', 'over']);
    expect(targets[0]!.label).toContain('অধ্যায়');
    for (const [i, target] of targets.entries()) {
      const copy = structuredClone(room);
      expect(jumpTo(copy, questGame, target.id, makeEnv(50 + i)).reached, target.id).toBe(true);
    }
    const avalon = questRoom(2, 7, {}, 'avalon').room;
    expect(quest.questBot.targets(avalon)[0]!.label).toBe('Quest 1');
  });

  it('a guess jump ends on the guess when good wins three chapters', () => {
    let guessed = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const { room } = questRoom(seed, 5);
      expect(jumpTo(room, questGame, 'guess', makeEnv(seed)).reached).toBe(true);
      if (room.phase === 'game') {
        expect(quest.questRoomState(room)!.phase).toBe('guess');
        guessed++;
      }
    }
    expect(guessed).toBeGreaterThan(0);
  });

  it('good dummies never betray', () => {
    const { room, env } = questRoom(4, 8);
    let plays = 0;
    for (let i = 0; i < 2000 && room.phase !== 'over'; i++) {
      for (const m of room.members) {
        const cmd = quest.questBot.move(room, m.id, env);
        if (cmd?.type !== 'play') continue;
        plays++;
        if (quest.sideOf(room.setup!.roles[m.id]!) === 'good') expect(cmd.card).toBe('success');
      }
      if (dummyTurn(room, questGame, env) === 'none') {
        const press = quest.questBot.advance(room, env);
        if (press) quest.applyQuest(room, room.hostId!, press, env);
      }
    }
    expect(room.phase).toBe('over');
    expect(plays).toBeGreaterThan(0);
  });
});

describe('Hidden-word dummies', () => {
  it('play rounds on their own: the word, the vote and the guess on the grid', () => {
    let guesses = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const { room, env } = wordsRoom(seed, 5);
      playChecked(room, wordsGame, env, (r) => (r.round?.number ?? 0) >= 3 && r.round?.stage === 'result', wordsStep, wordsChoice);
      expect(room.history).toHaveLength(3);
      guesses += room.history.filter((r) => r.guess !== null).length;
      const total = Object.values(room.scores).reduce((a, b) => a + b, 0);
      expect(total).toBeGreaterThan(0);
    }
    expect(guesses).toBeGreaterThan(0);
  });

  it('jumps reach every point offered', () => {
    const { room } = wordsRoom(1, 4);
    const targets = words.wordsBot.targets(room);
    expect(targets.map((t) => t.id)).toEqual(['scores:1', 'round:2', 'round:3', 'round:4']);
    for (const [i, target] of targets.entries()) {
      const copy = structuredClone(room);
      expect(jumpTo(copy, wordsGame, target.id, makeEnv(i)).reached, target.id).toBe(true);
    }
    const copy = structuredClone(room);
    jumpTo(copy, wordsGame, 'scores:1', makeEnv(7));
    expect(copy.round?.stage).toBe('result');
    expect(copy.round?.number).toBe(1);
  });

  it('the clues wait for the host: dummies have nothing to do then', () => {
    const { room, env } = wordsRoom(2, 4);
    finishStep(room, wordsGame, env);
    expect(room.round?.stage).toBe('clues');
    expect(dummyMoves(room, wordsGame, env)).toEqual([]);
    expect(words.wordsBot.advance(room, env)).toEqual({ type: 'admin', action: { kind: 'skip', stage: 'clues' } });
  });
});

describe('test rooms', () => {
  it('dummies are never the host, and never in the offline notice', () => {
    const env = makeEnv(1);
    const room = createRoom('TEST', 0);
    room.test = true;
    const host = join(room, 'Host', env) as Member;
    for (const name of ['D1', 'D2', 'D3', 'D4']) (join(room, name, env) as Member).bot = true;
    // The host leaves: nobody real is here, so nobody takes over (a dummy never does).
    apply(room, host.id, { type: 'leave' }, env);
    expect(room.hostId).toBeNull();
    tick(room, { ...env, now: env.now + 120_000 });
    expect(room.hostId).toBeNull();
    const person = join(room, 'Real', env) as Member;
    tick(room, env);
    expect(room.hostId).toBe(person.id);
  });

  it('the test flag stays with the room through a game switch', () => {
    const room = createRoom('TEST', 0);
    room.test = true;
    const people = quest.questRoomWithPeople(room) as quest.QuestRoom;
    expect(people.test).toBe(true);
    expect((words.wordsRoomWithPeople(people) as words.WordsRoom).test).toBe(true);
    expect(quest.questRoomWithPeople(createRoom('NORM', 0))).not.toHaveProperty('test');
  });

  it('bots never return a host-only command as a move', () => {
    const check = <R, C extends { type: string }>(bot: GameBot<R, C>, room: R, ids: string[], env: Env) => {
      for (const id of ids) expect(bot.move(room, id, env)?.type).not.toBe('admin');
    };
    const { room, env } = mafiaRoom(1, 7, CLASSIC);
    for (let i = 0; i < 50 && room.phase !== 'over'; i++) {
      check(mafiaBot, room, room.members.map((m) => m.id), env);
      jumpTo(room, mafiaGame, 'over', env, 5);
    }
  });
});
