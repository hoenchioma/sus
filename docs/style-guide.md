# Sus style guide

How code, text and changes are written in this repo. Every rule here is taken from how the code already works; where
the code is inconsistent, the guide follows the usual pattern and names the exception. When the guide and the code
disagree, check the code, then fix whichever is wrong.

## 1. What matters most

- **Simple, straightforward code.** Plain functions over plain data. No classes in the engine, no state libraries,
  no router, no framework beyond React. A reader should follow a command from the socket to the engine without
  jumping through layers.
- **The engine decides; everything else shows.** Rules, roles, balance and room logic live in `packages/engine`. The
  server moves messages and stores rooms; the web app draws views and sends commands.
- **One definition per thing.** A role, a rule, a preset, a game's display name, a word list: each is defined once, as
  data, and every screen and the engine read that one definition.
- **Old things keep working.** Rooms saved before a deploy, phones running an older copy of the app, stats records
  written last year: a change has to load and handle all of them.
- **Nothing private leaks.** A view only holds what that viewer may know; stats never hold names; the repo never
  holds secrets.

## 2. Where things go

| Path | What lives there |
|---|---|
| `packages/engine/src/core/` | What every game shares: rule resolution (`rules.ts`), who is in a room (`people.ts`), dummies (`bots.ts`, `dummies.ts`), retired games (`retired.ts`). |
| `packages/engine/src/<game>/` | One folder per game: `mafia/`, `quest/` (Polashi/Avalon), `words/` (Chameleon), `grid/` (Codenames). |
| `packages/engine/src/stats.ts` | The anonymous game record and its version. |
| `packages/engine/test/` | Vitest tests, one file per area (`night.test.ts`, `quest-online.test.ts`, `fuzz.test.ts`), shared helpers in `helpers.ts`. |
| `apps/server/src/` | The Worker, the `RoomObject` Durable Object (one per room) and the `PairObject` one (TV pairing codes, memory only) in `index.ts`; stats writes in `stats.ts`. |
| `apps/server/scripts/deploy.mjs` | The deploy: custom domain, the stats database and its key, then `wrangler deploy`. |
| `apps/server/migrations/` | The stats database schema, one numbered file per change. |
| `apps/web/src/` | `screens/` (one folder per game after Mafia), `components/` (shared UI), `skins/`, `art/`, `lib/`, `config/games.ts`. |
| `apps/androidtv/` | The Android TV app: a small Gradle-built wrapper around `/tv`. |
| `e2e/` | Simulated games: `run.mjs`, one file per scenario in `games/` (exporting `play`), helpers in `lib.mjs` and `ws.mjs`. |
| `docs/` | Design notes and balance write-ups (`mafia-balance.md`, `quest-balance.md`). |

Mafia and Polashi/Avalon have the same parts: `roles.ts`, `rules.ts`, `game.ts` (setup, steps, replay), `online.ts`
(the phone room), `bot.ts` (dummies) and `balance.ts`. Chameleon and Codenames are phone-only and smaller:
`online.ts`, `bot.ts` and their word lists (`topics.ts`, `wordlists.ts`). Games after Mafia have an `index.ts` and
are exported as namespaces (`export * as quest from './quest'`); Mafia, the first game, is exported flat.

## 3. The engine

### A game is a setup plus a list of steps

State is never stored; it is derived by replaying steps with pure functions (`packages/engine/src/mafia/game.ts`):

```ts
export function replay(setup: Setup, steps: Step[]): Replay {
  const rules = rulesOf(setup);
  const issues: Issue[] = [];
  const states: State[] = [initialState(setup)];
  steps.forEach((step, index) => { /* applyNight / applyDay on a structuredClone of the previous state */ });
  return { states, issues };
}
```

- Editing a step, stepping back (`goTo`) or ending again all go through the same replay, so nothing drifts.
- Step functions copy (`structuredClone(prev)`, `{ ...game, steps }`) instead of changing their input.
- The phone rooms keep the same split: `room.setup` and `room.steps` are the game, and `gameState(room)` replays them.
  What is still being decided in the current phase (night cards, open votes, `pendingAdjust`) sits on the room until
  the phase resolves into a step.
