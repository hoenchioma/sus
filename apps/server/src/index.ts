import { DurableObject } from 'cloudflare:workers';
import {
  apply,
  banFor,
  bannedList,
  BANNED_MESSAGE,
  createRoom,
  join,
  mafiaOffline,
  mafiaRoomRecord,
  nextAlarm,
  roomWithPeople,
  quest,
  setConnected,
  questRoomRecord,
  tick,
  trackerRecord,
  viewFor,
  words,
  grid,
  mystery,
  type Command,
  type Env as GameEnv,
  type GameRecord,
  type Member,
  type Room,
} from '@sus/engine';
import { isDeviceId, saveRecord, statsReady, uploadsToday, UPLOADS_PER_DAY, type StatsEnv } from './stats';

type AnyRoom = Room | quest.QuestRoom | words.WordsRoom | grid.GridRoom | mystery.MysteryRoom;
type GameId = 'mafia' | 'quest' | 'words' | 'grid' | 'mystery';
const GAME_IDS: readonly GameId[] = ['mafia', 'quest', 'words', 'grid', 'mystery'];

const isQuest = (room: AnyRoom): room is quest.QuestRoom => 'kind' in room && room.kind === 'quest';
const isWords = (room: AnyRoom): room is words.WordsRoom => 'kind' in room && room.kind === 'words';
const isGrid = (room: AnyRoom): room is grid.GridRoom => 'kind' in room && room.kind === 'grid';
const isMystery = (room: AnyRoom): room is mystery.MysteryRoom => 'kind' in room && room.kind === 'mystery';
const gameOf = (room: AnyRoom): GameId => (isQuest(room) ? 'quest' : isWords(room) ? 'words' : isGrid(room) ? 'grid' : isMystery(room) ? 'mystery' : 'mafia');
/** Whether a game is between games, so the host can switch: a murder mystery ends on its scores, the others on 'over'. */
const betweenGames = (room: AnyRoom) => room.phase === 'lobby' || room.phase === (isMystery(room) ? 'scores' : 'over');

/** One interface over every game so the Durable Object stays game-agnostic. */
const games = {
  join: (room: AnyRoom, name: string, env: GameEnv): Member | string =>
    isQuest(room)
      ? quest.joinQuest(room, name, env)
      : isWords(room)
        ? words.joinWords(room, name, env)
        : isGrid(room)
          ? grid.joinGrid(room, name, env)
        : isMystery(room)
          ? mystery.joinMystery(room, name, env)
          : join(room, name, env),
  /** In-game players whose phones are offline: the game is waiting for them, and the host is told. */
  offline: (room: AnyRoom) =>
    isQuest(room) ? quest.questOffline(room) : isWords(room) ? words.wordsOffline(room) : isGrid(room) ? grid.gridOffline(room) : isMystery(room) ? mystery.mysteryOffline(room) : mafiaOffline(room),
  connected: (room: AnyRoom, id: string, on: boolean, now: number) =>
    isQuest(room)
      ? quest.setQuestConnected(room, id, on, now)
      : isWords(room)
        ? words.setWordsConnected(room, id, on, now)
        : isGrid(room)
          ? grid.setGridConnected(room, id, on, now)
        : isMystery(room)
          ? mystery.setMysteryConnected(room, id, on, now)
          : setConnected(room, id, on, now),
  apply: (room: AnyRoom, id: string, cmd: unknown, env: GameEnv) =>
    isQuest(room)
      ? quest.applyQuest(room, id, cmd as quest.QuestCommand, env)
      : isWords(room)
        ? words.applyWords(room, id, cmd as words.WordsCommand, env)
        : isGrid(room)
          ? grid.applyGrid(room, id, cmd as grid.GridCommand, env)
        : isMystery(room)
          ? mystery.applyMystery(room, id, cmd as mystery.MysteryCommand, env)
          : apply(room, id, cmd as Command, env),
  tick: (room: AnyRoom, env: GameEnv) =>
    isQuest(room) ? quest.tickQuest(room, env) : isWords(room) ? words.tickWords(room, env) : isGrid(room) ? grid.tickGrid(room, env) : isMystery(room) ? mystery.tickMystery(room, env) : tick(room, env),
  alarm: (room: AnyRoom) =>
    isQuest(room) ? quest.questNextAlarm(room) : isWords(room) ? words.wordsNextAlarm(room) : isGrid(room) ? grid.gridNextAlarm(room) : isMystery(room) ? mystery.mysteryNextAlarm(room) : nextAlarm(room),
  view: (room: AnyRoom, viewer: string) =>
    isQuest(room)
      ? quest.viewQuest(room, viewer)
      : isWords(room)
        ? words.viewWords(room, viewer)
        : isGrid(room)
          ? grid.viewGrid(room, viewer)
        : isMystery(room)
          ? mystery.viewMystery(room, viewer)
          : viewFor(room, viewer),
};

