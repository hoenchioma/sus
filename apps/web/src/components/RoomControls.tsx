// Room-level controls that every game's phone screens share: sending the room's link, rejoining by name, who is in
// the room (kick, ban and the banned list), leaving, the host's notices (phones asking back in, players offline), and
// what a phone that is out of the game, or banned, shows. Each game passes its own consequences in (`GameKind`).
import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { OutReason } from '@sus/engine';
import { answerRejoin, roomCommand, setRoomOptions, useRoomOptions } from '../lib/room';
import { Button, Card, Chip, Screen } from './ui';

type Lang = 'en' | 'bn';
export type GameKind = 'mafia' | 'quest' | 'words' | 'grid' | 'mystery';

/** Someone the host can kick or ban. */
export interface Person {
  id: string;
  name: string;
  connected: boolean;
  absent?: boolean;
  out?: OutReason;
  isHost?: boolean;
}

/** Where a leave happens, which decides what it means: in the lobby, playing in a game, out of it, or after it. */
export type Moment = 'lobby' | 'playing' | 'out' | 'over';

/** Where a kick or ban happens: in the lobby, during a game, or once it's over. */
export type Stage = 'lobby' | 'game' | 'over';

const COME_BACK_EN = "Come back with the room's link to watch; you'll be in the next game.";
const COME_BACK_BN = 'রুমের লিংক দিয়ে ফিরে এসে দেখতে পারবেন; পরের খেলায় আপনি থাকবেন।';
const NO_COMING_BACK_EN = "You can join again in the room's next game.";
const NO_COMING_BACK_BN = 'রুমের পরের খেলায় আবার যোগ দিতে পারবেন।';

