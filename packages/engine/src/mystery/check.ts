// Checks a story's structure and, at every player count it supports, that the mystery still works: every key clue
// reaches someone who is playing, the key clues together point at exactly the killer, and suspicion is spread
// across several characters after acts 1 and 2 (so the killer isn't obvious early). Writing quality, pacing and
// tone are for a human (or critic) to judge; this catches the mechanical mistakes.
import type { Audience, Character, CharacterId, Story } from './story';

/** The characters played with `players` people: every core character, then optional ones in the order listed. */
export function castFor(story: Story, players: number): Character[] {
  const core = story.characters.filter((c) => c.core);
  const optional = story.characters.filter((c) => !c.core);
  return [...core, ...optional.slice(0, Math.max(0, players - core.length))];
}

/** Where something addressed to `to` actually goes in this cast: its target, its fallback, or nowhere. */
export function deliver(to: Audience, fallback: Audience | undefined, cast: Set<CharacterId>): Audience | null {
  if (to === 'public' || cast.has(to)) return to;
  if (fallback && (fallback === 'public' || cast.has(fallback))) return fallback;
  return null;
}

export function checkStory(story: Story): string[] {
  const problems: string[] = [];
  const p = (message: string) => problems.push(`${story.id}: ${message}`);
  const ids = new Set(story.characters.map((c) => c.id));
  const byId = new Map(story.characters.map((c) => [c.id, c]));
  const core = story.characters.filter((c) => c.core);
  const isCoreOrPublic = (a: Audience | undefined) => a === 'public' || (!!a && byId.get(a)?.core === true);

  // ----- structure -----
  if (ids.size !== story.characters.length) p('character ids must be unique');
  const clueIds = new Set(story.clues.map((c) => c.id));
  if (clueIds.size !== story.clues.length) p('clue ids must be unique');
  if (story.acts.length !== 3) p('a story has exactly three acts');
  const killers = story.characters.filter((c) => c.killer);
  if (killers.length !== 1) p(`exactly one killer, found ${killers.length}`);
  const killer = killers[0];
  if (killer && !killer.core) p('the killer must be a core character');
  if (killer && killer.id !== story.solution.killer) p('solution.killer must be the character marked killer');
  if (killer && !killer.killerTruth?.trim()) p('the killer needs a killerTruth');
  for (const c of story.characters) {
    if (!c.secrets.length) p(`${c.id} needs at least one secret`);
    if (!c.goals.length) p(`${c.id} needs at least one goal`);
    if (!c.killer && c.killerTruth) p(`${c.id} has a killerTruth but isn't the killer`);
  }
  if (story.minPlayers < core.length) p(`minPlayers (${story.minPlayers}) is below the number of core characters (${core.length})`);
  if (story.maxPlayers > story.characters.length) p(`maxPlayers (${story.maxPlayers}) is above the number of characters (${story.characters.length})`);
  if (story.minPlayers > story.maxPlayers) p('minPlayers is above maxPlayers');
  if (!story.solution.reveal.length) p('the reveal needs at least one step');

  for (const clue of story.clues) {
    if (clue.to !== 'public' && !ids.has(clue.to)) p(`clue ${clue.id} goes to unknown character ${clue.to}`);
    if (clue.to !== 'public' && byId.get(clue.to) && !byId.get(clue.to)!.core && !isCoreOrPublic(clue.fallback)) {
      p(`clue ${clue.id} goes to optional character ${clue.to} and needs a fallback (a core character or 'public')`);
    }
    for (const s of clue.pointsTo) if (!ids.has(s)) p(`clue ${clue.id} points to unknown character ${s}`);
  }
  story.acts.forEach((act, i) => {
    for (const d of act.directions) {
      if (!ids.has(d.to)) p(`act ${i + 1} direction goes to unknown character ${d.to}`);
      else if (!byId.get(d.to)!.core && d.fallback !== undefined && !isCoreOrPublic(d.fallback)) {
        p(`act ${i + 1} direction to ${d.to} has a fallback that isn't core or 'public'`);
      }
    }
  });
  const keyClues = story.clues.filter((c) => c.key);
  if (keyClues.length < 2) p('the solution needs at least two key clues');
  if (killer && keyClues.some((c) => c.act === 0)) p('key clues should come during the acts, not in the opening briefing');

  // ----- every player count -----
  for (let n = story.minPlayers; n <= story.maxPlayers && killer; n++) {
    const cast = castFor(story, n);
    const inCast = new Set(cast.map((c) => c.id));
    const at = (msg: string) => p(`with ${n} players: ${msg}`);

    const delivered = story.clues
      .map((clue) => ({ clue, to: deliver(clue.to, clue.fallback, inCast) }))
      .filter((d): d is { clue: (typeof story.clues)[number]; to: Audience } => d.to !== null);
    const deliveredKeys = delivered.filter((d) => d.clue.key);
    for (const k of keyClues) if (!deliveredKeys.some((d) => d.clue.id === k.id)) at(`key clue ${k.id} reaches nobody`);

    // Together the key clues must single out the killer: the only character every key clue points at.
    const keyed = deliveredKeys.map((d) => new Set(d.clue.pointsTo.filter((id) => inCast.has(id))));
    const common = cast.map((c) => c.id).filter((id) => keyed.every((s) => s.has(id)));
    if (keyed.length && (common.length !== 1 || common[0] !== killer.id)) {
      at(`the key clues together point at ${common.length ? common.join(', ') : 'nobody'}, not just the killer`);
    }

    // After acts 1 and 2, suspicion is spread: the killer isn't strictly the most suspected, and at least three
    // characters are under some suspicion.
    for (const act of [1, 2] as const) {
      const score = new Map<CharacterId, number>();
      for (const d of delivered) {
        if (d.clue.act > act) continue;
        for (const id of d.clue.pointsTo) if (inCast.has(id)) score.set(id, (score.get(id) ?? 0) + 1);
      }
      const killerScore = score.get(killer.id) ?? 0;
      const others = [...score].filter(([id]) => id !== killer.id).map(([, s]) => s);
      if (killerScore > 0 && others.every((s) => s < killerScore)) at(`after act ${act}, the killer is the single most suspected character`);
      if (score.size < 3) at(`after act ${act}, only ${score.size} character(s) are under suspicion`);
    }

    // Everyone has something to do: each character gets new private material (a clue or a direction) in at least two
    // of the three acts.
    for (const c of cast) {
      const acts = new Set<number>();
      for (const d of delivered) if (d.to === c.id && d.clue.act >= 1) acts.add(d.clue.act);
      story.acts.forEach((act, i) => {
        for (const dir of act.directions) if (deliver(dir.to, dir.fallback, inCast) === c.id) acts.add(i + 1);
      });
      if (acts.size < 2) at(`${c.id} gets new private material in only ${acts.size} act(s); aim for at least two`);
    }
  }
  return problems;
}
