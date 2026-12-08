import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import type { words } from '@sus/engine';
import { Button } from '../../components/ui';
import { inTvApp, unlockAudio, useQuestCues } from '../../lib/audio';
import { formatClock, useRoom, useSecondsLeft } from '../../lib/room';
import { useWakeLock } from '../../lib/wakeLock';
import { FullscreenButton } from '../../components/FullscreenButton';
import { outcomeOf, Scoreboard, scriptClass, SpeakingOrder, topicName, winnersOf, wordLangOf, WordGrid, WordsArt, wordText, type WordsView } from './parts';
import { WORDS_TEXT, type WordsText } from './text';

type View = WordsView;

/**
 * The shared screen. Like the phones, it is in English and says its lines in English; only the words and the topic
 * follow the room's word language. It never shows the word or who the impostor is until the round's result. From the
 * clues on it shows the topic's grid of words, with nothing lit until the result.
 */
export function WordsTv({ code }: { code: string }) {
  const { view, status, clockOffset, quotaResetAt, storageFullUntil } = useRoom<View, words.WordsCommand>(code, 'tv');
  const text = WORDS_TEXT;
  const [sound, setSound] = useState(() => inTvApp && (void unlockAudio(), true));
  useWakeLock();
  useQuestCues(view?.cue ?? null, { enabled: sound, skin: 'words', lang: text.lang, lines: text.t.cues });

  if (status === 'missing') return <div className="grid min-h-dvh place-items-center text-[3vw] font-black">{text.t.roomMissing(code)}</div>;
  if (status === 'quota') {
    return (
      <div className="grid min-h-dvh place-items-center p-[4vw] text-center text-[2.5vw] font-black">
        {text.t.quotaBody(formatClock(quotaResetAt ?? Date.now(), text.lang))}
      </div>
    );
  }
  if (!view) return <div className="grid min-h-dvh place-items-center text-[3vw] font-black">…</div>;
  const r = view.round;

  return (
    <div className="flex min-h-dvh flex-col gap-[2vw] p-[3vw]">
      <header className="flex items-center justify-between">
        <div className="text-[2.5vw] font-black">
          {text.t.game} <span className="text-mist">· {view.code}</span>
          {view.phase === 'round' && r && <span className="text-mist"> · {text.t.round(r.number)}</span>}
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
        <p className="rounded-2xl bg-sun/15 px-[2vw] py-[0.8vw] text-center text-[1.4vw] font-bold text-sun">
          {text.t.quotaBanner(formatClock(storageFullUntil, text.lang))}
        </p>
      )}
      <main className="flex flex-1 items-center justify-center">
        {view.phase === 'lobby' && <Lobby view={view} text={text} />}
        {view.phase === 'round' && r && (
          <div className="grid w-full grid-cols-[1fr_26vw] items-start gap-[3vw]">
            <div className="flex min-h-[60vh] flex-col items-center justify-center gap-[1.8vw] text-center">
              {r.stage === 'result' ? <Result view={view} text={text} /> : <Stage view={view} text={text} clockOffset={clockOffset} />}
            </div>
            <aside className="rounded-[2vw] bg-night-800/70 p-[1.5vw] ring-1 ring-white/5">
              <div className="mb-[1vw] text-[1.3vw] font-black uppercase tracking-widest text-haze">{text.t.scores}</div>
              <Scoreboard view={view} text={text} points={r.result?.points} big />
            </aside>
          </div>
        )}
        {view.phase === 'over' && <Over view={view} text={text} />}
      </main>
    </div>
  );
}

