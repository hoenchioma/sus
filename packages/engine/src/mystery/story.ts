// The shape of a murder mystery party story. Each story is one data file; adding a story never touches app code.
//
// A story runs in about 90 minutes: an intro, three acts (~20–25 minutes of in-character mingling each), then a
// secret accusation and the reveal. Every player is a suspect with a backstory, secrets and goals; exactly one of
// them is the killer and knows it. Each act, the TV (or a host reading a script) narrates new public evidence, and
// some phones unlock new private information.
//
// Stories scale: `core` characters are always played (the killer and everyone the solution depends on); optional
// characters fill seats up to `maxPlayers`. Anything an optional character would receive names a `fallback`
// (another character, or 'public' to show it on the TV), so the mystery stays solvable at every player count.

export type Tone = 'spooky' | 'comedic' | 'spooky-comedic';

export type CharacterId = string;
export type ClueId = string;

/** Who receives something: everyone (shown on the TV / read aloud), or one character's phone. */
export type Audience = 'public' | CharacterId;

export interface Secret {
  id: string;
  /** What the character must hide (or may choose to reveal). */
  text: string;
  /** How embarrassing / dangerous it is to have exposed, for scoring: 1 (minor) to 3 (damning). */
  weight: 1 | 2 | 3;
}

export interface Goal {
  id: string;
  /** Something the character tries to achieve during the evening, e.g. "Get someone to admit they saw the will". */
  text: string;
  points: 1 | 2 | 3;
}

export interface Character {
  id: CharacterId;
  name: string;
  /** One line: who they are, e.g. "The victim's long-suffering business partner". */
  role: string;
  /** Pronouns for narration and the host script, e.g. "she/her". */
  pronouns: string;
  /** Always in play. The killer and every character the solution depends on must be core. */
  core: boolean;
  killer?: boolean;
  /** Suggested costume, for groups who dress up. */
  costume: string;
  /** What everyone at the party knows about this character (shown to all in the cast list). */
  publicBio: string;
  /** Private: their history, their relationship to the victim, and how to play them. */
  backstory: string;
  /** For the killer only: the true account of what they did, what to lie about, and how. */
  killerTruth?: string;
  secrets: Secret[];
  goals: Goal[];
  /** Things this character knows about others at the start (rumours, sightings), to trade or use. */
  knows: string[];
}

export interface Clue {
  id: ClueId;
  /** The clue as the receiver sees it (or as narrated, if public). */
  text: string;
  /** When it is revealed: 0 = at the start (with the briefing), 1–3 = at the start of that act. */
  act: 0 | 1 | 2 | 3;
  to: Audience;
  /**
   * Who gets it instead when `to` is an optional character who isn't being played. Must be a core character or
   * 'public'. Required whenever `to` is an optional character.
   */
  fallback?: Audience;
  /**
   * The characters this clue casts suspicion on, as a careful player would read it. Used by the checker to make
   * sure suspicion is spread out early and narrows to the killer only by the end.
   */
  pointsTo: CharacterId[];
  /** Whether the solution relies on it. */
  key?: boolean;
}

export interface Act {
  title: string;
  /** Read aloud by the TV, or by the host: what happens now. Plain prose, 80–200 words. */
  narration: string;
  /** For the host-reads mode: stage directions and pacing notes, e.g. "Pause. Let the lights flicker." */
  hostNotes?: string;
  /** Private instructions or twists for specific characters this act (not clues), e.g. "Confess if asked twice". */
  directions: { to: CharacterId; text: string; fallback?: Audience }[];
}

export interface Story {
  id: string;
  title: string;
  /** One-line hook shown on the story card. */
  tagline: string;
  tone: Tone;
  /** Where and when, e.g. "A ski chalet in the Swiss Alps, present day". */
  setting: string;
  minPlayers: number;
  maxPlayers: number;
  /** Shown to everyone at the start: the setup, before the body is found. */
  intro: string;
  victim: { name: string; description: string };
  characters: Character[];
  /** Exactly three acts. */
  acts: [Act, Act, Act];
  clues: Clue[];
  solution: {
    killer: CharacterId;
    /** Means: how it was done. */
    how: string;
    /** Motive. */
    why: string;
    /** The reveal, read out step by step at the end: what really happened, each clue that pointed to it. */
    reveal: string[];
  };
  /** A role for extra guests beyond `maxPlayers` (or anyone who'd rather not have secrets): no secrets, just solving. */
  detectiveRole: { name: string; brief: string };
}
