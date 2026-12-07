// The game-agnostic side of test rooms: dummies taking their turns, the host's "Finish this step" and "Jump to…".
// Each game only supplies a GameBot (see bots.ts); everything here works through it and the game's own apply/tick, so a
// refused move is simply skipped.
import type { GameBot } from './bots';
import type { Env, Member, PlayerId } from '../mafia/online';

/** What the test-room code needs from a game. */
export interface BotGame<R, C> {
  bot: GameBot<R, C>;
  apply(room: R, playerId: PlayerId, cmd: C, env: Env): string | null;
  tick(room: R, env: Env): void;
}

interface People {
  members: Member[];
  hostId: PlayerId | null;
}

/** The most dummies a test room holds. */
export const MAX_DUMMIES = 15;
/** The most moves one "Finish this step" makes. */
export const FINISH_STEP_CAP = 200;
/** The most steps (moves, host presses and ended timers) one "Jump to…" takes. */
export const JUMP_STEP_CAP = 1000;

export const dummiesOf = (room: People) => room.members.filter((m) => m.bot);

/** Dummies with a move to make now, except those in `busy` (a person has their phone open and is playing them). */
export function dummyMoves<R extends People, C>(room: R, game: BotGame<R, C>, env: Env, busy: ReadonlySet<PlayerId> = new Set()) {
  return dummiesOf(room).flatMap((m) => {
    if (m.absent || busy.has(m.id)) return [];
    const cmd = game.bot.move(room, m.id, env);
    return cmd === null ? [] : [{ id: m.id, cmd }];
  });
}

/**
 * One dummy's move, chosen at random among those who have one: what each alarm in a test room does. Says whether a
 * move was made ('none' when no dummy had one, 'refused' when the game turned it down).
 */
export function dummyTurn<R extends People, C>(room: R, game: BotGame<R, C>, env: Env, busy: ReadonlySet<PlayerId> = new Set()): 'moved' | 'refused' | 'none' {
  const moves = dummyMoves(room, game, env, busy);
  const chosen = moves[Math.floor(env.random() * moves.length)];
  if (!chosen) return 'none';
  return game.apply(room, chosen.id, chosen.cmd, env) === null ? 'moved' : 'refused';
}

/**
 * The host's "Finish this step": every dummy who owes a move makes it, again and again until none owes one (each
 * answer can bring the next question, e.g. a second night card). Returns how many moves were made.
 */
export function finishStep<R extends People, C>(
  room: R,
  game: BotGame<R, C>,
  env: Env,
  busy: ReadonlySet<PlayerId> = new Set(),
  cap = FINISH_STEP_CAP,
): number {
  let moves = 0;
  while (moves < cap) {
    const before = JSON.stringify(room);
    // Not a dummy whose phone a person has open: they're playing it.
    const owed = dummyMoves(room, game, env, busy);
    if (!owed.length) break;
    for (const { id } of owed) {
      if (moves >= cap) break;
      // Asked again just before making it: an earlier move this round may have changed what this dummy owes.
      const cmd = game.bot.move(room, id, env);
      if (cmd === null) continue;
      moves++;
      game.apply(room, id, cmd, env);
    }
    if (JSON.stringify(room) === before) break;
  }
  return moves;
}

export interface JumpResult {
  reached: boolean;
  /** Moves, host presses and ended timers taken. */
  steps: number;
}

function shuffled<T>(items: T[], random: () => number) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/**
 * The host's "Jump to…": plays the game forward until `target` is reached. Everyone in the game (dummies and people,
 * the host too) makes a random legal move; when nobody has one, the host presses on (skip, Next, continue); when there
 * is nothing to press, the current timer ends. Stops after `cap` steps, or when nothing moves the game any more.
 */
export function jumpTo<R extends People, C>(room: R, game: BotGame<R, C>, target: string, env: Env, cap = JUMP_STEP_CAP): JumpResult {
  const { bot } = game;
  let steps = 0;
  while (steps < cap) {
    if (bot.reached(room, target)) return { reached: true, steps };
    let before = JSON.stringify(room);

    for (const m of shuffled(room.members, env.random)) {
      if (steps >= cap) break;
      const cmd = bot.move(room, m.id, env);
      if (cmd === null) continue;
      steps++;
      game.apply(room, m.id, cmd, env);
      if (bot.reached(room, target)) return { reached: true, steps };
    }
    let after = JSON.stringify(room);
    if (after !== before) continue;

    const press = room.hostId ? bot.advance(room, env) : null;
    if (press !== null && room.hostId) {
      steps++;
      game.apply(room, room.hostId, press, env);
      after = JSON.stringify(room);
      if (after !== before) continue;
    }

    before = after;
    steps++;
    bot.skipTimer(room, env);
    game.tick(room, env);
    if (JSON.stringify(room) === before) break;
  }
  return { reached: bot.reached(room, target), steps };
}
