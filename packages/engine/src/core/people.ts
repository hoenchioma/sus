// Who may be in a room, shared by every game: taking a player out of the game being played (kicked, left, or
// arrived mid-game), banning, and who is carried into the next game. Each game keeps its own rules for what being out
// means (a Mafia character dies, a Polashi/Avalon seat approves and plays Success, a word-game player sits out); these
// helpers only keep the bookkeeping the same everywhere, so a new game can adopt them as they are.
import type { Env, Member, PlayerId, RoomPeople } from '../mafia/online';

/**
 * Why a member isn't in the game being played (`Member.absent` is set whenever this is):
 * - `kicked`: the host took them out of this game; they are back for the next one.
 * - `left`: they left during this game; coming back to the room, they watch until the next one.
 * - `banned`: the host banned them; they can't come back until unbanned.
 * - `watching`: they arrived after the game started; they are in the next one.
 */
export type OutReason = 'kicked' | 'left' | 'banned' | 'watching';

/** A player the host banned, with everything that could bring them back. */
export interface Ban {
  /** Their member ID when banned; also how the host unbans them. */
  id: PlayerId;
  name: string;
  /** The phone's key for this app, if it sent one. */
  phone?: string;
  /** The phone's stats device ID, if it had one. */
  device?: string;
  /** Every token the seat had: none of them works again. */
  tokens: string[];
  at: number;
}

/** Someone trying to get into a room: any one of these matching a ban keeps them out. */
export interface Arrival {
  name?: string;
  phone?: unknown;
  device?: unknown;
  token?: string | null;
}

const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** The ban that keeps this arrival out, if any. */
export function banFor(room: RoomPeople, who: Arrival): Ban | null {
  for (const ban of room.banned ?? []) {
    if (who.name && sameName(ban.name, who.name)) return ban;
    if (typeof who.phone === 'string' && ban.phone && ban.phone === who.phone) return ban;
    if (typeof who.device === 'string' && ban.device && ban.device === who.device) return ban;
    if (who.token && ban.tokens.includes(who.token)) return ban;
  }
  return null;
}

export const isBanned = (room: RoomPeople, who: Arrival) => banFor(room, who) !== null;

export const BANNED_MESSAGE = "The host has banned you from this room.";

/** Marks a member as out of the game being played. */
export function takeOut(member: Member, reason: OutReason) {
  member.absent = true;
  // Banned stays banned; otherwise the latest reason is the one to show.
  if (member.out !== 'banned') member.out = reason;
}

/**
 * Bans a member: remembers their name, phone, device and token, and changes the seat's token so every phone using it
 * is closed and can't come back with it. The caller takes them out of its game (or out of the lobby) first.
 */
export function banMember(room: RoomPeople, member: Member, env: Env) {
  const existing = (room.banned ?? []).find((b) => b.id === member.id);
  const ban: Ban = existing ?? { id: member.id, name: member.name, tokens: [], at: env.now };
  if (member.phone) ban.phone = member.phone;
  if (member.device) ban.device = member.device;
  if (!ban.tokens.includes(member.token)) ban.tokens.push(member.token);
  if (!existing) room.banned = [...(room.banned ?? []), ban];
  takeOut(member, 'banned');
  member.out = 'banned';
  member.connected = false;
  member.token = env.id();
}

/** Lifts a ban. A member still sitting out this game is then just out of it, and in the next one. */
export function unban(room: RoomPeople, id: PlayerId): boolean {
  const before = room.banned?.length ?? 0;
  room.banned = (room.banned ?? []).filter((b) => b.id !== id);
  const member = room.members.find((m) => m.id === id);
  if (member?.out === 'banned') member.out = 'kicked';
  return room.banned.length !== before;
}

/** A player leaving during a game: out of it, and every phone on their seat is closed (a fresh token). */
export function leaveGame(member: Member, env: Env) {
  takeOut(member, 'left');
  member.connected = false;
  member.token = env.id();
}

/**
 * The members to carry into the next game's lobby: everyone in this game, and anyone out of it (kicked, left,
 * watching) whose phone is here now. Nobody who is banned. Everyone starts the next game in it.
 */
export function nextGameMembers(room: RoomPeople): Member[] {
  const banned = new Set((room.banned ?? []).map((b) => b.id));
  return room.members
    .filter((m) => !banned.has(m.id) && m.out !== 'banned' && (!m.absent || m.connected))
    .map((m) => {
      const next = { ...m, absent: false };
      delete next.out;
      return next;
    });
}

/** Players the game is waiting on whose phones are offline: for the host's notification. */
export interface OfflinePlayer {
  id: PlayerId;
  name: string;
  /** When their phone went: a later drop is a new notification. */
  since: number;
}

export function offlinePlayers(room: RoomPeople, inGame: (m: Member) => boolean): OfflinePlayer[] {
  return room.members
    .filter((m) => !m.connected && !m.absent && !m.bot && m.id !== room.hostId && inGame(m))
    .map((m) => ({ id: m.id, name: m.name, since: m.lastSeen }));
}

/** The host's list of banned players. */
export const bannedList = (room: RoomPeople) => (room.banned ?? []).map((b) => ({ id: b.id, name: b.name }));
