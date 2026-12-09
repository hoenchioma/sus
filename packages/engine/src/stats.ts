// Anonymous game records for long-term stats: who played which role, what they did, and who won.
// Players appear by seat number; the server turns each name into a scrambled code before anything is stored.
import type { RuleDef } from './core/rules';
import { balance, setupProblems } from './mafia/balance';
import { phaseOf, replay, roleCounts, rulesOf, winnerOf } from './mafia/game';
import type { Ballot, Prediction, Room, RoomSettings } from './mafia/online';
import { PROMPTS, ROLES, teamOf } from './mafia/roles';
import { RULE_DEFS } from './mafia/rules';
import type { Game, PlayerId, Setup, Step, Winner } from './mafia/types';
import { questBalance } from './quest/balance';
import { questDeck, questRulesOf, replayQuest, type QuestSetup, type QuestStep } from './quest/game';
import type { QuestRoom } from './quest/online';
import type { DeceptionRoom } from './deception/online';
import type { ClocktowerRoom } from './clocktower/online';
import { QUEST_ROLES, sideOf } from './quest/roles';
import { QUEST_RULE_DEFS } from './quest/rules';
import { MAX_QUEST_PLAYERS, MIN_QUEST_PLAYERS, QUEST_SIDES, QUEST_TABLES, setupTeams } from './quest/tables';

/**
 * Bump when the shape of `settings`, `timeline` or the per-seat `stats` changes.
 * 2: unfinished games (`endReason` 'unfinished', `winner` 'none'), whose timeline also has `stoppedAt`.
 * 3 (December 2026): Mafia records can have new per-seat stats, `predictMafia` predictions and a `ghost` flag on
 *   predictions and ballots (the Ghosts preset), new rules (the Lover's day death and the preset rules), and a balance
 *   on the meter's refitted scale; Polashi/Avalon records have the Spy's 'from7' option and the dealt team sizes
 *   (`settings.teams`), since the tables now differ by preset.
 */
export const RECORD_VERSION = 3;

export interface SeatRecord {
  seat: number;
  /** Only for the server to derive the name code from. Never stored. */
  name: string;
  device: string | null;
  host: boolean;
  role: string;
  team: string;
  won: boolean;
  /** Mafia only. */
  survived: boolean | null;
  diedRound: number | null;
  diedPhase: 'night' | 'day' | null;
  diedCause: string | null;
  stats: Record<string, number>;
}

export interface GameRecord {
  id: string;
  family: 'mafia' | 'quest' | 'deception' | 'clocktower';
  /** `phones`: everyone on their phone. `tracker`: one phone, run by the host. */
  source: 'phones' | 'tracker';
  skin: string;
  test: boolean;
  startedAt: number | null;
  endedAt: number;
  players: number;
  /** `none` when the host stopped the game early, or it was never finished. */
  winner: string;
  /**
   * How it ended, e.g. `win` or `host`. `unfinished`: a phone game given up mid-game (the room went back to the lobby
   * or expired); the record holds the game so far, and nobody won.
   */
  endReason: string;
  /** Mafia: nights played. Quest: chapters played. */
  rounds: number;
  balance: number | null;
  settings: unknown;
  timeline: unknown;
  version: number;
  seats: SeatRecord[];
}

interface Meta {
  id: string;
  skin: string;
  test: boolean;
  startedAt: number | null;
  endedAt: number;
}

const add = (stats: Record<string, number>, key: string, by = 1) => {
  stats[key] = (stats[key] ?? 0) + by;
};

/* ---------- Mafia ---------- */

/**
 * Where an unfinished Mafia game stopped: the room's phase, its number and its stage (e.g. a night's `awake`, a day's
 * `vote` or `runoff`). Only resolved phases are in the timeline's steps, so a night or day in progress is described
 * here alone: the night choices, kill votes and predictions made in it so far aren't recorded (they only count once
 * the night resolves), nor are the votes of a day vote still open (ballots are kept per closed vote, so a runoff in
 * progress keeps the first round's). A day at stage `result` is complete: it is the last step. `adjust`: players taken
 * out during the phase (by seat, `false`), who would die as it ends and so aren't among the deaths.
 */
