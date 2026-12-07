import { useCallback, useEffect, useRef, useState } from 'react';
import type { PromptKey } from '@sus/engine';
import type { Skin } from '../skins';
import { promptName } from './describe';

declare global {
  interface Window {
    /** Set by the Sus Android TV app: Android's web view can't speak, so the app lends the TV's own voice. */
    SusTv?: { speak(text: string, lang: string): void };
  }
}

/** True inside the Android TV app, which allows sound without a tap and speaks through the TV. */
export const inTvApp = typeof window !== 'undefined' && !!window.SusTv;

let ctx: AudioContext | null = null;
let voiceWarmed = false;

/**
 * Asks the browser to allow sound. Only works during a real user activation (a click, the end of a tap, a key): on
 * a touchscreen the start of a touch isn't one yet. Resolves with whether sound is allowed now.
 */
export function unlockAudio(): Promise<boolean> {
  ctx ??= new AudioContext();
  const activated = typeof navigator === 'undefined' || !('userActivation' in navigator) || navigator.userActivation.isActive;
  // iOS only lets a page speak once it has spoken during a tap: a silent word now lets later lines through.
  if (!voiceWarmed && activated && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    voiceWarmed = true;
    try {
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      speechSynthesis.speak(u);
    } catch {
      // No voice on this browser: the sounds still play.
    }
  }
  if (ctx.state === 'running') return Promise.resolve(true);
  const c = ctx;
  return c
    .resume()
    .then(() => c.state === 'running')
    .catch(() => false);
}

/** Whether the browser lets this page make sound now. */
export function audioReady() {
  return ctx?.state === 'running';
}

const SOUND_KEY = 'sus.sound';

function storedSound(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) !== 'off';
  } catch {
    return true;
  }
}

export interface Speaker {
  /** The 🔊/🔇 choice on this phone (on unless turned off; remembered). */
  on: boolean;
  setOn: (on: boolean) => void;
  /** Whether this phone plays the room's cues right now. */
  enabled: boolean;
  /** A cue came while the browser still blocked sound: the screen asks for a tap. */
  blocked: boolean;
  /**
   * For `useCues`/`useQuestCues`: a cue the browser blocked. `replay` plays it on the tap that unlocks sound, if that
   * tap comes within a few seconds; null for a cue that must not play late (a narrated night's calls: heard late, they
   * would point at whoever just touched the speaker phone).
   */
  onBlocked: (replay: (() => void) | null) => void;
}

/** How long a blocked cue may still be played by the tap that unlocks sound. */
const REPLAY_WITHIN_MS = 3000;
/** The events that count as a user activation, so audio can start: not the start of a touch (pointerdown). */
const ACTIVATIONS = ['click', 'pointerup', 'touchend', 'keydown'] as const;

/**
 * The room's one speaker: the host's phone while no TV is connected (with a TV, the TV speaks and phones stay quiet;
 * every phone playing every cue would only be noise). Its sound starts on, and the 🔊/🔇 choice is remembered on the
 * phone. Browsers only allow sound after a tap, so every tap tries to unlock it until it is; a cue that arrives before
 * then makes the screen ask for a tap, and a recent one is played by it.
 */
export function useSpeaker(isSpeaker: boolean): Speaker {
  const [on, setOnState] = useState(storedSound);
  const [missed, setMissed] = useState<{ replay: (() => void) | null; at: number } | null>(null);
  const enabled = isSpeaker && on;

  useEffect(() => {
    if (!enabled || (audioReady() && !missed)) return;
    let gone = false;
    const unlock = () => {
      void unlockAudio().then((running) => {
        if (!running || gone) return;
        if (missed?.replay && Date.now() - missed.at < REPLAY_WITHIN_MS) missed.replay();
        setMissed(null);
      });
    };
    for (const type of ACTIVATIONS) window.addEventListener(type, unlock, { capture: true });
    return () => {
      gone = true;
      for (const type of ACTIVATIONS) window.removeEventListener(type, unlock, { capture: true });
    };
  }, [enabled, missed]);

  useEffect(() => {
    if (!enabled) setMissed(null);
  }, [enabled]);

  const setOn = useCallback((next: boolean) => {
    try {
      localStorage.setItem(SOUND_KEY, next ? 'on' : 'off');
    } catch {
      // Private mode: remembered until a reload.
    }
    if (next) void unlockAudio();
    else if ('speechSynthesis' in window) speechSynthesis.cancel();
    setOnState(next);
  }, []);
  const onBlocked = useCallback((replay: (() => void) | null) => setMissed({ replay, at: Date.now() }), []);

  return { on, enabled, blocked: enabled && !!missed, setOn, onBlocked };
}

