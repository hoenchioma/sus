// The Mafia lobby's setup and the Ghosts preset, in a test room: each role's power settings under it in the Roles tab,
// the presets list, a dead player's phone with the ghost chat and the night's guesses (and a living phone and the TV
// without them), and the ghost scores on the end screen. Phone screenshots (390 px wide) go to the artifacts folder.
import { mkdirSync } from 'node:fs';
import { holdAndRelease, phone, saveScreens, sleep, visible } from '../lib.mjs';
import { until } from '../ws.mjs';

/** The host's seat as a plain socket too, to read the room (who's dead, the dummies' seats) and send test commands. */
function seat(base, code, token) {
  const s = new WebSocket(`${base.replace(/^http/, 'ws')}/api/rooms/${code}/ws?token=${token}`);
  const p = { socket: s, view: null, options: null, errors: [] };
  s.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.type === 'view') {
      p.view = msg.view;
      p.options = msg.options;
    }
    if (msg.type === 'error') p.errors.push(msg.message);
  };
  return p;
}

// The server takes one Finish this step or Jump every 1.5 s per room.
let heavyAt = 0;
async function test(p, action) {
  if (action.kind === 'jump' || action.kind === 'finishStep') {
    await sleep(Math.max(0, heavyAt + 1600 - Date.now()));
    heavyAt = Date.now();
  }
  return new Promise((resolve) => {
    const listener = (e) => {
      const reply = JSON.parse(e.data);
      // A jump answers with its result; the other test commands with the next view (or an error).
      if (reply.type !== 'error' && reply.type !== (action.kind === 'jump' ? 'testResult' : 'view')) return;
      p.socket.removeEventListener('message', listener);
      resolve(reply);
    };
    p.socket.addEventListener('message', listener);
    p.socket.send(JSON.stringify({ type: 'test', action }));
  });
}

/** Closes the morning's (or the vote's) announcement if it's showing. */
async function dismiss(page) {
  const overlay = page.getByText('Tap to close');
  if (await visible(overlay)) await overlay.click().catch(() => {});
}

const SHOT = { deviceScaleFactor: 2, viewport: { width: 390, height: 844 } };