interface MafiaStop {
  phase: 'night' | 'day';
  round: number;
  stage: string | null;
  adjust: Record<PlayerId, boolean>;
}

interface MafiaInput {
  source: GameRecord['source'];
  setup: Setup;
  steps: Step[];
  /** Null for an unfinished game. */
  winner: Winner | null;
  endedByHost: boolean;
  /** Set for an unfinished game: where it stopped. */
  stopped?: MafiaStop;
  ballots: Ballot[];
  killVotes: { night: number; by: PlayerId; target: PlayerId | null }[];
  predictions: Prediction[];
  settings: Partial<Omit<RoomSettings, 'counts' | 'rules' | 'skin'>>;
  hostId: PlayerId | null;
  devices: Record<PlayerId, string | undefined>;
}

function mafiaRecord(meta: Meta, input: MafiaInput): GameRecord {
  const { setup, steps } = input;
  const seat = new Map(setup.players.map((p, i) => [p.id, i]));
  const s = (id: PlayerId | null | undefined) => (id ? seat.get(id) ?? null : null);
  const seats = (ids: PlayerId[] | undefined) => ids?.map((id) => s(id));
  const rules = rulesOf(setup);
  const final = replay(setup, steps).states.at(-1)!;
  const teamOfSeat = (id: PlayerId) => teamOf(setup.roles[id]!);

  const won = (id: PlayerId) => {
    const role = setup.roles[id]!;
    // A Jester voted out has won, whatever happens to the game after (it can go on, be ended or be given up).
    if (role === 'jester') return final.jesterWon;
    if (input.endedByHost || !input.winner) return false;
    if (role === 'serialKiller') return input.winner === 'serialKiller';
    return input.winner === teamOfSeat(id);
  };

  const stats = new Map(setup.players.map((p) => [p.id, {} as Record<string, number>]));
  for (const b of input.ballots) {
    const voter = stats.get(b.voter);
    if (!voter) continue;
    if (b.ghost) add(voter, 'ghostVotes');
    if (!b.target) {
      add(voter, 'skips');
      continue;
    }
    add(voter, 'votes');
    add(voter, `votesOn_${teamOfSeat(b.target)}`);
    if (b.target === b.voter) add(voter, 'votesOnSelf');
    const target = stats.get(b.target);
    if (target) add(target, 'votesReceived');
  }
  for (const k of input.killVotes) {
    const by = stats.get(k.by);
    if (by && k.target) add(by, 'killVotes');
  }
  for (const p of input.predictions) {
    const by = stats.get(p.by);
    if (!by) continue;
    let right: boolean;
    if (p.kind === 'predictRole') {
      right = setup.roles[p.target] === p.role;
      add(by, 'roleGuesses');
      if (right) add(by, 'roleGuessesRight');
    } else if (p.kind === 'predictMafia') {
      // A ghost from the Mafia knows the answer: not counted.
      if (teamOfSeat(p.by) === 'mafia') continue;
      right = !!setup.roles[p.target] && teamOf(setup.roles[p.target]!) === 'mafia';
      add(by, 'mafiaGuesses');
      if (right) add(by, 'mafiaGuessesRight');
    } else {
      const death = final.deaths.find((d) => d.player === p.target);
      right = !!death && steps[death.step]?.kind === 'night' && phaseOf(death.step).number === p.night;
      add(by, 'deathGuesses');
      if (right) add(by, 'deathGuessesRight');
    }
  }
  // What each role did at night, by seat, so per-player tendencies (e.g. a Doctor who saves themselves) can be studied.
  steps.forEach((step) => {
    if (step.kind !== 'night') return;
    for (const [key, target] of Object.entries(step.actions)) {
      if (!target || key === 'mafia') continue;
      const holder = setup.players.find((p) => ROLES[setup.roles[p.id]!].prompt === key);
      if (holder) add(stats.get(holder.id)!, 'nightActions');
    }
  });

  const timeline = {
    steps: steps.map((step) =>
      step.kind === 'night'
        ? {
            kind: 'night',
            actions: Object.fromEntries(Object.entries(step.actions).map(([k, v]) => [k, s(v)])),
            overrideDeaths: seats(step.overrideDeaths),
            adjust: step.adjust ? Object.fromEntries(Object.entries(step.adjust).map(([id, alive]) => [s(id), alive])) : undefined,
          }
        : {
            kind: 'day',
            eliminated: seats(step.eliminated),
            mayorRevealed: step.mayorRevealed,
            ghostVotes: seats(step.ghostVotes),
            adjust: step.adjust ? Object.fromEntries(Object.entries(step.adjust).map(([id, alive]) => [s(id), alive])) : undefined,
          },
    ),
    deaths: final.deaths.map((d) => ({ seat: s(d.player), cause: d.cause, step: d.step })),
    ballots: input.ballots.map((b) => ({ day: b.day, runoff: b.runoff, voter: s(b.voter), target: s(b.target), ghost: b.ghost })),
    killVotes: input.killVotes.map((k) => ({ night: k.night, by: s(k.by), target: s(k.target) })),
    predictions: input.predictions.map((p) => ({ night: p.night, by: s(p.by), kind: p.kind, role: p.role, target: s(p.target), ghost: p.ghost })),
    ...(input.stopped
      ? {
          stoppedAt: {
            phase: input.stopped.phase,
            round: input.stopped.round,
            stage: input.stopped.stage,
            adjust: Object.fromEntries(Object.entries(input.stopped.adjust).map(([id, alive]) => [s(id), alive])),
          },
        }
      : {}),
  };

  const counts = roleCounts(setup);
  return {
    ...meta,
    family: 'mafia',
    source: input.source,
    players: setup.players.length,
    winner: input.endedByHost || !input.winner ? 'none' : input.winner,
    endReason: input.stopped ? 'unfinished' : input.endedByHost ? 'host' : final.jesterWon && input.winner === 'jester' ? 'jester' : 'win',
    rounds: steps.filter((st) => st.kind === 'night').length,
    balance: balance(counts, setup.rules).score,
    settings: { roles: counts, rules, ...input.settings },
    timeline,
    version: RECORD_VERSION,
    seats: setup.players.map((p, i) => {
      const death = final.deaths.find((d) => d.player === p.id);
      return {
        seat: i,
        name: p.name,
        device: input.devices[p.id] ?? null,
        host: p.id === input.hostId,
        role: setup.roles[p.id]!,
        team: teamOfSeat(p.id),
        won: won(p.id),
        survived: !death,
        diedRound: death ? phaseOf(death.step).number : null,
        diedPhase: death ? phaseOf(death.step).kind : null,
        diedCause: death?.cause ?? null,
        stats: stats.get(p.id)!,
      };
    }),
  };
}

