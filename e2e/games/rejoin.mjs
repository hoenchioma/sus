// Rejoining by name on the real server, with phones as plain WebSocket clients. Five people start a Polashi game. One
// phone loses its saved token (say, the link reopened in another browser) and tries to come back with the same name:
// refused while the option is off, let back into the same seat once the host turns it on. A name someone here is
// using is refused, and so is a player the host removed, who still needs a rejoin code.
export async function play(_browser, base) {
  const { code } = await (await fetch(`${base}/api/rooms`, { method: 'POST', body: JSON.stringify({ game: 'quest', skin: 'polashi' }) })).json();
  const ws = base.replace(/^http/, 'ws');
  const sockets = [];

  /** Opens a socket and sends a join; resolves with what the server said: joined (with the view that follows) or an error. */
  const join = (name) =>
    new Promise((resolve) => {
      const s = new WebSocket(`${ws}/api/rooms/${code}/ws`);
      sockets.push(s);
      const p = { name, socket: s, view: null, token: null };
      s.onmessage = (e) => {
        const msg = JSON.parse(e.data);
        if (msg.type === 'joined') p.token = msg.token;
        if (msg.type === 'view') {
          p.view = msg.view;
          if (p.token) resolve({ ok: true, p });
        }
        if (msg.type === 'error') resolve({ ok: false, error: msg.message, p });
      };
      s.onopen = () => s.send(JSON.stringify({ type: 'join', name }));
    });
  const send = (p, msg) => p.socket.send(JSON.stringify(msg));
  const until = async (check, what, ms = 8000) => {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      if (check()) return;
      await new Promise((r) => setTimeout(r, 100));
    }
    throw new Error(`timed out waiting for ${what}`);
  };

  try {
    const people = [];
    for (const name of ['Hana', 'Ishan', 'Bea', 'Cal', 'Dee']) {
      const r = await join(name);
      if (!r.ok) throw new Error(`${name} couldn't join: ${r.error}`);
      people.push(r.p);
    }
    const [host, ishan] = people;
    send(host, { type: 'command', command: { type: 'start' } });
    await until(() => host.view?.phase === 'reveal', 'the game to start');
    const seat = ishan.view.you.id;

    // The option is on unless the host turns it off; turn it off to see the difference.
    send(host, { type: 'roomOptions', rejoinByName: false });
    await new Promise((r) => setTimeout(r, 300));
    // Ishan's phone drops, and the token is lost with it.
    ishan.socket.close();
    await until(() => host.view.players.find((x) => x.id === seat)?.connected === false, "Ishan's phone to drop");
    const off = await join('Ishan');
    if (off.ok || !/already started/.test(off.error)) throw new Error(`with the option off, a lost token rejoined: ${off.error ?? 'joined'}`);

    send(host, { type: 'roomOptions', rejoinByName: true });
    await new Promise((r) => setTimeout(r, 300));
    const back = await join('ishan');
    if (!back.ok) throw new Error(`with the option on, Ishan couldn't come back: ${back.error}`);
    if (back.p.view.you?.id !== seat) throw new Error('Ishan came back as someone else');

    // Bea is here: her name is refused.
    const thief = await join('Bea');
    if (thief.ok || !/taken/.test(thief.error)) throw new Error(`took the seat of someone who is here: ${thief.error ?? 'joined'}`);

    // The host removes Cal; Cal's name doesn't bring him back.
    const cal = people[3];
    send(host, { type: 'command', command: { type: 'admin', action: { kind: 'kick', player: cal.view.you.id } } });
    cal.socket.close();
    await until(() => host.view.players.find((x) => x.id === cal.view.you.id)?.absent, 'Cal to be removed');
    const removed = await join('Cal');
    if (removed.ok || !/removed/.test(removed.error)) throw new Error(`a removed player came back by name: ${removed.error ?? 'joined'}`);
    return 'a lost token came back into the same seat by name once the host allowed it; a name in use and a removed player were refused';
  } finally {
    for (const s of sockets) s.close();
  }
}
