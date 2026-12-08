import { Fragment, useEffect, useState, type ReactNode } from 'react';
import QRCode from 'qrcode';
import { grid } from '@sus/engine';
import { Button, Card, Chip, Screen, Sheet } from '../../components/ui';
import { TestControls } from '../../components/TestControls';
import { BannedScreen, Confirm, HostRoomControls, JoinNameHint, LeaveButton, OutOfGame, PeopleControls, ShareRoomLink, type Moment, type Stage } from '../../components/RoomControls';
import { useQuestCues, useSpeaker, type Speaker } from '../../lib/audio';
import { SoundPrompt, SoundToggle } from '../../components/Sound';
import { formatClock, useRoom, useRoomLang } from '../../lib/room';
import { QuotaNotice, StorageBanner } from '../../components/Quota';
import { ConnectTv } from '../../components/ConnectTv';
import { GamePicker } from '../../components/GamePicker';
import { FullscreenButton } from '../../components/FullscreenButton';
import { familyLabel, type GameFamily } from '../../config/games';
import { useWakeLock } from '../../lib/wakeLock';
import { BoardWord, CardGrid, endingOf, GridArt, KeyLegend, TEAM_STYLE, TeamName, votesByCard, type GridView } from './parts';
import { GRID_TEXT, type GridText } from './text';

type View = GridView;
type Send = (cmd: grid.GridCommand) => void;
type SwitchGame = (game: GameFamily) => void;

export function GridPlay({ code }: { code: string }) {
  const room = useRoom<View, grid.GridCommand>(code, 'player');
  const { view, status } = room;
  // The interface is always English; only the board's words follow the room's word language.
  const text = GRID_TEXT;
  // With no TV in the room, the host's phone is its speaker.
  const speaker = useSpeaker(!!view?.you?.isHost && !view.tvConnected);
  useWakeLock();
  useRoomLang(text.lang);
  useQuestCues(view?.cue ?? null, { enabled: speaker.enabled, skin: 'grid', lang: text.lang, lines: text.t.cues, onBlocked: speaker.onBlocked });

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
        title={text.t.quotaTitle}
        body={text.t.quotaBody(formatClock(room.quotaResetAt ?? Date.now(), text.lang))}
        action={text.t.home}
        onAction={() => location.assign('/')}
      />
    );
  }
  if (status === 'banned') return <BannedScreen lang={text.lang} />;
  if (status === 'needJoin') return <Join code={code} text={text} onJoin={room.join} error={room.error} />;
  if (!view?.you) {
    return (
      <Screen className="items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-sky border-t-transparent" />
      </Screen>
    );
  }

  return (
    <Screen>
      <SoundPrompt speaker={speaker} lang={text.lang} />
      <Header view={view} text={text} send={room.send} speaker={speaker} />
      <div className="flex flex-1 flex-col gap-3">
        {room.storageFullUntil && <StorageBanner>{text.t.quotaBanner(formatClock(room.storageFullUntil, text.lang))}</StorageBanner>}
        {view.phase === 'lobby' && <Lobby view={view} text={text} send={room.send} switchGame={room.switchGame} />}
        {view.phase === 'play' && view.board && (
          // Out of this board (taken out, left, or arrived mid-board): told why, watching the plain grid.
          view.you.out ? (
            <OutOfGame reason={view.you.out} lang={text.lang}>
              <Board view={view} text={text} send={room.send} />
            </OutOfGame>
          ) : (
            <Board view={view} text={text} send={room.send} />
          )
        )}
        {view.phase === 'over' && view.board && <Over view={view} text={text} send={room.send} switchGame={room.switchGame} />}
      </div>
      {room.error && (
        <div className="fixed inset-x-4 bottom-6 z-50 mx-auto max-w-md rounded-2xl bg-mafia px-4 py-3 text-center font-bold text-white animate-rise">
          {room.error}
        </div>
      )}
    </Screen>
  );
}

