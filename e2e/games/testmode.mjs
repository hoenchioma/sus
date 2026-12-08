// Test mode: a test room made through the API, dummies that play on their own, the host's Finish this step and Jump to…
// (Mafia, then Polashi and Codenames), a dummy's phone opened with its #as= link (its dummy waits while the tab is open, and plays
// on once it closes), test commands refused in a normal room, and nothing from a test room recorded in the stats.
// The stats check reads the local database of the server started from this checkout (see e2e/run.mjs), so it only runs
// against a local server; against the live site it is skipped.
import { execFileSync } from 'node:child_process';
import { holdAndRelease, phone, saveScreens, sleep, visible } from '../lib.mjs';
import { until, wsRoom } from '../ws.mjs';

/** Sends a raw message and waits for the server's answer: its error, or the next view (or a jump's result). */
function ask(p, msg, { want = ['error', 'view'] } = {}) {
  return new Promise((resolve) => {
    const listener = (e) => {
      const reply = JSON.parse(e.data);
      if (!want.includes(reply.type)) return;
      p.socket.removeEventListener('message', listener);
      resolve(reply);
    };
    p.socket.addEventListener('message', listener);
    p.socket.send(JSON.stringify(msg));
  });
}

// One "Finish this step" or "Jump to…" every 1.5 s per room: the server turns a quicker one down.
let heavyAt = 0;
const test = async (p, action, options) => {
  if (action.kind === 'finishStep' || action.kind === 'jump') {
    await sleep(Math.max(0, heavyAt + 1600 - Date.now()));
    heavyAt = Date.now();
  }
  return ask(p, { type: 'test', action }, options);
};

/** Sends a test command that must be refused: resolves with the error, or throws if none comes. */
async function refused(p, action) {
  const reply = await Promise.race([test(p, action, { want: ['error'] }), sleep(4000).then(() => null)]);
  if (!reply) throw new Error(`${action.kind} was not refused`);
  return reply.message;
}

/** Rows in the local stats database for games that ended since `since` (an ISO time). */
function gamesSince(since) {
  const out = execFileSync('npx', ['wrangler', 'd1', 'execute', 'sus-stats', '--local', '--json', '--command', `SELECT id, family, is_test FROM games WHERE ended_at >= '${since}'`], {
    cwd: new URL('../../apps/server/', import.meta.url),
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  });
  return JSON.parse(out)[0].results;
}

async function roomInfo(base, code) {
  return (await fetch(`${base}/api/rooms/${code}`)).json();
}

