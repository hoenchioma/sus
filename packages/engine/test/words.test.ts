import { describe, expect, it } from 'vitest';
import { words, type Env, type Member } from '../src';

const { applyWords, createWordsRoom, joinWords, setWordsConnected, tickWords, useWordsRejoinCode, viewWords, wordsNextAlarm, TOPICS, GRID_WORDS, gridOf } = words;
type WordsRoom = words.WordsRoom;

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function room(players: number, seed = 1, discussionSeconds = 0) {
  const random = rng(seed);
  let n = 0;
  let now = 0;
  const env = (): Env => ({ now, random, id: () => `id${seed}-${++n}` });
  const r = createWordsRoom('WORD', 0);
  const members = Array.from({ length: players }, (_, i) => joinWords(r, `P${i}`, env()) as Member);
  const host = members[0]!.id;
  const run = (id: string, cmd: words.WordsCommand) => applyWords(r, id, cmd, env());
  expect(run(host, { type: 'configure', settings: { discussionSeconds } })).toBeNull();
  expect(run(host, { type: 'start' })).toBeNull();
  return { r, members, host, run, env, advance: (ms: number) => (now += ms) };
}

/** "Done, I said my clue", for the turn the room is on now. */
const done = (r: WordsRoom): words.WordsCommand => ({ type: 'clueDone', turn: r.round!.turn });
/** The host's skip, for the stage (and clue turn) the room is on now. */
const skip = (r: WordsRoom): words.WordsCommand => ({ type: 'admin', action: { kind: 'skip', stage: r.round!.stage, turn: r.round!.turn } });

/** Everyone looks at their word and says a clue, in order. */
function toVote(r: WordsRoom, run: (id: string, c: words.WordsCommand) => string | null) {
  for (const id of r.round!.order) run(id, { type: 'seen' });
  expect(r.round!.stage).toBe('clues');
  for (const id of [...r.round!.order]) expect(run(id, done(r))).toBeNull();
  expect(r.round!.stage).toBe('vote');
}

