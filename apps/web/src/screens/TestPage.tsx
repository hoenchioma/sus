// Test mode's way in (/test, not linked from anywhere): pick a game and get a test room. In it, the host menu has the
// test tools (dummy players, opening a dummy's phone, skipping ahead), and nothing played there is recorded in the stats.
import { useState } from 'react';
import { Button, Card, Screen } from '../components/ui';
import { familyLabel, gameName, type GameFamily } from '../config/games';
import { createRoom, formatClock, QuotaError, roomOptions } from '../lib/room';

const CHOICES: { id: string; label: string; options: { game?: GameFamily; skin?: string } }[] = [
  { id: 'mafia', label: familyLabel('mafia'), options: roomOptions('mafia') },
  // Polashi is a Bangla game, so its button has its Bangla name, as on the home screen.
  { id: 'polashi', label: gameName('polashi', 'bn'), options: { game: 'quest', skin: 'polashi' } },
  { id: 'avalon', label: gameName('avalon'), options: { game: 'quest', skin: 'avalon' } },
  { id: 'words', label: familyLabel('words'), options: roomOptions('words') },
  { id: 'grid', label: familyLabel('grid'), options: roomOptions('grid') },
  { id: 'deception', label: familyLabel('deception'), options: roomOptions('deception') },
  { id: 'clocktower', label: familyLabel('clocktower'), options: roomOptions('clocktower') },
];

export function TestPage() {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const start = async (choice: (typeof CHOICES)[number]) => {
    setBusy(choice.id);
    setError(null);
    try {
      location.assign(`/play/${await createRoom({ ...choice.options, test: true })}`);
    } catch (e) {
      setError(e instanceof QuotaError ? `Phone games are paused until ${formatClock(e.resetAt)}.` : 'Could not reach the server. Check your connection.');
      setBusy(null);
    }
  };

  return (
    <Screen>
      <div className="mt-[4vh] animate-rise">
        <h1 className="text-4xl font-black tracking-tight">
          🧪 Test mode<span className="text-mafia">.</span>
        </h1>
        <p className="mt-1 font-bangla text-lg font-bold text-mist">টেস্ট মোড</p>
        <Card className="mt-5">
          <p>
            Try a game with dummy players. Pick a game to make a <b>test room</b>; join it, then open the host menu: its test tools add dummies
            (they play on their own), open a dummy's phone in a new tab, skip a timer, finish a step, or jump ahead.
          </p>
          <p className="mt-2 font-bangla text-mist">
            ডামি খেলোয়াড়দের সঙ্গে খেলা পরখ করুন। খেলা বেছে টেস্ট রুম খুলুন, যোগ দিন, তারপর হোস্ট মেনুর টেস্ট টুলে ডামি যোগ করুন, ডামির ফোন খুলুন বা এগিয়ে যান।
          </p>
          <p className="mt-3 text-sm font-bold text-sun">Test rooms are never recorded in the game stats.</p>
          <p className="font-bangla text-sm font-bold text-sun">টেস্ট রুমের খেলা পরিসংখ্যানে যোগ হয় না।</p>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2 animate-rise [animation-delay:120ms]">
        {CHOICES.map((choice) => (
          <Button key={choice.id} tone="ghost" className="min-h-14 text-sm" disabled={busy !== null} onClick={() => start(choice)}>
            {busy === choice.id ? '…' : choice.label}
          </Button>
        ))}
      </div>
      {error && <p className="mt-3 text-sm font-bold text-mafia">{error}</p>}
      <Button tone="quiet" className="mt-6" onClick={() => location.assign('/')}>
        ← Sus
      </Button>
    </Screen>
  );
}