- Exception: Chameleon (`words/online.ts`) and Codenames (`grid/online.ts`) have no one-phone mode and no undo, so
  their rounds and boards are plain room state changed by commands.

### Randomness and time come in through `Env`

```ts
export interface Env {
  now: number;
  random: () => number;
  id: () => string;
}
```

- Every room function that deals, shuffles, breaks a tie or times something takes `env` (`mafia/online.ts`). The
  server builds it once per message (`gameEnv()` in `apps/server/src/index.ts`); tests pass a seeded one.
- Never call `Math.random()` or `Date.now()` inside the engine. One leftover: `dealRoles` in `mafia/setup.ts` defaults
  `random` to `Math.random` for the one-phone screen.
- Whatever was drawn at random is saved in the setup or the step (the dealt roles, the eliminated player), so a replay
  never draws again.

### Roles and rules are data

Each role is one entry; the setup screen, the balance meter, night prompts and the stats all read it
(`mafia/roles.ts`):

```ts
export const ROLES: Record<RoleId, RoleDef> = {
  villager: { id: 'villager', team: 'village', points: 2, unique: false },
  doctor: { id: 'doctor', team: 'village', points: 3, unique: true, prompt: 'doctor' },
  // ...
};
```

Each rule is a `RuleDef` (`core/rules.ts`) with its options, default, and when it is hidden or locked. The settings
screen renders `RULE_DEFS` directly (`apps/web/src/screens/Setup.tsx`), and `resolveRules` applies the same locks in
the engine, so the screen and the game can't disagree:

```ts
{
  id: 'loverDayDeath',
  label: 'Partner dies when the Lover is voted out',
  // ...
  // Unless roles are fully revealed, the partner dying with a voted-out Lover would give both of them away.
  lockedUnless: (c) => (c.rules.deathReveal === 'full' ? null : 'Off unless roles are fully revealed on death'),
  lockedValue: false,
},
```

- A new role or rule is a new entry, not a new `if` in a screen. A lock that is not obvious gets a one-line comment
  saying why (as above).
- Order matters: `resolveRules` applies defs in order, so a rule may depend only on rules declared before it.

### Balance numbers are data with a source

- Role points, deal orders and team tables are constants (`ROLES[...].points`, `DEAL` in `mafia/setup.ts`,
  `BEGINNER`/`CLASSIC`/`FULL` in `quest/tables.ts`). The orders and tables carry a comment saying how they were
  chosen and pointing to `docs/mafia-balance.md` or `docs/quest-balance.md`; the points are tabled in the Mafia doc.
- A balance change updates the doc in the same branch: what was simulated (games, skill levels, mixes tried), what
  won, and the trade-offs left open. Treat bot win rates as rough (the Mafia doc says ±10 points); the reliable part is
  the difference between setups.
- Tests pin the properties the numbers were chosen for (e.g. "only ever adds a card as the count grows", in
  `mafia-presets.test.ts`), not the exact win rates.

## 4. Phone rooms and the server

### The `online.ts` contract

Each game's `online.ts` exposes the same set of functions, which the server calls through one `games` table:

| Mafia | Polashi/Avalon | What it does |
|---|---|---|
| `createRoom` | `createQuestRoom` | A fresh lobby. |
| `join` | `joinQuest` | Adds a member, or returns why not. |
| `apply` | `applyQuest` | Runs one command from one player. |
| `tick` / `nextAlarm` | `tickQuest` / `questNextAlarm` | Timers. |
| `viewFor` | `viewQuest` | What one viewer (or `'tv'`) may see. |

Chameleon and Codenames follow the same names with their own suffix (`applyWords`, `viewGrid`). There is no
registry: each game is a branch in several places in `apps/server/src/index.ts`, and a new game needs all of them:

- its room type in `AnyRoom`, its id in `GameId` and `GAME_IDS`;
- a type guard on its room's `kind` (like `isQuest`) and a branch in `gameOf`;
- a branch in each of the seven entries of `games`: `join`, `offline`, `connected`, `apply`, `tick`, `alarm`, `view`;
- a branch in `roomFor`, which calls the game's `*RoomWithPeople` when the host switches games;
- a branch in the `/init` handler of `RoomObject`, which calls the game's `create*Room`;
- a decision in `finishedGame` and `recordedInProgress` (stats): recorded like Mafia and Polashi/Avalon, or left out
  like Chameleon and Codenames;