const TEXT = {
  en: {
    share: '🔗 Share room link',
    copied: '✓ Link copied',
    shareText: 'Join the game',
    byName: 'Rejoin by name',
    byNameHint: 'Anyone whose phone lost the room can come back by typing the same name: from the same phone straight away, from another phone once you let them in.',
    joinHint: 'Already in this game? Type the same name to get back in.',
    wantsBack: (name: string) => `↩ ${name} wants back in from another phone`,
    wantsReplace: (name: string) => `📱 ${name} wants to switch to another phone`,
    replaceHint: (name: string) =>
      `${name} is in the game right now on their current phone. Allow it and that phone is signed out; the new one takes over their seat and role. Deny if this isn't ${name}.`,
    deny: 'Deny',
    letIn: 'Let in',
    replace: 'Switch phones',
    asking: (name: string) => `Asked the host to let you back in as ${name}…`,
    offlineTitle: (names: string[]) => `📵 ${names.join(', ')} ${names.length > 1 ? 'are' : 'is'} offline`,
    offlineBody: "The game waits for them, and they carry on when they're back. Or take them out of this game; they can come back for the next one.",
    removeFromGame: 'Remove from game',
    keepWaiting: 'Keep waiting',
    people: 'People in the room',
    kick: 'Kick',
    ban: 'Ban',
    cancel: 'Cancel',
    status: { offline: 'offline', kicked: 'out of this game', left: 'left', banned: 'banned', watching: 'watching' } as Record<OutReason | 'offline', string>,
    kickTitle: (name: string) => `Kick ${name}?`,
    banTitle: (name: string) => `Ban ${name}?`,
    kickLobby: "They leave the lobby. They can join again whenever they like.",
    kickGame: 'Kick: out of this game, can come back for the next one.',
    banBody: "Ban: can't come back to this room until you unban them.",
    banLobby: 'They leave the lobby.',
    banned: 'Banned',
    nobodyBanned: 'Nobody is banned.',
    unban: 'Unban',
    effect: {
      mafia: 'Their character dies, revealed as the house rules say.',
      quest: 'Their seat stays: their votes count as approve and their cards as Success.',
      words: 'They sit out the rest of this game; their score stays.',
      grid: "They watch the rest of this board and play the next one. If they lead a team, you pick its new leader; a guesser's votes stop counting.",
      mystery: 'Their character goes unplayed: its clues, even ones they already have, go to other players. They watch the rest of this story.',
    } as Record<GameKind, string>,
    leave: '🚪 Leave',
    leaveTitle: 'Leave?',
    leaveButton: 'Leave',
    stay: 'Stay',
    newHost: 'Who should be the new host?',
    leaveText: {
      lobby: "You leave the lobby. You can join again with the room's link.",
      over: "You leave the room. You can join again with the room's link.",
      out: `You leave the room. ${COME_BACK_EN}`,
      playing: {
        mafia: `Your character dies and you're out of this game. ${COME_BACK_EN}`,
        quest: `You're out of this game: your votes count as approve and your cards as Success. ${COME_BACK_EN}`,
        words: `You sit out the rest of this game; your score stays. ${COME_BACK_EN}`,
        grid: `You're out of this board and watch the rest of it. If you lead a team, the host picks its new leader; your votes stop counting. ${COME_BACK_EN}`,
        mystery: `You're out of this story: your character goes unplayed, and its clues go to others. ${COME_BACK_EN}`,
      } as Record<GameKind, string>,
    },
    outTitle: {
      kicked: 'The host took you out of this game',
      left: 'You left this game',
      banned: 'The host banned you',
      watching: 'This game started before you joined',
    } as Record<OutReason, string>,
    outBody: "You're watching it. You'll be in the next game.",
    bannedTitle: "You can't join this room",
    bannedBody: 'The host has banned you from this room.',
    home: 'Home',
  },
  bn: {
    share: '🔗 রুমের লিংক পাঠান',
    copied: '✓ লিংক কপি হয়েছে',
    shareText: 'খেলায় যোগ দিন',
    byName: 'নাম দিয়ে ফেরা',
    byNameHint: 'কারও ফোন রুম হারালে একই নাম লিখে ফিরতে পারবেন: একই ফোন থেকে সঙ্গে সঙ্গে, অন্য ফোন থেকে আপনি ঢুকতে দিলে।',
    joinHint: 'আগেই এই খেলায় আছেন? ফিরতে একই নাম লিখুন।',
    wantsBack: (name: string) => `↩ ${name} অন্য ফোন থেকে ফিরতে চান`,
    wantsReplace: (name: string) => `📱 ${name} অন্য ফোনে যেতে চান`,
    replaceHint: (name: string) =>
      `${name} এখন তাঁর ফোনে খেলায় আছেন। অনুমতি দিলে সেই ফোন বেরিয়ে যাবে, নতুন ফোন তাঁর জায়গা ও চরিত্র পাবে। এটা ${name} না হলে না বলুন।`,
    deny: 'না',
    letIn: 'ঢুকতে দিন',
    replace: 'ফোন বদলান',
    asking: (name: string) => `${name} হিসেবে ফিরতে হোস্টের অনুমতি চাওয়া হয়েছে…`,
    offlineTitle: (names: string[]) => `📵 ${names.join(', ')} অফলাইন`,
    offlineBody: 'খেলা তাঁদের জন্য অপেক্ষা করবে, ফিরলে তাঁরা আবার খেলবেন। অথবা এই খেলা থেকে বাদ দিন; পরের খেলায় ফিরতে পারবেন।',
    removeFromGame: 'খেলা থেকে বাদ দিন',
    keepWaiting: 'অপেক্ষা করুন',
    people: 'রুমে যাঁরা আছেন',
    kick: 'বাদ দিন',
    ban: 'নিষিদ্ধ করুন',
    cancel: 'থাক',
    status: { offline: 'অফলাইন', kicked: 'এই খেলার বাইরে', left: 'চলে গেছেন', banned: 'নিষিদ্ধ', watching: 'দেখছেন' } as Record<OutReason | 'offline', string>,
    kickTitle: (name: string) => `${name}-কে বাদ দেবেন?`,
    banTitle: (name: string) => `${name}-কে নিষিদ্ধ করবেন?`,
    kickLobby: 'তিনি লবি থেকে বেরিয়ে যাবেন। যখন খুশি আবার যোগ দিতে পারবেন।',
    kickGame: 'বাদ: এই খেলার বাইরে, পরের খেলায় ফিরতে পারবেন।',
    banBody: 'নিষিদ্ধ: আপনি নিষেধ না তোলা পর্যন্ত এই রুমে আর ফিরতে পারবেন না।',
    banLobby: 'তিনি লবি থেকে বেরিয়ে যাবেন।',
    banned: 'নিষিদ্ধ',
    nobodyBanned: 'কেউ নিষিদ্ধ নন।',
    unban: 'নিষেধ তুলুন',
    effect: {
      mafia: 'তাঁর চরিত্র মারা যাবে, ঘরের নিয়ম অনুযায়ী প্রকাশ হবে।',
      quest: 'তাঁর আসন থাকবে: তাঁর ভোট সমর্থন আর তাঁর কার্ড সফল হিসেবে গোনা হবে।',
      words: 'এই খেলার বাকিটা তিনি বসে থাকবেন; তাঁর পয়েন্ট থেকে যাবে।',
      grid: 'এই ছকের বাকিটা তিনি দেখবেন, পরের ছকে খেলবেন। দলনেতা হলে আপনি দলের নতুন দলনেতা বাছবেন; আন্দাজকারী হলে তাঁর ভোট আর গোনা হবে না।',
      mystery: 'তাঁর চরিত্র আর কেউ খেলবেন না: তার সূত্রগুলো, আগে পাওয়াগুলোও, অন্যদের কাছে যাবে। গল্পের বাকিটা তিনি দেখবেন।',
    } as Record<GameKind, string>,
    leave: '🚪 বেরিয়ে যান',
    leaveTitle: 'বেরিয়ে যাবেন?',
    leaveButton: 'বেরিয়ে যান',
    stay: 'থাকুন',
    newHost: 'নতুন হোস্ট কে হবেন?',
    leaveText: {
      lobby: 'আপনি লবি থেকে বেরিয়ে যাবেন। রুমের লিংক দিয়ে আবার যোগ দিতে পারবেন।',
      over: 'আপনি রুম থেকে বেরিয়ে যাবেন। রুমের লিংক দিয়ে আবার যোগ দিতে পারবেন।',
      out: `আপনি রুম থেকে বেরিয়ে যাবেন। ${COME_BACK_BN}`,
      playing: {
        mafia: `আপনার চরিত্র মারা যাবে, আপনি এই খেলার বাইরে। ${COME_BACK_BN}`,
        quest: `আপনি এই খেলার বাইরে: আপনার ভোট সমর্থন আর কার্ড সফল হিসেবে গোনা হবে। ${COME_BACK_BN}`,
        words: `এই খেলার বাকিটা আপনি বসে থাকবেন; আপনার পয়েন্ট থেকে যাবে। ${COME_BACK_BN}`,
        grid: `আপনি এই ছকের বাইরে, বাকিটা দেখবেন। দলনেতা হলে হোস্ট দলের নতুন দলনেতা বাছবেন; আপনার ভোট আর গোনা হবে না। ${COME_BACK_BN}`,
        mystery: `আপনি এই গল্পের বাইরে: আপনার চরিত্র আর কেউ খেলবেন না, তার সূত্রগুলো অন্যদের কাছে যাবে। ${COME_BACK_BN}`,
      } as Record<GameKind, string>,
    },
    outTitle: {
      kicked: 'হোস্ট আপনাকে এই খেলা থেকে বাদ দিয়েছেন',
      left: 'আপনি এই খেলা ছেড়ে গেছেন',
      banned: 'হোস্ট আপনাকে নিষিদ্ধ করেছেন',
      watching: 'আপনি যোগ দেওয়ার আগে খেলা শুরু হয়ে গেছে',
    } as Record<OutReason, string>,
    outBody: 'আপনি খেলাটি দেখছেন। পরের খেলায় আপনি থাকবেন।',
    bannedTitle: 'আপনি এই রুমে যোগ দিতে পারবেন না',
    bannedBody: 'হোস্ট আপনাকে এই রুম থেকে নিষিদ্ধ করেছেন।',
    home: 'হোম',
  },
};

