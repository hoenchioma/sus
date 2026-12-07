import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { mystery } from '@sus/engine';
import { audioReady, playSound, speakPassage } from '../../lib/audio';

export type MysteryView = mystery.MysteryRoomView;
export type MysteryItem = mystery.MysteryItem;

export const DETECTIVE = 'detective';

export const TONES: Record<mystery.Tone, string> = {
  spooky: '👻 Spooky',
  comedic: '🎭 Comic',
  'spooky-comedic': '👻 Spooky · 🎭 comic',
};

/** "4–8 players", or "6 players" when the range is one number. */
export const playerRange = (s: { minPlayers: number; maxPlayers: number }) =>
  s.minPlayers === s.maxPlayers ? `${s.minPlayers} players` : `${s.minPlayers}–${s.maxPlayers} players`;

/** Whether a story can be played by this many people: at least its minimum; past its cast, extras are detectives. */
export const fits = (s: { minPlayers: number }, players: number) => players >= s.minPlayers;

/** What the room is doing now, as a short heading. */
export function stageTitle(view: MysteryView): string {
  switch (view.phase) {
    case 'lobby':
      return 'Lobby';
    case 'briefing':
      return 'Briefing';
    case 'intro':
      return 'The intro';
    case 'act':
      return `Act ${view.act}${view.story ? `: ${view.story.acts[view.act - 1] ?? ''}` : ''}`;
    case 'accusation':
      return 'The accusation';
    case 'report':
      return 'Goals and secrets';
    case 'reveal':
      return 'The reveal';
    case 'scores':
      return 'Scores';
  }
}

export const actLabel = (act: number) => (act === 0 ? 'Briefing' : `Act ${act}`);

/** The name of whatever part a player has: a character, the detective, or nothing. */
export function partName(view: MysteryView, part: string | null): string | null {
  if (!part) return null;
  if (part === DETECTIVE) return view.story?.detective.name ?? 'Detective';
  return view.cast.find((c) => c.id === part)?.name ?? null;
}

/** A magnifying glass over a candlelit card: the home screen's picture for the murder mystery. */
export function MysteryArt({ className = '', big = false }: { className?: string; big?: boolean }) {
  const card = big ? 'h-[11vw] w-[8vw] text-[3.4vw] rounded-[1.2vw]' : 'h-28 w-20 text-4xl rounded-2xl';
  return (
    <div aria-hidden className={`relative flex items-end justify-center -space-x-3 ${className}`}>
      <div className={`${card} grid -rotate-12 translate-y-2 place-items-center bg-gradient-to-b from-night-600 to-night-800 ring-1 ring-white/10 animate-float [animation-delay:-2s]`}>
        🕯️
      </div>
      <div
        className={`${card} relative z-10 grid place-items-center bg-gradient-to-b from-mafia/90 to-[#a3243f] shadow-[0_12px_30px_-10px_rgba(255,84,112,0.7)] animate-float`}
      >
        🔎
      </div>
      <div className={`${card} grid rotate-12 translate-y-2 place-items-center bg-gradient-to-b from-night-600 to-night-800 ring-1 ring-white/10 animate-float [animation-delay:-4s]`}>
        🗝️
      </div>
    </div>
  );
}

/** A small uppercase label above a section. */
export function Label({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`text-xs font-black uppercase tracking-widest text-haze ${className}`}>{children}</div>;
}

/** Seconds since a server time, ticking every second. */
export function useElapsed(since: number | null, clockOffset: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!since) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [since]);
  if (!since) return null;
  return Math.max(0, Math.floor((now + clockOffset - since) / 1000));
}

/**
 * The suggested act length as a gentle line, e.g. "12 min in · about 8 left". It never moves the game on: past the
 * suggestion it only says so.
 */
export function actTimerText(elapsed: number | null, minutes: number): string | null {
  if (elapsed === null || !minutes) return null;
  const done = Math.floor(elapsed / 60);
  const left = minutes - done;
  if (left > 0) return `${done} min in · about ${left} min left`;
  return `${done} min in · past the suggested ${minutes} min, move on when you're ready`;
}

/** What the narrator says when the game reaches a new point, from the cue the room sends. */
export function spokenFor(view: MysteryView): string | null {
  const id = view.cue?.id ?? '';
  const story = view.story;
  if (!story) return null;
  if (id === 'briefing') return `${story.title}. Read your character on your phone, and tap Ready when you're done.`;
  if (id === 'intro' || id.startsWith('act:') || id.startsWith('reveal:')) {
    const passage = view.narration;
    if (!passage) return null;
    if (!id.startsWith('act:')) return passage.text;
    // An act's new public evidence is read out after its narration.
    const fresh = view.evidence.filter((e) => e.act === view.act).reverse();
    const evidence = fresh.length ? ` New evidence. ${fresh.map((e) => e.text).join(' ')}` : '';
    return `${passage.title}. ${passage.text}${evidence}`;
  }
  if (id === 'accusation') return `Time to name the killer. On your phone, secretly pick who you think killed ${story.victim.name}.`;
  if (id === 'report') return 'Now, honestly: tick off the goals you achieved and the secrets that stayed hidden.';
  if (id === 'secrets') {
    const killer = view.cast.find((c) => c.id === view.reveal?.solution?.killer);
    return killer ? `The killer was ${killer.name}.` : null;
  }
  if (id === 'scores') return 'And here are the scores.';
  return null;
}

const CUE_SOUNDS: Record<string, 'night' | 'morning' | 'death' | 'vote' | 'win'> = {
  briefing: 'night',
  intro: 'night',
  accusation: 'vote',
  report: 'vote',
  secrets: 'death',
  scores: 'win',
};

/**
 * Narrates the evening: a sound and the passage aloud each time the room moves on. Not on the first view (a screen
 * that joins mid-act stays quiet; "Read again" is there for that).
 */
