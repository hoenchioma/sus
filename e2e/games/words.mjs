// Three rounds of the hidden-word game on bot-driven phones plus a TV, with the words in Bangla. Phone 1 has Polashi's
// language set to Bangla; every phone and the TV must still show their interface in English, with only the words (the
// cards, the grid, the topics) in Bangla. Phone 3 reloads mid-round, and a sixth phone joins between rounds. Checks
// that exactly one phone is the impostor each round, that every phone and the TV show the same grid of words, that
// holding the grid lights up the word on every phone but the impostor's, that the TV never singles out the word before
// the result, and that the final scores follow the scoring rules. Clue turns aren't tracked: the host ends the clues once every phone's grid has been checked,
// and nobody else gets that button. A caught impostor guesses by tapping a word on the grid.
import { banglaOutsideWords, phone, saveScreens, sleep, tap, visible } from '../lib.mjs';

const NAMES = ['John Doe', 'Jane Alexandra Doe', 'Richard Roe', 'John Q. Public', 'জন ডো', 'Mary Major-Minor'];
const ROUNDS = 3;
// Fruit and Jobs, by their Bangla names: every word in them has Bangla, so the rounds are dealt in Bangla.
const TOPICS = ['ফল', 'পেশা'];
const BANGLA = /^[\u0980-\u09FF\s]+$/;

const re = {
  hold: /Hold to see your word/,
  gotIt: /^Got it$/,
  // The impostor's card shows one word, in the room's word language, like everyone else's card.
  impostor: /^ছদ্মবেশী$/,
  cluesDone: /^Clues done → (vote|discussion)$/,
  hostMovesOn: /The host moves on when everyone has spoken/,
  goRound: /Go round (twice |\d+ times )?in this order/,
  vote: /Who is the impostor\?/,
  guess: /Tap the secret word on the grid to escape/,
  holdGrid: /Hold the grid to see your word/,
  startVote: /Start the vote now/,
};

async function join(browser, base, code, errors, i) {
  const p = await phone(browser, errors, i === 1 ? 'bn' : 'en');
  p.name = NAMES[i];
  await p.page.goto(`${base}/play/${code}`);
  await p.page.getByPlaceholder('Your name').fill(p.name);
  await p.page.getByRole('button', { name: 'Join', exact: true }).click();
  await p.page.getByText(`· ${code}`).first().waitFor();
  return p;
}