/** A fresh lobby of the given game holding the room's people, or why they don't fit. */
function roomFor(game: GameId, people: AnyRoom): AnyRoom | string {
  if (game === 'quest') return quest.questRoomWithPeople(people);
  if (game === 'words') return words.wordsRoomWithPeople(people);
  if (game === 'grid') return grid.gridRoomWithPeople(people);
  if (game === 'mystery') return mystery.mysteryRoomWithPeople(people);
  return roomWithPeople(people);
}

interface Env extends StatsEnv {
  ROOMS: DurableObjectNamespace<RoomObject>;
  PAIRS: DurableObjectNamespace<PairObject>;
  /** Where <site>/tv.apk points: the Android TV app's download, set at deploy time. */
  TV_APP_URL?: string;
  ASSETS: Fetcher;
}

/** What each socket is: a player, the TV, or not joined yet. */
interface Attachment {
  playerId: string | null;
  tv: boolean;
  /** The token the player joined or reconnected with; once the game changes it (they left, or were banned), the socket is closed. */
  token?: string;
  /** When this socket last sent anything (phones and TVs ping every 10 seconds). */
  heard?: number;
  /** Closed for going quiet: no longer counted as here. */
  silent?: boolean;
  /** Waiting for the host to let this phone back into a seat (rejoin by name from another phone). */
  ask?: { id: string; seat: string; name: string; replace?: boolean };
}

type ClientMessage =
  | { type: 'join'; name: string; device?: string; phone?: string; test?: boolean }
  /** From phones on an older version: rejoin codes are gone, so it's only answered with how to come back. */
  | { type: 'rejoin'; code: string; device?: string; phone?: string; test?: boolean }
  | { type: 'answerRejoin'; id: string; allow: boolean }
  | { type: 'ping' }
  | { type: 'command'; command: unknown }
  | { type: 'switchGame'; game: GameId }
  | { type: 'roomOptions'; rejoinByName?: boolean };

/** A phone's key for this app: a random ID its browser keeps (see apps/web/src/lib/room.ts). */
const isPhoneKey = (key: unknown): key is string => typeof key === 'string' && /^[0-9a-f-]{16,40}$/i.test(key);
/** Requests to be let back in that can wait for the host at once. */
const MAX_REJOIN_ASKS = 4;
const ROOM_TTL_MS = 24 * 60 * 60 * 1000;
/**
 * A phone that hasn't sent anything for this long has gone (it pings every 10 seconds), even if its socket never
 * closed: a locked phone or a lost signal often drops without a goodbye. Without this it would still count as here,
 * and could be picked to stand in for a host who dropped.
 */
const SILENT_MS = 35_000;

/** On Cloudflare's free plan, every storage call throws this once the day's write allowance is used up. */
const isQuotaError = (e: unknown) => e instanceof Error && /exceeded allowed .* durable objects free tier/i.test(e.message);

/** The daily allowance resets at midnight UTC. */
function quotaResetsAt() {
  const d = new Date();
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
}

const quotaResponse = () => json({ error: 'quota', resetAt: quotaResetsAt() }, 503);
/** A short fingerprint of a string (FNV-1a), to notice when a finished game's steps change. */
function hashOf(text: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(36);
}

const CODE_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });

export class RoomObject extends DurableObject<Env> {
  private room: AnyRoom | null = null;
  /** Set while saves fail on the daily quota: the room keeps running from memory and players are warned. */
  private storageFull = false;

  private gameEnv(): GameEnv {
    return { now: Date.now(), random: Math.random, id: () => crypto.randomUUID() };
  }

  private async load(): Promise<AnyRoom | null> {
    this.room ??= (await this.ctx.storage.get<AnyRoom>('room')) ?? null;
    return this.room;
  }

  private async save({ afterAlarm = false } = {}) {
    if (!this.room) return;
    this.room.tvConnected = this.sockets().some(({ att }) => att.tv);
    const record = this.finishedGame();
    try {
      await this.writeRoom(afterAlarm);
      this.storageFull = false;
    } catch (error) {
      if (!isQuotaError(error)) throw error;
      if (!this.storageFull) console.warn('storage quota used up; room continues from memory', { code: this.room.code });
      this.storageFull = true;
    }
    if (record) this.ctx.waitUntil(saveRecord(this.env, record).catch((error) => console.error('stats not saved', error)));
  }

  /** The record of a game that has just ended, once per ending (a game can end again after the host undoes a step). */
  private finishedGame(): GameRecord | null {
    const room = this.room!;
    // Word-game rounds, grid boards and murder mysteries aren't recorded.
    if (isWords(room) || isGrid(room) || isMystery(room) || room.phase !== 'over') return null;
    // Changes whenever the ending changes, e.g. a host undoes the last vote and it goes the other way.
    const key = `${room.gameId}:${hashOf(JSON.stringify(room.steps))}`;
    // Rooms recorded before the key above existed hold `gameId:stepCount`; treat those as recorded too.
    if (room.recorded === key || room.recorded === `${room.gameId}:${room.steps.length}`) return null;
    // Marked even with stats off, so turning them on later doesn't record old games with the wrong end time.
    room.recorded = key;
    if (!statsReady(this.env)) return null;
    try {
      const meta = { endedAt: Date.now() };
      return isQuest(room) ? questRoomRecord(room, meta) : mafiaRoomRecord(room, meta);
    } catch (error) {
      console.error('stats record failed', error);
      return null;
    }
  }

  private async writeRoom(afterAlarm: boolean) {
    if (!this.room) return;
    await this.ctx.storage.put('room', this.room);
    let due = games.alarm(this.room);
    if (afterAlarm && due !== null && due <= Date.now()) {
      // The alarm just ran and the timer is still overdue, so another alarm can't move it either.
      // Rescheduling would loop forever and burn the storage write quota; drop it and leave a trace instead.
      console.error('room timer stuck after alarm', { code: this.room.code, phase: this.room.phase, due });
      due = null;
    }
    const alarms = [due, this.everyoneGone() ? Date.now() + ROOM_TTL_MS : null].filter((t): t is number => t !== null);
    if (alarms.length) await this.ctx.storage.setAlarm(Math.max(Date.now() + 50, Math.min(...alarms)));
    else await this.ctx.storage.deleteAlarm();
  }

  private sockets() {
    return this.ctx
      .getWebSockets()
      .map((ws) => ({ ws, att: (ws.deserializeAttachment() ?? { playerId: null, tv: false }) as Attachment }))
      .filter(({ att }) => !att.silent);
  }

  /** Closes sockets that have gone quiet, and marks their players as gone. True if anyone's presence changed. */
  private dropSilent(room: AnyRoom): boolean {
    const now = Date.now();
    let changed = false;
    for (const { ws, att } of this.sockets()) {
      if (att.heard === undefined || now - att.heard < SILENT_MS) continue;
      try {
        ws.serializeAttachment({ ...att, silent: true } satisfies Attachment);
        ws.close(4009, 'silent');
      } catch {
        // Already closing.
      }
      changed = true;
      const stillHere = this.sockets().some((s) => s.att.playerId && s.att.playerId === att.playerId && !this.isStale(s.att));
      if (att.playerId && !stillHere) games.connected(room, att.playerId, false, att.heard);
    }
    return changed;
  }

