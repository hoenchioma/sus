import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import type { mystery } from '@sus/engine';
import { Button } from '../../components/ui';
import { inTvApp, speakPassage, unlockAudio } from '../../lib/audio';
import { formatClock, useRoom } from '../../lib/room';
import { useWakeLock } from '../../lib/wakeLock';
import { FullscreenButton } from '../../components/FullscreenButton';
import { gameName } from '../../config/games';
import {
  actLabel,
  actTimerText,
  DETECTIVE,
  MysteryArt,
  partName,
  playerRange,
  Prose,
  readAgain,
  Scoreboard,
  SecretsList,
  TONES,
  useElapsed,
  useMysteryVoice,
  type MysteryView,
} from './parts';

type View = MysteryView;

/**
 * The shared screen: the story, the narration (read aloud when the TV narrates), the public evidence board and the
 * cast. It never gets anyone's character sheet or inbox, and during the accusation only a count.
 */
export function MysteryTv({ code }: { code: string }) {
  const { view, status, clockOffset, quotaResetAt, storageFullUntil } = useRoom<View, mystery.MysteryCommand>(code, 'tv');
  const [sound, setSound] = useState(() => inTvApp && (void unlockAudio(), true));
  useWakeLock();
  const narrates = view?.settings.narration === 'tv';
  useMysteryVoice(view, sound && narrates);

  if (status === 'missing') return <div className="grid min-h-dvh place-items-center text-[3vw] font-black">No room {code}</div>;
  if (status === 'quota') {
    return (
      <div className="grid min-h-dvh place-items-center p-[4vw] text-center text-[2.5vw] font-black">
        Today's free server allowance is used up. Phone games work again at {formatClock(quotaResetAt ?? Date.now())}.
      </div>
    );
  }
  if (!view) return <div className="grid min-h-dvh place-items-center text-[3vw] font-black">…</div>;

  return (
    // While narrating, the screen is pinned to the TV's height so the timer stays on screen and a long board clips its oldest clues.
    <div className={`flex flex-col gap-[1.6vw] p-[3vw] ${view.phase === 'intro' || view.phase === 'act' ? 'h-dvh overflow-hidden' : 'min-h-dvh'}`}>
      <header className="flex items-center justify-between gap-[2vw]">
        <div className="min-w-0 truncate text-[2.2vw] font-black">
          {view.phase !== 'lobby' && view.story ? view.story.title : gameName('mystery')} <span className="text-mist">· {view.code}</span>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {narrates && !sound && (
            <Button
              tone="ghost"
              onClick={() => {
                // A browser only lets a page speak after a tap, so say something now, while there's one.
                speakPassage('Narration on.');
                setSound((void unlockAudio(), true));
              }}
            >
              🔊 Narrate
            </Button>
          )}
          {narrates && sound && view.phase !== 'lobby' && (
            <Button tone="ghost" onClick={() => readAgain(view)}>
              🔁 Read again
            </Button>
          )}
          <FullscreenButton />
        </div>
      </header>
      {storageFullUntil && (
        <p className="rounded-2xl bg-sun/15 px-[2vw] py-[0.8vw] text-center text-[1.4vw] font-bold text-sun">
          The server's free storage for today is used up; the game carries on but isn't being saved until {formatClock(storageFullUntil)}.
        </p>
      )}
      <main className="flex min-h-0 flex-1 items-stretch">
        {view.phase === 'lobby' && <Lobby view={view} />}
        {view.phase === 'briefing' && <Briefing view={view} />}
        {(view.phase === 'intro' || view.phase === 'act') && <Narration view={view} clockOffset={clockOffset} />}
        {(view.phase === 'accusation' || view.phase === 'report') && <Waiting view={view} />}
        {view.phase === 'reveal' && <Reveal view={view} />}
        {view.phase === 'scores' && <Scores view={view} />}
      </main>
    </div>
  );
}