function Join({ code, text, onJoin, error }: { code: string; text: GridText; onJoin: (n: string) => void; error: string | null }) {
  const [name, setName] = useState('');
  return (
    <Screen className="justify-center">
      <div className="text-center animate-rise">
        <GridArt className="mb-4" />
        <div className="text-sm font-black uppercase tracking-widest text-haze">{text.t.game}</div>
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

/** What this phone is: a team's leader, on a team, or neither. */
function roleLine(view: View, text: GridText) {
  const you = view.you!;
  if (you.leader) return text.t.leaderOf(you.leader);
  if (you.team) return text.t.teamOf(you.team);
  return null;
}

function Header({ view, text, send, speaker }: { view: View; text: GridText; send: Send; speaker: Speaker }) {
  const [menu, setMenu] = useState(false);
  const you = view.you!;
  const role = roleLine(view, text);
  const myTeam = you.leader ?? you.team;
  return (
    <header className="mb-4 flex items-center gap-2">
      <div className="min-w-0 flex-1">
        <div className="truncate text-lg font-black">{view.board && view.phase !== 'lobby' ? text.t.board(view.board.number) : text.t.game}</div>
        <div className="truncate text-xs font-bold text-mist">
          {you.name}
          {you.isHost && ` · ${text.t.host}`} · {view.code}
        </div>
        {role && <div className={`truncate text-xs font-black ${myTeam ? TEAM_STYLE[myTeam].text : ''}`}>{role}</div>}
      </div>
      {you.isHost && !view.tvConnected && <SoundToggle speaker={speaker} lang={text.lang} />}
      <button aria-label="Menu" className="h-10 rounded-full bg-night-700 px-4 text-sm font-bold" onClick={() => setMenu(true)}>
        ☰
      </button>
      <FullscreenButton />
      <Menu open={menu} onClose={() => setMenu(false)} view={view} text={text} send={send} />
    </header>
  );
}

function Menu({ open, onClose, view, text, send }: { open: boolean; onClose: () => void; view: View; text: GridText; send: Send }) {
  const you = view.you!;
  const { t } = text;
  const admin = (action: grid.GridAdmin) => send({ type: 'admin', action });
  const others = view.players.filter((p) => p.id !== you.id && !p.absent);
  const [successor, setSuccessor] = useState<string | null>(null);
  const playing = view.phase === 'play';
  const moment: Moment = view.phase === 'lobby' ? 'lobby' : view.phase === 'over' ? 'over' : you.out ? 'out' : 'playing';
  const stage: Stage = view.phase === 'lobby' ? 'lobby' : view.phase === 'over' ? 'over' : 'game';
  return (
    <Sheet open={open} onClose={onClose} title={you.isHost ? t.host : '☰'}>
      <div className="flex flex-col gap-2">
        <LeaveButton code={view.code} game="grid" moment={moment} isHost={you.isHost} others={others} lang={text.lang} onLeave={(next) => send({ type: 'leave', successor: next })} className="mb-3" />
        {you.isHost && <HostRoomControls code={view.code} lang={text.lang} />}
        <TestControls lang={text.lang} />
        {you.isHost && view.phase === 'lobby' && (
          <p className="text-sm text-mist">
            {t.tvHint}: <span className="font-bold text-ink">{location.host}/tv/{view.code}</span>
          </p>
        )}
        {you.isHost && playing && (
          // A leader's phone died (or the leader was taken out): someone else takes over that team's key.
          <div className="rounded-2xl bg-night-700/60 p-3">
            <div className="mb-2 text-xs font-black uppercase tracking-widest text-haze">{t.changeLeader}</div>
            {(['a', 'b'] as const).map((team) => (
              <div key={team} className="mb-2 flex flex-wrap items-center gap-1.5">
                <TeamName team={team} text={text} className="mr-1 text-sm" />
                {view.players
                  .filter((p) => !p.absent && p.leader !== grid.otherTeam(team) && (view.settings.mode === 'host' || p.team === team))
                  .map((p) => (
                    <Chip
                      key={p.id}
                      active={p.leader === team}
                      onClick={() => p.leader !== team && confirm(`${t.leaderOf(team)}: ${p.name}?`) && admin({ kind: 'leader', team, player: p.id })}
                    >
                      {p.name}
                    </Chip>
                  ))}
              </div>
            ))}
          </div>
        )}
        {you.isHost && (
          <div className="my-2">
            <PeopleControls people={view.players} you={you.id} game="grid" stage={stage} lang={text.lang} admin={admin} />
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
        {you.isHost && playing && (
          <Button tone="ghost" onClick={() => confirm(`${t.endBoard}?`) && admin({ kind: 'end' })}>
            {t.endBoard}
          </Button>
        )}
        {you.isHost && view.phase !== 'lobby' && (
          <Button tone="ghost" onClick={() => confirm(`${t.backToLobby}?`) && admin({ kind: 'lobby' })}>
            {t.backToLobby}
          </Button>
        )}
      </div>
    </Sheet>
  );
}

function Setting({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl bg-night-800/70 p-4">
      <div className="mb-2 font-extrabold">{label}</div>
      <div className="flex flex-wrap gap-2">{children}</div>
      {hint && <p className="mt-2 text-xs text-mist">{hint}</p>}
    </div>
  );
}

function HowToPlay({ text }: { text: GridText }) {
  return (
    <Card>
      <div className="mb-2 text-xs font-black uppercase tracking-widest text-haze">{text.t.howToPlay}</div>
      <ol className="list-decimal space-y-1 pl-5 text-sm text-ink/90">
        {text.t.rules.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ol>
    </Card>
  );
}

function Lobby({ view, text, send, switchGame }: { view: View; text: GridText; send: Send; switchGame: SwitchGame }) {
  const you = view.you!;
  const { t } = text;
  const [qr, setQr] = useState('');
  const url = `${location.origin}/play/${view.code}`;
  useEffect(() => {
    QRCode.toString(url, { type: 'svg', margin: 0, color: { dark: '#eef1ff', light: '#00000000' } }).then(setQr);
  }, [url]);
  const configure = (settings: Partial<grid.GridSettings>) => send({ type: 'configure', settings });
  const mode = view.settings.mode;
  const hardness = view.settings.hardness;
  const problem = view.problem;

  return (
    <>
      {you.isHost && (
        <Card>
          <GamePicker current="grid" onPick={switchGame} label={t.gameLabel} />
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
      {you.isHost ? (
        <>
          <Setting label={t.mode} hint={t.modes[mode].hint}>
            {(['host', 'vote'] as const).map((m) => (
              <Chip key={m} active={mode === m} onClick={() => configure({ mode: m })}>
                {t.modes[m].name}
              </Chip>
            ))}
          </Setting>
          <Setting label={t.wordLanguage}>
            <Chip active={view.settings.lang === 'bn'} onClick={() => configure({ lang: 'bn' })}>
              <span data-word className="font-bangla">বাংলা</span>
            </Chip>
            <Chip active={view.settings.lang === 'en'} onClick={() => configure({ lang: 'en' })}>
              English
            </Chip>
          </Setting>
          <Setting label={t.hardness} hint={t.hardnesses[hardness].hint}>
            {grid.GRID_HARDNESS.map((h) => (
              <Chip key={h} active={hardness === h} onClick={() => configure({ hardness: h })}>
                {t.hardnesses[h].name}
              </Chip>
            ))}
          </Setting>
        </>
      ) : (
        <Card>
          <div className="text-xs font-black uppercase tracking-widest text-haze">{t.mode}</div>
          <div className="mt-1 text-xl font-black">{t.modes[mode].name}</div>
          <p className="mt-1 text-sm text-mist">{t.modes[mode].hint}</p>
          <div className="mt-3 text-xs font-black uppercase tracking-widest text-haze">{t.hardness}</div>
          <div className="mt-1 font-black">{t.hardnesses[hardness].name}</div>
          <p className="mt-1 text-sm text-mist">{t.hardnesses[hardness].hint}</p>
        </Card>
      )}
      {mode === 'vote' ? <VoteTeams view={view} text={text} send={send} /> : <HostLeaders view={view} text={text} send={send} />}
      <HowToPlay text={text} />
      {you.isHost ? (
        <div className="sticky bottom-0 bg-gradient-to-t from-night-900 via-night-900/95 to-transparent pt-4">
          <Button className="h-14 w-full text-lg" disabled={!!problem} onClick={() => send({ type: 'start' })}>
            {problem ?? t.start}
          </Button>
        </div>
      ) : (
        <Card className="text-center font-bold">{t.waitingForHost}</Card>
      )}
    </>
  );
}

/** Host-picks mode: the host chooses each team's leader from everyone in the room. */
function HostLeaders({ view, text, send }: { view: View; text: GridText; send: Send }) {
  const you = view.you!;
  const { t } = text;
  const nameOf = (id: string | null) => view.players.find((p) => p.id === id)?.name ?? null;
  return (
    <Card>
      <div className="mb-1 text-xs font-black uppercase tracking-widest text-haze">{t.leader}</div>
      {you.isHost && <p className="mb-3 text-xs text-mist">{t.pickLeader}</p>}
      <div className="grid grid-cols-2 gap-2">
        {(['a', 'b'] as const).map((team) => (
          <div key={team} data-team={team} className={`rounded-2xl p-3 ring-2 ${TEAM_STYLE[team].soft} ${TEAM_STYLE[team].ring}`}>
            <TeamName team={team} text={text} className="text-lg" />
            {you.isHost ? (
              <div className="mt-2 flex flex-col gap-1.5">
                {view.players
                  .filter((p) => !p.absent)
                  .map((p) => (
                    <button
                      key={p.id}
                      aria-pressed={view.leaders[team] === p.id}
                      onClick={() => send({ type: 'admin', action: { kind: 'leader', team, player: view.leaders[team] === p.id ? null : p.id } })}
                      className={`min-h-10 truncate rounded-xl px-2 text-sm font-bold transition active:scale-95 ${
                        view.leaders[team] === p.id ? `${TEAM_STYLE[team].bg} text-night-950` : 'bg-night-800/80 text-ink'
                      }`}
                    >
                      {p.name}
                    </button>
                  ))}
              </div>
            ) : (
              <div className="mt-1 truncate font-bold">{nameOf(view.leaders[team]) ?? <span className="text-mist">{t.noLeader}</span>}</div>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}

/** Vote mode: two team lists that players join themselves; the host can shuffle, move players and pick leaders. */
function VoteTeams({ view, text, send }: { view: View; text: GridText; send: Send }) {
  const you = view.you!;
  const { t } = text;
  const admin = (action: grid.GridAdmin) => send({ type: 'admin', action });
  const present = view.players.filter((p) => !p.absent);
  const unassigned = present.filter((p) => !p.team);
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-xs font-black uppercase tracking-widest text-haze">{t.teams}</span>
        {you.isHost && (
          <Button tone="ghost" className="min-h-9 px-3 text-sm" onClick={() => admin({ kind: 'shuffleTeams' })}>
            🔀 {t.shuffleTeams}
          </Button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {(['a', 'b'] as const).map((team) => (
          <div key={team} data-team={team} className={`rounded-2xl p-2.5 ring-2 ${TEAM_STYLE[team].soft} ${TEAM_STYLE[team].ring}`}>
            <TeamName team={team} text={text} className="px-1 text-lg" />
            <ul className="mt-1.5 flex flex-col gap-1">
              {present
                .filter((p) => p.team === team)
                .map((p) => (
                  <li key={p.id} className="flex items-center gap-1 rounded-xl bg-night-800/80 py-1 pl-2 pr-1 text-sm font-bold">
                    <span className="min-w-0 flex-1 break-words leading-tight">
                      {p.name}
                      {p.leader && <span className={`block text-[0.65rem] font-black uppercase tracking-wider ${TEAM_STYLE[team].text}`}>★ {t.leader}</span>}
                    </span>
                    {you.isHost && !p.leader && (
                      <button aria-label={`${t.makeLeader}: ${p.name}`} className="h-8 w-7 shrink-0 rounded-lg text-mist" onClick={() => admin({ kind: 'leader', team, player: p.id })}>
                        ☆
                      </button>
                    )}
                    {you.isHost && (
                      <button aria-label={`${t.moveTo(grid.otherTeam(team))}: ${p.name}`} className="h-8 w-7 shrink-0 rounded-lg text-mist" onClick={() => admin({ kind: 'team', player: p.id, team: grid.otherTeam(team) })}>
                        ⇄
                      </button>
                    )}
                  </li>
                ))}
            </ul>
            {!view.leaders[team] && <p className="mt-1.5 px-1 text-xs text-mist">{t.noLeader}</p>}
          </div>
        ))}
      </div>
      {unassigned.length > 0 && (
        <div className="mt-3">
          <div className="mb-1 text-xs font-black uppercase tracking-widest text-haze">{t.noTeam}</div>
          <ul className="flex flex-col gap-1">
            {unassigned.map((p) => (
              <li key={p.id} className="flex items-center gap-1.5 rounded-xl bg-night-800 px-3 py-1.5 text-sm font-bold">
                <span className="min-w-0 flex-1 truncate">{p.name}</span>
                {you.isHost &&
                  (['a', 'b'] as const).map((team) => (
                    <button key={team} className={`h-8 rounded-lg px-2 ${TEAM_STYLE[team].text}`} onClick={() => admin({ kind: 'team', player: p.id, team })}>
                      {t.moveTo(team)}
                    </button>
                  ))}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-3 grid grid-cols-2 gap-2">
        {(['a', 'b'] as const).map((team) => (
          <button
            key={team}
            aria-pressed={you.team === team}
            onClick={() => send({ type: 'pickTeam', team })}
            className={`min-h-12 rounded-2xl px-2 font-extrabold ring-2 transition active:scale-95 ${TEAM_STYLE[team].ring} ${
              you.team === team ? `${TEAM_STYLE[team].bg} text-night-950` : `bg-night-800 ${TEAM_STYLE[team].text}`
            }`}
          >
            {t.joinTeam(team)}
          </button>
        ))}
      </div>
    </Card>
  );
}

/** Who has how many words left, whose turn it is and the clue, if typed. */
function Status({ view, text }: { view: View; text: GridText }) {
  const b = view.board!;
  const { t } = text;
  return (
    <Card className={`p-4 ring-2 ${TEAM_STYLE[b.turn].ring}`}>
      <div className="flex items-center gap-2">
        <div className={`min-w-0 flex-1 truncate text-xl font-black ${TEAM_STYLE[b.turn].text}`}>{t.turnOf(b.turn)}</div>
        {(['a', 'b'] as const).map((team) => (
          <span key={team} data-left={team} className={`rounded-full px-2.5 py-1 text-sm font-black tabular-nums text-night-950 ${TEAM_STYLE[team].bg}`}>
            {text.num(b.left[team])}
          </span>
        ))}
      </div>
      {b.clue ? (
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-xs font-black uppercase tracking-widest text-haze">{t.clue}</span>
          <span data-clue className={`min-w-0 flex-1 truncate text-2xl font-black ${TEAM_STYLE[b.turn].text}`}>
            <BoardWord word={b.clue.word} /> · {text.num(b.clue.count)}
          </span>
          <span className="shrink-0 text-sm font-bold text-mist">{t.guessesLeft(b.guessesLeft ?? 0)}</span>
        </div>
      ) : (
        <p className="mt-1 text-sm text-mist">{t.noClue}</p>
      )}
    </Card>
  );
}

/** The leader's clue, on their own turn before the first guess. Typing it is optional. */
function ClueEntry({ view, text, send }: { view: View; text: GridText; send: Send }) {
  const b = view.board!;
  const { t } = text;
  const [word, setWord] = useState(b.clue?.word ?? '');
  const [count, setCount] = useState<number | null>(b.clue?.count ?? null);
  const [editing, setEditing] = useState(!b.clue);
  if (b.clue && !editing) {
    return (
      <Card className="flex items-center gap-3 p-4">
        <div className="min-w-0 flex-1">
          <div className="text-xs font-black uppercase tracking-widest text-haze">{t.yourClue}</div>
          <div className="truncate text-2xl font-black">
            <BoardWord word={b.clue.word} /> · {text.num(b.clue.count)}
          </div>
        </div>
        {b.guesses === 0 && (
          <Button tone="ghost" onClick={() => setEditing(true)}>
            {t.changeClue}
          </Button>
        )}
      </Card>
    );
  }
  const clean = word.trim();
  return (
    <Card className="p-4">
      <div className="text-xs font-black uppercase tracking-widest text-haze">{t.yourClue}</div>
      <p className="mt-1 text-xs text-mist">{t.clueHint}</p>
      <form
        className="mt-3 flex flex-col gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!clean || count === null) return;
          send({ type: 'clue', word: clean, count });
          setEditing(false);
        }}
      >
        <input
          value={word}
          onChange={(e) => setWord(e.target.value.replace(/\s/g, ''))}
          placeholder={t.clueWord}
          maxLength={24}
          autoCapitalize="none"
          className="min-h-12 rounded-2xl bg-night-800 px-4 text-lg font-bold text-ink outline-none ring-1 ring-white/10 placeholder:text-haze focus:ring-sky"
        />
        <div className="flex items-center gap-1" role="group" aria-label={t.clueNumber}>
          {Array.from({ length: grid.MAX_CLUE_COUNT }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={count === n}
              onClick={() => setCount(n)}
              className={`h-10 min-w-0 flex-1 rounded-xl text-base font-black tabular-nums transition active:scale-95 ${count === n ? 'bg-sky text-night-950' : 'bg-night-800 text-ink'}`}
            >
              {text.num(n)}
            </button>
          ))}
        </div>
        <Button type="submit" disabled={!clean || count === null}>
          📺 {t.showClue}
        </Button>
      </form>
    </Card>
  );
}

type Pending = { kind: 'reveal'; card: number } | { kind: 'vote'; card: number } | { kind: 'replace'; card: number } | { kind: 'end' } | null;

function Board({ view, text, send }: { view: View; text: GridText; send: Send }) {
  const you = view.you!;
  const b = view.board!;
  const { t } = text;
  const [showKey, setShowKey] = useState(true);
  const [hostPick, setHostPick] = useState(false);
  const [pending, setPending] = useState<Pending>(null);
  // Before play, the host can swap words nobody knows: a tap then picks the word to replace.
  const [replacing, setReplacing] = useState(false);
  // A host who leads a team has seen the key, so the server refuses their swaps: they don't get the offer.
  const canReplace = you.isHost && b.fresh && you.leader === null;
  const swapping = canReplace && replacing;

  const vote = view.settings.mode === 'vote';
  const leading = you.leader !== null;
  const myTeam = you.leader ?? you.team;
  const hostReveals = you.isHost && (!vote || hostPick || !you.canVote);
  const myVote = you.vote;
  // The vote that would reveal a word asks first, like the host's tap: it can't be taken back.
  const decides = (card: number) => b.votes.filter((v) => v.choice === card && v.voter !== you.id).length + 1 >= b.needed;
  // A confirm waiting for a word that has since been revealed, or from a turn or board that has moved on, goes away;
  // another word revealed meanwhile doesn't touch the host's (that update can land just as they tap). A guesser's
  // confirm promises their vote reveals the word, so it goes once that's no longer true (a reveal clears every vote).
  const pendingGone =
    pending !== null &&
    pending.kind !== 'end' &&
    (!!b.cards[pending.card]?.revealed || (pending.kind === 'vote' && !decides(pending.card)) || (pending.kind === 'replace' && !b.fresh));
  useEffect(() => setPending(null), [b.turn, b.number]);
  useEffect(() => {
    if (pendingGone) setPending(null);
  }, [pendingGone]);
  useEffect(() => {
    if (!b.fresh) setReplacing(false);
  }, [b.fresh]);
  const onPick = swapping
    ? (card: number) => setPending({ kind: 'replace', card })
    : hostReveals
      ? (card: number) => setPending({ kind: 'reveal', card })
      : you.canVote
        ? (card: number) => (myVote !== card && decides(card) ? setPending({ kind: 'vote', card }) : send({ type: 'vote', card: myVote === card ? null : card }))
        : undefined;
  const endVotes = b.votes.filter((v) => v.choice === 'end').length;
  const lang = view.settings.lang;
  // Votes that already make a majority without having been acted on (a guesser was taken out since): a vote is only
  // ever settled by someone voting, so any guesser confirms it.
  const agreed = you.canVote && !hostPick ? readyChoice(view) : null;

  return (
    <>
      {you.isHost && <NeedLeader view={view} text={text} send={send} />}
      <Status view={view} text={text} />
      {canReplace && (
        <Card className={`flex items-center gap-3 p-3 ${swapping ? 'ring-2 ring-sky' : ''}`}>
          <p className="min-w-0 flex-1 text-sm font-bold text-mist">{swapping ? t.replaceHint : t.replaceOffer}</p>
          <Button tone="ghost" className="min-h-10 shrink-0 px-3 text-sm" aria-pressed={swapping} onClick={() => setReplacing(!replacing)}>
            {swapping ? t.done : `🔁 ${t.replaceWord}`}
          </Button>
        </Card>
      )}
      {leading && b.fresh && b.replaced.length > 0 && (
        <p className="text-center text-sm font-bold text-sky">
          {t.replacedNotice(
            b.replaced.map((i, n) => (
              <Fragment key={i}>
                {n > 0 && ', '}
                <BoardWord word={b.cards[i]!.word} />
              </Fragment>
            )),
          )}
        </p>
      )}
      {you.leader === b.turn && b.guesses === 0 && <ClueEntry key={`${b.number}:${b.turn}`} view={view} text={text} send={send} />}

      <div>
        {leading && (
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-black uppercase tracking-widest text-haze">{showKey ? t.leaderOf(you.leader!) : t.keyHidden}</span>
            <Button tone="ghost" className="min-h-9 px-3 text-sm" onClick={() => setShowKey(!showKey)}>
              {showKey ? `🙈 ${t.hideKey}` : `👁 ${t.showKey}`}
            </Button>
          </div>
        )}
        <CardGrid
          cards={b.cards}
          lang={lang}
          showKey={leading && showKey}
          onPick={onPick}
          selected={pending && pending.kind !== 'end' ? pending.card : vote && myVote !== 'end' ? myVote : null}
          votes={vote ? votesByCard(view, myTeam === b.turn) : undefined}
        />
        {leading && showKey && (
          <div className="mt-2">
            <KeyLegend text={text} />
          </div>
        )}
      </div>

      {hostReveals && !vote && !swapping && <p className="text-center text-sm font-bold text-mist">{t.hostPickHint}</p>}
      {you.canVote && !hostPick && <p className="text-center text-sm font-bold text-mist">{t.voteHint(b.needed, b.voters)}</p>}
      {agreed !== null && (
        <Card className={`flex items-center gap-3 p-3 ring-2 ${TEAM_STYLE[b.turn].ring}`}>
          <p className="min-w-0 flex-1 font-bold">{agreed === 'end' ? t.agreedEnd : t.agreed(<BoardWord word={b.cards[agreed]!.word} />)}</p>
          <Button className="min-h-10 shrink-0 px-4" onClick={() => send({ type: 'vote', card: agreed })}>
            {agreed === 'end' ? t.endTurn : t.reveal}
          </Button>
        </Card>
      )}
      {vote && !you.canVote && !leading && !you.isHost && !you.out && (
        <p className="text-center text-sm font-bold text-mist">{myTeam ? t.theyGuess(t.team[b.turn]) : t.watching}</p>
      )}

      <div className="flex flex-wrap gap-2">
        {you.canVote && (
          <Button
            tone="ghost"
            aria-pressed={myVote === 'end'}
            className={`flex-1 ${myVote === 'end' ? '!bg-sky !text-night-950' : ''}`}
            disabled={b.guesses === 0}
            onClick={() => send({ type: 'vote', card: myVote === 'end' ? null : 'end' })}
          >
            {b.guesses === 0 ? t.firstGuess : `✋ ${t.voteEnd} (${text.num(endVotes)}/${text.num(b.needed)})`}
          </Button>
        )}
        {you.isHost && vote && you.canVote && (
          <Chip active={hostPick} onClick={() => setHostPick(!hostPick)}>
            👑 {t.hostPick}
          </Chip>
        )}
        {you.isHost && (
          <Button tone="ghost" className="flex-1" onClick={() => setPending({ kind: 'end' })}>
            ⏭ {t.endTurn}
          </Button>
        )}
      </div>

      {pending && (
        <div className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-lg px-4 pb-[max(1rem,env(safe-area-inset-bottom))] animate-rise">
          <div className={`rounded-card bg-night-800 p-4 shadow-[0_-10px_40px_-10px_rgba(0,0,0,0.9)] ring-2 ${pending.kind === 'replace' ? 'ring-sky' : TEAM_STYLE[b.turn].ring}`}>
            <p className="text-center text-lg font-black">
              {pending.kind === 'end'
                ? t.endTurnAsk(t.team[b.turn])
                : pending.kind === 'replace'
                  ? t.replaceAsk(<BoardWord word={b.cards[pending.card]!.word} />)
                  : t.revealAsk(<BoardWord word={b.cards[pending.card]!.word} />, t.team[b.turn])}
            </p>
            <div className="mt-3 flex gap-2">
              <Button tone="ghost" className="flex-1" onClick={() => setPending(null)}>
                {t.cancel}
              </Button>
              <Button
                className="flex-1"
                onClick={() => {
                  if (pending.kind === 'vote') send({ type: 'vote', card: pending.card });
                  else if (pending.kind === 'replace') send({ type: 'admin', action: { kind: 'replaceWord', card: pending.card, word: b.cards[pending.card]!.word } });
                  else send({ type: 'admin', action: pending.kind === 'reveal' ? { kind: 'reveal', card: pending.card, team: b.turn } : { kind: 'endTurn', team: b.turn } });
                  setPending(null);
                }}
              >
                {pending.kind === 'end' ? t.endTurn : pending.kind === 'replace' ? t.replace : t.reveal}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/** The choice a strict majority of the guessing team already agrees on, if any. */
function readyChoice(view: View): number | 'end' | null {
  const b = view.board!;
  const tally = new Map<number | 'end', number>();
  for (const v of b.votes) tally.set(v.choice, (tally.get(v.choice) ?? 0) + 1);
  for (const [choice, n] of tally) {
    if (n < b.needed) continue;
    if (choice === 'end' ? b.guesses > 0 : !b.cards[choice]?.revealed) return choice;
  }
  return null;
}

/**
 * For the host: a team whose leader was taken out (kicked, banned, or left) needs someone to take over the key. During
 * a board, someone on that team (anyone in host-picks mode); between boards, the same, before the next board.
 */
function NeedLeader({ view, text, send }: { view: View; text: GridText; send: Send }) {
  const { t } = text;
  const [pick, setPick] = useState<{ team: grid.GridTeam; id: string; name: string } | null>(null);
  const missing = (['a', 'b'] as const).filter((team) => !view.leaders[team]);
  if (!missing.length) return null;
  return (
    <>
      {missing.map((team) => {
        const candidates = view.players.filter((p) => !p.absent && !p.leader && (view.settings.mode === 'host' || p.team === team));
        return (
          <Card key={team} className={`p-4 ring-2 ${TEAM_STYLE[team].ring}`}>
            <div data-need-leader={team} className={`text-lg font-black ${TEAM_STYLE[team].text}`}>
              ⚠ {t.needLeader(team)}
            </div>
            <p className="mt-1 text-sm text-mist">{t.needLeaderHint}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {candidates.map((p) => (
                <Chip key={p.id} onClick={() => setPick({ team, id: p.id, name: p.name })}>
                  {p.name}
                </Chip>
              ))}
            </div>
          </Card>
        );
      })}
      {pick && (
        <Confirm
          lang={text.lang}
          tone="primary"
          title={`${t.leaderOf(pick.team)}: ${pick.name}?`}
          confirm={t.makeLeader}
          cancel={t.cancel}
          onCancel={() => setPick(null)}
          onConfirm={() => {
            send({ type: 'admin', action: { kind: 'leader', team: pick.team, player: pick.id } });
            setPick(null);
          }}
        >
          <p>{t.needLeaderHint}</p>
        </Confirm>
      )}
    </>
  );
}

function Over({ view, text, send, switchGame }: { view: View; text: GridText; send: Send; switchGame: SwitchGame }) {
  const { t } = text;
  const b = view.board!;
  const ending = endingOf(view, text);
  const problem = view.problem;
  return (
    <div className="flex flex-col gap-3 animate-rise">
      <div className="text-center">
        <h1 className={`text-3xl font-black ${ending.tone}`}>{ending.headline}</h1>
        {b.ending === 'assassin' && b.winner && <p className={`mt-1 text-xl font-black ${TEAM_STYLE[b.winner].text}`}>{t.wins(t.team[b.winner])}</p>}
      </div>
      <Card className="p-3">
        <div className="mb-2 px-1 text-xs font-black uppercase tracking-widest text-haze">{t.key}</div>
        <CardGrid cards={b.cards} lang={view.settings.lang} showKey last={b.last} />
        <div className="mt-2">
          <KeyLegend text={text} />
        </div>
      </Card>
      {view.you!.isHost ? (
        <>
          <NeedLeader view={view} text={text} send={send} />
          <Button className="h-14 text-lg" disabled={!!problem} onClick={() => send({ type: 'admin', action: { kind: 'newBoard' } })}>
            {problem ?? t.newBoard}
          </Button>
          <Button tone="ghost" onClick={() => send({ type: 'admin', action: { kind: 'lobby' } })}>
            {t.backToLobby}
          </Button>
          {(['mafia', 'quest', 'words'] as const).map((family) => (
            <Button key={family} tone="ghost" onClick={() => switchGame(family)}>
              {t.playNext(familyLabel(family))}
            </Button>
          ))}
        </>
      ) : (
        <p className="text-center text-mist">{t.waitingHost}</p>
      )}
    </div>
  );
}