  private everyoneGone() {
    return this.sockets().length === 0;
  }

  /**
   * A player's socket that no longer speaks for them: they were removed from the room (out of the lobby), or their
   * seat's token was replaced (they left the game, or were banned). Same for every game.
   */
  private isStale(att: Attachment) {
    if (!att.playerId || !this.room) return false;
    const member = this.room.members.find((m) => m.id === att.playerId);
    return !member || (att.token !== undefined && member.token !== att.token);
  }

  /** Closes stale sockets; the phone reconnects with its old token and is asked to join again (or told it's banned). */
  private closeStale() {
    for (const { ws, att } of this.sockets()) {
      if (!this.isStale(att)) continue;
      try {
        if (!this.room!.members.some((m) => m.id === att.playerId)) {
          ws.send(JSON.stringify({ type: 'error', message: "You're no longer in this room. Join again to come back." }));
        }
        ws.close(4004, 'removed');
      } catch {
        // Already closing.
      }
    }
  }

  private broadcast() {
    if (!this.room) return;
    this.closeStale();
    for (const { ws, att } of this.sockets()) {
      if ((!att.playerId && !att.tv) || this.isStale(att)) continue;
      try {
        ws.send(JSON.stringify(this.viewMessage(att)));
      } catch (error) {
        // A closed socket is cleaned up by webSocketClose; anything else is a bug worth seeing in the logs.
        if (!(error instanceof TypeError)) console.error('broadcast failed', error);
      }
    }
  }

  /**
   * Puts a phone into a player's seat (rejoin by name): it shares the seat's token, so the player's own phone, if it
   * comes back, still works too.
   */
  private seat(ws: WebSocket, att: Attachment, seatId: string) {
    const member = this.room!.members.find((m) => m.id === seatId)!;
    ws.serializeAttachment({ playerId: member.id, tv: false, token: member.token, heard: att.heard } satisfies Attachment);
    games.connected(this.room!, member.id, true, Date.now());
    ws.send(JSON.stringify({ type: 'joined', token: member.token }));
  }

  /** Withdraws a phone's request to be let back in (a newer one for the same seat replaced it). */
  private dropAsk(ws: WebSocket, att: Attachment) {
    ws.serializeAttachment({ ...att, ask: undefined } satisfies Attachment);
    ws.send(JSON.stringify({ type: 'error', message: 'Another phone asked for that seat after you.' }));
    ws.send(JSON.stringify({ type: 'askDone' }));
  }

  /** Phones asking the host to let them back into a seat, for the host's screen. */
  private requests() {
    return this.sockets().flatMap(({ att }) => (att.ask ? [{ id: att.ask.id, name: att.ask.name, replace: !!att.ask.replace }] : []));
  }

  /**
   * Turns away a phone the host banned: it's told so (its screen says it can't join) and its socket is closed. A name
   * that someone banned had is only refused, so a different person who happens to type it can pick another.
   */
  private turnAway(ws: WebSocket, viaName: boolean) {
    if (viaName) {
      ws.send(JSON.stringify({ type: 'error', message: 'The host has banned that name from this room.' }));
      return;
    }
    ws.send(JSON.stringify({ type: 'banned', message: BANNED_MESSAGE }));
    ws.close(4005, 'banned');
  }

  private viewMessage(att: Attachment) {
    const room = this.room!;
    const host = !!att.playerId && att.playerId === room.hostId;
    return {
      type: 'view',
      now: Date.now(),
      view: games.view(room, att.tv ? 'tv' : att.playerId!),
      // For the host: phones asking to be let back in, in-game players whose phones are offline, and who is banned.
      options: { rejoinByName: room.rejoinByName !== false, ...(host ? { requests: this.requests(), offline: games.offline(room), banned: bannedList(room) } : {}) },
      storageFullUntil: this.storageFull ? quotaResetsAt() : null,
    };
  }

  private async commit() {
    await this.save();
    this.broadcast();
  }

