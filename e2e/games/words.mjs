// Three rounds of the hidden-word game on bot-driven phones plus a TV. Phone 1 plays in Bangla, phone 3 reloads
// mid-round, and a sixth phone joins between rounds. Checks that exactly one phone is the impostor each round,
// that the TV never shows the word before the result, and that the final scores follow the scoring rules.
import { phone, saveScreens, sleep, tap, visible } from '../lib.mjs';

const NAMES = ['John Doe', 'Jane Alexandra Doe', 'Richard Roe', 'John Q. Public', 'জন ডো', 'Mary Major-Minor'];
const ROUNDS = 3;
const TOPICS = ['Fruit', 'Animals'];

const re = {
  hold: /Hold to see your word|আপনার শব্দ দেখতে চেপে ধরুন/,
  gotIt: /^(Got it|বুঝেছি)$/,
  // The impostor's card shows one word, in the room's word language, like everyone else's card.
  impostor: /^(Impostor|ছদ্মবেশী)$/,
  clueDone: /Done, I said my clue|বলেছি, পরের জন/,
  vote: /Who is the impostor\?|ছদ্মবেশী কে\?/,
  guess: /Pick the secret word to escape|পালাতে গোপন শব্দটা বেছে নিন/,
  startVote: /Start the vote now|এখনই ভোট শুরু/,
};

async function join(browser, base, code, errors, i) {
  const p = await phone(browser, errors, i === 1 ? 'bn' : 'en');
  p.name = NAMES[i];
  await p.page.goto(`${base}/play/${code}`);
  await p.page.getByPlaceholder(/Your name|আপনার নাম/).fill(p.name);
  await p.page.getByRole('button', { name: /^(Join|যোগ দিন)$/ }).click();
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

  for (const topic of TOPICS) await host.getByRole('button', { name: topic, exact: true }).click();
  await host.getByRole('button', { name: '30s', exact: true }).click();
  await host.getByRole('button', { name: 'Start', exact: true }).click();

  /** What each phone saw in the current round: `{ impostor, word, topic }` keyed by name. */
  let seen = new Map();
  const rounds = [];
  let reloaded = false;
  let lateJoiner = false;
  let skippedTimer = false;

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

  const step = async (p) => {
    const page = p.page;
    if (await visible(page.getByRole('button', { name: re.gotIt }))) return reveal(p);
    const clueDone = page.getByRole('button', { name: re.clueDone });
    if (await visible(clueDone)) return tap(clueDone);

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
      const options = guess.locator('xpath=ancestor::div[contains(@class,"rounded-card")]').locator('button');
      return tap(options.nth(Math.floor(Math.random() * (await options.count()))));
    }
    return false;
  };

  /** Checks the round that just ended against what the phones saw, and adds it to the tally. */
  const recordResult = async () => {
    const viewer = players[2].page;
    const impostorName = (await viewer.locator('div.text-2xl.text-mafia').innerText()).trim();
    const word = (await viewer.locator('div.text-2xl.text-sun').innerText()).trim();
    const headline = (await viewer.getByRole('heading', { level: 1 }).innerText()).trim();
    const impostors = [...seen].filter(([, s]) => s.impostor).map(([n]) => n);
    const roundNo = rounds.length + 1;
    if (impostors.length !== 1) throw new Error(`round ${roundNo}: ${impostors.length} phones saw "impostor"`);
    if (impostors[0] !== impostorName) throw new Error(`round ${roundNo}: result names ${impostorName}, but ${impostors[0]} was told`);
    const words = new Set([...seen].filter(([, s]) => !s.impostor).map(([, s]) => s.word));
    if (words.size !== 1 || !words.has(word)) throw new Error(`round ${roundNo}: phones saw ${[...words].join('/')}, result says ${word}`);
    const topics = new Set([...seen].map(([, s]) => s.topic));
    if (topics.size !== 1 || !TOPICS.includes([...topics][0])) throw new Error(`round ${roundNo}: topics ${[...topics].join('/')}`);
    rounds.push({ impostor: impostorName, players: [...seen.keys()], headline });
  };

  const deadline = Date.now() + 6 * 60_000;
  while (Date.now() < deadline) {
    let acted = false;
    for (const p of players) acted = (await step(p)) || acted;

    // The TV must never show the word while a round is being played.
    const secret = [...seen.values()].find((s) => !s.impostor)?.word;
    if (secret && !(await visible(players[2].page.getByRole('heading', { level: 1 })))) {
      const shown = await tv.locator('main').innerText().catch(() => '');
      if (new RegExp(`(^|\\W)${secret.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|\\W)`).test(shown) && !/The word/.test(shown)) {
        throw new Error(`the TV showed the word "${secret}" before the result`);
      }
    }

    if (!reloaded && (await visible(players[3].page.getByText(/is giving a clue/)))) {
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
        seen = new Map();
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
      return `${ROUNDS} rounds; ${rounds.map((r) => r.headline).join(' / ')}`;
    }
    if (!acted) await sleep(400);
  }

  await saveScreens(artifacts, [...players.map((p) => p.page), tv]);
  throw new Error(`game did not finish in time${errors.length ? `; page errors: ${errors.slice(0, 3).join(' | ')}` : ''}`);
}
