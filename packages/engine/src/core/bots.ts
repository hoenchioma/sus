// Test rooms: dummy players and the host's test controls. Each game supplies a GameBot; the server runs them.
import type { Env } from '../mafia/online';

/** A point in a game the host of a test room can jump to. */
export interface JumpTarget {
  id: string;
  label: string;
}

export interface GameBot<R, C> {
  /**
   * A legal move, chosen at random (`env.random`), that this player owes or may make right now, or null when they
   * have nothing to do. Never a host-only (admin) action. Used for dummies, and for everyone during a jump.
   */
  move(room: R, playerId: string, env: Env): C | null;
  /**
   * What the host would press to move the game on when nobody owes a move (skip waiting, Next, continue), as a
   * command the server applies as the host; null when there's nothing to press.
   */
  advance(room: R, env: Env): C | null;
  /** Ends the current countdown now, if there is one (the server ticks the room afterwards). */
  skipTimer(room: R, env: Env): void;
  /** The points the host can jump to from where the room is now (only ones still ahead). */
  targets(room: R): JumpTarget[];
  /** Whether the room has reached (or passed) that point. */
  reached(room: R, target: string): boolean;
}