/** Options for a room's record. */
export interface RoomRecordOptions {
  /**
   * The game is being given up before its end (the room goes back to the lobby or expires): record it so far, marked
   * unfinished. Only once it has played a round (Mafia: a night; Polashi/Avalon: a team vote); a room that is over
   * gets its normal record.
   */
  unfinished?: boolean;
}

/** Whether a Mafia game in progress has played enough to be worth recording unfinished: at least its first night. */
const mafiaPlayedARound = (room: Room) => (room.phase === 'night' || room.phase === 'day') && room.steps.length > 0;

/**
 * A finished phone game of Mafia/Werewolf, or null if the room isn't over. With `unfinished`, a game in progress is
 * recorded so far (see `MafiaStop`), or null if it hasn't finished a night yet.
 */
export function mafiaRoomRecord(room: Room, meta: Omit<Meta, 'skin' | 'test' | 'startedAt' | 'id'>, options: RoomRecordOptions = {}): GameRecord | null {
  if (!room.setup) return null;
  const over = room.phase === 'over' && !!room.winner;
  if (!over && !(options.unfinished && mafiaPlayedARound(room))) return null;
  const { nightStyle, discussionSeconds, sleepSeconds, preset } = room.settings;
  const phase = phaseOf(room.steps.length);
  return mafiaRecord(
    { ...meta, id: room.gameId ?? `${room.code}-${room.createdAt}`, skin: room.settings.skin, test: room.members.some((m) => m.test), startedAt: room.startedAt ?? null },
    {
      source: 'phones',
      setup: room.setup,
      steps: room.steps,
      winner: over ? room.winner : null,
      endedByHost: over && room.endedByHost,
      stopped: over
        ? undefined
        : room.phase === 'night'
          ? { phase: 'night', round: room.night?.number ?? phase.number, stage: room.night?.stage ?? null, adjust: room.pendingAdjust ?? {} }
          : { phase: 'day', round: room.day?.number ?? phase.number, stage: room.day?.stage ?? null, adjust: room.pendingAdjust ?? {} },
      ballots: room.ballots ?? [],
      killVotes: room.killVotes ?? [],
      predictions: room.predictions,
      settings: { nightStyle, discussionSeconds, sleepSeconds, preset },
      hostId: room.hostId,
      devices: Object.fromEntries(room.members.map((m) => [m.id, m.device])),
    },
  );
}

