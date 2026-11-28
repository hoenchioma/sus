// Anonymous game stats, only when the site has them turned on (GAME_STATS). Then each phone keeps a random ID so
// the same phone can be recognised across games, and one-phone games are sent to the server once they end (queued
// while offline). Names are scrambled server-side. With stats off, the phone keeps and sends nothing.
import { useEffect } from 'react';
import type { TrackerUpload } from '@sus/engine';

const DEVICE_KEY = 'sus.device';
const QUEUE_KEY = 'sus.stats.queue';
const SENT_KEY = 'sus.stats.sent';
/** Whether the site records stats, as last heard from the server (so it's known offline too). */
const ON_KEY = 'sus.stats.on';

let memoryDevice: string | null = null;

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function store(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or full storage: stats are best-effort.
  }
}

export const statsOn = () => load<boolean>(ON_KEY, false) === true;

/** The phone's stats ID to send when joining a room, or nothing when the site doesn't record stats. */
export const deviceForJoin = () => (statsOn() ? deviceId() : undefined);

/** A random ID, also on browsers without crypto.randomUUID (older phones, or plain http on a local network). */
export function randomId() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function deviceId(): string {
  const saved = load<string | null>(DEVICE_KEY, null);
  if (saved) return saved;
  memoryDevice ??= randomId();
  store(DEVICE_KEY, memoryDevice);
  return memoryDevice;
}

/** A short fingerprint of a game (FNV-1a), so a finished game is sent again if its ending is edited. */
export function fingerprint(value: unknown) {
  const text = JSON.stringify(value);
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(36);
}

/** The simulated-game tests mark their phones so their games can be left out of stats. */
export const isTestPhone = () => load<unknown>('sus.test', null) === true;

/** `key` identifies this version of the game, so an edit queued mid-send isn't removed with the old version. */
type Queued = TrackerUpload & { device: string; key: string };
const entryOf = (q: Queued) => `${q.id}|${q.key}`;

let flushing = false;

export async function flushStats() {
  if (flushing) return;
  flushing = true;
  try {
    // Re-read the queue each time, so a game queued while this is sending goes out in the same run. `tried` stops
    // a loop if storage can't be written (private mode) and the same game keeps coming back.
    const tried = new Set<string>();
    for (;;) {
      const upload = load<Queued[]>(QUEUE_KEY, []).find((q) => !tried.has(entryOf(q)));
      if (!upload) break;
      tried.add(entryOf(upload));
      let done: boolean;
      try {
        const res = await fetch('/api/stats/games', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(upload) });
        // A refused upload won't get better by retrying; only network and server trouble are worth another go.
        done = res.status < 500;
      } catch {
        done = false;
      }
      if (!done) break;
      store(QUEUE_KEY, load<Queued[]>(QUEUE_KEY, []).filter((q) => entryOf(q) !== entryOf(upload)));
    }
  } finally {
    flushing = false;
  }
}

/** Queues a finished one-phone game, once per ending (`key` changes if the game is reopened and ends again). */
function reportGame(upload: TrackerUpload, key: string, legacyKey?: string) {
  if (!statsOn()) return;
  const sent = load<string[]>(SENT_KEY, []);
  if (sent.includes(key)) return;
  store(SENT_KEY, [...sent, key].slice(-50));
  // Sent by an earlier version of the app, which keyed games differently; don't send it a second time.
  if (legacyKey && sent.includes(legacyKey)) return;
  const queue = load<Queued[]>(QUEUE_KEY, []).filter((q) => q.id !== upload.id);
  store(QUEUE_KEY, [...queue, { ...upload, test: isTestPhone() || undefined, device: deviceId(), key }].slice(-20));
  void flushStats();
}

/** Sends a one-phone game when it ends; `upload` is null while it's still going. */
export function useReportGame(upload: TrackerUpload | null, key: string, legacyKey?: string) {
  useEffect(() => {
    if (upload) reportGame(upload, key, legacyKey);
    // `key` captures everything about the ending that matters, so a new upload object alone doesn't resend.
  }, [upload === null, key]);
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => void flushStats());
  fetch('/api/stats')
    .then((res) => (res.ok ? (res.json() as Promise<{ enabled?: boolean }>) : null))
    .then((config) => {
      if (!config) return;
      store(ON_KEY, config.enabled === true);
      if (config.enabled) void flushStats();
      else store(QUEUE_KEY, []);
    })
    .catch(() => {
      // Offline: keep whatever was last known.
    });
}
