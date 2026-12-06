import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import QRCode from 'qrcode';
import type { mystery } from '@sus/engine';
import { Button, Card, Chip, HoldButton, Screen, Sheet } from '../../components/ui';
import { speakPassage, stopSpeaking, unlockAudio } from '../../lib/audio';
import { formatClock, useRoom } from '../../lib/room';
import { QuotaNotice, StorageBanner } from '../../components/Quota';
import { CONNECT_TV_EN, ConnectTv } from '../../components/ConnectTv';
import { GamePicker } from '../../components/GamePicker';
import { FullscreenButton } from '../../components/FullscreenButton';
import { familyLabel, gameName, type GameFamily } from '../../config/games';
import { useWakeLock } from '../../lib/wakeLock';
import {
  actLabel,
  actTimerText,
  DETECTIVE,
  fits,
  Label,
  MysteryArt,
  playerRange,
  Prose,
  readAgain,
  Scoreboard,
  SecretsList,
  spokenFor,
  stageTitle,
  TONES,
  useElapsed,
  useMysteryVoice,
  type MysteryItem,
  type MysteryView,
} from './parts';

type View = MysteryView;
type Send = (cmd: mystery.MysteryCommand) => void;
type SwitchGame = (game: GameFamily) => void;
type Admin = (action: mystery.MysteryAdmin) => void;

export function MysteryPlay({ code }: { code: string }) {
  const room = useRoom<View, mystery.MysteryCommand>(code, 'player');
  const { view, status } = room;
  const [sound, setSound] = useState(false);
  useWakeLock();
  // With the TV narrating but no TV in the room, the host's phone reads aloud instead.
  const hostReads = !!view?.you?.isHost && view.settings.narration === 'tv' && !view.tvConnected;
  useMysteryVoice(view, sound && hostReads);

  if (status === 'missing') {
    return (
      <Screen className="items-center justify-center text-center">
        <h1 className="text-3xl font-black">No room {code}</h1>
        <Button className="mt-6" onClick={() => location.assign('/')}>
          Home
        </Button>
      </Screen>
    );
  }
  if (status === 'quota') {
    return (
      <QuotaNotice
        title="Phone games are paused"
        body={`Today's free server allowance is used up. Phone games work again at ${formatClock(room.quotaResetAt ?? Date.now())}.`}
        action="Home"
        onAction={() => location.assign('/')}
      />
    );
  }
  if (status === 'needJoin') return <Join code={code} onJoin={room.join} onRejoin={room.rejoin} error={room.error} />;
  if (!view?.you) {
    return (
      <Screen className="items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-sky border-t-transparent" />
      </Screen>
    );
  }

  return (
    <Screen>
      <Header view={view} send={room.send} sound={sound} setSound={setSound} hostReads={hostReads} />
      <div className="flex flex-1 flex-col gap-3">
        {room.storageFullUntil && (
          <StorageBanner>{`The server's free storage for today is used up, so this game isn't being saved. It carries on, but don't close this page. Saving resumes at ${formatClock(room.storageFullUntil)}.`}</StorageBanner>
        )}
        {view.phase === 'lobby' ? (
          <Lobby view={view} send={room.send} switchGame={room.switchGame} />
        ) : (
          <Game view={view} send={room.send} switchGame={room.switchGame} clockOffset={room.clockOffset} />
        )}
      </div>
      {room.error && (
        <div className="fixed inset-x-4 bottom-6 z-50 mx-auto max-w-md rounded-2xl bg-mafia px-4 py-3 text-center font-bold text-white animate-rise">{room.error}</div>
      )}
    </Screen>
  );
}

function Join({ code, onJoin, onRejoin, error }: { code: string; onJoin: (n: string) => void; onRejoin: (c: string) => void; error: string | null }) {
  const [name, setName] = useState('');
  const [rejoin, setRejoin] = useState(false);
  return (
    <Screen className="justify-center">
      <div className="text-center animate-rise">
        <MysteryArt className="mb-4" />
        <div className="text-sm font-black uppercase tracking-widest text-haze">{gameName('mystery')}</div>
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
          placeholder={rejoin ? 'Rejoin code' : 'Your name'}
          maxLength={20}
          className="min-h-14 rounded-2xl bg-night-700 px-5 text-lg font-bold text-ink outline-none ring-1 ring-white/10 placeholder:text-haze focus:ring-sky"
        />
        <Button type="submit" className="h-14 text-lg" disabled={!name.trim()}>
          Join
        </Button>
        <button type="button" className="text-sm font-bold text-sky" onClick={() => setRejoin(!rejoin)}>
          {rejoin ? 'Join as someone new' : 'I have a rejoin code'}
        </button>
        {error && <p className="text-center font-bold text-mafia">{error}</p>}
      </form>
    </Screen>
  );
}

function Header({ view, send, sound, setSound, hostReads }: { view: View; send: Send; sound: boolean; setSound: (s: boolean) => void; hostReads: boolean }) {
  const [menu, setMenu] = useState(false);
  const you = view.you!;
  const title = view.phase !== 'lobby' && view.story ? view.story.title : gameName('mystery');
  return (
    <header className="mb-4 flex items-center gap-2">
      <div className="min-w-0 flex-1">
        <div className="truncate text-lg font-black">{title}</div>
        <div className="truncate text-xs font-bold text-mist">
          {you.name}
          {you.isHost && ' · Host'} · {view.code}
        </div>
      </div>
      {hostReads && (
        <button
          aria-label="Sound"
          className={`h-10 rounded-full px-3 text-sm font-bold ${sound ? 'bg-sky text-night-950' : 'bg-night-700'}`}
          onClick={() => {
            if (sound) stopSpeaking();
            // Phones only let a page speak after a tap, so say something now, while there's one.
            else speakPassage('Narration on.');
            setSound(!sound && unlockAudio() !== undefined);
          }}
        >
          {sound ? '🔊' : '🔇'}
        </button>
      )}
      <button aria-label="Menu" className="h-10 rounded-full bg-night-700 px-4 text-sm font-bold" onClick={() => setMenu(true)}>
        ☰
      </button>
      <FullscreenButton />
      <Menu open={menu} onClose={() => setMenu(false)} view={view} send={send} />
    </header>
  );
}

