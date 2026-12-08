// Host hand-over on the real server, with phones as plain WebSocket clients. Four people join a Mafia lobby. The host's
// phone drops; at the same moment the next phone in seating order goes quiet without disconnecting (a locked phone
// often never says goodbye). After the grace period the host must pass to someone who's really here, not the quiet
// phone, and when the host's phone comes back with its saved token, the room must be theirs again.
const HAND_OVER_WITHIN = 150_000;

export async function play(_browser, base) {
  const { code } = await (await fetch(`${base}/api/rooms`, { method: 'POST', body: JSON.stringify({ game: 'mafia' }) })).json();
  const ws = base.replace(/^http/, 'ws');
  const timers = [];

  /** A phone: joins (or reconnects with a token), keeps the latest view, and pings every 10 seconds unless quiet. */
  const phone = (name, token) =>
    new Promise((resolve, reject) => {
      const p = { name, token, view: null, quiet: false };
      p.socket = new WebSocket(`${ws}/api/rooms/${code}/ws${token ? `?token=${token}` : ''}`);
      p.socket.onmessage = (e) => {
        const msg = JSON.parse(e.data);
        if (msg.type === 'view') p.view = msg.view;
        if (msg.type === 'joined') p.token = msg.token;
        if ((msg.type === 'joined' || (token && msg.type === 'view')) && !p.ready) {
          p.ready = true;
          resolve(p);
        }
      };
      p.socket.onerror = () => reject(new Error(`${name}'s socket failed`));
      // A test phone, like every e2e phone, so nothing played here counts as a real game in the stats.
      p.socket.onopen = () => !token && p.socket.send(JSON.stringify({ type: 'join', name, test: true }));
      timers.push(setInterval(() => !p.quiet && p.socket.readyState === 1 && p.socket.send(JSON.stringify({ type: 'ping' })), 10_000));
    });
  const hostOf = (p) => p.view?.players.find((x) => x.isHost)?.name ?? null;
  const waitFor = async (check, what, ms) => {
    const until = Date.now() + ms;
    while (Date.now() < until) {
      if (check()) return;
      await new Promise((r) => setTimeout(r, 250));
    }
    throw new Error(`timed out waiting for ${what}`);
  };

  try {
    const host = await phone('Hana');
    const quiet = await phone('Ishan');
    const bea = await phone('Bea');
    await phone('Cal');
    await waitFor(() => hostOf(bea) === 'Hana', 'Hana to be host', 5_000);

    quiet.quiet = true;
    host.socket.close();
    const started = Date.now();
    await waitFor(() => hostOf(bea) !== 'Hana', 'someone to stand in for the host', HAND_OVER_WITHIN);
    if (hostOf(bea) !== 'Bea') throw new Error(`the host passed to ${hostOf(bea)}, not Bea (Ishan's phone had gone quiet)`);
    const took = Math.round((Date.now() - started) / 1000);

    const back = await phone('Hana', host.token);
    await waitFor(() => hostOf(back) === 'Hana' && hostOf(bea) === 'Hana', 'Hana to be host again', 5_000);
    return `the host passed to Bea after ${took}s, past Ishan's quiet phone, and back to Hana when she returned`;
  } finally {
    for (const t of timers) clearInterval(t);
  }
}
