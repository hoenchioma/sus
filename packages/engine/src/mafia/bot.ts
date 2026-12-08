// Dummy players for Mafia/Werewolf test rooms: random legal moves for every phase, quick and narrated nights alike.
import type { GameBot, JumpTarget } from '../core/bots';
import { rulesOf, voteInfo } from './game';
import { holdersOf, nightPrompts, targetProblem } from './night';
import { gameState, type Command, type Env, type Room } from './online';
import { teamOf } from './roles';
import type { PlayerId, State } from './types';

const pick = <T>(items: T[], random: () => number): T | undefined => items[Math.floor(random() * items.length)];

/**
 * The game state after the room's steps, remembered per steps list and length: a jump asks every player for a move many
 * times between two steps, and replaying the game for each would be slow. Callers must not change it.
 */
const replays = new WeakMap<Room['steps'], { length: number; setup: Room['setup']; state: State | null }>();
function replayed(room: Room): State | null {
  const known = replays.get(room.steps);
  if (known && known.length === room.steps.length && known.setup === room.setup) return known.state;
  const state = gameState(room);
  replays.set(room.steps, { length: room.steps.length, setup: room.setup, state });
  return state;
}

/** The game as it stands now, with players taken out during this phase already counted as dead (as `apply` sees it). */
function liveState(room: Room): State | null {
  const state = replayed(room);
  if (!state || !Object.keys(room.pendingAdjust).length) return state;
  const live = structuredClone(state);
  for (const [id, alive] of Object.entries(room.pendingAdjust)) live.alive[id] = alive;
  return live;
}

function nightMove(room: Room, id: PlayerId, state: State, env: Env): Command | null {
  const night = room.night!;
  const setup = room.setup!;
  if (!state.alive[id]) {
    // A ghost makes its guesses (the "Ghost guesses" rule) at a random living player.
    const index = (night.cards[id] ?? []).findIndex((c) => c.ghost && c.target === undefined);
    const target = pick(setup.players.map((p) => p.id).filter((p) => state.alive[p]), env.random);
    return index >= 0 && target ? { type: 'pick', card: index, target } : null;
  }
  if (night.stage === 'ready') return night.ready.includes(id) ? null : { type: 'ready' };
  if (night.stage !== 'awake') return null;
  const narrated = room.settings.nightStyle === 'narrated';
  const entry = night.queue[night.current];
  // In a narrated night only the role that's awake acts (a role called for nobody just waits out its timer).
  if (narrated && (!entry || entry.fake || !holdersOf(setup, entry.key).includes(id))) return null;
  const cards = night.cards[id] ?? [];
  const open = (i: number) => cards[i]!.target === undefined;
  let index = cards.findIndex((c, i) => open(i) && (!narrated || c.key === entry!.key));
  if (index < 0) index = cards.findIndex((_, i) => open(i));
  if (index < 0) return narrated && !night.done.includes(id) ? { type: 'done' } : null;

  const card = cards[index]!;
  const living = setup.players.map((p) => p.id).filter((p) => state.alive[p]);
  let options: PlayerId[];
  if (card.kind === 'action' && card.key) {
    const key = card.key;
    const rules = rulesOf(setup);
    // A power that can't be used tonight (no kills on night 1, a one-shot already used) answers "no action".
    if (nightPrompts(setup, state, night.number, rules).find((p) => p.key === key)?.disabled) return { type: 'pick', card: index, target: null };
    options = living.filter((t) => {
      if ((key === 'mafia' || key === 'roleblocker') && teamOf(setup.roles[t]!) === 'mafia') return false;
      return key === 'mafia' || !targetProblem(setup, state, key, t, rules);
    });
  } else {
    options = living.filter((t) => t !== id);
  }
  return { type: 'pick', card: index, target: pick(options, env.random) ?? null };
}

