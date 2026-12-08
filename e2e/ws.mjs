// Phones as plain WebSocket clients on the real server, for the room checks (rejoin by name, kick, leave, ban).

/** A room of the given game on the server, and a way to open phones in it. */
export async function wsRoom(base, options = {}) {
  const { code } = await (await fetch(`${base}/api/rooms`, { method: 'POST', body: JSON.stringify(options) })).json();
  const ws = base.replace(/^http/, 'ws');
  const sockets = [];

  /**
   * Opens a phone: with a token it reconnects, otherwise it joins by name with its phone key. Resolves once it's in
   * (joined, with a view), sent to the host (asking), refused (an error), banned, or asked to join (no token match).
   */
  const open = ({ name, phone = crypto.randomUUID(), token }) =>
    new Promise((resolve) => {
      const s = new WebSocket(`${ws}/api/rooms/${code}/ws${token ? `?token=${token}` : ''}`);
      sockets.push(s);
      const p = { name, phone, socket: s, view: null, options: null, token, errors: [], closed: null };
      const done = (result) => {
        if (!p.settled) {
          p.settled = true;
          resolve({ ...result, p });
        }
      };
      s.onmessage = (e) => {
        const msg = JSON.parse(e.data);
        if (msg.type === 'joined') p.token = msg.token;
        if (msg.type === 'asking') done({ ok: false, asking: true });
        if (msg.type === 'banned') {
          p.banned = true;
          done({ ok: false, banned: true });
        }
        if (msg.type === 'needJoin') {
          p.needJoin = true;
          if (token) done({ ok: false, needJoin: true });
        }
        if (msg.type === 'view') {
          p.view = msg.view;
          p.options = msg.options;
          if (p.token) done({ ok: true });
        }
        if (msg.type === 'error') {
          p.errors.push(msg.message);
          done({ ok: false, error: msg.message });
        }
      };
      s.onclose = (e) => {
        p.closed = e.code;
        done({ ok: false, closed: e.code });
      };
      // Every phone here is a test phone, like the browser phones (`sus.test`): any game it plays in is saved as a test
      // in the stats, so the smoke tests after each deploy don't count as real games.
      s.onopen = () => !token && s.send(JSON.stringify({ type: 'join', name, phone, test: true }));
    });

  const send = (p, msg) => p.socket.send(JSON.stringify(msg));
  const command = (p, cmd) => send(p, { type: 'command', command: cmd });
  const admin = (p, action) => command(p, { type: 'admin', action });
  /** Sends a command and waits for the server's answer to it: its error, or the next view. */
  const attempt = (p, cmd) =>
    new Promise((resolve) => {
      const listener = (e) => {
        const msg = JSON.parse(e.data);
        if (msg.type !== 'error' && msg.type !== 'view') return;
        p.socket.removeEventListener('message', listener);
        resolve(msg.type === 'error' ? msg.message : null);
      };
      p.socket.addEventListener('message', listener);
      command(p, cmd);
    });
  const close = () => {
    for (const s of sockets) s.close();
  };
  return { code, open, send, command, admin, attempt, close };
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function until(check, what, ms = 8000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (check()) return;
    await sleep(100);
  }
  throw new Error(`timed out waiting for ${what}`);
}
