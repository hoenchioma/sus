# Mafia balance notes

How the balance meter and suggested setups were tuned, and what's still open. Numbers come from bot games played on the real engine (thousands of games per setup); treat absolute win rates as ±10 points, since bots don't bluff or read votes the way people do.

## What the simulations found

- **The old suggested setups favoured the Mafia.** At middling village skill the Village won 11–58% depending on player count, and 8 of 11 setups were under 35%. The main cause is the parity rule plus night-1 kills: with 3 Mafia at 8–9 players, one wrong elimination usually loses the game.
- **The old meter was offset.** A score of 0 meant about 26% Village wins, and power roles were valued at roughly twice their measured effect.
- **"Both die" on a tied runoff is fine.** Ties are rare (5–20% of games), nearly always kill one Mafia and one villager, and slightly help the Village.
- **The Lover is worth about one Villager.** Its saves are offset by heartbreak deaths and the partner's lost vote.
- **"Jester ends the game" is very punishing.** The Jester wins 31–42% of games with it on; with "game goes on" it costs the Village only 1–2 points.
- **Serial Killer games ended in a lot of draws,** mostly 1-on-1 endgames.

## What changed

- **Meter refitted on a ×2 scale.**

  | Role | Points |
  |---|---|
  | Villager | +2 |
  | Mafia | −9 |
  | Godfather | −9 (−11 when looking innocent) |
  | Roleblocker | −10 |
  | Detective | +7 |
  | Doctor | +3 |
  | Bodyguard | +2 |
  | Lover | +3 |
  | Vigilante | +3 |
  | Mayor | +3 |

  - Modifiers: −1 baseline, −2 when nothing is revealed on death, +4 for no kills on night 1, +6 when protectors can repeat targets, +2 when the dead can talk.
  - Balanced is ±5 (about one Villager either way).
