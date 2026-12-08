import { grid } from '@sus/engine';
import { scriptClass } from '../words/parts';
import type { GridText } from './text';

export type GridView = grid.GridRoomView;
type Team = grid.GridTeam;
type CardView = grid.GridCardView;

/** The two teams' colours: the palette's gold and purple. Written out in full so Tailwind finds every class. */
export const TEAM_STYLE: Record<Team, { text: string; bg: string; soft: string; ring: string; key: string }> = {
  a: { text: 'text-sun', bg: 'bg-sun', soft: 'bg-sun/15', ring: 'ring-sun', key: 'bg-sun/20 text-sun ring-sun/80' },
  b: { text: 'text-neutral', bg: 'bg-neutral', soft: 'bg-neutral/15', ring: 'ring-neutral', key: 'bg-neutral/20 text-neutral ring-neutral/80' },
};

/**
 * A word from the board, or a typed clue, in the Bangla font if it is in Bengali script. The screens around it are
 * in English; only the words follow the room's word language.
 */
export function BoardWord({ word }: { word: string }) {
  return <span data-word className={scriptClass(word)}>{word}</span>;
}

/** A cell's colours. `key` shows an unrevealed card's colour (a leader's phone, or the end of the board). */
function toneOf(card: CardView, key: boolean) {
  if (card.revealed) {
    if (card.kind === 'a' || card.kind === 'b') return `${TEAM_STYLE[card.kind].bg} text-night-950 ring-transparent`;
    if (card.kind === 'assassin') return 'bg-black text-mafia ring-mafia';
    // A bystander: turned face down, out of play.
    return 'bg-night-950/90 text-haze ring-white/5 line-through decoration-2';
  }
  if (key && card.kind) {
    if (card.kind === 'a' || card.kind === 'b') return TEAM_STYLE[card.kind].key;
    if (card.kind === 'assassin') return 'bg-black text-mafia ring-mafia';
    return 'bg-night-800 text-mist ring-white/10';
  }
  return 'bg-night-700 text-ink ring-white/10';
}

/**
 * The 5×5 board, the same on every screen. Unrevealed cards are plain unless `key` is on and the view carries their
 * colour (only a leader's phone, or after the board). `votes` puts markers on cells: names on a teammate's phone, dots
 * elsewhere. With `onPick`, each hidden card is a button.
 */