describe('word game', () => {
  it('goes round the table again for each clue round, skipping players who have left', () => {
    const random = rng(4);
    let n = 0;
    const env = (): Env => ({ now: 0, random, id: () => `cr-${++n}` });
    const r = createWordsRoom('WORD', 0);
    const members = Array.from({ length: 3 }, (_, i) => joinWords(r, `P${i}`, env()) as Member);
    const run = (id: string, cmd: words.WordsCommand) => applyWords(r, id, cmd, env());
    run(members[0]!.id, { type: 'configure', settings: { discussionSeconds: 0, clueRounds: 9 } });
    expect(r.settings.clueRounds).toBe(3);
    run(members[0]!.id, { type: 'configure', settings: { clueRounds: 2 } });
    run(members[0]!.id, { type: 'start' });
    for (const id of r.round!.order) run(id, { type: 'seen' });
    const order = [...r.round!.order];
    const speakers: string[] = [];
    for (let i = 0; i < 6 && r.round!.stage === 'clues'; i++) {
      const v = viewWords(r, 'tv').round!;
      expect(v.clueRound).toBe(Math.floor(i / 3) + 1);
      expect(v.clueRounds).toBe(2);
      speakers.push(v.turn!);
      // A stale "done" for the previous turn changes nothing.
      if (i > 0) expect(run(v.turn!, { type: 'clueDone', turn: i - 1 })).toBeNull();
      expect(run(v.turn!, { type: 'clueDone', turn: i })).toBeNull();
    }
    expect(speakers).toEqual([...order, ...order]);
    expect(r.round!.stage).toBe('vote');
  });

  it('has enough words in every topic, in both languages', () => {
    expect(new Set(TOPICS.map((t) => t.id)).size).toBe(TOPICS.length);
    for (const t of TOPICS) {
      expect(t.words.length).toBe(GRID_WORDS);
      expect(t.words.every((w) => w.en.trim() && w.bn.trim())).toBe(true);
      expect(new Set(t.words.map((w) => w.en)).size).toBe(t.words.length);
      expect(new Set(t.words.map((w) => w.bn)).size).toBe(t.words.length);
    }
  });

  it('shows the word to everyone but the impostor, and nothing secret to the TV', () => {
    const { r, members } = room(5);
    const impostor = r.round!.impostor;
    for (const m of members) {
      const v = viewWords(r, m.id);
      expect(v.you!.impostor).toBe(m.id === impostor);
      expect(v.you!.word).toEqual(m.id === impostor ? null : TOPICS.find((t) => t.id === r.round!.topic)!.words[r.round!.word]);
      expect(v.you!.choices).toEqual([]);
    }
    // Player ids are public; what must stay hidden is anything marking one of them as the impostor, and the word.
    const tv = viewWords(r, 'tv');
    expect(tv.you).toBeNull();
    expect(tv.round!.result).toBeNull();
    expect(JSON.stringify(tv)).not.toContain('"word"');
  });

  it('lets a caught impostor guess, and scores each ending', () => {
    for (const ending of ['guessed', 'missed', 'escaped'] as const) {
      const { r, run } = room(4, ending.length);
      const imp = r.round!.impostor;
      toVote(r, run);
      const others = r.round!.order.filter((id) => id !== imp);
      for (const id of others) run(id, { type: 'vote', target: ending === 'escaped' ? others.find((o) => o !== id)! : imp });
      run(imp, { type: 'vote', target: others[0]! });
      if (ending === 'escaped') {
        expect(r.round!.stage).toBe('result');
        expect(r.scores[imp]).toBe(2);
        continue;
      }
      expect(r.round!.stage).toBe('guess');
      expect(viewWords(r, imp).you!.choices).toHaveLength(GRID_WORDS);
      expect(viewWords(r, others[0]!).you!.choices).toEqual([]);
      const word = r.round!.word;
      const wrong = r.round!.grid!.find((c) => c !== word)!;
      expect(run(others[0]!, { type: 'guess', word })).toBe('Only the impostor guesses');
      run(imp, { type: 'guess', word: ending === 'guessed' ? word : wrong });
      expect(r.round!.stage).toBe('result');
      if (ending === 'guessed') expect(r.scores[imp]).toBe(1);
      else for (const id of others) expect(r.scores[id]).toBe(1);
      const text = TOPICS.find((t) => t.id === r.round!.topic)!.words[word]!;
      expect(viewWords(r, 'tv').round!.result).toMatchObject({ impostor: imp, word: text, caught: true, guessedRight: ending === 'guessed' });
    }
  });

  it('lets the impostor escape on a tied vote', () => {
    const { r, run } = room(4, 7);
    const imp = r.round!.impostor;
    toVote(r, run);
    const [a, b, c] = r.round!.order.filter((id) => id !== imp) as [string, string, string];
    run(a, { type: 'vote', target: imp });
    run(b, { type: 'vote', target: c });
    run(c, { type: 'vote', target: b });
    run(imp, { type: 'vote', target: a });
    // imp has 1, b has 1, c has 1, a has 1: nobody stands out.
    expect(r.round!.caught).toBe(false);
    expect(r.scores[imp]).toBe(2);
  });

  it("refuses votes for yourself and clues out of turn, and carries scores into the next round", () => {
    const { r, run, host } = room(4, 3);
    for (const id of r.round!.order) run(id, { type: 'seen' });
    const notFirst = r.round!.order.find((id, i) => i > 0 && id !== host)!;
    expect(run(notFirst, done(r))).toBe("It's not your turn");
    for (const id of [...r.round!.order]) run(id, done(r));
    const me = r.round!.order[0]!;
    expect(run(me, { type: 'vote', target: me })).toBe("You can't vote for yourself");
    expect(run(host, skip(r))).toBeNull();
    expect(r.round!.stage).not.toBe('vote');
    if (r.round!.stage === 'guess') run(host, skip(r));
    const before = { ...r.scores };
    expect(run(host, { type: 'admin', action: { kind: 'nextRound' } })).toBeNull();
    expect(r.round!.number).toBe(2);
    expect(r.scores).toEqual(before);
    expect(r.history).toHaveLength(1);
  });

  it('skips the clue turns and votes of players who leave', () => {
    const { r, run, members, env, advance } = room(5, 11);
    for (const id of r.round!.order) run(id, { type: 'seen' });
    const gone = r.round!.order[1]!;
    setWordsConnected(r, gone, false, env().now);
    advance(60_000);
    tickWords(r, env());
    expect(members.find((m) => m.id === gone)!.absent).toBe(true);
    for (const id of r.round!.order) if (id !== gone && r.round!.stage === 'clues') run(id, done(r));
    expect(r.round!.stage).toBe('vote');
    for (const id of r.round!.order) if (id !== gone) run(id, { type: 'vote', target: r.round!.order.find((o) => o !== id && o !== gone)! });
    expect(['guess', 'result']).toContain(r.round!.stage);
  });

  it('moves from discussion to the vote when the timer runs out', () => {
    const { r, run, env, advance } = room(3, 5, 30);
    for (const id of r.round!.order) run(id, { type: 'seen' });
    for (const id of [...r.round!.order]) run(id, done(r));
    expect(r.round!.stage).toBe('discuss');
    expect(wordsNextAlarm(r)).toBe(env().now + 30_000);
    advance(30_000);
    tickWords(r, env());
    expect(r.round!.stage).toBe('vote');
    expect(wordsNextAlarm(r)).toBeNull();
  });

  it('lets a newcomer join between rounds but not during one', () => {
    const { r, run, host, env } = room(3, 9);
    expect(joinWords(r, 'Late', env())).toBe('Wait for this round to finish');
    run(host, skip(r));
    while (r.round!.stage !== 'result') run(host, skip(r));
    const late = joinWords(r, 'Late', env()) as Member;
    expect(late.id).toBeTruthy();
    run(host, { type: 'admin', action: { kind: 'nextRound' } });
    expect(r.round!.order).toContain(late.id);
  });
});

