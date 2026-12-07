// Dummy players for Polashi/Avalon test rooms: random legal proposals, votes, cards (the evil side may betray), Spy
// checks and the last guess.
import type { GameBot, JumpTarget } from '../core/bots';
import { questRoomState, type QuestCommand, type QuestRoom } from './online';
import { sideOf } from './roles';
import { setupTeams } from './tables';
import type { PlayerId, QuestState } from './game';

const pick = <T>(items: T[], random: () => number): T | undefined => items[Math.floor(random() * items.length)];

function shuffled<T>(items: T[], random: () => number) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

const bnDigits = (n: number) => String(n).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]!);
const isPaused = (room: QuestRoom) => room.paused ?? room.pausedRemaining !== null;

/** Who may make the last guess: the Assassin, or anyone on the evil side when the Assassin is out of the game. */
function canGuess(room: QuestRoom, id: PlayerId) {
  const setup = room.setup!;
  const role = setup.roles[id];
  if (!role) return false;
  const assassin = room.members.find((m) => setup.roles[m.id] === 'assassin');
  return role === 'assassin' || ((!assassin || assassin.absent) && sideOf(role) === 'evil');
}

/** Where the room is: the role reveal is 0, chapter N is N, the last guess 6, the end 7. */
function position(room: QuestRoom, state: QuestState | null): number {
  if (room.phase === 'over') return 7;
  if (room.phase === 'reveal') return 0;
  if (room.phase !== 'game' || !state) return -1;
  if (state.phase === 'guess') return 6;
  if (state.phase === 'over') return 7;
  return state.chapter;
}

function positionOf(target: string): number | null {
  if (target === 'over') return 7;
  if (target === 'guess') return 6;
  const match = /^chapter:([1-5])$/.exec(target);
  return match ? Number(match[1]) : null;
}

export const questBot: GameBot<QuestRoom, QuestCommand> = {
  move(room, playerId, env) {
    const member = room.members.find((m) => m.id === playerId);
    const setup = room.setup;
    if (!member || member.absent || !setup || setup.roles[playerId] === undefined) return null;
    if (room.phase === 'reveal') return room.revealed.includes(playerId) ? null : { type: 'seenRole' };
    if (room.phase !== 'game' || isPaused(room)) return null;
    const state = questRoomState(room)!;
    const players = setup.players.map((p) => p.id);
    switch (state.phase) {
      case 'propose': {
        if (state.commander !== playerId) return null;
        const size = setupTeams(setup)[state.chapter - 1]!;
        return { type: 'propose', team: shuffled(players, env.random).slice(0, size) };
      }
      case 'vote':
        // Mostly approving, so games move on; five rejections in a row still happen now and then.
        return room.pendingVotes[playerId] === undefined ? { type: 'vote', approve: env.random() < 0.75 } : null;
      case 'chapter': {
        if (!state.team?.includes(playerId) || room.pendingPlays[playerId] !== undefined) return null;
        const evil = sideOf(setup.roles[playerId]!) === 'evil';
        return { type: 'play', card: evil && env.random() < 0.5 ? 'betray' : 'success' };
      }
      case 'spy': {
        if (state.spy !== playerId) return null;
        const target = pick(players.filter((id) => id !== playerId && !state.pastSpies.includes(id)), env.random);
        return target ? { type: 'spy', target } : null;
      }
      case 'guess': {
        if (!canGuess(room, playerId)) return null;
        const target = pick(players.filter((id) => sideOf(setup.roles[id]!) === 'good'), env.random);
        return target ? { type: 'guess', target } : null;
      }
      default:
        return null;
    }
  },

  advance(room) {
    if (room.phase === 'reveal') return { type: 'admin', action: { kind: 'skip' } };
    if (room.phase !== 'game') return null;
    if (isPaused(room)) return { type: 'admin', action: { kind: 'resume' } };
    // Nobody can move it on (the Commander, Spy or guesser is out of the game, or a vote waits for someone who isn't
    // voting): the app does it for them, as the host's Skip does.
    return questRoomState(room)!.phase === 'over' ? null : { type: 'admin', action: { kind: 'skip' } };
  },

  skipTimer(room, env) {
    // The proposal timer only shows: when it ends nothing happens by itself, and the host decides what's next.
    if (room.deadline !== null && room.deadline > env.now) room.deadline = env.now;
  },

  targets(room) {
    const state = questRoomState(room);
    const here = position(room, state);
    if (here < 0 || here >= 7) return [];
    const avalon = room.settings.skin === 'avalon';
    const out: JumpTarget[] = [];
    for (let c = here + 1; c <= 5; c++) out.push({ id: `chapter:${c}`, label: avalon ? `Quest ${c}` : `Chapter ${c} · অধ্যায় ${bnDigits(c)}` });
    if (here < 6) out.push({ id: 'guess', label: avalon ? "The Assassin's guess" : "Mir Jafar's guess · মীর জাফরের অনুমান" });
    out.push({ id: 'over', label: avalon ? 'Game over' : 'Game over · খেলা শেষ' });
    return out;
  },

  reached(room, target) {
    const goal = positionOf(target);
    return goal !== null && position(room, questRoomState(room)) >= goal;
  },
};
