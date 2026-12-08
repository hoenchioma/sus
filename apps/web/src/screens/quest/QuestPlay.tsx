import { useEffect, useState } from 'react';
import { TestControls } from '../../components/TestControls';
import { BannedScreen, Confirm, HostRoomControls, JoinNameHint, LeaveButton, OutOfGame, PeopleControls, ShareRoomLink, usePeopleActions, type Moment, type Person, type Stage } from '../../components/RoomControls';
import QRCode from 'qrcode';
import { quest } from '@sus/engine';
import { CardBack } from '../../art/RoleArt';
import { QuestArt } from '../../art/QuestArt';
import { Button, Card, Chip, HoldButton, Screen, Sheet } from '../../components/ui';
import { useQuestCues, useSpeaker, type Speaker } from '../../lib/audio';
import { SoundPrompt, SoundToggle } from '../../components/Sound';
import { formatClock, useRoom, useRoomLang, useSecondsLeft } from '../../lib/room';
import { QuotaNotice, StorageBanner } from '../../components/Quota';
import { ConnectTv } from '../../components/ConnectTv';
import { GamePicker } from '../../components/GamePicker';
import { useWakeLock } from '../../lib/wakeLock';
import { cardName } from '../../skins/quest';
import { ChapterTrack, CharacterReveal, LangToggle, LastGuess, QuestSettingsPanel, RejectionTrack, RoundVotes, SeatList, TeamSizes, useDragOrder, useQuestText, type QuestText } from './parts';
import { FullscreenButton } from '../../components/FullscreenButton';
import { familyLabel, type GameFamily } from '../../config/games';

type View = quest.QuestRoomView;
type Send = (cmd: quest.QuestCommand) => void;
type SwitchGame = (game: GameFamily) => void;

export function QuestPlay({ code }: { code: string }) {
  const room = useRoom<View, quest.QuestCommand>(code, 'player');
  const { view, status } = room;
  const skin = view?.settings.skin ?? 'polashi';
  const text = useQuestText(skin);
  // With no TV in the room, the host's phone is its speaker.
  const speaker = useSpeaker(!!view?.you?.isHost && !view.tvConnected);
  useWakeLock();
  useRoomLang(text.lang);
  useQuestCues(view?.cue ?? null, { enabled: speaker.enabled, skin, lang: text.lang, lines: text.t.cues, onBlocked: speaker.onBlocked });

  if (status === 'missing') {
    return (
      <Screen className="items-center justify-center text-center">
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
        action={text.t.onePhone}
        onAction={() => location.assign('/quest')}
      />
    );
  }
  if (status === 'banned') return <BannedScreen lang={text.lang} />;
  if (status === 'needJoin') return <JoinQuest code={code} text={text} onJoin={room.join} error={room.error} />;
  if (!view?.you) {
    return (
      <Screen className="items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-sky border-t-transparent" />
      </Screen>
    );
  }

  return (
    <Screen className={text.font}>
      <SoundPrompt speaker={speaker} lang={text.lang} />
      <Header view={view} text={text} send={room.send} speaker={speaker} />
      <div className="flex flex-1 flex-col gap-3">
        {room.storageFullUntil && <StorageBanner>{text.t.quotaBanner(formatClock(room.storageFullUntil, text.lang))}</StorageBanner>}
        {view.phase === 'lobby' && <Lobby view={view} text={text} send={room.send} switchGame={room.switchGame} />}
        {view.you.out && (view.phase === 'reveal' || view.phase === 'game') ? (
          // Out of the game being played (taken out, left, or arrived after it started): the public board only.
          <OutOfGame reason={view.you.out} lang={text.lang}>
            {view.board && <Watching view={view} text={text} />}
          </OutOfGame>
        ) : (
          <>
            {view.phase === 'reveal' && <Reveal view={view} text={text} send={room.send} />}
            {view.phase === 'game' && <Game view={view} text={text} send={room.send} clockOffset={room.clockOffset} />}
          </>
        )}
        {view.phase === 'over' && <Over view={view} text={text} send={room.send} switchGame={room.switchGame} />}
      </div>
      <QuestAnnouncement view={view} text={text} />
      {room.error && (
        <div className="fixed inset-x-4 bottom-6 z-50 mx-auto max-w-md rounded-2xl bg-mafia px-4 py-3 text-center font-bold text-white animate-rise">
          {room.error}
        </div>
      )}
    </Screen>
  );
}

