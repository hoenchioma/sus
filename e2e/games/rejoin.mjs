// Rejoining by name on the real server, with phones as plain WebSocket clients, in a Polashi game of five:
// - a phone that lost its saved token comes back by name: straight in from the same phone (same browser key);
// - from another phone, the host is asked, and only an Allow lets it in (a Deny doesn't), sharing the seat, so the
//   player's own phone still works; nobody gets a seat, or its role, just by typing a name;
// - a player the host removed is refused, and with the option off a lost token can't come back by name at all.
export async function play(_browser, base) {
  const { code } = await (await fetch(`${base}/api/rooms`, { method: 'POST', body: JSON.stringify({ game: 'quest', skin: 'polashi' }) })).json();
  const ws = base.replace(/^http/, 'ws');
  const sockets = [];
  const key = () => crypto.randomUUID();

  /** Opens a socket (with a token, or joining by name with a phone key); resolves on joined + view, asking, or an error. */
  const open = ({ name, phone, token }) =>
    new Promise((resolve) => {
      const s = new WebSocket(`${ws}/api/rooms/${code}/ws${token ? `?token=${token}` : ''}`);
      sockets.push(s);
      const p = { name, phone, socket: s, view: null, token, asked: false };
      s.onmessage = (e) => {
        const msg = JSON.parse(e.data);
        if (msg.type === 'joined') p.token = msg.token;
        if (msg.type === 'asking') {
          p.asked = true;
          resolve({ ok: false, asking: true, p });
        }
        if (msg.type === 'view') {
          p.view = msg.view;
          p.options = msg.options;
          if (p.token) resolve({ ok: true, p });
        }
        if (msg.type === 'error') {
          p.error = msg.message;
          resolve({ ok: false, error: msg.message, p });
        }
      };
      s.onopen = () => !token && s.send(JSON.stringify({ type: 'join', name, phone }));
    });
  const send = (p, msg) => p.socket.send(JSON.stringify(msg));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const until = async (check, what, ms = 8000) => {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      if (check()) return;
      await sleep(100);
    }
    throw new Error(`timed out waiting for ${what}`);
  };

  try {
    const people = [];
    for (const name of ['Hana', 'Ishan', 'Bea', 'Cal', 'Dee']) {
      const r = await open({ name, phone: key() });
      if (!r.ok) throw new Error(`${name} couldn't join: ${r.error}`);
      people.push(r.p);
    }
    const [host, ishan, bea, cal] = people;
    send(host, { type: 'command', command: { type: 'start' } });
    await until(() => host.view?.phase === 'reveal', 'the game to start');
    const seat = ishan.view.you.id;
    const role = ishan.view.you.role;

    // 1. Ishan's phone drops and forgets the room; the same phone (same key) comes back by name: straight in.
    ishan.socket.close();
    await until(() => host.view.players.find((x) => x.id === seat)?.connected === false, "Ishan's phone to drop");
    const same = await open({ name: 'ishan', phone: ishan.phone });
    if (!same.ok || same.p.view.you?.id !== seat) throw new Error(`the same phone didn't get its seat back: ${same.error ?? 'other seat'}`);

    // 2. Someone on another phone types Bea's name: the host is asked, and a Deny keeps them out.
    const other = await open({ name: 'Bea', phone: key() });
    if (!other.asking) throw new Error(`another phone wasn't sent to the host: ${other.error ?? 'joined'}`);
    await until(() => host.options?.requests?.some((r) => r.name === 'Bea'), "the host to see the request");
    if (bea.options?.requests) throw new Error('a non-host phone sees rejoin requests');
    send(host, { type: 'answerRejoin', id: host.options.requests[0].id, allow: false });
    await until(() => other.p.error, 'the denial');
    if (other.p.view) throw new Error('a denied phone got a view');

    // 3. Ishan on a borrowed phone: the host allows it, and both his phones share the seat.
    const borrowed = open({ name: 'Ishan', phone: key() });
    const asked = await borrowed;
    if (!asked.asking) throw new Error('the borrowed phone was not sent to the host');
    await until(() => host.options?.requests?.some((r) => r.name === 'Ishan'), 'the second request');
    const allowed = new Promise((resolve) => {
      const s = asked.p.socket;
      s.addEventListener('message', (e) => {
        const msg = JSON.parse(e.data);
        if (msg.type === 'view' && msg.view.you) resolve(msg.view);
      });
    });
    send(host, { type: 'answerRejoin', id: host.options.requests.find((r) => r.name === 'Ishan').id, allow: true });
    const view = await allowed;
    if (view.you.id !== seat || view.you.role !== role) throw new Error('the allowed phone got a different seat');
    if (same.p.socket.readyState !== WebSocket.OPEN) throw new Error("Ishan's own phone was closed");

    // 4. The host removes Cal; his name doesn't bring him back.
    send(host, { type: 'command', command: { type: 'admin', action: { kind: 'kick', player: cal.view.you.id } } });
    await until(() => host.view.players.find((x) => x.id === cal.view.you.id)?.absent, 'Cal to be removed');
    const removed = await open({ name: 'Cal', phone: cal.phone });
    if (removed.ok || !/removed/.test(removed.error ?? '')) throw new Error(`a removed player came back by name: ${removed.error ?? 'joined'}`);

    // 5. With the option off, a phone that lost its token can't come back by name.
    send(host, { type: 'roomOptions', rejoinByName: false });
    await until(() => host.options?.rejoinByName === false, 'the option to turn off');
    const dee = people[4];
    dee.socket.close();
    await sleep(300);
    const off = await open({ name: 'Dee', phone: dee.phone });
    if (off.ok || !/already started/.test(off.error ?? '')) throw new Error(`with the option off, a lost token rejoined: ${off.error ?? 'joined'}`);
    return 'the same phone came back by name on its own; another phone needed the host (Deny kept it out, Allow shared the seat); a removed player and the option off were refused';
  } finally {
    for (const s of sockets) s.close();
  }
}
