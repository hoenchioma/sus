import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { Command, RoomView } from '@sus/engine';
import { deviceForJoin, isTestPhone, randomId } from './stats';
import type { GameFamily } from '../config/games';

type Status = 'connecting' | 'needJoin' | 'live' | 'missing' | 'quota' | 'banned';

/** The server's free daily storage allowance is used up; phone games work again at `resetAt`. */
export class QuotaError extends Error {
  constructor(readonly resetAt: number) {
    super('Server storage quota used up');
  }
}

async function quotaFrom(res: Response): Promise<QuotaError | null> {
  if (res.status !== 503) return null;
  const body = (await res.json().catch(() => ({}))) as { error?: string; resetAt?: number };
  return body.error === 'quota' ? new QuotaError(body.resetAt ?? Date.now()) : null;
}

/** What to send when creating a room for each game family. */
export const roomOptions = (game: GameFamily): { game?: GameFamily; skin?: string } =>
  game === 'quest' ? { game: 'quest', skin: 'polashi' } : game === 'words' || game === 'grid' || game === 'deception' || game === 'clocktower' ? { game } : {};

/** A clock time in the viewer's own timezone, with Bangla digits for Bangla. */
export const formatClock = (at: number, lang: 'en' | 'bn' = 'en') =>
  new Date(at).toLocaleTimeString(lang === 'bn' ? 'bn-BD' : [], { hour: 'numeric', minute: '2-digit' });

const tokenKey = (code: string) => `sus.token.${code}`;

/**
 * A test room's host opening a dummy's phone: the link carries the dummy's seat token (`/play/CODE#as=TOKEN`), and this
 * tab plays that seat. Only this tab: the token saved for the room (the tester's own seat) is left alone.
 */