function tone(freq: number, start: number, length: number, type: OscillatorType = 'sine', gain = 0.18) {
  if (!ctx) return;
  const t = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length + 0.05);
}

const SOUNDS: Record<string, () => void> = {
  night: () => [392, 330, 262].forEach((f, i) => tone(f, i * 0.28, 1.2, 'triangle')),
  morning: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.14, 0.9, 'sine')),
  death: () => [311, 294, 220].forEach((f, i) => tone(f, i * 0.22, 1, 'sawtooth', 0.07)),
  vote: () => [0, 0.12, 0.24, 0.36, 0.48].forEach((s) => tone(110, s, 0.1, 'square', 0.08)),
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.12, 1.2, 'triangle', 0.14)),
};

/**
 * What the speaker says for a Mafia cue: the narrator's lines in a narrated night, and in either kind of night a short
 * line for each step of the day, so the room always hears what is happening. Never a name or anything secret.
 */
function narrationText(cueId: string, skin: Skin, narrated: boolean): string | null {
  const [kind, key] = cueId.split(':') as [string, string | undefined];
  if (kind === 'nightReady') return narrated ? "Night is coming. Tap I'm ready on your phone." : null;
  if (kind === 'night') return narrated ? 'Night falls. Everyone, close your eyes.' : 'Night falls. Make your choices on your phone, and keep it to yourself.';
  if (kind === 'dawn') {
    const news = key === 'death' ? 'Not everyone woke up.' : 'Everyone woke up.';
    return narrated ? `Everyone, open your eyes. ${news}` : `Morning. ${news}`;
  }
  if (kind === 'wake' && key) return narrated ? `${promptName(skin, key as PromptKey)}, open your eyes.` : null;
  if (kind === 'sleep' && key) return narrated ? `${promptName(skin, key as PromptKey)}, close your eyes.` : null;
  if (kind === 'vote') return 'Time to vote. Vote on your phones.';
  if (kind === 'result') return key === 'death' ? 'The votes are in. Someone is out.' : 'The votes are in. Nobody is out.';
  if (kind === 'win') return 'The game is over.';
  return null;
}

