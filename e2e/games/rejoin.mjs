// Rejoining by name on the real server, with phones as plain WebSocket clients, in a Polashi game of five:
// - a phone that lost its saved token comes back by name: straight in from the same phone (same browser key);
// - from another phone, the host is asked, and only an Allow lets it in (a Deny doesn't): for a player who is away it
//   shares the seat, so their own phone still works; for a player who is here, it's flagged as a replacement and,
//   allowed, signs their old phone out; nobody gets a seat, or its role, just by typing a name;
// - a player the host took out of the game comes back by name to watch, and can't play; there are no rejoin codes;
// - with the option off, a lost token can't come back by name at all.
import { sleep, until, wsRoom } from '../ws.mjs';

export async function play(_browser, base) {
  const room = await wsRoom(base, { game: 'quest', skin: 'polashi' });
  const { open, send, admin, command, attempt } = room;

  try {
    const people = [];
    for (const name of ['Hana', 'Ishan', 'Bea', 'Cal', 'Dee']) {
      const r = await open({ name });
      if (!r.ok) throw new Error(`${name} couldn't join: ${r.error}`);
      people.push(r.p);
    }
    const [host, ishan, bea, cal] = people;
    command(host, { type: 'start' });
    await until(() => host.view?.phase === 'reveal', 'the game to start');
    const seat = ishan.view.you.id;
    const role = ishan.view.you.role;

    // 1. Ishan's phone drops and forgets the room; the same phone (same key) comes back by name: straight in.
    ishan.socket.close();
    await until(() => host.view.players.find((x) => x.id === seat)?.connected === false, "Ishan's phone to drop");
    const same = await open({ name: 'ishan', phone: ishan.phone });
    if (!same.ok || same.p.view.you?.id !== seat) throw new Error(`the same phone didn't get its seat back: ${same.error ?? 'other seat'}`);

    // 2. Someone on another phone types Bea's name while Bea is here: the host is asked, flagged as a replacement
    //    (Bea is here), and a Deny keeps them out.
    const other = await open({ name: 'Bea' });
    if (!other.asking) throw new Error(`another phone wasn't sent to the host: ${other.error ?? 'joined'}`);
    await until(() => host.options?.requests?.some((r) => r.name === 'Bea'), 'the host to see the request');
    if (!host.options.requests.find((r) => r.name === 'Bea').replace) throw new Error("the host wasn't told Bea is here");
    if (bea.options?.requests) throw new Error('a non-host phone sees rejoin requests');
    send(host, { type: 'answerRejoin', id: host.options.requests[0].id, allow: false });
    await until(() => other.p.errors.length, 'the denial');
    if (other.p.view) throw new Error('a denied phone got a view');

    // 2b. Bea switches phones: the host allows the replacement, the new phone gets her seat, the old one is signed out.
    const beaSeat = bea.view.you.id;
    const newPhone = await open({ name: 'Bea' });
    await until(() => host.options?.requests?.some((r) => r.name === 'Bea' && r.replace), 'the replacement request');
    send(host, { type: 'answerRejoin', id: host.options.requests.find((r) => r.name === 'Bea').id, allow: true });
    await until(() => newPhone.p.view?.you, 'the new phone to get a view');
    if (newPhone.p.view.you.id !== beaSeat) throw new Error('the replacing phone got a different seat');
    await until(() => bea.socket.readyState === WebSocket.CLOSED, "Bea's old phone to be signed out");

    // 3. Ishan's phone is away again, and he borrows one: the host allows it (not a replacement, since he's away), and
    //    both phones share the seat, so his own phone, back, still works.
    same.p.socket.close();
    await until(() => host.view.players.find((x) => x.id === seat)?.connected === false, "Ishan's phone to drop again");
    const asked = await open({ name: 'Ishan' });
    if (!asked.asking) throw new Error('the borrowed phone was not sent to the host');
    await until(() => host.options?.requests?.some((r) => r.name === 'Ishan'), 'the second request');
    const request = host.options.requests.find((r) => r.name === 'Ishan');
    if (request.replace) throw new Error('a request for an away player was flagged as a replacement');
    send(host, { type: 'answerRejoin', id: request.id, allow: true });
    await until(() => asked.p.view?.you, 'the allowed phone to get a view');
    if (asked.p.view.you.id !== seat || asked.p.view.you.role !== role) throw new Error('the allowed phone got a different seat');
    const own = await open({ token: same.p.token });
    if (!own.ok || own.p.view.you?.id !== seat) throw new Error("Ishan's own phone couldn't get back into the shared seat");

    // 4. An old phone sending a rejoin code is told there are none.
    const old = await open({ name: 'x' });
    old.p.errors.length = 0;
    send(old.p, { type: 'rejoin', code: 'ABCDEFGH' });
    await until(() => old.p.errors.length, 'the answer to a rejoin code');
    if (!/type your name/i.test(old.p.errors[0])) throw new Error(`a rejoin code got: ${old.p.errors[0]}`);

    // 5. The host takes Cal out of the game: his phone stays, watching; by name he's back in his seat, still out.
    admin(host, { kind: 'kick', player: cal.view.you.id });
    await until(() => cal.view.you?.out === 'kicked', "Cal's phone to show he's out");
    if (cal.socket.readyState !== WebSocket.OPEN) throw new Error("a kicked player's phone was closed");
    if (cal.view.you.role || cal.view.you.card) throw new Error('a kicked player still sees their character');
    cal.socket.close();
    await sleep(300);
    const back = await open({ name: 'Cal', phone: cal.phone });
    if (!back.ok || back.p.view.you?.out !== 'kicked') throw new Error(`Cal came back by name as ${back.error ?? JSON.stringify(back.p.view?.you?.out)}`);
    const tried = await attempt(back.p, { type: 'vote', approve: false });
    if (!/not in this game/.test(tried ?? '')) throw new Error(`a kicked player could still play: ${tried}`);

    // 6. With the option off, a phone that lost its token can't come back by name.
    send(host, { type: 'roomOptions', rejoinByName: false });
    await until(() => host.options?.rejoinByName === false, 'the option to turn off');
    const dee = people[4];
    dee.socket.close();
    await sleep(300);
    const off = await open({ name: 'Dee', phone: dee.phone });
    if (off.ok || !/taken/.test(off.error ?? '')) throw new Error(`with the option off, a lost token rejoined: ${off.error ?? 'joined'}`);
    await protectModeratorSeat(base, 'deception', 4);
    await protectModeratorSeat(base, 'clocktower', 6);
    return 'the same phone came back by name on its own; another phone needed the host (Deny kept it out, Allow shared the seat); rejoin codes are gone; a kicked player came back by name only to watch; the option off refused a lost token';
  } finally {
    room.close();
  }
}

