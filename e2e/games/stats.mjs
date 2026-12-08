// Game stats on the real server, with phones as plain WebSocket clients (test phones, like every e2e phone):
// - a Mafia game given up during its first night (the host deals again) isn't recorded; one given up on day 1 is,
//   as unfinished, with no winner and the night it played;
// - switching game mid-game is refused, so nothing is given up that way;
// - a Polashi game given up mid-chapter, after its first team vote, is recorded unfinished;
// - every one of them is saved as a test game.
// It reads the local database of the server started from this checkout (see e2e/run.mjs), so it only runs against a
// local server; against the live site it is skipped, before making any room.
import { execFileSync } from 'node:child_process';
import { sleep, until, wsRoom } from '../ws.mjs';

/** Rows in the local stats database for games that ended since `since` (an ISO time). */
function gamesSince(since) {
  const sql = `SELECT id, family, skin, is_test, winner, end_reason, rounds, players, timeline FROM games WHERE ended_at >= '${since}' ORDER BY ended_at`;
  const out = execFileSync('npx', ['wrangler', 'd1', 'execute', 'sus-stats', '--local', '--json', '--command', sql], {
    cwd: new URL('../../apps/server/', import.meta.url),
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  });
  return JSON.parse(out)[0].results;
}

/** Waits for the database to hold `count` games since `since` (it is written just after the room saves). */
async function rowsSince(since, count) {
  let rows = [];
  for (let i = 0; i < 20; i++) {
    rows = gamesSince(since);
    if (rows.length >= count) break;
    await sleep(500);
  }
  return rows;
}

const NAMES = ['Hana', 'Ishan', 'Bea', 'Cal', 'Dee', 'Fay'];

async function phonesIn(room, names) {
  const phones = [];
  for (const name of names) {
    const r = await room.open({ name });
    if (!r.ok) throw new Error(`${name} couldn't join: ${r.error}`);
    phones.push(r.p);
  }
  return phones;
}

export async function play(_browser, base) {
  if (!/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/.test(base)) return 'skipped (not a local server)';
  const since = new Date().toISOString();
  const notes = [];

  // Mafia: given up during night 1 (not recorded), then during day 1 (recorded unfinished).
  const mafia = await wsRoom(base, { game: 'mafia' });
  try {
    const phones = await phonesIn(mafia, NAMES);
    const [host] = phones;
    const deal = async () => {
      if (await mafia.attempt(host, { type: 'start' })) throw new Error('the Mafia game did not start');
      await until(() => phones.every((p) => p.view?.phase === 'reveal' && p.view.you?.role), 'the roles');
      for (const p of phones) mafia.command(p, { type: 'seenRole' });
      await until(() => host.view.phase === 'night', 'night 1');
    };
    if (await mafia.attempt(host, { type: 'configure', settings: { nightStyle: 'quick' } })) throw new Error('quick nights refused');
    await deal();
    if (!/finish/i.test((await sendRaw(host, { type: 'switchGame', game: 'quest' })) ?? '')) throw new Error('a game switch mid-game was not refused');
    mafia.admin(host, { kind: 'rematch' });
    await until(() => host.view.phase === 'lobby', 'the lobby after a rematch in night 1');
    await deal();
    // The host skips the night (nobody acts), and gives the game up on day 1.
    for (let i = 0; i < 10 && host.view.phase === 'night'; i++) {
      mafia.admin(host, { kind: 'skip' });
      await sleep(400);
    }
    await until(() => host.view.phase === 'day', 'day 1');
    mafia.admin(host, { kind: 'rematch' });
    await until(() => host.view.phase === 'lobby', 'the lobby after a rematch on day 1');
  } finally {
    mafia.close();
  }
  let rows = await rowsSince(since, 1);
  if (rows.length !== 1) throw new Error(`expected one Mafia game (given up on day 1), found ${rows.length}: ${JSON.stringify(rows)}`);
  const [given] = rows;
  const stopped = JSON.parse(given.timeline).stoppedAt;
  if (given.family !== 'mafia' || given.end_reason !== 'unfinished' || given.winner !== 'none' || given.rounds !== 1 || given.players !== 6 || given.is_test !== 1) {
    throw new Error(`the unfinished Mafia game was saved as ${JSON.stringify({ ...given, timeline: undefined })}`);
  }
  if (stopped?.phase !== 'day' || stopped.round !== 1) throw new Error(`the Mafia game stopped at ${JSON.stringify(stopped)}`);
  notes.push('Mafia: nothing for night 1, unfinished on day 1 (1 night, test)');

  // Polashi: one team approved, a card played, and the host deals again.
  const polashi = await wsRoom(base, { game: 'quest', skin: 'polashi' });
  try {
    const phones = await phonesIn(polashi, NAMES.slice(0, 5));
    const [host] = phones;
    if (await polashi.attempt(host, { type: 'start' })) throw new Error('the Polashi game did not start');
    await until(() => phones.every((p) => p.view?.phase === 'reveal'), 'the Polashi roles');
    for (const p of phones) polashi.command(p, { type: 'seenRole' });
    await until(() => host.view.phase === 'game' && host.view.board?.phase === 'propose', 'the first proposal');
    const board = host.view.board;
    const commander = phones.find((p) => p.view.you.id === board.commander);
    const team = host.view.players.slice(0, board.teams[0]).map((p) => p.id);
    if (await polashi.attempt(commander, { type: 'propose', team })) throw new Error('the team was refused');
    for (const p of phones) polashi.command(p, { type: 'vote', approve: true });
    await until(() => host.view.board?.phase === 'chapter', 'the first chapter');
    const member = phones.find((p) => p.view.you.id === team[0]);
    polashi.command(member, { type: 'play', card: 'success' });
    await sleep(300);
    polashi.admin(host, { kind: 'rematch' });
    await until(() => host.view.phase === 'lobby', 'the Polashi lobby after a rematch');
  } finally {
    polashi.close();
  }
  rows = await rowsSince(since, 2);
  const quest = rows.find((r) => r.family === 'quest');
  if (rows.length !== 2 || !quest) throw new Error(`expected the Mafia and the Polashi game, found ${JSON.stringify(rows.map((r) => r.family))}`);
  const chapter = JSON.parse(quest.timeline);
  if (quest.end_reason !== 'unfinished' || quest.winner !== 'none' || quest.rounds !== 0 || quest.skin !== 'polashi' || quest.is_test !== 1) {
    throw new Error(`the unfinished Polashi game was saved as ${JSON.stringify({ ...quest, timeline: undefined })}`);
  }
  if (chapter.stoppedAt?.phase !== 'chapter' || chapter.steps.map((s) => s.kind).join() !== 'propose,vote') {
    throw new Error(`the Polashi game stopped at ${JSON.stringify(chapter.stoppedAt)} after ${chapter.steps.map((s) => s.kind)}`);
  }
  notes.push('Polashi: unfinished mid-chapter after one vote (test)');
  return notes.join('; ');
}

/** Sends a raw (non-command) message and waits for the server's error, or resolves null after a moment. */
function sendRaw(p, msg) {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      p.socket.removeEventListener('message', listener);
      resolve(null);
    }, 2000);
    const listener = (e) => {
      const reply = JSON.parse(e.data);
      if (reply.type !== 'error') return;
      clearTimeout(timer);
      p.socket.removeEventListener('message', listener);
      resolve(reply.message);
    };
    p.socket.addEventListener('message', listener);
    p.socket.send(JSON.stringify(msg));
  });
}
