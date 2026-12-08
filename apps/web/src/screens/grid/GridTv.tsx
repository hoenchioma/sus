import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import type { grid } from '@sus/engine';
import { Button } from '../../components/ui';
import { inTvApp, unlockAudio, useQuestCues } from '../../lib/audio';
import { formatClock, useRoom } from '../../lib/room';
import { useWakeLock } from '../../lib/wakeLock';
import { FullscreenButton } from '../../components/FullscreenButton';
import { BoardWord, CardGrid, endingOf, GridArt, KeyLegend, TEAM_STYLE, votesByCard, type GridView } from './parts';
import { GRID_TEXT, type GridText } from './text';

type View = GridView;

/**
 * The shared screen, where the game is mostly played. Like the phones, it is in English and says its lines in English;
 * only the board's words follow the room's word language. It is never sent the colour of a hidden card, so it shows
 * only the words, what has been revealed, and (at the end) the whole key.
 */
export function GridTv({ code }: { code: string }) {
  const { view, status, quotaResetAt, storageFullUntil } = useRoom<View, grid.GridCommand>(code, 'tv');
  const text = GRID_TEXT;
  const [sound, setSound] = useState(() => inTvApp && (void unlockAudio(), true));
  useWakeLock();
  useQuestCues(view?.cue ?? null, { enabled: sound, skin: 'grid', lang: text.lang, lines: text.t.cues });

  if (status === 'missing') return <div className="grid min-h-dvh place-items-center text-[3vw] font-black">{text.t.roomMissing(code)}</div>;
  if (status === 'quota') {
    return (
      <div className="grid min-h-dvh place-items-center p-[4vw] text-center text-[2.5vw] font-black">
        {text.t.quotaBody(formatClock(quotaResetAt ?? Date.now(), text.lang))}
      </div>
    );
  }
  if (!view) return <div className="grid min-h-dvh place-items-center text-[3vw] font-black">…</div>;
  const b = view.board;

  return (
    <div className="flex h-dvh flex-col gap-[1.2vw] overflow-hidden px-[2.5vw] py-[1.6vw]">
      <header className="flex items-center justify-between">
        <div className="text-[2vw] font-black">
          {text.t.game} <span className="text-mist">· {view.code}</span>
          {view.phase !== 'lobby' && b && <span className="text-mist"> · {text.t.board(b.number)}</span>}
        </div>
        <div className="flex items-center gap-3">
          {!sound && (
            <Button tone="ghost" onClick={() => setSound((void unlockAudio(), true))}>
              🔊
            </Button>
          )}
          <FullscreenButton />
        </div>
      </header>
      {storageFullUntil && (
        <p className="rounded-2xl bg-sun/15 px-[2vw] py-[0.6vw] text-center text-[1.4vw] font-bold text-sun">{text.t.quotaBanner(formatClock(storageFullUntil, text.lang))}</p>
      )}
      <main className="flex min-h-0 flex-1 items-center justify-center">
        {view.phase === 'lobby' && <Lobby view={view} text={text} />}
        {view.phase !== 'lobby' && b && <Play view={view} text={text} />}
      </main>
    </div>
  );
}

