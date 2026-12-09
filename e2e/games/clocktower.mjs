// Real-server Storyteller, phone secrecy, /test dummies, and anonymous result storage.
import { execFileSync } from 'node:child_process';
import { until, wsRoom } from '../ws.mjs';

function resultsSince(since) {
  const sql = `SELECT family, skin, winner, end_reason, rounds, players, is_test, timeline FROM games
    WHERE family = 'clocktower' AND ended_at >= '${since}'`;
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
    await page.getByRole('button', { name: 'Blood on the Clocktower' }).click();
    await page.getByPlaceholder('Your name').fill('Storyteller');
    await page.getByRole('button', { name: 'Join room' }).click();
    await page.getByRole('button', { name: '?', exact: true }).click();
    await page.getByText('Test tools').first().waitFor();
  } finally {
    await page.close();
  }

  const local = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/.test(base);
  const since = new Date().toISOString();
  const room = await wsRoom(base, { game: 'clocktower' });
  try {
    const phones = [];
    for (const name of ['Host', 'Ada', 'Bo', 'Cal', 'Dee', 'Fay']) {
      const joined = await room.open({ name });
      if (!joined.ok) throw new Error(`${name} failed to join: ${joined.error}`);
      phones.push(joined.p);
    }
    const host = phones[0], player = phones[1];
    if (await room.attempt(host, { type: 'start' })) throw new Error('Storyteller deal refused');
    await until(() => host.view?.grimoire && player.view?.you?.role, 'private Grimoire and role');
    if (player.view.grimoire || !host.view.grimoire) throw new Error('Grimoire leaked');
    if (await room.attempt(host, { type: 'admin', action: { kind: 'dawn' } })) throw new Error('dawn refused');
    await until(() => player.view.phase === 'day', 'day on the player phone');
    if (await room.attempt(player, { type: 'nominate', player: phones[2].view.you.id })) throw new Error('nomination refused');
    if (await room.attempt(player, { type: 'vote', yes: true })) throw new Error('vote refused');
    if (await room.attempt(host, { type: 'admin', action: { kind: 'closeVote' } })) throw new Error('closing vote refused');
    if (await room.attempt(host, { type: 'admin', action: { kind: 'end', winner: 'good' } })) throw new Error('ruling refused');
    await until(() => host.view.phase === 'over', 'Storyteller result');
  } finally {
    room.close();
  }
  if (local) {
    await until(() => resultsSince(since).length === 1, 'stored Clocktower result', 12_000);
    const [record] = resultsSince(since);
    if (record.winner !== 'good' || record.players !== 6 || record.skin !== 'troubleBrewing' ||
        record.is_test !== 1 || JSON.parse(record.timeline).ballots.length !== 1)
      throw new Error(`unexpected Clocktower result: ${JSON.stringify(record)}`);
  }

  const testRoom = await wsRoom(base, { game: 'clocktower', test: true });
  try {
    const joined = await testRoom.open({ name: 'Storyteller' });
    if (!joined.ok) throw new Error('test host failed to join');
    const host = joined.p;
    testRoom.send(host, { type: 'test', action: { kind: 'addDummies', count: 5 } });
    await until(() => host.options?.test?.dummies?.length === 5, 'Clocktower dummies');
    if (!host.options.test.bots) throw new Error('Clocktower dummies have no bot');
    if (await testRoom.attempt(host, { type: 'start' })) throw new Error('test deal refused');
    await until(() => host.view.phase === 'night', 'test first night');
    const result = await testAction(testRoom, host, { kind: 'jump', target: 'over' });
    if (!result.reached) throw new Error('Clocktower jump stopped before game over');
    await until(() => host.view.phase === 'over', 'test game over');
  } finally {
    testRoom.close();
  }
  if (local && resultsSince(since).length !== 1) throw new Error('a /test Clocktower room was recorded');
  return 'Storyteller ruled a game; /test dummies reached game over; result stored once, test room excluded';
}