/** A finished one-phone Mafia game (the host tracker). */
export function mafiaTrackerRecord(game: Game, meta: Meta): GameRecord | null {
  if (!game.ended) return null;
  return mafiaRecord(meta, {
    source: 'tracker',
    setup: game.setup,
    steps: game.steps.slice(0, game.cursor + 1),
    winner: game.ended,
    endedByHost: false,
    ballots: [],
    killVotes: [],
    predictions: [],
    settings: {},
    hostId: null,
    devices: {},
  });
}

/* ---------- Polashi / Avalon ---------- */

interface QuestInput {
  source: GameRecord['source'];
  setup: QuestSetup;
  steps: QuestStep[];
  endedByHost: boolean;
  /** Record a game in progress so far, marked unfinished. */
  unfinished?: boolean;
  settings: Record<string, unknown>;
  hostId: PlayerId | null;
  devices: Record<PlayerId, string | undefined>;
}

function questRecord(meta: Meta, input: QuestInput): GameRecord | null {
  const { setup, steps } = input;
  const replayed = replayQuest(setup, steps);
  const final = replayed.states.at(-1)!;
  const stopped = final.phase !== 'over' && !input.endedByHost;
  if (stopped && !input.unfinished) return null;
  const seat = new Map(setup.players.map((p, i) => [p.id, i]));
  const s = (id: PlayerId) => seat.get(id) ?? null;
  const evil = (id: PlayerId) => sideOf(setup.roles[id]!) === 'evil';

  const stats = new Map(setup.players.map((p) => [p.id, {} as Record<string, number>]));
  for (const v of final.votes) {
    add(stats.get(v.commander)!, 'commanded');
    if (v.approved) add(stats.get(v.commander)!, 'proposalsApproved');
    const evilTeam = v.team.some(evil);
    for (const id of v.team) add(stats.get(id)!, 'proposedFor');
    for (const [id, approve] of Object.entries(v.votes)) {
      const st = stats.get(id);
      if (!st) continue;
      add(st, approve ? 'approves' : 'rejects');
      if (approve && evilTeam) add(st, 'approvedEvilTeams');
      if (!approve && !evilTeam) add(st, 'rejectedGoodTeams');
    }
  }
  for (const r of final.results) {
    for (const id of r.team) {
      add(stats.get(id)!, 'chapters');
      if (r.winner === 'evil') add(stats.get(id)!, 'chaptersLost');
    }
  }
  for (const step of steps) {
    if (step.kind === 'chapter') for (const [id, card] of Object.entries(step.plays)) if (card === 'betray') add(stats.get(id)!, 'betrayals');
  }
  for (const c of final.spyChecks) add(stats.get(c.spy)!, 'spyChecks');

  const timeline = {
    steps: steps.map((step) => {
      switch (step.kind) {
        case 'propose':
          return { kind: 'propose', team: step.team.map(s) };
        case 'vote':
          return { kind: 'vote', votes: Object.fromEntries(Object.entries(step.votes).map(([id, v]) => [s(id), v])) };
        case 'chapter':
          return { kind: 'chapter', plays: Object.fromEntries(Object.entries(step.plays).map(([id, v]) => [s(id), v])) };
        default:
          return { kind: step.kind, target: s(step.target) };
      }
    }),
    results: final.results.map((r) => ({ chapter: r.chapter, team: r.team.map(s), betrayals: r.betrayals, winner: r.winner })),
    spyChecks: final.spyChecks.map((c) => ({ spy: s(c.spy), target: s(c.target), side: c.side, afterChapter: c.afterChapter })),
    guess: final.guess ? s(final.guess) : null,
    // An unfinished game: what it was waiting for. Votes and cards cast in a vote or chapter not yet complete aren't
    // recorded (they are secret until everyone has cast theirs); `team` is the team proposed for it, if any.
    ...(stopped
      ? {
          stoppedAt: {
            phase: final.phase,
            chapter: final.chapter,
            rejections: final.rejections,
            commander: s(final.commander),
            team: final.team ? final.team.map(s) : null,
          },
        }
      : {}),
  };

  const winner = input.endedByHost || final.phase !== 'over' ? null : final.winner;
  return {
    ...meta,
    family: 'quest',
    source: input.source,
    players: setup.players.length,
    winner: winner ?? 'none',
    endReason: winner ? final.reason ?? 'chapters' : stopped ? 'unfinished' : 'host',
    rounds: final.results.length,
    balance: questBalance(setup.rules, setup.players.length).score,
    settings: { rules: questRulesOf(setup), firstCommander: setup.firstCommander, teams: [...setupTeams(setup)], ...input.settings },
    timeline,
    version: RECORD_VERSION,
    seats: setup.players.map((p, i) => ({
      seat: i,
      name: p.name,
      device: input.devices[p.id] ?? null,
      host: p.id === input.hostId,
      role: setup.roles[p.id]!,
      team: sideOf(setup.roles[p.id]!),
      won: !!winner && sideOf(setup.roles[p.id]!) === winner,
      survived: null,
      diedRound: null,
      diedPhase: null,
      diedCause: null,
      stats: stats.get(p.id)!,
    })),
  };
}