/** The private moderator seat is never transferable by host approval, even from another phone. */
async function protectModeratorSeat(base, game, count) {
  const room = await wsRoom(base, { game });
  const keepAlivePhones = [];
  const keepAlive = setInterval(() => {
    for (const p of keepAlivePhones)
      if (p.socket.readyState === WebSocket.OPEN) room.send(p, { type: 'ping' });
  }, 10_000);
  try {
    const people = [];
    for (let i = 0; i < count; i++) {
      const joined = await room.open({ name: `Moderator ${i}` });
      if (!joined.ok) throw new Error(`${game}: failed to join moderator test room: ${joined.error}`);
      people.push(joined.p);
      keepAlivePhones.push(joined.p);
    }
    const host = people[0];
    room.command(host, { type: 'start' });
    await until(() => host.view?.phase === 'night' || host.view?.phase === 'crime', `${game} to start`);
    const seat = host.view.you.id;
    const wrongPhone = await room.open({ name: host.name });
    if (wrongPhone.asking || wrongPhone.ok || !/original phone/.test(wrongPhone.error ?? ''))
      throw new Error(`${game}: another phone could request the private moderator seat`);
    host.socket.close();
    const ownPhone = await room.open({ name: host.name, phone: host.phone });
    keepAlivePhones.push(ownPhone.p);
    if (!ownPhone.ok || ownPhone.p.view.you?.id !== seat)
      throw new Error(`${game}: the original phone could not return to the private moderator seat`);
    // Leave an ordinary player's request pending, then let another player become temporary host.
    const borrowed = await room.open({ name: people[2].name });
    keepAlivePhones.push(borrowed.p);
    if (!borrowed.asking) throw new Error(`${game}: ordinary rejoin request was not queued`);
    await until(() => ownPhone.p.options?.requests?.some((r) => r.name === people[2].name), `${game} moderator to see the request`);
    const requestId = ownPhone.p.options.requests.find((r) => r.name === people[2].name).id;
    ownPhone.p.socket.close();
    const standIn = people[1];
    await until(() => standIn.view?.you?.isHost === true, `${game} stand-in host`, 75_000);
    room.send(standIn, { type: 'answerRejoin', id: requestId, allow: true });
    await until(() => standIn.errors.length > 0, `${game} stand-in approval denial`);
    if (borrowed.p.view || !/original moderator/.test(standIn.errors.at(-1)))
      throw new Error(`${game}: stand-in host could approve another player's rejoin`);
    const returned = await room.open({ name: host.name, phone: host.phone });
    if (!returned.ok || returned.p.view.you?.id !== seat)
      throw new Error(`${game}: the original moderator could not reclaim the host seat`);
  } finally {
    clearInterval(keepAlive);
    room.close();
  }
}