describe('word game: review fixes', () => {
  it('ignores a repeated Done, or a skip that crosses with Done, instead of ending the next turn too', () => {
    const { r, run, host } = room(5, 21);
    for (const id of r.round!.order) run(id, { type: 'seen' });
    const [first, second] = r.round!.order as [string, string];
    const tap = done(r);
    expect(run(first, tap)).toBeNull();
    // A double tap: the second message still says turn 0.
    expect(run(first, tap)).toBeNull();
    expect(r.round!.turn).toBe(1);
    // The speaker's Done and the host's skip for the same turn arrive together.
    const late = skip(r);
    expect(run(second, done(r))).toBeNull();
    expect(run(host, late)).toBeNull();
    expect(r.round!.turn).toBe(2);
    expect(r.round!.order[r.round!.turn]).not.toBe(second);
  });

  it("doesn't close the vote with a stale skip after the host speaks last", () => {
    const { r, run, host } = room(4, 22);
    for (const id of r.round!.order) run(id, { type: 'seen' });
    // Put the host last in the speaking order.
    r.round!.order = [...r.round!.order.filter((id) => id !== host), host];
    for (const id of r.round!.order.slice(0, -1)) run(id, done(r));
    const stale = skip(r);
    expect(run(host, done(r))).toBeNull();
    expect(r.round!.stage).toBe('vote');
    expect(run(host, stale)).toBeNull();
    expect(r.round!.stage).toBe('vote');
    expect(r.round!.votes).toEqual({});
    // A skip that does say "vote" still works.
    expect(run(host, skip(r))).toBeNull();
    expect(r.round!.stage).not.toBe('vote');
  });

  it('keeps a player kicked mid-round out: no votes, and reconnecting does not bring them back', () => {
    const { r, run, host, members, env } = room(5, 23);
    toVote(r, run);
    const kicked = members.find((m) => m.id !== host)!;
    const token = kicked.token;
    expect(run(host, { type: 'admin', action: { kind: 'kick', player: kicked.id } })).toBeNull();
    expect(kicked.absent).toBe(true);
    expect(kicked.token).not.toBe(token);
    const target = r.round!.order.find((id) => id !== kicked.id)!;
    expect(run(kicked.id, { type: 'vote', target })).toBe("You're not in this game");
    expect(r.round!.votes[kicked.id]).toBeUndefined();
    // Their phone's socket reconnecting can't undo the kick.
    setWordsConnected(r, kicked.id, true, env().now);
    expect(kicked.absent).toBe(true);
    expect(kicked.connected).toBe(false);
    // The host can still let them back in with a rejoin code.
    run(host, { type: 'admin', action: { kind: 'rejoinCode', player: kicked.id } });
    const code = Object.keys(r.rejoinCodes)[0]!;
    const back = useWordsRejoinCode(r, code, env())!;
    expect(back.id).toBe(kicked.id);
    expect(back.absent).toBe(false);
    setWordsConnected(r, kicked.id, false, env().now);
    setWordsConnected(r, kicked.id, true, env().now);
    expect(back.connected).toBe(true);
  });

  it("deals in only connected phones, so a sleeping one isn't dealt a word", () => {
    const { r, run, host, members, env } = room(5, 24);
    while (r.round!.stage !== 'result') run(host, skip(r));
    const asleep = members.find((m) => m.id !== host)!;
    setWordsConnected(r, asleep.id, false, env().now);
    expect(run(host, { type: 'admin', action: { kind: 'nextRound' } })).toBeNull();
    expect(r.round!.order).not.toContain(asleep.id);
    expect(r.round!.impostor).not.toBe(asleep.id);
    expect(r.round!.order).toHaveLength(4);
  });

  it('sends the words as text in both languages, not as indexes', () => {
    const { r, run, members } = room(4, 25);
    const topic = TOPICS.find((t) => t.id === r.round!.topic)!;
    const crew = members.find((m) => m.id !== r.round!.impostor)!;
    expect(viewWords(r, crew.id).you!.word).toEqual(topic.words[r.round!.word]);
    expect(viewWords(r, crew.id).round!.topicName).toEqual(topic.name);
    const imp = r.round!.impostor;
    toVote(r, run);
    for (const id of r.round!.order) run(id, { type: 'vote', target: id === imp ? r.round!.order.find((o) => o !== imp)! : imp });
    expect(r.round!.stage).toBe('guess');
    const choices = viewWords(r, imp).you!.choices;
    for (const c of choices) expect({ en: c.en, bn: c.bn }).toEqual(topic.words[c.id]);
    const wrong = choices.find((c) => c.id !== r.round!.word)!;
    // The guess still names an index, checked against the grid.
    expect(run(imp, { type: 'guess', word: 999 })).toBe('Pick one of the words');
    expect(run(imp, { type: 'guess', word: wrong.id })).toBeNull();
    const result = viewWords(r, 'tv').round!.result!;
    expect(result.word).toEqual(topic.words[r.round!.word]);
    expect(result.guess).toEqual({ en: wrong.en, bn: wrong.bn });
    expect(result.guessedRight).toBe(false);
  });

  it('freezes the round when the host ends the game', () => {
    const { r, run, host } = room(4, 26);
    toVote(r, run);
    expect(run(host, { type: 'admin', action: { kind: 'end' } })).toBeNull();
    expect(r.phase).toBe('over');
    const scores = JSON.stringify(r.scores);
    const round = JSON.stringify(r.round);
    for (const id of r.round!.order) run(id, { type: 'vote', target: r.round!.order.find((o) => o !== id)! });
    run(host, { type: 'admin', action: { kind: 'skip', stage: 'vote' } });
    run(r.round!.impostor, { type: 'guess', word: r.round!.word });
    expect(run(host, { type: 'admin', action: { kind: 'nextRound' } })).toBe('Finish this round first');
    expect(JSON.stringify(r.scores)).toBe(scores);
    expect(JSON.stringify(r.round)).toBe(round);
  });

  it('finds a new host when the host leaves while everyone else is briefly disconnected', () => {
    const { r, run, host, members, env } = room(4, 27);
    const others = members.filter((m) => m.id !== host);
    for (const m of others) setWordsConnected(r, m.id, false, env().now);
    run(host, { type: 'leave' });
    expect(r.hostId).toBeNull();
    setWordsConnected(r, others[1]!.id, true, env().now);
    expect(r.hostId).toBe(others[1]!.id);
    // Or, if someone was already connected when the host went missing, the next tick hands it over.
    r.hostId = null;
    tickWords(r, env());
    expect(r.hostId).toBe(others[1]!.id);
  });

  it('drops repeated and unknown topics, and caps the list', () => {
    const { r, run, host } = room(3, 28);
    while (r.round!.stage !== 'result') run(host, skip(r));
    const ids = TOPICS.map((t) => t.id);
    expect(run(host, { type: 'configure', settings: { topics: [ids[0]!, ids[0]!, 'nope', ...ids, ...ids] } })).toBeNull();
    expect(r.settings.topics).toEqual(ids);
    expect(run(host, { type: 'configure', settings: { topics: [ids[1]!, ids[1]!] } })).toBeNull();
    expect(r.settings.topics).toEqual([ids[1]]);
  });
});