/**
 * A finished phone game of Polashi/Avalon, or null if the room isn't over. With `unfinished`, a game in progress is
 * recorded so far, or null if no team has been voted on yet.
 */
export function questRoomRecord(room: QuestRoom, meta: Omit<Meta, 'skin' | 'test' | 'startedAt' | 'id'>, options: RoomRecordOptions = {}): GameRecord | null {
  if (!room.setup) return null;
  const over = room.phase === 'over';
  if (!over && !(options.unfinished && room.phase === 'game' && room.steps.some((st) => st.kind === 'vote'))) return null;
  return questRecord(
    { ...meta, id: room.gameId ?? `${room.code}-${room.createdAt}`, skin: room.settings.skin, test: room.members.some((m) => m.test), startedAt: room.startedAt ?? null },
    {
      source: 'phones',
      setup: room.setup,
      steps: room.steps,
      endedByHost: over && room.endedByHost,
      unfinished: !over,
      settings: { preset: room.settings.preset, discussionSeconds: room.settings.discussionSeconds },
      hostId: room.hostId,
      devices: Object.fromEntries(room.members.map((m) => [m.id, m.device])),
    },
  );
}

/** A finished one-phone Polashi/Avalon game. */
export const questTrackerRecord = (setup: QuestSetup, steps: QuestStep[], meta: Meta) =>
  questRecord(meta, { source: 'tracker', setup, steps, endedByHost: false, settings: {}, hostId: null, devices: {} });

/* ---------- Deception and Blood on the Clocktower ---------- */

