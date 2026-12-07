// The host's test tools in a test room (made at /test, never recorded in the stats): dummy players, opening a dummy's
// phone, and skipping ahead. Every game's host menu shows it; it shows nothing anywhere else, since only a test room's
// host gets these options from the server. Nothing here knows the game: the jump points come from the game's bot.
import { playingDummy, testCommand, useRoomOptions } from '../lib/room';
import { Button, Chip } from './ui';

type Lang = 'en' | 'bn';

const bnDigits = (n: number) => String(n).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]!);

const TEXT = {
  en: {
    title: '🧪 Test tools',
    note: 'Test room only · not recorded in the stats',
    dummies: (n: number, max: number) => `Dummies: ${n} of ${max}`,
    add: (n: number) => `+${n}`,
    addHint: 'Dummies join in the lobby, and play on their own.',
    removeAll: 'Remove all dummies',
    remove: 'Remove',
    openPhone: 'Open phone ↗',
    plays: 'plays on its own',
    held: 'its phone is open',
    out: 'out of this game',
    skipTimer: '⏭ Skip timer',
    finishStep: '✅ Finish this step',
    finishHint: 'Every dummy who owes a move makes it now.',
    jump: 'Jump to…',
    jumpHint: 'Everyone, you too, makes random moves until then.',
    nothingAhead: 'Start the game to jump ahead.',
    noBots: "This game's dummies don't play on their own yet.",
    reached: (t: string, n: number) => `Reached ${t} (${n} steps).`,
    stopped: (t: string, n: number) => `Stopped after ${n} steps before reaching ${t}.`,
  },
  bn: {
    title: '🧪 টেস্ট টুল',
    note: 'শুধু টেস্ট রুমে · পরিসংখ্যানে যোগ হয় না',
    dummies: (n: number, max: number) => `ডামি: ${bnDigits(n)} / ${bnDigits(max)}`,
    add: (n: number) => `+${bnDigits(n)}`,
    addHint: 'ডামিরা লবিতে যোগ দেয়, আর নিজে নিজে খেলে।',
    removeAll: 'সব ডামি সরান',
    remove: 'সরান',
    openPhone: 'ফোন খুলুন ↗',
    plays: 'নিজে খেলছে',
    held: 'ফোন খোলা আছে',
    out: 'এই খেলার বাইরে',
    skipTimer: '⏭ টাইমার শেষ করুন',
    finishStep: '✅ এই ধাপ শেষ করুন',
    finishHint: 'যে ডামিদের চাল বাকি, তারা এখনই দেবে।',
    jump: 'এগিয়ে যান…',
    jumpHint: 'ততক্ষণ সবাই (আপনিও) এলোমেলো চাল দেবে।',
    nothingAhead: 'এগিয়ে যেতে খেলা শুরু করুন।',
    noBots: 'এই খেলার ডামিরা এখনো নিজে খেলে না।',
    reached: (t: string, n: number) => `${t}-এ পৌঁছানো গেছে (${bnDigits(n)} ধাপ)।`,
    stopped: (t: string, n: number) => `${bnDigits(n)} ধাপ পরে থেমে গেছে, ${t}-এ পৌঁছানো যায়নি।`,
  },
};

/** A bot's label may come in both languages as "English · বাংলা": show the one for this phone. */
function labelIn(label: string, lang: Lang) {
  const parts = label.split(' · ');
  return parts.length === 2 ? parts[lang === 'bn' ? 1 : 0]! : label;
}

/** The room code from the address (`/play/CODE`), for the links that open a dummy's phone. */
const roomCode = () => /\/play\/([A-Za-z]{4})/.exec(location.pathname)?.[1]?.toUpperCase() ?? '';