export async function play(browser, base, artifacts) {
  const errors = [];
  const res = await fetch(`${base}/api/rooms`, { method: 'POST', body: JSON.stringify({ game: 'words' }) });
  const { code } = await res.json();
  const info = await (await fetch(`${base}/api/rooms/${code}`)).json();
  if (info.game !== 'words') throw new Error(`room reports game ${info.game}`);

  const players = [];
  for (let i = 0; i < 5; i++) players.push(await join(browser, base, code, errors, i));
  const host = players[0].page;
  const tv = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  tv.on('pageerror', (e) => errors.push(`tv: ${e.message}`));
  await tv.goto(`${base}/tv/${code}`);

  /** Every phone and the TV show their interface in English, whatever the words' language. */
  let englishChecks = 0;
  const checkEnglish = async (where) => {
    for (const [who, page] of [...players.map((p) => [p.name, p.page]), ['the TV', tv]]) {
      const bangla = await banglaOutsideWords(page, NAMES);
      if (bangla) throw new Error(`${who} shows Bangla outside the words ${where}: ${bangla}`);
    }
    englishChecks += 1;
  };

  await host.getByRole('button', { name: 'বাংলা', exact: true }).click();
  // The topics are part of the words: the host picks them by their Bangla names.
  for (const topic of TOPICS) await host.getByRole('button', { name: topic, exact: true }).click();
  await tv.getByText('Players · 5').waitFor();
  await checkEnglish('in the lobby');
  await host.getByRole('button', { name: '30s', exact: true }).click();
  await host.getByRole('button', { name: 'Start', exact: true }).click();

  /** What each phone saw in the current round: `{ impostor, word, topic }` keyed by name. */
  let seen = new Map();
  /** Phones whose grid has been checked this round, and the grid they all showed. */
  let gridChecked = new Set();
  let gridWords = null;
  let gridChecks = 0;
  let gridGuesses = 0;
  const rounds = [];
  let reloaded = false;
  let lateJoiner = false;
  let skippedTimer = false;
  let cluesEnded = 0;

  const reveal = async (p) => {
    const page = p.page;
    const card = page.getByText(re.hold).first();
    const box = await card.boundingBox().catch(() => null);
    if (!box) return false;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(150);
    const face = page.locator('button.touch-none');
    const big = await face.locator('.text-4xl').innerText({ timeout: 2000 }).catch(() => null);
    // textContent, not innerText: the label is styled in capitals.
    const label = (await face.locator('.uppercase').first().textContent({ timeout: 2000 }).catch(() => '')) ?? '';
    await page.mouse.up();
    if (big === null) return false;
    seen.set(p.name, { impostor: re.impostor.test(big.trim()), word: big.trim(), topic: label.split(':').pop().trim() });
    return tap(page.getByRole('button', { name: re.gotIt }));
  };

  /** The words on a grid, cell by cell. */
  const cellsOf = (scope) => scope.locator('ol[lang] > li').allInnerTexts().then((t) => t.map((x) => x.trim()));

  /**
   * Holds a phone's grid once a round: it must match every other phone's grid, show no lit cell until it's held,
   * and then light up exactly the word this phone was shown, or nothing on the impostor's phone.
   */
  const checkGrid = async (p) => {
    const page = p.page;
    const mine = seen.get(p.name);
    if (!mine || gridChecked.has(p.name)) return false;
    const hold = page.locator('button', { has: page.getByText(re.holdGrid) });
    if (!(await visible(hold))) return false;
    const cells = await cellsOf(hold).catch(() => []);
    if (!cells.length) return false;
    gridWords ??= cells;
    if (cells.join('|') !== gridWords.join('|')) throw new Error(`${p.name}'s grid differs: ${cells.join(', ')} vs ${gridWords.join(', ')}`);
    if (await hold.locator('[aria-current]').count()) throw new Error(`${p.name}'s grid lights a word without being held`);
    await hold.scrollIntoViewIfNeeded({ timeout: 2000 }).catch(() => {});
    const box = await hold.boundingBox().catch(() => null);
    if (!box) return false;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(150);
    // The whole page, not `hold`: while held, the line under the grid names your word instead of saying "hold".
    const lit = await page.locator('ol[lang] > li[aria-current="true"]').allInnerTexts().catch(() => null);
    await page.mouse.up();
    if (lit === null) return false;
    if (mine.impostor && lit.length) throw new Error(`the impostor's grid lit up ${lit.join(', ')}`);
    if (!mine.impostor && (lit.length !== 1 || lit[0].trim() !== mine.word)) throw new Error(`${p.name} held the grid and saw ${lit.join(', ') || 'nothing'}, not ${mine.word}`);
    if (!cells.includes(mine.impostor ? [...seen.values()].find((s) => !s.impostor)?.word : mine.word)) throw new Error(`the grid is missing the word`);
    gridChecked.add(p.name);
    gridChecks += 1;
    return true;
  };

  const step = async (p) => {
    const page = p.page;
    if (await visible(page.getByRole('button', { name: re.gotIt }))) return reveal(p);
    if (await checkGrid(p)) return true;
    const cluesDone = page.getByRole('button', { name: re.cluesDone });
    if (await visible(cluesDone)) {
      if (p !== players[0]) throw new Error(`${p.name} is not the host but can end the clues`);
      // The clues are said out loud; the host moves on once everyone has had a go (here: once every grid is checked).
      if ([...seen.keys()].some((n) => !gridChecked.has(n))) return false;
      // The host's screen can be one update behind its own earlier tap, which has already moved the round on: only a
      // clues screen still showing its button without the line is a failure.
      const goRound = await page.getByText(re.goRound).first().waitFor({ timeout: 3000 }).then(() => true, () => false);
      if (!goRound) {
        if (!(await visible(cluesDone))) return false;
        throw new Error('the clues screen has no "go round" line');
      }
      // Another phone's screen can be a moment behind the host's (its view arrives a little later): wait for it.
      // On a busy CI runner it has taken more than 5 seconds.
      const movesOn = await players[2].page.getByText(re.hostMovesOn).first().waitFor({ timeout: 15000 }).then(() => true, () => false);
      if (!movesOn) {
        if (!(await visible(cluesDone))) return false;
        await saveScreens(artifacts, [...players.map((p) => p.page), tv]);
        // Phone screens have no <main>; the body, briefly, so a failure isn't held up 30s.
        const screen = (await players[2].page.locator('body').innerText({ timeout: 2000 }).catch(() => '')).replace(/\s+/g, ' ').slice(-400);
        throw new Error(`${players[2].name} doesn't see that the host moves on; the end of their screen: ${screen}`);
      }
      const tapped = await tap(cluesDone);
      if (tapped) cluesEnded += 1;
      return tapped;
    }

    const voteHeading = page.getByText(re.vote);
    if (await visible(voteHeading)) {
      const card = voteHeading.locator('xpath=ancestor::div[contains(@class,"rounded-card")]');
      const choices = card.locator('button[aria-pressed]');
      if (await card.locator('button[aria-pressed="true"]').count().catch(() => 1)) return false;
      if (!(await choices.count().catch(() => 0))) return false;
      // The group mostly finds the impostor; a few votes go astray so some rounds end in a tie or a miss.
      const impostor = [...seen].find(([, s]) => s.impostor)?.[0];
      const names = await choices.allInnerTexts().catch(() => []);
      const pickImpostor = impostor && impostor !== p.name && Math.random() < 0.7;
      const target = pickImpostor ? names.indexOf(impostor) : Math.floor(Math.random() * names.length);
      return tap(choices.nth(target < 0 ? 0 : target));
    }

    const guess = page.getByText(re.guess);
    if (await visible(guess)) {
      // The caught impostor taps a word on the grid (and confirms). Sometimes they find the word.
      const cells = guess.locator('xpath=ancestor::div[contains(@class,"rounded-card")]').locator('ol[lang] > li button');
      const words = (await cells.allInnerTexts().catch(() => [])).map((w) => w.trim());
      if (!words.length) return false;
      if (gridWords && words.join('|') !== gridWords.join('|')) throw new Error(`the guess grid differs from the round's grid`);
      const secret = [...seen.values()].find((s) => !s.impostor)?.word;
      const pick = secret && Math.random() < 0.4 ? words.indexOf(secret) : Math.floor(Math.random() * words.length);
      const tapped = await tap(cells.nth(Math.max(0, pick)));
      if (tapped) gridGuesses += 1;
      return tapped;
    }
    return false;
  };

  /** Checks the round that just ended against what the phones saw, and adds it to the tally. */
  const recordResult = async () => {
    // Read from the host's phone, which is on the results now (its Next round button was seen), then check that
    // another phone gets there too: its view comes over its own socket and can be behind, more so on the live site.
    const host = players[0].page;
    const impostorName = (await host.locator('div.text-2xl.text-mafia').innerText()).trim();
    const word = (await host.locator('div.text-2xl.text-sun').innerText()).trim();
    const headline = (await host.getByRole('heading', { level: 1 }).innerText()).trim();
    const viewer = players[2].page;
    const caughtUp = await viewer.getByRole('heading', { level: 1, name: headline }).waitFor({ timeout: 15000 }).then(() => true, () => false);
    if (!caughtUp) {
      await saveScreens(artifacts, [...players.map((p) => p.page), tv]);
      const screen = (await viewer.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300);
      throw new Error(`${players[2].name}'s phone didn't show the round's result within 15s; its screen: ${screen}`);
    }
    if ((await viewer.locator('div.text-2xl.text-mafia').innerText()).trim() !== impostorName) {
      throw new Error(`${players[2].name}'s result names a different impostor than the host's`);
    }
    const impostors = [...seen].filter(([, s]) => s.impostor).map(([n]) => n);
    const roundNo = rounds.length + 1;
    if (impostors.length !== 1) throw new Error(`round ${roundNo}: ${impostors.length} phones saw "impostor"`);
    if (impostors[0] !== impostorName) throw new Error(`round ${roundNo}: result names ${impostorName}, but ${impostors[0]} was told`);
    const words = new Set([...seen].filter(([, s]) => !s.impostor).map(([, s]) => s.word));
    if (words.size !== 1 || !words.has(word)) throw new Error(`round ${roundNo}: phones saw ${[...words].join('/')}, result says ${word}`);
    if (!BANGLA.test(word)) throw new Error(`round ${roundNo}: the word ${word} is not in Bangla`);
    if (gridWords && !gridWords.every((w) => BANGLA.test(w))) throw new Error(`round ${roundNo}: the grid is not all in Bangla: ${gridWords.join(', ')}`);
    const topics = new Set([...seen].map(([, s]) => s.topic));
    if (topics.size !== 1 || !TOPICS.includes([...topics][0])) throw new Error(`round ${roundNo}: topics ${[...topics].join('/')}`);
    rounds.push({ impostor: impostorName, players: [...seen.keys()], headline });
  };

  const deadline = Date.now() + 6 * 60_000;
  while (Date.now() < deadline) {
    let acted = false;
    for (const p of players) acted = (await step(p)) || acted;

    // The TV must never single out the word while a round is being played: it may only appear as one cell of the
    // grid, with no cell lit, and the grid must be the phones' grid.
    const secret = [...seen.values()].find((s) => !s.impostor)?.word;
    if (secret && !(await visible(players[2].page.getByRole('heading', { level: 1 })))) {
      // One snapshot of the TV, so the text, the grid and the lit cells all describe the same moment: read one at a
      // time, the round could end in between and the result screen's (deliberately) lit word would look like a leak.
      const snapshot = () =>
        tv
          .evaluate(() => {
            const main = document.querySelector('main');
            return {
              shown: main?.innerText ?? '',
              grid: main?.querySelector('ol[lang]')?.innerText ?? '',
              cells: [...(main?.querySelectorAll('ol[lang] > li') ?? [])].map((li) => li.innerText.trim()),
              lit: main?.querySelectorAll('[aria-current]').length ?? 0,
              // Only the result screen has a headline; it shows the word on purpose.
              result: !!main?.querySelector('h1'),
            };
          })
          .catch(() => ({ shown: '', grid: '', cells: [], lit: 0, result: false }));
      // Whole words only, in any script: Bengali letters and vowel signs are part of a word.
      const count = (text) => (text.match(new RegExp(`(^|[^\\p{L}\\p{M}\\p{N}])${secret.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[^\\p{L}\\p{M}\\p{N}])`, 'gu')) ?? []).length;
      const problem = ({ shown, grid, cells, lit, result }) => {
        // The label is in capitals on screen ("THE WORD"), and innerText follows the CSS.
        if (result || /the word/i.test(shown)) return null;
        if (count(shown) > count(grid)) return `the TV showed the word "${secret}" outside the grid before the result. TV text: ${JSON.stringify(shown.slice(0, 600))}; grid: ${JSON.stringify(grid)}`;
        if (lit) return 'the TV lit up a word on the grid before the result';
        if (gridWords && cells.length && cells.join('|') !== gridWords.join('|')) return `the TV's grid differs: ${cells.join(', ')}`;
        return null;
      };
      // A leak stays on screen; a snapshot caught mid-render as the round changes doesn't. So a problem only counts if
      // it is still there a moment later, in the same round.
      if (problem(await snapshot())) {
        const round = gridWords;
        await sleep(800);
        const again = problem(await snapshot());
        if (again && gridWords === round) throw new Error(again);
      }
    }

    // Once a round, during the clues (the lobby was the first check).
    if (englishChecks <= rounds.length + 1 && (await visible(players[2].page.getByText(re.hostMovesOn)))) await checkEnglish(`in round ${rounds.length + 1}`);

    if (!reloaded && (await visible(players[3].page.getByText(re.hostMovesOn)))) {
      // Simulate a phone locking: reopen the page and expect the saved token to rejoin it.
      reloaded = true;
      await players[3].page.close();
      players[3].page = await players[3].ctx.newPage();
      players[3].page.on('pageerror', (e) => errors.push(e.message));
      players[3].page.on('dialog', (d) => d.accept());
      await players[3].page.goto(`${base}/play/${code}`);
      await players[3].page.getByText(`${NAMES[3]} · ${code}`).waitFor({ timeout: 10_000 });
    }

    // Round 1 waits out the discussion timer; later rounds have the host cut it short.
    const startVote = host.getByRole('button', { name: re.startVote });
    if (rounds.length > 0 && (await visible(startVote)) && (await tap(startVote))) {
      skippedTimer = true;
      acted = true;
    }

    const next = host.getByRole('button', { name: /Next round/ });
    if (await visible(next)) {
      const shown = Number((await host.locator('header').innerText().catch(() => '')).match(/Round (\d+)/)?.[1] ?? 0);
      if (shown > rounds.length) {
        await recordResult();
        // Every phone dealt in had its grid checked before the round ended.
        const missed = [...seen.keys()].filter((n) => !gridChecked.has(n));
        if (missed.length) throw new Error(`round ${rounds.length}: grids not checked for ${missed.join(', ')}`);
        seen = new Map();
        gridChecked = new Set();
        gridWords = null;
      }
      if (!lateJoiner) {
        // Someone arrives between rounds and is dealt in from the next one.
        lateJoiner = true;
        players.push(await join(browser, base, code, errors, 5));
      }
      if (rounds.length < ROUNDS) await tap(next);
      else await tap(host.getByRole('button', { name: 'End game', exact: true }));
      acted = true;
    }

    const final = players[2].page.getByText('Final scores', { exact: true });
    if (await visible(final)) {
      if (!reloaded) throw new Error('game ended before the reload check ran');
      if (!skippedTimer) throw new Error('the host never cut a discussion short');
      if (cluesEnded < ROUNDS) throw new Error(`the host ended the clues ${cluesEnded} times in ${ROUNDS} rounds`);
      if (gridChecks < ROUNDS * 5) throw new Error(`only ${gridChecks} grids were checked`);
      if (englishChecks < ROUNDS + 1) throw new Error(`the English interface was checked ${englishChecks} times`);
      const finalBangla = (await banglaOutsideWords(players[2].page, NAMES)) ?? (await banglaOutsideWords(tv, NAMES));
      if (finalBangla) throw new Error(`the final scores show Bangla: ${finalBangla}`);
      if (rounds.length !== ROUNDS) throw new Error(`played ${rounds.length} rounds`);
      if (!rounds.slice(1).every((r) => r.players.includes(NAMES[5]))) throw new Error('the late joiner was not dealt in');

      const expected = Object.fromEntries(NAMES.map((n) => [n, 0]));
      for (const r of rounds) {
        if (/got away/.test(r.headline)) expected[r.impostor] += 2;
        else if (/guessed the word/.test(r.headline)) expected[r.impostor] += 1;
        else for (const n of r.players) if (n !== r.impostor) expected[n] += 1;
      }
      const rows = await players[2].page.locator('ol li').allInnerTexts();
      for (const row of rows) {
        const lines = row.split('\n').map((l) => l.trim()).filter(Boolean);
        const name = lines[0].replace(/^★\s*/, '');
        const score = Number(lines.at(-1));
        if (expected[name] !== score) throw new Error(`${name} has ${score} points, expected ${expected[name]}`);
      }
      if (errors.length) throw new Error(`page errors: ${errors.slice(0, 3).join(' | ')}`);
      return `${ROUNDS} rounds of Bangla words, English on every screen (${englishChecks} checks); ${rounds.map((r) => r.headline).join(' / ')}; ${gridChecks} grids held, ${gridGuesses} grid guesses`;
    }
    if (!acted) await sleep(400);
  }

  await saveScreens(artifacts, [...players.map((p) => p.page), tv]);
  throw new Error(`game did not finish in time${errors.length ? `; page errors: ${errors.slice(0, 3).join(' | ')}` : ''}`);
}