- its bot in `BOTS`.

### Refusals are error strings

Room functions change the room they are given and return a short message when they refuse, which the server sends
back as `{ type: 'error', message }` for the phone to show. On success `apply` returns `null`, and `join` returns the
new `Member`:

```ts
export function join(room: Room, name: string, env: Env): Member | string {
  const clean = name.trim().slice(0, 20);
  if (!clean) return 'Enter a name';
  if (isBanned(room, { name: clean })) return BANNED_MESSAGE;
  if (room.members.some((m) => m.name.toLowerCase() === clean.toLowerCase())) return 'That name is taken';
  // ...
}
```

- Check permission and phase first, then the input: `'Only the host can start'`, `'Not now'`,
  `'Pick a living player'`.
- Refusals are short, in sentence case, with no full stop. A message that tells someone what to do next is a full
  sentence: `"The host has banned you from this room."`.
- Don't throw for anything a player can cause. `throw` is kept for programming errors (`No quest table for ${n}
  players` in `quest/tables.ts`); the server catches anything thrown, logs it and sends a generic "Something went
  wrong on the server. Try that again."
- Treat every command as hostile: the server only casts `unknown` to the command type, so `apply` checks that targets
  are members, in range and allowed (`isCard` in `grid/online.ts`, `!r.order.includes(cmd.target)` in
  `words/online.ts`).

### Views never leak

- `viewFor` / `viewQuest` / `viewWords` / `viewGrid` build each viewer's view from scratch. A role, a hidden word, a
  key colour or a vote appears only when that viewer may know it: Codenames sends the colours of hidden words only to
  current leaders; the ghost chat goes only to the dead; the TV sees what a watcher sees.
- Someone out of the game sees it as a watcher does (`const me = found && !found.absent ? found : undefined`).
- Every leak rule gets a test that checks every viewer, including the TV and a player out of the game
  (`grid.test.ts`, and the fuzz test's "without ... leaking roles").

### The server stays thin

- It holds sockets, loads and saves the room (one storage key, `'room'`), schedules the alarm from `nextAlarm`, and
  sends each socket its own view. It doesn't know any game's rules.
- Storage writes cost quota on the free tier: don't write when nothing changed (a ping only commits when `tick` moved
  something). After an alarm has run, `writeRoom` drops a game timer that is still overdue instead of scheduling it
  again, which would loop; any other save schedules the next alarm as usual.
- Stats never get in the way of a game: records are written with `ctx.waitUntil(...)` and failures are only logged.
- Logs carry the room code and phase, never names, tokens or device ids.

### Shared room rules

Who is in a room works the same in every game: offline isn't out, kick, ban, leave, watchers, rejoin by name, host
hand-over. The bookkeeping lives in `core/people.ts` (`takeOut`, `banMember`, `leaveGame`, `nextGameMembers`) and the
host hand-over helpers in `mafia/online.ts` (`chooseHost`, `tickHost`, `peopleOf`); the shared phone UI is
`apps/web/src/components/RoomControls.tsx`. Each game only decides what being out means for it (a Mafia character
dies, a Polashi seat approves and plays Success, a word-game player sits out). A new game reuses these as they are.

## 5. Backwards compatibility

Durable Object storage outlives deploys, and phones keep an old copy of the app open for hours.

- **New room fields are optional**, with the old behaviour as the fallback and a comment saying so:
  ```ts
  /** Paused by the host; a room saved before the flag existed was paused when its timer was. */
  const isPaused = (room: QuestRoom) => room.paused ?? room.pausedRemaining !== null;
  ```
  Other examples: `clueRounds ?? 1` and `gridOf` in `words/online.ts`, `ownerId` and `checks ?? []` in
  `mafia/online.ts`.
- **Ids are forever; labels change.** Saved rooms and drafts store ids, so a rename changes the label only. The
  Polashi/Avalon preset shown as Beginner still has the id `first` (`quest/rules.ts`).
- **Retired games reopen as something playable.** The murder mystery was removed, and its saved rooms reopen as a
  Mafia lobby with the same people (`core/retired.ts`, tested in `retired.test.ts`). Removing a game means adding its
  `kind` to `RETIRED_GAMES`, not dropping its rooms.
- **Stats records are versioned.** Bump `RECORD_VERSION` in `packages/engine/src/stats.ts` when the shape of `settings`, `timeline` or
  per-seat `stats` changes, and add a line to its comment saying what changed. The check on one-phone uploads still
  accepts what an older app can send (any table's good/evil split, or the split every game had before).
- **Room markers keep their old forms.** `finishedGame` in `apps/server/src/index.ts` still accepts the older
  `gameId:stepCount` key, so an old room isn't recorded twice.
- Database changes are new numbered migrations in `apps/server/migrations/` (`0002_upload_index.sql`), never edits
  to an applied one.

## 6. The web app

### Skins, names and language

- **Skins change names, art, text and audio, never rules.** `apps/web/src/skins/index.ts` maps each `RoleId`,
  `Team`, `PromptKey` and `Winner` to a skin's text; the engine works with ids only. One exception: Mafia's rule
  labels in `mafia/rules.ts` use the Mafia skin's role names, so the Werewolf setup screen reads "Doctor can protect
  themselves".
- **Display names of games live in one file**, `apps/web/src/config/games.ts`. Screens call `gameName(id)` or
  `familyLabel(family)`; never type a game's name into a screen.
- **The interface is English**, except Polashi, a Bangla game, whose screens take `en`/`bn` text (`skins/quest.ts`,
  the `TEXT` tables in `RoomControls.tsx`). Bangla text gets the `font-bangla` class.
- **In the word games only the words follow the language**: the secret word, the grid, the topic names. Words come
  from `wordText(word, lang)`, which falls back to English when a word has no Bangla. The e2e helper
  `banglaOutsideWords` checks that nothing else on the screen is in Bangla.
- Interface strings for the newer games live in a `text.ts` next to their screens (`screens/words/text.ts`,
  `screens/grid/text.ts`); Mafia's are written inline in its screens.

### Look and feel

Flat vector shapes on deep navy and indigo, saturated accents, soft gradients and glows, rounded everything, no black
outlines, playful motion (inspired by Kurzgesagt; never copy their characters or branding).

- **Colours are tokens** in `apps/web/src/styles.css` (`@theme`): `night-950` … `night-500` for backgrounds,
  `ink` / `mist` / `haze` for text, `village` / `mafia` / `neutral` for teams, `sun` / `sky` / `rose` as accents. Use
  them as Tailwind classes (`bg-night-800`, `text-mist`, `text-village`). Raw hex is for gradient stops and glow
  shadows next to a token (`from-sky to-[#3d8cf0]` in `ui.tsx`) and for character art.
- **Depth comes from light, not lines**: gradients (`bg-gradient-to-b from-night-700/80 to-night-800/80`), faint
  rings (`ring-1 ring-white/[0.06]`), coloured glows (`shadow-[0_0_18px_-4px_rgba(90,184,255,0.9)]`). No borders in
  black; art in `apps/web/src/art/` uses fills and a darker `shade` of the body colour.
- **Rounded**: `rounded-2xl` buttons, `rounded-card` (1.75rem) cards, `rounded-full` chips, `rounded-t-[2rem]` sheets.
- **Motion** uses the theme's animations: `animate-rise` for things arriving, `animate-flip` for cards,
  `animate-float` and `animate-twinkle` for idle life; buttons shrink a little when pressed
  (`active:scale-[0.97]`). `prefers-reduced-motion` turns them all off in `styles.css`; don't add motion that skips it.
- **Use the shared pieces** in `components/ui.tsx` before writing new ones: `Screen`, `Card`, `Button` (tones
  `primary`, `ghost`, `danger`, `quiet`), `Chip`, `Sheet`, `HoldButton`, `Countdown`, `Sky`.

### Phone first, then TV

- Every screen is built for a phone held in one hand: `Screen` caps the width at `max-w-lg`, pads for safe areas
  (`env(safe-area-inset-*)`) and uses `min-h-dvh`. Make new touch targets at least `min-h-10` (like `Chip`) or
  `min-h-12` (like `Button`). Older exceptions: the round `h-8`/`h-9` icon buttons in `screens/Setup.tsx`.
- Assume someone is glancing at your phone: secrets are shown on hold (`HoldButton`, "Hold to reveal") and the
  styling of a secret must not give it away (the Chameleon grid outline is faint on purpose).
- The TV dashboard (`screens/Tv.tsx`, `<Game>Tv.tsx`) shows the shared picture in large type and is never required:
  every game works without one.

### Components and state

- Function components with named exports; no default exports. Props are typed inline
  (`{ saved: Saved; onDone: () => void }`), or with an interface when shared.
- Local state with `useState`; per-phone preferences with `useStored` (`lib/storage.ts`), whose keys start with
  `sus.` (`sus.lang`, `sus.game`, `sus.draft`, `sus.groups`, `sus.quest.pause`). Storage can fail (private mode):
  `useStored` falls back to memory. A few keys are read directly instead (`sus.sound` in `lib/audio.ts`, `sus.test`
  in `lib/stats.ts`), each wrapped the same way.
- A phone's room socket and commands go through `lib/room.ts`; screens don't open sockets of their own. Mode 1
  screens (`Board.tsx`, `QuestLocal.tsx`) call the engine's step functions directly and save the game locally.

## 7. TypeScript

- `strict`, `noUncheckedIndexedAccess`, `noUnused*` and `verbatimModuleSyntax` are on (`tsconfig.base.json`). Type
  imports use `import type` or inline `type` specifiers.
- **`interface` for object shapes, `type` for unions and aliases** (`type Team = 'village' | 'mafia' | 'neutral'`,
  `type Step = NightStep | DayStep`). A few local object shapes use `type` instead (`PeopleAction` in
  `components/RoomControls.tsx`, `VoteHistory` in `screens/quest/parts.tsx`).
- **String unions, not enums.** There are no enums in the repo. Ids are camelCase strings (`'serialKiller'`,
  `'predictMafia'`).
- **Tagged unions** carry a `kind` (steps, rule status, announcements) or `type` (commands, socket messages), and
  code switches on it.
- **`as const` and `satisfies`** keep literal types where a table is the source of truth: `TEAM_TEXT = {...} as
  const` in `ui.tsx`, `GAME_NAMES = {...} satisfies Record<string, GameName>` in `config/games.ts`.
- **No `any`.** The one exception is the `BOTS` table in `apps/server/src/index.ts`. Values from outside are
  `unknown` (`command: unknown`, `test?: unknown`) or cast to their expected shape and then checked field by field
  before use, with small type guards (`isPhoneKey`, `isDeviceId`, `isCard`) or `typeof` checks.
- Non-null `!` is used after a lookup the code has just made safe (`states[index]!`, `setup.roles[id]!`); don't use it
  to silence a real gap.
- Durations are milliseconds with a `_MS` suffix (`HOST_GRACE_MS = 60_000`, `DUSK_MS`); user-set times are seconds
  and say so (`discussionSeconds`). Write big numbers with `_` separators.

## 8. Code style

- 2 spaces, single quotes (double quotes when the string has an apostrophe), semicolons, trailing commas in multi-line
  lists. Lines stay around 120 characters. There is no formatter or linter in the repo: match the file you are in.
- **Names**: files in the engine and `lib/` are lowercase (`people.ts`, `wordlists.ts`); React files are PascalCase
  after their main component (`RoomControls.tsx`), with a game's screens named `<Game>Play.tsx`, `<Game>Tv.tsx`,
  `parts.tsx` and `text.ts`. Constants and data tables are `SCREAMING_SNAKE_CASE` (`ROLES`, `RULE_DEFS`,
  `QUEST_TABLES`); functions and variables are camelCase and say what they return (`winnerOf`, `rulesOf`,
  `nextGameMembers`).
- Room functions of games after Mafia carry the game's name (`joinWords`, `gridOffline`); Mafia's don't (`join`,
  `tick`), since it came first.
