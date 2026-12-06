import { describe, expect, it } from 'vitest';
import { words, type Env, type Member } from '../src';

const { applyWords, createWordsRoom, joinWords, setWordsConnected, tickWords, viewWords, wordsNextAlarm, TOPICS, GUESS_CHOICES } = words;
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

/** Everyone looks at their word and says a clue, in order. */
function toVote(r: WordsRoom, run: (id: string, c: words.WordsCommand) => string | null) {
  for (const id of r.round!.order) run(id, { type: 'seen' });
  expect(r.round!.stage).toBe('clues');
  for (const id of [...r.round!.order]) expect(run(id, { type: 'clueDone' })).toBeNull();
  expect(r.round!.stage).toBe('vote');
}

describe('word game', () => {
  it('has enough words in every topic, in both languages', () => {
    expect(new Set(TOPICS.map((t) => t.id)).size).toBe(TOPICS.length);
    for (const t of TOPICS) {
      expect(t.words.length).toBeGreaterThanOrEqual(GUESS_CHOICES);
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
      expect(v.you!.word).toBe(m.id === impostor ? null : r.round!.word);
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
      expect(viewWords(r, imp).you!.choices).toHaveLength(GUESS_CHOICES);
      expect(viewWords(r, others[0]!).you!.choices).toEqual([]);
      const word = r.round!.word;
      const wrong = r.round!.choices.find((c) => c !== word)!;
      expect(run(others[0]!, { type: 'guess', word })).toBe('Only the impostor guesses');
      run(imp, { type: 'guess', word: ending === 'guessed' ? word : wrong });
      expect(r.round!.stage).toBe('result');
      if (ending === 'guessed') expect(r.scores[imp]).toBe(1);
      else for (const id of others) expect(r.scores[id]).toBe(1);
      expect(viewWords(r, 'tv').round!.result).toMatchObject({ impostor: imp, word, caught: true });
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
    expect(run(notFirst, { type: 'clueDone' })).toBe("It's not your turn");
    for (const id of [...r.round!.order]) run(id, { type: 'clueDone' });
    const me = r.round!.order[0]!;
    expect(run(me, { type: 'vote', target: me })).toBe("You can't vote for yourself");
    expect(run(host, { type: 'admin', action: { kind: 'skip' } })).toBeNull();
    expect(r.round!.stage).not.toBe('vote');
    if (r.round!.stage === 'guess') run(host, { type: 'admin', action: { kind: 'skip' } });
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
    for (const id of r.round!.order) if (id !== gone && r.round!.stage === 'clues') run(id, { type: 'clueDone' });
    expect(r.round!.stage).toBe('vote');
    for (const id of r.round!.order) if (id !== gone) run(id, { type: 'vote', target: r.round!.order.find((o) => o !== id && o !== gone)! });
    expect(['guess', 'result']).toContain(r.round!.stage);
  });

  it('moves from discussion to the vote when the timer runs out', () => {
    const { r, run, env, advance } = room(3, 5, 30);
    for (const id of r.round!.order) run(id, { type: 'seen' });
    for (const id of [...r.round!.order]) run(id, { type: 'clueDone' });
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
    run(host, { type: 'admin', action: { kind: 'skip' } });
    while (r.round!.stage !== 'result') run(host, { type: 'admin', action: { kind: 'skip' } });
    const late = joinWords(r, 'Late', env()) as Member;
    expect(late.id).toBeTruthy();
    run(host, { type: 'admin', action: { kind: 'nextRound' } });
    expect(r.round!.order).toContain(late.id);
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
        else if (roll < 0.06) run(r.hostId ?? host, { type: 'admin', action: { kind: 'skip' } });
        if (!r.hostId) r.hostId = members[0]!.id;
        const round = r.round!;
        // The TV and players other than the impostor never learn who it is before the result.
        if (round.stage !== 'result') {
          expect(viewWords(r, 'tv').round!.result).toBeNull();
          for (const m of members) if (m.id !== round.impostor) expect(viewWords(r, m.id).you!.impostor).toBe(false);
          expect(viewWords(r, round.impostor).you!.word).toBeNull();
        }
        for (const m of members) {
          if (m.absent || !m.connected) continue;
          const v = viewWords(r, m.id);
          if (round.stage === 'reveal' && v.you!.inRound && !v.you!.seen) run(m.id, { type: 'seen' });
          else if (round.stage === 'clues' && v.round!.turn === m.id) run(m.id, { type: 'clueDone' });
          else if (round.stage === 'vote' && v.you!.inRound && !v.you!.myVote) run(m.id, { type: 'vote', target: pick(round.order.filter((id) => id !== m.id)) });
          else if (round.stage === 'guess' && v.you!.choices.length) run(m.id, { type: 'guess', word: pick(v.you!.choices) });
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