/** Anonymous result of a phone game, or a meaningful game abandoned before its ending. */
export function deceptionRoomRecord(room: DeceptionRoom, meta: { endedAt: number }, options: RoomRecordOptions = {}): GameRecord | null {
  const players = room.members.filter((m) => !!room.roles[m.id]);
  if (!players.length || !(room.phase === 'over' || (options.unfinished && room.solution))) return null;
  const index = new Map(players.map((m, i) => [m.id, i]));
  const seat = (id: string) => index.get(id) ?? null;
  const winner = room.phase === 'over' && room.winner !== 'abandoned' ? room.winner : null;
  return {
    id: room.gameId ?? `${room.code}-${room.createdAt}`, family: 'deception', source: 'phones',
    skin: 'deception', test: players.some((m) => m.test), startedAt: room.startedAt ?? null,
    endedAt: meta.endedAt, players: players.length, winner: winner ?? 'none',
    endReason: winner ? 'win' : options.unfinished ? 'unfinished' : 'host',
    rounds: room.round, balance: null, settings: { ...room.settings },
    timeline: {
      stoppedAt: room.phase === 'over' ? null : { phase: room.phase, round: room.round },
      solution: room.solution ? { player: seat(players.find((m) => room.roles[m.id] === 'murderer')?.id ?? ''),
        clue: room.solution.clue, means: room.solution.means } : null,
      markers: room.tiles.map((t) => ({ tile: t.tile.id, option: t.bullet })),
      badgesLeft: room.badges.map(seat),
    },
    version: RECORD_VERSION,
    seats: players.map((m, i) => {
      const role = room.roles[m.id]!;
      const team = role === 'murderer' || role === 'accomplice' ? 'murderer' : 'investigators';
      return {
        seat: i, name: m.name, device: m.device ?? null, host: role === 'scientist', role, team,
        won: winner === team, survived: null, diedRound: null, diedPhase: null, diedCause: null,
        stats: { solveAttempts: role === 'investigator' || role === 'witness'
          ? Number(!room.badges.includes(m.id)) : 0 },
      };
    }),
  };
}

export function clocktowerRoomRecord(room: ClocktowerRoom, meta: { endedAt: number }, options: RoomRecordOptions = {}): GameRecord | null {
  const players = room.members.filter((m) => !!room.seats[m.id]);
  if (!players.length || !(room.phase === 'over' || (options.unfinished && room.day > 0))) return null;
  const index = new Map(players.map((m, i) => [m.id, i]));
  const seat = (id: string) => index.get(id) ?? null;
  const winner = room.phase === 'over' ? room.winner : null;
  const storyteller = room.members.find((m) => m.id === room.storytellerId);
  return {
    id: room.gameId ?? `${room.code}-${room.createdAt}`, family: 'clocktower', source: 'phones',
    skin: room.script, test: room.members.some((m) => m.test), startedAt: room.startedAt ?? null,
    endedAt: meta.endedAt, players: players.length + (storyteller ? 1 : 0), winner: winner ?? 'none',
    endReason: winner ? 'storyteller' : 'unfinished', rounds: room.day, balance: null,
    settings: { script: room.script, selected: room.selected, outsiderAdjustment: room.outsiderAdjustment },
    timeline: {
      stoppedAt: room.phase === 'over' ? null : { phase: room.phase, night: room.night, day: room.day },
      night: room.night, day: room.day, currentWake: room.wake,
      choices: Object.fromEntries(Object.entries(room.choices).map(([id, targets]) =>
        [seat(id), targets.map(seat)])),
      ballots: room.ballots.map((b) => ({ by: seat(b.by), target: seat(b.target), votes: b.votes })),
      marked: room.marked ? seat(room.marked) : null,
    },
    version: RECORD_VERSION,
    seats: [
      ...(storyteller ? [{
        seat: players.length, name: storyteller.name, device: storyteller.device ?? null,
        host: true, role: 'storyteller', team: 'storyteller', won: false,
        survived: null, diedRound: null, diedPhase: null, diedCause: null,
        stats: {} as Record<string, number>,
      }] : []),
      ...players.map((m, i) => {
        const role = room.seats[m.id]!;
        return {
          seat: i, name: m.name, device: m.device ?? null, host: false,
          role: role.role, team: role.team, won: winner === role.team,
          survived: role.alive, diedRound: null, diedPhase: null, diedCause: null,
          stats: { nominationsToday: Number(room.nominators.includes(m.id)) },
        };
      }),
    ],
  };
}

