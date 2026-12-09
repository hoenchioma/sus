// Real-server phones, the /test entry point, dummy simulation, and anonymous result storage.
import { execFileSync } from 'node:child_process';
import { until, wsRoom } from '../ws.mjs';

function resultsSince(since) {
  const sql = `SELECT family, skin, winner, end_reason, rounds, players, is_test, timeline FROM games
    WHERE family = 'deception' AND ended_at >= '${since}'`;
  const out = execFileSync('npx', ['wrangler', 'd1', 'execute', 'sus-stats', '--local', '--json', '--command', sql], {
    cwd: new URL('../../apps/server/', import.meta.url), encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'],
  });
  return JSON.parse(out)[0].results;
}

async function testAction(room, host, action) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { host.socket.removeEventListener('message', hear); reject(new Error('test action timed out')); }, 20_000);
    const hear = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.type !== 'testResult' && msg.type !== 'error') return;
      clearTimeout(timer);
      host.socket.removeEventListener('message', hear);
      msg.type === 'error' ? reject(new Error(msg.message)) : resolve(msg);
    };
    host.socket.addEventListener('message', hear);
    room.send(host, { type: 'test', action });
  });
}

export async function play(browser, base) {
  const page = await browser.newPage();
  try {
    await page.goto(`${base}/test`);
    await page.getByRole('button', { name: 'Deception: Murder in Hong Kong' }).click();
    await page.getByPlaceholder('Your name').fill('Test Host');
    await page.getByRole('button', { name: 'Join room' }).click();
    await page.getByRole('button', { name: '?', exact: true }).click();
    await page.getByText('Test tools').first().waitFor();
  } finally {
    await page.close();
  }

  const local = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/.test(base);
  const since = new Date().toISOString();
  const room = await wsRoom(base, { game: 'deception' });
  try {
    const phones = [];
    for (const name of ['Ada', 'Bo', 'Cal', 'Dee']) {
      const joined = await room.open({ name });
      if (!joined.ok) throw new Error(`${name} failed to join: ${joined.error}`);
      phones.push(joined.p);
    }
    const host = phones[0];
    if (await room.attempt(host, { type: 'start' })) throw new Error('deal refused');
    await until(() => phones.every((p) => p.view?.you?.role), 'private roles');
    const murderer = phones.find((p) => p.view.you.role === 'murderer');
    const investigator = phones.find((p) => p.view.you.role === 'investigator');
    if (!murderer || !investigator) throw new Error('roles missing');
    if (await room.attempt(murderer, { type: 'crime', clue: 0, means: 0 })) throw new Error('crime refused');
    await until(() => investigator.view.phase === 'evidence' && murderer.view.solution, 'crime and private solution');
    if (investigator.view.solution || investigator.view.suspects?.length || investigator.view.roles)
      throw new Error('answer or roles leaked to investigator');
    const answer = { type: 'solve', player: murderer.view.you.id, clue: 0, means: 0 };
    if (await room.attempt(investigator, answer)) throw new Error('correct solve refused');
    await until(() => host.view.phase === 'over' && host.view.winner === 'investigators', 'investigator win');
  } finally {
    room.close();
  }
  if (local) {
    await until(() => resultsSince(since).length === 1, 'stored Deception result', 12_000);
    const [record] = resultsSince(since);
    if (record.winner !== 'investigators' || record.players !== 4 || record.is_test !== 1 ||
        JSON.parse(record.timeline).solution?.clue !== 0)
      throw new Error(`unexpected Deception result: ${JSON.stringify(record)}`);
  }

  const testRoom = await wsRoom(base, { game: 'deception', test: true });
  try {
    const joined = await testRoom.open({ name: 'Scientist' });
    if (!joined.ok) throw new Error('test host failed to join');
    const host = joined.p;
    testRoom.send(host, { type: 'test', action: { kind: 'addDummies', count: 5 } });
    await until(() => host.options?.test?.dummies?.length === 5, 'Deception dummies');
    if (!host.options.test.bots) throw new Error('Deception dummies have no bot');
    if (await testRoom.attempt(host, { type: 'start' })) throw new Error('test deal refused');
    await until(() => host.view.phase === 'crime', 'test crime');
    const result = await testAction(testRoom, host, { kind: 'jump', target: 'over' });
    if (!result.reached) throw new Error('Deception jump stopped before game over');
    await until(() => host.view.phase === 'over', 'test game over');
  } finally {
    testRoom.close();
  }
  if (local && resultsSince(since).length !== 1) throw new Error('a /test Deception room was recorded');
  return 'phones solved a game; /test dummies reached game over; result stored once, test room excluded';
}