function dayMove(room: Room, id: PlayerId, live: State, env: Env): Command | null {
  const day = room.day!;
  if (day.stage !== 'vote' && day.stage !== 'runoff') return null;
  const setup = room.setup!;
  const state = structuredClone(live);
  if (day.mayorRevealed) state.mayorRevealed = true;
  const info = voteInfo(setup, state, rulesOf(setup));
  const living = setup.players.map((p) => p.id).filter((p) => state.alive[p]);
  const options = (day.stage === 'runoff' ? day.candidates.filter((c) => state.alive[c]) : living).filter((t) => t !== id);
  if (state.alive[id]) {
    if (!info.voters.includes(id) || day.votes[id] !== undefined) return null;
    // The Mayor sometimes shows their card before voting (it's optional, so not every game).
    if (setup.roles[id] === 'mayor' && !state.mayorRevealed && env.random() < 0.3) return { type: 'revealMayor' };
    const target = env.random() < 0.1 ? undefined : pick(options, env.random);
    return { type: 'vote', target: target ?? 'skip' };
  }
  // A ghost with its one vote left uses it.
  if (!info.ghostsAvailable.includes(id) || day.ghostsUsed.includes(id) || day.ghostVotes[id] !== undefined) return null;
  const target = pick(options, env.random);
  return target ? { type: 'vote', target } : null;
}

/** Where the room is: the role reveal is 0, night N is 2N - 1, day N is 2N, and the end is past everything. */
function position(room: Room): number {
  if (room.phase === 'over') return Infinity;
  if (room.phase === 'reveal') return 0;
  if (room.phase === 'night' && room.night) return 2 * room.night.number - 1;
  if (room.phase === 'day' && room.day) return 2 * room.day.number;
  return -1;
}

function positionOf(target: string): number | null {
  if (target === 'over') return Infinity;
  const match = /^(night|day):(\d+)$/.exec(target);
  if (!match) return null;
  const n = Number(match[2]);
  return match[1] === 'night' ? 2 * n - 1 : 2 * n;
}

export const mafiaBot: GameBot<Room, Command> = {
  move(room, playerId, env) {
    const member = room.members.find((m) => m.id === playerId);
    const setup = room.setup;
    if (!member || member.absent || !setup || setup.roles[playerId] === undefined) return null;
    if (room.phase === 'reveal') return room.revealed.includes(playerId) ? null : { type: 'seenRole' };
    const state = liveState(room);
    if (!state) return null;
    if (room.phase === 'night' && room.night) return nightMove(room, playerId, state, env);
    if (room.phase === 'day' && room.day) return dayMove(room, playerId, state, env);
    return null;
  },

  advance(room, env) {
    const skip: Command = { type: 'admin', action: { kind: 'skip' } };
    if (room.phase === 'reveal') return skip;
    if (room.phase === 'night' && room.night) {
      const night = room.night;
      if (night.stage === 'ready') return skip;
      // Night falling (`dusk`), a role going back to sleep and the quick night's pause all end with their timer.
      if (night.stage !== 'awake') return null;
      if (room.settings.nightStyle === 'quick') return skip;
      // A role called for nobody sleeps when its timer ends.
      const entry = night.queue[night.current];
      return entry && !entry.fake && room.deadline === null ? skip : null;
    }
    if (room.phase === 'day' && room.day) {
      const day = room.day;
      if (day.stage === 'discussion' || day.stage === 'result') return { type: 'admin', action: { kind: 'continue' } };
      if (day.stage === 'vote' || day.stage === 'runoff') return skip;
      if (day.stage === 'hostPick') return { type: 'admin', action: { kind: 'hostPick', player: pick(day.candidates, env.random) ?? null } };
    }
    return null;
  },

  skipTimer(room, env) {
    if (room.deadline !== null) room.deadline = env.now;
  },

  targets(room) {
    const here = position(room);
    if (here < 0 || here === Infinity) return [];
    const out: JumpTarget[] = [];
    for (let p = here + 1; p <= here + 4; p++) {
      const n = Math.ceil(p / 2);
      out.push(p % 2 ? { id: `night:${n}`, label: `Night ${n}` } : { id: `day:${n}`, label: `Day ${n}` });
    }
    out.push({ id: 'over', label: 'Game over' });
    return out;
  },

  reached(room, target) {
    const goal = positionOf(target);
    return goal !== null && position(room) >= goal;
  },
};
