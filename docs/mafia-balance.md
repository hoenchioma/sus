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

A group played 12 with Godfather, 2 Mafia, Serial Killer, Detective, Doctor, Lover and 5 Villagers, with the Lover's partner dying when the Lover is voted out, an unstoppable Serial Killer, "at least half" the votes to eliminate and a random pick on a tied runoff, and liked it. It became the suggestion at 10–14 (scaled by the number of Villagers), but it leaned Mafia in simulated games, so the suggestion now keeps its roles and house rules with **one Mafia member instead of two**; two new presets keep dead players busy (Ghosts) or alive longer (Fewer early deaths).

### Method

- The same bot simulator as above (bots on the real engine), extended for this: a ghost vote can't be cast again in the runoff of the day it was used (as on phones), and with the ghost chat a dead Detective tells the other ghosts what they found and the ghosts agree on one target. Hidden reveals are modelled as before: a Detective's claim is believed less (75%) and the town learns nothing from each elimination. Ghost guesses don't change anything for the living, so they aren't modelled.
- 20,000 games per setup, at village read skill s = 0.25, 0.35 and 0.45 (the share of a townie's uninformed votes that land on a killer). Candidates were compared at s = 0.35, and the tables give s = 0.35 unless they say otherwise. At 20,000 games a win share is within about ±0.7 points.
- Win shares are Village / Mafia / Serial Killer; the rest are draws (1–7%).

### The suggestion at 10–14: Godfather, one Mafia member and the Serial Killer

The group's setup as played (2 Mafia) left the Village 17–37% at 10–14 (26% at 12). With one Mafia member the Godfather, that Mafia member and the Serial Killer stay at every count, as do the house rules; only the town's power roles were allowed to change, to keep the Village at about 38–52% at s = 0.35. Village wins with Detective, Doctor, Lover and the rest Villagers, and what was changed where that was too far off:

| Players | Detective, Doctor, Lover | Tried | Suggested |
|---|---|---|---|
| 10 | 36 | Bodyguard 35, Mayor 36, no Lover 31, Lover → Vigilante 35, Vigilante 39, Vigilante and Bodyguard 38, Vigilante and Mayor 39 | **+ Vigilante: 39** |
| 11 | 41 | Bodyguard 41, no Lover 39 | **as is: 41** |
| 12 | 48 | Bodyguard 47, no Lover 45 | **as is: 48** |
| 13 | 54 | Bodyguard 54, no Doctor 52, Doctor → Bodyguard 51, no Detective 48, no Doctor or Lover 50 | **no Lover: 52** |
| 14 | 59 | Bodyguard 60, no Lover 58, no Doctor 57, no Doctor or Lover 56, no Detective 54, Doctor only 52–53, Lover only 51–53, no power roles 50 | **Doctor only: 52** |

In a big game every extra Villager is worth more to the town than another power role, so from 13 the power roles step aside: the Lover at 13, the Detective too at 14. Keeping the Detective at 14 leaves the Village at 56% or more whatever else goes. The house rules barely matter (each within ±2 points, as with two Mafia members).

| Players | Old suggestion (2 Mafia), V / M / SK | New suggestion | s = 0.25 | s = 0.35 | s = 0.45 |
|---|---|---|---|---|---|
| 10 | 17 / 67 / 14 | Godfather, Mafia, Serial Killer, Detective, Doctor, Lover, Vigilante, 3 Villagers | 30 / 46 / 22 | **39 / 41 / 19** | 48 / 34 / 16 |
| 11 | 21 / 62 / 15 | Godfather, Mafia, Serial Killer, Detective, Doctor, Lover, 5 Villagers | 31 / 43 / 22 | **41 / 38 / 18** | 53 / 30 / 15 |
| 12 | 26 / 58 / 14 | Godfather, Mafia, Serial Killer, Detective, Doctor, Lover, 6 Villagers | 37 / 40 / 21 | **48 / 33 / 17** | 60 / 26 / 13 |
| 13 | 30 / 54 / 14 | Godfather, Mafia, Serial Killer, Detective, Doctor, 8 Villagers | 38 / 38 / 21 | **52 / 30 / 16** | 66 / 21 / 12 |
| 14 | 37 / 48 / 13 | Godfather, Mafia, Serial Killer, Doctor, 10 Villagers | 36 / 48 / 14 | **52 / 36 / 10** | 69 / 23 / 7 |

The Serial Killer still wins 10–19% at s = 0.35, a bit more than with two Mafia members (it has fewer rivals).

### What the hidden-roles ghost rules cost, and the Ghosts preset

Roles hidden on death, the ghost chat and a one-use ghost vote together cost the Village about 1 point at 10–11, 3 at 12, 6 at 13 and 8 at 14 against the new suggestion (8–9 points at 8–9). A ghost vote every day instead of once would give back 2–5 points, but it lets the dead outvote the living late in the game, so the preset keeps the existing one-use vote and makes up the difference with roles and rules instead. Village wins (%) at s = 0.35:

| Players | Classic | Ghost rules only | Tried | Chosen fix | With it |
|---|---|---|---|---|---|
| 8 | 44 | 36 | (unchanged) | an extra Bodyguard and Lover (for 2 Villagers) | 46 |
| 9 | 47 | 37 | (unchanged) | a Doctor (for a Villager) | 49 |
| 10 | 39 | 38 | no kills on night 1: 42; Bodyguard: 38 | none | 39 |
| 11 | 41 | 40 | no kills on night 1: 44; Vigilante: 43; Bodyguard: 39 | none | 39 |
| 12 | 48 | 46 | no kills on night 1: 50; Bodyguard: 45 | a Vigilante (for a Villager) | 48 |
| 13 | 52 | 46 | Vigilante: 50; Bodyguard: 46; Lover and no kills on night 1: 55 | no kills on night 1 | 51 |
| 14 | 52 | 44 | Vigilante: 47; no kills on night 1: 47, and a Vigilante too: 52, or a Lover: 51; Bodyguard: 43 | a Detective (for a Villager) | 51 |

### Fewer early deaths

No kills on night 1 plus an extra Bodyguard (for a Villager), with a Godfather who looks innocent to the Detective as the counterweight, comes within about 2 points of the new suggestion at 10–13 as it is. At 14 there is no Detective for the Godfather to fool, and nothing short of a third Mafia member brings it down far enough: that drops the Village to 27–29%, while every mix of town roles tried stays at 56–61% (no Bodyguard 60, an extra Bodyguard 59, the Bodyguard in place of the Doctor 57–58, no protector 57, a Roleblocker in place of the Mafia member 57–59, the Detective back 60–61; with a strict majority and both dying on a tied runoff, 60–63). It uses the Bodyguard in place of the Doctor there (57), about 5 points above Classic.

### Results: Village win % at s = 0.25 / 0.35 / 0.45

| Players | Classic (new suggestion) | Ghosts | Fewer early deaths |
|---|---|---|---|
| 8 | 33 / 44 / 58 | 36 / 46 / 57 | 29 / 44 / 60 |
| 9 | 31 / 47 / 63 | 34 / 49 / 64 | 32 / 49 / 65 |
| 10 | 30 / 39 / 48 | 29 / 39 / 47 | 27 / 39 / 51 |
| 11 | 31 / 41 / 53 | 30 / 39 / 50 | 31 / 43 / 56 |
| 12 | 37 / 48 / 60 | 36 / 48 / 60 | 36 / 50 / 64 |
| 13 | 38 / 52 / 66 | 36 / 51 / 66 | 39 / 54 / 70 |
| 14 | 36 / 52 / 69 | 37 / 51 / 65 | 38 / 57 / 74 |

8–9 are unchanged from before and still hold (within 3 points of Classic at s = 0.35). The full split at s = 0.35 (Village / Mafia / Serial Killer), and how many days a game lasts:

| Players | Classic | Ghosts | Fewer early deaths | Days (Classic / Ghosts / Fewer) |
|---|---|---|---|---|
| 8 | 44 / 56 / 0 | 46 / 54 / 0 | 44 / 56 / 0 | 2.5 / 2.4 / 2.8 |
| 9 | 47 / 53 / 0 | 49 / 51 / 0 | 49 / 51 / 0 | 2.5 / 2.8 / 3.2 |
| 10 | 39 / 41 / 19 | 39 / 37 / 22 | 39 / 40 / 18 | 2.4 / 2.5 / 3.0 |
| 11 | 41 / 38 / 18 | 39 / 34 / 21 | 43 / 39 / 18 | 2.9 / 2.9 / 3.6 |
| 12 | 48 / 33 / 17 | 48 / 30 / 19 | 50 / 33 / 16 | 3.2 / 3.0 / 3.9 |
| 13 | 52 / 30 / 16 | 51 / 27 / 21 | 54 / 30 / 15 | 3.7 / 4.4 / 4.3 |
| 14 | 52 / 36 / 10 | 51 / 27 / 19 | 57 / 32 / 10 | 3.9 / 4.0 / 4.5 |

With the Ghosts preset the Serial Killer wins a few points more (its victims' roles stay hidden too).

For comparison, the presets against the old suggestion (2 Mafia) gave the Village 16 / 21 / 26 / 31 / 36 (Ghosts) and 15 / 21 / 26 / 31 / 38 (Fewer early deaths) at 10–14.

### Meter changes

- **The Serial Killer counts against the town**: −5, or −6 when protection can't stop it. It used to count 0, so the group's 2-Mafia setup scored −5 ("Balanced") while the Village won 26%; it scores −11 ("Leans Mafia").
- **An unstoppable Serial Killer no longer raises the neutral threat** (or brings the "neutral roles will dominate" warning): it doesn't win more often (14% either way at 12, 19–20% at 8); it costs the town a point instead.
- The new suggestions read as Balanced, as the simulations say: −3, −2, 0, +1 and −2 at 10–14, and every preset's suggestion at 10–14 is between −5 and +3. The meter doesn't see that a bigger game with the same Mafia favours the Village a little more (39% at 10, 52% at 14 for nearly the same score); all of them are within its Balanced band.

## Open questions (rules the group chose; not changed)

- Make "Jester wins, game goes on" the default.
- Let the Lover's partner keep their vote.
