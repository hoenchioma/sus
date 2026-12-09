import { useState } from 'react';
import { deception } from '@sus/engine';
import { Button, Card, HoldButton, Screen } from '../../components/ui';
import { BannedScreen, HostRoomControls, JoinNameHint, ShareRoomLink } from '../../components/RoomControls';
import { TestControls } from '../../components/TestControls';
import { GamePicker } from '../../components/GamePicker';
import { useRoom } from '../../lib/room';
import { familyLabel } from '../../config/games';
import { useWakeLock } from '../../lib/wakeLock';
import { RuleSlides } from '../../components/RuleSlides';
import { DECEPTION_RULES } from './rules';

type View = ReturnType<typeof deception.viewDeception>;

export function DeceptionPlay({ code }: { code: string }) {
  useWakeLock();
  const room = useRoom<View, deception.DeceptionCommand>(code, 'player');
  const view = room.view;
  const [name, setName] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [clue, setClue] = useState<number | null>(null);
  const [means, setMeans] = useState<number | null>(null);
  const [suspect, setSuspect] = useState('');
  const [discard, setDiscard] = useState(2);
  const [menu, setMenu] = useState(false);
  if (room.status === 'banned') return <BannedScreen lang="en" />;
  if (room.status === 'missing') return <Screen><p>Room {code} is gone.</p><Button onClick={() => location.assign('/')}>Home</Button></Screen>;
  if (room.status === 'quota') return <Screen><p>Phone games are paused for today.</p><Button onClick={() => location.assign('/')}>Home</Button></Screen>;
  if (room.status === 'needJoin') return (
    <Screen className="justify-center">
      <h1 className="text-center text-4xl font-black">{familyLabel('deception')} · {code}</h1>
      <form className="mt-8 flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); if (name.trim()) room.join(name.trim()); }}>
        <input className="min-h-14 rounded-2xl bg-night-700 px-5 text-ink" placeholder="Your name" maxLength={20}
          value={name} onChange={(e) => setName(e.target.value)} />
        <Button type="submit">Join room</Button>
        <JoinNameHint lang="en" />
      </form>
      {room.error && <p className="text-mafia">{room.error}</p>}
    </Screen>
  );
  if (!view?.you) return <Screen><p>Connecting.</p></Screen>;
  const you = view.you;
  if (view.tutorial !== null && view.phase === 'lobby') return <RuleSlides game={familyLabel('deception')}
    slides={DECEPTION_RULES} index={view.tutorial} host={you.isHost}
    onNavigate={(index) => room.send({ type: 'tutorial', index })} />;
  const host = you.isHost;
  const role = you.role;
  const yourHand = view.players.find((p) => p.id === you.id)?.hand;
  const select = view.players.find((p) => p.id === suspect);
  const send = room.send;
  const canGuess = ['evidence', 'presentation'].includes(view.phase) && role !== 'scientist'
    && view.players.find((p) => p.id === you.id)?.badge;
  const resetChoice = (id: string) => { setSuspect(id); setClue(null); setMeans(null); };
  return (
    <Screen>
      <header className="mb-4 flex items-center justify-between gap-3">
        <div><h1 className="text-2xl font-black">{familyLabel('deception')}</h1>
          <p className="text-sm text-mist">{you.name} {host ? ' ·  Host' : ''}  ·  {code}</p></div>
        <Button tone="ghost" onClick={() => setMenu(!menu)}>?</Button>
      </header>
      {menu && <Card className="mb-4 flex flex-col gap-2">
        <ShareRoomLink code={code} lang="en" />
        {host && <HostRoomControls code={code} lang="en" />}
        {host && <TestControls />}
        {host && (view.phase === 'lobby' || view.phase === 'over') &&
          <GamePicker current="deception" onPick={room.switchGame} label="Play another game" />}
        {host && role === 'scientist' && view.phase !== 'lobby' && view.phase !== 'over' &&
          <Button tone="danger" onClick={() => confirm('End this game?') && send({ type: 'admin', action: { kind: 'end' } })}>End game</Button>}
        {host && role !== 'scientist' && view.phase !== 'lobby' && view.phase !== 'over' &&
          <Button tone="danger" onClick={() => confirm('Abandon this game and return to the lobby?') && send({ type: 'admin', action: { kind: 'lobby' } })}>Abandon game</Button>}
        {!host || role !== 'scientist' || view.phase === 'lobby' || view.phase === 'over' ?
          <Button tone="ghost" onClick={() => { send({ type: 'leave' }); location.assign('/'); }}>Leave room</Button> :
          <p className="text-sm text-mist">The scientist stays until the game ends.</p>}
      </Card>}
      {room.error && <p role="alert" className="mb-3 rounded-2xl bg-mafia p-3 font-bold">{room.error}</p>}
      {view.phase === 'lobby' && <Card className="space-y-4">
        <p className="text-mist">4-12 players. The host plays the silent Forensic Scientist.</p>
        <p>{view.players.map((p) => p.name).join('  ·  ')}</p>
        {host && <>
          <Button tone="ghost" onClick={() => send({ type: 'tutorial', index: 0 })}>Show how to play</Button>
          <label className="flex items-center gap-3"><input type="checkbox" checked={view.settings.accomplice}
            onChange={(e) => send({ type: 'configure', settings: { accomplice: e.target.checked } })} />
            Accomplice (6+ players)</label>
          <label className="flex items-center gap-3"><input type="checkbox" checked={view.settings.witness}
            disabled={!view.settings.accomplice}
            onChange={(e) => send({ type: 'configure', settings: { witness: e.target.checked } })} /> Witness</label>
          <label>Cards per player <select className="ml-2 rounded-xl bg-night-700 p-2" value={view.settings.cards}
            onChange={(e) => send({ type: 'configure', settings: { cards: Number(e.target.value) as 3 | 4 | 5 } })}>
            {[3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
          <Button onClick={() => send({ type: 'start' })}>Deal roles and cards</Button>
        </>}
      </Card>}
      {view.phase !== 'lobby' && <div className="space-y-4">
        <Card>
          <p className="text-sm font-bold uppercase text-haze">Round {view.round}  ·  {view.phase}</p>
          {role && <HoldButton onHold={setRevealed} className="mt-3 w-full rounded-2xl bg-night-700 p-4 text-left">
            {revealed ? <span>You're the <strong>{role}</strong>
              {view.suspects.length > 0 && <span className="block text-sm">
                {role === 'witness' ? 'Two culprits (order hidden)' : 'Culprits'}: {view.suspects.map((id) =>
                  view.players.find((p) => p.id === id)?.name).join(' and ')}
              </span>}
              {view.solution && <span className="block text-sm">Crime: {view.solution.clue} + {view.solution.means}</span>}
            </span> : 'Hold to see your role and private information'}</HoldButton>}
          {!role && <p className="mt-2 text-mist">Watching this game. You can play the next one.</p>}
        </Card>
        {view.phase === 'crime' && (role === 'murderer'
          ? <Card><h2 className="text-xl font-black">Choose your crime</h2>
            <p className="text-mist">Both cards must be yours. The Forensic Scientist will see your choice.</p>
            <Choices title="Your key evidence" items={yourHand?.clues ?? []} picked={clue} onPick={setClue} />
            <Choices title="Your means" items={yourHand?.means ?? []} picked={means} onPick={setMeans} />
            <Button disabled={clue === null || means === null}
              onClick={() => send({ type: 'crime', clue: clue!, means: means! })}>Confirm secretly</Button>
          </Card> : <Card><p>Close your eyes while the murderer chooses the crime.</p></Card>)}
        {['evidence', 'presentation', 'reversal', 'over'].includes(view.phase) && <>
          <Card><h2 className="text-xl font-black">Scene</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">{view.tiles.map(({ tile, bullet }, i) =>
              <div key={tile.id} className="rounded-2xl bg-night-700 p-3">
                <h3 className="font-black">{tile.title}</h3>
                <div className="mt-2 flex flex-wrap gap-2">{tile.options.map((option, j) =>
                  <button key={option} disabled={role !== 'scientist' || view.phase !== 'evidence' ||
                    (view.round > 1 && i !== view.freshTile)}
                    onClick={() => send({ type: 'bullet', tile: i, option: j })}
                    className={`min-h-10 rounded-full px-3 py-2 text-sm ${bullet === j ? 'bg-sky text-night-950' : 'bg-night-800 text-mist'}`}>
                    {option}</button>)}</div>
              </div>)}</div>
          </Card>
          {view.phase === 'evidence' && role === 'scientist' &&
            <Button disabled={view.tiles.some((t) => t.bullet === null)} onClick={() => send({ type: 'next' })}>Begin presentations</Button>}
          {view.phase === 'presentation' && <Card>
            <p>Presenting: <strong>{view.players.find((p) => p.id === view.nextSpeaker)?.name}</strong></p>
            <p className="text-sm text-mist">Players speak in seating order. A solve attempt may interrupt.</p>
            {role === 'scientist' && <>
              {view.round < 3 && <label>Orange tile to replace at the end of this round
                <select className="ml-2 rounded-xl bg-night-700 p-2" value={discard}
                  onChange={(e) => setDiscard(Number(e.target.value))}>
                  {view.tiles.slice(2).map((t, i) => <option key={t.tile.id} value={i + 2}>{t.tile.title}</option>)}
                </select></label>}
              <Button onClick={() => send({ type: 'next', discard })}>Presentation done</Button>
            </>}
          </Card>}
          <Card><h2 className="text-xl font-black">Cards at the table</h2>
            {view.players.filter((p) => p.hand).map((p) => <div key={p.id} className="mt-3 rounded-2xl bg-night-700 p-3">
              <p className="font-bold">{p.name} {p.badge ? ' ·  badge available' : ''}</p>
              <p className="text-sm text-mist">Clues: {p.hand?.clues.join('  ·  ')}</p>
              <p className="text-sm text-mist">Means: {p.hand?.means.join('  ·  ')}</p>
            </div>)}
          </Card>
          {canGuess && <Card><h2 className="text-xl font-black">Let me solve the crime</h2>
            <p className="text-sm text-mist">One attempt. Pick both cards from the same other player.</p>
            <select className="mt-3 w-full rounded-xl bg-night-700 p-3" value={suspect}
              onChange={(e) => resetChoice(e.target.value)}>
              <option value="">Choose a player</option>
              {view.players.filter((p) => p.hand && p.id !== you.id && !p.absent).map((p) =>
                <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <Choices title="Key evidence" items={select?.hand?.clues ?? []} picked={clue} onPick={setClue} />
            <Choices title="Means" items={select?.hand?.means ?? []} picked={means} onPick={setMeans} />
            <Button disabled={!suspect || clue === null || means === null}
              onClick={() => confirm('Use your only solve attempt?') && send({ type: 'solve', player: suspect, clue: clue!, means: means! })}>
              Solve</Button>
          </Card>}
          {view.phase === 'reversal' && <Card><h2 className="text-xl font-black">One final guess</h2>
            <p>The crime was solved. The culprits can name the Witness to steal the win.</p>
            {['murderer', 'accomplice'].includes(role ?? '') && view.players.filter((p) =>
              p.id !== you.id && p.id !== view.suspects.find((id) => id !== you.id) &&
              p.hand && !p.absent).map((p) =>
              <Button key={p.id} tone="ghost" onClick={() => send({ type: 'reversal', player: p.id })}>{p.name}</Button>)}
          </Card>}
          {view.phase === 'over' && <Card>
            <h2 className="text-2xl font-black">{view.winner === 'investigators' ? 'Investigators win' :
              view.winner === 'murderer' ? 'Murderer wins' : 'Game ended without a winner'}</h2>
            {view.solution && <p>Crime: {view.solution.clue} + {view.solution.means}</p>}
            <p>{view.players.filter((p) => view.roles?.[p.id]).map((p) => `${p.name}: ${view.roles?.[p.id]}`).join(', ')}</p>
            {host && <Button onClick={() => send({ type: 'admin', action: { kind: 'lobby' } })}>Play again</Button>}
          </Card>}
        </>}
      </div>}
    </Screen>
  );
}

function Choices({ title, items, picked, onPick }: { title: string; items: string[]; picked: number | null; onPick: (n: number) => void }) {
  return <div className="my-4"><p className="mb-2 font-bold">{title}</p><div className="flex flex-wrap gap-2">
    {items.map((item, i) => <button key={item} onClick={() => onPick(i)}
      className={`min-h-10 rounded-full px-3 py-2 text-sm ${picked === i ? 'bg-sky text-night-950' : 'bg-night-700'}`}>{item}</button>)}
  </div></div>;
}