function JoinQuest({ code, text, onJoin, error }: { code: string; text: QuestText; onJoin: (n: string) => void; error: string | null }) {
  const [name, setName] = useState('');
  return (
    <Screen className={`justify-center ${text.font}`}>
      <div className="flex justify-end">
        <LangToggle text={text} skin="polashi" />
      </div>
      <div className="text-center animate-rise">
        <QuestArt card="mirMadan" className="mx-auto h-28 w-28 animate-float" />
        <h1 className="text-5xl font-black tracking-widest">{code}</h1>
      </div>
      <form
        className="mt-8 flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) onJoin(name.trim());
        }}
      >
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={text.t.yourName}
          maxLength={20}
          className="min-h-14 rounded-2xl bg-night-700 px-5 text-lg font-bold text-ink outline-none ring-1 ring-white/10 placeholder:text-haze focus:ring-sky"
        />
        <Button type="submit" className="h-14 text-lg" disabled={!name.trim()}>
          {text.t.join}
        </Button>
        <JoinNameHint lang={text.lang} />
        {error && <p className="text-center font-bold text-mafia">{error}</p>}
      </form>
    </Screen>
  );
}

function Header({ view, text, send, speaker }: { view: View; text: QuestText; send: Send; speaker: Speaker }) {
  const [menu, setMenu] = useState(false);
  const you = view.you!;
  const title =
    view.phase === 'game' && view.board ? `${text.terms.chapter} ${text.num(view.board.chapter)}` : view.phase === 'lobby' ? text.terms.game : view.phase === 'reveal' ? text.t.yourSide : text.terms.game;
  return (
    <header className="mb-4 flex items-center gap-2">
      <div className="flex-1">
        <div className="text-lg font-black">{title}</div>
        <div className="text-xs font-bold text-mist">
          {you.name}
          {you.isHost && ` · ${text.t.host.toLowerCase()}`} · {view.code}
        </div>
      </div>
      <LangToggle text={text} skin={view.settings.skin} />
      {you.isHost && !view.tvConnected && <SoundToggle speaker={speaker} lang={text.lang} />}
      <button className="h-10 rounded-full bg-night-700 px-4 text-sm font-bold" onClick={() => setMenu(true)}>
        ☰
      </button>
      <FullscreenButton />
      <Menu open={menu} onClose={() => setMenu(false)} view={view} text={text} send={send} />
    </header>
  );
}

/** Everyone in the room, for the host's kick and ban list: the game's seats, then anyone watching. */
const peopleOf = (view: View): Person[] => [
  ...view.players,
  ...view.watchers.map((w) => ({ ...w, absent: true, out: 'watching' as const })),
];

const stageOf = (view: View): Stage => (view.phase === 'lobby' ? 'lobby' : view.phase === 'over' ? 'over' : 'game');

