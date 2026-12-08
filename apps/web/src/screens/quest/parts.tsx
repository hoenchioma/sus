import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { quest } from '@sus/engine';
import { QuestArt } from '../../art/QuestArt';
import { Card, Chip } from '../../components/ui';
import { useStored } from '../../lib/storage';
import { cardName, formatNumber, questTerms, uiText, type Lang, type QuestSkinId, type QuestTerms, type UiText } from '../../skins/quest';

export interface QuestText {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: UiText;
  terms: QuestTerms;
  num: (n: number) => string;
  /** Rewrites every digit in a string (timers, codes) into Bangla digits when the language is Bangla. */
  digits: (s: string) => string;
  time: (seconds: number) => string;
  font: string;
}

export function useQuestText(skin: QuestSkinId): QuestText {
  const [stored, setLang] = useStored<Lang>('sus.lang', 'bn');
  const lang: Lang = skin === 'polashi' ? stored : 'en';
  return useMemo(
    () => ({
      lang,
      setLang,
      t: uiText(skin, lang),
      terms: questTerms(skin, lang),
      num: (n: number) => formatNumber(n, lang),
      digits: (str: string) => (lang === 'bn' ? str.replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]!) : str),
      time: (seconds: number) => {
        const str = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
        return lang === 'bn' ? str.replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]!) : str;
      },
      font: lang === 'bn' ? 'font-bangla' : '',
    }),
    [lang, setLang, skin],
  );
}

export function LangToggle({ text, skin }: { text: QuestText; skin: QuestSkinId }) {
  if (skin !== 'polashi') return null;
  return (
    <div className="flex gap-1 rounded-full bg-night-800 p-1">
      {(['bn', 'en'] as const).map((l) => (
        <button
          key={l}
          onClick={() => text.setLang(l)}
          className={`rounded-full px-3 py-1 text-sm font-extrabold ${text.lang === l ? 'bg-sky text-night-950' : 'text-mist'}`}
        >
          {l === 'bn' ? 'বাং' : 'EN'}
        </button>
      ))}
    </div>
  );
}

/**
 * The last guess, while it's open: the good side has won three rounds, but the game isn't over until the guesser has
 * named who they think the protected character is. Shown at the top of every phone and on the TV.
 */
export function LastGuess({ text, rounds, big = false, children }: { text: QuestText; rounds: number; big?: boolean; children?: React.ReactNode }) {
  const { t, terms } = text;
  const win = (side: quest.Side) => `${terms.sides[side]} ${t.wins[side]}`;
  return (
    <div
      role="status"
      data-last-guess
      className={`rounded-card bg-sun/10 ring-2 ring-sun/70 ${big ? 'max-w-[80vw] p-[2.5vw] text-center' : 'p-5'}`}
    >
      <div className={`font-black text-sun ${big ? 'text-[4.5vw] leading-none' : 'text-2xl leading-tight'}`}>⏳ {t.lastGuess.title}</div>
      <p className={`font-bold text-ink ${big ? 'mt-[1.2vw] text-[2.4vw]' : 'mt-2 text-base'}`}>
        {t.lastGuess.body({ good: terms.sides.good, rounds, chapters: terms.chapters, guesser: terms.guesser, protectedRole: terms.roleNames.merlin })}
      </p>
      <p className={`font-bold text-mist ${big ? 'mt-[0.8vw] text-[2vw]' : 'mt-1 text-sm'}`}>{t.lastGuess.stakes(win('evil'), win('good'))}</p>
      {children}
    </div>
  );
}

const SIDE_COLOR = { good: 'text-village', evil: 'text-mafia' } as const;

