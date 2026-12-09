import { useState } from 'react';
import { RoleArt } from '../art/RoleArt';
import { Button, Screen } from '../components/ui';
import { createRoom, formatClock, QuotaError, roomOptions } from '../lib/room';
import { useStored } from '../lib/storage';
import { QuestArt } from '../art/QuestArt';
import { FullscreenButton } from '../components/FullscreenButton';
import { GAME_FAMILIES } from '../components/GamePicker';
import { familyLabel, gameName, type GameFamily } from '../config/games';
import { WordsArt } from './words/parts';
import { GridArt } from './grid/parts';

const BLURBS: Record<GameFamily, string> = {
  mafia: `Run ${gameName('mafia')} & ${gameName('werewolf')} nights without losing track of who did what.`,
  quest: `${gameName('polashi')} and ${gameName('avalon')}: chapters, secret votes and one last guess.`,
  words: `${gameName('words')}: everyone gets the secret word except one impostor. Give a clue, then vote out the bluffer.`,
  grid: `${gameName('grid')}: two teams, 25 words on the TV. Follow your leader's one-word clues to your team's words, and steer clear of the assassin.`,
  deception: 'A murderer hides a clue and a means among the other cards. The Forensic Scientist points to evidence; everyone has one solve attempt.',
  clocktower: 'A Storyteller guides hidden characters through nights, discussions, nominations and executions across three base scripts.',
};

