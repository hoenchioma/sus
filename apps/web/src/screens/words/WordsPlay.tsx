import { useEffect, useRef, useState, type ReactNode } from 'react';
import { HostRoomControls, ShareRoomLink } from '../../components/RoomControls';
import QRCode from 'qrcode';
import { words } from '@sus/engine';
import { Button, Card, Chip, HoldButton, Screen, Sheet } from '../../components/ui';
import { unlockAudio, useQuestCues } from '../../lib/audio';
import { formatClock, useRoom, useSecondsLeft } from '../../lib/room';
import { QuotaNotice, StorageBanner } from '../../components/Quota';
import { ConnectTv } from '../../components/ConnectTv';
import { GamePicker } from '../../components/GamePicker';
import { FullscreenButton } from '../../components/FullscreenButton';
import { familyLabel, type GameFamily } from '../../config/games';
import { useWakeLock } from '../../lib/wakeLock';
import { IMPOSTOR_WORD, LangToggle, wordLangOf, outcomeOf, Scoreboard, SpeakingOrder, topicName, winnersOf, WordGrid, WordsArt, wordText, type WordsView } from './parts';
import { useWordsText, type WordsText } from './text';

type View = WordsView;
type Send = (cmd: words.WordsCommand) => void;
type SwitchGame = (game: GameFamily) => void;

export function WordsPlay({ code }: { code: string }) {
  const room = useRoom<View, words.WordsCommand>(code, 'player');
  const { view, status } = room;
  const text = useWordsText();
  const [sound, setSound] = useState(false);
  useWakeLock();
  useQuestCues(view?.cue ?? null, { enabled: sound && !!view?.you?.isHost && !view.tvConnected, skin: 'words', lang: text.lang, lines: text.t.cues });

  if (status === 'missing') {
    return (
      <Screen className={`items-center justify-center text-center ${text.font}`}>
        <h1 className="text-3xl font-black">{text.t.roomMissing(code)}</h1>
        <Button className="mt-6" onClick={() => location.assign('/')}>
          {text.t.home}
        </Button>
      </Screen>
    );
  }
  if (status === 'quota') {
    return (
      <QuotaNotice
        className={text.font}
        title={text.t.quotaTitle}
        body={text.t.quotaBody(formatClock(room.quotaResetAt ?? Date.now(), text.lang))}
        action={text.t.home}
        onAction={() => location.assign('/')}
      />
    );
  }
  if (status === 'needJoin') return <Join code={code} text={text} onJoin={room.join} onRejoin={room.rejoin} error={room.error} />;
  if (!view?.you) {
    return (
      <Screen className="items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-sky border-t-transparent" />
      </Screen>
    );
  }

  return (
    <Screen className={text.font}>
      <Header view={view} text={text} send={room.send} sound={sound} setSound={setSound} />
      <div className="flex flex-1 flex-col gap-3">
        {room.storageFullUntil && <StorageBanner>{text.t.quotaBanner(formatClock(room.storageFullUntil, text.lang))}</StorageBanner>}
        {view.phase === 'lobby' && <Lobby view={view} text={text} send={room.send} switchGame={room.switchGame} />}
        {view.phase === 'round' && <Round view={view} text={text} send={room.send} clockOffset={room.clockOffset} />}
        {view.phase === 'over' && <Over view={view} text={text} send={room.send} switchGame={room.switchGame} />}
      </div>
      {room.error && (
        <div className="fixed inset-x-4 bottom-6 z-50 mx-auto max-w-md rounded-2xl bg-mafia px-4 py-3 text-center font-bold text-white animate-rise">
          {room.error}
        </div>
      )}
    </Screen>
  );
}