  async fetch(request: Request): Promise<Response> {
    try {
      return await this.handle(request);
    } catch (error) {
      if (!isQuotaError(error)) throw error;
      // The room couldn't even be read, so there is nothing to keep running; tell the client plainly.
      if (request.headers.get('Upgrade') !== 'websocket') return quotaResponse();
      const pair = new WebSocketPair();
      pair[1].accept();
      pair[1].send(JSON.stringify({ type: 'quota', resetAt: quotaResetsAt() }));
      pair[1].close(4003, 'storage quota');
      return new Response(null, { status: 101, webSocket: pair[0] });
    }
  }

  private async handle(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/init') {
      if (await this.load()) return json({ error: 'exists' }, 409);
      const { code, game, skin } = (await request.json()) as { code: string; game?: string; skin?: quest.QuestSkinId };
      this.room =
        game === 'quest'
          ? quest.createQuestRoom(code, Date.now(), skin)
          : game === 'words'
            ? words.createWordsRoom(code, Date.now())
            : game === 'grid'
              ? grid.createGridRoom(code, Date.now())
            : game === 'mystery'
              ? mystery.createMysteryRoom(code, Date.now())
              : createRoom(code, Date.now());
      await this.save();
      if (this.storageFull) {
        // A brand-new room living only in memory would vanish the moment its last phone dropped.
        this.room = null;
        return quotaResponse();
      }
      return json({ code });
    }

    const room = await this.load();
    if (!room) return json({ error: 'No room with that code' }, 404);
    // Catch up on any timer whose alarm was missed, so activity alone keeps a room moving.
    games.tick(room, this.gameEnv());

    if (request.headers.get('Upgrade') !== 'websocket') {
      return json({ code: room.code, game: gameOf(room), phase: room.phase, players: room.members.length });
    }

    const pair = new WebSocketPair();
    const [client, server] = [pair[0], pair[1]];
    const token = url.searchParams.get('token');
    const member = token ? room.members.find((m) => m.token === token) : undefined;
    const att: Attachment = { playerId: member?.id ?? null, tv: url.searchParams.get('tv') === '1', token: member?.token, heard: Date.now() };
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment(att);