/* ---------- one-phone uploads ---------- */

/** What a phone sends after a one-phone game ends. */
export type TrackerUpload =
  | { family: 'mafia'; id: string; skin: string; test?: boolean; startedAt?: number | null; game: Game }
  | { family: 'quest'; id: string; skin: string; test?: boolean; startedAt?: number | null; setup: QuestSetup; steps: QuestStep[] };

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const has = (o: object, key: string) => Object.prototype.hasOwnProperty.call(o, key);
/** Roles for exactly the listed players: no extra entries, which would be counted and stored. */
const rolesMatchPlayers = (setup: { players: { id: string }[]; roles: object }) =>
  Object.keys(setup.roles).length === setup.players.length && setup.players.every((p) => has(setup.roles, p.id));

const okPlayers = (players: unknown, min: number, max: number) =>
  Array.isArray(players) &&
  players.length >= min &&
  players.length <= max &&
  players.every((p) => isObject(p) && typeof p.id === 'string' && p.id.length <= 64 && typeof p.name === 'string' && p.name.length <= 40) &&
  new Set(players.map((p) => (p as { id: string }).id)).size === players.length;

/** Every chosen rule must be a known rule set to one of its options, so nothing free-form reaches storage. */
const okRules = (rules: unknown, defs: RuleDef<never>[]) =>
  isObject(rules) &&
  Object.entries(rules).every(([key, value]) => {
    const def = defs.find((d) => d.id === key);
    return !!def && def.options.some((o) => o.value === value);
  });

const MAX_GAME_MS = 7 * 24 * 3600_000;

/** A tracker step may only hold known fields with player ids, booleans and known prompt keys. */
function okMafiaStep(step: unknown, index: number, ids: Set<string>): boolean {
  if (!isObject(step) || step.kind !== phaseOf(index).kind) return false;
  const idList = (v: unknown) => v === undefined || (Array.isArray(v) && v.every((x) => typeof x === 'string' && ids.has(x)));
  const adjust = (v: unknown) => v === undefined || (isObject(v) && Object.entries(v).every(([k, x]) => ids.has(k) && typeof x === 'boolean'));
  const allowed = step.kind === 'night' ? ['kind', 'actions', 'overrideDeaths', 'adjust'] : ['kind', 'eliminated', 'mayorRevealed', 'ghostVotes', 'adjust'];
  if (!Object.keys(step).every((k) => allowed.includes(k)) || !adjust(step.adjust)) return false;
  if (step.kind === 'night') {
    const keys = PROMPTS.map((p) => p.key as string);
    return (
      isObject(step.actions) &&
      Object.entries(step.actions).every(([k, v]) => keys.includes(k) && (v === null || v === undefined || (typeof v === 'string' && ids.has(v)))) &&
      idList(step.overrideDeaths)
    );
  }
  return Array.isArray(step.eliminated) && idList(step.eliminated) && (step.mayorRevealed === undefined || typeof step.mayorRevealed === 'boolean') && idList(step.ghostVotes);
}

/**
 * Checks a one-phone upload (which comes from anyone on the internet) and turns it into a record, or explains
 * why not. The setup must be one the app could have made, every value must be one the app could have entered,
 * and the game must replay to the ending it claims.
 */