function Join({ code, text, onJoin, onRejoin, error }: { code: string; text: WordsText; onJoin: (n: string) => void; onRejoin: (c: string) => void; error: string | null }) {
  const [name, setName] = useState('');
  const [rejoin, setRejoin] = useState(false);
  return (
    <Screen className={`justify-center ${text.font}`}>
      <div className="flex justify-end">
        <LangToggle text={text} />
      </div>
      <div className="text-center animate-rise">
        <WordsArt className="mb-4" />
        <div className="text-sm font-black uppercase tracking-widest text-haze">{text.t.game}</div>
        <h1 className="text-5xl font-black tracking-widest">{code}</h1>
      </div>
      <form
        className="mt-8 flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) (rejoin ? onRejoin : onJoin)(name.trim());
        }}
      >
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={rejoin ? text.t.rejoinCode : text.t.yourName}
          maxLength={20}
          className="min-h-14 rounded-2xl bg-night-700 px-5 text-lg font-bold text-ink outline-none ring-1 ring-white/10 placeholder:text-haze focus:ring-sky"
        />
        <Button type="submit" className="h-14 text-lg" disabled={!name.trim()}>
          {text.t.join}
        </Button>
        <button type="button" className="text-sm font-bold text-sky" onClick={() => setRejoin(!rejoin)}>
          {rejoin ? text.t.joinNew : text.t.useRejoinCode}
        </button>
        {error && <p className="text-center font-bold text-mafia">{error}</p>}
      </form>
    </Screen>
  );
}

function Header({ view, text, send, sound, setSound }: { view: View; text: WordsText; send: Send; sound: boolean; setSound: (s: boolean) => void }) {
  const [menu, setMenu] = useState(false);
  const you = view.you!;
  const title = view.phase === 'round' && view.round ? text.t.round(view.round.number) : text.t.game;
  return (
    <header className="mb-4 flex items-center gap-2">
      <div className="min-w-0 flex-1">
        <div className="truncate text-lg font-black">{title}</div>
        <div className="truncate text-xs font-bold text-mist">
          {you.name}
          {you.isHost && ` · ${text.t.host}`} · {view.code}
        </div>
      </div>
      <LangToggle text={text} />
      {you.isHost && !view.tvConnected && (
        <button
          aria-label="Sound"
          className={`h-10 rounded-full px-3 text-sm font-bold ${sound ? 'bg-sky text-night-950' : 'bg-night-700'}`}
          onClick={() => setSound(!sound && unlockAudio() !== undefined)}
        >
          {sound ? '🔊' : '🔇'}
        </button>
      )}
      <button aria-label="Menu" className="h-10 rounded-full bg-night-700 px-4 text-sm font-bold" onClick={() => setMenu(true)}>
        ☰
      </button>
      <FullscreenButton />
      <Menu open={menu} onClose={() => setMenu(false)} view={view} text={text} send={send} />
    </header>
  );
}

