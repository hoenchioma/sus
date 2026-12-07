// Room-level controls that every game's lobby and host menu share: sending the room's link, and the rejoin-by-name option.
import { useState } from 'react';
import { answerRejoin, setRoomOptions, useRoomOptions } from '../lib/room';
import { Button } from './ui';

type Lang = 'en' | 'bn';

const TEXT = {
  en: {
    share: '🔗 Share room link',
    copied: '✓ Link copied',
    shareText: 'Join the game',
    byName: 'Rejoin by name',
    byNameHint: "Anyone who drops out can come back by typing the same name, no code needed. A name that someone here is using is refused.",
  },
  bn: {
    share: '🔗 রুমের লিংক পাঠান',
    copied: '✓ লিংক কপি হয়েছে',
    shareText: 'খেলায় যোগ দিন',
    byName: 'নাম দিয়ে ফেরা',
    byNameHint: 'কেউ বেরিয়ে গেলে একই নাম লিখে ফিরতে পারবেন, কোড লাগবে না। কেউ এখন খেলায় থাকলে তাঁর নাম নেওয়া যাবে না।',
  },
};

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

/**
 * For the host: phones asking to be let back into a seat from another phone (rejoin by name), each with Allow and
 * Deny; and for a phone that asked, a note that the host is deciding. Shown over any game's screen.
 */
export function RejoinPrompts() {
  const { requests, asking } = useRoomOptions();
  if (!requests?.length && !asking) return null;
  return (
    <div className="fixed inset-x-0 top-0 z-50 mx-auto flex w-full max-w-lg flex-col gap-2 p-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
      {requests?.map((r) => (
        <div key={r.id} className="rounded-2xl bg-night-700 p-3 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.9)] ring-1 ring-sky/40 animate-rise">
          <p className="font-bold">↩ {r.name} wants back in from another phone</p>
          <p className="font-bangla text-sm text-mist">{r.name} অন্য ফোন থেকে ফিরতে চান</p>
          <div className="mt-2 flex gap-2">
            <Button tone="ghost" className="min-h-10 flex-1" onClick={() => answerRejoin(r.id, false)}>
              Deny · না
            </Button>
            <Button className="min-h-10 flex-1" onClick={() => answerRejoin(r.id, true)}>
              Let in · ঢুকতে দিন
            </Button>
          </div>
        </div>
      ))}
      {asking && (
        <div className="rounded-2xl bg-night-700 p-3 text-center shadow-[0_10px_30px_-10px_rgba(0,0,0,0.9)] ring-1 ring-sun/40">
          <p className="font-bold">Asked the host to let you back in as {asking}…</p>
          <p className="font-bangla text-sm text-mist">{asking} হিসেবে ফিরতে হোস্টের অনুমতি চাওয়া হয়েছে…</p>
        </div>
      )}
    </div>
  );
}