describe('word game: the grid', () => {
  const topicOf = (r: WordsRoom) => TOPICS.find((t) => t.id === r.round!.topic)!;

  it("deals every one of the topic's words onto the grid, in one shuffled order that every phone and the TV share", () => {
    const orders = new Set<string>();
    for (let seed = 1; seed <= 20; seed++) {
      const { r, run, members, host } = room(5, 100 + seed);
      const topic = topicOf(r);
      const grid = r.round!.grid!;
      expect([...grid].sort((a, b) => a - b)).toEqual(topic.words.map((_, i) => i));
      orders.add(grid.join());
      const expected = grid.map((id) => ({ id, ...topic.words[id]! }));
      // The same grid, as text, for everyone, at every stage of the round.
      const check = () => {
        for (const viewer of [...members.map((m) => m.id), 'tv' as const]) expect(viewWords(r, viewer).round!.grid).toEqual(expected);
      };
      check();
      toVote(r, run);
      check();
      while (r.round!.stage !== 'result') {
        run(host, skip(r));
        check();
      }
      // A new round deals a new grid.
      run(host, { type: 'admin', action: { kind: 'nextRound' } });
      expect(viewWords(r, 'tv').round!.grid.map((w) => w.id)).toEqual(r.round!.grid);
    }
    // Not the topic's own order, and not the same order every time.
    expect(orders.size).toBeGreaterThan(15);
  });

  it('tells only the players who know the word which cell it is in', () => {
    const { r, run, members, host, env } = room(5, 31);
    // Someone not dealt in (their phone was asleep when the round started) learns nothing either.
    while (r.round!.stage !== 'result') run(host, skip(r));
    const asleep = members.find((m) => m.id !== host)!;
    setWordsConnected(r, asleep.id, false, env().now);
    run(host, { type: 'admin', action: { kind: 'nextRound' } });
    setWordsConnected(r, asleep.id, true, env().now);
    const round = r.round!;
    const cell = round.grid!.indexOf(round.word);
    for (const m of members) {
      const v = viewWords(r, m.id);
      const knows = round.order.includes(m.id) && m.id !== round.impostor;
      expect(v.you!.wordCell).toBe(knows ? cell : null);
      if (knows) expect({ en: v.round!.grid[cell]!.en, bn: v.round!.grid[cell]!.bn }).toEqual(v.you!.word);
    }
    expect(viewWords(r, asleep.id).you!.inRound).toBe(false);
    expect(viewWords(r, round.impostor).you!.wordCell).toBeNull();
  });

  it("never shows the TV or the impostor the word's cell before the result, then marks the word and the guess", () => {
    const { r, run } = room(4, 32);
    const imp = r.round!.impostor;
    const secretFree = () => {
      for (const viewer of ['tv' as const, imp]) {
        const v = viewWords(r, viewer);
        expect(v.round!.result).toBeNull();
        expect(v.you?.wordCell ?? null).toBeNull();
        expect(JSON.stringify(v)).not.toMatch(/"(wordCell|guessCell)":\d/);
      }
    };
    secretFree();
    toVote(r, run);
    secretFree();
    for (const id of r.round!.order) run(id, { type: 'vote', target: id === imp ? r.round!.order.find((o) => o !== imp)! : imp });
    expect(r.round!.stage).toBe('guess');
    secretFree();
    const grid = r.round!.grid!;
    const wrongCell = grid.findIndex((id) => id !== r.round!.word);
    run(imp, { type: 'guess', word: grid[wrongCell]! });
    const result = viewWords(r, 'tv').round!.result!;
    expect(result.wordCell).toBe(grid.indexOf(r.round!.word));
    expect(result.guessCell).toBe(wrongCell);
  });

  it('lets a caught impostor guess any word on the grid, and nothing else', () => {
    const { r, run } = room(4, 33);
    const imp = r.round!.impostor;
    toVote(r, run);
    for (const id of r.round!.order) run(id, { type: 'vote', target: id === imp ? r.round!.order.find((o) => o !== imp)! : imp });
    expect(r.round!.stage).toBe('guess');
    const v = viewWords(r, imp);
    expect(v.you!.choices).toEqual(v.round!.grid);
    expect(v.you!.choices).toHaveLength(GRID_WORDS);
    for (const bad of [GRID_WORDS, -1, 1.5, '3' as unknown as number, null as unknown as number]) {
      expect(run(imp, { type: 'guess', word: bad })).toBe('Pick one of the words');
    }
    expect(r.round!.stage).toBe('guess');
    // The grid's last cell: a word the old 8 choices might not have offered.
    const last = r.round!.grid!.at(-1)!;
    expect(run(imp, { type: 'guess', word: last })).toBeNull();
    expect(r.round!.guess).toBe(last);
    expect(r.round!.stage).toBe('result');
  });

  it('copes with a round saved before the grid existed', () => {
    const { r, run, members } = room(4, 34);
    const imp = r.round!.impostor;
    const topic = topicOf(r);
    const word = r.round!.word;
    // Saved with 8 choices and no grid: the choices stand in for the grid.
    const choices = [word, ...topic.words.map((_, i) => i).filter((i) => i !== word).slice(0, 7)].reverse();
    delete r.round!.grid;
    r.round!.choices = choices;
    expect(gridOf(r.round!)).toEqual(choices);
    const crew = members.find((m) => m.id !== imp)!;
    expect(viewWords(r, crew.id).round!.grid.map((w) => w.id)).toEqual(choices);
    expect(viewWords(r, crew.id).you!.wordCell).toBe(choices.indexOf(word));
    toVote(r, run);
    for (const id of r.round!.order) run(id, { type: 'vote', target: id === imp ? r.round!.order.find((o) => o !== imp)! : imp });
    const outside = topic.words.findIndex((_, i) => !choices.includes(i));
    expect(run(imp, { type: 'guess', word: outside })).toBe('Pick one of the words');
    expect(run(imp, { type: 'guess', word })).toBeNull();
    expect(viewWords(r, 'tv').round!.result).toMatchObject({ guessedRight: true, wordCell: choices.indexOf(word), guessCell: choices.indexOf(word) });
    // With neither, every word of the topic, in the topic's order.
    delete r.round!.choices;
    expect(gridOf(r.round!)).toEqual(topic.words.map((_, i) => i));
    expect(viewWords(r, 'tv').round!.grid).toHaveLength(GRID_WORDS);
  });
});

