import { words } from '@sus/engine';
import type { Lang } from '../../skins/quest';
import type { WordsText } from './text';

export type WordsView = words.WordsRoomView;

/**
 * A word or topic name in the given language. Bangla is optional per word: without it, this is the English. Use it
 * wherever a word is shown, never `word[lang]` or `word.bn`.
 */
export const wordText = words.wordText;

/** The round's topic in the room's word language, as the server named it (not this phone's copy of the topics). */
export const topicName = (round: NonNullable<WordsView['round']>, lang: Lang) => wordText(round.topicName, lang);

/**
 * The language the round's words are shown in, on every screen. In a Bangla room a topic is shown in Bangla only if
 * all its words have Bangla; a mix would leave some cards in English script and others in Bengali, which shows from
 * across the room whose card says "impostor".
 */
export const wordLangOf = (view: WordsView): Lang => {
  const grid = view.round?.grid ?? [];
  return view.settings.lang === 'bn' && grid.length > 0 && grid.every((w) => w.bn?.trim()) ? 'bn' : 'en';
};

/**
 * The big word on the impostor's card, in the room's word language. Kept to one short word so that, from across
 * the room, the impostor's card looks like everyone else's.
 */
export const IMPOSTOR_WORD: words.Word = { en: 'Impostor', bn: 'ছদ্মবেশী' };

/** How the round ended, as a headline. */
export function outcomeOf(result: NonNullable<NonNullable<WordsView['round']>['result']>, text: WordsText) {
  if (!result.caught) return { headline: text.t.escaped, impostorWon: true };
  if (result.guessedRight) return { headline: text.t.guessed, impostorWon: true };
  return { headline: text.t.caughtOut, impostorWon: false };
}

/** Whoever has the most points; joint winners share it. */
export function winnersOf(view: WordsView) {
  const top = Math.max(0, ...view.players.map((p) => p.score));
  return top > 0 ? view.players.filter((p) => p.score === top) : [];
}

/** Three cards, one of them blank: the home screen's picture for the word game. */
export function WordsArt({ className = '', big = false }: { className?: string; big?: boolean }) {
  const card = big ? 'h-[11vw] w-[8vw] text-[1.6vw] rounded-[1.2vw]' : 'h-28 w-20 text-sm rounded-2xl';
  return (
    <div aria-hidden className={`relative flex items-end justify-center -space-x-3 ${className}`}>
      <div className={`${card} grid -rotate-12 translate-y-2 place-items-center bg-gradient-to-b from-night-600 to-night-800 font-black ring-1 ring-white/10 animate-float [animation-delay:-2s]`}>
        আম
      </div>
      <div className={`${card} relative z-10 grid place-items-center bg-gradient-to-b from-sun/90 to-[#e09a2c] font-black text-night-950 shadow-[0_12px_30px_-10px_rgba(255,200,87,0.7)] animate-float`}>
        <span className={big ? 'text-[4vw]' : 'text-4xl'}>?</span>
      </div>
      <div className={`${card} grid rotate-12 translate-y-2 place-items-center bg-gradient-to-b from-night-600 to-night-800 font-black ring-1 ring-white/10 animate-float [animation-delay:-4s]`}>
        Mango
      </div>
    </div>
  );
}

/** The phone's interface language, shared with Polashi and the other word game. */
export function LangToggle({ text }: { text: Pick<WordsText, 'lang' | 'setLang'> }) {
  return (
    <div className="flex gap-1 rounded-full bg-night-800 p-1">
      {(['bn', 'en'] as const).map((l) => (
        <button
          key={l}
          onClick={() => text.setLang(l)}
          aria-pressed={text.lang === l}
          className={`rounded-full px-3 py-1 text-sm font-extrabold ${text.lang === l ? 'bg-sky text-night-950' : 'text-mist'}`}
        >
          {l === 'bn' ? 'বাং' : 'EN'}
        </button>
      ))}
    </div>
  );
}

