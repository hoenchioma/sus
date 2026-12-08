// Games the app no longer has. A room's Durable Object storage outlives a deploy, so a room saved while one of these
// was being played can still be loaded after it is gone; it reopens as a Mafia lobby with the same people, the way
// the host switching games carries them over.
import { roomWithPeople, type Room, type RoomPeople } from '../mafia/online';

/** The murder mystery was removed in December 2026; its rooms were saved with `kind: 'mystery'`. */
const RETIRED_GAMES: readonly string[] = ['mystery'];

/** The TV's entry in `ReopenedRoom.reload`: listed once, whether or not a TV was saved as connected (a TV comes back
 * right after its reload, so more entries would only reload the same TV again). */
export const RELOAD_TV = 'tv';
/** A seat that wasn't carried over (left or kicked while away) is listed by its token: its old screen may still be open. */
export const reloadToken = (token: string) => `token:${token}`;

export interface ReopenedRoom {
  room: Room;
  /**
   * The screens that may still be showing the retired game: the seats carried over (by member ID, dummies left out),
   * the seats left behind (by token), and the TV (`RELOAD_TV`, whether or not one was saved as connected). A
   * copy of the app from before the game was removed can't show a Mafia room on that game's screen, so each of these
   * is asked to reload once (see the server); a screen already on the new app just reloads into the lobby.
   */
  reload: string[];
}

/** Whether a stored room holds a game the app no longer has. */
export const isRetiredRoom = (stored: object) => 'kind' in stored && RETIRED_GAMES.includes(String((stored as { kind: unknown }).kind));

/**
 * A stored room of a retired game, reopened as a Mafia lobby with its people, host, owner, bans, room options and test
 * flag (see `peopleOf`: banned players and anyone out of the game whose phone isn't here are left out, as when the
 * host switches games). Null for any other room, which loads as it is.
 */
export function reopenRetiredRoom(stored: object): ReopenedRoom | null {
  if (!isRetiredRoom(stored)) return null;
  const people = stored as Partial<RoomPeople>;
  const room = roomWithPeople({
    code: String(people.code ?? ''),
    createdAt: Number(people.createdAt ?? 0),
    members: Array.isArray(people.members) ? people.members : [],
    hostId: people.hostId ?? null,
    hostLostAt: people.hostLostAt ?? null,
    ownerId: people.ownerId,
    tvConnected: people.tvConnected === true,
    rejoinByName: people.rejoinByName,
    banned: Array.isArray(people.banned) ? people.banned : undefined,
    ...(people.test === true ? { test: true } : {}),
  });
  const kept = new Set(room.members.map((m) => m.id));
  const before = Array.isArray(people.members) ? people.members : [];
  const leftBehind = before.filter((m) => m && !kept.has(m.id) && typeof m.token === 'string').map((m) => reloadToken(m.token));
  return {
    room,
    reload: [...room.members.filter((m) => !m.bot).map((m) => m.id), ...leftBehind, RELOAD_TV],
  };
}
