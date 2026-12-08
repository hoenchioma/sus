import { clocktower } from '@sus/engine';
import { Screen } from '../../components/ui';
import { useRoom } from '../../lib/room';
import { RuleSlides } from '../../components/RuleSlides';
import { CLOCKTOWER_RULES } from './rules';

type View = ReturnType<typeof clocktower.viewClocktower>;
export function ClocktowerTv({ code }: { code: string }) {
  const { view } = useRoom<View, clocktower.ClocktowerCommand>(code, 'tv');
  if (!view) return <Screen><p>Connecting to {code}.</p></Screen>;
  if (view.tutorial !== null && view.phase === 'lobby') return <RuleSlides game="Blood on the Clocktower"
    slides={CLOCKTOWER_RULES} index={view.tutorial} host={false} />;
  return <Screen className="max-w-none">
    <h1 className="text-center text-5xl font-black">Blood on the Clocktower  ·  {code}</h1>
    <p className="my-6 text-center text-3xl">{clocktower.SCRIPTS[view.script].name}  ·  {view.phase === 'night'
      ? `Night ${view.night}: close your eyes` : view.phase === 'day'
        ? `Day ${view.day}` : view.phase === 'over'
          ? `${view.winner === 'good' ? 'Good' : 'Evil'} wins` : 'Waiting for players'}</p>
    {view.phase === 'day' && view.nomination && <p className="text-center text-3xl">
      {view.players.find((p) => p.id === view.nomination?.by)?.name} nominates{' '}
      {view.players.find((p) => p.id === view.nomination?.target)?.name}</p>}
    {view.phase === 'day' && view.marked && <p className="text-center text-2xl text-sky">
      {view.players.find((p) => p.id === view.marked)?.name} is marked for execution</p>}
    <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
      {view.players.map((p) => <div key={p.id} className="rounded-3xl bg-night-800 p-5 text-center text-2xl">
        {p.name}<p className="text-lg text-mist">{p.alive ? 'Alive' : 'Dead'}</p></div>)}
    </div>
  </Screen>;
}

