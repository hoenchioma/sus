// Who is in a room, on the real server, with phones as plain WebSocket clients, in a Mafia game of eight:
// - the host is told when an in-game player's phone goes offline (and not once it's back), and the game waits;
// - a newcomer mid-game watches and is in the next lobby;
// - a kicked player stays connected, out of this game, can't act, and is in the next lobby;
// - a player who leaves is out (every phone on the seat closed); back by name, they watch;
// - a banned player's phone is closed, and their token, phone key and name are refused until the host unbans them;
// - in the lobby, a kick removes someone (who can join again) and a ban keeps them out.
import { sleep, until, wsRoom } from '../ws.mjs';

const NAMES = ['Hana', 'Ishan', 'Bea', 'Cal', 'Dee', 'Fay', 'Gus', 'Ivy'];
const MAFIA = ['mafia', 'godfather', 'roleblocker'];

export async function play(_browser, base) {
  const room = await wsRoom(base, { game: 'mafia' });
  const { open, admin, command, attempt } = room;
  const errorOf = async (p, cmd) => (await attempt(p, cmd)) ?? 'no error';

  try {
    const phones = [];
    for (const name of NAMES) {
      const r = await open({ name });
      if (!r.ok) throw new Error(`${name} couldn't join: ${r.error}`);
      phones.push(r.p);
    }
    const host = phones[0];
    const id = (p) => p.view.you.id;
    command(host, { type: 'start' });
    await until(() => phones.every((p) => p.view?.phase === 'reveal' && p.view.you.role), 'the game to start');
    // Kick, leave and ban three players who aren't Mafia, so none of it ends the game.
    const [kicked, leaver, banned, offline] = phones.slice(1).sort((a, b) => MAFIA.includes(a.view.you.role) - MAFIA.includes(b.view.you.role));

    // 1. A phone goes offline: the host hears about it, the game waits, and when it's back the notice goes.
    offline.socket.close();
    await until(() => host.options?.offline?.some((o) => o.name === offline.name), "the host's offline notice");
    if (phones[1].options?.offline || kicked.options?.offline) throw new Error("a player who isn't host sees the offline notice");
    for (const p of phones) if (p !== offline) command(p, { type: 'seenRole' });
    await sleep(500);
    if (host.view.phase !== 'reveal') throw new Error("the game didn't wait for an offline player");
    if (host.view.players.find((p) => p.name === offline.name)?.absent) throw new Error('an offline player was taken out');
    const back = await open({ name: offline.name, token: offline.token });
    if (!back.ok) throw new Error(`the offline phone couldn't reconnect: ${JSON.stringify(back)}`);
    await until(() => !host.options?.offline?.length, 'the offline notice to go');
    phones[phones.indexOf(offline)] = back.p;
    command(back.p, { type: 'seenRole' });
    await until(() => host.view.phase === 'night', 'the night to start');

    // 2. Eve arrives mid-game: she watches, with nothing private, and isn't one of the game's players.
    const eve = await open({ name: 'Eve' });
    if (!eve.ok || eve.p.view.you?.out !== 'watching') throw new Error(`a newcomer mid-game got ${eve.error ?? JSON.stringify(eve.p.view?.you)}`);
    if (eve.p.view.you.role || eve.p.view.players.some((p) => p.name === 'Eve')) throw new Error('a newcomer is in the game');
    const eveTried = await errorOf(eve.p, { type: 'pick', card: 0, target: id(host) });
    if (!/not in this game/.test(eveTried)) throw new Error(`a newcomer could act: ${eveTried}`);

    // 3. The host kicks a player: still connected, out of this game, dead, can't act.
    admin(host, { kind: 'kick', player: id(kicked) });
    await until(() => kicked.view.you?.out === 'kicked', "the kicked player's phone to show they're out");
    if (kicked.socket.readyState !== WebSocket.OPEN) throw new Error("a kicked player's phone was closed");
    if (kicked.view.you.role) throw new Error('a kicked player still sees their role');
    if (host.view.players.find((p) => p.name === kicked.name)?.alive !== false) throw new Error('a kicked player is still alive');
    const kickedTried = await errorOf(kicked, { type: 'pick', card: 0, target: id(host) });
    if (!/not in this game/.test(kickedTried)) throw new Error(`a kicked player could act: ${kickedTried}`);

    // 4. A player leaves: out, their phone is closed and their old token gets nowhere; by name they're back, watching.
    const leaverToken = leaver.token;
    command(leaver, { type: 'leave' });
    await until(() => leaver.closed !== null, "the leaver's phone to be closed");
    const old = await open({ name: leaver.name, token: leaverToken });
    if (!old.needJoin) throw new Error(`a left player's old token got back in: ${JSON.stringify(old)}`);
    const returned = await open({ name: leaver.name, phone: leaver.phone });
    if (!returned.ok || returned.p.view.you?.out !== 'left') throw new Error(`the leaver came back as ${returned.error ?? JSON.stringify(returned.p.view?.you)}`);
    const leaverTried = await errorOf(returned.p, { type: 'pick', card: 0, target: id(host) });
    if (!/not in this game/.test(leaverTried)) throw new Error(`a player who left could act: ${leaverTried}`);

    // 5. The host bans a player: their phone is closed, and their token, phone key and name are all refused.
    const bannedToken = banned.token;
    admin(host, { kind: 'ban', player: id(banned) });
    await until(() => banned.closed !== null, "the banned player's phone to be closed");
    await until(() => host.options?.banned?.some((b) => b.name === banned.name), 'the banned list');
    const byToken = await open({ name: banned.name, token: bannedToken });
    if (!byToken.banned) throw new Error(`a banned token got ${JSON.stringify(byToken)}`);
    const byPhone = await open({ name: 'Someone New', phone: banned.phone });
    if (!byPhone.banned) throw new Error(`a banned phone got ${JSON.stringify(byPhone)}`);
    const byName = await open({ name: banned.name.toUpperCase() });
    if (byName.ok || !/banned/.test(byName.error ?? '')) throw new Error(`a banned name got ${JSON.stringify(byName)}`);
    // Not even the host can let a banned seat back in from another phone: the name is refused before anyone asks.
    if (host.options?.requests?.length) throw new Error('a banned name reached the host as a request');

    // 6. Unbanned, their phone comes back by name, watching for the rest of this game.
    admin(host, { kind: 'unban', player: id(banned) });
    await until(() => !host.options?.banned?.length, 'the unban');
    const unbanned = await open({ name: banned.name, phone: banned.phone });
    if (!unbanned.ok || !unbanned.p.view.you?.out) throw new Error(`the unbanned player came back as ${unbanned.error ?? JSON.stringify(unbanned.p.view?.you)}`);

    // 7. The next game: everyone here is in its lobby, the kicked, the returned leaver, Eve and the unbanned player too.
    admin(host, { kind: 'end' });
    await until(() => host.view.phase === 'over', 'the game to end');
    admin(host, { kind: 'rematch' });
    await until(() => host.view.phase === 'lobby', 'the next lobby');
    const lobby = host.view.players.map((p) => p.name).sort();
    if (lobby.join() !== [...NAMES, 'Eve'].sort().join()) throw new Error(`the next lobby holds ${lobby.join(', ')}`);
    if (host.view.players.some((p) => p.absent)) throw new Error('someone in the next lobby is still out');
    await until(() => kicked.view.phase === 'lobby' && !kicked.view.you?.out, "the kicked player's phone to be in the lobby");

    // 8. In the lobby: a kick removes Eve (closing her phone), and she can join again; a ban keeps her out.
    admin(host, { kind: 'kick', player: id(eve.p) });
    await until(() => eve.p.closed !== null, "Eve's phone to be closed");
    const eveAgain = await open({ name: 'Eve', phone: eve.p.phone });
    if (!eveAgain.ok) throw new Error(`Eve couldn't join again after a kick: ${eveAgain.error}`);
    admin(host, { kind: 'ban', player: id(eveAgain.p) });
    await until(() => eveAgain.p.closed !== null, "Eve's phone to be closed by the ban");
    const eveBanned = await open({ name: 'Evelyn', phone: eve.p.phone });
    if (!eveBanned.banned) throw new Error(`a banned phone joined the lobby: ${JSON.stringify(eveBanned)}`);
    await sleep(200);
    if (host.view.players.some((p) => p.name === 'Eve' || p.name === 'Evelyn')) throw new Error('a banned player is in the lobby');

    return 'the host saw an offline player (gone once back) and the game waited; a newcomer watched; a kicked player stayed connected and out; a leaver came back to watch; a ban refused token, phone and name until unbanned; all were in the next lobby; a lobby kick let Eve rejoin and a ban kept her out';
  } finally {
    room.close();
  }
}