export function trackerRecord(body: unknown, endedAt: number): GameRecord | string {
  if (!isObject(body)) return 'Bad upload';
  const { id, skin, test, startedAt } = body;
  // Exactly the ids the app makes (a UUID, perhaps prefixed), so the id can't carry chosen text.
  if (typeof id !== 'string' || !/^(mafia-|quest-)?([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|[0-9a-f]{32})$/.test(id)) return 'Bad id';
  if (typeof skin !== 'string' || !/^\w{1,20}$/.test(skin)) return 'Bad skin';
  if (startedAt !== undefined && startedAt !== null && (typeof startedAt !== 'number' || !(startedAt <= endedAt && startedAt >= endedAt - MAX_GAME_MS))) return 'Bad start time';
  const meta: Meta = { id, skin, test: test === true, startedAt: (startedAt as number | undefined) ?? null, endedAt };

  try {
    if (body.family === 'mafia') {
      if (!['mafia', 'werewolf'].includes(skin)) return 'Bad skin';
      const game = body.game;
      if (!isObject(game) || !isObject(game.setup) || !Array.isArray(game.steps) || game.steps.length > 200) return 'Bad game';
      const setup = game.setup as unknown as Setup;
      if (!okPlayers(setup.players, 5, 30) || !isObject(setup.roles) || !okRules(setup.rules, RULE_DEFS as RuleDef<never>[])) return 'Bad setup';
      if (!rolesMatchPlayers(setup) || !setup.players.every((p) => typeof setup.roles[p.id] === 'string' && has(ROLES, setup.roles[p.id]!))) return 'Bad roles';
      if (setupProblems(roleCounts(setup)).length) return 'Bad roles';
      const g = game as unknown as Game;
      if (typeof g.cursor !== 'number' || !Number.isInteger(g.cursor) || g.cursor < 0 || g.cursor >= g.steps.length) return 'Bad cursor';
      const steps = g.steps.slice(0, g.cursor + 1);
      const ids = new Set(setup.players.map((p) => p.id));
      if (!steps.every((st, i) => okMafiaStep(st, i, ids))) return 'Bad steps';
      const final = replay(setup, steps).states.at(-1)!;
      if (!g.ended || winnerOf(setup, final, rulesOf(setup)) !== g.ended) return 'The game is not over';
      return mafiaTrackerRecord({ setup, steps, cursor: steps.length - 1, ended: g.ended }, meta)!;
    }
    if (body.family === 'quest') {
      if (!['polashi', 'avalon'].includes(skin)) return 'Bad skin';
      const setup = body.setup as QuestSetup;
      if (!isObject(setup) || !okPlayers(setup.players, MIN_QUEST_PLAYERS, MAX_QUEST_PLAYERS) || !isObject(setup.roles)) return 'Bad setup';
      if (!okRules(setup.rules, QUEST_RULE_DEFS as RuleDef<never>[])) return 'Bad setup';
      const n = setup.players.length;
      if (!Number.isInteger(setup.firstCommander) || setup.firstCommander < 0 || setup.firstCommander >= n) return 'Bad setup';
      if (!rolesMatchPlayers(setup) || !setup.players.every((p) => typeof setup.roles[p.id] === 'string' && has(QUEST_ROLES, setup.roles[p.id]!))) return 'Bad roles';
      // The roles must be exactly the deck the app deals for these rules, with a good/evil split some table has at this
      // player count: any preset's table now, or the one split every game had before the tables were per preset
      // (December 2026). Not only this rules' table: which one that is follows the meter, whose bases get retuned, so a
      // game dealt with an earlier version could be refused. A split no table has is still refused.
      const dealt = setup.players.map((p) => setup.roles[p.id]!).sort().join();
      const splits = [QUEST_SIDES[n]!, ...Object.values(QUEST_TABLES).map((t) => t[n]!)];
      const decks = splits.map((sides) => questDeck(n, setup.rules, sides).sort().join());
      if (!decks.includes(dealt)) return 'Bad roles';
      if (!Array.isArray(body.steps) || body.steps.length > 200) return 'Bad steps';
      const steps = body.steps as QuestStep[];
      const plays = (st: QuestStep) => st.kind !== 'chapter' || (isObject(st.plays) && Object.values(st.plays).every((c) => c === 'success' || c === 'betray'));
      if (!steps.every((st) => isObject(st) && plays(st))) return 'Bad steps';
      const replayed = replayQuest(setup, steps);
      if (replayed.problem) return replayed.problem;
      return questTrackerRecord({ ...setup, cards: {} }, steps, meta) ?? 'The game is not over';
    }
  } catch {
    return 'Bad game';
  }
  return 'Unknown game';
}