function Menu({ open, onClose, view, text, send }: { open: boolean; onClose: () => void; view: View; text: QuestText; send: Send }) {
  const you = view.you!;
  const { t } = text;
  const admin = (action: quest.QuestAdmin) => send({ type: 'admin', action });
  const others = view.players.filter((p) => p.id !== you.id && !p.absent);
  const [successor, setSuccessor] = useState<string | null>(null);
  const [ending, setEnding] = useState(false);
  const moment: Moment = view.phase === 'lobby' ? 'lobby' : view.phase === 'over' ? 'over' : you.out ? 'out' : 'playing';
  return (
    <Sheet open={open} onClose={onClose} title={you.isHost ? t.host : '☰'}>
      <div className={`flex flex-col gap-2 ${text.font}`}>
        <LeaveButton code={view.code} game="quest" moment={moment} isHost={you.isHost} others={others} lang={text.lang} onLeave={(next) => send({ type: 'leave', successor: next })} className="mb-3" />
        {you.isHost && <HostRoomControls code={view.code} lang={text.lang} />}
        <TestControls lang={text.lang} />
        {you.isHost && view.phase === 'game' && (
          <div className="grid grid-cols-2 gap-2">
            {view.paused ? <Button tone="ghost" onClick={() => admin({ kind: 'resume' })}>▶ {t.resume}</Button> : <Button tone="ghost" onClick={() => admin({ kind: 'pause' })}>⏸ {t.pause}</Button>}
            <Button tone="ghost" onClick={() => admin({ kind: 'extend' })}>+{t.secs(30)}</Button>
            <Button tone="ghost" onClick={() => admin({ kind: 'undo' })}>↶ {t.undo}</Button>
            <Button tone="ghost" onClick={() => admin({ kind: 'skip' })}>{t.skipWaiting}</Button>
          </div>
        )}
        {you.isHost && (
          <div className="my-2">
            <PeopleControls people={peopleOf(view)} you={you.id} game="quest" stage={stageOf(view)} lang={text.lang} admin={admin} />
          </div>
        )}
        {you.isHost && view.phase === 'lobby' && (
          <p className="text-sm text-mist">
            {t.tvHint}: <span className="font-bold text-ink">{location.host}/tv/{view.code}</span>
          </p>
        )}
        {you.isHost && others.length > 0 && (
          <div>
            <div className="mb-1 text-xs font-black uppercase tracking-widest text-haze">{t.host} →</div>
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
        {you.isHost && view.phase === 'game' && (
          <Button
            tone="ghost"
            onClick={() => {
              // While the last guess is open the game only looks over: say so before ending it.
              if (view.board?.phase === 'guess') setEnding(true);
              else if (confirm(t.endGame + '?')) admin({ kind: 'end' });
            }}
          >
            {t.endGame}
          </Button>
        )}
        {ending && view.phase === 'game' && view.board?.phase === 'guess' && (
          <Confirm
            lang={text.lang}
            title={`${t.endGame}?`}
            confirm={t.lastGuess.endAnyway}
            cancel={t.lastGuess.cancel}
            onCancel={() => setEnding(false)}
            onConfirm={() => {
              setEnding(false);
              admin({ kind: 'end' });
            }}
          >
            <p className="font-bold text-ink">{t.lastGuess.endWarning(text.terms.guesser)}</p>
          </Confirm>
        )}
      </div>
    </Sheet>
  );
}

function Lobby({ view, text, send, switchGame }: { view: View; text: QuestText; send: Send; switchGame: SwitchGame }) {
  const you = view.you!;
  const [qr, setQr] = useState('');
  const url = `${location.origin}/play/${view.code}`;
  const n = view.players.length;
  // The host can drag a player to a new seat by the handle, as well as use the arrows.
  const seats = useDragOrder(
    view.players,
    (p) => p.id,
    (id, to) => {
      // Worked out from the list as it is now, in case someone joined or left during the drag.
      const from = view.players.findIndex((p) => p.id === id);
      if (from >= 0) send({ type: 'seat', player: id, by: to - from });
    },
  );
  useEffect(() => {
    QRCode.toString(url, { type: 'svg', margin: 0, color: { dark: '#eef1ff', light: '#00000000' } }).then(setQr);
  }, [url]);
  const configure = (settings: Partial<quest.QuestSettings>) => send({ type: 'configure', settings });
  const people = usePeopleActions({ game: 'quest', stage: 'lobby', lang: text.lang, admin: (action) => send({ type: 'admin', action }) });

  return (
    <>
      {people.dialog}
      {you.isHost && (
        <Card>
          <GamePicker current="quest" onPick={switchGame} label={text.t.gameLabel} />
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
      {you.isHost && !view.tvConnected && <ConnectTv room={view.code} text={text.t.connectTv} />}
      <Card>
        <div className="mb-2 flex justify-between text-xs font-black uppercase tracking-widest text-haze">
          <span>{text.t.players}</span>
          <span>{text.num(n)}</span>
        </div>
        <ol className="flex flex-col gap-1.5">
          {seats.shown.map((p, i) => (
            <li key={p.id} {...seats.row(i)} className="flex items-center gap-2 rounded-2xl bg-night-800 px-3 py-2 font-bold data-[dragging]:shadow-[0_10px_30px_-8px_rgba(0,0,0,0.9)] data-[dragging]:ring-1 data-[dragging]:ring-sky/50">
              {you.isHost && (
                <span {...seats.handle(i)} role="button" aria-label={`${text.t.dragToMove}: ${p.name}`} className="-ml-1 select-none px-1 text-lg leading-none text-haze">
                  ⠿
                </span>
              )}
              <span className="w-5 text-xs text-haze">{text.num(i + 1)}</span>
              <span className={`h-2 w-2 rounded-full ${p.connected ? 'bg-village' : 'bg-haze'}`} />
              <span className="flex-1">
                {p.name}
                {p.isHost && ' 👑'}
              </span>
              {you.isHost && (
                <>
                  <button aria-label="Move up" className="h-8 w-8 rounded-full text-mist" onClick={() => send({ type: 'seat', player: p.id, by: -1 })}>↑</button>
                  <button aria-label="Move down" className="h-8 w-8 rounded-full text-mist" onClick={() => send({ type: 'seat', player: p.id, by: 1 })}>↓</button>
                  {p.id !== you.id && (
                    <button aria-label={`Kick ${p.name}`} className="h-8 w-8 rounded-full text-mafia" onClick={() => people.ask('kick', p)}>✕</button>
                  )}
                </>
              )}
            </li>
          ))}
        </ol>
        <p className="mt-2 text-xs text-haze">{text.t.seatingNote}</p>
      </Card>
      {you.isHost ? (
        <>
          <QuestSettingsPanel
            players={n}
            rules={view.settings.rules}
            preset={view.settings.preset}
            skin={view.settings.skin}
            text={text}
            onChange={(p) => configure(p)}
            served={{ balance: view.balance, table: view.table }}
            extra={
              <>
                <Setting label={text.t.timer}>
                  {[0, 60, 120, 180, 300].map((s) => (
                    <Chip key={s} active={view.settings.discussionSeconds === s} onClick={() => configure({ discussionSeconds: s })}>
                      {s ? text.t.mins(s / 60) : text.t.off}
                    </Chip>
                  ))}
                </Setting>
                {n >= quest.MIN_QUEST_PLAYERS && n <= quest.MAX_QUEST_PLAYERS && (
                  <TeamSizes
                    players={n}
                    rules={view.settings.rules}
                    custom={view.settings.teams ?? null}
                    served={view.table?.teams}
                    text={text}
                    onChange={(teams) => configure({ teams })}
                  />
                )}
                <Setting label={text.t.firstCommander}>
                  <Chip active={view.settings.firstCommander === null} onClick={() => configure({ firstCommander: null })}>
                    {text.t.random}
                  </Chip>
                  {view.players.map((p, i) => (
                    <Chip key={p.id} active={view.settings.firstCommander === i} onClick={() => configure({ firstCommander: i })}>
                      {p.name}
                    </Chip>
                  ))}
                </Setting>
              </>
            }
          />
          <div className="sticky bottom-0 bg-gradient-to-t from-night-900 via-night-900/95 to-transparent pt-4">
            <Button className="h-14 w-full text-lg" disabled={n < quest.MIN_QUEST_PLAYERS} onClick={() => send({ type: 'start' })}>
              {n < quest.MIN_QUEST_PLAYERS ? text.t.needPlayers(quest.MIN_QUEST_PLAYERS) : text.t.dealRoles}
            </Button>
          </div>
        </>
      ) : (
        <Card className="text-center font-bold">{text.t.waitingForOthers}</Card>
      )}
    </>
  );
}

function Setting({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-night-800/70 p-4">
      <div className="mb-2 font-extrabold">{label}</div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Reveal({ view, text, send }: { view: View; text: QuestText; send: Send }) {
  const you = view.you!;
  const [held, setHeld] = useState(false);
  const [seen, setSeen] = useState(false);
  return (
    <div className="flex flex-col items-center">
      <HoldButton
        onHold={(h) => {
          setHeld(h);
          if (h) setSeen(true);
        }}
        className="w-full max-w-[18rem] touch-none select-none"
      >
        <div className="relative min-h-[26rem] w-full overflow-hidden rounded-[2rem] ring-1 ring-white/10">
          {held ? (
            <div className="flex h-full min-h-[26rem] flex-col justify-center bg-gradient-to-b from-night-600 to-night-800 p-5">
              <CharacterReveal card={you.card!} role={you.role!} text={text} knows={you.knows} />
            </div>
          ) : (
            <div className="relative h-[26rem]">
              <CardBack className="h-full w-full" />
              <span className="absolute inset-x-0 bottom-6 text-center text-sm font-extrabold">{text.t.holdToSee}</span>
            </div>
          )}
        </div>
      </HoldButton>
      {you.seenRole ? (
        <p className="mt-6 font-bold text-mist">{text.t.waitingForOthers}</p>
      ) : (
        <Button className="mt-6 h-14 w-full text-lg" disabled={!seen || held} onClick={() => send({ type: 'seenRole' })}>
          {text.t.gotIt}
        </Button>
      )}
    </div>
  );
}

/** What someone out of the game sees of it: the public board and the seats. */
function Watching({ view, text }: { view: View; text: QuestText }) {
  const b = view.board!;
  const guessing = b.phase === 'guess';
  return (
    <>
      {guessing && <LastGuess text={text} rounds={goodRounds(b)} />}
      <Card className="!p-4">
        <ChapterTrack teams={b.teams} doubleFail={b.doubleFail} results={b.results} chapter={b.chapter} text={text} guessPending={guessing} />
        <div className="mt-3">
          <RejectionTrack count={b.rejections} text={text} />
        </div>
      </Card>
      <Card>
        <SeatList players={view.players} commander={b.commander} team={b.team} spy={b.spy} pastSpies={b.pastSpies} text={text} />
      </Card>
    </>
  );
}

function Game({ view, text, send, clockOffset }: { view: View; text: QuestText; send: Send; clockOffset: number }) {
  const you = view.you!;
  const b = view.board!;
  const { t, terms } = text;
  const nameOf = (id: string) => view.players.find((p) => p.id === id)?.name ?? '?';
  const [team, setTeam] = useState<string[]>([]);
  const [peek, setPeek] = useState(false);
  // The round whose team votes are open (tap a round, or Past votes). It closes when the game moves on, so it never
  // covers a vote or a card that's now waiting.
  const [round, setRound] = useState<number | null>(null);
  useEffect(() => setRound(null), [b.phase, b.chapter, b.history.length]);
  // How many of your Spy results you've read: a new one waits on screen, behind a hold, until you have. Remembered on
  // the phone (per room, player and game, by the card dealt), so a reload doesn't bring a read one back.
  const spyKey = `sus.spySeen.${view.code}.${you.id}.${you.card ?? ''}`;
  const [spySeen, setSpySeen] = useState(() => {
    try {
      return Number(localStorage.getItem(spyKey)) || 0;
    } catch {
      return 0;
    }
  });
  const [spyHeld, setSpyHeld] = useState(false);
  const [spyRevealed, setSpyRevealed] = useState(false);
  const spyNew = you.spyResults.length > spySeen ? you.spyResults[you.spyResults.length - 1]! : null;
  const spyRead = () => {
    setSpySeen(you.spyResults.length);
    setSpyRevealed(false);
    try {
      localStorage.setItem(spyKey, String(you.spyResults.length));
    } catch {
      // Private mode: it's only remembered until a reload.
    }
  };
  const left = useSecondsLeft(view.deadline, clockOffset);
  const size = b.teams[b.chapter - 1]!;
  const isCommander = b.commander === you.id;

  useEffect(() => setTeam([]), [b.phase, b.commander, b.chapter]);
  const guessing = b.phase === 'guess';

  return (
    <>
      {guessing && (
        <LastGuess text={text} rounds={goodRounds(b)}>
          {you.canGuess ? (
            <div className="mt-4">
              <p className="font-black text-ink">🎯 {t.lastGuess.yours(terms.roleNames.merlin)}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {view.players
                  .filter((p) => p.id !== you.id && !you.knows.players.some((k) => k.name === p.name))
                  .map((p) => (
                    <Button key={p.id} tone="danger" onClick={() => confirm(`${p.name}?`) && send({ type: 'guess', target: p.id })}>
                      {p.name}
                    </Button>
                  ))}
              </div>
            </div>
          ) : (
            <p className="mt-3 font-black text-sun">{t.lastGuess.waiting(terms.guesser)}</p>
          )}
          {you.side === 'evil' && (
            <p className="mt-2 text-sm text-mafia">
              {t.youKnow.team} {you.knows.players.map((p) => `${p.name}${p.card ? ` (${cardName(p.card, text.lang)})` : ''}`).join(', ')}
            </p>
          )}
        </LastGuess>
      )}
      {view.paused && (
        <Card className="flex items-center justify-between gap-3 !p-4 ring-1 ring-sun/40">
          <span className="font-black text-sun">{t.pausedByHost}</span>
          {you.isHost && (
            <Button className="min-h-10 px-4" onClick={() => send({ type: 'admin', action: { kind: 'resume' } })}>
              ▶ {t.resume}
            </Button>
          )}
        </Card>
      )}
      <Card className="!p-4">
        <ChapterTrack teams={b.teams} doubleFail={b.doubleFail} results={b.results} chapter={b.chapter} text={text} onPick={setRound} guessPending={guessing} />
        <div className="mt-3 flex items-center justify-between gap-2">
          <RejectionTrack count={b.rejections} text={text} />
          {left !== null && <span className="font-black tabular-nums text-sun">{text.time(left)}</span>}
        </div>
        {b.history.length > 0 && (
          <div className="mt-2 flex justify-end">
            <button type="button" className="rounded-full bg-night-700 px-3 py-1 text-xs font-bold" onClick={() => setRound(b.history[b.history.length - 1]!.chapter)}>
              🗳 {t.pastVotes}
            </button>
          </div>
        )}
      </Card>
      <Sheet open={round !== null} onClose={() => setRound(null)} title={`${terms.chapter} ${text.num(round ?? 0)}`}>
        {round !== null && <RoundVotes chapter={round} history={b.history} result={b.results[round - 1]} text={text} />}
      </Sheet>

      {spyNew && (
        <Card>
          <div className="text-xl font-black">🕵️ {t.spyDone(spyNew.target)}</div>
          <HoldButton
            onHold={(h) => {
              setSpyHeld(h);
              if (h) setSpyRevealed(true);
            }}
            className="mt-3 w-full touch-none rounded-2xl bg-night-800 py-4 font-extrabold"
          >
            {spyHeld ? t.spyResult(spyNew.target, terms.sides[spyNew.side]) : t.holdToSeeSpy}
          </HoldButton>
          {/* Only once they've held it, so a stray tap can't put the result away unseen. */}
          <Button className="mt-3 h-12 w-full" disabled={!spyRevealed || spyHeld} onClick={spyRead}>
            {t.gotIt}
          </Button>
        </Card>
      )}

      <HoldButton onHold={setPeek} className="w-full touch-none rounded-2xl bg-night-800 py-2 text-sm font-bold text-mist">
        {peek ? `${cardName(you.card, text.lang)} · ${terms.sides[you.side!]}` : `${t.holdToSee} 👁`}
      </HoldButton>
      {peek && (
        <Card>
          <CharacterReveal card={you.card!} role={you.role!} text={text} knows={you.knows} />
          {you.spyResults.map((r) => (
            <p key={r.target} className="mt-2 text-sm font-bold">
              🕵️ {t.spyResult(r.target, terms.sides[r.side])}
            </p>
          ))}
        </Card>
      )}

      {b.phase === 'propose' &&
        (isCommander ? (
          <Card>
            <div className="text-xl font-black">{t.proposeTeam(size)}</div>
            <p className="mt-1 text-sm text-mist">{t.hintPropose}</p>
            <div className="mt-3">
              <SeatList
                players={view.players}
                commander={b.commander}
                spy={b.spy}
                pastSpies={b.pastSpies}
                selected={team}
                onToggle={(id) => setTeam((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length < size ? [...cur, id] : cur))}
                text={text}
              />
            </div>
            <Button className="mt-4 h-14 w-full text-lg" disabled={team.length !== size} onClick={() => send({ type: 'propose', team })}>
              {t.proposeButton} ({text.num(team.length)}/{text.num(size)})
            </Button>
          </Card>
        ) : (
          <Card>
            <p className="text-lg font-black">👑 {t.proposing(nameOf(b.commander), size)}</p>
            <p className="mt-1 text-sm text-mist">{t.hintDiscuss(terms.commander)}</p>
            <div className="mt-3">
              <SeatList players={view.players} commander={b.commander} spy={b.spy} pastSpies={b.pastSpies} text={text} />
            </div>
          </Card>
        ))}

      {b.phase === 'vote' && (
        <Card>
          <div className="text-xl font-black">{t.voteOnTeam}</div>
          <p className="text-sm text-mist">
            {terms.commander}: {nameOf(b.commander)} · {t.votesIn(b.votesIn, view.players.length)}
          </p>
          <p className="mt-1 text-sm text-mist">{t.hintVote(terms.sides.evil)}</p>
          <div className="mt-3">
            <SeatList players={view.players} commander={b.commander} team={b.team} text={text} />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              onClick={() => send({ type: 'vote', approve: true })}
              className={`min-h-16 rounded-2xl text-lg font-black ring-2 transition active:scale-95 ${you.myVote === true ? 'bg-village text-night-950 ring-village' : 'bg-night-800 ring-village/40'}`}
            >
              👍 {t.approve}
            </button>
            <button
              onClick={() => send({ type: 'vote', approve: false })}
              className={`min-h-16 rounded-2xl text-lg font-black ring-2 transition active:scale-95 ${you.myVote === false ? 'bg-mafia text-white ring-mafia' : 'bg-night-800 ring-mafia/40'}`}
            >
              👎 {t.reject}
            </button>
          </div>
        </Card>
      )}

      {b.phase === 'chapter' &&
        (b.team?.includes(you.id) ? (
          <Card>
            <div className="text-xl font-black">{t.playCard}</div>
            {you.myPlay ? (
              <p className="mt-3 text-center font-bold text-mist">✓ {t.onTeamWaiting}</p>
            ) : (
              <>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button onClick={() => send({ type: 'play', card: 'success' })} className="min-h-28 rounded-2xl bg-village/15 text-xl font-black text-village ring-2 ring-village/50 active:scale-95">
                    🛡️
                    <br />
                    {terms.success}
                  </button>
                  <button
                    onClick={() => send({ type: 'play', card: 'betray' })}
                    disabled={you.side === 'good'}
                    className="min-h-28 rounded-2xl bg-mafia/15 text-xl font-black text-mafia ring-2 ring-mafia/50 active:scale-95 disabled:opacity-60"
                  >
                    🗡️
                    <br />
                    {terms.betrayal}
                  </button>
                </div>
                <p className="mt-2 text-center text-xs text-mist">
                  {you.side === 'good' ? t.goodOnlySuccess : t.hintBetray(terms.betrayal, b.doubleFail[b.chapter - 1] ?? false)}
                </p>
              </>
            )}
          </Card>
        ) : (
          <Card className="text-center font-bold">
            ⚔️ {t.onTeamWaiting} ({text.num(b.playsIn)}/{text.num(b.team?.length ?? 0)})
          </Card>
        ))}

      {b.phase === 'spy' &&
        (b.spy === you.id ? (
          <Card>
            <div className="text-xl font-black">🕵️ {t.spyPick}</div>
            <p className="mt-1 text-sm text-mist">{t.hintSpy}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {view.players
                .filter((p) => p.id !== you.id && !b.pastSpies.includes(p.id))
                .map((p) => (
                  <Button key={p.id} tone="ghost" onClick={() => send({ type: 'spy', target: p.id })}>
                    {p.name}
                  </Button>
                ))}
            </div>
          </Card>
        ) : (
          <Card className="text-center font-bold">🕵️ {t.spyWaiting(b.spy ? nameOf(b.spy) : '?')}</Card>
        ))}

    </>
  );
}

/** How many rounds the good side has won (three, while the last guess is open). */
const goodRounds = (b: NonNullable<View['board']>) => b.results.filter((r) => r.winner === 'good').length;

function Over({ view, text, send, switchGame }: { view: View; text: QuestText; send: Send; switchGame: SwitchGame }) {
  const o = view.outcome!;
  const { t, terms } = text;
  return (
    <div className="flex flex-col gap-3 animate-rise">
      <div className="text-center">
        <h1 className="text-4xl font-black">{o.endedByHost ? t.endedByHost : `${terms.sides[o.winner!]} ${t.wins[o.winner!]}`}</h1>
        {o.reason && <p className="mt-1 text-mist">{t.reason[o.reason](terms.guesser, o.guess ?? '')}</p>}
      </div>
      <Card>
        <ul className="grid grid-cols-2 gap-2">
          {view.players.map((p) => (
            <li key={p.id} className="flex items-center gap-2 rounded-2xl bg-night-800 p-2">
              {p.card && <QuestArt card={p.card} className="h-10 w-10 shrink-0" />}
              <div className="min-w-0">
                <div className="line-clamp-2 break-words text-sm font-extrabold leading-tight">{p.name}</div>
                {p.role && <div className={`line-clamp-2 break-words text-xs font-bold leading-tight ${quest.sideOf(p.role) === 'good' ? 'text-village' : 'text-mafia'}`}>{cardName(p.card, text.lang)}</div>}
              </div>
            </li>
          ))}
        </ul>
      </Card>
      {view.you!.isHost && (
        <>
          <Button className="h-14 text-lg" onClick={() => send({ type: 'admin', action: { kind: 'rematch' } })}>
            {t.playAgain}
          </Button>
          {(['mafia', 'words', 'grid', 'mystery'] as const).map((family) => (
            <Button key={family} tone="ghost" onClick={() => switchGame(family)}>
              {t.playNext(familyLabel(family, text.lang))}
            </Button>
          ))}
        </>
      )}
    </div>
  );
}

export function QuestAnnouncement({ view, text, big = false }: { view: View; text: QuestText; big?: boolean }) {
  const [hidden, setHidden] = useState<number | null>(null);
  const a = view.announcement;
  useEffect(() => {
    if (!a) return;
    const timer = setTimeout(() => setHidden(a.seq), big ? 9000 : 7000);
    return () => clearTimeout(timer);
  }, [a, big]);
  if (!a || hidden === a.seq || view.phase === 'lobby' || (a.kind === 'host' && big)) return null;
  const { t, terms } = text;

  let body: React.ReactNode = a.hostEvent === 'newHost' ? t.newHost(a.name ?? '') : a.hostEvent === 'undo' ? t.undone : null;
  if (a.kind === 'vote') {
    body = (
      <>
        <div className={`font-black ${a.approved ? 'text-village' : 'text-mafia'}`}>{a.approved ? t.teamApproved : t.teamRejected}</div>
        <div className="mt-1 text-mist">
          👍 {text.num(a.yes ?? 0)} · 👎 {text.num(a.no ?? 0)}
        </div>
        {a.votes && (
          <div className={`mt-3 grid gap-2 ${big ? 'grid-cols-5' : 'grid-cols-2'}`}>
            {a.votes.map((v, i) => (
              <div key={v.name} className={`break-words rounded-xl px-2 py-1.5 text-sm font-bold leading-tight animate-flip ${v.approve ? 'bg-village/20 text-village' : 'bg-mafia/20 text-mafia'}`} style={{ animationDelay: `${i * 60}ms` }}>
                {v.approve ? '👍' : '👎'} {v.name}
              </div>
            ))}
          </div>
        )}
      </>
    );
  } else if (a.kind === 'chapter') {
    const cards = [...Array(a.successes ?? 0).fill('success'), ...Array(a.betrayals ?? 0).fill('betray')].sort(() => (a.seq % 2 ? 1 : -1) * 0.5 - 0.25);
    body = (
      <>
        <div className="font-black">
          {terms.chapter} {text.num(a.chapter ?? 0)}
        </div>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {cards.map((c, i) => (
            <div
              key={i}
              className={`grid place-items-center rounded-xl font-black animate-flip ${big ? 'h-[12vw] w-[8vw] text-[3vw]' : 'h-20 w-14 text-2xl'} ${c === 'success' ? 'bg-village/25 text-village' : 'bg-mafia/30 text-mafia'}`}
              style={{ animationDelay: `${300 + i * 500}ms` }}
            >
              {c === 'success' ? '🛡️' : '🗡️'}
            </div>
          ))}
        </div>
        <div className={`mt-3 font-black ${a.chapterWinner === 'good' ? 'text-village' : 'text-mafia'} animate-rise`} style={{ animationDelay: `${400 + cards.length * 500}ms` }}>
          {terms.sides[a.chapterWinner!]} {t.wins[a.chapterWinner!]}
        </div>
        {/* The round that gave good its third win: it isn't the end, and the overlay says so too. */}
        {view.board?.phase === 'guess' && (
          <div className="mt-3 font-black text-sun animate-rise" style={{ animationDelay: `${600 + cards.length * 500}ms` }}>
            ⏳ {t.lastGuess.title}: {t.lastGuess.waiting(terms.guesser)}
          </div>
        )}
      </>
    );
  } else if (a.kind === 'spy') {
    body = <div className="font-black">🕵️ {t.spyChecked(a.spy ?? '', a.target ?? '')}</div>;
  }

  return (
    <div className={`fixed inset-0 z-30 flex items-center justify-center bg-night-950/75 p-6 backdrop-blur-sm ${text.font}`} onClick={() => setHidden(a.seq)}>
      <Card className={`w-full text-center animate-rise ${big ? 'max-w-4xl !p-10 text-[2.4vw]' : 'max-w-sm text-lg'}`}>{body}</Card>
    </div>
  );
}
