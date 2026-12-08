import { describe, expect, it } from 'vitest';
import { grid, type Env, type Member } from '../src';

const { applyGrid, createGridRoom, dealBoard, replacementWord, joinGrid, viewGrid, hardnessOf, themesOfWord, isLinkWord, GRID_THEMES, GRID_WORD_LISTS, otherTeam } = grid;
type CardKind = grid.CardKind;
type GridHardness = grid.GridHardness;
type GridTeam = grid.GridTeam;

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LANGS = ['en', 'bn'] as const;
const HARDNESS: GridHardness[] = ['easy', 'medium', 'hard'];
const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1);

/** A room with `players` phones: player 0 hosts, players 1 and 2 lead teams a and b, the rest alternate teams in vote mode. */
function room(players: number, settings: Partial<grid.GridSettings> = {}, seed = 1) {
  const random = rng(seed);
  let n = 0;
  const env = (): Env => ({ now: 0, random, id: () => `id${seed}-${++n}` });
  const r = createGridRoom('GRID', 0);
  const members = Array.from({ length: players }, (_, i) => joinGrid(r, `P${i}`, env()) as Member);
  const host = members[0]!.id;
  const run = (id: string, cmd: grid.GridCommand) => applyGrid(r, id, cmd, env());
  const admin = (action: grid.GridAdmin) => run(host, { type: 'admin', action });
  expect(run(host, { type: 'configure', settings })).toBeNull();
  expect(admin({ kind: 'leader', team: 'a', player: members[1]!.id })).toBeNull();
  expect(admin({ kind: 'leader', team: 'b', player: members[2]!.id })).toBeNull();
  if (settings.mode === 'vote') members.slice(3).forEach((m, i) => run(m.id, { type: 'pickTeam', team: i % 2 ? 'b' : 'a' }));
  return { r, members, host, run, admin, env };
}

describe('grid hardness setting', () => {
  it('defaults to medium, takes easy, medium or hard from the host between boards, and ignores anything else', () => {
    const { r, run, host, members } = room(3);
    expect(r.settings.hardness).toBe('medium');
    expect(viewGrid(r, host).settings.hardness).toBe('medium');
    expect(run(host, { type: 'configure', settings: { hardness: 'hard' } })).toBeNull();
    expect(r.settings.hardness).toBe('hard');
    expect(run(host, { type: 'configure', settings: { hardness: 'extreme' as GridHardness } })).toBeNull();
    expect(run(host, { type: 'configure', settings: { hardness: null as unknown as GridHardness } })).toBeNull();
    expect(r.settings.hardness).toBe('hard');
    expect(run(members[1]!.id, { type: 'configure', settings: { hardness: 'easy' } })).toBe('Only the host can change settings');
    expect(run(host, { type: 'start' })).toBeNull();
    expect(run(host, { type: 'configure', settings: { hardness: 'easy' } })).toBe('Finish this board first');
    expect(r.settings.hardness).toBe('hard');
  });

  it('reads a room saved before the setting existed as medium, and deals it', () => {
    const { r, run, host } = room(3);
    delete (r.settings as Partial<grid.GridSettings>).hardness;
    const saved = JSON.parse(JSON.stringify(r)) as grid.GridRoom;
    expect(hardnessOf(saved.settings)).toBe('medium');
    expect(viewGrid(saved, host).settings).toEqual({ mode: 'host', lang: 'en', hardness: 'medium' });
    expect(applyGrid(saved, host, { type: 'start' }, { now: 0, random: rng(9), id: () => 'x' })).toBeNull();
    expect(saved.board!.cards).toHaveLength(25);
    // The same deal as a medium board from the same random numbers.
    expect(saved.board!.cards.map((c) => c.word)).toEqual(dealBoard('en', 'medium', [], rng(9)).cards.map((c) => c.word));
    expect(run(host, { type: 'configure', settings: { hardness: 'easy' } })).toBeNull();
  });
});