describe('fuzz: word game rooms', () => {
  it('plays many random games without getting stuck, leaking the impostor or the word', () => {
    for (let seed = 1; seed <= 150; seed++) {
      const random = rng(seed * 31);
      const pick = <T,>(a: T[]) => a[Math.floor(random() * a.length)]!;
      const { r, members, host, run, env, advance } = room(3 + Math.floor(random() * 10), seed, random() < 0.5 ? 0 : 20);
      let rounds = 0;
      for (let loops = 0; loops < 2000 && rounds < 3; loops++) {
        advance(Math.floor(random() * 4000));
        tickWords(r, env());
        const due = wordsNextAlarm(r);
        if (due !== null && due <= env().now) throw new Error(`seed ${seed}: overdue alarm`);
        const roll = random();
        const someone = pick(members);
        if (roll < 0.02) setWordsConnected(r, someone.id, false, env().now);
        else if (roll < 0.05) setWordsConnected(r, someone.id, true, env().now);
        else if (roll < 0.06) run(r.hostId ?? host, skip(r));
        // A stale skip or Done (for a stage or turn that has passed) must never move the round on.
        else if (roll < 0.07) {
          const before = JSON.stringify(r.round);
          run(r.hostId ?? host, { type: 'admin', action: { kind: 'skip', stage: r.round!.stage === 'vote' ? 'clues' : 'vote', turn: r.round!.turn } });
          run(r.round!.order[Math.max(0, r.round!.turn - 1)]!, { type: 'clueDone', turn: r.round!.turn - 1 });
          expect(JSON.stringify(r.round)).toBe(before);
        }
        if (!r.hostId) r.hostId = members[0]!.id;
        const round = r.round!;
        // The TV and players other than the impostor never learn who it is before the result.
        if (round.stage !== 'result') {
          expect(viewWords(r, 'tv').round!.result).toBeNull();
          for (const m of members) if (m.id !== round.impostor) expect(viewWords(r, m.id).you!.impostor).toBe(false);
          expect(viewWords(r, round.impostor).you!.word).toBeNull();
          expect(viewWords(r, round.impostor).you!.wordCell).toBeNull();
          expect(JSON.stringify(viewWords(r, 'tv'))).not.toMatch(/"(wordCell|guessCell)":\d/);
        }
        // Every viewer sees the same grid.
        const grid = JSON.stringify(viewWords(r, 'tv').round!.grid);
        for (const m of members) expect(JSON.stringify(viewWords(r, m.id).round!.grid)).toBe(grid);
        if (round.stage !== 'result') {
        }
        for (const m of members) {
          if (m.absent || !m.connected) continue;
          const v = viewWords(r, m.id);
          if (round.stage === 'reveal' && v.you!.inRound && !v.you!.seen) run(m.id, { type: 'seen' });
          else if (round.stage === 'clues' && v.round!.turn === m.id) run(m.id, { type: 'clueDone', turn: v.round!.turnIndex });
          else if (round.stage === 'vote' && v.you!.inRound && !v.you!.myVote) run(m.id, { type: 'vote', target: pick(round.order.filter((id) => id !== m.id)) });
          else if (round.stage === 'guess' && v.you!.choices.length) run(m.id, { type: 'guess', word: pick(v.you!.choices).id });
        }
        if (r.round!.stage === 'result') {
          rounds += 1;
          const total = Object.values(r.scores).reduce((a, b) => a + b, 0);
          expect(total).toBeGreaterThan(0);
          if (rounds < 3) {
            for (const m of members) setWordsConnected(r, m.id, true, env().now);
            expect(run(r.hostId!, { type: 'admin', action: { kind: 'nextRound' } })).toBeNull();
          }
        }
      }
      if (rounds < 3) throw new Error(`seed ${seed} stuck in ${r.round?.stage}`);
    }
  }, 120_000);
});