const font = (lang: Lang) => (lang === 'bn' ? 'font-bangla' : '');

/** Opens the phone's share sheet with the room's link (to send in a chat), or copies it where there's no share sheet. */
export function ShareRoomLink({ code, lang = 'en', className = '' }: { code: string; lang?: Lang; className?: string }) {
  const t = TEXT[lang];
  const [copied, setCopied] = useState(false);
  const url = `${location.origin}/play/${code}`;
  const copy = () => {
    // Without a clipboard (plain http on a local network), show the link to copy by hand.
    if (!navigator.clipboard) return void prompt('', url);
    navigator.clipboard.writeText(url).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
      () => prompt('', url),
    );
  };
  return (
    <Button
      tone="ghost"
      className={className}
      onClick={() => {
        // A share sheet the person closes is fine; one that can't open falls back to copying.
        if (navigator.share) navigator.share({ title: 'Sus', text: `${t.shareText}: ${code}`, url }).catch((e: unknown) => e instanceof DOMException && e.name === 'AbortError' ? undefined : copy());
        else copy();
      }}
    >
      {copied ? t.copied : t.share}
    </Button>
  );
}

/** The host's switch for rejoining by name (see the server's join handling). */
export function RejoinByNameToggle({ lang = 'en' }: { lang?: Lang }) {
  const t = TEXT[lang];
  const { rejoinByName } = useRoomOptions();
  return (
    <label className="flex items-start gap-3 rounded-2xl bg-night-700/60 p-3">
      <input type="checkbox" className="mt-1 h-5 w-5 shrink-0" checked={rejoinByName} onChange={(e) => setRoomOptions({ rejoinByName: e.target.checked })} />
      <span>
        <span className="block font-bold">{t.byName}</span>
        <span className="block text-sm text-mist">{t.byNameHint}</span>
      </span>
    </label>
  );
}