describe('grid deal by hardness', () => {
  it('keeps the counts at every hardness and language: 25 different listed words, 9, 8, 7 and 1', () => {
    for (const lang of LANGS) {
      for (const hardness of HARDNESS) {
        const starters = new Set<GridTeam>();
        for (const seed of SEEDS) {
          const { starter, cards } = dealBoard(lang, hardness, [], rng(seed));
          starters.add(starter);
          expect(cards).toHaveLength(25);
          expect(new Set(cards.map((c) => c.word)).size).toBe(25);
          expect(cards.every((c) => GRID_WORD_LISTS[lang].includes(c.word))).toBe(true);
          const count = (kind: CardKind) => cards.filter((c) => c.kind === kind).length;
          expect([count(starter), count(otherTeam(starter)), count('neutral'), count('assassin')]).toEqual([9, 8, 7, 1]);
        }
        expect(starters.size).toBe(2);
      }
    }
  });

  it('keeps recent words off the board at every hardness, while the list has enough others', () => {
    for (const lang of LANGS) {
      for (const hardness of HARDNESS) {
        const recent: string[] = [];
        for (const seed of SEEDS.slice(0, 6)) {
          const words = dealBoard(lang, hardness, recent, rng(seed)).cards.map((c) => c.word);
          expect(words.filter((w) => recent.includes(w))).toEqual([]);
          recent.push(...words);
          recent.splice(0, recent.length - 150);
        }
      }
    }
  });

  it('easy boards are dealt exactly as before: shuffled words, then shuffled kinds', () => {
    const shuffle = <T>(items: T[], random: () => number) => {
      const out = [...items];
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [out[i], out[j]] = [out[j]!, out[i]!];
      }
      return out;
    };
    for (const lang of LANGS) {
      for (const seed of SEEDS) {
        const random = rng(seed);
        const words = shuffle(GRID_WORD_LISTS[lang], random).slice(0, 25);
        const starter: GridTeam = random() < 0.5 ? 'a' : 'b';
        const kinds = shuffle<CardKind>([...Array(9).fill(starter), ...Array(8).fill(otherTeam(starter)), ...Array(7).fill('neutral'), 'assassin'], random);
        const easy = dealBoard(lang, 'easy', [], rng(seed));
        expect(easy).toEqual({ starter, cards: words.map((word, i) => ({ word, kind: kinds[i] })), clusters: [] });
      }
    }
  });

  it('builds clusters of one theme each, split across kinds: hard has more and bigger ones than medium', () => {
    for (const lang of LANGS) {
      const linked: Record<GridHardness, number> = { easy: 0, medium: 0, hard: 0 };
      const linkWords: Record<GridHardness, number> = { easy: 0, medium: 0, hard: 0 };
      let assassinInCluster = { medium: 0, hard: 0 };
      for (const hardness of ['medium', 'hard'] as const) {
        const [count, min, max] = hardness === 'hard' ? [4, 4, 5] : [2, 3, 4];
        for (const seed of SEEDS) {
          const { cards, clusters } = dealBoard(lang, hardness, [], rng(seed));
          expect(clusters).toHaveLength(count);
          expect(new Set(clusters.map((c) => c.theme)).size).toBe(count);
          expect(new Set(clusters.flatMap((c) => c.cards)).size).toBe(clusters.reduce((n, c) => n + c.cards.length, 0));
          for (const cluster of clusters) {
            expect(cluster.cards.length).toBeGreaterThanOrEqual(min);
            expect(cluster.cards.length).toBeLessThanOrEqual(max);
            const words = cluster.cards.map((i) => cards[i]!.word);
            expect(words.every((w) => themesOfWord(lang, w).includes(cluster.theme))).toBe(true);
            const kinds = new Set(cluster.cards.map((i) => cards[i]!.kind));
            // A clue for one team's words in the cluster also pulls towards the other team's.
            expect(kinds.has('a') && kinds.has('b')).toBe(true);
            // Bigger clusters also hold a bystander or the assassin.
            if (cluster.cards.length >= 4) expect(kinds.has('neutral') || kinds.has('assassin')).toBe(true);
            if (kinds.has('assassin')) assassinInCluster[hardness] += 1;
            linked[hardness] += cluster.cards.length;
          }
          linkWords[hardness] += cards.filter((c) => isLinkWord(lang, c.word)).length;
        }
        // Without counting the deal's own record: a theme with this many of its words on every board.
        for (const seed of SEEDS) {
          const { cards } = dealBoard(lang, hardness, [], rng(seed));
          const perTheme = Object.values(GRID_THEMES[lang]).map((words) => cards.filter((c) => words.includes(c.word)));
          const spread = perTheme.filter((group) => group.length >= min && new Set(group.map((c) => c.kind)).size >= 2);
          expect(spread.length).toBeGreaterThanOrEqual(count);
        }
      }
      for (const seed of SEEDS) {
        const { cards } = dealBoard(lang, 'easy', [], rng(seed));
        linkWords.easy += cards.filter((c) => isLinkWord(lang, c.word)).length;
      }
      expect(linked.hard).toBeGreaterThan(linked.medium * 2);
      // Hard leans on words with two meanings; medium only by chance more than easy.
      expect(linkWords.hard).toBeGreaterThan(linkWords.medium * 1.4);
      expect(linkWords.medium).toBeGreaterThan(linkWords.easy);
      // The assassin hides in a cluster now and then on medium, mostly on hard.
      expect(assassinInCluster.medium).toBeGreaterThan(0);
      expect(assassinInCluster.medium).toBeLessThan(SEEDS.length / 2);
      expect(assassinInCluster.hard).toBeGreaterThan(SEEDS.length / 2);
      assassinInCluster = { medium: 0, hard: 0 };
    }
  });

  it('is the same board for the same random numbers, and another for others', () => {
    for (const lang of LANGS) {
      for (const hardness of HARDNESS) {
        expect(dealBoard(lang, hardness, [], rng(7))).toEqual(dealBoard(lang, hardness, [], rng(7)));
        expect(dealBoard(lang, hardness, [], rng(7)).cards).not.toEqual(dealBoard(lang, hardness, [], rng(8)).cards);
      }
    }
    const a = room(3, { hardness: 'hard' }, 5);
    const b = room(3, { hardness: 'hard' }, 5);
    a.run(a.host, { type: 'start' });
    b.run(b.host, { type: 'start' });
    expect(a.r.board).toEqual(b.r.board);
  });

  it('deals a room at its hardness', () => {
    const { r, run, host, admin } = room(3, { hardness: 'easy' }, 4);
    run(host, { type: 'start' });
    // Nothing else has drawn on the room's random numbers yet.
    const easy = dealBoard('en', 'easy', [], rng(4));
    expect(r.board!.cards.map(({ word, kind }) => ({ word, kind }))).toEqual(easy.cards);
    admin({ kind: 'end' });
    expect(run(host, { type: 'configure', settings: { hardness: 'hard', lang: 'bn' } })).toBeNull();
    expect(admin({ kind: 'newBoard' })).toBeNull();
    const perTheme = Object.values(GRID_THEMES.bn).map((words) => r.board!.cards.filter((c) => words.includes(c.word)).length);
    expect(perTheme.filter((n) => n >= 4).length).toBeGreaterThanOrEqual(4);
  });
});

