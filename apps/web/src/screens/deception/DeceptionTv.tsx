import { deception } from '@sus/engine';
import { Screen } from '../../components/ui';
import { useRoom } from '../../lib/room';
import { RuleSlides } from '../../components/RuleSlides';
import { DECEPTION_RULES } from './rules';
import { familyLabel } from '../../config/games';

type View = ReturnType<typeof deception.viewDeception>;

export function DeceptionTv({ code }: { code: string }) {
  const { view } = useRoom<View, deception.DeceptionCommand>(code, 'tv');
  if (!view) return <Screen><p>Connecting to {code}.</p></Screen>;
  if (view.tutorial !== null && view.phase === 'lobby') return <RuleSlides game={familyLabel('deception')}
    slides={DECEPTION_RULES} index={view.tutorial} host={false} />;
  return <Screen className="max-w-none">
    <h1 className="text-center text-5xl font-black">{familyLabel('deception')} · {code}</h1>
    <p className="my-5 text-center text-2xl">{view.phase === 'lobby' ? 'Waiting for players'
      : view.phase === 'crime' ? 'Close your eyes' : view.phase === 'over'
        ? view.winner === 'abandoned' ? 'Game ended' : view.winner === 'investigators' ? 'Investigators win' : 'Murderer wins'
        : `Round ${view.round}  ·  ${view.phase}`}</p>
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
      {view.tiles.map(({ tile, bullet }) => <div key={tile.id} className="rounded-3xl bg-night-800 p-5">
        <h2 className="text-2xl font-black">{tile.title}</h2>
        <p className="mt-3 text-xl">{tile.options.map((option, i) =>
          <span key={option} className={bullet === i ? 'font-black text-sky' : 'text-mist'}>{option}{i < 5 ? '  ·  ' : ''}</span>)}</p>
      </div>)}
    </div>
    {view.phase === 'presentation' && <p className="mt-8 text-center text-3xl">
      {view.players.find((p) => p.id === view.nextSpeaker)?.name} presents</p>}
    {view.phase === 'over' && <p className="mt-8 text-center text-2xl">
      {view.players.filter((p) => view.roles?.[p.id]).map((p) => `${p.name}: ${view.roles?.[p.id]}`).join(', ')}</p>}
  </Screen>;
}