export function CardGrid({
  cards,
  lang,
  showKey = false,
  onPick,
  selected = null,
  votes,
  last = null,
  big = false,
}: {
  cards: CardView[];
  lang: 'en' | 'bn';
  showKey?: boolean;
  onPick?: (card: number) => void;
  selected?: number | null;
  votes?: Map<number, string[]>;
  last?: number | null;
  big?: boolean;
}) {
  return (
    <ol lang={lang} data-grid className={`grid grid-cols-5 ${big ? 'gap-[0.7vw]' : 'gap-1'}`}>
      {cards.map((card, i) => {
        const marks = votes?.get(i) ?? [];
        const keyed = !card.revealed && showKey && card.kind !== null;
        const cell = `relative flex h-full w-full items-center justify-center text-center font-extrabold leading-tight ring-2 break-words hyphens-auto transition ${
          big ? 'min-h-[14vh] rounded-[0.9vw] px-[0.4vw] text-[2.1vw]' : 'min-h-12 rounded-lg px-0.5 py-1 text-[0.6875rem]'
        } ${toneOf(card, showKey)} ${selected === i ? 'ring-4 !ring-sky scale-[1.04]' : ''} ${last === i && big ? 'animate-flip' : ''} ${scriptClass(card.word)}`;
        const body = (
          <>
            {card.kind === 'assassin' && (card.revealed || keyed) && <span aria-hidden className={big ? 'mr-[0.3vw]' : 'mr-0.5'}>☠</span>}
            <span className="min-w-0">{card.word}</span>
            {marks.length > 0 && <VoteMarks names={marks} big={big} />}
          </>
        );
        return (
          // `data-kind` only ever holds what this screen was sent: on a TV or a guesser's phone, nothing for hidden cards.
          <li key={i} data-card={i} data-kind={card.kind ?? undefined} data-revealed={card.revealed || undefined} className="min-w-0">
            {onPick && !card.revealed ? (
              <button type="button" className={`${cell} active:scale-95`} onClick={() => onPick(i)}>
                {body}
              </button>
            ) : (
              <div className={cell}>{body}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** Votes on a card: initials on a phone, plain dots on the TV. */
function VoteMarks({ names, big }: { names: string[]; big: boolean }) {
  if (big) {
    return (
      <span data-votes={names.length} className="absolute right-[0.5vw] top-[0.5vw] flex gap-[0.3vw]">
        {names.map((_, i) => (
          <span key={i} className="h-[1.3vw] w-[1.3vw] rounded-full bg-sky ring-[0.2vw] ring-night-950" />
        ))}
      </span>
    );
  }
  return (
    <span data-votes={names.length} className="absolute -right-1 -top-1.5 flex">
      {names.slice(0, 3).map((n, i) => (
        <span key={i} className="-ml-1 grid h-4 min-w-4 place-items-center rounded-full bg-sky px-0.5 text-[0.55rem] font-black text-night-950 ring-2 ring-night-900">
          {n === '' ? '' : [...n][0]!.toUpperCase()}
        </span>
      ))}
      {names.length > 3 && <span className="-ml-1 grid h-4 min-w-4 place-items-center rounded-full bg-sky text-[0.55rem] font-black text-night-950 ring-2 ring-night-900">+{names.length - 3}</span>}
    </span>
  );
}

/** Votes for the guessing team, by card: names (or blanks when names don't matter). */
export function votesByCard(view: GridView, withNames: boolean) {
  const out = new Map<number, string[]>();
  for (const v of view.board?.votes ?? []) {
    if (v.choice === 'end') continue;
    const name = withNames ? view.players.find((p) => p.id === v.voter)?.name ?? '?' : '';
    out.set(v.choice, [...(out.get(v.choice) ?? []), name]);
  }
  return out;
}

/** How a board ended, as a headline and its colour: the winner's, or the alarm colour for the assassin. */
export function endingOf(view: GridView, text: GridText): { headline: string; tone: string } {
  const b = view.board!;
  if (b.ending === 'host' || !b.winner) return { headline: text.t.stopped, tone: '' };
  if (b.ending === 'assassin') return { headline: `☠ ${text.t.assassinFound(text.t.team[grid.otherTeam(b.winner)])}`, tone: 'text-mafia' };
  return { headline: text.t.wins(text.t.team[b.winner]), tone: TEAM_STYLE[b.winner].text };
}

/** A team's name in its colour. */
export function TeamName({ team, text, className = '' }: { team: Team; text: GridText; className?: string }) {
  return <span className={`font-black ${TEAM_STYLE[team].text} ${className}`}>{text.t.team[team]}</span>;
}

/** The colour legend under a board that shows the key. */
export function KeyLegend({ text, big = false }: { text: GridText; big?: boolean }) {
  const item = big ? 'gap-[0.5vw] text-[1.3vw]' : 'gap-1.5 text-xs';
  const swatch = big ? 'h-[1.2vw] w-[1.2vw] rounded-[0.3vw]' : 'h-3 w-3 rounded';
  return (
    <div className={`flex flex-wrap justify-center font-bold text-mist ${big ? 'gap-x-[1.5vw] gap-y-[0.4vw]' : 'gap-x-3 gap-y-1'}`}>
      {(['a', 'b'] as const).map((team) => (
        <span key={team} className={`flex items-center ${item}`}>
          <span className={`${swatch} ${TEAM_STYLE[team].bg}`} /> {text.t.team[team]}
        </span>
      ))}
      <span className={`flex items-center ${item}`}>
        <span className={`${swatch} bg-night-800 ring-1 ring-white/20`} /> {text.t.bystander}
      </span>
      <span className={`flex items-center ${item}`}>
        <span className={`${swatch} bg-black ring-1 ring-mafia`} /> ☠ {text.t.assassin}
      </span>
    </div>
  );
}

/** A little board of tiles, some gold and some purple: the home screen's picture for the grid game. */
export function GridArt({ className = '', big = false }: { className?: string; big?: boolean }) {
  const tiles = ['a', '', 'b', '', 'b', 'a', '', 'a', ''] as const;
  const size = big ? 'h-[3.4vw] w-[5vw] rounded-[0.6vw]' : 'h-9 w-12 rounded-lg';
  return (
    <div aria-hidden className={`flex justify-center ${className}`}>
      <div className={`grid grid-cols-3 animate-float ${big ? 'gap-[0.5vw]' : 'gap-1.5'}`}>
        {tiles.map((tile, i) => (
          <div
            key={i}
            className={`${size} ring-1 ring-white/10 ${tile === 'a' ? 'bg-sun' : tile === 'b' ? 'bg-neutral' : 'bg-gradient-to-b from-night-600 to-night-800'}`}
          />
        ))}
      </div>
    </div>
  );
}
