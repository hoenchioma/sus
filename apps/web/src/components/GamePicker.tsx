import { familyLabel, type GameFamily } from '../config/games';

export const GAME_FAMILIES: GameFamily[] = ['mafia', 'quest', 'words', 'grid', 'deception', 'clocktower'];

/** The host's switch between the game families; the room, players and TV all stay. */
export function GamePicker({ current, onPick, label }: { current: GameFamily; onPick: (game: GameFamily) => void; label: string }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-black uppercase tracking-widest text-haze">{label}</span>
      <div className="flex flex-wrap gap-1 rounded-3xl bg-night-800 p-1">
        {GAME_FAMILIES.map((id) => (
          <button
            key={id}
            onClick={() => id !== current && onPick(id)}
            aria-pressed={id === current}
            className={`flex-auto rounded-full px-3 py-1.5 text-sm font-extrabold transition ${id === current ? 'bg-sky text-night-950' : 'text-mist'}`}
          >
            {familyLabel(id)}
          </button>
        ))}
      </div>
    </div>
  );
}