- **New suggested setups for 5–15 players,** each validated at roughly 40–60% Village wins. 6, 10 and 15 players also turn on "No kills on night 1". (10–14 have since become a group's setup, with one Mafia member; see below.)
- **New warning** when a single wrong elimination can hand the Mafia the game.
- **Engine fixes from playtesting:**
  - a Doctor or Lover save now comes before a Bodyguard dying for the same target
  - the Serial Killer wins a 1-on-1 against a non-Mafia player instead of drawing
  - one Detective check per night
  - night timers are no longer visible on phones
  - a lone Roleblocker can kill
  - ghost votes are single-use across runoffs
  - no elimination without either a majority or a real runoff
  - ballots are revealed after each vote

## The group setup at 10–14, and the Ghosts and Fewer early deaths presets

A group played 12 with Godfather, 2 Mafia, Serial Killer, Detective, Doctor, Lover and 5 Villagers, with the Lover's partner dying when the Lover is voted out, an unstoppable Serial Killer, "at least half" the votes to eliminate and a random pick on a tied runoff, and liked it. It leaned Mafia in simulated games (the Village won 17–37% at 10–14), so the suggestion at 10–14 keeps its roles and house rules with **one Mafia member instead of two**, and **adds roles rather than taking any away**: the Godfather, a Mafia member, the Serial Killer, the Detective, the Doctor and the Lover are in every suggestion from 10 to 14, in Classic and both presets. Two presets keep dead players busy (Ghosts) or alive longer (Fewer early deaths).

### Method

- The same bot simulator as above (bots on the real engine), extended for this: a ghost vote can't be cast again in the runoff of the day it was used (as on phones), and with the ghost chat a dead Detective tells the other ghosts what they found and the ghosts agree on one target. Hidden reveals are modelled as before: a Detective's claim is believed less (75%) and the town learns nothing from each elimination. Ghost guesses don't change anything for the living, so they aren't modelled.
- Every mix of the core plus any of Bodyguard, Vigilante, Mayor (town), Roleblocker, a second Mafia member (Mafia) and a Jester (with "ends the game" and with "game goes on"), keeping at least one Villager, was screened at 4,000 games per setup; those near the target, and variants with no kills on night 1, were rerun at 10,000 games at village read skill s = 0.35 (the share of a townie's uninformed votes that land on a killer), and the finalists at 5,000 games at s = 0.25 and 0.45. At 10,000 games a win share is within about ±1 point.
- The target at s = 0.35: the Village wins about 42–52%, the Mafia and the Serial Killer share the rest, each with a real chance. Among the setups in range the one with the most distinct roles wins; then the one closest to 47%, then the one with the most Villagers. Where nothing is in range, the closest.
- Win shares are Village / Mafia / Serial Killer; the rest are draws (1–5%).

### What the simulations found

- **Town roles are worth little in a big game, and evil ones a lot.** A Bodyguard, Vigilante or Mayor in place of a Villager moves the Village by 0–3 points each; a Roleblocker or a second Mafia member takes about 20 points off it. So the town's extras are nearly free to add, and the Mafia's are added only where the town is far ahead (14).
- **A Jester that ends the game wins about a third of all games** (30–47%) and takes the wins from everyone else. With "Jester wins, game goes on" it costs the Village only 1–3 points, so a suggested Jester comes with that rule.
- **No kills on night 1 is worth 4–6 points to the Village.** It fills the gap at 14 (a Roleblocker alone overshoots), and at 10, where three killers among ten players keep the Village under 41% whatever the town has. (10 had it before the group's setup too.)
- **The Godfather looking innocent costs the Village about 6 points** at 10 (Fewer early deaths).

### The suggestion at 10–14

| Players | Before (a6e932b) | V / M / SK | Now | s = 0.25 | s = 0.35 | s = 0.45 |
|---|---|---|---|---|---|---|
| 10 | core + Vigilante, 3 Villagers | 39 / 41 / 19 | core + Bodyguard, Vigilante, Mayor, 1 Villager; no kills on night 1 | 33 / 37 / 27 | **45 / 31 / 22** | 56 / 25 / 18 |
| 11 | core, 5 Villagers | 41 / 38 / 18 | core + Bodyguard, Vigilante, Mayor, 2 Villagers | 33 / 39 / 24 | **45 / 33 / 20** | 54 / 27 / 16 |
| 12 | core, 6 Villagers | 48 / 33 / 17 | core + Bodyguard, Vigilante, Mayor, Jester, 2 Villagers | 36 / 38 / 23 | **49 / 31 / 18** | 60 / 24 / 15 |
| 13 | core without the Lover, 8 Villagers | 52 / 30 / 16 | core + Bodyguard, Vigilante, Mayor, Jester, 3 Villagers (12's lineup + 1 Villager; the owner's pick) | 42 / 35 / 21 | **53 / 28 / 17** | 67 / 21 / 12 |
| 14 | Godfather, Mafia, Serial Killer, Doctor, 10 Villagers | 52 / 36 / 10 | core + Roleblocker, Bodyguard, Vigilante, Mayor, Jester, 3 Villagers; no kills on night 1 | 30 / 53 / 16 | **43 / 42 / 14** | 57 / 31 / 11 |

"core" is Godfather, Mafia, Serial Killer, Detective, Doctor and Lover; the house rules hold at every count, and a Jester wins without ending the game. The best alternatives (Village wins at s = 0.35, and the spread at 0.25 / 0.45):

| Players | Alternatives |
|---|---|
| 10 | Jester in place of the Bodyguard 43 (32 / 54); Jester in place of the Mayor 42 (32 / 54); no kills on night 1 off, without the Bodyguard (2 Villagers) 40 (30 / 49) |
| 11 | and a Jester (1 Villager) 42 (32 / 53); Jester in place of the Bodyguard 43 (31 / 54) |
| 12 | Bodyguard → Villager 48 (38 / 61); no Jester (3 Villagers) 49 (37 / 61) |
| 13 | and a Vigilante (3 Villagers) 53 (42 / 67); Vigilante in place of the Mayor 54 (42 / 67); a second Mafia member, all three town roles and no kills on night 1 39 (28 / 53) |
| 14 | no Jester (4 Villagers) 44.5 (30 / 60); a second Mafia member in place of the Roleblocker 43 (31 / 59); without no kills on night 1 about 36 (26 / 48); with no Mafia extra at all the Village wins 58–62 |

Between 13 and 14 nothing lands in range without no kills on night 1: without a Mafia extra the Village wins 51–56% at 13 and 58–62% at 14; with a Roleblocker or second Mafia member, at most 34% and 40%. The Serial Killer wins 14–22% at s = 0.35 throughout.

### 8 and 9

The same principle helps here: a Bodyguard and a Mayor for two Villagers keeps the balance and gives the town more to do.

| Players | Before | s = 0.25 / 0.35 / 0.45 | Now | s = 0.25 / 0.35 / 0.45 |
|---|---|---|---|---|
| 8 | Godfather, Mafia, Detective, Doctor, 4 Villagers | 33 / 45 / 58 | and a Bodyguard and a Mayor, 2 Villagers | 39 / 50 / 62 |
| 9 | Godfather, Mafia, Detective, 6 Villagers | 31 / 47 / 63 | and a Bodyguard and a Mayor, 4 Villagers | 32 / 48 / 64 |

Alternatives: at 8, a Vigilante with the Bodyguard or the Mayor (51), the Mayor alone (47), a Lover (52); at 9, a Mayor and Vigilante (51), a Bodyguard and Vigilante (54). A Doctor at 9 with two more roles takes the Village to 61. 5–7 and 15 are unchanged.

The presets' own 8–9 mixes gained roles the same way (Village wins at s = 0.25 / 0.35 / 0.45):

| Preset, players | Before | Now |
|---|---|---|
| Ghosts, 8 | Godfather, Mafia, Detective, Doctor, Bodyguard, Lover, 2 Villagers: 35 / 45 / 58 | and a Mayor, 1 Villager: 40 / 49 / 60 |
| Ghosts, 9 | Godfather, Mafia, Detective, Doctor, 5 Villagers: 33 / 48 / 63 | and a Bodyguard and a Mayor, 3 Villagers: 40 / 51 / 66 |
| Fewer early deaths, 8 | Godfather, Mafia, Detective, Doctor, Bodyguard, 3 Villagers: 29 / 44 / 59 | and a Lover, 2 Villagers: 34 / 47 / 60 |
| Fewer early deaths, 9 | Godfather, Mafia, Detective, Bodyguard, 5 Villagers: 33 / 49 / 66 | Classic's (and a Mayor, 4 Villagers): 35 / 51 / 68 |

Ghosts with Classic's own 8–9 mix would leave the Village at 41 and 38; Ghosts at 9 with only a Mayor added 50; Fewer early deaths at 8 with Classic's mix 46, and at 9 with a Vigilante too 54.

### Ghosts

Roles are never revealed on death, the dead have a ghost chat, guesses and one ghost vote, and the Lover's partner **no longer dies when the Lover is voted out** (locked off while the preset is on: with hidden roles the double death gives the Lover and the partner away). The suggestions were simulated that way.

| Players | Before (a6e932b) | V at 0.35 | Now | s = 0.25 | s = 0.35 | s = 0.45 |
|---|---|---|---|---|---|---|
| 10 | Classic's | 39 | Classic's (core + Bodyguard, Vigilante, Mayor, 1 Villager; no kills on night 1) | 28 / 34 / 31 | **41 / 30 / 26** | 53 / 23 / 22 |
| 11 | Classic's | 39 | core + Bodyguard, Vigilante, Mayor, Jester, 1 Villager; no kills on night 1 | 33 / 32 / 30 | **45 / 28 / 24** | 59 / 20 / 19 |
| 12 | Classic's + Vigilante | 48 | Classic's (core + Bodyguard, Vigilante, Mayor, Jester, 2 Villagers) | 34 / 34 / 26 | **46 / 29 / 21** | 58 / 22 / 17 |
| 13 | Classic's, no kills on night 1 | 51 | core + Bodyguard, Vigilante, Mayor, Jester, 3 Villagers | 36 / 34 / 26 | **50 / 27 / 20** | 65 / 18 / 15 |
| 14 | Classic's + Detective | 51 | core + Bodyguard, Mayor, Jester, 5 Villagers | 40 / 31 / 24 | **53 / 24 / 19** | 67 / 17 / 14 |

Alternatives at s = 0.35 (0.25 / 0.45): 10, Mayor → Villager 41 (29 / 51), or only a Vigilante 41 (30 / 55); without no kills on night 1 the Village tops out at 37–38. 11, the Jester → Villager 46 (32 / 60), or the Bodyguard → Villager 45 (33 / 58); with kills on night 1, a Vigilante and Jester 43 (31 / 52). 12, no Jester 47 (32 / 60); with no kills on night 1 51 (37 / 66). 13, the Bodyguard → Villager 51 (39 / 64), or no Jester 51 (38 / 64). 14, no Mayor 53 (38 / 66), the Bodyguard alone 53 (40 / 66); a Vigilante takes it to 57, and a Mafia extra with no kills on night 1 to 33–38. The Serial Killer does better here than in Classic (19–26%): its victims' roles stay hidden too.

### Fewer early deaths

No kills on night 1, a Bodyguard, and the Godfather looking innocent to the Detective. Where the general suggestion already has no kills on night 1 and a Bodyguard (10), the preset differs by the Godfather's cover alone.

| Players | Before (a6e932b) | V at 0.35 | Now | s = 0.25 | s = 0.35 | s = 0.45 |
|---|---|---|---|---|---|---|
| 10 | Classic's + Bodyguard | 39 | Classic's (core + Bodyguard, Vigilante, Mayor, 1 Villager) | 28 / 45 / 23 | **38 / 39 / 20** | 52 / 31 / 15 |
| 11 | Classic's + Bodyguard | 43 | core + Bodyguard, Vigilante, Mayor, Jester, 1 Villager | 32 / 44 / 22 | **44 / 36 / 19** | 57 / 28 / 14 |
| 12 | Classic's + Bodyguard | 50 | Classic's (core + Bodyguard, Vigilante, Mayor, Jester, 2 Villagers) | 35 / 41 / 22 | **51 / 31 / 16** | 66 / 22 / 11 |
| 13 | Classic's + Bodyguard | 54 | Classic's (core + Bodyguard, Vigilante, Mayor, Jester, 3 Villagers) | – | **57 / 28 / 14** (4k games) | – |
| 14 | Classic's, Bodyguard for the Doctor | 57 | core + Roleblocker, Bodyguard, Vigilante, Mayor, 4 Villagers | 26 / 59 / 14 | **42 / 46 / 11** | 55 / 35 / 9 |

Alternatives at s = 0.35 (0.25 / 0.45): 10, with a plain Godfather 45 (33 / 57; then it is Classic's setup), or a plain Godfather and a Jester for the Mayor 42 (31 / 54). 11, no Jester 46 (33 / 60), Jester in place of the Mayor 44 (31 / 57). 12, the Vigilante → Villager 48 (35 / 61), the Mayor → Villager 50 (38 / 65). 13, no Mayor 55 (40 / 70); a second Mafia member takes it to 33–36, so nothing is in range. 14, a second Mafia member in place of the Roleblocker, without the Mayor 41 (27 / 57) or with it 40 (30 / 56).

10 (38%) and 13 (57%) are the two setups outside the target: at 10 the Godfather's cover is the preset's own counterweight, and at 13 there is no step between the town as it is and a Mafia extra (20 points).

### Meter

The meter reads every new suggestion as Balanced, as the simulations say, so it is unchanged: Classic 0, +1, +2, 0, 0, +1, −4 at 8–14; Ghosts −1, 0, 0, 0, −2, 0, +1; Fewer early deaths +2, +3, 0, 0, +2, +3, −4. It still doesn't see that a bigger game with the same killers favours the Village a little more, or quite how much a Roleblocker costs at 14, but all of these are well inside its Balanced band.

Earlier meter changes for this setup:

- **The Serial Killer counts against the town**: −5, or −6 when protection can't stop it. It used to count 0, so the group's 2-Mafia setup scored −5 ("Balanced") while the Village won 26%; it scores −11 ("Leans Mafia").
- **An unstoppable Serial Killer no longer raises the neutral threat** (or brings the "neutral roles will dominate" warning): it doesn't win more often (14% either way at 12, 19–20% at 8); it costs the town a point instead.

## Open questions (rules the group chose; not changed)

- Make "Jester wins, game goes on" the default (the suggestions at 12–14 already set it with their Jester).
- Let the Lover's partner keep their vote.