/** Both, for a host menu. */
export function HostRoomControls({ code, lang = 'en' }: { code: string; lang?: Lang }) {
  return (
    <div className="flex flex-col gap-2">
      <ShareRoomLink code={code} lang={lang} />
      <RejoinByNameToggle lang={lang} />
    </div>
  );
}

/** Under the name box on the join screen: there are no codes; a name brings you back. */
export function JoinNameHint({ lang = 'en' }: { lang?: Lang }) {
  return <p className={`text-center text-sm text-mist ${font(lang)}`}>{TEXT[lang].joinHint}</p>;
}

/** A question over the whole screen, with Cancel and a confirm button. */
export function Confirm({
  title,
  children,
  confirm,
  tone = 'danger',
  cancel,
  onConfirm,
  onCancel,
  lang = 'en',
}: {
  title: string;
  children?: ReactNode;
  confirm: string;
  tone?: 'danger' | 'primary';
  cancel: string;
  onConfirm: () => void;
  onCancel: () => void;
  lang?: Lang;
}) {
  // Straight into the page's body: inside an animated sheet or card, `fixed` would be relative to that, not the screen.
  return createPortal(
    <div className={`fixed inset-0 z-[60] flex items-center justify-center bg-night-950/80 p-4 backdrop-blur-sm ${font(lang)}`} role="alertdialog" aria-modal aria-label={title}>
      <Card className="w-full max-w-sm !bg-none !bg-night-800 animate-rise">
        <div className="text-xl font-black leading-tight">{title}</div>
        <div className="mt-2 flex flex-col gap-2 text-mist">{children}</div>
        <div className="mt-5 flex gap-2">
          <Button tone="ghost" className="flex-1" onClick={onCancel}>
            {cancel}
          </Button>
          <Button tone={tone} className="flex-1" onClick={onConfirm}>
            {confirm}
          </Button>
        </div>
      </Card>
    </div>,
    document.body,
  );
}

type PeopleAction = { kind: 'kick' | 'ban' | 'unban'; player: string };

/**
 * Kick and ban, each behind a confirmation that says what it means here: `ask` opens it, `dialog` shows it. For the
 * lobby's ✕ buttons and the host menu's list alike.
 */