    // A banned player's phone coming back with the token it had.
    if (!member && token && banFor(room, { token })) {
      this.turnAway(server, false);
      return new Response(null, { status: 101, webSocket: client });
    }
    if (member) games.connected(room, member.id, true, Date.now());
    if (att.tv || member) {
      await this.commit();
    } else {
      server.send(JSON.stringify({ type: 'needJoin', phase: room.phase }));
      await this.save();
    }
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer) {
    try {
      await this.handleMessage(ws, raw);
    } catch (error) {
      if (isQuotaError(error)) {
        ws.send(JSON.stringify({ type: 'quota', resetAt: quotaResetsAt() }));
        ws.close(4003, 'storage quota');
        return;
      }
      console.error('message failed', error);
      ws.send(JSON.stringify({ type: 'error', message: 'Something went wrong on the server. Try that again.' }));
    }
  }

  private async handleMessage(ws: WebSocket, raw: string | ArrayBuffer) {
    const room = await this.load();
    if (!room || typeof raw !== 'string') return;
    let msg: ClientMessage;
    try {
      msg = JSON.parse(raw) as ClientMessage;
    } catch {
      return;
    }
    const att = (ws.deserializeAttachment() ?? { playerId: null, tv: false }) as Attachment;
    const env = this.gameEnv();
    // A removed player's phone may send a message or two before its socket closes; none of them count.
    if (this.isStale(att)) {
      ws.close(4004, 'removed');
      return;
    }
    if (att.silent) return;
    att.heard = Date.now();
    ws.serializeAttachment(att);
    const before = msg.type === 'ping' ? JSON.stringify(room) : '';
    this.dropSilent(room);
    if (msg.type === 'ping') {
      // Pings double as a safety net for missed alarms: catch up on overdue timers and tell everyone if anything moved.
      games.tick(room, env);
      if (JSON.stringify(room) !== before) return this.commit();
      if (att.playerId || att.tv) ws.send(JSON.stringify(this.viewMessage(att)));
      else ws.send(JSON.stringify({ type: 'pong' }));
      return;
    }
    games.tick(room, env);
    const fail = (message: string) => ws.send(JSON.stringify({ type: 'error', message }));

    if (msg.type === 'rejoin') return fail('Rejoin codes are no longer used: type your name to come back.');

    // Nobody the host banned gets in: not by name, from their phone, with their stats device, or with an old token.
    if (msg.type === 'join') {
      const ban = banFor(room, { phone: msg.phone, device: msg.device, token: att.token });
      if (ban) return this.turnAway(ws, false);
      if (banFor(room, { name: String(msg.name ?? '') })) return this.turnAway(ws, true);
    }

    // Rejoin by name: joining with a name already in the room is that player coming back. From the same phone (its
    // browser's key matches) they go straight back into their seat; from another phone the host is asked first, so
    // nobody can take a seat (and see its role) just by typing a name. A player out of this game (taken out, or left)
    // comes back to watch it, and is in the next one.
    if (msg.type === 'join' && room.rejoinByName !== false) {
      const name = String(msg.name ?? '').trim().toLowerCase();
      const seat = room.members.find((m) => m.name.toLowerCase() === name);
      if (seat) {
        if (seat.out === 'banned') return this.turnAway(ws, true);
        if (!isPhoneKey(msg.phone) || seat.phone !== msg.phone) {
          // A seat whose player is here can only be taken over as a replacement: the host is told they're here, and
          // if they allow it, the player's current phone is signed out.
          const replace = seat.connected && !seat.absent;
          // One request per seat (a newer one replaces it), and only a few at a time, so the host's screen can't be flooded.
          const asks = this.sockets().filter((s) => s.att.ask);
          for (const s of asks.filter((x) => x.att.ask!.seat === seat.id)) this.dropAsk(s.ws, s.att);
          if (this.sockets().filter((s) => s.att.ask).length >= MAX_REJOIN_ASKS) return fail('The host has too many requests waiting. Try again in a moment.');
          ws.serializeAttachment({ ...att, ask: { id: crypto.randomUUID(), seat: seat.id, name: seat.name, ...(replace ? { replace: true } : {}) } } satisfies Attachment);
          ws.send(JSON.stringify({ type: 'asking', name: seat.name }));
          this.broadcast();
          return;
        }
        this.seat(ws, att, seat.id);
        return this.commit();
      }
    }

    if (msg.type === 'join') {
      const result = games.join(room, msg.name, env);
      if (typeof result === 'string') return fail(result);
      // A random ID from the phone, so the same phone can be recognised across games in the stats.
      if (statsReady(this.env) && isDeviceId(msg.device)) result.device = msg.device;
      if (isPhoneKey(msg.phone)) result.phone = msg.phone;
      if (msg.test === true) result.test = true;
      ws.serializeAttachment({ playerId: result.id, tv: false, token: result.token, heard: att.heard } satisfies Attachment);
      ws.send(JSON.stringify({ type: 'joined', token: result.token }));
      return this.commit();
    }

    if (!att.playerId) return fail('Join the room first');

    if (msg.type === 'roomOptions') {
      if (att.playerId !== room.hostId) return fail('Only the host can change that');
      if (typeof msg.rejoinByName !== 'boolean' || msg.rejoinByName === (room.rejoinByName !== false)) return;
      room.rejoinByName = msg.rejoinByName;
      return this.commit();
    }

    if (msg.type === 'answerRejoin') {
      if (att.playerId !== room.hostId) return fail('Only the host can let someone back in');
      if (typeof msg.id !== 'string') return;
      const asker = this.sockets().find((s) => s.att.ask?.id === msg.id);
      if (!asker) return;
      const { seat, replace } = asker.att.ask!;
      const member = room.members.find((m) => m.id === seat);
      // A seat whose player has since been banned can't be let back into, even by the host.
      if (msg.allow !== true || !member || member.out === 'banned' || banFor(room, { name: member.name })) {
        asker.ws.serializeAttachment({ ...asker.att, ask: undefined } satisfies Attachment);
        asker.ws.send(JSON.stringify({ type: 'error', message: "The host didn't let you back in." }));
        asker.ws.send(JSON.stringify({ type: 'askDone' }));
        this.broadcast();
        return;
      }
      // A replacement takes the seat over: the seat gets a new token, so the player's old phone is signed out.
      if (replace) member.token = crypto.randomUUID();
      this.seat(asker.ws, asker.att, seat);
      return this.commit();
    }

    if (msg.type === 'switchGame') {
      // One room for the whole evening: the host swaps games between rounds and nobody has to rejoin.
      if (att.playerId !== room.hostId) return fail('Only the host can change the game');
      if (!betweenGames(room)) return fail('Finish this game first');
      if (!GAME_IDS.includes(msg.game)) return fail('Unknown game');
      if (msg.game === gameOf(room)) return;
      const next = roomFor(msg.game, room);
      if (typeof next === 'string') return fail(next);
      this.room = next;
      await this.save();
      // Every screen reloads into the other game's layout; their saved tokens bring them straight back in.
      for (const { ws: socket } of this.sockets()) socket.send(JSON.stringify({ type: 'gameChanged' }));
      return;
    }
    const error = games.apply(room, att.playerId, msg.command, env);
    if (error) fail(error);
    await this.commit();
  }

  async webSocketClose(ws: WebSocket) {
    await this.disconnect(ws);
  }

  async webSocketError(ws: WebSocket) {
    await this.disconnect(ws);
  }

  private async disconnect(ws: WebSocket) {
    const room = await this.load().catch((error) => {
      if (isQuotaError(error)) return null;
      throw error;
    });
    if (!room) return;
    const att = (ws.deserializeAttachment() ?? { playerId: null, tv: false }) as Attachment;
    // Closed here for going quiet: already counted as gone, when it went quiet.
    if (att.silent) return;
    const stillOpen = this.sockets().some((s) => s.ws !== ws && s.att.playerId && s.att.playerId === att.playerId && !this.isStale(s.att));
    if (att.playerId && !stillOpen) games.connected(room, att.playerId, false, Date.now());
    await this.commit();
  }

  async alarm() {
    try {
      await this.runAlarm();
    } catch (error) {
      // Throwing would make Cloudflare retry the alarm, which only fails again until the quota resets.
      // Connected phones keep timers moving through their pings meanwhile.
      if (!isQuotaError(error)) throw error;
      console.warn('alarm skipped: storage quota used up');
    }
  }

  private async runAlarm() {
    const room = await this.load();
    if (!room) return;
    if (this.everyoneGone() && Math.max(room.createdAt, ...room.members.map((m) => m.lastSeen)) + ROOM_TTL_MS <= Date.now()) {
      await this.ctx.storage.deleteAll();
      this.room = null;
      return;
    }
    this.dropSilent(room);
    games.tick(room, this.gameEnv());
    await this.save({ afterAlarm: true });
    this.broadcast();
  }
}

