// Room-level controls that every game's lobby and host menu share: sending the room's link, and the rejoin-by-name option.
import { useState } from 'react';
import { setRoomOptions, useRoomOptions } from '../lib/room';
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
  const copy = () =>
    navigator.clipboard?.writeText(url).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
      () => prompt('', url),
    );
  return (
    <Button
      tone="ghost"
      className={className}
      onClick={() => {
        if (navigator.share) navigator.share({ title: 'Sus', text: `${t.shareText}: ${code}`, url }).catch(() => undefined);
        else void copy();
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