export function ChapterTrack({
  teams,
  doubleFail,
  results,
  chapter,
  text,
  big = false,
  onPick,
  guessPending = false,
}: {
  teams: number[];
  doubleFail: boolean[];
  results: { winner: quest.Side }[];
  chapter: number;
  text: QuestText;
  big?: boolean;
  /** Makes the rounds played so far tappable (to see their votes). */
  onPick?: (chapter: number) => void;
  /** The good side has its three rounds, but the last guess is still open: the track mustn't read as over. */
  guessPending?: boolean;
}) {
  return (
    <div>
      <div className="grid grid-cols-5 gap-2">
        {teams.map((size, i) => {
          const result = results[i];
          const current = i + 1 === chapter && !result;
          const Cell = onPick && (result || current) ? 'button' : 'div';
          return (
            <Cell
              key={i}
              {...(Cell === 'button' ? { type: 'button' as const, onClick: () => onPick!(i + 1), 'aria-label': `${text.terms.chapter} ${i + 1}` } : {})}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-2xl ring-2 transition ${
                result?.winner === 'good'
                  ? 'bg-village/25 ring-village'
                  : result?.winner === 'evil'
                    ? 'bg-mafia/25 ring-mafia'
                    : current
                      ? 'bg-night-600 ring-sky'
                      : 'bg-night-800 ring-white/5'
              }`}
            >
              <span className={`font-black tabular-nums ${big ? 'text-[3vw]' : 'text-2xl'}`}>{text.num(size)}</span>
              {doubleFail[i] && <span className={`font-black text-sun ${big ? 'text-[1.4vw]' : 'text-[10px]'}`}>★ {text.t.twoNeeded}</span>}
              {result && <span className={`absolute -right-1 -top-1 ${big ? 'text-[2vw]' : 'text-lg'}`}>{result.winner === 'good' ? '🛡️' : '🗡️'}</span>}
            </Cell>
          );
        })}
      </div>
      {guessPending && (
        <div
          data-guess-pending
          className={`mt-2 flex items-center justify-center gap-2 rounded-2xl bg-sun/15 font-black text-sun ring-1 ring-sun/50 animate-pulse ${big ? 'py-[0.8vw] text-[2vw]' : 'py-1.5 text-sm'}`}
        >
          ⏳ {text.t.lastGuess.pending}
        </div>
      )}
    </div>
  );
}

export function RejectionTrack({ count, text, big = false }: { count: number; text: QuestText; big?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`font-bold text-mist ${big ? 'text-[1.4vw]' : 'text-xs'}`}>{text.t.rejections}</span>
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={`rounded-full ${big ? 'h-[1.6vw] w-[1.6vw]' : 'h-3 w-3'} ${i <= count ? (i === 5 ? 'bg-mafia' : 'bg-sun') : 'bg-night-600'}`}
        />
      ))}
    </div>
  );
}

export function CharacterReveal({
  card,
  role,
  text,
  knows,
}: {
  card: string;
  role: quest.QuestRole;
  text: QuestText;
  knows?: { kind: string; players: { name: string; card?: string }[] };
}) {
  const side = quest.sideOf(role);
  return (
    <div className={`flex flex-col items-center text-center ${text.font}`}>
      <QuestArt card={card} className="h-32 w-32" />
      <div className={`mt-1 text-xs font-black uppercase tracking-widest ${SIDE_COLOR[side]}`}>{text.terms.sides[side]}</div>
      <div className="text-2xl font-black leading-tight">{cardName(card, text.lang)}</div>
      {quest.hasPower(role) && cardName(card, text.lang) !== text.terms.roleNames[role] && (
        <div className="text-sm font-bold text-mist">{text.terms.roleNames[role]}</div>
      )}
      <p className="mt-2 text-sm font-bold text-ink/90">{text.terms.powers[role]}</p>
      <ul className="mt-2 w-full space-y-1.5 text-left text-xs leading-snug text-mist">
        <li>
          🏆 <span className="font-bold">{text.t.howToWin}:</span> {text.terms.goals[side]}
        </li>
        <li>
          💡 <span className="font-bold">{text.t.tip}:</span> {text.terms.tips[role]}
        </li>
      </ul>
      {knows && (
        <div className="mt-3 w-full rounded-2xl bg-night-800/80 p-3 text-left text-sm">
          {knows.kind === 'none' ? (
            <span className="text-mist">{text.t.knowNothing}</span>
          ) : (
            <>
              <div className="font-bold text-mist">{text.t.youKnow[knows.kind as 'evil' | 'merlinCandidates' | 'team']}</div>
              <div className="mt-1 font-extrabold">{knows.players.map((p) => p.name + (p.card ? ` (${cardName(p.card, text.lang)})` : '')).join(', ') || '—'}</div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export function QuestSettingsPanel({
  players,
  rules,
  preset,
  skin,
  text,
  onChange,
  extra,
  served,
}: {
  players: number;
  rules: quest.QuestRuleChoices;
  preset: quest.QuestPresetId;
  skin: QuestSkinId;
  text: QuestText;
  onChange: (patch: { rules?: quest.QuestRuleChoices; preset?: quest.QuestPresetId; skin?: QuestSkinId }) => void;
  extra?: React.ReactNode;
  /** A room's lean and table as its server works them out, when it sends them: they win over this phone's own. */
  served?: { balance?: quest.QuestBalance | null; table?: quest.Table | null };
}) {
  const n = Math.max(quest.MIN_QUEST_PLAYERS, Math.min(quest.MAX_QUEST_PLAYERS, players));
  const resolved = quest.resolveQuestRules(rules, n);
  const balance = served?.balance ?? quest.questBalance(rules, n);
  const table = served?.table ?? quest.tableFor(n, rules);
  const { t } = text;
  const powers = ['percival', 'morgana', 'mordred', 'oberon', 'lady'] as const;
  const warningText: Record<string, string> = { experimental: t.experimental, ladySmall: t.ladySmall, oberonStrong: t.oberonStrong };

  return (
    <div className={`flex flex-col gap-3 ${text.font}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1 rounded-full bg-night-800 p-1">
          {(['polashi', 'avalon'] as const).map((s) => (
            <Chip key={s} active={skin === s} onClick={() => onChange({ skin: s })}>
              {questTerms(s, text.lang).game}
            </Chip>
          ))}
        </div>
        <LangToggle text={text} skin={skin} />
      </div>

      <Card className="!p-4">
        <div className="flex items-baseline justify-between">
          <span className="font-black">{text.terms.sides.good} ⇄ {text.terms.sides.evil}</span>
          <span className="text-sm font-bold tabular-nums text-mist">
            {text.num(table.good)} / {text.num(table.evil)}
          </span>
        </div>
        <div className="relative mt-2 h-3 rounded-full bg-gradient-to-r from-mafia via-sun to-village">
          <span
            className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink shadow-[0_0_12px_rgba(255,255,255,0.7)] transition-all duration-500"
            style={{ left: `${Math.max(4, Math.min(96, 50 + balance.score * 6))}%` }}
          />
        </div>
        {balance.warnings.map((w) => (
          <p key={w} className="mt-2 text-sm text-sun">
            ⚠ {warningText[w] ?? w}
          </p>
        ))}
      </Card>

      <div className="flex flex-wrap gap-2">
        {(Object.keys(quest.QUEST_PRESETS) as quest.QuestPresetId[]).map((id) => (
          <Chip key={id} active={preset === id} onClick={() => onChange({ preset: id, rules: { ...quest.QUEST_PRESETS[id].rules } })}>
            {t.preset[id]}
          </Chip>
        ))}
      </div>

      <div className="text-xs font-black uppercase tracking-widest text-haze">{t.powers}</div>
      <ul className="flex flex-col gap-2">
        {powers.map((id) => {
          const status = resolved.status[id]!;
          const on = resolved.values[id] === true;
          const locked = status.kind === 'locked';
          const role = id === 'lady' ? null : (id as quest.QuestRole);
          return (
            <li key={id}>
              <button
                disabled={locked}
                onClick={() => onChange({ rules: { ...rules, [id]: !on } })}
                className={`flex w-full items-center gap-3 rounded-2xl p-2 pr-4 text-left ring-1 transition disabled:opacity-45 ${on ? 'bg-night-600 ring-sky' : 'bg-night-800/70 ring-white/5'}`}
              >
                {role ? (
                  <QuestArt card={skin === 'polashi' ? { percival: 'mohonLal', morgana: 'ghoseti', mordred: 'rayDurlov', oberon: 'umichad' }[id as 'percival'] : role} className="h-12 w-12 shrink-0" />
                ) : (
                  <div className="grid h-12 w-12 shrink-0 place-items-center text-3xl">🕵️</div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="font-extrabold">{role ? text.terms.roleNames[role] : text.terms.spy}</div>
                  <div className="text-xs text-mist">
                    {locked
                      ? `🔒 ${text.lang === 'bn' ? t.locked : status.reason}`
                      : role
                        ? text.terms.powers[role]
                        : rules.lady === quest.SPY_FROM_7 && n < 7
                          ? t.spyFrom7
                          : `${text.terms.spy}: ${t.spyPick}`}
                  </div>
                </div>
                <span className={`h-6 w-11 shrink-0 rounded-full p-0.5 transition ${on ? 'bg-sky' : 'bg-night-600'}`}>
                  <span className={`block h-5 w-5 rounded-full bg-ink transition ${on ? 'translate-x-5' : ''}`} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <label className="flex items-center justify-between rounded-2xl bg-night-800/70 p-4 font-extrabold">
        {t.rule.anonymousVotes}
        <input type="checkbox" checked={!!rules.anonymousVotes} onChange={(e) => onChange({ rules: { ...rules, anonymousVotes: e.target.checked } })} />
      </label>
      {extra}
    </div>
  );
}

export function SeatList({
  players,
  commander,
  team,
  spy,
  pastSpies = [],
  selected,
  onToggle,
  text,
}: {
  players: { id: string; name: string; absent?: boolean }[];
  commander?: string;
  team?: string[] | null;
  spy?: string | null;
  pastSpies?: string[];
  selected?: string[];
  onToggle?: (id: string) => void;
  text: QuestText;
}) {
  return (
    <ul className="grid grid-cols-2 gap-2">
      {players.map((p) => {
        const isSelected = selected?.includes(p.id);
        return (
          <li key={p.id}>
            <button
              disabled={!onToggle}
              onClick={() => onToggle?.(p.id)}
              className={`flex min-h-14 w-full items-center gap-1.5 rounded-2xl px-3 py-2 text-left font-extrabold ring-1 transition active:scale-95 disabled:active:scale-100 ${
                isSelected ? 'bg-sky text-night-950 ring-sky' : team?.includes(p.id) ? 'bg-night-600 ring-sun' : 'bg-night-800 ring-white/5'
              } ${p.absent ? 'opacity-50' : ''}`}
            >
              <span className="line-clamp-2 min-w-0 flex-1 break-words leading-tight">{p.name}</span>
              <span className="flex shrink-0 flex-col items-center text-sm leading-none">
                {commander === p.id && <span title={text.terms.commander}>👑</span>}
                {team?.includes(p.id) && !onToggle && <span title={text.t.team}>⚔️</span>}
                {spy === p.id && <span title={text.terms.spy}>🕵️</span>}
                {spy !== p.id && pastSpies.includes(p.id) && <span className="opacity-50">🕵️</span>}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The host can change how many go on each round's team. The default is the table's sizes for this many players and
 * these characters, so they change as characters are switched on and off; the host's own sizes stay until reset.
 */
export function TeamSizes({
  players,
  rules,
  custom,
  text,
  onChange,
  served,
}: {
  players: number;
  rules: quest.QuestRuleChoices;
  custom: quest.CustomTeams | null;
  text: QuestText;
  onChange: (t: quest.CustomTeams | null) => void;
  /** The standard sizes as the room's server works them out, when it sends them: they win over this phone's own. */
  served?: number[];
}) {
  const standard = served ?? quest.tableFor(players, rules).teams;
  const sizes = custom && custom.players === players && quest.validTeams(custom) ? custom.sizes : standard;
  const isStandard = sizes.every((s, i) => s === standard[i]);
  const set = (i: number, by: number) => {
    const next = sizes.map((s, j) => (j === i ? Math.min(players, Math.max(1, s + by)) : s));
    onChange(next.every((s, j) => s === standard[j]) ? null : { players, sizes: next });
  };
  return (
    <div className="rounded-2xl bg-night-800/70 p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="font-extrabold">{text.t.teamSizes}</span>
        {!isStandard && (
          <Chip active={false} onClick={() => onChange(null)}>
            {text.t.standard}
          </Chip>
        )}
      </div>
      <div className="grid grid-cols-5 gap-1.5">
        {sizes.map((s, i) => (
          <div key={i} className="flex flex-col items-center rounded-xl bg-night-900/60 py-1.5">
            <span className="text-[11px] font-bold text-haze">{text.num(i + 1)}</span>
            <button aria-label={`More on team ${i + 1}`} className="h-8 w-full text-lg font-black text-mist disabled:opacity-30" disabled={s >= players} onClick={() => set(i, 1)}>
              +
            </button>
            <span className={`text-xl font-black tabular-nums ${s === standard[i] ? '' : 'text-sun'}`}>{text.num(s)}</span>
            <button aria-label={`Fewer on team ${i + 1}`} className="h-8 w-full text-lg font-black text-mist disabled:opacity-30" disabled={s <= 1} onClick={() => set(i, -1)}>
              −
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export type VoteHistory = { chapter: number; commander: string; team: string[]; approved: boolean; yes: number; no: number; votes: { name: string; approve: boolean }[] | null }[];

/** One round's team votes, in order (each Commander's team and who voted which way), and how the round went. */
export function RoundVotes({ chapter, history, result, text }: { chapter: number; history: VoteHistory; result?: { winner: quest.Side; betrayals: number }; text: QuestText }) {
  const { t, terms } = text;
  const votes = history.filter((v) => v.chapter === chapter);
  return (
    <div className="flex flex-col gap-3">
      {!votes.length && <p className="text-mist">{t.noVotesYet}</p>}
      {votes.map((v, i) => (
        <div key={i} className="rounded-2xl bg-night-900/60 p-3">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-extrabold">👑 {t.teamOf(v.commander)}</span>
            <span className={`text-sm font-black ${v.approved ? 'text-village' : 'text-mafia'}`}>{t.tally(v.approved, v.yes, v.no)}</span>
          </div>
          <p className="mt-1 text-sm text-mist">{v.team.join(', ')}</p>
          {v.votes ? (
            <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
              {v.votes.map((b) => (
                <li key={b.name} className="flex items-center gap-1.5 truncate">
                  <span>{b.approve ? '👍' : '👎'}</span>
                  <span className="truncate">{b.name}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-haze">{t.secretVotes}</p>
          )}
        </div>
      ))}
      {result && (
        <p className={`text-center font-black ${result.winner === 'good' ? 'text-village' : 'text-mafia'}`}>
          {result.winner === 'good' ? `🛡️ ${terms.success}` : `🗡️ ${text.num(result.betrayals)} × ${terms.betrayal}`}
        </p>
      )}
    </div>
  );
}

/**
 * Drag a list's rows by a handle to reorder them. While dragging, the list shows the new order and the row follows
 * the finger; on release, `onMove(key, to)` is called with the dragged row's key and its new index.
 *
 * The drag is held as "this row, moved this many places", and the finger is followed on the window, so the list can
 * change underneath (someone joining or leaving the lobby) without moving the wrong row or losing the release; a row
 * that disappears ends its drag. After release, the new order stays shown until the list itself changes (or 2 s), so
 * a list that comes back from a server doesn't flick back first.
 */
export function useDragOrder<T>(items: T[], keyOf: (item: T) => string, onMove: (key: string, to: number) => void) {
  type Drag = { key: string; shift: number; dy: number };
  const [drag, setDrag] = useState<Drag | null>(null);
  const [settling, setSettling] = useState<{ key: string; to: number; items: T[] } | null>(null);
  const latest = useRef({ items, keyOf, onMove });
  latest.current = { items, keyOf, onMove };
  const current = useRef<Drag | null>(null);
  const start = useRef({ y: 0, step: 48 });
  // Stops following the finger; also run if the list goes away mid-drag.
  const stopping = useRef<(() => void) | null>(null);
  useEffect(() => () => stopping.current?.(), []);
  useEffect(() => {
    if (!settling) return;
    const t = setTimeout(() => setSettling(null), 2000);
    return () => clearTimeout(t);
  }, [settling]);

  const indexIn = (list: T[], key: string) => list.findIndex((x) => latest.current.keyOf(x) === key);
  const target = (list: T[], d: { key: string; shift: number }) => Math.max(0, Math.min(list.length - 1, indexIn(list, d.key) + d.shift));
  const set = (d: Drag | null) => {
    current.current = d;
    setDrag(d);
  };

  const from = drag ? indexIn(items, drag.key) : -1;
  const live = drag && from >= 0 ? drag : null;
  const planned = live
    ? { key: live.key, to: target(items, live) }
    : settling && settling.items === items && indexIn(items, settling.key) >= 0
      ? settling
      : null;
  const shown = planned
    ? (() => {
        const copy = [...items];
        const [moved] = copy.splice(indexIn(items, planned.key), 1);
        copy.splice(Math.min(planned.to, copy.length), 0, moved!);
        return copy;
      })()
    : items;

  const handle = (i: number) => ({
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
      if (current.current) return;
      const row = e.currentTarget.closest('li');
      const next = row?.nextElementSibling ?? row?.previousElementSibling;
      // One row's height plus the gap, measured from the rows themselves.
      start.current = { y: e.clientY, step: row && next ? Math.abs(next.getBoundingClientRect().top - row.getBoundingClientRect().top) || 48 : 48 };
      setSettling(null);
      set({ key: latest.current.keyOf(shown[i]!), shift: 0, dy: 0 });
      // Only the finger that started the drag moves it; another finger touching the screen is ignored.
      const finger = e.pointerId;
      const move = (ev: PointerEvent) => {
        const d = current.current;
        if (!d || ev.pointerId !== finger) return;
        if (indexIn(latest.current.items, d.key) < 0) return cancel();
        const dy = ev.clientY - start.current.y;
        set({ ...d, dy, shift: Math.round(dy / start.current.step) });
      };
      const up = (ev: PointerEvent) => {
        if (ev.pointerId !== finger) return;
        const d = current.current;
        stop();
        set(null);
        const list = latest.current.items;
        if (!d || indexIn(list, d.key) < 0) return;
        const to = target(list, d);
        if (to === indexIn(list, d.key)) return;
        latest.current.onMove(d.key, to);
        setSettling({ key: d.key, to, items: list });
      };
      const cancel = (ev?: PointerEvent) => {
        if (ev && ev.pointerId !== finger) return;
        stop();
        set(null);
      };
      const stop = () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', cancel);
        stopping.current = null;
      };
      stopping.current = stop;
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', cancel);
    },
    style: { touchAction: 'none' as const, cursor: 'grab' },
  });
  // The row being dragged follows the finger, from wherever the new order has put it.
  const row = (i: number) =>
    live && planned && i === planned.to
      ? { style: { transform: `translateY(${live.dy - (planned.to - from) * start.current.step}px)`, zIndex: 10, position: 'relative' as const }, 'data-dragging': true }
      : {};
  return { shown, handle, row, dragging: live !== null };
}