describe('grid themes', () => {
  it('only holds words from the language’s list, short single words, with enough per theme and enough double meanings', () => {
    for (const lang of LANGS) {
      const list = new Set(GRID_WORD_LISTS[lang]);
      const themes = Object.entries(GRID_THEMES[lang]);
      expect(themes.map(([theme]) => theme).sort()).toEqual(Object.keys(GRID_THEMES.en).sort());
      for (const [theme, words] of themes) {
        expect(words.filter((w) => !list.has(w)), `${lang} ${theme}`).toEqual([]);
        expect(words.every((w) => w.length <= 10 && !/\s/.test(w))).toBe(true);
        expect(words.length, `${lang} ${theme}`).toBeGreaterThanOrEqual(12);
      }
      const links = GRID_WORD_LISTS[lang].filter((w) => isLinkWord(lang, w));
      expect(links.length).toBeGreaterThanOrEqual(60);
    }
    expect(themesOfWord('en', 'bat').sort()).toEqual(['sky', 'sport', 'wild']);
    expect(themesOfWord('bn', 'তীর').sort()).toEqual(['war', 'water']);
    expect(themesOfWord('en', 'cat')).toEqual([]);
  });
});

describe('grid: the host replaces a word before play', () => {
  const kindsOf = (r: grid.GridRoom) => r.board!.cards.map((c) => c.kind);
  const wordsOf = (r: grid.GridRoom) => r.board!.cards.map((c) => c.word);

  it('swaps a word for one not on the board nor recent, keeping its kind and the leaders’ keys', () => {
    for (const hardness of HARDNESS) {
      const { r, run, host, admin, members } = room(3, { hardness }, 11);
      run(host, { type: 'start' });
      const kinds = kindsOf(r);
      for (const card of [0, 7, 24, 7]) {
        const before = wordsOf(r);
        const recent = [...r.recent];
        expect(admin({ kind: 'replaceWord', card })).toBeNull();
        const after = wordsOf(r);
        expect(after[card]).not.toBe(before[card]);
        expect(after.filter((_, i) => i !== card)).toEqual(before.filter((_, i) => i !== card));
        expect(new Set(after).size).toBe(25);
        expect(recent).not.toContain(after[card]);
        expect(r.recent).toContain(after[card]);
        expect(GRID_WORD_LISTS.en).toContain(after[card]);
        expect(kindsOf(r)).toEqual(kinds);
      }
      const leaderView = viewGrid(r, members[1]!.id).board!;
      expect(leaderView.cards.map((c) => c.kind)).toEqual(kinds);
      expect(leaderView.cards.map((c) => c.word)).toEqual(wordsOf(r));
      expect(viewGrid(r, 'tv').board!.cards.map((c) => c.word)).toEqual(wordsOf(r));
      expect(viewGrid(r, 'tv').board!.fresh).toBe(true);
    }
  });

  it('only the host can, with a real card', () => {
    const { r, run, host, members, admin } = room(4, {}, 12);
    run(host, { type: 'start' });
    expect(run(members[1]!.id, { type: 'admin', action: { kind: 'replaceWord', card: 0 } })).toBe('Only the host can do that');
    expect(run(members[3]!.id, { type: 'admin', action: { kind: 'replaceWord', card: 0 } })).toBe('Only the host can do that');
    for (const card of [-1, 25, 1.5, '3' as unknown as number]) expect(admin({ kind: 'replaceWord', card })).toBe('Pick a word');
    expect(r.board!.cards.every((c) => !c.revealed)).toBe(true);
  });

  it('is refused to a host who leads a team: they have seen the key', () => {
    const { r, run, host, admin } = room(3, {}, 21);
    expect(admin({ kind: 'leader', team: 'a', player: host })).toBeNull();
    run(host, { type: 'start' });
    const words = wordsOf(r);
    expect(viewGrid(r, host).board!.cards.every((c) => c.kind !== null)).toBe(true);
    expect(admin({ kind: 'replaceWord', card: 0 })).toBe("You've seen the key, so you can't replace words");
    expect(wordsOf(r)).toEqual(words);
  });

  it('a host who led this board and handed the lead on still may not replace; leaders keep seeing new words through an early vote', () => {
    const led = room(3, {}, 23);
    expect(led.admin({ kind: 'leader', team: 'a', player: led.host })).toBeNull();
    led.run(led.host, { type: 'start' });
    expect(viewGrid(led.r, led.host).you!.canReplace).toBe(false);
    // Handing the lead to someone else mid-board doesn't unsee the key.
    expect(led.admin({ kind: 'leader', team: 'a', player: led.members[1]!.id })).toBeNull();
    expect(viewGrid(led.r, led.host).you!.canReplace).toBe(false);
    expect(led.admin({ kind: 'replaceWord', card: 0 })).toBe("You've seen the key, so you can't replace words");

    const vote = room(6, { mode: 'vote' }, 24);
    expect(vote.run(vote.host, { type: 'pickTeam', team: 'b' })).toBeNull();
    vote.run(vote.host, { type: 'start' });
    expect(viewGrid(vote.r, vote.host).you!.canReplace).toBe(true);
    expect(vote.admin({ kind: 'replaceWord', card: 2 })).toBeNull();
    const turn = vote.r.board!.turn;
    const guesser = vote.members.find((m) => vote.r.teams[m.id] === turn && vote.r.leaders[turn] !== m.id)!;
    expect(vote.run(guesser.id, { type: 'vote', card: 5 })).toBeNull();
    // The early vote ends the host's chance to swap, but not the leaders' notice: that lasts until the first clue.
    expect(viewGrid(vote.r, vote.host).you!.canReplace).toBe(false);
    expect(viewGrid(vote.r, vote.r.leaders[turn]!).board!.replaced).toEqual([2]);
  });

  it('does nothing when the word has already changed (a repeated or late tap), and stops after the limit', () => {
    const { r, run, host, admin, members } = room(3, {}, 22);
    run(host, { type: 'start' });
    const first = wordsOf(r)[4]!;
    expect(admin({ kind: 'replaceWord', card: 4, word: first })).toBeNull();
    const second = wordsOf(r)[4]!;
    expect(second).not.toBe(first);
    // The same tap again names the old word: the new one stays.
    expect(admin({ kind: 'replaceWord', card: 4, word: first })).toBeNull();
    expect(wordsOf(r)[4]).toBe(second);
    // Leaders are shown which cards have new words while they plan the first clue.
    expect(viewGrid(r, members[1]!.id).board!.replaced).toEqual([4]);
    for (let i = 1; i < grid.MAX_REPLACES; i++) expect(admin({ kind: 'replaceWord', card: i % 3 })).toBeNull();
    const words = wordsOf(r);
    expect(admin({ kind: 'replaceWord', card: 9 })).toBe(`At most ${grid.MAX_REPLACES} words can be replaced on one board`);
    expect(wordsOf(r)).toEqual(words);
    expect(viewGrid(r, members[1]!.id).board!.replaced.sort()).toEqual([0, 1, 2, 4]);
    // Once play starts the list goes: it's only there to catch the leaders' eye before the first clue.
    const leader = r.leaders[r.board!.turn]!;
    expect(run(leader, { type: 'clue', word: 'Signal', count: 1 })).toBeNull();
    expect(viewGrid(r, members[1]!.id).board!.replaced).toEqual([]);
  });

  it('is refused once play has started: a clue typed, a vote, a reveal, a turn ended, or between boards', () => {
    const TOO_LATE = 'Words can only be replaced before play starts';
    // In the lobby, there is no board yet.
    const lobby = room(3, {}, 13);
    expect(lobby.admin({ kind: 'replaceWord', card: 0 })).toBe(TOO_LATE);

    const clue = room(3, {}, 14);
    clue.run(clue.host, { type: 'start' });
    expect(viewGrid(clue.r, clue.host).board!.fresh).toBe(true);
    const leader = clue.r.leaders[clue.r.board!.turn]!;
    expect(clue.run(leader, { type: 'clue', word: 'Signal', count: 2 })).toBeNull();
    expect(viewGrid(clue.r, clue.host).board!.fresh).toBe(false);
    expect(clue.admin({ kind: 'replaceWord', card: 0 })).toBe(TOO_LATE);

    const reveal = room(3, {}, 15);
    reveal.run(reveal.host, { type: 'start' });
    const team = reveal.r.board!.turn;
    const own = reveal.r.board!.cards.findIndex((c) => c.kind === team);
    expect(reveal.admin({ kind: 'reveal', card: own, team })).toBeNull();
    const words = wordsOf(reveal.r);
    expect(reveal.admin({ kind: 'replaceWord', card: (own + 1) % 25 })).toBe(TOO_LATE);
    expect(wordsOf(reveal.r)).toEqual(words);

    const ended = room(3, {}, 16);
    ended.run(ended.host, { type: 'start' });
    expect(ended.admin({ kind: 'endTurn', team: ended.r.board!.turn })).toBeNull();
    expect(ended.admin({ kind: 'replaceWord', card: 0 })).toBe(TOO_LATE);
    expect(ended.admin({ kind: 'end' })).toBeNull();
    expect(ended.admin({ kind: 'replaceWord', card: 0 })).toBe(TOO_LATE);

    const vote = room(6, { mode: 'vote' }, 17);
    expect(vote.run(vote.host, { type: 'pickTeam', team: 'b' })).toBeNull();
    expect(vote.run(vote.host, { type: 'start' })).toBeNull();
    const turn = vote.r.board!.turn;
    const guesser = vote.members.find((m) => vote.r.teams[m.id] === turn && vote.r.leaders[turn] !== m.id)!;
    expect(vote.run(guesser.id, { type: 'vote', card: 3 })).toBeNull();
    expect(vote.admin({ kind: 'replaceWord', card: 0 })).toBe(TOO_LATE);
    // Taking the vote back: still nothing revealed nor typed, so the host may swap again.
    expect(vote.run(guesser.id, { type: 'vote', card: null })).toBeNull();
    expect(vote.admin({ kind: 'replaceWord', card: 0 })).toBeNull();
  });

  it('on medium and hard, prefers a free word from a theme the old word belongs to', () => {
    for (const lang of LANGS) {
      for (const seed of SEEDS.slice(0, 20)) {
        const { cards, clusters } = dealBoard(lang, 'hard', [], rng(seed));
        const words = cards.map((c) => c.word);
        const old = words[clusters[0]!.cards[0]!]!;
        const next = replacementWord(lang, 'hard', words, [], old, rng(seed + 100))!;
        expect(words).not.toContain(next);
        const shared = themesOfWord(lang, next).filter((t) => themesOfWord(lang, old).includes(t));
        expect(shared.length).toBeGreaterThan(0);
      }
    }
    // A theme with nothing left free falls back to any word off the board.
    const board = [...GRID_THEMES.en.fire];
    const next = replacementWord('en', 'medium', board, [], 'ash', rng(1))!;
    expect(board).not.toContain(next);
    expect(GRID_WORD_LISTS.en).toContain(next);
    // Recent words stay off while there are others.
    const recent = GRID_WORD_LISTS.en.filter((w) => w !== 'cat' && !board.includes(w));
    expect(replacementWord('en', 'easy', board, recent, 'ash', rng(2))).toBe('cat');
  });
});