const hashToken = typeof location === 'undefined' ? null : /(?:^#|&)as=([\w-]+)/.exec(location.hash)?.[1] ?? null;
/** The seat this tab plays when it isn't the saved one: the `#as=` token, or a seat joined from such a tab. */
let tabToken: string | null = hashToken;
/** Whether this tab is playing a dummy's phone (opened from a test room's test tools). */
export const playingDummy = hashToken !== null;

/**
 * Forgets this tab's seat after leaving the room: a dummy's tab drops the dummy's token and leaves the saved one (the
 * tester's own seat) alone; any other tab removes the saved token.
 */
export function forgetToken(code: string) {
  if (tabToken !== null) {
    tabToken = null;
    return;
  }
  try {
    localStorage.removeItem(tokenKey(code));
  } catch {
    // Nothing to clean up.
  }
}

/** A dummy in a test room, as its host sees it. */
export interface TestDummy {
  id: string;
  name: string;
  /** The seat's token, for the link that opens its phone. */
  token: string;
  /** Someone has its phone open, so it isn't playing on its own. */
  held: boolean;
  absent?: boolean;
}

/** A test room's controls, as the server sends them: everyone in a test room gets `{}`, its host the details. */
export interface TestOptions {
  dummies?: TestDummy[];
  /** Points in this game the host can jump to (empty in the lobby and once it's over). */
  targets?: { id: string; label: string }[];
  lobby?: boolean;
  /** The most dummies a room takes. */
  max?: number;
  /** Whether this game has dummies that play (false: a game without test tools yet). */
  bots?: boolean;
}

/** What the host's last jump came to. */
export interface TestResult {
  target: string;
  reached: boolean;
  steps: number;
  at: number;
}

/* Room-level options (the same in every game), kept here so any game's host menu can show and change them. */
export interface RoomOptions {
  rejoinByName: boolean;
  /** For the host: phones asking to be let back into a seat (rejoin by name from another phone). */
  requests?: { id: string; name: string; replace?: boolean }[];
  /** For a phone that asked: the seat it asked for, while the host decides. */
  asking?: string | null;
  /** For the host: in-game players whose phones are offline, and since when (server time). */
  offline?: { id: string; name: string; since: number }[];
  /** For the host: players they banned from the room. */
  banned?: { id: string; name: string }[];
  /** Server time minus this phone's time. */
  clockOffset?: number;
  /** The language the game on screen is shown in, for the room-level notices. */
  lang?: 'en' | 'bn';
  /** Set in a test room (see `TestOptions`). */
  test?: TestOptions;
  /** For a test room's host: how the last jump went. */
  testResult?: TestResult | null;
}
let options: RoomOptions = { rejoinByName: true };
function setOptions(next: RoomOptions) {
  if (JSON.stringify(next) === JSON.stringify(options)) return;
  options = next;
  for (const l of optionListeners) l();
}

/** The host lets a phone back into the seat it asked for, or doesn't. */
export function answerRejoin(id: string, allow: boolean) {
  if (optionsSocket?.readyState === WebSocket.OPEN) optionsSocket.send(JSON.stringify({ type: 'answerRejoin', id, allow }));
}

/**
 * Sends a game command from a room-level control, e.g. the host's offline notice removing someone. Only commands
 * that every game takes the same way (`{ type: 'admin', action: { kind: 'kick', player } }`).
 */
export function roomCommand(command: unknown) {
  if (optionsSocket?.readyState === WebSocket.OPEN) optionsSocket.send(JSON.stringify({ type: 'command', command }));
}

/** A test room's controls (host only; the server refuses them anywhere else). */
export function testCommand(action: { kind: string; [key: string]: unknown }) {
  if (optionsSocket?.readyState === WebSocket.OPEN) optionsSocket.send(JSON.stringify({ type: 'test', action }));
}

/** Tells the room-level notices which language the game on screen is in. */
export function useRoomLang(lang: 'en' | 'bn') {
  useEffect(() => {
    if (options.lang !== lang) setOptions({ ...options, lang });
  }, [lang]);
}

/**
 * A random key this browser keeps for the app (not used for stats): it tells the server a phone coming back by name
 * is the same phone, so it gets its seat back without the host being asked.
 */
function phoneKey(): string {
  try {
    let key = localStorage.getItem('sus.phone');
    if (!key) {
      key = randomId();
      localStorage.setItem('sus.phone', key);
    }
    return key;
  } catch {
    return randomId();
  }
}
let optionsSocket: WebSocket | null = null;
const optionListeners = new Set<() => void>();

/** The room's options, as the server last sent them. */
export function useRoomOptions(): RoomOptions {
  return useSyncExternalStore(
    (l) => {
      optionListeners.add(l);
      return () => optionListeners.delete(l);
    },
    () => options,
  );
}

/** Changes a room option (host only; the server checks). */
export function setRoomOptions(change: Partial<RoomOptions>) {
  if (optionsSocket?.readyState === WebSocket.OPEN) optionsSocket.send(JSON.stringify({ type: 'roomOptions', ...change }));
}

function readToken(code: string) {
  try {
    return localStorage.getItem(tokenKey(code));
  } catch {
    return null;
  }
}

function saveToken(code: string, token: string) {
  try {
    localStorage.setItem(tokenKey(code), token);
  } catch {
    // Without storage the player can still come back by typing their name.
  }
}

export async function createRoom(options: { game?: GameFamily; skin?: string; test?: boolean } = {}): Promise<string> {
  const res = await fetch('/api/rooms', { method: 'POST', body: JSON.stringify(options) });
  const quota = await quotaFrom(res);
  if (quota) throw quota;
  if (!res.ok) throw new Error('Could not create a room');
  return ((await res.json()) as { code: string }).code;
}

export function useRoom<V = RoomView, C = Command>(code: string, as: 'player' | 'tv') {
  const [view, setView] = useState<V | null>(null);
  const [status, setStatus] = useState<Status>('connecting');
  const [error, setError] = useState<string | null>(null);
  const [clockOffset, setClockOffset] = useState(0);
  const [quotaResetAt, setQuotaResetAt] = useState<number | null>(null);
  const [storageFullUntil, setStorageFullUntil] = useState<number | null>(null);
  const socket = useRef<WebSocket | null>(null);

  useEffect(() => {
    let closed = false;
    let retry = 0;
    let timer: ReturnType<typeof setTimeout>;

    const connect = () => {
      const params = new URLSearchParams();
      if (as === 'tv') params.set('tv', '1');
      const token = tabToken ?? readToken(code);
      if (token && as === 'player') params.set('token', token);
      const proto = location.protocol === 'https:' ? 'wss' : 'ws';
      const ws = new WebSocket(`${proto}://${location.host}/api/rooms/${code}/ws?${params}`);
      socket.current = ws;

      let lastHeard = Date.now();
      const heartbeat = setInterval(() => {
        if (ws.readyState !== WebSocket.OPEN) return;
        // A socket that has gone quiet may be half-open; replace it so the phone doesn't freeze on an old screen.
        if (Date.now() - lastHeard > 30_000) ws.close();
        else ws.send(JSON.stringify({ type: 'ping' }));
      }, 10_000);
      ws.addEventListener('close', () => clearInterval(heartbeat));
      ws.onopen = () => {
        retry = 0;
      };
      ws.onmessage = (e) => {
        lastHeard = Date.now();
        const msg = JSON.parse(e.data as string);
        if (msg.type === 'pong') return;
        if (msg.type === 'view') {
          setView(msg.view);
          if (as === 'player') optionsSocket = ws;
          if (msg.options) {
            setOptions({
              ...options,
              rejoinByName: msg.options.rejoinByName,
              requests: msg.options.requests,
              offline: msg.options.offline,
              banned: msg.options.banned,
              test: msg.options.test,
              // Rounded, so a new view doesn't count as a change just for the clock.
              clockOffset: Math.round((msg.now - Date.now()) / 1000) * 1000,
            });
          }
          setClockOffset(msg.now - Date.now());
          setStorageFullUntil(msg.storageFullUntil ?? null);
          setStatus('live');
        } else if (msg.type === 'quota') {
          // Reconnecting can't help until the quota resets, so stop trying.
          closed = true;
          setQuotaResetAt(msg.resetAt);
          setStatus('quota');
        } else if (msg.type === 'gameChanged') {
          // The host switched games; reloading brings this screen back in as the other game, using the saved token.
          closed = true;
          location.reload();
        } else if (msg.type === 'banned') {
          // The host banned this phone: reconnecting won't help.
          closed = true;
          setStatus('banned');
        } else if (msg.type === 'needJoin') {
          setStatus('needJoin');
        } else if (msg.type === 'asking') {
          setOptions({ ...options, asking: msg.name });
        } else if (msg.type === 'askDone') {
          setOptions({ ...options, asking: null });
        } else if (msg.type === 'joined') {
          setOptions({ ...options, asking: null });
          // A tab playing someone else's seat keeps its seat to itself.
          if (tabToken !== null) tabToken = msg.token;
          else saveToken(code, msg.token);
        } else if (msg.type === 'testResult') {
          setOptions({ ...options, testResult: { target: msg.target, reached: msg.reached, steps: msg.steps, at: Date.now() } });
        } else if (msg.type === 'error') {
          setError(msg.message);
        }
      };
      ws.onclose = (e) => {
        if (closed) return;
        if (e.code === 1006 && retry > 6) setStatus('missing');
        retry += 1;
        timer = setTimeout(connect, Math.min(5000, 500 * retry));
      };
    };

    fetch(`/api/rooms/${code}`).then(async (res) => {
      if (closed) return;
      const quota = await quotaFrom(res);
      if (quota) {
        setQuotaResetAt(quota.resetAt);
        setStatus('quota');
      } else if (res.status === 404) setStatus('missing');
      else connect();
    });

    return () => {
      closed = true;
      clearTimeout(timer);
      socket.current?.close();
    };
  }, [code, as]);

  useEffect(() => {
    if (!error) return;
    const t = setTimeout(() => setError(null), 3500);
    return () => clearTimeout(t);
  }, [error]);

  const sendRaw = useCallback((msg: unknown) => {
    if (socket.current?.readyState === WebSocket.OPEN) socket.current.send(JSON.stringify(msg));
  }, []);

  return {
    view,
    status,
    error,
    clockOffset,
    quotaResetAt,
    storageFullUntil,
    send: useCallback((command: C) => sendRaw({ type: 'command', command }), [sendRaw]),
    join: useCallback((name: string) => sendRaw({ type: 'join', name, device: deviceForJoin(), phone: phoneKey(), test: isTestPhone() || undefined }), [sendRaw]),
    switchGame: useCallback((game: GameFamily) => sendRaw({ type: 'switchGame', game }), [sendRaw]),
  };
}

/** Seconds left until a server deadline, ticking every half second. */
export function useSecondsLeft(deadline: number | null, clockOffset: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!deadline) return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [deadline]);
  if (!deadline) return null;
  return Math.max(0, Math.ceil((deadline - (now + clockOffset)) / 1000));
}

export const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export async function roomGame(code: string): Promise<GameFamily | null> {
  const res = await fetch(`/api/rooms/${code}`);
  const quota = await quotaFrom(res);
  if (quota) throw quota;
  if (!res.ok) return null;
  return ((await res.json()) as { game?: GameFamily }).game ?? 'mafia';
}