export function Home({ canContinue, onContinue, onNew }: { canContinue: boolean; onContinue: () => void; onNew: () => void }) {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stored, setGame] = useStored<GameFamily>('sus.homeGame', 'mafia');
  // A phone can remember a game the app no longer has (the murder mystery).
  const game = GAME_FAMILIES.includes(stored) ? stored : 'mafia';
  const [questSaved] = useStored<unknown>('sus.quest.game', null);

  // Room codes are letters; the 4 digits a TV shows (at /tv) are a pairing code, so Host can send the new room there.
  const tvCode = /^\d{4}$/.test(code) ? code : null;

  const host = async () => {
    // Same as scanning the TV's QR code: join the TV's game, or start one on it.
    if (tvCode) return location.assign(`/link/${tvCode}`);
    setBusy(true);
    setError(null);
    try {
      location.assign(`/play/${await createRoom(roomOptions(game))}`);
    } catch (e) {
      setError(
        e instanceof QuotaError
          ? `Phone games are paused until ${formatClock(e.resetAt)}: today's free server allowance is used up. One-phone games below still work.`
          : 'Could not reach the server. Check your connection.',
      );
      setBusy(false);
    }
  };

  return (
    <Screen className="justify-between">
      <div className="flex justify-end">
        <FullscreenButton />
      </div>
      <div className="mt-[4vh] flex flex-col items-center text-center animate-rise">
        {game === 'mafia' ? (
          <div className="relative mb-2 flex -space-x-6">
            <RoleArt role="villager" className="h-24 w-24 translate-y-3 animate-float [animation-delay:-2s]" />
            <RoleArt role="mafia" className="relative z-10 h-32 w-32 animate-float" />
            <RoleArt role="detective" className="h-24 w-24 translate-y-3 animate-float [animation-delay:-4s]" />
          </div>
        ) : game === 'words' ? (
          <WordsArt className="mb-2" />
        ) : game === 'grid' ? (
          <GridArt className="mb-4 mt-2" />
        ) : game === 'deception' ? (
          <div className="mb-4 mt-2 flex h-28 w-28 items-center justify-center rounded-3xl bg-night-700 text-6xl" aria-hidden="true">🔎</div>
        ) : game === 'clocktower' ? (
          <div className="mb-4 mt-2 flex h-28 w-28 items-center justify-center rounded-3xl bg-night-700 text-6xl" aria-hidden="true">🕯️</div>
        ) : (
          <div className="relative mb-2 flex -space-x-6">
            <QuestArt card="siraj" className="h-24 w-24 translate-y-3 animate-float [animation-delay:-2s]" />
            <QuestArt card="mirJafar" className="relative z-10 h-32 w-32 animate-float" />
            <QuestArt card="mirMadan" className="h-24 w-24 translate-y-3 animate-float [animation-delay:-4s]" />
          </div>
        )}
        <h1 className="text-7xl font-black tracking-tight">
          Sus<span className="text-mafia">.</span>
        </h1>
        <p className="mt-3 max-w-xs text-mist">
          {BLURBS[game]}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-1 rounded-3xl bg-night-800 p-1">
          {GAME_FAMILIES.map((id) => (
            <button
              key={id}
              onClick={() => setGame(id)}
              aria-pressed={game === id}
              className={`rounded-full px-3 py-2 text-sm font-extrabold transition ${game === id ? 'bg-sky text-night-950' : 'text-mist'}`}
            >
              {familyLabel(id)}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3 animate-rise [animation-delay:120ms]">
        <div className="rounded-card bg-night-800/70 p-4 ring-1 ring-white/5">
          <div className="mb-3 text-xs font-black uppercase tracking-widest text-haze">Everyone on their phone</div>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (/^[A-Z]{4}$/.test(code)) location.assign(`/play/${code}`);
            }}
          >
            <input
              value={code}
              onChange={(e) => {
                const typed = e.target.value.toUpperCase();
                setError(null);
                // Either a room code (letters) or a TV's code (digits), never a mix.
                setCode((/^\d/.test(typed) ? typed.replace(/\D/g, '') : typed.replace(/[^A-Z]/g, '')).slice(0, 4));
              }}
              placeholder="CODE"
              aria-label="Room code, or the code on a TV"
              className="min-h-12 w-28 rounded-2xl bg-night-700 px-4 text-center text-lg font-black tracking-widest text-ink outline-none ring-1 ring-white/10 placeholder:text-haze focus:ring-sky"
            />
            <Button type="submit" tone="ghost" className="flex-1" disabled={!/^[A-Z]{4}$/.test(code)}>
              Join
            </Button>
            <Button type="button" className="flex-1" disabled={busy} onClick={host}>
              Host
            </Button>
          </form>
          {tvCode && !error && <p className="mt-2 text-sm font-bold text-sky">📺 TV {tvCode}: tap Host to play on that TV.</p>}
          {error && <p className="mt-2 text-sm font-bold text-mafia">{error}</p>}
        </div>

        {(game === 'words' || game === 'deception' || game === 'clocktower') ? (
          <p className="px-4 text-center text-sm text-mist">{gameName(game)} is played on everyone's phone, with an optional TV.</p>
        ) : game === 'grid' ? (
          <p className="px-4 text-center text-sm text-mist">{gameName('grid')} is played on a TV, with the host's and the two leaders' phones (or everyone's).</p>
        ) : (
          <div className="rounded-card bg-night-800/70 p-4 ring-1 ring-white/5">
            <div className="mb-3 text-xs font-black uppercase tracking-widest text-haze">One phone · the host runs the night</div>
            {game === 'mafia' ? (
              <div className="flex gap-2">
                {canContinue && (
                  <Button tone="ghost" className="flex-1" onClick={onContinue}>
                    Continue
                  </Button>
                )}
                <Button tone={canContinue ? 'ghost' : 'primary'} className="flex-1" onClick={onNew}>
                  New tracker game
                </Button>
              </div>
            ) : (
              <div className="flex gap-2">
                {questSaved !== null && (
                  <Button tone="ghost" className="flex-1" onClick={() => location.assign('/quest')}>
                    Continue
                  </Button>
                )}
                <Button
                  tone={questSaved !== null ? 'ghost' : 'primary'}
                  className="flex-1"
                  onClick={() => {
                    try {
                      localStorage.removeItem('sus.quest.game');
                    } catch {
                      // Starting fresh works without storage too.
                    }
                    location.assign('/quest');
                  }}
                >
                  New game
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </Screen>
  );
}
