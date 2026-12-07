// Dummy players for test rooms of the murder mystery (see `core/bots.ts`). A dummy is Ready at the briefing, accuses a
// random character, and reports a random share of its own goals and secrets. Everything else is talk at the party, so
// `advance` is the host's Next for the stage the room is on, and the act clock is only a gentle reminder.
import type { JumpTarget, GameBot } from '../core/bots';
import type { Env } from '../mafia/online';
import { STORIES } from './stories';
import { DETECTIVE, stageOf, storyById, type MysteryCommand, type MysteryPhase, type MysteryRoom } from './online';
import type { Story } from './story';

const PHASES: MysteryPhase[] = ['lobby', 'briefing', 'intro', 'act', 'accusation', 'report', 'reveal', 'scores'];
/** Where the room is, in order: each phase, with the acts in order within theirs. */
const rank = (phase: MysteryPhase, act = 0) => PHASES.indexOf(phase) * 10 + (phase === 'act' ? act : 0);
const rankOf = (room: MysteryRoom) => rank(room.phase, room.act);

/** The points a host can jump to, by key: each act, then the accusation, the report, the reveal and the scores. */
const POINTS: { key: string; label: string; rank: number }[] = [
  ...[1, 2, 3].map((act) => ({ key: `act:${act}`, label: `Act ${act}`, rank: rank('act', act) })),
  { key: 'accusation', label: 'Accusation', rank: rank('accusation') },
  { key: 'report', label: 'Report', rank: rank('report') },
  { key: 'reveal', label: 'Reveal', rank: rank('reveal') },
  { key: 'scores', label: 'Scores', rank: rank('scores') },
];

const pick = <T>(items: readonly T[], random: () => number): T | undefined => items[Math.floor(random() * items.length)];
/** Each item, kept with even odds. */
const some = <T>(items: readonly T[], random: () => number) => items.filter(() => random() < 0.5);

/** The bot for rooms whose stories come from `library` (the real stories unless a test brings its own). */
export function mysteryBotFor(library: readonly Story[]): GameBot<MysteryRoom, MysteryCommand> {
  return {
    move(room: MysteryRoom, playerId: string, env: Env): MysteryCommand | null {
      const me = room.members.find((m) => m.id === playerId);
      const part = room.casting[playerId];
      // Out of the story (taken out, watching, or a host who only narrates): nothing to do.
      if (!me || me.absent || part === undefined || room.dropped?.includes(playerId)) return null;
      switch (room.phase) {
        case 'briefing':
          return room.ready.includes(playerId) ? null : { type: 'ready', ready: true };
        case 'accusation': {
          if (room.accusations[playerId]) return null;
          // Any character in the story, killer included, but never their own.
          const suspects = [...new Set(Object.values(room.casting))].filter((c) => c !== DETECTIVE && c !== part);
          const target = pick(suspects, env.random);
          return target === undefined ? null : { type: 'accuse', target };
        }
        case 'report': {
          if (part === DETECTIVE || room.reports[playerId]?.done) return null;
          const character = storyById(room.settings.story, library)?.characters.find((c) => c.id === part);
          if (!character) return null;
          return {
            type: 'report',
            goals: some(character.goals, env.random).map((g) => g.id),
            secrets: some(character.secrets, env.random).map((s) => s.id),
            done: true,
          };
        }
        default:
          return null;
      }
    },

    advance(room: MysteryRoom): MysteryCommand | null {
      // Lobby: starting is the host's choice. Scores: the story is over.
      if (room.phase === 'lobby' || room.phase === 'scores' || !storyById(room.settings.story, library)) return null;
      return { type: 'admin', action: { kind: 'next', from: stageOf(room) } };
    },

    skipTimer(room: MysteryRoom, env: Env) {
      // The act clock only reminds; ending it shows the act's time as up, and nothing moves on by itself.
      const length = room.settings.actMinutes * 60_000;
      if (room.phase !== 'act' || room.actStartedAt === null || length <= 0) return;
      room.actStartedAt = Math.min(room.actStartedAt, env.now - length);
    },

    targets(room: MysteryRoom): JumpTarget[] {
      if (room.phase === 'lobby' || !room.gameId) return [];
      const here = rankOf(room);
      return POINTS.filter((p) => p.rank > here).map((p) => ({ id: `${p.key}@${room.gameId}`, label: p.label }));
    },

    reached(room: MysteryRoom, target: string): boolean {
      const at = target.lastIndexOf('@');
      const point = POINTS.find((p) => p.key === target.slice(0, at));
      // A target from another playthrough (the host started a new story since) is behind us.
      if (!point || room.phase === 'lobby' || room.gameId !== target.slice(at + 1)) return true;
      return rankOf(room) >= point.rank;
    },
  };
}

export const mysteryBot = mysteryBotFor(STORIES);