function Lobby({ view, text }: { view: View; text: WordsText }) {
  const [qr, setQr] = useState('');
  const url = `${location.origin}/play/${view.code}`;
  useEffect(() => {
    QRCode.toString(url, { type: 'svg', margin: 0, color: { dark: '#eef1ff', light: '#00000000' } }).then(setQr);
  }, [url]);
  return (
    <div className="grid w-full grid-cols-2 items-center gap-[4vw]">
      <div className="flex flex-col items-center">
        <div className="w-[24vw] rounded-[2vw] bg-night-800 p-[2vw]" dangerouslySetInnerHTML={{ __html: qr }} />
        <div className="mt-[1vw] text-[7vw] font-black tracking-[0.2em]">{view.code}</div>
      </div>
      <div>
        <WordsArt big className="mb-[2vw] justify-start" />
        <h2 className="text-[3vw] font-black">
          {text.t.players} · {text.num(view.players.length)}
        </h2>
        <ul className="mt-[1.5vw] flex flex-wrap gap-[1vw]">
          {view.players.map((p) => (
            <li key={p.id} className="rounded-full bg-night-700 px-[1.5vw] py-[0.6vw] text-[2vw] font-bold">
              {p.name}
            </li>
          ))}
        </ul>
        <ol className="mt-[2vw] list-decimal space-y-[0.4vw] pl-[2vw] text-[1.4vw] text-mist">
          {text.t.rules.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function Stage({ view, text, clockOffset }: { view: View; text: WordsText; clockOffset: number }) {
  const r = view.round!;
  const { t } = text;
  const left = useSecondsLeft(view.deadline, clockOffset);
  // The grid takes the room from the clues to the guess; the topic gets smaller to make space for it.
  const showGrid = r.stage !== 'reveal';
  const topic = topicName(r, wordLangOf(view));
  return (
    <>
      <div>
        <div className="text-[1.6vw] font-black uppercase tracking-widest text-haze">{t.topic}</div>
        <div data-word className={`font-black leading-none ${showGrid ? 'text-[4.2vw]' : 'text-[6vw]'} ${scriptClass(topic)}`}>{topic}</div>
      </div>
      {r.stage === 'reveal' && (
        <>
          <p className="text-[3vw] font-black">📱 {t.holdToSee}</p>
          <p className="text-[2vw] text-mist">{t.seen(r.seenCount, r.order.length)}</p>
        </>
      )}
      {r.stage === 'discuss' && (
        <>
          <p className="text-[3vw] font-black">💬 {t.discuss}</p>
          {left !== null && <p className="text-[8vw] font-black leading-none tabular-nums text-sun">{text.time(left)}</p>}
        </>
      )}
      {r.stage === 'vote' && (
        <>
          <p className="text-[3.4vw] font-black">🗳️ {t.vote}</p>
          <p className="text-[2.4vw] font-bold text-mist">{t.votesIn(r.votesIn, r.voters)}</p>
        </>
      )}
      {r.stage === 'guess' && (
        <>
          <p className="text-[4vw] font-black text-mafia animate-pulse">{t.caught}</p>
          <p className="text-[2.4vw] font-bold text-mist">{t.guessWaiting}</p>
        </>
      )}
      {showGrid && (
        <div className="w-full max-w-[44vw]">
          <WordGrid grid={r.grid} lang={wordLangOf(view)} big />
        </div>
      )}
      {(r.stage === 'reveal' || r.stage === 'clues') && (
        <div className="max-w-[62vw]">
          {r.stage === 'clues' ? (
            <p className="mb-[1vw] text-[2.6vw] font-black leading-tight text-sky">🎤 {t.goRound(r.clueRounds)}</p>
          ) : (
            <div className="mb-[1vw] text-[1.3vw] font-black uppercase tracking-widest text-haze">{t.order}</div>
          )}
          <SpeakingOrder view={view} text={text} big />
        </div>
      )}
    </>
  );
}

function Result({ view, text }: { view: View; text: WordsText }) {
  const r = view.round!;
  const res = r.result!;
  const { t } = text;
  const lang = wordLangOf(view);
  const nameOf = (id: string) => view.players.find((p) => p.id === id)?.name ?? '?';
  const outcome = outcomeOf(res, text);
  return (
    <>
      <h1 className={`text-[5vw] font-black leading-none animate-rise ${outcome.impostorWon ? 'text-mafia' : 'text-village'}`}>{outcome.headline}</h1>
      <div className="grid w-full grid-cols-[1fr_32vw] items-center gap-[3vw]">
        <div className="flex flex-col gap-[1.5vw]">
          <div>
            <div className="text-[1.6vw] font-black uppercase tracking-widest text-haze">{t.impostorWas}</div>
            <div className="text-[4vw] font-black leading-tight text-mafia">{nameOf(res.impostor)}</div>
          </div>
          <div>
            <div className="text-[1.6vw] font-black uppercase tracking-widest text-haze">{t.wordWas}</div>
            <div data-word className={`text-[4vw] font-black leading-tight text-sun ${scriptClass(wordText(res.word, lang))}`}>{wordText(res.word, lang)}</div>
          </div>
          {res.guess !== null && (
            <p className="text-[2vw] font-bold text-mist">
              {t.theirGuess}: <span data-word className={scriptClass(wordText(res.guess, lang))}>{wordText(res.guess, lang)}</span> {res.guessedRight ? '✓' : '✗'}
            </p>
          )}
        </div>
        <WordGrid grid={r.grid} lang={lang} secret={res.wordCell} guess={res.guessCell} big />
      </div>
      <ul className="flex max-w-[60vw] flex-wrap justify-center gap-[0.8vw]">
        {res.votes.map((v, i) => (
          <li key={v.voter} className="rounded-full bg-night-800 px-[1.4vw] py-[0.5vw] text-[1.6vw] font-bold animate-flip" style={{ animationDelay: `${i * 80}ms` }}>
            {v.voter} → <span className={v.target === nameOf(res.impostor) ? 'text-mafia' : ''}>{v.target}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

function Over({ view, text }: { view: View; text: WordsText }) {
  const winners = winnersOf(view);
  return (
    <div className="flex w-[60vw] flex-col items-center gap-[2vw] text-center">
      <div className="text-[1.8vw] font-black uppercase tracking-widest text-haze">{text.t.finalScores}</div>
      <h1 className="text-[5vw] font-black leading-none animate-rise">
        {winners.length ? `🏆 ${text.t.winner(winners.map((w) => w.name))}` : text.t.endGame}
      </h1>
      <div className="w-full">
        <Scoreboard view={view} text={text} big />
      </div>
    </div>
  );
}
