import { describe, expect, it } from 'vitest';
import { words, type Env, type Member } from '../src';

const { applyWords, createWordsRoom, joinWords, setWordsConnected, tickWords, viewWords, wordsNextAlarm, wordsOffline, wordText, TOPICS, GRID_WORDS, gridOf } = words;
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

describe('word game host', () => {
  it('gives the host back to the chosen host when their phone returns', () => {
    const { r, members, host, env, advance } = room(5);
    setWordsConnected(r, host, false, env().now);
    advance(60_000);
    tickWords(r, env());
    expect(r.hostId).toBe(members[1]!.id);
    setWordsConnected(r, host, true, env().now);
    expect(r.hostId).toBe(host);
  });
});

/** The host's skip, for the stage the room is on now. During the clues, it's the host's "Clues done" button. */
const skip = (r: WordsRoom): words.WordsCommand => ({ type: 'admin', action: { kind: 'skip', stage: r.round!.stage } });
/** The host's "Clues done" button, as sent while the clues are on. */
const cluesDone: words.WordsCommand = { type: 'admin', action: { kind: 'skip', stage: 'clues' } };

/** Everyone looks at their word, the clues are said out loud, and the host ends them. */
function toVote(r: WordsRoom, run: (id: string, c: words.WordsCommand) => string | null) {
  for (const id of r.round!.order) run(id, { type: 'seen' });
  expect(r.round!.stage).toBe('clues');
  expect(run(r.hostId!, cluesDone)).toBeNull();
  expect(r.round!.stage).toBe('vote');
}