function Lobby({ view, text }: { view: View; text: GridText }) {
  const { t } = text;
  const [qr, setQr] = useState('');
  const url = `${location.origin}/play/${view.code}`;
  useEffect(() => {
    QRCode.toString(url, { type: 'svg', margin: 0, color: { dark: '#eef1ff', light: '#00000000' } }).then(setQr);
  }, [url]);
  const present = view.players.filter((p) => !p.absent);
  const vote = view.settings.mode === 'vote';
  return (
    <div className="grid w-full grid-cols-[30vw_1fr] items-center gap-[4vw]">
      <div className="flex flex-col items-center">
        <div className="w-[22vw] rounded-[2vw] bg-night-800 p-[1.8vw]" dangerouslySetInnerHTML={{ __html: qr }} />
        <div className="mt-[1vw] text-[6.5vw] font-black leading-none tracking-[0.2em]">{view.code}</div>
      </div>
      <div className="flex flex-col gap-[1.5vw]">
        <div className="flex items-center gap-[2vw]">
          <GridArt big />
          <div>
            <div className="text-[1.4vw] font-black uppercase tracking-widest text-haze">{t.mode}</div>
            <div className="text-[2.6vw] font-black leading-tight">{t.modes[view.settings.mode].name}</div>
            <div className="text-[1.6vw] font-bold text-mist">
              {t.hardness}: <span className="text-ink">{t.hardnesses[view.settings.hardness].name}</span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-[1.2vw]">
          {(['a', 'b'] as const).map((team) => {
            const leader = present.find((p) => p.id === view.leaders[team]);
            const members = vote ? present.filter((p) => p.team === team && p.id !== leader?.id) : [];
            return (
              <div key={team} className={`rounded-[1.4vw] p-[1.2vw] ring-[0.25vw] ${TEAM_STYLE[team].soft} ${TEAM_STYLE[team].ring}`}>
                <div className={`text-[2.4vw] font-black leading-tight ${TEAM_STYLE[team].text}`}>{t.team[team]}</div>
                <div className="mt-[0.4vw] text-[1.8vw] font-bold">
                  <span className="text-mist">{t.leader}: </span>
                  {leader ? leader.name : <span className="text-haze">—</span>}
                </div>
                {members.length > 0 && <div className="mt-[0.4vw] text-[1.5vw] font-bold text-mist">{members.map((p) => p.name).join(', ')}</div>}
              </div>
            );
          })}
        </div>
        <div className="text-[1.6vw] font-bold text-mist">
          {t.players} · {text.num(present.length)}: <span className="text-ink">{present.map((p) => p.name).join(', ')}</span>
        </div>
        <ol className="list-decimal space-y-[0.3vw] pl-[2vw] text-[1.35vw] leading-snug text-mist">
          {t.rules.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function Play({ view, text }: { view: View; text: GridText }) {
  const b = view.board!;
  const { t } = text;
  const over = view.phase === 'over';
  const vote = view.settings.mode === 'vote' && !over;
  const ending = over ? endingOf(view, text) : null;
  const endVotes = b.votes.filter((v) => v.choice === 'end').length;
  return (
    <div className="grid h-full w-full grid-cols-[1fr_23vw] items-center gap-[2vw]">
      <div className="flex flex-col gap-[1vw]">
        <CardGrid cards={b.cards} lang={view.settings.lang} showKey={over} votes={vote ? votesByCard(view, false) : undefined} last={b.last} big />
        {over && <KeyLegend text={text} big />}
      </div>
      <aside className="flex flex-col gap-[1.2vw]">
        {over && ending ? (
          <div className="text-center">
            <div className={`text-[3vw] font-black leading-tight animate-rise ${ending.tone}`}>{ending.headline}</div>
            {b.ending === 'assassin' && b.winner && <div className={`mt-[0.5vw] text-[2.2vw] font-black ${TEAM_STYLE[b.winner].text}`}>{t.wins(t.team[b.winner])}</div>}
          </div>
        ) : (
          <div className={`rounded-[1.4vw] p-[1.2vw] text-center ring-[0.25vw] ${TEAM_STYLE[b.turn].soft} ${TEAM_STYLE[b.turn].ring}`}>
            <div data-turn={b.turn} className={`text-[2.6vw] font-black leading-tight ${TEAM_STYLE[b.turn].text}`}>
              {t.turnOf(b.turn)}
            </div>
            {b.clue ? (
              <>
                <div className="mt-[0.8vw] text-[1.2vw] font-black uppercase tracking-widest text-haze">{t.clue}</div>
                <div data-clue className="break-words text-[3.4vw] font-black leading-tight">
                  <BoardWord word={b.clue.word} /> <span className={TEAM_STYLE[b.turn].text}>{text.num(b.clue.count)}</span>
                </div>
                <div className="text-[1.6vw] font-bold text-mist">{t.guessesLeft(b.guessesLeft ?? 0)}</div>
              </>
            ) : (
              <div className="mt-[0.6vw] text-[1.5vw] font-bold text-mist">{t.noClue}</div>
            )}
            {vote && (
              <div className="mt-[0.8vw] text-[1.4vw] font-bold text-mist">
                {t.votesNeeded(b.needed, b.voters)}
                {endVotes > 0 && (
                  <div className="text-ink">
                    ✋ {t.voteEnd}: {text.num(endVotes)}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        <div className="grid grid-cols-2 gap-[0.8vw]">
          {(['a', 'b'] as const).map((team) => (
            <div key={team} className={`rounded-[1.2vw] bg-night-800/80 p-[0.8vw] text-center ring-[0.2vw] ${b.turn === team && !over ? TEAM_STYLE[team].ring : 'ring-white/5'}`}>
              <div data-left={team} className={`text-[4.5vw] font-black leading-none tabular-nums ${TEAM_STYLE[team].text}`}>
                {text.num(b.left[team])}
              </div>
              <div className={`mt-[0.4vw] text-[1.5vw] font-black leading-tight ${TEAM_STYLE[team].text}`}>{t.team[team]}</div>
              <div className="text-[1.2vw] font-bold leading-tight text-mist">{t.wordsLeft}</div>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