function Menu({ open, onClose, view, text, send }: { open: boolean; onClose: () => void; view: View; text: WordsText; send: Send }) {
  const you = view.you!;
  const { t } = text;
  const admin = (action: words.WordsAdmin) => send({ type: 'admin', action });
  const r = view.round;
  const others = view.players.filter((p) => p.id !== you.id && !p.absent);
  const away = view.players.filter((p) => p.absent);
  const [successor, setSuccessor] = useState<string | null>(null);
  const inRound = view.phase === 'round' && r;
  const skipStage = inRound && r.stage !== 'result' ? r.stage : null;
  return (
    <Sheet open={open} onClose={onClose} title={you.isHost ? t.host : '☰'}>
      <div className={`flex flex-col gap-2 ${text.font}`}>
        {you.isHost && <HostRoomControls code={view.code} lang={text.lang} />}
        {you.isHost && inRound && skipStage && (
          <Button tone="ghost" onClick={() => confirm(`${t.skip[skipStage]}?`) && admin({ kind: 'skip', stage: skipStage })}>
            ⏭ {t.skip[skipStage]}
          </Button>
        )}
        {you.isHost && inRound && r.stage === 'result' && (
          <Button tone="ghost" onClick={() => admin({ kind: 'nextRound' })}>
            {t.nextRound}
          </Button>
        )}
        {you.isHost && view.phase === 'lobby' && (
          <p className="text-sm text-mist">
            {t.tvHint}: <span className="font-bold text-ink">{location.host}/tv/{view.code}</span>
          </p>
        )}
        {you.isHost && view.phase !== 'lobby' && (others.length > 0 || away.length > 0) && (
          <div className="rounded-2xl bg-night-700/60 p-3">
            <div className="mb-1 text-xs font-black uppercase tracking-widest text-haze">{t.players}</div>
            {[...others, ...away].map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-2 py-1">
                <span className={`min-w-0 flex-1 truncate font-bold ${p.absent ? 'text-mist' : ''}`}>
                  <span className={`mr-1.5 inline-block h-2 w-2 rounded-full ${p.connected ? 'bg-village' : 'bg-haze'}`} />
                  {p.name}
                  {p.absent && ` (${t.away})`}
                </span>
                <Button tone="ghost" className="min-h-9 px-3 text-sm" onClick={() => admin({ kind: 'rejoinCode', player: p.id })}>
                  {t.rejoinCode}
                </Button>
                {!p.absent && (
                  <Button tone="ghost" aria-label={`${t.remove} ${p.name}`} className="min-h-9 px-3 text-sm text-mafia" onClick={() => confirm(`${t.remove} ${p.name}?`) && admin({ kind: 'kick', player: p.id })}>
                    ✕
                  </Button>
                )}
              </div>
            ))}
            {(view.rejoinCodes ?? []).map((c) => (
              <div key={c.code} className="mt-1 flex justify-between font-bold">
                <span>{c.name}</span>
                <span className="tracking-widest text-sky">{c.code}</span>
              </div>
            ))}
            {(view.rejoinCodes ?? []).length > 0 && <p className="mt-1 text-xs text-mist">{t.rejoinHint}</p>}
          </div>
        )}
        {you.isHost && others.length > 0 && (
          <div>
            <div className="mb-1 text-xs font-black uppercase tracking-widest text-haze">{t.makeHost}</div>
            <div className="flex flex-wrap gap-1.5">
              {others.map((p) => (
                <Chip key={p.id} active={successor === p.id} onClick={() => setSuccessor(p.id)}>
                  {p.name}
                </Chip>
              ))}
            </div>
            {successor && (
              <Button tone="ghost" className="mt-2 w-full" onClick={() => admin({ kind: 'transferHost', player: successor })}>
                👑 → {others.find((o) => o.id === successor)?.name}
              </Button>
            )}
          </div>
        )}
        {you.isHost && view.phase === 'round' && (
          <Button tone="ghost" onClick={() => confirm(`${t.endGame}?`) && admin({ kind: 'end' })}>
            {t.endGame}
          </Button>
        )}
        {you.isHost && view.phase !== 'lobby' && (
          <Button tone="ghost" onClick={() => confirm(`${t.newGame}? ${t.newGameHint}`) && admin({ kind: 'newGame' })}>
            {t.newGame}
          </Button>
        )}
        <Button
          tone="danger"
          onClick={() => {
            send({ type: 'leave', successor: successor ?? undefined });
            try {
              localStorage.removeItem(`sus.token.${view.code}`);
            } catch {
              // Nothing to clean up.
            }
            setTimeout(() => location.assign('/'), 150);
          }}
        >
          {t.leave}
        </Button>
      </div>
    </Sheet>
  );
}