export function useMysteryVoice(view: MysteryView | null, enabled: boolean, onBlocked?: (replay: () => void) => void) {
  const last = useRef<number | null>(null);
  const latest = useRef(view);
  latest.current = view;
  const blocked = useRef(onBlocked);
  blocked.current = onBlocked;
  const seq = view?.cue?.seq ?? null;
  useEffect(() => {
    const v = latest.current;
    if (seq === null || !v || last.current === seq) return;
    const first = last.current === null;
    last.current = seq;
    if (first || !enabled) return;
    const id = v.cue!.id;
    const sound = CUE_SOUNDS[id] ?? (id.startsWith('act:') ? 'night' : id.startsWith('reveal:') ? 'vote' : undefined);
    const text = spokenFor(v);
    // The browser still blocks sound (no tap since the page opened): it plays on the tap that unlocks it.
    if (blocked.current && !audioReady()) {
      return blocked.current(() => {
        if (sound) playSound(sound);
        if (text) speakPassage(text);
      });
    }
    if (sound) playSound(sound);
    if (!text) return;
    const t = setTimeout(() => speakPassage(text), sound ? 1200 : 0);
    return () => clearTimeout(t);
  }, [seq, enabled]);
}

/** Reads the current passage again, for a screen that joined late or a room that missed it. */
export function readAgain(view: MysteryView) {
  const text = spokenFor(view) ?? view.narration?.text;
  if (text) speakPassage(text);
}

/** A passage of narration, in paragraphs. */
export function Prose({ text, className = '' }: { text: string; className?: string }) {
  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      {text
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p, i) => (
          <p key={i} className="whitespace-pre-line">
            {p}
          </p>
        ))}
    </div>
  );
}

/** The final scoreboard with each player's points broken down. */
export function Scoreboard({ view, big = false }: { view: MysteryView; big?: boolean }) {
  const rows = view.scores ?? [];
  const top = rows[0]?.total ?? 0;
  const chip = big ? 'rounded-full bg-night-700 px-[0.8vw] py-[0.2vw] text-[1.2vw]' : 'rounded-full bg-night-700 px-2 py-0.5 text-[11px]';
  return (
    // On the TV, a long list goes in two columns so it fits the screen.
    <ol aria-label="Scores" className={big ? `grid gap-[0.6vw] ${rows.length > 5 ? 'grid-cols-2' : 'grid-cols-1'}` : 'flex flex-col gap-1.5'}>
      {rows.map((row) => {
        const leading = top > 0 && row.total === top;
        return (
          <li
            key={row.player}
            className={`rounded-2xl ${big ? 'px-[1.4vw] py-[0.7vw]' : 'px-3 py-2'} ${leading ? 'bg-sun/15 ring-1 ring-sun/30' : 'bg-night-800'}`}
          >
            <div className={`flex items-center gap-2 font-bold ${big ? 'text-[1.8vw]' : ''}`}>
              <span className={`min-w-0 flex-1 truncate ${leading ? 'text-sun' : ''}`}>
                {leading && '★ '}
                {row.name}
                <span className={`font-semibold text-mist ${big ? 'text-[1.3vw]' : 'text-xs'}`}> · {row.partName}</span>
              </span>
              <span className={`text-right font-black tabular-nums ${big ? 'w-[4vw]' : 'w-8'} ${leading ? 'text-sun' : ''}`}>{row.total}</span>
            </div>
            <div className={`mt-1 flex flex-wrap gap-1 font-bold text-mist ${big ? 'gap-[0.4vw]' : ''}`}>
              <span className={chip}>
                🔎 {row.accusedName ?? 'no pick'} {row.accusation ? <span className="text-village">+{row.accusation}</span> : null}
              </span>
              {row.part !== DETECTIVE && (
                <>
                  <span className={chip}>🎯 goals +{row.goals}</span>
                  <span className={chip}>🤫 secrets +{row.secrets}</span>
                </>
              )}
              {row.escape ? <span className={`${chip} text-mafia`}>🗡️ got away +{row.escape}</span> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** Each character's secrets, shown at the end of the reveal, with what their player reported. */
export function SecretsList({ view, big = false }: { view: MysteryView; big?: boolean }) {
  const list = view.reveal?.secrets ?? [];
  // On the TV: three across, or four (in smaller print) for a big cast.
  const many = big && list.length > 9;
  return (
    <ul className={`grid ${big ? (many ? 'grid-cols-4 gap-[0.8vw]' : 'grid-cols-3 gap-[1vw]') : 'grid-cols-1 gap-2'}`}>
      {list.map((c) => (
        <li key={c.character} className={`rounded-2xl ${big ? 'p-[1vw]' : 'p-3'} ${c.killer ? 'bg-mafia/15 ring-1 ring-mafia/40' : 'bg-night-800'}`}>
          <div className={`font-black leading-tight ${big ? 'text-[1.6vw]' : ''} ${c.killer ? 'text-mafia' : ''}`}>
            {c.killer && '🗡️ '}
            {c.name}
            {c.playerName && <span className={`font-semibold text-mist ${big ? 'text-[1.1vw]' : 'text-xs'}`}> · {c.playerName}</span>}
          </div>
          <ul className={`mt-1 flex flex-col gap-1 ${big ? (many ? 'text-[0.95vw]' : 'text-[1.1vw]') : 'text-sm'}`}>
            {c.secrets.map((s, i) => (
              <li key={i} className="flex gap-1.5 text-ink/90">
                <span aria-label={s.kept === null ? 'not reported' : s.kept ? 'kept' : 'exposed'}>{s.kept === null ? '•' : s.kept ? '🤫' : '💥'}</span>
                <span>{s.text}</span>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
