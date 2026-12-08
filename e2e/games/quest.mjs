// A full Polashi/Avalon game on bot-driven phones plus a TV. Phone 1 plays in Bangla; phone 3 reloads mid-game.
import { holdAndRelease, phone, saveScreens, sleep, tap, visible } from '../lib.mjs';

const NAMES = ['John Doe', 'Jane Alexandra Doe', 'Richard Roe', 'John Q. Public', 'Mary Major-Minor', 'জন ডো', 'Jonathan Doe-Smith', 'Joe Bloggs', 'Jane Smith', 'Max Mustermann'];
const bengaliToNumber = (s) => Number(s.replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d)));

/**
 * `preset`: the preset chip to tap, or none to check that Full is already picked for a new room. `teams`: the team
 * sizes the host's lobby should show for that preset at this player count.
 */
export async function playQuest(browser, base, artifacts, { skin, players: count, preset, teams }) {
  const errors = [];
  const res = await fetch(`${base}/api/rooms`, { method: 'POST', body: JSON.stringify({ game: 'quest', skin }) });
  const { code } = await res.json();

  const players = [];
  for (let i = 0; i < count; i++) {
    const p = await phone(browser, errors, i === 1 ? 'bn' : 'en');
    await p.page.goto(`${base}/play/${code}`);
    await p.page.getByPlaceholder(/Your name|আপনার নাম/).fill(NAMES[i]);
    await p.page.getByRole('button', { name: /^(Join|যোগ দিন)$/ }).click();
    await p.page.getByText(`· ${code}`).first().waitFor();
    players.push(p);
  }
  const host = players[0].page;
  const tv = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  tv.on('pageerror', (e) => errors.push(`tv: ${e.message}`));
  await tv.goto(`${base}/tv/${code}`);

  if (skin === 'avalon') await host.getByRole('button', { name: 'Avalon', exact: true }).click();
  const chips = host.getByRole('button', { name: /^(Full|Classic|Beginner)$/ });
  const order = await chips.allInnerTexts();
  if (order.join() !== 'Full,Classic,Beginner') throw new Error(`preset chips: ${order}`);
  if (preset) await host.getByRole('button', { name: preset, exact: true }).click();
  const picked = host.getByRole('button', { name: preset ?? 'Full', exact: true });
  await host.waitForFunction((el) => el.className.includes('bg-sky'), await picked.elementHandle());
  // The host's team-size row: the table for these characters at this player count.
  const sizes = await host.getByText('Team size for each round').locator('xpath=../..').locator('span.tabular-nums').allInnerTexts();
  if (sizes.join() !== teams.join()) throw new Error(`team sizes ${sizes} in the lobby, expected ${teams}`);
  await host.getByRole('button', { name: /Deal characters/ }).click();

  let spiesPicked = 0;
  let spiesRead = 0;
  const pick = async (options) => tap(options.nth(Math.floor(Math.random() * (await options.count()))));

  const step = async (p) => {
    const page = p.page;
    const overlay = page.locator('div.fixed.inset-0.z-30');
    if (await visible(overlay)) return tap(overlay);

    const gotIt = page.getByRole('button', { name: /Got it|বুঝেছি/ });
    if (!p.revealed && (await visible(gotIt))) {
      p.revealed = true;
      await holdAndRelease(page, page.getByText(/Hold to see your character|চরিত্র দেখতে চেপে ধরুন/).first());
      return tap(gotIt);
    }

    // After inspecting, the Spy's phone shows what they found, behind a hold, until they tap Got it.
    const inspected = page.getByText(/🕵️ (You inspected|আপনি .+পরীক্ষা করলেন)/);
    if (await visible(inspected)) {
      const card = inspected.locator('xpath=ancestor::div[contains(@class,"rounded-card")]');
      const side = card.getByText(/is on the .+ side\.|পক্ষের।/);
      if (await visible(side)) throw new Error(`${NAMES[players.indexOf(p)]}'s Spy result shows before it's held`);
      const gotIt = card.getByRole('button', { name: /Got it|বুঝেছি/ });
      if (await gotIt.isEnabled()) throw new Error(`${NAMES[players.indexOf(p)]} can put the Spy result away without seeing it`);
      const box = await card.getByText(/Hold to see their side|কোন পক্ষের তা দেখতে চেপে ধরুন/).boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await side.waitFor({ timeout: 3000 });
      await page.mouse.up();
      // Counted only once it's put away, so a blocked tap is just tried again.
      if (!(await tap(gotIt))) return false;
      spiesRead++;
      if (spiesRead === 1) {
        // A result once put away stays away, even after the phone reloads.
        await page.reload();
        await page.getByText(`· ${code}`).first().waitFor();
        await sleep(1500);
        if (await visible(page.getByText(/🕵️ (You inspected|আপনি .+পরীক্ষা করলেন)/))) throw new Error('a Spy result came back after a reload');
      }
      return true;
    }

    const propose = page.getByRole('button', { name: /Propose this team|প্রস্তাব করুন/ });
    if (await visible(propose)) {
      const label = await propose.innerText({ timeout: 2000 }).catch(() => null);
      if (!label) return false;
      const need = bengaliToNumber(label.match(/\/(\d+|[০-৯]+)\)/)?.[1] ?? '0');
      const seats = page.locator('ul.grid li button');
      const order = [...Array(await seats.count()).keys()].sort(() => Math.random() - 0.5);
      for (const k of order.slice(0, need)) await tap(seats.nth(k));
      return tap(propose);
    }

    const approve = page.getByRole('button', { name: /👍 (Approve|সমর্থন)/ });
    if (await visible(approve)) {
      if (await page.locator('button.bg-village, button.bg-mafia').count()) return false;
      return tap(Math.random() < 0.65 ? approve : page.getByRole('button', { name: /👎/ }));
    }

    const succeed = page.getByRole('button', { name: /🛡️/ }).first();
    if (await visible(succeed)) {
      const betray = page.getByRole('button', { name: /🗡️/ });
      const canBetray = await betray.isEnabled().catch(() => false);
      return tap(canBetray && Math.random() < 0.6 ? betray : succeed);
    }

    const spy = page.getByText(/🕵️ (Choose someone to inspect|কাকে পরীক্ষা করবেন)/);
    if (await visible(spy)) {
      if (!(await pick(spy.locator('xpath=ancestor::div[contains(@class,"rounded-card")]').locator('button')))) return false;
      // Count it once this phone has moved past the picker: until its view catches up (slower on the live site), a
      // later pass would see the same picker and tap it again, and the server, already past it, refuses that tap.
      // A pick that never reached the server (a phone reconnecting drops it) leaves the picker up: not counted, and
      // the next pass taps again; the game's deadline catches a picker that never goes.
      const moved = await spy.waitFor({ state: 'hidden', timeout: 15_000 }).then(() => true, () => false);
      if (moved) spiesPicked++;
      return moved;
    }

    if (await visible(page.getByText(/point them out|দেখিয়ে দিন/i))) return pick(page.locator('button.from-mafia'));
    return false;
  };

  const deadline = Date.now() + 8 * 60_000;
  let reloaded = false;
  while (Date.now() < deadline) {
    let acted = false;
    for (const p of players) acted = (await step(p)) || acted;

    if (!reloaded && (await visible(players[3].page.getByRole('button', { name: /👍 Approve/ })))) {
      // Simulate a phone locking: reopen the page and expect the saved token to rejoin it.
      reloaded = true;
      await players[3].page.close();
      players[3].page = await players[3].ctx.newPage();
      players[3].page.on('pageerror', (e) => errors.push(e.message));
      players[3].page.on('dialog', (d) => d.accept());
      await players[3].page.goto(`${base}/play/${code}`);
      await players[3].page.getByText(`${NAMES[3]} · ${code}`).waitFor({ timeout: 10_000 });
    }

    const winner = players[2].page.getByRole('heading', { level: 1 }).filter({ hasText: /win|ended/ });
    if (await visible(winner)) {
      if (!reloaded) throw new Error('game ended before the reload check ran');
      if (errors.length) throw new Error(`page errors: ${errors.slice(0, 3).join(' | ')}`);
      if (spiesRead !== spiesPicked) {
        await saveScreens(artifacts, [...players.map((p) => p.page), tv]);
        throw new Error(`the Spy inspected ${spiesPicked} times but saw ${spiesRead} results`);
      }
      return `${(await winner.innerText()).trim()}${spiesPicked ? `; the Spy inspected ${spiesPicked} and saw each result` : ''}`;
    }
    if (!acted) await sleep(500);
  }

  await saveScreens(artifacts, [...players.map((p) => p.page), tv]);
  throw new Error(`game did not finish in time${errors.length ? `; page errors: ${errors.slice(0, 3).join(' | ')}` : ''}`);
}