export async function play(browser, base, artifacts) {
  mkdirSync(artifacts, { recursive: true });
  const errors = [];
  const tester = await phone(browser, errors, 'en', SHOT);
  const page = tester.page;
  const pages = [page];
  const notes = [];
  let host;
  try {
    await page.goto(`${base}/test`);
    await page.getByRole('button', { name: 'Mafia · Werewolf' }).click();
    await page.waitForURL(/\/play\/[A-Z]{4}/);
    const code = page.url().split('/').pop();
    await page.getByPlaceholder('Your name').fill('Tester');
    await page.getByRole('button', { name: 'Join', exact: true }).click();
    await page.getByText('Tester · ').first().waitFor();
    const token = await page.evaluate((c) => localStorage.getItem(`sus.token.${c}`), code);
    host = seat(base, code, token);
    await until(() => host.options?.test?.dummies, 'the host seat on a socket');
    await test(host, { kind: 'addDummies', count: 9 });
    await until(() => host.view?.players.length === 10, 'ten players');

    // Roles: the group's setup at 10, with each role's own settings right under it.
    await page.getByRole('button', { name: 'roles', exact: true }).click();
    const doctorPowers = page.getByLabel('Doctor powers');
    await doctorPowers.getByText('Doctor can protect themselves').waitFor();
    await doctorPowers.getByText('Protectors must alternate').waitFor();
    await page.getByLabel('Lover powers').getByText('Partner dies when the Lover is voted out').waitFor();
    await page.getByLabel('Serial Killer powers').getByText('Protection stops the Serial Killer').waitFor();
    await page.getByLabel('Godfather powers').getByText('Godfather looks innocent to the Detective').waitFor();
    await doctorPowers.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await page.screenshot({ path: `${artifacts}/roles-powers.png` });
    // A role's setting changes from under it.
    await doctorPowers.getByRole('button', { name: 'Once per game' }).click();
    await until(() => host.view.settings.rules.doctorSelf === 'once', 'the Doctor setting to change');

    // Rules: the presets, then the Ghosts preset, which hides roles on death for good.
    await page.getByRole('button', { name: 'rules', exact: true }).click();
    const presets = page.getByRole('list', { name: 'Presets' });
    await presets.getByRole('button', { name: /Fewer early deaths/ }).waitFor();
    if (await visible(page.getByText('Doctor can protect themselves'))) throw new Error('a role power is in the Rules tab');
    await presets.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await page.screenshot({ path: `${artifacts}/presets.png` });
    await presets.getByRole('button', { name: /^Ghosts/ }).click();
    await until(() => host.view.settings.preset === 'ghosts' && host.view.settings.rules.ghostChat === true, 'the Ghosts preset');
    await page.getByText('🔒 Set by the Ghosts preset').first().waitFor();
    if (host.view.settings.rules.deathReveal !== 'none') throw new Error('the Ghosts preset left roles revealed on death');

    const tv = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
    pages.push(tv);
    tv.on('pageerror', (e) => errors.push(`tv: ${e.message}`));
    await tv.goto(`${base}/tv/${code}`);

    // Deal, and play on to a day with a dead dummy (and a living one) that isn't the last. The dead dummy's phone is
    // opened by day, so it waits for that tab from then on, and the next night's guesses are still open when it begins.
    // A game can end before that (random moves): then it's played again.
    const dummies = () => host.options.test.dummies;
    const alive = (id) => host.view.players.find((p) => p.id === id)?.alive;
    let dead;
    let living;
    let day = 0;
    for (let game = 1; game <= 4 && !dead; game++) {
      if (host.view.phase === 'over') {
        host.socket.send(JSON.stringify({ type: 'command', command: { type: 'admin', action: { kind: 'rematch' } } }));
        await until(() => host.view.phase === 'lobby', 'the lobby again');
      }
      await page.getByRole('button', { name: 'Deal roles' }).click();
      const hold = page.getByText('Hold to see your role');
      await hold.waitFor();
      await holdAndRelease(page, hold);
      await page.getByRole('button', { name: 'Got it' }).click();
      await test(host, { kind: 'finishStep' });
      await until(() => host.view.phase === 'night', 'night 1');
      for (day = 1; day <= 5; day++) {
        const jump = await test(host, { kind: 'jump', target: `day:${day}` });
        if (jump.type === 'error') throw new Error(`jump to day ${day}: ${jump.message}`);
        await until(() => host.view.phase === 'over' || host.view.day?.number === day, `day ${day}`);
        if (host.view.phase === 'over') break;
        dead = dummies().find((d) => alive(d.id) === false);
        living = dummies().find((d) => alive(d.id) === true);
        // Only a day that isn't the last will do: the next night must come.
        if (dead && living && host.view.players.filter((p) => p.alive).length >= 6) break;
        dead = undefined;
      }
      if (!dead) await test(host, { kind: 'jump', target: 'over' });
      else notes.push(`game ${game}`);
    }
    if (!dead || !living) throw new Error('four games ended before a day with a dead and a living dummy');

    // The dead dummy's phone: the ghost chat by day, then the night's two guesses too.
    const ghost = await tester.ctx.newPage();
    pages.push(ghost);
    ghost.on('pageerror', (e) => errors.push(`ghost: ${e.message}`));
    await ghost.goto(`${base}/play/${code}#as=${encodeURIComponent(dead.token)}`);
    await ghost.getByText('👻 Ghost chat · only the dead see this').waitFor();
    const night = await test(host, { kind: 'jump', target: `night:${day + 1}` });
    if (night.type === 'error' || !night.reached) throw new Error(`jump to night ${day + 1}: ${JSON.stringify(night)}`);
    await ghost.getByText("You're a ghost 👻").waitFor();
    await dismiss(ghost);
    await ghost.getByText('👻 Ghost chat · only the dead see this').waitFor();
    await ghost.getByText('Who do you think dies tonight?').waitFor();
    await ghost.getByText('Who do you think is with the Mafia?').or(ghost.getByText(/Who do you think is the /)).first().waitFor();
    await ghost.getByPlaceholder('Message the ghosts').fill('Boo from the other side');
    await ghost.getByRole('button', { name: 'Send' }).click();
    await ghost.getByText('Boo from the other side').waitFor();
    const guess = ghost.locator('button.min-h-12').first();
    const guessed = (await guess.innerText()).trim();
    await guess.click();
    await ghost.getByText(`You guessed ${guessed} 🔒`).waitFor();
    await dismiss(ghost);
    await ghost.screenshot({ path: `${artifacts}/ghost-screen.png`, fullPage: true });

    // A living phone and the TV show neither the chat nor the guesses. The other dummies keep playing meanwhile, so the
    // night can kill the dummy picked earlier: take one that's alive now, and only count the check if it still is.
    let alivePage = null;
    for (let tries = 0; tries < 4 && !alivePage; tries++) {
      living = dummies().find((d) => alive(d.id) === true && d.id !== dead.id);
      if (!living) break;
      const page = await tester.ctx.newPage();
      pages.push(page);
      page.on('pageerror', (e) => errors.push(`living: ${e.message}`));
      await page.goto(`${base}/play/${code}#as=${encodeURIComponent(living.token)}`);
      await page.getByText(`${living.name} · `).or(page.getByText(/^eyes closed$|Close your eyes/)).first().waitFor();
      await sleep(1000);
      const text = await page.locator('body').innerText();
      if (alive(living.id) !== true) {
        await page.close();
        pages.splice(pages.indexOf(page), 1);
        continue;
      }
      if (/Boo from the other side|Ghost chat|You're a ghost/.test(text)) throw new Error('a living phone shows the ghost screen');
      alivePage = page;
    }
    if (!alivePage) throw new Error('no dummy stayed alive long enough to check a living phone');
    const tvText = await tv.locator('body').innerText();
    if (/Boo from the other side|Ghost chat|You're a ghost/.test(tvText)) throw new Error('the TV shows the ghost screen');
    notes.push(`ghost screen on ${dead.name}'s phone, not on ${living.name}'s or the TV`);
    await alivePage.close();
    await ghost.close();
    pages.splice(pages.indexOf(alivePage), 1);
    pages.splice(pages.indexOf(ghost), 1);

    // The end: the ghosts' scores.
    const end = await test(host, { kind: 'jump', target: 'over' });
    if (end.type === 'error') throw new Error(`jump to the end: ${end.message}`);
    await until(() => host.view.phase === 'over', 'the end of the game', 20_000);
    const scores = host.view.stats?.ghosts ?? [];
    if (!scores.some((g) => g.name === dead.name && g.guesses >= 1)) throw new Error(`ghost scores: ${JSON.stringify(scores)}`);
    await page.getByText('👻 Ghost guesses').waitFor();
    await dismiss(page);
    await page.screenshot({ path: `${artifacts}/end-ghost-scores.png`, fullPage: true });
    if (errors.length) throw new Error(`page errors: ${errors.slice(0, 3).join(' | ')}`);
    return `${notes.join('; ')}; ${host.view.winner} won; ghost scores ${scores.map((g) => `${g.name} ${g.right}/${g.guesses}`).join(', ')}`;
  } catch (error) {
    await saveScreens(artifacts, pages);
    throw error;
  } finally {
    host?.socket.close();
    await tester.ctx.close();
  }
}