- Small helpers are arrow constants (`const teamOf = (role) => ...`); anything with more than one statement is a
  `function`.
- Long modules are split into sections with `/* ---------- joining ---------- */` banners.

### Comments

- **Comments say why, not what.** A comment explains a reason the code can't show: a rule from playtesting, a phone
  quirk, an old room, a race. From `mafia/game.ts`:
  ```ts
  // The Serial Killer can't lose a 1-on-1 against a non-Mafia player (they'd die tonight anyway).
  ```
- **A file that isn't obvious starts with a `//` header** saying what it is for and what it deliberately doesn't do
  (`core/people.ts`, `core/retired.ts`, `words/online.ts`, `apps/server/src/stats.ts`).
- **Exported things in the engine get `/** */` doc comments** when their name and type don't say it all: what a
  field means (``/** `undefined` = not entered yet, `null` = no action. */``), when it's absent, and which
  function to look at instead (``(see `chooseHost`)``). Trivial helpers (`phaseOf`, `teamOf`) go without.
- Doc comments are full sentences in the same plain voice as the README, and name code in backticks.

## 9. Writing

For the interface, the README and the docs alike:

- **Plain, short, concrete.** Say what happens, to whom, when: "A phone that drops comes back on its own: it remembers
  the room." Prefer the real example to the abstract rule ("Oberon alone at 10+ plays with Full's table").
