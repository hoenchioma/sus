import type { Speaker } from '../lib/audio';

type Lang = 'en' | 'bn';

const TEXT = {
  en: { sound: 'Sound', tap: 'Tap to turn on sound' },
  bn: { sound: 'শব্দ', tap: 'শব্দ চালু করতে ট্যাপ করুন' },
} as const;

/** The host's 🔊/🔇 toggle, shown while their phone is the room's speaker (no TV connected). */
export function SoundToggle({ speaker, lang = 'en' }: { speaker: Speaker; lang?: Lang }) {
  return (
    <button
      type="button"
      aria-label={TEXT[lang].sound}
      aria-pressed={speaker.on}
      className={`h-10 rounded-full px-3 text-sm font-bold ${speaker.on ? 'bg-sky text-night-950' : 'bg-night-700'}`}
      onClick={() => speaker.setOn(!speaker.on)}
    >
      {speaker.on ? '🔊' : '🔇'}
    </button>
  );
}

/**
 * Shown on the speaker phone when a cue arrived before the browser allowed sound (no tap since the page opened). A tap
 * anywhere turns it on and plays what was missed; this is just the reminder, so it stays out of the way.
 */
export function SoundPrompt({ speaker, lang = 'en', dim = false }: { speaker: Speaker; lang?: Lang; dim?: boolean }) {
  if (!speaker.blocked) return null;
  return (
    <button
      type="button"
      className={`fixed inset-x-0 top-[max(0.75rem,env(safe-area-inset-top))] z-50 mx-auto w-fit rounded-full px-4 py-2 text-sm font-black shadow-lg animate-rise ${
        dim ? 'bg-night-800 text-white/40' : 'bg-sun text-night-950'
      } ${lang === 'bn' ? 'font-bangla' : ''}`}
    >
      🔈 {TEXT[lang].tap}
    </button>
  );
}
