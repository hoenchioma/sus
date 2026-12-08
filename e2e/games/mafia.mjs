// A full Mafia game with narrated nights on 7 bot-driven phones plus a TV, with one phone reloading mid-game. Each
// night waits for everyone's I'm ready, then falls: every living phone and the TV say to close your eyes, with a
// countdown, and nobody is called before it ends.
import { holdAndRelease, phone, saveScreens, sleep, tap, visible } from '../lib.mjs';

const NAMES = ['John Doe', 'Jane Alexandra Doe', 'Richard Roe', 'John Q. Public', 'Mary Major-Minor', 'জন ডো', 'Jonathan Doe-Smith'];

export async function play(browser, base, artifacts) {
  const errors = [];
  const players = [];

  const host = await phone(browser, errors);
  await host.page.goto(`${base}/`);
  await host.page.getByRole('button', { name: 'Host', exact: true }).click();
  await host.page.waitForURL(/\/play\/[A-Z]{4}/);
  const code = host.page.url().split('/').pop();
  players.push(host);

  for (let i = 1; i < NAMES.length; i++) players.push(await phone(browser, errors));
  for (let i = 0; i < NAMES.length; i++) {
    const { page } = players[i];
    if (i > 0) await page.goto(`${base}/play/${code}`);
    await page.getByPlaceholder('Your name').fill(NAMES[i]);
    await page.getByRole('button', { name: 'Join', exact: true }).click();
    await page.getByText(`${NAMES[i]} · `).first().waitFor();
  }

  // With no TV yet, the host's phone is the room's speaker, and its sound starts on.
  const toggle = host.page.getByRole('button', { name: 'Sound', exact: true });
  if ((await toggle.getAttribute('aria-pressed')) !== 'true') throw new Error("the host's sound doesn't start on without a TV");

  const tv = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  tv.on('pageerror', (e) => errors.push(`tv: ${e.message}`));
  await tv.goto(`${base}/tv/${code}`);
  // With a TV, the TV speaks and the phone has no sound to turn on.
  await toggle.waitFor({ state: 'detached', timeout: 10_000 });

  await host.page.getByRole('button', { name: 'game', exact: true }).click();
  await host.page.getByRole('button', { name: 'Narrated', exact: true }).click();
  await host.page.getByRole('button', { name: '1 min' }).click();
  await host.page.getByRole('button', { name: 'Deal roles' }).click();

  const step = async (p, i) => {
    const page = p.page;
    const overlay = page.getByText('Tap to close');
    if (await visible(overlay)) return tap(overlay);

    const hold = page.getByText('Hold to see your role');
    if (!p.revealed && (await visible(hold))) {
      p.revealed = true;
      await holdAndRelease(page, hold);
      return tap(page.getByRole('button', { name: 'Got it' }));
    }

    const ready = page.getByRole('button', { name: "I'm ready" });
    if (await visible(ready)) return tap(ready);

    const done = page.getByRole('button', { name: 'Done, close my eyes' });
    if ((await visible(done)) && (await done.isEnabled().catch(() => false))) return tap(done);

    const options = page.locator('button.min-h-14:not([disabled])');
    const prompt = page.getByText(/Who should be voted out\?|Runoff: one of these two|Who (do you|should|is your partner)|Do you take a shot|Whose ability/).first();
    if ((await visible(prompt)) && (await options.count())) {
      if (await page.locator('button.min-h-14.bg-sky, button.min-h-14.bg-mafia').count()) return false;
      return tap(options.nth((i + 3) % (await options.count())));
    }

    if (i === 0) {
      for (const name of ['Start the vote now', /^Night falls/]) {
        const button = page.getByRole('button', { name });
        if (await visible(button)) return tap(button);
      }
    }
    return false;
  };

  // Night falling, seen on the TV and the living phones: each time, the phones say to close your eyes, with a countdown.
  let dusks = 0;
  let inDusk = false;
  const checkDusk = async () => {
    if (!(await visible(tv.getByText('Night falls. Everyone, close your eyes.')))) {
      inDusk = false;
      return;
    }
    if (inDusk) return;
    const closing = [];
    for (const p of players) if (await visible(p.page.getByText('Close your eyes', { exact: true }))) closing.push(p);
    if (!closing.length) return;
    inDusk = true;
    dusks++;
    const countdown = await closing[0].page.locator('div.tabular-nums.text-sky').innerText({ timeout: 1000 }).catch(() => '');
    if (!/^[1-6]$/.test(countdown.trim())) throw new Error(`the close-your-eyes countdown shows "${countdown}"`);
  };

  const deadline = Date.now() + 8 * 60_000;
  let reloaded = false;
  while (Date.now() < deadline) {
    let acted = false;
    for (let i = 0; i < players.length; i++) acted = (await step(players[i], i)) || acted;
    await checkDusk();

    if (!reloaded && (await visible(players[4].page.getByText(/Night 1|Day 1/).first()))) {
      // Simulate a phone locking: reopen the page and expect the saved token to rejoin it.
      reloaded = true;
      await players[4].page.close();
      players[4].page = await players[4].ctx.newPage();
      players[4].page.on('pageerror', (e) => errors.push(e.message));
      await players[4].page.goto(`${base}/play/${code}`);
      // Back in its seat: its header, or, during a narrated night, the dark screen that hides it (eyes closed, or night
      // falling) — never the join form.
      const page = players[4].page;
      const back = page.getByText(`${NAMES[4]} · `).or(page.getByText(/^eyes closed$|Close your eyes/)).first();
      await back.waitFor({ timeout: 15_000 });
      if (await visible(page.getByPlaceholder('Your name'))) throw new Error(`${NAMES[4]}'s phone lost its seat on reload`);
    }

    const winner = tv.getByText(/wins|Nobody survived/).first();
    if (await visible(winner)) {
      if (errors.length) throw new Error(`page errors: ${errors.slice(0, 3).join(' | ')}`);
      if (!dusks) throw new Error('never saw night fall (the close-your-eyes screen) on the phones and the TV');
      return `${(await winner.innerText()).trim()}; night fell (close your eyes, with a countdown) ${dusks} times`;
    }
    if (!acted) await sleep(500);
  }

  await saveScreens(artifacts, [...players.map((p) => p.page), tv]);
  throw new Error(`game did not finish in time${errors.length ? `; page errors: ${errors.slice(0, 3).join(' | ')}` : ''}`);
}