export function TestControls({ lang = 'en', className = '' }: { lang?: Lang; className?: string }) {
  const { test, testResult } = useRoomOptions();
  if (!test?.dummies) return null;
  const t = TEXT[lang];
  const { dummies, targets = [], lobby = false, max = 15, bots = true } = test;
  const room = roomCode();
  const roomLeft = max - dummies.length;

  return (
    <section className={`${className} rounded-2xl border-2 border-dashed border-sun/60 bg-night-800/70 p-3 ${lang === 'bn' ? 'font-bangla' : ''}`} aria-label={t.title}>
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="font-black text-sun">{t.title}</h3>
        <span className="text-right text-xs font-bold text-haze">{t.note}</span>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-sm font-bold">{t.dummies(dummies.length, max)}</span>
        {lobby && (
          <div className="flex gap-1">
            {[1, 3, 5].map((n) => (
              <Chip key={n} disabled={roomLeft < 1} onClick={() => testCommand({ kind: 'addDummies', count: n })}>
                {t.add(n)}
              </Chip>
            ))}
          </div>
        )}
      </div>
      {lobby && <p className="mt-1 text-xs text-mist">{t.addHint}</p>}

      {dummies.length > 0 && (
        <ul className="mt-2 flex flex-col divide-y divide-white/5">
          {dummies.map((d) => (
            <li key={d.id} className="flex items-center gap-2 py-1.5">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold">{d.name}</span>
                <span className="block text-xs text-mist">{d.absent ? t.out : d.held ? t.held : t.plays}</span>
              </span>
              <a
                className="rounded-full bg-night-600/60 px-3 py-2 text-xs font-bold text-sky"
                href={`/play/${room}#as=${encodeURIComponent(d.token)}`}
                target="_blank"
                rel="noopener"
              >
                {t.openPhone}
              </a>
              {lobby && (
                <button className="rounded-full px-2 py-2 text-xs font-bold text-mist" aria-label={`${t.remove} ${d.name}`} onClick={() => testCommand({ kind: 'removeDummy', player: d.id })}>
                  ✕
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {lobby && dummies.length > 0 && (
        <Button tone="quiet" className="min-h-10 w-full text-sm" onClick={() => testCommand({ kind: 'removeDummies' })}>
          {t.removeAll}
        </Button>
      )}

      {!bots ? (
        <p className="mt-3 text-sm text-mist">{t.noBots}</p>
      ) : lobby ? (
        <p className="mt-3 text-sm text-mist">{t.nothingAhead}</p>
      ) : (
        <>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button tone="ghost" className="min-h-11 text-sm" onClick={() => testCommand({ kind: 'skipTimer' })}>
              {t.skipTimer}
            </Button>
            <Button tone="ghost" className="min-h-11 text-sm" onClick={() => testCommand({ kind: 'finishStep' })}>
              {t.finishStep}
            </Button>
          </div>
          <p className="mt-1 text-xs text-mist">{t.finishHint}</p>
          {targets.length > 0 && (
            <div className="mt-3">
              <div className="text-xs font-black uppercase tracking-widest text-haze">{t.jump}</div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {targets.map((target) => (
                  <Chip key={target.id} onClick={() => testCommand({ kind: 'jump', target: target.id })}>
                    {labelIn(target.label, lang)}
                  </Chip>
                ))}
              </div>
              <p className="mt-1 text-xs text-mist">{t.jumpHint}</p>
            </div>
          )}
        </>
      )}
      {testResult && (
        <p className={`mt-2 text-sm font-bold ${testResult.reached ? 'text-sky' : 'text-mafia'}`} role="status">
          {(testResult.reached ? t.reached : t.stopped)(labelIn(testResult.target, lang), testResult.steps)}
        </p>
      )}
    </section>
  );
}

/** A small tag on a dummy's phone opened from the test tools, so it isn't mistaken for the tester's own. */
export function DummyPhoneTag() {
  const { test } = useRoomOptions();
  if (!playingDummy || !test) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-2 z-40 flex justify-center">
      <span className="rounded-full bg-night-700/90 px-3 py-1 text-xs font-bold text-sun ring-1 ring-sun/50">🧪 Dummy's phone · ডামির ফোন</span>
    </div>
  );
}