/**
 * Lets a TV join a room without typing an address: the TV shows a short code and waits here on a
 * socket, and the host's phone sends the room code to it. Nothing is stored.
 */
export class PairObject extends DurableObject<Env> {
  /**
   * The room this TV was sent to. Whoever claims the code first decides it; anyone scanning the TV's code
   * afterwards (or at the same moment) is pointed at the same room. Memory only: it only needs to last
   * while people are gathering.
   */
  private linked: string | null = null;

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get('Upgrade') === 'websocket') {
      const pair = new WebSocketPair();
      if (this.ctx.getWebSockets().length) {
        // Another TV is already showing this code; it picks a fresh one.
        pair[1].accept();
        pair[1].send(JSON.stringify({ type: 'taken' }));
        pair[1].close(4009, 'code taken');
      } else {
        this.linked = null;
        this.ctx.acceptWebSocket(pair[1]);
      }
      return new Response(null, { status: 101, webSocket: pair[0] });
    }

    if (request.method === 'GET') {
      if (this.linked) return json({ room: this.linked });
      return this.ctx.getWebSockets().length ? json({ room: null }) : json({ error: 'No TV is showing that code' }, 404);
    }

    const { room } = (await request.json().catch(() => ({}))) as { room?: string };
    if (!room || !/^[A-Z]{4}$/.test(room)) return json({ error: 'Bad room code' }, 400);
    // No await between this check and the claim below, so two phones can't both win.
    if (this.linked) return json({ room: this.linked });
    const tvs = this.ctx.getWebSockets();
    if (!tvs.length) return json({ error: 'No TV is showing that code' }, 404);
    this.linked = room;
    for (const ws of tvs) ws.send(JSON.stringify({ type: 'paired', room }));
    return json({ room });
  }

  webSocketMessage(ws: WebSocket, message: string | ArrayBuffer) {
    if (message === 'ping') ws.send('pong');
  }
}