export async function play(browser, base, artifacts) {
  // Games that end from here on (the test before this one may have ended one a moment ago: not counted). The server
  // runs on this machine, so the clocks agree.
  const since = new Date().toISOString();
  const notes = [];
  const local = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/.test(base);

  // A normal room: no test flag, and every test command is refused.
  const normal = await wsRoom(base);
  try {
    if ((await roomInfo(base, normal.code)).test) throw new Error('a normal room says it is a test room');
    const people = [];
    for (const name of ['Ana', 'Bo', 'Cy', 'Di', 'Ed']) people.push((await normal.open({ name })).p);
    const [host] = people;
    if (host.options.test) throw new Error('a normal room sent test options');
    for (const action of [{ kind: 'addDummies', count: 3 }, { kind: 'finishStep' }, { kind: 'jump', target: 'over' }, { kind: 'skipTimer' }]) {
      const message = await refused(host, action);
      if (!/test room/.test(message)) throw new Error(`normal room: ${action.kind} refused with "${message}"`);
    }
    // A game that is recorded, so the stats check below can tell "not recorded" from "stats are off" (only locally:
    // on the live site it would only add a row).
    if (local) {
      if (await normal.attempt(host, { type: 'start' })) throw new Error('normal game did not start');
      if (await normal.attempt(host, { type: 'admin', action: { kind: 'end' } })) throw new Error('normal game did not end');
    }
  } finally {
    normal.close();
  }

  // A Mafia test room through the API: dummies, Finish this step, Jump to the end.
  const room = await wsRoom(base, { test: true });
  try {
    if (!(await roomInfo(base, room.code)).test) throw new Error('the test room is not marked as one');
    const host = (await room.open({ name: 'Tester' })).p;
    const guest = (await room.open({ name: 'Guest' })).p;
    if (!host.options.test?.dummies) throw new Error('the host has no test options');
    if (!/host/.test(await refused(guest, { kind: 'addDummies', count: 2 }))) throw new Error('a guest could add dummies');

    await test(host, { kind: 'addDummies', count: 6 });
    await until(() => host.options.test?.dummies?.length === 6, 'six dummies');
    if (!host.options.test.dummies.every((d) => typeof d.token === 'string' && d.token.length > 10)) throw new Error('dummies without tokens');
    await until(() => guest.view?.players.length === 8, 'the guest to see the dummies');
    if (guest.options.test?.dummies || JSON.stringify(guest.options).includes(host.options.test.dummies[0].token)) throw new Error("a guest got the dummies' tokens");
    await test(host, { kind: 'addDummies', count: 15 });
    await until(() => host.options.test.dummies.length === 15, 'the dummies to stop at 15');
    await refused(host, { kind: 'addDummies', count: 1 });
    await test(host, { kind: 'removeDummy', player: host.options.test.dummies.at(-1).id });
    await until(() => host.options.test.dummies.length === 14, 'a dummy to be removed');
    // Back to six: a smaller table finishes sooner.
    for (const d of host.options.test.dummies.slice(6)) await test(host, { kind: 'removeDummy', player: d.id });
    await until(() => host.options.test.dummies.length === 6 && host.view.players.length === 8, 'six dummies again');
    // A banned dummy keeps its name's ban; adding another picks a free name instead of being turned away.
    room.admin(host, { kind: 'ban', player: host.options.test.dummies[0].id });
    await until(() => host.options.test.dummies.length === 5, 'the banned dummy to go');
    await test(host, { kind: 'addDummies', count: 1 });
    await until(() => host.options.test.dummies.length === 6, 'a dummy added after a ban');
    if (host.errors.some((e) => /banned/i.test(e))) throw new Error('adding a dummy after a ban was refused');

    if (await room.attempt(host, { type: 'start' })) throw new Error('the test game did not start');
    await test(host, { kind: 'finishStep' });
    // Every dummy has seen its role; the two people haven't, so the game still waits for them.
    if (host.view.phase !== 'reveal') throw new Error(`expected the reveal to wait for the people, got ${host.view.phase}`);
    await room.attempt(guest, { type: 'seenRole' });
    await room.attempt(host, { type: 'seenRole' });
    await until(() => host.view.phase === 'night', 'night 1');
    await test(host, { kind: 'finishStep' });
    const open = (p) => (p.view.night?.cards ?? []).filter((c) => c.target === undefined).length;
    if (open(host) !== 2 || open(guest) !== 2) throw new Error('finish step answered for a person');
    const targets = host.options.test.targets.map((t) => t.id);
    if (!targets.includes('day:1') || !targets.includes('over')) throw new Error(`jump targets: ${targets}`);
    const day = await test(host, { kind: 'jump', target: 'day:1' }, { want: ['testResult', 'error'] });
    if (!day.reached) throw new Error(`jump to day 1: ${JSON.stringify(day)}`);
    await until(() => host.view.phase === 'over' || host.view.day?.number === 1, 'day 1');
    // Night 1's kills can end a small game on the way to day 1; then the end isn't ahead any more and there's no jump.
    const end = host.view.phase === 'over' ? { reached: true, steps: 0 } : await test(host, { kind: 'jump', target: 'over' }, { want: ['testResult', 'error'] });
    if (!end.reached) throw new Error(`jump to the end: ${JSON.stringify(end)}`);
    await until(() => host.view.phase === 'over', 'the end of the Mafia test game');
    notes.push(`Mafia ${host.view.winner} after ${day.steps + end.steps} steps`);
  } finally {
    room.close();
  }

  // Polashi in a test room: the jump plays every phase to the end.
  const polashi = await wsRoom(base, { game: 'quest', skin: 'polashi', test: true });
  try {
    const host = (await polashi.open({ name: 'Tester' })).p;
    await test(host, { kind: 'addDummies', count: 5 });
    await until(() => host.view.players.length === 6, 'Polashi dummies');
    if (await polashi.attempt(host, { type: 'start' })) throw new Error('Polashi did not start');
    await test(host, { kind: 'finishStep' });
    await polashi.attempt(host, { type: 'seenRole' });
    await until(() => host.view.phase === 'game', 'the first chapter');
    const labels = host.options.test.targets.map((t) => t.label).join(' | ');
    if (!labels.includes('অধ্যায়')) throw new Error(`Polashi jump labels: ${labels}`);
    const end = await test(host, { kind: 'jump', target: 'over' }, { want: ['testResult', 'error'] });
    if (!end.reached) throw new Error(`Polashi jump: ${JSON.stringify(end)}`);
    await until(() => host.view.phase === 'over', 'the end of the Polashi test game');
    notes.push(`Polashi ${host.view.outcome.winner} (${host.view.outcome.reason})`);
  } finally {
    polashi.close();
  }

  // Codenames in a test room: dummies lead both teams and give the clues, and the jump plays the board to its end.
  const board = await wsRoom(base, { game: 'grid', test: true });
  try {
    const host = (await board.open({ name: 'Tester' })).p;
    await test(host, { kind: 'addDummies', count: 4 });
    await until(() => host.view.players.length === 5, 'Codenames dummies');
    const [a, b] = host.view.players.filter((p) => p.id !== host.view.you.id);
    for (const [team, leader] of [['a', a], ['b', b]]) {
      const problem = await board.attempt(host, { type: 'admin', action: { kind: 'leader', team, player: leader.id } });
      if (problem) throw new Error(`Codenames leader: ${problem}`);
    }
    const started = await board.attempt(host, { type: 'start' });
    if (started) throw new Error(`Codenames did not start: ${started}`);
    await until(() => host.view.phase === 'play' && host.options.test.targets.length > 0, 'Codenames jump points');
    const last = host.options.test.targets.find((t) => t.label === 'End of the board');
    if (!last) throw new Error(`Codenames jump points: ${host.options.test.targets.map((t) => t.label)}`);
    const end = await test(host, { kind: 'jump', target: last.id }, { want: ['testResult', 'error'] });
    if (!end.reached) throw new Error(`Codenames jump: ${JSON.stringify(end)}`);
    await until(() => host.view.phase === 'over', 'the end of the Codenames board');
    notes.push(`Codenames board won by team ${host.view.board.winner} in ${end.steps} steps`);
  } finally {
    board.close();
  }

  // The /test page, the test tools in the host menu, and a dummy's phone opened from them.
  const errors = [];
  const tester = await phone(browser, errors);
  const pages = [tester.page];
  try {
    const page = tester.page;
    await page.goto(`${base}/test`);
    await page.getByRole('button', { name: 'Mafia · Werewolf' }).click();
    await page.waitForURL(/\/play\/[A-Z]{4}/);
    const code = page.url().split('/').pop();
    if (!(await roomInfo(base, code)).test) throw new Error('/test made a normal room');
    await page.getByPlaceholder('Your name').fill('Tester');
    await page.getByRole('button', { name: 'Join', exact: true }).click();
    await page.getByText('Tester · ').first().waitFor();
    const savedToken = await page.evaluate((c) => localStorage.getItem(`sus.token.${c}`), code);

    await page.getByRole('button', { name: 'Host', exact: true }).click();
    const tools = page.getByRole('region', { name: '🧪 Test tools' });
    await tools.waitFor();
    await tools.getByRole('button', { name: '+5' }).click();
    await tools.getByText('Dummy 5').waitFor();
    const link = await tools.getByRole('link', { name: 'Open phone ↗' }).first().getAttribute('href');
    const link2 = await tools.getByRole('link', { name: 'Open phone ↗' }).nth(1).getAttribute('href');
    if (!/^\/play\/[A-Z]{4}#as=/.test(link)) throw new Error(`dummy phone link: ${link}`);

    // The dummy's phone, in another tab of the same browser: it plays Dummy 1, and leaves the tester's own seat alone.
    const dummyPage = await tester.ctx.newPage();
    pages.push(dummyPage);
    dummyPage.on('pageerror', (e) => errors.push(`dummy tab: ${e.message}`));
    await dummyPage.goto(`${base}${link}`);
    await dummyPage.getByText('Dummy 1 · ').first().waitFor();
    await dummyPage.getByText("Dummy's phone").waitFor();
    if ((await page.evaluate((c) => localStorage.getItem(`sus.token.${c}`), code)) !== savedToken) throw new Error("the dummy's tab replaced the tester's saved token");
    await tools.getByText('its phone is open').waitFor();

    // Start: the other dummies look at their roles on their own; Dummy 1 waits for its tab.
    await page.getByRole('button', { name: 'Close' }).click({ position: { x: 10, y: 10 } });
    await page.getByRole('button', { name: 'Deal roles' }).click();
    const hold = page.getByText('Hold to see your role');
    await hold.waitFor();
    await holdAndRelease(page, hold);
    await page.getByRole('button', { name: 'Got it' }).click();
    await dummyPage.getByText('Hold to see your role').waitFor();
    // Four dummies at 1 to 2.5 seconds each: long done by now, and still the reveal, because Dummy 1 hasn't looked.
    await sleep(14_000);
    if (!(await visible(page.getByText('Your role', { exact: true }).first()))) throw new Error('the game moved on without the dummy whose phone is open');
    if (!(await visible(dummyPage.getByText('Hold to see your role')))) throw new Error('Dummy 1 played while its phone was open');

    // Closing the tab hands Dummy 1 back to itself: it looks at its role and the night starts.
    await dummyPage.close();
    pages.pop();
    await page.getByText(/Night 1/).first().waitFor({ timeout: 20_000 });
    notes.push('dummy phone paused and resumed');

    // Leave from a dummy's phone: the dummy is out, and the tester's own saved seat in this browser stays.
    const leaver = await tester.ctx.newPage();
    pages.push(leaver);
    await leaver.goto(`${base}${link2}`);
    await leaver.getByText('Dummy 2 · ').first().waitFor();
    await leaver.getByRole('button', { name: 'Menu' }).click();
    await leaver.getByRole('button', { name: '🚪 Leave' }).click();
    await leaver.getByRole('alertdialog').getByRole('button', { name: 'Leave' }).click();
    await leaver.waitForURL((u) => !u.pathname.startsWith('/play'));
    if ((await page.evaluate((c) => localStorage.getItem(`sus.token.${c}`), code)) !== savedToken) throw new Error("leaving from a dummy's phone removed the tester's saved seat");
    await leaver.close();
    pages.pop();
    notes.push("leaving on a dummy's phone kept the tester's seat");
    if (errors.length) throw new Error(`page errors: ${errors.slice(0, 3).join(' | ')}`);
  } catch (error) {
    await saveScreens(artifacts, pages);
    throw error;
  } finally {
    await tester.ctx.close();
  }

  if (!local) return `${notes.join('; ')}; stats check skipped (not a local server)`;
  // Only the normal room's game is in the stats (the database is written just after the game ends).
  let rows = [];
  for (let i = 0; i < 20 && rows.length === 0; i++) {
    await sleep(500);
    rows = gamesSince(since);
  }
  if (rows.length !== 1) throw new Error(`expected only the normal room's game in the stats, found ${rows.length}: ${JSON.stringify(rows)}`);
  // Its players are e2e phones, which are test phones: the game is saved, marked as a test.
  if (rows[0].is_test !== 1) throw new Error("the normal room's game, played on test phones, was not saved as a test");
  return `${notes.join('; ')}; stats: only the normal room's game recorded, as a test`;
}