function Menu({ open, onClose, view, send }: { open: boolean; onClose: () => void; view: View; send: Send }) {
  const you = view.you!;
  const admin: Admin = (action) => send({ type: 'admin', action });
  const others = view.players.filter((p) => p.id !== you.id && !p.absent);
  const away = view.players.filter((p) => p.absent);
  const [successor, setSuccessor] = useState<string | null>(null);
  return (
    <Sheet open={open} onClose={onClose} title={you.isHost ? 'Host' : '☰'}>
      <div className="flex flex-col gap-2">
        {you.isHost && view.phase === 'lobby' && (
          <p className="text-sm text-mist">
            TV: <span className="font-bold text-ink">{location.host}/tv/{view.code}</span>
          </p>
        )}
        {you.isHost && view.phase !== 'lobby' && (
          <div className="rounded-2xl bg-night-700/60 p-3">
            <div className="mb-2 font-extrabold">Who narrates</div>
            <div className="flex flex-wrap gap-2">
              <Chip active={view.settings.narration === 'tv'} onClick={() => send({ type: 'configure', settings: { narration: 'tv' } })}>
                📺 The TV
              </Chip>
              <Chip active={view.settings.narration === 'host'} onClick={() => send({ type: 'configure', settings: { narration: 'host' } })}>
                📜 I read it
              </Chip>
            </div>
          </div>
        )}
        {you.isHost && view.phase !== 'lobby' && (others.length > 0 || away.length > 0) && (
          <div className="rounded-2xl bg-night-700/60 p-3">
            <Label className="mb-1">Players</Label>
            {[...others, ...away].map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-2 py-1">
                <span className={`min-w-0 flex-1 truncate font-bold ${p.absent ? 'text-mist' : ''}`}>
                  <span className={`mr-1.5 inline-block h-2 w-2 rounded-full ${p.connected ? 'bg-village' : 'bg-haze'}`} />
                  {p.name}
                  {p.absent && ' (away)'}
                </span>
                <Button tone="ghost" className="min-h-9 px-3 text-sm" onClick={() => admin({ kind: 'rejoinCode', player: p.id })}>
                  Rejoin code
                </Button>
                {/* Away players can be removed too: whatever their character was handed goes on to someone who's here. */}
                {p.part !== null && (
                  <Button
                    tone="ghost"
                    aria-label={`Remove ${p.name}`}
                    className="min-h-9 px-3 text-sm text-mafia"
                    onClick={() =>
                      confirm(`Remove ${p.name}? Their character goes unplayed, and its clues go to someone still here.`) &&
                      admin({ kind: 'kick', player: p.id })
                    }
                  >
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
            {(view.rejoinCodes ?? []).length > 0 && <p className="mt-1 text-xs text-mist">They open the room link, tap "I have a rejoin code" and type it in.</p>}
          </div>
        )}
        {you.isHost && others.length > 0 && (
          <div>
            <Label className="mb-1">Make someone else host</Label>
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
        {you.isHost && view.phase !== 'lobby' && view.phase !== 'scores' && (
          <Button tone="ghost" onClick={() => confirm('Stop this story and go back to the lobby?') && admin({ kind: 'newGame' })}>
            Back to the lobby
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
          Leave the room
        </Button>
      </div>
    </Sheet>
  );
}

/* ---------- lobby ---------- */

function Setting({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl bg-night-800/70 p-4">
      <div className={`font-extrabold ${hint ? '' : 'mb-2'}`}>{label}</div>
      {hint && <p className="mb-2 text-xs text-mist">{hint}</p>}
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

const HOW_TO_PLAY = [
  'Everyone is a guest at the scene of a murder, and one of you did it. Your phone has your character: who you are, your secrets and your goals.',
  'The story is told in an intro and three acts. Between them, mingle in character: ask questions, trade rumours, protect your secrets.',
  'Each act brings new evidence for everyone, and private clues to some phones.',
  'At the end, everyone secretly accuses someone (the killer too). Then the truth comes out.',
];

const SCORING = ['+3 for naming the killer', 'Each goal you achieved, and each secret you kept', '+5 to the killer if fewer than half name them'];

function HowToPlay() {
  return (
    <Card>
      <Label className="mb-2">How to play</Label>
      <ol className="list-decimal space-y-1 pl-5 text-sm text-ink/90">
        {HOW_TO_PLAY.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ol>
      <ul className="mt-3 space-y-0.5 text-xs font-bold text-mist">
        {SCORING.map((line) => (
          <li key={line}>🏆 {line}</li>
        ))}
      </ul>
    </Card>
  );
}

/** How many people would play (a host who only narrates doesn't). */
const playingCount = (view: View) =>
  view.players.filter((p) => !p.absent && !(p.isHost && view.settings.narration === 'host' && !view.settings.hostPlays)).length;

function StoryCard({ story, players, selected, onPick }: { story: mystery.StoryCard; players: number; selected: boolean; onPick?: () => void }) {
  const ok = fits(story, players);
  const extra = players > story.maxPlayers ? players - story.maxPlayers : 0;
  const body = (
    <>
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="text-lg font-black leading-tight">{story.title}</div>
          <p className="mt-0.5 text-sm text-ink/85">{story.tagline}</p>
        </div>
        {selected && <span className="rounded-full bg-sky px-2 py-0.5 text-xs font-black text-night-950">✓</span>}
      </div>
      <p className="mt-1 text-xs text-mist">{story.setting}</p>
      <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-bold">
        <span className="rounded-full bg-night-700 px-2 py-0.5">{TONES[story.tone]}</span>
        <span className="rounded-full bg-night-700 px-2 py-0.5">👥 {playerRange(story)}</span>
        <span className={`rounded-full px-2 py-0.5 ${ok ? 'bg-village/15 text-village' : 'bg-mafia/15 text-mafia'}`}>
          {ok ? `✓ Fits ${players}${extra ? ` (+${extra} detective${extra > 1 ? 's' : ''})` : ''}` : `Needs ${story.minPlayers}+`}
        </span>
      </div>
    </>
  );
  const cls = `block w-full rounded-2xl p-3 text-left ring-2 transition ${selected ? 'bg-night-700 ring-sky' : 'bg-night-800/80 ring-white/5'} ${ok ? '' : 'opacity-70'}`;
  return onPick ? (
    <button type="button" aria-pressed={selected} onClick={onPick} className={`${cls} active:scale-[0.99]`}>
      {body}
    </button>
  ) : (
    <div className={cls}>{body}</div>
  );
}

function Lobby({ view, send, switchGame }: { view: View; send: Send; switchGame: SwitchGame }) {
  const you = view.you!;
  const [qr, setQr] = useState('');
  const url = `${location.origin}/play/${view.code}`;
  useEffect(() => {
    QRCode.toString(url, { type: 'svg', margin: 0, color: { dark: '#eef1ff', light: '#00000000' } }).then(setQr);
  }, [url]);
  const configure = (settings: Partial<mystery.MysterySettings>) => send({ type: 'configure', settings });
  const admin: Admin = (action) => send({ type: 'admin', action });
  const n = playingCount(view);
  const story = view.story;
  const canStart = !!story && fits(story, n);

  return (
    <>
      {you.isHost && (
        <Card>
          <GamePicker current="mystery" onPick={switchGame} label="Game" />
        </Card>
      )}
      <Card className="flex items-center gap-4">
        <div className="h-28 w-28 shrink-0 rounded-2xl bg-night-800 p-2" dangerouslySetInnerHTML={{ __html: qr }} />
        <div className="min-w-0">
          <div className="text-4xl font-black tracking-widest">{view.code}</div>
          <div className="break-all text-xs text-mist">
            {location.host}/play/{view.code}
          </div>
        </div>
      </Card>
      {you.isHost && !view.tvConnected && <ConnectTv room={view.code} text={CONNECT_TV_EN} />}

      <Card>
        <Label className="mb-2">{you.isHost ? 'Pick a story' : 'The story'}</Label>
        {you.isHost ? (
          view.stories.length ? (
            <div className="flex flex-col gap-2">
              {[...view.stories]
                .sort((a, b) => Number(fits(b, n)) - Number(fits(a, n)))
                .map((s) => (
                  <StoryCard key={s.id} story={s} players={n} selected={view.settings.story === s.id} onPick={() => configure({ story: s.id })} />
                ))}
            </div>
          ) : (
            <p className="text-sm text-mist">No stories yet.</p>
          )
        ) : story ? (
          <StoryCard story={story} players={n} selected={false} />
        ) : (
          <p className="text-sm text-mist">The host is picking a story…</p>
        )}
      </Card>

      {you.isHost && (
        <>
          <Setting label="Who narrates" hint="The TV reads the story aloud (or this phone, without a TV), or you read it from a script on your phone.">
            <Chip active={view.settings.narration === 'tv'} onClick={() => configure({ narration: 'tv' })}>
              📺 The TV reads
            </Chip>
            <Chip active={view.settings.narration === 'host'} onClick={() => configure({ narration: 'host' })}>
              📜 I read a script
            </Chip>
          </Setting>
          {view.settings.narration === 'host' && (
            <Setting label="Do you play a character too?" hint="Or only narrate: you'll see the script but no character.">
              <Chip active={view.settings.hostPlays} onClick={() => configure({ hostPlays: true })}>
                🎭 Play and narrate
              </Chip>
              <Chip active={!view.settings.hostPlays} onClick={() => configure({ hostPlays: false })}>
                📜 Only narrate
              </Chip>
            </Setting>
          )}
          <Setting label="Suggested act length" hint="Just a gentle clock on the screens: you move on when the room is ready.">
            {[0, 15, 20, 25, 30].map((m) => (
              <Chip key={m} active={view.settings.actMinutes === m} onClick={() => configure({ actMinutes: m })}>
                {m ? `${m} min` : 'No clock'}
              </Chip>
            ))}
          </Setting>
        </>
      )}

      <Casting view={view} admin={admin} />
      <HowToPlay />

      {you.isHost ? (
        <div className="sticky bottom-0 bg-gradient-to-t from-night-900 via-night-900/95 to-transparent pt-4">
          <Button className="h-14 w-full text-lg" disabled={!canStart} onClick={() => send({ type: 'start' })}>
            {!story ? 'Pick a story' : canStart ? 'Start the story' : `Needs ${story.minPlayers} players`}
          </Button>
        </div>
      ) : (
        <Card className="text-center font-bold">Waiting for the host to start…</Card>
      )}
    </>
  );
}

/** Who plays whom. The host can redraw it, or tap two players to swap their parts. */
function Casting({ view, admin }: { view: View; admin: Admin }) {
  const you = view.you!;
  const [picked, setPicked] = useState<string | null>(null);
  const narrator = view.settings.narration === 'host' && !view.settings.hostPlays ? view.players.find((p) => p.isHost) : undefined;
  const tap = (id: string) => {
    if (!you.isHost) return;
    if (!picked) return setPicked(id);
    if (picked !== id) admin({ kind: 'swap', a: picked, b: id });
    setPicked(null);
  };
  return (
    <Card>
      <div className="mb-2 flex items-center justify-between gap-2">
        <Label>Players · {view.players.length}</Label>
        {you.isHost && view.story && (
          <Button tone="ghost" className="min-h-9 px-3 text-sm" onClick={() => admin({ kind: 'recast' })}>
            🎲 Re-roll
          </Button>
        )}
      </div>
      {you.isHost && view.story && <p className="mb-2 text-xs text-mist">{picked ? 'Now tap who to swap with.' : 'Tap two players to swap their parts.'}</p>}
      <ul className="flex flex-col gap-1.5">
        {view.players.map((p) => {
          const part = p.part ? view.cast.find((c) => c.id === p.part) : undefined;
          const mine = p.id === you.id;
          const inner = (
            <>
              <span className={`h-2 w-2 shrink-0 rounded-full ${p.connected ? 'bg-village' : 'bg-haze'}`} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">
                  {p.name}
                  {p.isHost && ' 👑'}
                </span>
                <span className={`block truncate text-xs ${mine ? 'text-sky' : 'text-mist'}`}>
                  {narrator?.id === p.id
                    ? '📜 Narrator'
                    : p.part === DETECTIVE
                      ? `🔎 ${view.story?.detective.name ?? 'Detective'}`
                      : part
                        ? `🎭 ${part.name} · ${part.role}`
                        : view.story
                          ? '…'
                          : ''}
                </span>
              </span>
            </>
          );
          return (
            <li key={p.id} className="flex items-center gap-1">
              {you.isHost && view.story && narrator?.id !== p.id ? (
                <button
                  type="button"
                  onClick={() => tap(p.id)}
                  aria-pressed={picked === p.id}
                  className={`flex min-w-0 flex-1 items-center gap-2 rounded-2xl px-3 py-2 text-left ring-2 ${picked === p.id ? 'bg-night-700 ring-sky' : 'bg-night-800 ring-transparent'}`}
                >
                  {inner}
                </button>
              ) : (
                <div className="flex min-w-0 flex-1 items-center gap-2 rounded-2xl bg-night-800 px-3 py-2">{inner}</div>
              )}
              {you.isHost && p.id !== you.id && (
                <button aria-label={`Remove ${p.name}`} className="h-8 w-8 shrink-0 rounded-full text-mafia" onClick={() => admin({ kind: 'kick', player: p.id })}>
                  ✕
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/* ---------- the game ---------- */

/** How long after the game moves on the host's Next waits before it works, so a double tap can't skip a stage. */
const SETTLE_MS = 700;

type Tab = 'script' | 'me' | 'inbox' | 'evidence' | 'cast';

/** Which private items this phone has already opened, remembered per game. */
function useReadItems(code: string, gameId: string | null) {
  const key = `sus.mystery.read.${code}.${gameId ?? ''}`;
  const load = useCallback(() => {
    try {
      return new Set<string>(JSON.parse(localStorage.getItem(key) ?? '[]') as string[]);
    } catch {
      return new Set<string>();
    }
  }, [key]);
  const [read, setRead] = useState(load);
  useEffect(() => setRead(load()), [load]);
  const markRead = useCallback(
    (ids: string[]) => {
      setRead((prev) => {
        if (ids.every((id) => prev.has(id))) return prev;
        const next = new Set([...prev, ...ids]);
        try {
          localStorage.setItem(key, JSON.stringify([...next]));
        } catch {
          // Without storage, "new" lasts until the page reloads.
        }
        return next;
      });
    },
    [key],
  );
  return [read, markRead] as const;
}

function Game({ view, send, switchGame, clockOffset }: { view: View; send: Send; switchGame: SwitchGame; clockOffset: number }) {
  const you = view.you!;
  const [tab, setTab] = useState<Tab>(you.isHost && view.settings.narration === 'host' ? 'script' : 'me');
  const [read, markRead] = useReadItems(view.code, view.gameId);
  const unread = you.inbox.filter((i) => !read.has(i.id)).length;
  const showTabs = view.phase !== 'scores';
  const tabs: { id: Tab; icon: string; label: string; badge?: number }[] = [
    ...(you.isHost ? [{ id: 'script' as const, icon: '📜', label: 'Script' }] : []),
    { id: 'me', icon: '🎭', label: 'Me' },
    { id: 'inbox', icon: '📬', label: 'Inbox', badge: unread },
    { id: 'evidence', icon: '🔎', label: 'Evidence' },
    { id: 'cast', icon: '👥', label: 'Cast' },
  ];
  const current = tabs.some((t) => t.id === tab) ? tab : 'me';

  return (
    <>
      <StageCard view={view} send={send} clockOffset={clockOffset} unread={unread} openInbox={() => setTab('inbox')} />
      {view.phase === 'briefing' && <Briefing view={view} send={send} />}
      {view.phase === 'accusation' && <Accusation view={view} send={send} />}
      {view.phase === 'report' && <Report view={view} send={send} />}
      {view.phase === 'reveal' && <RevealCard view={view} />}
      {view.phase === 'scores' && <Scores view={view} send={send} switchGame={switchGame} />}
      {showTabs && (
        <>
          <nav className={`sticky top-0 z-20 -mx-1 grid gap-1 rounded-3xl bg-night-800/95 p-1 backdrop-blur`} style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                aria-pressed={current === t.id}
                className={`relative flex flex-col items-center rounded-2xl px-1 py-1.5 text-[11px] font-extrabold leading-tight ${current === t.id ? 'bg-sky text-night-950' : 'text-mist'}`}
              >
                <span className="text-base leading-none">{t.icon}</span>
                <span className="mt-0.5 max-w-full truncate">{t.label}</span>
                {t.badge ? (
                  <span className="absolute right-1 top-0.5 min-w-4 rounded-full bg-mafia px-1 text-[10px] leading-4 text-white" aria-label={`${t.badge} new`}>
                    {t.badge}
                  </span>
                ) : null}
              </button>
            ))}
          </nav>
          {current === 'script' && <Script view={view} />}
          {current === 'me' && <CharacterSheet view={view} />}
          {current === 'inbox' && <Inbox items={you.inbox} read={read} markRead={markRead} />}
          {current === 'evidence' && <Evidence view={view} />}
          {current === 'cast' && <CastList view={view} />}
        </>
      )}
    </>
  );
}

/** What's happening now, the gentle act clock, and (for the host) the button that moves the story on. */
function StageCard({ view, send, clockOffset, unread, openInbox }: { view: View; send: Send; clockOffset: number; unread: number; openInbox: () => void }) {
  const you = view.you!;
  const elapsed = useElapsed(view.actStartedAt, clockOffset);
  const timer = actTimerText(elapsed, view.settings.actMinutes);
  const script = you.script;
  // When the stage last changed: a tap in its first moment is the end of a double tap on the last stage's button.
  const stageStart = useRef({ stage: view.stage, at: Date.now() });
  if (stageStart.current.stage !== view.stage) stageStart.current = { stage: view.stage, at: Date.now() };
  const next = () => {
    if (Date.now() - stageStart.current.at < SETTLE_MS) return;
    const big = view.phase === 'intro' || view.phase === 'act' || view.phase === 'accusation' || view.phase === 'report';
    if (big && !confirm(`${script?.next}?`)) return;
    send({ type: 'admin', action: { kind: 'next', from: view.stage } });
  };
  const back = () => send({ type: 'admin', action: { kind: 'back', from: view.stage } });
  const hint: Partial<Record<mystery.MysteryPhase, string>> = {
    briefing: 'Read your character, then tap Ready.',
    intro: view.settings.narration === 'tv' ? 'Listen to the intro.' : 'The host reads the intro.',
    act: 'Mingle in character. Ask, bluff, trade what you know.',
    accusation: 'Secretly pick who you think did it.',
    report: 'Be honest: which goals did you achieve, which secrets stayed hidden?',
    reveal: 'The truth comes out.',
  };
  if (view.phase === 'scores') return null;
  return (
    <Card className="p-4">
      <Label>{view.phase === 'act' ? actLabel(view.act) : 'Now'}</Label>
      <div className="mt-0.5 text-2xl font-black leading-tight">{view.phase === 'act' ? view.story?.acts[view.act - 1] : stageTitle(view)}</div>
      {hint[view.phase] && <p className="mt-1 text-sm text-mist">{hint[view.phase]}</p>}
      {timer && <p className="mt-2 text-xs font-bold text-sun/90">⏳ {timer}</p>}
      {unread > 0 && (
        <button type="button" onClick={openInbox} className="mt-3 w-full rounded-2xl bg-mafia/15 px-3 py-2 text-left text-sm font-extrabold text-mafia ring-1 ring-mafia/30">
          📬 {unread} new in your inbox
        </button>
      )}
      {you.isHost && script?.next && (
        <div className="mt-4 flex flex-col gap-2">
          <div className="flex gap-2">
            {view.phase === 'reveal' && view.reveal && view.reveal.step > 0 && (
              <Button tone="ghost" onClick={back}>
                ←
              </Button>
            )}
            <Button className="h-14 flex-1 text-lg" onClick={next}>
              {script.next} →
            </Button>
          </div>
          {view.phase === 'briefing' && (
            <p className="text-center text-xs text-mist">
              Ready: {view.progress.ready} of {view.progress.of}. The intro starts by itself once everyone is ready.
            </p>
          )}
          {view.settings.narration === 'tv' && !view.tvConnected && spokenFor(view) && (
            <Button tone="quiet" className="min-h-9 text-sm" onClick={() => unlockAudio() !== undefined && readAgain(view)}>
              🔊 Read it aloud on this phone
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}

function Briefing({ view, send }: { view: View; send: Send }) {
  const you = view.you!;
  if (you.part === 'none') return null;
  return (
    <Card className="flex items-center gap-3 p-4">
      <p className="min-w-0 flex-1 text-sm text-mist">
        {you.ready ? 'Ready. ' : 'Read your sheet below. '}
        {view.progress.ready} of {view.progress.of} ready.
      </p>
      <Button tone={you.ready ? 'ghost' : 'primary'} onClick={() => send({ type: 'ready', ready: !you.ready })}>
        {you.ready ? '✓ Ready' : "I'm ready"}
      </Button>
    </Card>
  );
}

/** A section of the character sheet that folds away, so a glance at the phone shows little. */
function Fold({ title, count, open: initial = false, children }: { title: string; count?: number; open?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(initial);
  return (
    <section className="rounded-2xl bg-night-800/80 ring-1 ring-white/5">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center gap-2 px-4 py-3 text-left font-extrabold">
        <span className="min-w-0 flex-1">
          {title}
          {count !== undefined && <span className="ml-1.5 text-sm text-mist">({count})</span>}
        </span>
        <span className={`text-mist transition ${open ? 'rotate-180' : ''}`}>▾</span>
      </button>
      {open && <div className="px-4 pb-4 text-[15px] leading-relaxed text-ink/90">{children}</div>}
    </section>
  );
}

const dots = (n: number) => '●'.repeat(n) + '○'.repeat(Math.max(0, 3 - n));

function CharacterSheet({ view }: { view: View }) {
  const you = view.you!;
  const sheet = you.sheet;
  const [held, setHeld] = useState(false);
  if (you.part === 'detective' && view.story) {
    return (
      <Card>
        <Label>You are</Label>
        <h2 className="mt-1 text-3xl font-black leading-tight">🔎 {view.story.detective.name}</h2>
        <Prose text={view.story.detective.brief} className="mt-3 text-[15px] leading-relaxed text-ink/90" />
        <p className="mt-3 text-sm text-mist">No secrets, no goals: just find the killer. Read the evidence, question everyone, and make your accusation at the end.</p>
      </Card>
    );
  }
  if (!sheet) {
    return (
      <Card className="text-center">
        <div className="text-3xl">{you.isHost ? '📜' : '👀'}</div>
        <p className="mt-2 font-bold">{you.isHost ? "You're narrating this story." : "You're watching this one."}</p>
        {you.isHost && <p className="mt-1 text-sm text-mist">Your script is in the Script tab.</p>}
      </Card>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <Card className="p-4">
        <Label>You are</Label>
        <h2 className="mt-1 break-words text-3xl font-black leading-tight">{sheet.name}</h2>
        <p className="mt-1 font-bold text-sky">{sheet.role}</p>
        <p className="text-xs text-mist">{sheet.pronouns}</p>
      </Card>
      {/* Every character has this card, and it looks the same until held, so a glance can't tell who the killer is. */}
      <HoldButton onHold={setHeld} className="block w-full touch-none select-none text-left [-webkit-touch-callout:none]">
        <div className={`min-h-24 rounded-2xl p-4 ring-2 transition ${held ? 'bg-night-700 ring-sun/50' : 'bg-night-800/80 ring-white/5'}`}>
          {held ? (
            sheet.killer && sheet.killerTruth ? (
              <>
                <div className="mb-1 text-xs font-black uppercase tracking-widest text-mafia">🗡️ You are the killer</div>
                <Prose text={sheet.killerTruth} className="text-[15px] leading-relaxed" />
              </>
            ) : (
              <>
                <div className="mb-1 text-xs font-black uppercase tracking-widest text-village">You didn't do it</div>
                <p className="text-[15px] leading-relaxed">You are innocent of this murder, whatever else you're hiding. Find out who did it.</p>
              </>
            )
          ) : (
            <div className="flex h-full min-h-16 flex-col items-center justify-center text-center">
              <span className="text-2xl">🤫</span>
              <span className="mt-1 text-sm font-extrabold text-mist">Hold to read the truth</span>
            </div>
          )}
        </div>
      </HoldButton>
      {/* Starts folded like the rest: a killer's backstory says what they did, and phones get glanced at. */}
      <Fold title="Who you are">
        <p className="font-semibold text-ink">{sheet.publicBio}</p>
        <Prose text={sheet.backstory} className="mt-3" />
      </Fold>
      <Fold title="Your secrets" count={sheet.secrets.length}>
        <ul className="flex flex-col gap-2">
          {sheet.secrets.map((s) => (
            <li key={s.id} className="rounded-xl bg-night-900/60 p-3">
              <div className="mb-1 text-[11px] font-black tracking-widest text-mafia" aria-label={`Worth ${s.weight}`}>
                {dots(s.weight)} worth {s.weight}
              </div>
              {s.text}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-mist">Keep them hidden: each one still secret at the end scores its worth.</p>
      </Fold>
      <Fold title="Your goals" count={sheet.goals.length}>
        <ul className="flex flex-col gap-2">
          {sheet.goals.map((g) => (
            <li key={g.id} className="flex gap-2 rounded-xl bg-night-900/60 p-3">
              <span className="shrink-0 rounded-full bg-sun/15 px-2 py-0.5 text-xs font-black text-sun">+{g.points}</span>
              <span>{g.text}</span>
            </li>
          ))}
        </ul>
      </Fold>
      {sheet.knows.length > 0 && (
        <Fold title="What you know" count={sheet.knows.length}>
          <ul className="flex list-disc flex-col gap-1.5 pl-5">
            {sheet.knows.map((k, i) => (
              <li key={i}>{k}</li>
            ))}
          </ul>
        </Fold>
      )}
      {sheet.costume && (
        <Fold title="Costume idea">
          <p>{sheet.costume}</p>
        </Fold>
      )}
    </div>
  );
}

// Each item starts folded, like the sheet: a killer's directions say what they did, and phones get glanced at.
function ItemCard({ item, fresh }: { item: MysteryItem; fresh: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <li className={`rounded-2xl ring-1 ${fresh ? 'bg-night-700 ring-sky/40' : 'bg-night-800/80 ring-white/5'}`}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center gap-2 p-3 text-left text-[11px] font-black uppercase tracking-widest">
        {fresh && <span className="rounded-full bg-sky px-1.5 py-px text-night-950">New</span>}
        <span className={item.kind === 'direction' ? 'text-sun' : 'text-haze'}>{item.kind === 'direction' ? '🎬 Direction' : '🔎 Clue'}</span>
        <span className="min-w-0 flex-1 text-haze">· {actLabel(item.act)}</span>
        <span className={`text-base text-mist transition ${open ? 'rotate-180' : ''}`}>▾</span>
      </button>
      {open && (
        <div className="px-3 pb-3">
          <Prose text={item.text} className="text-[15px] leading-relaxed text-ink/90" />
          {item.insteadOf && <p className="mt-1 text-xs italic text-mist">Meant for {item.insteadOf}, who isn't here tonight. It's yours now.</p>}
        </div>
      )}
    </li>
  );
}

function Inbox({ items, read, markRead }: { items: MysteryItem[]; read: Set<string>; markRead: (ids: string[]) => void }) {
  // "New" stays on what was unread when the inbox was opened, and on anything arriving while it's open, so it doesn't
  // vanish as you look.
  const [atOpen] = useState(() => ({ unread: new Set(items.filter((i) => !read.has(i.id)).map((i) => i.id)), all: new Set(items.map((i) => i.id)) }));
  const fresh = (i: MysteryItem) => atOpen.unread.has(i.id) || !atOpen.all.has(i.id);
  // Opening the inbox reads everything in it; anything arriving while it's open is read too.
  const ids = items.map((i) => i.id).join('|');
  useEffect(() => {
    if (ids) markRead(ids.split('|'));
  }, [ids, markRead]);
  if (!items.length) {
    return <Card className="text-center text-sm text-mist">Nothing yet. Private clues and directions arrive at the start of each act.</Card>;
  }
  return (
    <ul className="flex flex-col gap-2" aria-label="Inbox">
      {items.map((item) => (
        <ItemCard key={item.id} item={item} fresh={fresh(item)} />
      ))}
    </ul>
  );
}

function Evidence({ view }: { view: View }) {
  const chapters = [...view.chapters].reverse();
  // What came in at the start of the current act is marked new, until the next act.
  const current = view.phase === 'briefing' || view.phase === 'intro' || view.phase === 'act';
  return (
    <div className="flex flex-col gap-2">
      <Label className="px-1">Evidence board</Label>
      {view.evidence.length ? (
        <ul className="flex flex-col gap-2" aria-label="Evidence">
          {view.evidence.map((item) => (
            <ItemCard key={item.id} item={item} fresh={current && item.act === view.act} />
          ))}
        </ul>
      ) : (
        <Card className="text-center text-sm text-mist">No evidence yet.</Card>
      )}
      {chapters.length > 0 && (
        <>
          <Label className="mt-2 px-1">The story so far</Label>
          {chapters.map((c, i) => (
            <Fold key={c.key} title={c.title} open={i === 0}>
              <Prose text={c.text} />
            </Fold>
          ))}
        </>
      )}
    </div>
  );
}

function CastList({ view }: { view: View }) {
  const detectives = view.players.filter((p) => p.part === DETECTIVE);
  return (
    <div className="flex flex-col gap-2">
      {view.story && (
        <Card className="p-4">
          <Label>The victim</Label>
          <div className="mt-1 text-xl font-black">💀 {view.story.victim.name}</div>
          <p className="mt-1 text-sm text-ink/85">{view.story.victim.description}</p>
        </Card>
      )}
      <ul className="flex flex-col gap-2" aria-label="Cast">
        {view.cast.map((c) => (
          <li key={c.id} className={`rounded-2xl bg-night-800/80 p-3 ring-1 ring-white/5 ${c.player ? '' : 'opacity-60'}`}>
            <div className="flex items-baseline gap-2">
              <span className="min-w-0 flex-1 break-words font-black">{c.name}</span>
              <span className="shrink-0 text-xs font-bold text-sky">{c.playerName ?? 'not played'}</span>
            </div>
            <div className="text-sm font-bold text-mist">
              {c.role} · {c.pronouns}
            </div>
            <p className="mt-1 text-sm text-ink/85">{c.publicBio}</p>
          </li>
        ))}
      </ul>
      {detectives.length > 0 && (
        <Card className="p-4">
          <Label>🔎 {view.story?.detective.name ?? 'Detectives'}</Label>
          <p className="mt-1 font-bold">{detectives.map((d) => d.name).join(', ')}</p>
        </Card>
      )}
    </div>
  );
}

/** For the host: what to read aloud now, the story's stage notes, and the evidence to read out. */
function Script({ view }: { view: View }) {
  const script = view.you!.script;
  if (!script) return null;
  const said = spokenFor(view);
  const line = (() => {
    if (script.passage) return null;
    if (view.phase === 'briefing') return 'Everyone reads their character now. When they are all ready, read the intro.';
    return said;
  })();
  return (
    <Card className="p-4">
      <div className="flex items-center gap-2">
        <Label className="flex-1">📜 {view.settings.narration === 'host' ? 'Read aloud' : 'The TV reads'}</Label>
        {said && (
          <button type="button" className="rounded-full bg-night-700 px-3 py-1 text-xs font-bold" onClick={() => (unlockAudio() !== undefined ? speakPassage(said) : null)}>
            🔊 Play
          </button>
        )}
      </div>
      {script.passage && (
        <>
          <h3 className="mt-2 text-xl font-black leading-tight">{script.passage.title}</h3>
          <Prose text={script.passage.text} className="mt-2 text-[17px] leading-relaxed" />
        </>
      )}
      {line && <p className="mt-2 text-[17px] leading-relaxed">{line}</p>}
      {script.clues.length > 0 && (
        <div className="mt-4">
          <Label className="mb-1">Then the new evidence</Label>
          <ul className="flex flex-col gap-2">
            {script.clues.map((c, i) => (
              <li key={i} className="rounded-xl bg-night-900/60 p-3 text-[15px] leading-relaxed">
                {c}
              </li>
            ))}
          </ul>
        </div>
      )}
      {script.notes && (
        <div className="mt-4 rounded-xl bg-sun/10 p-3 text-sm italic text-sun ring-1 ring-sun/20">
          <div className="mb-1 not-italic font-black uppercase tracking-widest text-[11px]">🎬 Stage notes</div>
          <Prose text={script.notes} />
        </div>
      )}
      {script.next && <p className="mt-4 text-xs text-mist">When you're done, tap “{script.next}” at the top.</p>}
    </Card>
  );
}

function Accusation({ view, send }: { view: View; send: Send }) {
  const you = view.you!;
  const mine = you.sheet?.id;
  const choices = view.cast.filter((c) => c.id !== mine);
  const picked = view.cast.find((c) => c.id === you.accused);
  if (you.part === 'none') {
    return (
      <Card className="text-center">
        <div className="text-xl font-black">Everyone is choosing in secret</div>
        <p className="mt-1 text-mist">
          {view.progress.accused} of {view.progress.of} have picked
        </p>
      </Card>
    );
  }
  return (
    <Card className="p-4">
      <div className="text-2xl font-black leading-tight">Who killed {view.story?.victim.name ?? 'them'}?</div>
      <p className="mt-1 text-sm text-mist">
        Pick in secret. Everyone picks, the killer too. {view.progress.accused} of {view.progress.of} have picked.
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {choices.map((c) => {
          const on = you.accused === c.id;
          return (
            <button
              key={c.id}
              onClick={() => send({ type: 'accuse', target: c.id })}
              aria-pressed={on}
              className={`flex min-h-16 flex-col items-center justify-center rounded-2xl px-2 py-2 text-center ring-2 transition active:scale-95 ${on ? 'bg-sky text-night-950 ring-sky' : 'bg-night-800 ring-white/5'}`}
            >
              <span className="line-clamp-2 break-words font-extrabold leading-tight">{c.name}</span>
              {c.playerName && <span className={`mt-0.5 line-clamp-1 text-xs font-bold ${on ? 'text-night-950/70' : 'text-mist'}`}>{c.playerName}</span>}
            </button>
          );
        })}
      </div>
      <p className="mt-3 min-h-5 text-center text-sm font-bold text-village">{picked ? `✓ You accuse ${picked.name}. You can change it until the host closes the accusation.` : ''}</p>
    </Card>
  );
}

function Toggle({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      onClick={onClick}
      className={`flex w-full items-start gap-3 rounded-xl p-3 text-left ring-2 transition ${on ? 'bg-village/10 ring-village/60' : 'bg-night-900/60 ring-transparent'}`}
    >
      <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md text-xs font-black ${on ? 'bg-village text-night-950' : 'bg-night-600'}`}>{on ? '✓' : ''}</span>
      <span className="min-w-0 flex-1 text-[15px] leading-snug">{children}</span>
    </button>
  );
}

function Report({ view, send }: { view: View; send: Send }) {
  const you = view.you!;
  const sheet = you.sheet;
  const [goals, setGoals] = useState<string[]>(you.report?.goals ?? []);
  const [secrets, setSecrets] = useState<string[]>(you.report?.secrets ?? []);
  const flip = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  const sent = you.report?.done;
  const dirty = sent && (goals.join() !== you.report!.goals.join() || secrets.join() !== you.report!.secrets.join());
  if (!sheet) {
    return (
      <Card className="text-center">
        <div className="text-xl font-black">The characters are adding up their points</div>
        <p className="mt-1 text-mist">
          {view.progress.reported} of {view.progress.characters} done
        </p>
      </Card>
    );
  }
  return (
    <Card className="p-4">
      <div className="text-2xl font-black leading-tight">Your goals and secrets</div>
      <p className="mt-1 text-sm text-mist">On your honour. Only the scores show it, after the reveal.</p>
      <Label className="mb-2 mt-4">Goals you achieved</Label>
      <div className="flex flex-col gap-2">
        {sheet.goals.map((g) => (
          <Toggle key={g.id} on={goals.includes(g.id)} onClick={() => setGoals(flip(goals, g.id))}>
            {g.text} <span className="whitespace-nowrap font-black text-sun">+{g.points}</span>
          </Toggle>
        ))}
      </div>
      <Label className="mb-2 mt-4">Secrets that stayed hidden</Label>
      <div className="flex flex-col gap-2">
        {sheet.secrets.map((s) => (
          <Toggle key={s.id} on={secrets.includes(s.id)} onClick={() => setSecrets(flip(secrets, s.id))}>
            {s.text} <span className="whitespace-nowrap font-black text-sun">+{s.weight}</span>
          </Toggle>
        ))}
      </div>
      <Button className="mt-4 h-14 w-full text-lg" tone={sent && !dirty ? 'ghost' : 'primary'} onClick={() => send({ type: 'report', goals, secrets, done: true })}>
        {sent && !dirty ? '✓ Sent' : sent ? 'Update' : 'Done'}
      </Button>
      <p className="mt-2 text-center text-xs text-mist">
        {view.progress.reported} of {view.progress.characters} done
      </p>
    </Card>
  );
}

function RevealCard({ view }: { view: View }) {
  const reveal = view.reveal;
  if (!reveal) return null;
  const killer = view.cast.find((c) => c.id === reveal.solution?.killer);
  return (
    <div className="flex flex-col gap-2">
      <Card className="p-4">
        <Label>
          {reveal.step < reveal.total ? `Step ${reveal.step + 1} of ${reveal.total}` : 'The truth'}
        </Label>
        <ol className="mt-2 flex flex-col gap-3">
          {reveal.steps.map((s, i) => (
            <li key={i} className={i === reveal.step ? 'text-[17px] leading-relaxed text-ink animate-rise' : 'text-sm leading-relaxed text-mist'}>
              <Prose text={s} />
            </li>
          ))}
        </ol>
        {!view.you!.isHost && reveal.step < reveal.total && <p className="mt-3 text-xs text-mist">The host steps through the reveal.</p>}
      </Card>
      {reveal.solution && (
        <Card className="p-4 ring-mafia/40">
          <Label>The killer</Label>
          <div className="mt-1 text-3xl font-black text-mafia">🗡️ {killer?.name ?? '?'}</div>
          {killer?.playerName && <div className="text-sm font-bold text-mist">played by {killer.playerName}</div>}
          <p className="mt-3 text-sm">
            <span className="font-black">How: </span>
            {reveal.solution.how}
          </p>
          <p className="mt-2 text-sm">
            <span className="font-black">Why: </span>
            {reveal.solution.why}
          </p>
        </Card>
      )}
      {reveal.secrets && (
        <Card className="p-4">
          <Label className="mb-2">Everyone's secrets</Label>
          <SecretsList view={view} />
          <p className="mt-2 text-xs text-mist">🤫 kept · 💥 came out</p>
        </Card>
      )}
    </div>
  );
}

function Scores({ view, send, switchGame }: { view: View; send: Send; switchGame: SwitchGame }) {
  const rows = view.scores ?? [];
  const top = rows[0]?.total ?? 0;
  const winners = rows.filter((r) => top > 0 && r.total === top);
  return (
    <div className="flex flex-col gap-3 animate-rise">
      <div className="text-center">
        <Label>Final scores</Label>
        <h1 className="mt-1 text-4xl font-black">{winners.length ? `🏆 ${winners.map((w) => w.name).join(' & ')}` : 'Scores'}</h1>
      </div>
      <Card className="p-4">
        <Scoreboard view={view} />
      </Card>
      <RevealCard view={view} />
      {view.you!.isHost ? (
        <>
          <Button className="h-14 text-lg" onClick={() => send({ type: 'admin', action: { kind: 'newGame' } })}>
            Play another story
          </Button>
          {(['mafia', 'quest', 'words'] as const).map((family) => (
            <Button key={family} tone="ghost" onClick={() => switchGame(family)}>
              Play {familyLabel(family, 'en')} next
            </Button>
          ))}
        </>
      ) : (
        <p className="text-center text-mist">Waiting for the host…</p>
      )}
    </div>
  );
}