- **Talk to the player** in the interface: "Pass to Ali", "Only Ali should look.", "Hold to reveal", "Done, pass it
  on". Buttons are short verbs in sentence case.
- **Numbers, not adjectives** in docs and commits: "about 42–52% of games", "within about 2 points", "1.1 million
  simulated games".
- Bold the names of things people tap or read on screen (**Skip waiting**, **Rejoin by name**); backticks for code,
  paths and values.
- No marketing tone, no exclamation marks in docs. Role blurbs are one line, addressed to the player ("Protect one
  player from being killed each night.").
- Write the README for someone who plays: rules and choices first, code paths only where they help. Keep the
  **Games** section current in the same change (see `CLAUDE.md`).

## 10. Tests

- **Engine unit tests** (Vitest, `npm test`) for every rule, role power, lock, preset, view filter and old-room
  fallback. Test names are sentences that state the behaviour:
  `it('keeps a Jester who was voted out as a winner when the game is later given up', ...)`.
- **Every bug fix gets a test** that fails without it; a review fix usually comes with one ("Tests for each fix").
- **Fuzz tests**: each game with a phone room has a fuzz suite that plays many whole games with random legal moves
  and checks that nothing gets stuck or crashes and that no view leaks what its viewer may not know: `fuzz.test.ts`
  (Mafia, across rule variants), `fuzz: quest rooms` in `quest-online.test.ts` (roles, `knows`, and the stats records
  through `expectAnonymous`) and `fuzz: word game rooms` in `words.test.ts` (the impostor and the word).
  `FUZZ_GAMES` raises the count for all of them. A new game adds one.
  `bots.test.ts` (Mafia, Polashi/Avalon, Chameleon) and `grid-bot.test.ts` play the dummies through whole games with
  seeded randomness, checking that every move is accepted and nothing gets stuck; they don't check views.
- **Deterministic**: tests never use real randomness or time. Build `Env` with a seeded generator and a counter for
  ids, so a failing seed can be replayed:
  ```ts
  const env = (): Env => ({ now, random: r, id: () => `p${seed}-${++n}` });
  ```
  Unit tests use a fixed `random` (`() => 0.42`) or a seeded one; `makeSetup` and `expectAnonymous` in
  `test/helpers.ts` cover the common cases.
- **Simulated games** (`npm run e2e`, Playwright) play full games with bot phones in Chromium against the local
  Worker. CI runs them on every pull request, and the deploy workflow runs them again against the live site as the
  smoke test. To run one locally, `npm run build` first (the local Worker serves `apps/web/dist`), then
  `node e2e/run.mjs <name>`. A new game or room feature adds a scenario in `e2e/games/` that exports `play`, and its
  name to the `e2e` script. Code several scenarios share can live there too (`games/quest.mjs` exports `playQuest`
  for `polashi.mjs` and `avalon.mjs`); such a file isn't a scenario and stays out of the script.
- **E2E must not depend on network order.** Each phone's view arrives on its own socket; never assume one phone has
  an update because another one does. Wait for the phone you check:
  ```js
  await players[2].page.getByText(re.hostMovesOn).first().waitFor({ timeout: 5000 })
  ```
  Use `tap` (a missed click is "nothing to do yet", not a failure), `until` in `ws.mjs` for socket clients, and pick
  the player to check at the moment you check it (dummies keep playing). When a check fails, print the screen, and
  failures upload screenshots from `e2e-artifacts`.
- Every simulated phone marks itself as a test phone (`sus.test`), so smoke tests never count as real games.

## 11. Dependencies

- Keep them few. The web app depends on React, `qrcode` and two font packages; the server on the engine alone; the
  engine on nothing at runtime. Tooling is TypeScript, Vite, Tailwind, `vite-plugin-pwa`, Vitest, Wrangler and
  Playwright.
- Before adding a package, write the small version yourself if it fits in a screen of code (the app has its own
  routing in `App.tsx`, its own storage hook, its own seeded generator in tests).
- Pin an exact version only where it matters to CI (`playwright` at the repo root); elsewhere use ranges (`^`, or
  `5.9` for TypeScript). The lockfile is committed; CI installs with `npm ci`.

## 12. Privacy and secrets

- Stats are pseudonymous. Records hold seat numbers; the server turns names and device ids into keyed HMAC codes
  (`apps/server/src/stats.ts`) and stores neither. Without `STATS_SECRET` nothing is recorded: never fall back to a
  known key.
- A `GameRecord` carries no player id or token, and no name outside `seats[].name`, which only the server reads, to
  hash it before writing (`SeatRecord.name`: "Never stored"). `expectAnonymous` in `test/helpers.ts` drops
  `seats[].name` and checks the rest; use it in every stats test. Because of that field, never log a record as it
  is.
- Test games are flagged (`is_test`) and test rooms are never recorded.
- Never put secrets, tokens, account ids, real domains or `.env` values in code, commits, PRs or logs. Deploy
  settings come from environment variables and GitHub secrets (README, "Deploying").

## 13. Branches, commits and pull requests

- **Branch names** follow the rule in `CLAUDE.md`: the kind of change picks the prefix (`feature/`, `fix/`,
  `chore/`) and the topic is short, lowercase and hyphenated (`fix/codenames-kick-e2e-race`). Branches from before
  the rule had no prefix.
- **Commit subject**: the area, a colon, and what is now true, in plain words, with no full stop:
  - `Mafia: the Godfather only looks innocent with another Mafia member in play`
  - `Stats: record version 3, Polashi/Avalon team sizes in the record`
  - `Word game e2e: wait for another phone to show that the host moves on`

  A change with no single area just says what it does (`Remove the murder mystery game`).
- **Commit body**: why, and the evidence. What went wrong before and for whom, what changed, the numbers from
  simulations, how it was tested. Bullets for several changes; "From the review:" or "Owner's call:" when that is
  where a change came from. Wrap at about 80 characters.
- **No session links** in commits or PR descriptions; the repository is public. AI-assisted commits end with the
  `Co-Authored-By` trailer.
- **Same change, same branch**: code, tests, the README's Games tables and the balance docs move together.
- **A pull request is opened only when its work is finished**: code, tests, docs and README done, and `npm run build`,
  `npm run typecheck` and `npm test` (plus the e2e scenarios it touches) passing locally. No draft or
  work-in-progress PRs: with auto-merge on, a PR can merge as soon as its checks pass. Push unfinished work to the
  branch without a PR.
- **Every pull request is reviewed by the Claude review workflow** (`.github/workflows/claude-review.yml`) when it
  opens and on each push. Findings are checked against the code and fixed on the same branch, with a reply naming the
  commit; major security findings go to the owner first. Don't force-push after posting commit references. The full
  steps, and the `pr-attacker` fallback, are in `CLAUDE.md`.
- CI: every push runs the typecheck; pull requests run the engine tests, the simulated games and the Android TV
  build. Run `npm run build` and `npm test` before pushing code.
