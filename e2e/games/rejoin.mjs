// Rejoining by name on the real server, with phones as plain WebSocket clients, in a Polashi game of five:
// - a phone that lost its saved token comes back by name: straight in from the same phone (same browser key);
// - from another phone, the host is asked, and only an Allow lets it in (a Deny doesn't), sharing the seat, so the
//   player's own phone still works; nobody gets a seat, or its role, just by typing a name;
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

    // 2. Someone on another phone types Bea's name: the host is asked, and a Deny keeps them out.
    const other = await open({ name: 'Bea' });
    if (!other.asking) throw new Error(`another phone wasn't sent to the host: ${other.error ?? 'joined'}`);
    await until(() => host.options?.requests?.some((r) => r.name === 'Bea'), 'the host to see the request');
    if (bea.options?.requests) throw new Error('a non-host phone sees rejoin requests');
    send(host, { type: 'answerRejoin', id: host.options.requests[0].id, allow: false });
    await until(() => other.p.errors.length, 'the denial');
    if (other.p.view) throw new Error('a denied phone got a view');

    // 3. Ishan on a borrowed phone: the host allows it, and both his phones share the seat.
    const asked = await open({ name: 'Ishan' });
    if (!asked.asking) throw new Error('the borrowed phone was not sent to the host');
    await until(() => host.options?.requests?.some((r) => r.name === 'Ishan'), 'the second request');
    send(host, { type: 'answerRejoin', id: host.options.requests.find((r) => r.name === 'Ishan').id, allow: true });
    await until(() => asked.p.view?.you, 'the allowed phone to get a view');
    if (asked.p.view.you.id !== seat || asked.p.view.you.role !== role) throw new Error('the allowed phone got a different seat');
    if (same.p.socket.readyState !== WebSocket.OPEN) throw new Error("Ishan's own phone was closed");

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
    return 'the same phone came back by name on its own; another phone needed the host (Deny kept it out, Allow shared the seat); rejoin codes are gone; a kicked player came back by name only to watch; the option off refused a lost token';
  } finally {
    room.close();
  }
}
