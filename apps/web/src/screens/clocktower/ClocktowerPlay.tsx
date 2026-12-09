import { useState } from 'react';
import { clocktower } from '@sus/engine';
import { Button, Card, HoldButton, Screen } from '../../components/ui';
import { BannedScreen, HostRoomControls, JoinNameHint, ShareRoomLink } from '../../components/RoomControls';
import { TestControls } from '../../components/TestControls';
import { GamePicker } from '../../components/GamePicker';
import { useRoom } from '../../lib/room';
import { familyLabel } from '../../config/games';
import { useWakeLock } from '../../lib/wakeLock';
import { RuleSlides } from '../../components/RuleSlides';
import { CLOCKTOWER_RULES } from './rules';

type View = ReturnType<typeof clocktower.viewClocktower>;
const OPTIONS: clocktower.ScriptId[] = ['troubleBrewing', 'badMoonRising', 'sectsAndViolets'];

export function ClocktowerPlay({ code }: { code: string }) {
  useWakeLock();
  const room = useRoom<View, clocktower.ClocktowerCommand>(code, 'player');
  const view = room.view;
  const [name, setName] = useState('');
  const [held, setHeld] = useState(false);
  const [menu, setMenu] = useState(false);
  const [targets, setTargets] = useState<string[]>([]);
  const [info, setInfo] = useState('');
  const [chosen, setChosen] = useState('');
  const [role, setRole] = useState('');
  const [shown, setShown] = useState('');
  const [alignment, setAlignment] = useState<'default' | 'good' | 'evil'>('default');
  if (room.status === 'banned') return <BannedScreen lang="en" />;
  if (room.status === 'missing') return <Screen><p>Room {code} is gone.</p><Button onClick={() => location.assign('/')}>Home</Button></Screen>;
  if (room.status === 'quota') return <Screen><p>Phone games are paused for today.</p><Button onClick={() => location.assign('/')}>Home</Button></Screen>;
  if (room.status === 'needJoin') return (
    <Screen className="justify-center"><h1 className="text-center text-3xl font-black">Clocktower  ·  {code}</h1>
      <form className="mt-8 flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); if (name.trim()) room.join(name.trim()); }}>
        <input className="min-h-14 rounded-2xl bg-night-700 px-5 text-ink" placeholder="Your name" maxLength={20}
          value={name} onChange={(e) => setName(e.target.value)} />
        <Button type="submit">Join room</Button><JoinNameHint lang="en" />
      </form>{room.error && <p className="text-mafia">{room.error}</p>}</Screen>
  );
  if (!view?.you) return <Screen><p>Connecting.</p></Screen>;
  const you = view.you;
  if (view.tutorial !== null && view.phase === 'lobby') return <RuleSlides game={familyLabel('clocktower')}
    slides={CLOCKTOWER_RULES} index={view.tutorial} host={you.isHost}
    onNavigate={(index) => room.send({ type: 'tutorial', index })} />;
  const storyteller = you.isStoryteller;
  const send = room.send;
  const script = clocktower.SCRIPTS[view.script];
  const roleDef = script.roles.find((r) => r.id === you.role);
  const current = script.roles.find((r) => r.id === view.current);
  const byId = (id: string) => view.members.find((m) => m.id === id)?.name ?? 'Unknown';
  const admin = (action: Extract<clocktower.ClocktowerCommand, { type: 'admin' }>['action']) => send({ type: 'admin', action });
  const counts = clocktower.distribution(view.players.length);
  return <Screen>
    <header className="mb-4 flex items-center justify-between gap-3">
      <div><h1 className="text-xl font-black">{familyLabel('clocktower')}</h1>
        <p className="text-sm text-mist">{script.name}  ·  {code}  ·  {you.name}</p></div>
      <Button tone="ghost" onClick={() => setMenu(!menu)}>?</Button>
    </header>
    {menu && <Card className="mb-4 flex flex-col gap-2">
      <ShareRoomLink code={code} lang="en" />
      {storyteller && <HostRoomControls code={code} lang="en" />}
        {storyteller && <TestControls />}
      {storyteller && (view.phase === 'lobby' || view.phase === 'over') &&
        <GamePicker current="clocktower" onPick={room.switchGame} label="Play another game" />}
      {storyteller && view.phase !== 'lobby' && view.phase !== 'over' && <>
        <Button tone="ghost" onClick={() => admin({ kind: 'end', winner: 'good' })}>End: good wins</Button>
        <Button tone="ghost" onClick={() => admin({ kind: 'end', winner: 'evil' })}>End: evil wins</Button>
      </>}
      {you.isHost && !storyteller && view.phase !== 'lobby' && view.phase !== 'over' &&
        <Button tone="danger" onClick={() => confirm('The Storyteller is away. Abandon this game and return to the lobby?') &&
          admin({ kind: 'lobby' })}>Abandon stalled game</Button>}
      {!storyteller || view.phase === 'lobby' || view.phase === 'over' ?
        <Button tone="ghost" onClick={() => { send({ type: 'leave' }); location.assign('/'); }}>Leave room</Button> :
        <p className="text-sm text-mist">The host stays until the game ends.</p>}
    </Card>}
    {room.error && <p role="alert" className="mb-3 rounded-2xl bg-mafia p-3 font-bold">{room.error}</p>}
    {view.phase === 'lobby' && <Card className="space-y-4">
      <h2 className="text-xl font-black">Storyteller setup</h2>
      <p className="text-sm text-mist">The host is the Storyteller, not a player. Need {script.min}-15 players.</p>
      <p>{view.players.map((p) => p.name).join('  ·  ')}</p>
      {storyteller && <>
        <Button tone="ghost" onClick={() => send({ type: 'tutorial', index: 0 })}>Show how to play</Button>
        <label>Script <select className="ml-2 rounded-xl bg-night-700 p-2" value={view.script}
          onChange={(e) => send({ type: 'configure', script: e.target.value as clocktower.ScriptId })}>
          {OPTIONS.map((id) => <option key={id} value={id}>{clocktower.SCRIPTS[id].name}</option>)}
        </select></label>
        <p className="text-sm text-mist">At {view.players.length} players: {counts.townsfolk} Townsfolk,
          {counts.outsider} Outsiders, {counts.minion} Minions, 1 Demon. Adjust Outsiders for setup abilities.</p>
        <label>Outsider adjustment <select className="ml-2 rounded-xl bg-night-700 p-2"
          value={view.outsiderAdjustment ?? 0} onChange={(e) =>
            send({ type: 'configure', outsiderAdjustment: Number(e.target.value) })}>
          {[-2, -1, 0, 1, 2].map((v) => <option key={v} value={v}>{v > 0 ? `+${v}` : v}</option>)}
        </select></label>
        <p className="text-sm text-mist">Pick one unique character per player. The actual bag stays hidden.</p>
        {(['townsfolk', 'outsider', 'minion', 'demon'] as clocktower.RoleType[]).map((kind) => <div key={kind}>
          <h3 className="font-black capitalize">{kind}  ·  {(view.selected ?? []).filter((id) =>
            script.roles.find((r) => r.id === id)?.type === kind).length}</h3>
          <div className="mt-2 flex flex-wrap gap-2">{script.roles.filter((r) => r.type === kind).map((r) =>
            <button key={r.id} title={r.ability} onClick={() => {
              const selected = view.selected ?? [];
              send({ type: 'configure', selected: selected.includes(r.id)
                ? selected.filter((id) => id !== r.id) : [...selected, r.id] });
            }} className={`min-h-10 rounded-full px-3 py-2 text-sm ${view.selected?.includes(r.id)
              ? 'bg-sky text-night-950' : 'bg-night-700 text-mist'}`}>{r.name}</button>)}</div>
        </div>)}
        <Button onClick={() => send({ type: 'start' })}>Deal and begin first night</Button>
      </>}
      {!storyteller && <p className="text-mist">The Storyteller is choosing the characters.</p>}
    </Card>}
    {view.phase !== 'lobby' && <>
      <Card className="mb-4">
        <p className="text-sm font-bold uppercase text-haze">{view.phase}  ·  night {view.night}  ·  day {view.day}</p>
        {!storyteller && you.role && <HoldButton className="mt-3 w-full rounded-2xl bg-night-700 p-4 text-left"
          onHold={setHeld}>{held ? <span><strong>{roleDef?.name ?? you.role}</strong><br />
            {roleDef?.ability}<br />
            {you.evilTeam.length > 0 && <span className="block text-mafia">Evil team: {you.evilTeam.map((p) => p.name).join(', ')}</span>}
            {you.bluffs.length > 0 && <span className="block text-mafia">Out of play characters: {you.bluffs.map((id) =>
              script.roles.find((r) => r.id === id)?.name).join(', ')}</span>}
            {you.message && <span className="text-sky">Storyteller: {you.message}</span>}
          </span> : 'Hold to see your character and private information'}</HoldButton>}
        {storyteller && <p className="mt-2 text-sky">Storyteller  ·  your Grimoire is below.</p>}
        {!storyteller && !you.role && <p className="text-mist">Watching this game.</p>}
      </Card>
      {view.phase === 'night' && <Card className="mb-4">
        <h2 className="text-xl font-black">Night {view.night}</h2>
        {storyteller ? <>
          <p>Wake {view.wake !== null && view.queue?.[view.wake] ?
            script.roles.find((r) => r.id === view.queue?.[view.wake ?? 0])?.name : 'No one else'}</p>
          {view.wake !== null && view.queue?.[view.wake] && <Button onClick={() => admin({ kind: 'nextWake' })}>Next wake</Button>}
          <Button tone="ghost" onClick={() => admin({ kind: 'dawn' })}>Announce dawn</Button>
          <p className="mt-3 text-sm text-mist">Review players' choices in the Grimoire. Give information privately and
            apply deaths or character changes there. You decide all ability interactions.</p>
        </> : current && <div>
          <p className="font-bold text-sky">Your character wakes: {current.name}</p>
          <p className="text-sm text-mist">{current.ability}</p>
          <p className="mt-3">If your ability needs a target, choose up to three players:</p>
          <div className="flex flex-wrap gap-2">{view.players.map((p) => <button key={p.id}
            onClick={() => setTargets((old) => old.includes(p.id) ? old.filter((v) => v !== p.id)
              : old.length < 3 ? [...old, p.id] : old)}
            className={`min-h-10 rounded-full px-3 py-2 ${targets.includes(p.id) ? 'bg-sky text-night-950' : 'bg-night-700'}`}>
            {p.name}</button>)}</div>
          <Button className="mt-3" onClick={() => send({ type: 'choose', targets })}>Send choice privately</Button>
        </div>}
        {!storyteller && !current && <p className="text-mist">Close your eyes. The Storyteller will wake you if needed.</p>}
      </Card>}
      {view.phase === 'day' && <Card className="mb-4 space-y-3">
        <h2 className="text-xl font-black">Day {view.day}</h2>
        <p className="text-sm text-mist">Talk openly and privately. The Storyteller opens nominations.</p>
        {view.nomination ? <>
          <p>{byId(view.nomination.by)} nominated <strong>{byId(view.nomination.target)}</strong>.</p>
          {you.role && !storyteller && <div className="flex gap-2">
            <Button onClick={() => send({ type: 'vote', yes: true })}>Vote yes</Button>
            <Button tone="ghost" onClick={() => send({ type: 'vote', yes: false })}>Vote no</Button>
          </div>}
          {storyteller && <>
            <p>Yes so far: {view.nomination.count}</p>
            <Button onClick={() => admin({ kind: 'closeVote' })}>Close vote</Button>
          </>}
        </> : <>
          {view.marked && <p className="text-sky">Marked for execution: {byId(view.marked)} ({view.high} votes)</p>}
          {!view.marked && view.high > 0 && <p>Top vote is tied; nobody is marked.</p>}
          {!storyteller && you.role && view.players.find((p) => p.id === you.id)?.alive &&
            !view.nominators.includes(you.id) && <div><p>Nominate a player (once today):</p>
            <div className="flex flex-wrap gap-2">{view.players.filter((p) => p.id !== you.id &&
              !view.nominated.includes(p.id)).map((p) =>
              <Button key={p.id} tone="ghost" onClick={() => send({ type: 'nominate', player: p.id })}>{p.name}</Button>)}</div>
          </div>}
          {storyteller && <>
            <Button tone="ghost" onClick={() => admin({ kind: 'closeDay' })}>Close nominations</Button>
            <p className="text-sm text-mist">Apply execution and special effects in the Grimoire, then start the night.</p>
            <Button onClick={() => admin({ kind: 'nextNight' })}>Start next night</Button>
          </>}
        </>}
        <p className="text-sm text-mist">Previous nominations: {view.ballots.map((b) =>
          `${byId(b.target)} ${b.votes}`).join('  ·  ') || 'none'}</p>
      </Card>}
      <Card className="mb-4">
        <h2 className="text-xl font-black">Town square</h2>
        {view.players.map((p) => <p key={p.id} className="my-2 rounded-xl bg-night-700 p-3">
          {p.name}  ·  {p.alive ? 'Alive' : `Dead ${p.deadVote ? ' ·  final vote available' : ' ·  vote spent'}`}
          {!p.connected && '  ·  offline'}</p>)}
      </Card>
      {storyteller && view.grimoire && <Card className="mb-4">
        <h2 className="text-xl font-black">Private Grimoire</h2>
        {view.players.map((p) => { const s = view.grimoire?.[p.id]; return <div key={p.id}
          className="mt-3 rounded-2xl bg-night-700 p-3">
          <strong>{p.name}</strong>  ·  {script.roles.find((r) => r.id === s?.role)?.name ?? s?.role}
          {s?.shown !== s?.role && ` (shown ${script.roles.find((r) => r.id === s?.shown)?.name})`}
          {' '} ·  {s?.team}
          {s?.note && <p className="text-sm">{s.note}</p>}
          {view.choices?.[p.id] && <p className="text-sky">Choice: {view.choices[p.id]?.map(byId).join(', ')}</p>}
          <div className="mt-2 flex flex-wrap gap-2">
            <Button tone="ghost" onClick={() => admin({ kind: 'life', player: p.id, alive: !s?.alive })}>
              {s?.alive ? 'Mark dead' : 'Revive'}</Button>
            <Button tone="ghost" onClick={() => {
              const text = prompt('Private information for ' + p.name);
              if (text !== null) admin({ kind: 'message', player: p.id, text });
            }}>Send info</Button>
            <Button tone="ghost" onClick={() => {
              const text = prompt('Storyteller note for ' + p.name, s?.note ?? '');
              if (text !== null) admin({ kind: 'note', player: p.id, text });
            }}>Note</Button>
          </div>
        </div>; })}
        <label className="mt-4 block">Change a character or alignment
          <select className="mt-2 w-full rounded-xl bg-night-700 p-3" value={chosen}
            onChange={(e) => setChosen(e.target.value)}><option value="">Choose player</option>
            {view.players.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
          <select className="mt-2 w-full rounded-xl bg-night-700 p-3" value={role}
            onChange={(e) => setRole(e.target.value)}><option value="">Choose character</option>
            {script.roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>
          <select className="mt-2 w-full rounded-xl bg-night-700 p-3" value={shown}
            onChange={(e) => setShown(e.target.value)}><option value="">Show actual character</option>
            {script.roles.map((r) => <option key={r.id} value={r.id}>Show {r.name}</option>)}</select>
          <select className="mt-2 w-full rounded-xl bg-night-700 p-3" value={alignment}
            onChange={(e) => setAlignment(e.target.value as 'default' | 'good' | 'evil')}>
            <option value="default">Default alignment</option><option value="good">Good</option><option value="evil">Evil</option>
          </select>
        </label>
        <Button disabled={!chosen || !role} onClick={() => admin({ kind: 'role', player: chosen, role,
          ...(shown ? { shown } : {}), ...(alignment !== 'default' ? { team: alignment } : {}) })}>Apply change</Button>
        <p className="mt-3 text-sm text-mist">Use private info for poisoning, registration, madness and other discretionary rulings.</p>
        <label className="mt-3 block">Send private information
          <textarea className="mt-2 min-h-24 w-full rounded-xl bg-night-700 p-3" value={info}
            onChange={(e) => setInfo(e.target.value.slice(0, 300))} />
        </label>
        <Button disabled={!chosen || !info.trim()} onClick={() => {
          admin({ kind: 'message', player: chosen, text: info.trim() }); setInfo('');
        }}>Send to selected player</Button>
      </Card>}
      {view.phase === 'over' && <Card><h2 className="text-2xl font-black">
        {view.winner === 'good' ? 'Good wins' : 'Evil wins'}</h2>
        {view.players.map((p) => <p key={p.id}>{p.name}  ·  {script.roles.find((r) =>
          r.id === view.grimoire?.[p.id]?.role)?.name}</p>)}
        {storyteller && <Button onClick={() => admin({ kind: 'lobby' })}>New game</Button>}
      </Card>}
      <Card className="mt-4"><h2 className="font-black">Characters on this script</h2>
        <div className="mt-2 space-y-2">{script.roles.map((r) => <p key={r.id} className="text-sm text-mist">
          <strong className="text-ink">{r.name}</strong>  ·  {r.type}  ·  {r.ability}</p>)}</div>
      </Card>
    </>}
  </Screen>;
}