describe('word game', () => {
  it('keeps the clue rounds only as an instruction: the clues last until the host ends them', () => {
    const { r, run, host, members, env, advance } = room(4, 4);
    expect(run(host, { type: 'configure', settings: { clueRounds: 9 } })).toBe('Finish this round first');
    while (r.round!.stage !== 'result') run(host, skip(r));
    run(host, { type: 'configure', settings: { clueRounds: 9 } });
    expect(r.settings.clueRounds).toBe(3);
    run(host, { type: 'configure', settings: { clueRounds: 2 } });
    run(host, { type: 'admin', action: { kind: 'nextRound' } });
    for (const id of r.round!.order) run(id, { type: 'seen' });
    expect(r.round!.stage).toBe('clues');
    const v = viewWords(r, 'tv').round!;
    expect(v.clueRounds).toBe(2);
    expect(v.order).toEqual(r.round!.order);
    // Nothing about turns goes out: no speaker, no turn count.
    expect(JSON.stringify(viewWords(r, members[1]!.id))).not.toMatch(/"turn/);
    // However long it takes, and whoever drops out, the clues wait for the host.
    for (const m of members.filter((x) => x.id !== host)) setWordsConnected(r, m.id, false, env().now);
    advance(10 * 60_000);
    tickWords(r, env());
    // Offline isn't out: nobody is taken out of the round on a timer.
    expect(members.filter((m) => m.absent)).toHaveLength(0);
    expect(r.round!.stage).toBe('clues');
    expect(wordsNextAlarm(r)).toBeNull();
    expect(run(host, cluesDone)).toBeNull();
    expect(r.round!.stage).toBe('vote');
  });

  it('lets only the host end the clues, and a double tap or a late tap does nothing more', () => {
    // With a discussion timer, the clues lead to the discussion.
    const { r, run, host, members, env } = room(5, 41, 60);
    for (const id of r.round!.order) run(id, { type: 'seen' });
    expect(r.round!.stage).toBe('clues');
    const other = members.find((m) => m.id !== host)!.id;
    expect(run(other, cluesDone)).toBe('Only the host can do that');
    expect(run(other, { type: 'clueDone' } as unknown as words.WordsCommand)).toBe('Not now');
    expect(r.round!.stage).toBe('clues');
    expect(run(host, cluesDone)).toBeNull();
    expect(r.round!.stage).toBe('discuss');
    const deadline = r.deadline;
    expect(deadline).toBe(env().now + 60_000);
    // A double tap: the second message still says "clues".
    expect(run(host, cluesDone)).toBeNull();
    expect(r.round!.stage).toBe('discuss');
    expect(r.deadline).toBe(deadline);
    // Without a timer, the clues lead straight to the vote, and a late tap must not close it.
    const quick = room(4, 42, 0);
    for (const id of quick.r.round!.order) quick.run(id, { type: 'seen' });
    expect(quick.run(quick.host, cluesDone)).toBeNull();
    expect(quick.r.round!.stage).toBe('vote');
    const voter = quick.r.round!.order.find((id) => id !== quick.host)!;
    quick.run(voter, { type: 'vote', target: quick.host });
    const before = JSON.stringify(quick.r.round);
    expect(quick.run(quick.host, cluesDone)).toBeNull();
    expect(JSON.stringify(quick.r.round)).toBe(before);
    expect(quick.r.round!.stage).toBe('vote');
    expect(quick.r.round!.votes).toEqual({ [voter]: quick.host });
    // And a skip that does say "vote" still closes it.
    expect(quick.run(quick.host, skip(quick.r))).toBeNull();
    expect(quick.r.round!.stage).not.toBe('vote');
  });

  it('has 12 words in every topic, in English, with Bangla where given', () => {
    expect(new Set(TOPICS.map((t) => t.id)).size).toBe(TOPICS.length);
    for (const t of TOPICS) {
      // The grid shows every one of the topic's words, 3 across and 4 down.
      expect(t.words.length).toBe(GRID_WORDS);
      expect(t.name.en.trim()).toBeTruthy();
      if (t.name.bn !== undefined) expect(t.name.bn.trim()).toBeTruthy();
      expect(t.words.every((w) => typeof w.en === 'string' && w.en.trim())).toBe(true);
      expect(new Set(t.words.map((w) => w.en.trim().toLowerCase())).size).toBe(t.words.length);
      const bangla = t.words.flatMap((w) => (w.bn === undefined ? [] : [w.bn]));
      expect(bangla.every((bn) => bn.trim())).toBe(true);
      expect(new Set(bangla.map((bn) => bn.trim())).size).toBe(bangla.length);
    }
  });

  it('shows the English for a word or topic with no Bangla, and never "undefined"', () => {
    expect(wordText({ en: 'Mango', bn: 'আম' }, 'bn')).toBe('আম');
    expect(wordText({ en: 'Mango', bn: 'আম' }, 'en')).toBe('Mango');
    expect(wordText({ en: 'Mango' }, 'bn')).toBe('Mango');
    expect(wordText({ en: 'Mango', bn: ' ' }, 'bn')).toBe('Mango');
    const { r, run, members } = room(4, 43);
    r.settings.lang = 'bn';
    const topic = TOPICS.find((t) => t.id === r.round!.topic)!;
    const word = topic.words[r.round!.word]!;
    const saved = { name: topic.name.bn, word: word.bn };
    // This topic's name and the secret word have no Bangla, as if they had been added in English only.
    delete topic.name.bn;
    delete word.bn;
    try {
      const imp = r.round!.impostor;
      const crew = members.find((m) => m.id !== imp)!;
      const v = viewWords(r, crew.id);
      expect(v.you!.word).toEqual({ en: word.en });
      expect(wordText(v.you!.word!, 'bn')).toBe(word.en);
      expect(v.round!.topicName).toEqual({ en: topic.name.en });
      expect(wordText(v.round!.topicName, 'bn')).toBe(topic.name.en);
      const cell = v.round!.grid[v.you!.wordCell!]!;
      expect(cell).toEqual({ id: r.round!.word, en: word.en });
      expect(wordText(cell, 'bn')).toBe(word.en);
      // The rest of the grid keeps its Bangla.
      for (const c of v.round!.grid) if (c.id !== r.round!.word) expect(wordText(c, 'bn')).toBe(topic.words[c.id]!.bn);
      for (const viewer of [...members.map((m) => m.id), 'tv' as const]) expect(JSON.stringify(viewWords(r, viewer))).not.toContain('undefined');
      toVote(r, run);
      for (const id of r.round!.order) run(id, { type: 'vote', target: id === imp ? r.round!.order.find((o) => o !== imp)! : imp });
      run(imp, { type: 'guess', word: r.round!.word });
      const result = viewWords(r, 'tv').round!.result!;
      expect(result.word).toEqual({ en: word.en });
      expect(result.guess).toEqual({ en: word.en });
      expect(wordText(result.word, 'bn')).toBe(word.en);
    } finally {
      topic.name.bn = saved.name;
      word.bn = saved.word;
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

  it('refuses votes for yourself, and carries scores into the next round', () => {
    const { r, run, host } = room(4, 3);
    toVote(r, run);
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

  it('closes the vote without players who have left', () => {
    const { r, run, members } = room(5, 11);
    for (const id of r.round!.order) run(id, { type: 'seen' });
    const gone = r.round!.order.find((id) => id !== r.hostId)!;
    expect(run(gone, { type: 'leave' })).toBeNull();
    expect(members.find((m) => m.id === gone)).toMatchObject({ absent: true, out: 'left' });
    expect(r.round!.stage).toBe('clues');
    run(r.hostId!, cluesDone);
    expect(r.round!.stage).toBe('vote');
    for (const id of r.round!.order) if (id !== gone) run(id, { type: 'vote', target: r.round!.order.find((o) => o !== id && o !== gone)! });
    expect(['guess', 'result']).toContain(r.round!.stage);
  });

  it('waits for an offline player to vote (no timer), and carries on when they come back; the host can skip', () => {
    const { r, run, env, advance } = room(5, 12);
    toVote(r, run);
    const away = r.round!.order.find((id) => id !== r.hostId && id !== r.round!.impostor)!;
    setWordsConnected(r, away, false, env().now);
    expect(wordsOffline(r).map((p) => p.id)).toEqual([away]);
    for (const id of r.round!.order) if (id !== away) run(id, { type: 'vote', target: r.round!.impostor === id ? away : r.round!.impostor });
    advance(30 * 60_000);
    tickWords(r, env());
    expect(r.round!.stage).toBe('vote');
    setWordsConnected(r, away, true, env().now);
    expect(wordsOffline(r)).toEqual([]);
    expect(run(away, { type: 'vote', target: r.round!.impostor })).toBeNull();
    expect(['guess', 'result']).toContain(r.round!.stage);

    // Another round: the host moves on without someone who stays offline.
    const t = room(5, 13);
    toVote(t.r, t.run);
    const gone = t.r.round!.order.find((id) => id !== t.r.hostId)!;
    setWordsConnected(t.r, gone, false, t.env().now);
    for (const id of t.r.round!.order) if (id !== gone) t.run(id, { type: 'vote', target: t.r.round!.order.find((o) => o !== id)! });
    expect(t.r.round!.stage).toBe('vote');
    t.run(t.r.hostId!, skip(t.r));
    expect(['guess', 'result']).toContain(t.r.round!.stage);
  });

  it('moves from discussion to the vote when the timer runs out', () => {
    const { r, run, host, env, advance } = room(3, 5, 30);
    for (const id of r.round!.order) run(id, { type: 'seen' });
    run(host, cluesDone);
    expect(r.round!.stage).toBe('discuss');
    expect(wordsNextAlarm(r)).toBe(env().now + 30_000);
    advance(30_000);
    tickWords(r, env());
    expect(r.round!.stage).toBe('vote');
    expect(wordsNextAlarm(r)).toBeNull();
  });

  it('lets a newcomer join during a round to watch it, with nothing secret, and deals them in from the next', () => {
    const { r, run, host, env } = room(3, 9);
    const late = joinWords(r, 'Late', env()) as Member;
    expect(late.id).toBeTruthy();
    expect(r.round!.order).not.toContain(late.id);
    const v = viewWords(r, late.id).you!;
    expect(v).toMatchObject({ inRound: false, impostor: false, word: null, wordCell: null });
    expect(run(late.id, { type: 'vote', target: r.round!.order[0]! })).not.toBeNull();
    while (r.round!.stage !== 'result') run(host, skip(r));
    run(host, { type: 'admin', action: { kind: 'nextRound' } });
    expect(r.round!.order).toContain(late.id);
  });
});

describe('word game: review fixes', () => {
  it('keeps a player kicked mid-round out of this game: no votes, nothing secret, not dealt in again, back for the next game', () => {
    const { r, run, host, members, env } = room(5, 23);
    toVote(r, run);
    const kicked = members.find((m) => m.id !== host && m.id !== r.round!.impostor)!;
    const token = kicked.token;
    const target = r.round!.order.find((id) => id !== kicked.id)!;
    run(kicked.id, { type: 'vote', target });
    expect(run(host, { type: 'admin', action: { kind: 'kick', player: kicked.id } })).toBeNull();
    // Out of the game, but still connected, watching, with the same token.
    expect(kicked).toMatchObject({ absent: true, out: 'kicked', connected: true, token });
    expect(run(kicked.id, { type: 'vote', target })).toBe("You're not in this game");
    // The vote they cast before no longer counts.
    expect(r.round!.votes[kicked.id]).toBeUndefined();
    const v = viewWords(r, kicked.id).you!;
    expect(v).toMatchObject({ out: 'kicked', inRound: false, word: null, wordCell: null, impostor: false });
    // Reconnecting changes nothing.
    setWordsConnected(r, kicked.id, false, env().now);
    setWordsConnected(r, kicked.id, true, env().now);
    expect(kicked.absent).toBe(true);
    // Not dealt into the next round of this game.
    while (r.round!.stage !== 'result') run(host, skip(r));
    run(host, { type: 'admin', action: { kind: 'nextRound' } });
    expect(r.round!.order).not.toContain(kicked.id);
    // A new game: they're back in it.
    run(host, { type: 'admin', action: { kind: 'newGame' } });
    expect(r.members.find((m) => m.id === kicked.id)).toMatchObject({ absent: false });
    run(host, { type: 'start' });
    expect(r.round!.order).toContain(kicked.id);
  });

  it('bans a player: out, and their name, phone and token are blocked until unbanned', () => {
    const { r, run, host, members, env } = room(5, 25);
    const banned = members.find((m) => m.id !== host)!;
    banned.phone = 'abcdefabcdefabcdef12';
    const token = banned.token;
    expect(run(host, { type: 'admin', action: { kind: 'ban', player: banned.id } })).toBeNull();
    expect(banned).toMatchObject({ absent: true, out: 'banned', connected: false });
    expect(banned.token).not.toBe(token);
    expect(joinWords(r, banned.name, env())).toMatch(/banned/);
    expect(r.banned?.[0]).toMatchObject({ id: banned.id, phone: 'abcdefabcdefabcdef12', tokens: [token] });
    run(host, { type: 'admin', action: { kind: 'newGame' } });
    expect(r.members.some((m) => m.id === banned.id)).toBe(false);
    run(host, { type: 'admin', action: { kind: 'unban', player: banned.id } });
    expect(r.banned).toEqual([]);
    expect(typeof joinWords(r, banned.name, env())).toBe('object');
  });

  it("deals in only connected phones, so a sleeping one isn't dealt a word (one that just blinked still is)", () => {
    const { r, run, host, members, env } = room(5, 24);
    while (r.round!.stage !== 'result') run(host, skip(r));
    const [blinked, asleep] = members.filter((m) => m.id !== host);
    // Dropped a moment ago (a reload as the round starts): dealt in. Asleep for a minute: not.
    setWordsConnected(r, blinked!.id, false, env().now - 5_000);
    setWordsConnected(r, asleep!.id, false, env().now - 60_000);
    expect(run(host, { type: 'admin', action: { kind: 'nextRound' } })).toBeNull();
    expect(r.round!.order).not.toContain(asleep!.id);
    expect(r.round!.impostor).not.toBe(asleep!.id);
    expect(r.round!.order).toContain(blinked!.id);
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
    setWordsConnected(r, asleep.id, false, env().now - 60_000);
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
        // A stale skip (for a stage that has passed, e.g. a double-tapped "Clues done") must never move the round on.
        else if (roll < 0.07) {
          const before = JSON.stringify(r.round);
          const stale = (['reveal', 'clues', 'discuss', 'vote', 'guess'] as const).filter((s) => s !== r.round!.stage);
          run(r.hostId ?? host, { type: 'admin', action: { kind: 'skip', stage: pick(stale) } });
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
        for (const m of members) {
          if (m.absent || !m.connected) continue;
          const v = viewWords(r, m.id);
          if (round.stage === 'reveal' && v.you!.inRound && !v.you!.seen) run(m.id, { type: 'seen' });
          // The host ends the clues when everyone has spoken: here, at some random point.
          else if (round.stage === 'clues' && v.you!.isHost && random() < 0.3) run(m.id, cluesDone);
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

describe('word game: host hand-over', () => {
  it("doesn't get stuck when the host leaves to someone whose phone is off", () => {
    const { r, members, host, run, env, advance } = room(4, 21);
    const sleeper = members.find((m) => m.id !== host)!;
    setWordsConnected(r, sleeper.id, false, env().now);
    expect(run(host, { type: 'leave', successor: sleeper.id })).toBeNull();
    expect(r.hostId).toBe(sleeper.id);
    expect(wordsNextAlarm(r)).not.toBeNull();
    advance(120_000);
    tickWords(r, env());
    expect(r.hostId).not.toBe(sleeper.id);
    expect(members.find((m) => m.id === r.hostId)!.connected).toBe(true);
  });

  it('refuses a player out of the game as host', () => {
    const { r, members, host, run } = room(4, 22);
    const away = members.find((m) => m.id !== host)!;
    run(host, { type: 'admin', action: { kind: 'kick', player: away.id } });
    run(host, { type: 'admin', action: { kind: 'transferHost', player: away.id } });
    expect(r.hostId).toBe(host);
  });
});