function newCode() {
  return Array.from({ length: 4 }, () => CODE_LETTERS[Math.floor(Math.random() * CODE_LETTERS.length)]).join('');
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/rooms' && request.method === 'POST') {
      const options = (await request.json().catch(() => ({}))) as { game?: string; skin?: string };
      for (let attempt = 0; attempt < 8; attempt++) {
        const code = newCode();
        const stub = env.ROOMS.get(env.ROOMS.idFromName(code));
        const res = await stub.fetch('https://room/init', { method: 'POST', body: JSON.stringify({ ...options, code }) });
        if (res.ok) return json({ code });
        if (res.status === 503) return res;
      }
      return json({ error: 'Could not create a room, try again' }, 503);
    }

    if (url.pathname === '/api/stats' && request.method === 'GET') return json({ enabled: statsReady(env) });

    if (url.pathname === '/api/stats/games' && request.method === 'POST') {
      // A one-phone game, sent by the phone once it ends. Silent either way: the phone doesn't retry on errors.
      if (!statsReady(env)) return new Response(null, { status: 204 });
      // Refuse big bodies before reading them when the size is declared; a game is a few kilobytes.
      const declared = request.headers.get('content-length');
      if (declared && Number(declared) > 100_000) return json({ error: 'Too big' }, 413);
      const body = await request.text();
      if (body.length > 100_000) return json({ error: 'Too big' }, 413);
      let upload: unknown;
      try {
        upload = JSON.parse(body);
      } catch {
        return json({ error: 'Bad upload' }, 400);
      }
      const record = trackerRecord(upload, Date.now());
      if (typeof record === 'string') return json({ error: record }, 400);
      // Checked only for valid games, so junk costs no database reads. Past the cap, quietly drop.
      if ((await uploadsToday(env.STATS)) >= UPLOADS_PER_DAY) return new Response(null, { status: 204 });
      // An upload may replace an earlier upload of the same game (the host edited its ending), never a room's game.
      const existing = await env.STATS.prepare('SELECT source FROM games WHERE id = ?').bind(record.id).first<{ source: string }>();
      if (existing && existing.source !== 'tracker') return json({ error: 'Bad id' }, 400);
      const device = (upload as { device?: unknown }).device;
      await saveRecord(env, record, isDeviceId(device) ? device : null).catch((error) => console.error('stats not saved', error));
      return new Response(null, { status: 204 });
    }

    if (url.pathname === '/tv.apk') {
      if (!env.TV_APP_URL) return new Response('The TV app is not published for this site.', { status: 404 });
      return Response.redirect(env.TV_APP_URL, 302);
    }

    const pairing = url.pathname.match(/^\/api\/pair\/(\d{4})(\/ws)?$/);
    if (pairing) {
      const stub = env.PAIRS.get(env.PAIRS.idFromName(pairing[1]!));
      return stub.fetch(new Request('https://pair/', request));
    }

    const match = url.pathname.match(/^\/api\/rooms\/([A-Za-z]{4})(\/ws)?$/);
    if (match) {
      const code = match[1]!.toUpperCase();
      const stub = env.ROOMS.get(env.ROOMS.idFromName(code));
      return stub.fetch(new Request(`https://room/${code}${url.search}`, request));
    }

    if (url.pathname.startsWith('/api/')) return json({ error: 'Not found' }, 404);
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