function Setting({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl bg-night-800/70 p-4">
      <div className={`font-extrabold ${hint ? '' : 'mb-2'}`}>{label}</div>
      {hint && <p className="mb-2 text-xs text-mist">{hint}</p>}
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function HowToPlay({ text }: { text: WordsText }) {
  return (
    <Card>
      <div className="mb-2 text-xs font-black uppercase tracking-widest text-haze">{text.t.howToPlay}</div>
      <ol className="list-decimal space-y-1 pl-5 text-sm text-ink/90">
        {text.t.rules.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ol>
      <ul className="mt-3 space-y-0.5 text-xs font-bold text-mist">
        {text.t.scoring.map((line) => (
          <li key={line}>🏆 {line}</li>
        ))}
      </ul>
    </Card>
  );
}

function Lobby({ view, text, send, switchGame }: { view: View; text: WordsText; send: Send; switchGame: SwitchGame }) {
  const you = view.you!;
  const { t } = text;
  const [qr, setQr] = useState('');
  const url = `${location.origin}/play/${view.code}`;
  const n = view.players.length;
  useEffect(() => {
    QRCode.toString(url, { type: 'svg', margin: 0, color: { dark: '#eef1ff', light: '#00000000' } }).then(setQr);
  }, [url]);
  const configure = (settings: Partial<words.WordsSettings>) => send({ type: 'configure', settings });
  const chosen = view.settings.topics;
  const toggleTopic = (id: string) => configure({ topics: chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id] });

  return (
    <>
      {you.isHost && (
        <Card>
          <GamePicker current="words" onPick={switchGame} label={t.gameLabel} />
        </Card>
      )}
      <Card className="flex items-center gap-4">
        <div className="h-28 w-28 shrink-0 rounded-2xl bg-night-800 p-2" dangerouslySetInnerHTML={{ __html: qr }} />
        <div>
          <div className="text-4xl font-black tracking-widest">{view.code}</div>
          <div className="text-xs text-mist">{location.host}/play/{view.code}</div>
        </div>
      </Card>
      {you.isHost && <ShareRoomLink code={view.code} lang={text.lang} />}
      {you.isHost && !view.tvConnected && <ConnectTv room={view.code} text={t.connectTv} />}
      <Card>
        <div className="mb-2 flex justify-between text-xs font-black uppercase tracking-widest text-haze">
          <span>{t.players}</span>
          <span>
            {text.num(n)}/{text.num(words.MAX_WORDS_PLAYERS)}
          </span>
        </div>
        <ul className="flex flex-col gap-1.5">
          {view.players.map((p) => (
            <li key={p.id} className="flex items-center gap-2 rounded-2xl bg-night-800 px-3 py-2 font-bold">
              <span className={`h-2 w-2 rounded-full ${p.connected ? 'bg-village' : 'bg-haze'}`} />
              <span className="flex-1">
                {p.name}
                {p.isHost && ' 👑'}
              </span>
              {you.isHost && p.id !== you.id && (
                <button aria-label={`${t.remove} ${p.name}`} className="h-8 w-8 rounded-full text-mafia" onClick={() => send({ type: 'admin', action: { kind: 'kick', player: p.id } })}>
                  ✕
                </button>
              )}
            </li>
          ))}
        </ul>
      </Card>
      {you.isHost ? (
        <>
          <Setting label={t.wordLanguage}>
            <Chip active={view.settings.lang === 'bn'} onClick={() => configure({ lang: 'bn' })}>
              <span className="font-bangla">বাংলা</span>
            </Chip>
            <Chip active={view.settings.lang === 'en'} onClick={() => configure({ lang: 'en' })}>
              English
            </Chip>
          </Setting>
          <Setting label={t.topics}>
            <Chip active={chosen.length === 0} onClick={() => configure({ topics: [] })}>
              {t.allTopics}
            </Chip>
            {words.TOPICS.map((topic) => (
              <Chip key={topic.id} active={chosen.includes(topic.id)} onClick={() => toggleTopic(topic.id)}>
                {wordText(topic.name, text.lang)}
              </Chip>
            ))}
          </Setting>
          <Setting label={t.clueRounds} hint={t.clueRoundsHint}>
            {Array.from({ length: words.MAX_CLUE_ROUNDS }, (_, i) => i + 1).map((n) => (
              <Chip key={n} active={(view.settings.clueRounds ?? 1) === n} onClick={() => configure({ clueRounds: n })}>
                {text.num(n)}
              </Chip>
            ))}
          </Setting>
          <Setting label={t.timer}>
            {[0, 30, 60, 90, 120, 180].map((s) => (
              <Chip key={s} active={view.settings.discussionSeconds === s} onClick={() => configure({ discussionSeconds: s })}>
                {s === 0 ? t.off : s % 60 ? t.secs(s) : t.mins(s / 60)}
              </Chip>
            ))}
          </Setting>
          <HowToPlay text={text} />
          <div className="sticky bottom-0 bg-gradient-to-t from-night-900 via-night-900/95 to-transparent pt-4">
            <Button className="h-14 w-full text-lg" disabled={n < words.MIN_WORDS_PLAYERS} onClick={() => send({ type: 'start' })}>
              {n < words.MIN_WORDS_PLAYERS ? t.needPlayers(words.MIN_WORDS_PLAYERS) : t.start}
            </Button>
          </div>
        </>
      ) : (
        <>
          <HowToPlay text={text} />
          <Card className="text-center font-bold">{t.waitingForHost}</Card>
        </>
      )}
    </>
  );
}

/** The big word on your card, in the room's word language: the secret word, or a single word for the impostor. */
const cardWord = (view: View) => {
  if (view.you!.impostor) {
    // Same language as everyone else's card (see wordLangOf), so the script can't give the impostor away.
    return wordText(IMPOSTOR_WORD, wordLangOf(view));
  }
  return view.you!.word ? wordText(view.you!.word, wordLangOf(view)) : '?';
};

/** Bengali script needs the Bangla font; pick it from the text itself, since a Bangla room can show English words. */
const scriptClass = (text: string) => (/[\u0980-\u09FF]/.test(text) ? 'font-bangla' : '');

/**
 * What your word card says. The impostor's card has exactly the same shape (a small label, one short word in the
 * same language and a hint) so that nobody can tell from across the room who is holding which.
 */
function WordFace({ view, text }: { view: View; text: WordsText }) {
  const you = view.you!;
  const r = view.round!;
  const lang = view.settings.lang;
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
      <div className="text-xs font-black uppercase tracking-widest text-mist">
        {text.t.topic}: <span className={lang === 'bn' ? 'font-bangla' : ''}>{topicName(r, lang)}</span>
      </div>
      <div className={`break-words text-4xl font-black leading-tight text-ink ${scriptClass(cardWord(view))}`}>{cardWord(view)}</div>
      <p className="text-sm font-bold text-mist">{you.impostor ? text.t.impostorHint : text.t.wordHint}</p>
    </div>
  );
}

function Reveal({ view, text, send }: { view: View; text: WordsText; send: Send }) {
  const you = view.you!;
  const r = view.round!;
  const [held, setHeld] = useState(false);
  const [seen, setSeen] = useState(false);
  return (
    <div className="flex flex-col items-center">
      <HoldButton
        onHold={(h) => {
          setHeld(h);
          if (h) setSeen(true);
        }}
        className="w-full max-w-[20rem] touch-none select-none"
      >
        <div className="relative h-[24rem] w-full overflow-hidden rounded-[2rem] bg-gradient-to-b from-night-600 to-night-800 p-6 ring-1 ring-white/10">
          {held ? (
            <WordFace view={view} text={text} />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-4">
              <WordsArt />
              <span className="text-sm font-extrabold">{text.t.holdToSee}</span>
            </div>
          )}
        </div>
      </HoldButton>
      {you.seen ? (
        <p className="mt-6 font-bold text-mist">
          {text.t.waitingForOthers} ({text.t.seen(r.seenCount, r.order.length)})
        </p>
      ) : (
        <Button className="mt-6 h-14 w-full text-lg" disabled={!seen || held} onClick={() => send({ type: 'seen' })}>
          {text.t.gotIt}
        </Button>
      )}
    </div>
  );
}

/**
 * The topic's words, laid out the same on every phone. Holding the grid is how you check your word: your word's
 * cell lights up and the line underneath names it. The impostor's phone goes into exactly the same held state, with
 * no cell lit and "Impostor" underneath, so an unheld grid never gives anyone away.
 */
function GridHold({ view, text }: { view: View; text: WordsText }) {
  const [held, setHeld] = useState(false);
  const r = view.round!;
  const lang = view.settings.lang;
  return (
    // Panning stays on, so a drag that starts on the grid still scrolls the page (and lets go of the hold).
    <HoldButton
      onHold={setHeld}
      className={`block w-full touch-pan-y select-none rounded-card p-2.5 text-left ring-2 transition [-webkit-touch-callout:none] ${
        held ? 'bg-night-700 ring-sky' : 'bg-night-800/50 ring-white/5'
      }`}
    >
      <div className="mb-2 flex items-center gap-2 px-1 text-xs font-black uppercase tracking-widest text-haze">
        <span className="min-w-0 flex-1 truncate">
          {text.t.topic}: <span className={lang === 'bn' ? 'font-bangla' : ''}>{topicName(r, lang)}</span>
        </span>
        <span aria-hidden>👁</span>
      </div>
      <WordGrid grid={r.grid} lang={wordLangOf(view)} secret={held ? view.you!.wordCell : null} subtle />
      {/* Small and muted either way: readable in your hand, not from the next seat. */}
      <div className="mt-2 truncate px-1 text-center text-xs font-semibold text-mist">
        {held ? <span className={scriptClass(cardWord(view))}>{cardWord(view)}</span> : text.t.holdGrid}
      </div>
    </HoldButton>
  );
}

/** How long after the round moves to a new stage the host's skip buttons wait before they work. */
const SKIP_SETTLE_MS = 700;

function Round({ view, text, send, clockOffset }: { view: View; text: WordsText; send: Send; clockOffset: number }) {
  const you = view.you!;
  const r = view.round!;
  const { t } = text;
  const left = useSecondsLeft(view.deadline, clockOffset);
  // When the round last moved to a new stage. The host's buttons sit in about the same place from one stage to the
  // next ("Clues done" and then "Start the vote now"), so a double tap's second half could land on the next one.
  const stageStart = useRef({ stage: r.stage, at: Date.now() });
  if (stageStart.current.stage !== r.stage) stageStart.current = { stage: r.stage, at: Date.now() };
  const topic = topicName(r, view.settings.lang);
  // Every skip says which stage it's for, so a double tap, or one that arrives late, does nothing on the server; and a
  // tap in the first moment of a stage is taken as the end of a double tap on the last stage's button, and ignored.
  const skip = (stage: words.WordsStage) => {
    if (Date.now() - stageStart.current.at < SKIP_SETTLE_MS) return;
    send({ type: 'admin', action: { kind: 'skip', stage } });
  };

  if (r.stage === 'result') return <Result view={view} text={text} send={send} />;
  if (!you.inRound) {
    return (
      <>
        <Card className="text-center">
          <div className="text-xs font-black uppercase tracking-widest text-haze">{t.topic}</div>
          <div className="text-2xl font-black">{topic}</div>
        </Card>
        <Card className="text-center font-bold text-mist">{t.sitOut}</Card>
        <Card className="p-3">
          <WordGrid grid={r.grid} lang={wordLangOf(view)} />
        </Card>
        {r.stage === 'clues' && (
          <Card>
            <div className="mb-2 font-black">🎤 {t.goRound(r.clueRounds)}</div>
            <SpeakingOrder view={view} text={text} />
          </Card>
        )}
      </>
    );
  }
  if (r.stage === 'reveal') return <Reveal view={view} text={text} send={send} />;

  // A caught impostor picks their guess straight off the grid; everyone else keeps the hold-to-check grid.
  const guessing = r.stage === 'guess' && you.choices.length > 0;
  const pickGuess = (cell: number) => {
    const word = r.grid[cell];
    if (word && confirm(`${wordText(word, wordLangOf(view))}?`)) send({ type: 'guess', word: word.id });
  };
  return (
    <>
      {!guessing && <GridHold view={view} text={text} />}

      {r.stage === 'clues' && (
        <Card>
          <div className="text-xs font-black uppercase tracking-widest text-haze">{t.clues}</div>
          <div className="mt-1 text-xl font-black leading-tight">🎤 {t.goRound(r.clueRounds)}</div>
          <div className="mt-3">
            <SpeakingOrder view={view} text={text} />
          </div>
          {you.isHost ? (
            // Sends the stage it's for: a double tap, or a tap that lands after the round has moved on, does nothing.
            <Button className="mt-4 h-14 w-full text-lg" onClick={() => skip('clues')}>
              {t.cluesDone(view.settings.discussionSeconds > 0)}
            </Button>
          ) : (
            <p className="mt-3 text-sm text-mist">{t.hostMovesOn}</p>
          )}
        </Card>
      )}

      {r.stage === 'discuss' && (
        <Card className="text-center">
          <div className="text-2xl font-black">💬 {t.discuss}</div>
          <div className="my-3 text-6xl font-black tabular-nums text-sun">{left !== null ? text.time(left) : '…'}</div>
          <p className="text-sm text-mist">{t.discussHint}</p>
          {you.isHost && (
            <Button tone="ghost" className="mt-4 w-full" onClick={() => skip('discuss')}>
              ⏭ {t.skip.discuss}
            </Button>
          )}
        </Card>
      )}

      {r.stage === 'vote' && (
        <Card>
          <div className="text-2xl font-black">🗳️ {t.vote}</div>
          <p className="mt-1 text-sm text-mist">
            {t.votesIn(r.votesIn, r.voters)} · {t.voteHint}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {r.order
              .filter((id) => id !== you.id)
              .map((id) => {
                const p = view.players.find((x) => x.id === id);
                const mine = you.myVote === id;
                return (
                  // Absent players stay votable: an impostor whose phone dropped can still be caught.
                  <button
                    key={id}
                    onClick={() => send({ type: 'vote', target: id })}
                    aria-pressed={mine}
                    className={`flex min-h-14 items-center justify-center rounded-2xl px-3 py-2 text-center font-extrabold ring-2 transition active:scale-95 disabled:opacity-40 ${
                      mine ? 'bg-sky text-night-950 ring-sky' : 'bg-night-800 ring-white/5'
                    }`}
                  >
                    <span className="line-clamp-2 break-words leading-tight">{p?.name ?? '?'}</span>
                  </button>
                );
              })}
          </div>
          <p className="mt-3 h-5 text-center text-sm font-bold text-village">{you.myVote ? `✓ ${t.voted}` : ''}</p>
          {you.isHost && (
            <Button tone="ghost" className="mt-2 w-full" onClick={() => confirm(`${t.skip.vote}?`) && skip('vote')}>
              ⏭ {t.skip.vote}
            </Button>
          )}
        </Card>
      )}

      {r.stage === 'guess' &&
        (guessing ? (
          <Card className="p-4">
            <div className="text-2xl font-black text-mafia">{t.caught}</div>
            <p className="mt-1 text-sm text-mist">
              {t.guessPrompt} ({t.topic}: <span className={view.settings.lang === 'bn' ? 'font-bangla' : ''}>{topic}</span>)
            </p>
            <div className="mt-3">
              <WordGrid grid={r.grid} lang={wordLangOf(view)} onPick={pickGuess} />
            </div>
          </Card>
        ) : (
          <Card className="text-center">
            <div className="text-2xl font-black text-mafia">{t.caught}</div>
            <p className="mt-2 font-bold text-mist">{t.guessWaiting}</p>
            {you.isHost && (
              <Button tone="ghost" className="mt-4 w-full" onClick={() => confirm(`${t.skip.guess}?`) && skip('guess')}>
                ⏭ {t.skip.guess}
              </Button>
            )}
          </Card>
        ))}

      <Card>
        <div className="mb-2 text-xs font-black uppercase tracking-widest text-haze">{t.scores}</div>
        <Scoreboard view={view} text={text} />
      </Card>
    </>
  );
}

function Result({ view, text, send }: { view: View; text: WordsText; send: Send }) {
  const r = view.round!;
  const res = r.result!;
  const { t } = text;
  const lang = wordLangOf(view);
  const nameOf = (id: string) => view.players.find((p) => p.id === id)?.name ?? '?';
  const outcome = outcomeOf(res, text);
  return (
    <div className="flex flex-col gap-3 animate-rise">
      <div className="text-center">
        <h1 className={`text-3xl font-black ${outcome.impostorWon ? 'text-mafia' : 'text-village'}`}>{outcome.headline}</h1>
      </div>
      <Card className="grid grid-cols-2 gap-3 text-center">
        <div>
          <div className="text-xs font-black uppercase tracking-widest text-haze">{t.impostorWas}</div>
          <div className="mt-1 break-words text-2xl font-black text-mafia">{nameOf(res.impostor)}</div>
        </div>
        <div>
          <div className="text-xs font-black uppercase tracking-widest text-haze">{t.wordWas}</div>
          <div className={`mt-1 break-words text-2xl font-black text-sun ${lang === 'bn' ? 'font-bangla' : ''}`}>{wordText(res.word, lang)}</div>
        </div>
        {res.guess !== null && (
          <div className="col-span-2 text-sm font-bold text-mist">
            {t.theirGuess}: <span className={lang === 'bn' ? 'font-bangla' : ''}>{wordText(res.guess, lang)}</span> {res.guessedRight ? '✓' : '✗'}
          </div>
        )}
      </Card>
      <Card className="p-3">
        <div className="mb-2 truncate px-1 text-xs font-black uppercase tracking-widest text-haze">
          {t.topic}: <span className={lang === 'bn' ? 'font-bangla' : ''}>{topicName(r, lang)}</span>
        </div>
        <WordGrid grid={r.grid} lang={lang} secret={res.wordCell} guess={res.guessCell} />
        <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs font-bold text-mist">
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-sun" /> {t.wordWas}
          </span>
          {res.guess !== null && !res.guessedRight && (
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded ring-2 ring-inset ring-mafia" /> {t.theirGuess}
            </span>
          )}
        </div>
      </Card>
      <Card>
        <div className="mb-2 text-xs font-black uppercase tracking-widest text-haze">{t.votes}</div>
        {res.votes.length ? (
          <ul className="grid grid-cols-2 gap-1.5 text-sm font-bold">
            {res.votes.map((v) => (
              <li key={v.voter} className="truncate rounded-xl bg-night-800 px-3 py-1.5">
                {v.voter} → <span className={v.target === nameOf(res.impostor) ? 'text-mafia' : ''}>{v.target}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-mist">{t.noVotes}</p>
        )}
      </Card>
      <Card>
        <div className="mb-2 flex justify-between text-xs font-black uppercase tracking-widest text-haze">
          <span>{t.scores}</span>
          <span>{t.points}</span>
        </div>
        <Scoreboard view={view} text={text} points={res.points} />
      </Card>
      {view.you!.isHost ? (
        <div className="flex flex-col gap-2">
          <Button className="h-14 text-lg" onClick={() => send({ type: 'admin', action: { kind: 'nextRound' } })}>
            {t.nextRound} →
          </Button>
          <Button tone="ghost" onClick={() => confirm(`${t.endGame}?`) && send({ type: 'admin', action: { kind: 'end' } })}>
            {t.endGame}
          </Button>
        </div>
      ) : (
        <p className="text-center text-mist">{t.waitingHost}</p>
      )}
    </div>
  );
}

function Over({ view, text, send, switchGame }: { view: View; text: WordsText; send: Send; switchGame: SwitchGame }) {
  const { t } = text;
  const winners = winnersOf(view);
  return (
    <div className="flex flex-col gap-3 animate-rise">
      <div className="text-center">
        <div className="text-xs font-black uppercase tracking-widest text-haze">{t.finalScores}</div>
        <h1 className="mt-1 text-4xl font-black">{winners.length ? `🏆 ${t.winner(winners.map((w) => w.name))}` : t.endGame}</h1>
      </div>
      <Card>
        <Scoreboard view={view} text={text} />
      </Card>
      {view.you!.isHost ? (
        <>
          <Button className="h-14 text-lg" onClick={() => send({ type: 'admin', action: { kind: 'newGame' } })}>
            {t.newGame}
          </Button>
          {(['mafia', 'quest'] as const).map((family) => (
            <Button key={family} tone="ghost" onClick={() => switchGame(family)}>
              {t.playNext(familyLabel(family, text.lang))}
            </Button>
          ))}
        </>
      ) : (
        <p className="text-center text-mist">{t.waitingHost}</p>
      )}
    </div>
  );
}