function speak(text: string) {
  if (window.SusTv) return window.SusTv.speak(text, 'en');
  if (!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 0.92;
  u.pitch = 0.9;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

/** Plays the shipped narration clip for a cue, falling back to the browser's voice. */
function narrate(cueId: string, skin: Skin, narrated: boolean) {
  const text = narrationText(cueId, skin, narrated);
  if (!text) return;
  // Night and dawn say different things in a quick night: their own clip, if one is ever recorded.
  const quick = !narrated && /^(night|dawn)/.test(cueId) ? '-quick' : '';
  const clip = new Audio(`/audio/${skin.id}/${cueId.replace(':', '-')}${quick}.mp3`);
  clip.onerror = () => speak(text);
  clip.play().catch(() => speak(text));
}

export function useCues(
  cue: { seq: number; id: string } | null,
  skin: Skin,
  opts: { enabled: boolean; narrated: boolean; onBlocked?: (replay: (() => void) | null) => void },
) {
  const last = useRef<number | null>(null);
  const onBlocked = useRef(opts.onBlocked);
  onBlocked.current = opts.onBlocked;
  useEffect(() => {
    if (!cue || last.current === cue.seq) return;
    const first = last.current === null;
    last.current = cue.seq;
    if (first || !opts.enabled) return;
    const play = () => {
      const [base, arg] = cue.id.split(':');
      if (base === 'dawn') SOUNDS[arg === 'death' ? 'death' : 'morning']!();
      else if (base === 'result') SOUNDS[arg === 'death' ? 'death' : 'morning']!();
      else SOUNDS[base!]?.();
      narrate(cue.id, skin, opts.narrated);
    };
    // Still locked (no tap yet since the page opened): the screen asks for a tap, which plays it if it comes soon. A
    // narrated night's own lines are never played late.
    const nightLine = opts.narrated && /^(nightReady|night|wake|sleep)(:|$)/.test(cue.id);
    if (onBlocked.current && !audioReady()) return onBlocked.current(nightLine ? null : play);
    play();
  }, [cue, skin, opts.enabled, opts.narrated]);
}

const QUEST_SOUNDS: Record<string, keyof typeof SOUNDS> = {
  newCommander: 'vote',
  vote: 'vote',
  approved: 'morning',
  rejected: 'death',
  chapterWon: 'morning',
  chapterLost: 'death',
  spy: 'night',
  lastChance: 'night',
  goodWins: 'win',
  evilWins: 'win',
  // The word game's cues.
  guess: 'night',
  impostorWins: 'win',
  groupWins: 'win',
  // The grid game's cues.
  'turn:a': 'morning',
  'turn:b': 'morning',
  assassin: 'death',
  'win:a': 'win',
  'win:b': 'win',
};

function speakIn(text: string, lang: 'en' | 'bn') {
  if (window.SusTv) return window.SusTv.speak(text, lang);
  if (!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  const voice = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith(lang === 'bn' ? 'bn' : 'en'));
  if (voice) u.voice = voice;
  u.lang = lang === 'bn' ? 'bn-BD' : 'en-GB';
  u.rate = 0.95;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

/** Sound effects plus short spoken phase announcements for quest games (no player names spoken). */
export function useQuestCues(
  cue: { seq: number; id: string } | null,
  opts: { enabled: boolean; skin: string; lang: 'en' | 'bn'; lines: Record<string, string>; onBlocked?: (replay: (() => void) | null) => void },
) {
  const last = useRef<number | null>(null);
  const onBlocked = useRef(opts.onBlocked);
  onBlocked.current = opts.onBlocked;
  useEffect(() => {
    if (!cue || last.current === cue.seq) return;
    const first = last.current === null;
    last.current = cue.seq;
    if (first || !opts.enabled) return;
    const play = () => {
      const sound = QUEST_SOUNDS[cue.id];
      if (sound) SOUNDS[sound]!();
      const text = opts.lines[cue.id];
      if (!text) return;
      const clip = new Audio(`/audio/${opts.skin}/${opts.lang}/${cue.id}.mp3`);
      clip.onerror = () => speakIn(text, opts.lang);
      clip.play().catch(() => speakIn(text, opts.lang));
    };
    // Still locked (no tap yet since the page opened): the screen asks for a tap, which plays it if it comes soon.
    if (onBlocked.current && !audioReady()) return onBlocked.current(play);
    play();
  }, [cue, opts.enabled, opts.skin, opts.lang, opts.lines]);
}

/** One of the sound effects, e.g. as a passage begins. */
export function playSound(name: 'night' | 'morning' | 'death' | 'vote' | 'win') {
  SOUNDS[name]?.();
}

/**
 * Splits a passage into pieces of a few sentences each: some browsers stop speaking a long utterance part-way
 * through, so a passage is queued as several short ones.
 */
export function passageChunks(text: string, max = 220): string[] {
  const sentences = text.replace(/\s+/g, ' ').match(/[^.!?…]+(?:[.!?…]+["'”’)\]]*|$)\s*/g) ?? [text];
  const chunks: string[] = [];
  for (const s of sentences) {
    // Not chunks.at(-1): TV browsers can be older than Chrome 92, and the build doesn't polyfill it.
    const last = chunks[chunks.length - 1];
    if (last !== undefined && last.length + s.length <= max) chunks[chunks.length - 1] = last + s;
    else chunks.push(s);
  }
  return chunks.map((c) => c.trim()).filter(Boolean);
}

/** Reads a story's passage aloud in English: the TV app's voice, or else the browser's, a few sentences at a time. */
export function speakPassage(text: string) {
  if (window.SusTv) return window.SusTv.speak(text, 'en');
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const voice = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith('en'));
  for (const chunk of passageChunks(text)) {
    const u = new SpeechSynthesisUtterance(chunk);
    if (voice) u.voice = voice;
    u.lang = 'en-GB';
    u.rate = 0.95;
    u.pitch = 0.95;
    speechSynthesis.speak(u);
  }
}

/** Stops whatever the browser is reading aloud. */
export function stopSpeaking() {
  if ('speechSynthesis' in window) speechSynthesis.cancel();
}

/** Reads one line aloud (Mode 1 ritual), preferring a shipped clip. */
export function sayLine(skin: string, lang: 'en' | 'bn', id: string, text: string) {
  const clip = new Audio(`/audio/${skin}/${lang}/${id}.mp3`);
  clip.onerror = () => speakIn(text, lang);
  clip.play().catch(() => speakIn(text, lang));
}
