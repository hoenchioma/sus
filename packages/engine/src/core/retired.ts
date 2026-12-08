// Games the app no longer has. A room's Durable Object storage outlives a deploy, so a room saved while one of these
// was being played can still be loaded after it is gone; it reopens as a Mafia lobby with the same people, the way
// the host switching games carries them over.
import { roomWithPeople, type Room, type RoomPeople } from '../mafia/online';

/** The murder mystery was removed in December 2026; its rooms were saved with `kind: 'mystery'`. */
const RETIRED_GAMES: readonly string[] = ['mystery'];

/** The TV's entry in `ReopenedRoom.reload`. */
export const RELOAD_TV = 'tv';

export interface ReopenedRoom {
  room: Room;
  /**
   * The screens that may still be showing the retired game: the seats carried over (by member ID), and the TV
   * (`RELOAD_TV`) if one was connected. A copy of the app from before the game was removed can't show a Mafia room on
   * that game's screen, so each of these is asked to reload once (see the server).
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
  return { room, reload: [...room.members.map((m) => m.id), ...(room.tvConnected ? [RELOAD_TV] : [])] };
}