function Lobby({ view }: { view: View }) {
  const [qr, setQr] = useState('');
  const url = `${location.origin}/play/${view.code}`;
  useEffect(() => {
    QRCode.toString(url, { type: 'svg', margin: 0, color: { dark: '#eef1ff', light: '#00000000' } }).then(setQr);
  }, [url]);
  const story = view.story;
  return (
    <div className="grid w-full grid-cols-[1fr_1.3fr] items-center gap-[4vw]">
      <div className="flex flex-col items-center">
        <div className="w-[22vw] rounded-[2vw] bg-night-800 p-[2vw]" dangerouslySetInnerHTML={{ __html: qr }} />
        <div className="mt-[1vw] text-[6vw] font-black tracking-[0.2em]">{view.code}</div>
      </div>
      <div>
        <MysteryArt big className="mb-[2vw] justify-start" />
        {story ? (
          <>
            <h1 className="text-[3.6vw] font-black leading-none">{story.title}</h1>
            <p className="mt-[0.8vw] text-[1.8vw] text-ink/90">{story.tagline}</p>
            <p className="mt-[0.5vw] text-[1.3vw] text-mist">
              {story.setting} · {TONES[story.tone]} · {playerRange(story)}
            </p>
          </>
        ) : (
          <h1 className="text-[3vw] font-black">The host is picking a story…</h1>
        )}
        <ul className="mt-[2vw] flex flex-wrap gap-[0.8vw]">
          {view.players.map((p) => (
            <li key={p.id} className="rounded-full bg-night-700 px-[1.4vw] py-[0.5vw] text-[1.6vw] font-bold">
              {p.name}
              {p.part && <span className="text-mist"> · {partName(view, p.part)}</span>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** The characters as everyone knows them, with who plays them. */
function CastGrid({ view, cols = 3 }: { view: View; cols?: number }) {
  const detectives = view.players.filter((p) => p.part === DETECTIVE);
  return (
    <div>
      <ul className="grid gap-[0.8vw]" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {view.cast.map((c) => (
          <li key={c.id} className={`rounded-[1.2vw] bg-night-800/80 p-[1vw] ring-1 ring-white/5 ${c.player ? '' : 'opacity-50'}`}>
            <div className="truncate text-[1.6vw] font-black leading-tight">{c.name}</div>
            <div className="truncate text-[1.1vw] font-bold text-sky">{c.playerName ?? 'not played'}</div>
            <div className="mt-[0.2vw] line-clamp-2 text-[1.05vw] text-mist">{c.role}</div>
          </li>
        ))}
      </ul>
      {detectives.length > 0 && (
        <p className="mt-[0.8vw] text-[1.3vw] font-bold text-mist">
          🔎 {view.story?.detective.name}: <span className="text-ink">{detectives.map((d) => d.name).join(', ')}</span>
        </p>
      )}
    </div>
  );
}

function Briefing({ view }: { view: View }) {
  const story = view.story!;
  return (
    <div className="grid w-full grid-cols-[1fr_1.2fr] gap-[3vw]">
      <div className="flex flex-col justify-center">
        <div className="text-[1.5vw] font-black uppercase tracking-widest text-haze">{story.setting}</div>
        <h1 className="mt-[0.5vw] text-[4.4vw] font-black leading-none">{story.title}</h1>
        <p className="mt-[1vw] text-[1.9vw] text-ink/90">{story.tagline}</p>
        <div className="mt-[2vw] rounded-[1.5vw] bg-night-800/80 p-[1.5vw]">
          <div className="text-[1.3vw] font-black uppercase tracking-widest text-haze">The victim</div>
          <div className="text-[2.4vw] font-black">💀 {story.victim.name}</div>
          <p className="text-[1.4vw] text-mist">{story.victim.description}</p>
        </div>
        <p className="mt-[2vw] text-[2.4vw] font-black">📱 Read your character</p>
        <p className="text-[1.8vw] font-bold text-mist">
          Ready: {view.progress.ready} of {view.progress.of}
        </p>
      </div>
      <div className="flex flex-col justify-center">
        <CastGrid view={view} cols={2} />
      </div>
    </div>
  );
}

function EvidenceBoard({ view }: { view: View }) {
  return (
    <aside className="flex min-h-0 flex-col overflow-hidden rounded-[2vw] bg-night-800/70 p-[1.4vw] ring-1 ring-white/5">
      <div className="mb-[0.8vw] text-[1.3vw] font-black uppercase tracking-widest text-haze">🔎 Evidence board</div>
      {view.evidence.length ? (
        <ul className="flex min-h-0 flex-col gap-[0.7vw] overflow-hidden" aria-label="Evidence">
          {/* The view lists evidence newest first, so the clues that fall off the bottom are the oldest. */}
          {view.evidence.map((e) => {
            const fresh = e.act === view.act;
            return (
              <li key={e.id} className={`rounded-[1vw] p-[0.9vw] text-[1.25vw] leading-snug ${fresh ? 'bg-night-600/80 ring-1 ring-sky/40 animate-rise' : 'bg-night-900/60 text-ink/80'}`}>
                <div className="mb-[0.2vw] text-[0.9vw] font-black uppercase tracking-widest text-haze">
                  {fresh && <span className="mr-[0.5vw] rounded-full bg-sky px-[0.5vw] text-night-950">New</span>}
                  {actLabel(e.act)}
                </div>
                {e.text}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-[1.3vw] text-mist">Nothing yet.</p>
      )}
    </aside>
  );
}

/** Narration as big as it can be while a whole act's passage (up to about 200 words) still fits beside the board. */
const proseSize = (text: string) => (text.length < 600 ? 'text-[2.1vw]' : text.length < 900 ? 'text-[1.85vw]' : text.length < 1200 ? 'text-[1.6vw]' : 'text-[1.4vw]');

function Narration({ view, clockOffset }: { view: View; clockOffset: number }) {
  const passage = view.narration;
  const elapsed = useElapsed(view.actStartedAt, clockOffset);
  const timer = actTimerText(elapsed, view.settings.actMinutes);
  return (
    <div className="grid min-h-0 w-full grid-cols-[1fr_30vw] grid-rows-[minmax(0,1fr)] gap-[2.5vw]">
      <section className="flex min-h-0 flex-col">
        <div className="text-[1.5vw] font-black uppercase tracking-widest text-haze">{view.phase === 'intro' ? 'The intro' : actLabel(view.act)}</div>
        <h1 className="mt-[0.3vw] text-[3.4vw] font-black leading-none">{view.phase === 'intro' ? view.story?.title : view.story?.acts[view.act - 1]}</h1>
        {passage && <Prose text={passage.text} className={`mt-[1.4vw] max-w-[62vw] leading-relaxed text-ink/95 ${proseSize(passage.text)}`} />}
        <div className="mt-auto pt-[1.5vw]">
          {timer && <p className="text-[1.4vw] font-bold text-sun/90">⏳ {timer}</p>}
          {view.phase === 'act' && <p className="mt-[0.4vw] text-[1.3vw] text-mist">Mingle in character. Check your phone for anything new.</p>}
        </div>
      </section>
      <EvidenceBoard view={view} />
    </div>
  );
}

function Waiting({ view }: { view: View }) {
  const accusing = view.phase === 'accusation';
  return (
    <div className="flex w-full flex-col items-center justify-center gap-[2vw] text-center">
      <h1 className="text-[4.6vw] font-black leading-none">{accusing ? `Who killed ${view.story?.victim.name ?? 'them'}?` : 'Goals and secrets'}</h1>
      <p className="text-[2vw] text-mist">{accusing ? 'Pick in secret on your phone. Everyone picks, the killer too.' : 'On your honour: tick off the goals you achieved and the secrets you kept.'}</p>
      <p className="text-[6vw] font-black tabular-nums text-sun">
        {accusing ? view.progress.accused : view.progress.reported}
        <span className="text-[3vw] text-mist"> / {accusing ? view.progress.of : view.progress.characters}</span>
      </p>
      <div className="w-[80vw]">
        <CastGrid view={view} cols={4} />
      </div>
    </div>
  );
}

function Reveal({ view }: { view: View }) {
  const reveal = view.reveal!;
  const killer = view.cast.find((c) => c.id === reveal.solution?.killer);
  if (reveal.solution) {
    return (
      <div className="flex w-full flex-col gap-[1.5vw]">
        <div className="text-center">
          <div className="text-[1.5vw] font-black uppercase tracking-widest text-haze">The killer</div>
          <h1 className="text-[5vw] font-black leading-none text-mafia animate-rise">🗡️ {killer?.name ?? '?'}</h1>
          {killer?.playerName && <p className="text-[1.8vw] font-bold text-mist">played by {killer.playerName}</p>}
        </div>
        <SecretsList view={view} big />
      </div>
    );
  }
  const step = reveal.steps[reveal.step] ?? '';
  return (
    <div className="flex w-full flex-col items-center justify-center gap-[2vw] text-center">
      <div className="text-[1.5vw] font-black uppercase tracking-widest text-haze">
        The reveal · {reveal.step + 1} of {reveal.total}
      </div>
      <Prose key={reveal.step} text={step} className="max-w-[72vw] text-[2.4vw] font-bold leading-snug animate-rise" />
    </div>
  );
}

function Scores({ view }: { view: View }) {
  return (
    <div className={`mx-auto flex flex-col gap-[1.5vw] ${(view.scores?.length ?? 0) > 5 ? 'w-[90vw]' : 'w-[64vw]'}`}>
      <h1 className="text-center text-[4vw] font-black leading-none">🏆 Final scores</h1>
      <Scoreboard view={view} big />
    </div>
  );
}