/** Players by score, highest first, with this round's points beside them. */
export function Scoreboard({
  view,
  text,
  points,
  big = false,
}: {
  view: WordsView;
  text: WordsText;
  points?: Record<string, number>;
  big?: boolean;
}) {
  const rows = view.players.filter((p) => !p.absent || p.score > 0).sort((a, b) => b.score - a.score);
  const top = rows[0]?.score ?? 0;
  return (
    <ol className={`flex flex-col ${big ? 'gap-[0.6vw]' : 'gap-1.5'}`}>
      {rows.map((p) => {
        const gained = points?.[p.id];
        const leading = top > 0 && p.score === top;
        return (
          <li
            key={p.id}
            className={`flex items-center rounded-2xl text-left font-bold ${big ? 'gap-[1vw] px-[1.4vw] py-[0.6vw] text-[1.8vw]' : 'gap-2 px-3 py-2'} ${
              leading ? 'bg-sun/15 text-sun' : 'bg-night-800'
            } ${p.absent ? 'opacity-50' : ''}`}
          >
            <span className="min-w-0 flex-1 truncate">
              {leading && '★ '}
              {p.name}
            </span>
            {gained ? <span className="font-black text-village">+{text.num(gained)}</span> : null}
            <span className={`text-right font-black tabular-nums ${big ? 'w-[4vw]' : 'w-8'}`}>{text.num(p.score)}</span>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * The round's words as a grid, in the order the server dealt them, so every phone and the TV show the same thing,
 * 3 across and 4 down. `secret` lights up the word's cell and `guess` marks the impostor's
 * guess; with `onPick`, each cell is a button that picks that cell. `subtle` marks the secret with only a faint
 * outline, for a player checking their word mid-round: a bright cell would show a neighbour which word it is.
 */
export function WordGrid({
  grid,
  lang,
  secret = null,
  guess = null,
  onPick,
  big = false,
  subtle = false,
}: {
  grid: words.WordChoice[];
  lang: Lang;
  secret?: number | null;
  guess?: number | null;
  onPick?: (cell: number) => void;
  big?: boolean;
  subtle?: boolean;
}) {
  return (
    <ol lang={lang} className={`grid grid-cols-3 ${big ? 'gap-[0.7vw]' : 'gap-1.5'} ${lang === 'bn' ? 'font-bangla' : ''}`}>
      {grid.map((word, i) => {
        const isWord = i === secret;
        const isGuess = i === guess;
        const tone = isWord
          ? subtle
            ? 'bg-night-800 text-ink ring-sun/45'
            : 'bg-sun text-night-950 ring-sun'
          : isGuess ? 'bg-mafia/15 text-ink ring-mafia' : 'bg-night-800 text-ink ring-white/5';
        const mark = isGuess ? (isWord ? '\u00a0✓' : '\u00a0✗') : '';
        const cell = `flex h-full w-full items-center justify-center text-center font-extrabold leading-tight ring-2 break-words hyphens-auto transition ${
          big ? 'min-h-[4.2vw] rounded-[1vw] px-[0.6vw] py-[0.3vw] text-[1.7vw]' : 'min-h-[3.25rem] rounded-xl px-1 py-1 text-[0.8125rem]'
        } ${tone}`;
        return (
          // Only the lit cell carries `aria-current`, and only while it is lit.
          <li key={word.id} aria-current={isWord || undefined} data-guess={isGuess || undefined} className="min-w-0">
            {onPick ? (
              <button type="button" className={`${cell} active:scale-95`} onClick={() => onPick(i)}>
                {wordText(word, lang)}
              </button>
            ) : (
              <div className={cell}>
                {wordText(word, lang)}
                {mark}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/**
 * The speaking order, shuffled when the round was dealt, as a plain numbered list. Nobody's turn is tracked: the
 * players go round out loud, and the host ends the clues.
 */
export function SpeakingOrder({ view, text, big = false }: { view: WordsView; text: WordsText; big?: boolean }) {
  const r = view.round!;
  const nameOf = (id: string) => view.players.find((p) => p.id === id);
  return (
    <ol className={`flex flex-wrap ${big ? 'justify-center gap-[0.8vw]' : 'gap-1.5'}`}>
      {r.order.map((id, i) => {
        const p = nameOf(id);
        return (
          <li
            key={id}
            className={`flex items-center rounded-full bg-night-800 font-extrabold ring-2 ring-white/5 ${big ? 'gap-[0.6vw] px-[1.3vw] py-[0.5vw] text-[1.8vw]' : 'gap-1.5 px-3 py-1.5 text-sm'} ${
              p?.absent ? 'line-through opacity-40' : ''
            }`}
          >
            <span className={`tabular-nums text-sky ${big ? 'text-[1.4vw]' : 'text-xs'}`}>{text.num(i + 1)}</span>
            {p?.name ?? '?'}
          </li>
        );
      })}
    </ol>
  );
}