export function usePeopleActions({ game, stage, lang = 'en', admin }: { game: GameKind; stage: Stage; lang?: Lang; admin: (action: PeopleAction) => void }) {
  const t = TEXT[lang];
  const [asking, setAsking] = useState<{ kind: 'kick' | 'ban'; person: Person } | null>(null);
  const close = () => setAsking(null);
  let dialog: ReactNode = null;
  if (asking) {
    const { kind, person } = asking;
    // What happens to their part in the game, if they are playing in it.
    const effect = stage === 'game' && !person.absent ? t.effect[game] : null;
    dialog = (
      <Confirm
        lang={lang}
        title={kind === 'kick' ? t.kickTitle(person.name) : t.banTitle(person.name)}
        confirm={kind === 'kick' ? t.kick : t.ban}
        cancel={t.cancel}
        onCancel={close}
        onConfirm={() => {
          admin({ kind, player: person.id });
          close();
        }}
      >
        {kind === 'kick' ? <p className="font-bold text-ink">{stage === 'lobby' ? t.kickLobby : t.kickGame}</p> : <p className="font-bold text-ink">{t.banBody}</p>}
        {kind === 'ban' && stage === 'lobby' && <p>{t.banLobby}</p>}
        {effect && <p>{effect}</p>}
      </Confirm>
    );
  }
  return { ask: (kind: 'kick' | 'ban', person: Person) => setAsking({ kind, person }), dialog };
}

/**
 * For the host menu: everyone else in the room with Kick and Ban, and the banned list with Unban. In a game a kick
 * takes them out of it; in the lobby, out of the lobby. Once a game is over there's no Kick (everyone still here is
 * in the next lobby anyway, where a kick works), only Ban.
 */
export function PeopleControls({
  people,
  you,
  game,
  stage,
  lang = 'en',
  admin,
}: {
  people: Person[];
  you: string;
  game: GameKind;
  stage: Stage;
  lang?: Lang;
  admin: (action: PeopleAction) => void;
}) {
  const t = TEXT[lang];
  const { banned = [] } = useRoomOptions();
  const { ask, dialog } = usePeopleActions({ game, stage, lang, admin });
  const others = people.filter((p) => p.id !== you);
  return (
    <div className={`flex flex-col gap-3 ${font(lang)}`}>
      {others.length > 0 && (
        <div>
          <div className="mb-1 text-xs font-black uppercase tracking-widest text-haze">{t.people}</div>
          <ul className="flex flex-col gap-1.5">
            {others.map((p) => {
              const status = p.absent && p.out ? t.status[p.out] : !p.connected ? t.status.offline : null;
              return (
                <li key={p.id} className="flex items-center gap-2 rounded-2xl bg-night-700/60 py-1.5 pl-3 pr-1.5">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${p.connected ? 'bg-village' : 'bg-haze'}`} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">
                      {p.name}
                      {p.isHost && ' 👑'}
                    </span>
                    {status && <span className="block truncate text-xs text-mist">{status}</span>}
                  </span>
                  {/* Nothing more to do to someone banned; someone already out of this game can still be banned. */}
                  {!p.isHost && p.out !== 'banned' && (
                    <>
                      {(stage === 'lobby' || (stage === 'game' && !p.absent)) && (
                        <Button tone="ghost" className="min-h-9 px-3 text-sm" onClick={() => ask('kick', p)}>
                          {t.kick}
                        </Button>
                      )}
                      <Button tone="ghost" className="min-h-9 px-3 text-sm text-mafia" onClick={() => ask('ban', p)}>
                        {t.ban}
                      </Button>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <div>
        <div className="mb-1 text-xs font-black uppercase tracking-widest text-haze">⛔ {t.banned}</div>
        {banned.length ? (
          <ul className="flex flex-col gap-1.5">
            {banned.map((b) => (
              <li key={b.id} className="flex items-center gap-2 rounded-2xl bg-night-700/60 py-1.5 pl-3 pr-1.5">
                <span className="min-w-0 flex-1 truncate font-bold text-mist line-through decoration-mafia/70">{b.name}</span>
                <Button tone="ghost" className="min-h-9 px-3 text-sm" onClick={() => admin({ kind: 'unban', player: b.id })}>
                  {t.unban}
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-mist">{t.nobodyBanned}</p>
        )}
      </div>
      {dialog}
    </div>
  );
}

/**
 * Leave, easy to find, behind a confirmation that says what leaving means for this game at this moment. A host who
 * leaves picks who takes over. On confirm the phone forgets the room and goes home.
 */
export function LeaveButton({
  code,
  game,
  moment,
  isHost,
  others,
  lang = 'en',
  onLeave,
  className = '',
}: {
  code: string;
  game: GameKind;
  moment: Moment;
  isHost: boolean;
  /** Who could take over as host. */
  others: { id: string; name: string }[];
  lang?: Lang;
  onLeave: (successor?: string) => void;
  className?: string;
}) {
  const t = TEXT[lang];
  const [open, setOpen] = useState(false);
  const [successor, setSuccessor] = useState<string | null>(null);
  // Coming back to watch is by name (the seat gets a new token when they leave), so without rejoin by name, don't promise it.
  const { rejoinByName } = useRoomOptions();
  const full = moment === 'playing' ? t.leaveText.playing[game] : t.leaveText[moment];
  const text = rejoinByName ? full : full.replace(lang === 'bn' ? COME_BACK_BN : COME_BACK_EN, lang === 'bn' ? NO_COMING_BACK_BN : NO_COMING_BACK_EN).trim();
  return (
    <>
      <Button tone="ghost" className={`w-full !text-mafia ${className}`} onClick={() => setOpen(true)}>
        {t.leave}
      </Button>
      {open && (
        <Confirm
          lang={lang}
          title={t.leaveTitle}
          confirm={t.leaveButton}
          cancel={t.stay}
          onCancel={() => setOpen(false)}
          onConfirm={() => {
            onLeave(successor ?? undefined);
            try {
              localStorage.removeItem(`sus.token.${code}`);
            } catch {
              // Nothing to clean up.
            }
            setTimeout(() => location.assign('/'), 150);
          }}
        >
          <p className="font-bold text-ink">{text}</p>
          {isHost && others.length > 0 && (
            <>
              <p className="mt-1 text-sm">{t.newHost}</p>
              <div className="flex flex-wrap gap-1.5">
                {others.map((p) => (
                  <Chip key={p.id} active={successor === p.id} onClick={() => setSuccessor(p.id)}>
                    {p.name}
                  </Chip>
                ))}
              </div>
            </>
          )}
        </Confirm>
      )}
    </>
  );
}

/** What a phone shows while it is out of the game being played: why, and that it's in the next one. */
export function OutOfGame({ reason, lang = 'en', children }: { reason: OutReason; lang?: Lang; children?: ReactNode }) {
  const t = TEXT[lang];
  return (
    <div className={`flex flex-col gap-3 animate-rise ${font(lang)}`}>
      <Card className="text-center">
        <div className="text-5xl">{reason === 'watching' ? '👀' : reason === 'banned' ? '⛔' : '🪑'}</div>
        <h2 className="mt-2 text-2xl font-black leading-tight">{t.outTitle[reason]}</h2>
        <p className="mt-2 font-bold text-mist">{t.outBody}</p>
      </Card>
      {children}
    </div>
  );
}

/** For a phone the host banned. */
export function BannedScreen({ lang = 'en' }: { lang?: Lang }) {
  const t = TEXT[lang];
  return (
    <Screen className={`items-center justify-center text-center ${font(lang)}`}>
      <div className="text-6xl">⛔</div>
      <h1 className="mt-3 text-3xl font-black">{t.bannedTitle}</h1>
      <p className="mt-2 text-mist">{t.bannedBody}</p>
      <Button className="mt-6" onClick={() => location.assign('/')}>
        {t.home}
      </Button>
    </Screen>
  );
}

/** How long a phone has to be offline before the host hears about it: a reload or a quick hiccup isn't news. */
const OFFLINE_NOTICE_AFTER_MS = 5_000;

/** Ticks once a second while `on`, for notices that wait out a delay. */
function useNow(on: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!on) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [on]);
  return now;
}

/**
 * For the host: in-game players whose phones went offline, with Remove from game and Keep waiting. Keep waiting
 * puts the notice away; a player who drops again later brings it back.
 */
function OfflineNotice({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const { offline = [], clockOffset = 0 } = useRoomOptions();
  const [dismissed, setDismissed] = useState<string[]>([]);
  const now = useNow(offline.length > 0) + clockOffset;
  const key = (p: { id: string; since: number }) => `${p.id}:${p.since}`;
  const shown = offline.filter((p) => !dismissed.includes(key(p)) && now - p.since >= OFFLINE_NOTICE_AFTER_MS);
  if (!shown.length) return null;
  return (
    <div className={`rounded-2xl bg-night-700 p-3 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.9)] ring-1 ring-sun/50 animate-rise ${font(lang)}`} role="status">
      <p className="font-black">{t.offlineTitle(shown.map((p) => p.name))}</p>
      <p className="mt-1 text-sm text-mist">{t.offlineBody}</p>
      <ul className="mt-2 flex flex-col gap-2">
        {shown.map((p) => (
          <li key={key(p)} className="flex flex-wrap items-center gap-2">
            {shown.length > 1 && <span className="w-full truncate text-sm font-bold">{p.name}</span>}
            <Button tone="ghost" className="min-h-10 flex-1 text-sm" onClick={() => setDismissed((d) => [...d, key(p)])}>
              {t.keepWaiting}
            </Button>
            <Button tone="danger" className="min-h-10 flex-1 text-sm" onClick={() => roomCommand({ type: 'admin', action: { kind: 'kick', player: p.id } })}>
              {t.removeFromGame}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The host's notices over any game's screen: phones asking to be let back into a seat from another phone (rejoin by
 * name), each with Let in and Deny, and in-game players who went offline. For a phone that asked, a note that the
 * host is deciding.
 */
export function RoomNotices() {
  const { requests, asking, lang = 'en' } = useRoomOptions();
  const both = (en: string, bn: string) => (lang === 'bn' ? bn : en === bn ? en : `${en} · ${bn}`);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-50 mx-auto flex w-full max-w-lg flex-col gap-2 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] [&>*]:pointer-events-auto">
      {requests?.map((r) => (
        <div key={r.id} className={`rounded-2xl bg-night-700 p-3 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.9)] ring-1 animate-rise ${r.replace ? 'ring-sun/60' : 'ring-sky/40'}`}>
          {r.replace ? (
            <>
              <p className="font-bold">{TEXT.en.wantsReplace(r.name)}</p>
              <p className="text-sm text-mist">{TEXT.en.replaceHint(r.name)}</p>
              <p className="font-bangla text-sm text-mist">{TEXT.bn.wantsReplace(r.name)}</p>
              <p className="font-bangla text-sm text-mist">{TEXT.bn.replaceHint(r.name)}</p>
            </>
          ) : (
            <>
              <p className="font-bold">{TEXT.en.wantsBack(r.name)}</p>
              <p className="font-bangla text-sm text-mist">{TEXT.bn.wantsBack(r.name)}</p>
            </>
          )}
          <div className="mt-2 flex gap-2">
            <Button tone="ghost" className="min-h-10 flex-1" onClick={() => answerRejoin(r.id, false)}>
              {both(TEXT.en.deny, TEXT.bn.deny)}
            </Button>
            <Button className="min-h-10 flex-1" onClick={() => answerRejoin(r.id, true)}>
              {r.replace ? both(TEXT.en.replace, TEXT.bn.replace) : both(TEXT.en.letIn, TEXT.bn.letIn)}
            </Button>
          </div>
        </div>
      ))}
      <OfflineNotice lang={lang} />
      {asking && (
        <div className="rounded-2xl bg-night-700 p-3 text-center shadow-[0_10px_30px_-10px_rgba(0,0,0,0.9)] ring-1 ring-sun/40">
          <p className="font-bold">{TEXT.en.asking(asking)}</p>
          <p className="font-bangla text-sm text-mist">{TEXT.bn.asking(asking)}</p>
        </div>
      )}
    </div>
  );
}
