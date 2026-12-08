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
- **New suggested setups for 5–15 players,** each validated at roughly 40–60% Village wins. 6, 10 and 15 players also turn on "No kills on night 1". (10–14 have since become a group's setup; see below.)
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

A group played 12 with Godfather, 2 Mafia, Serial Killer, Detective, Doctor, Lover and 5 Villagers, with the Lover's partner dying when the Lover is voted out, an unstoppable Serial Killer, "at least half" the votes to eliminate and a random pick on a tied runoff, and liked it. That is now the suggestion at 12, scaled to 10–14, and two new presets keep dead players busy (Ghosts) or alive longer (Fewer early deaths).

### Method

- The same bot simulator as above (bots on the real engine), extended for this: a ghost vote can't be cast again in the runoff of the day it was used (as on phones), and with the ghost chat a dead Detective tells the other ghosts what they found and the ghosts agree on one target. Hidden reveals are modelled as before: a Detective's claim is believed less (75%) and the town learns nothing from each elimination. Ghost guesses don't change anything for the living, so they aren't modelled.
- 10,000–20,000 games per setup, at village read skill s = 0.25, 0.35 and 0.45 (the share of a townie's uninformed votes that land on a killer). Choices were made on the average difference over the three skills; the tables give s = 0.35 unless they say otherwise.
- Win shares are Village / Mafia / Serial Killer; the rest are draws (2–7%).

### Scaling the group setup to 10–14

Only the Villagers (or one Mafia member, or the Serial Killer) could change. Closest to 12's split at every skill (sum of the three differences, averaged over the skills):

| Players | Setup | V / M / SK (s = 0.25) | V / M / SK (0.35) | V / M / SK (0.45) |
|---|---|---|---|---|
| 10 | 3 Villagers | 13 / 69 / 15 | 17 / 68 / 14 | 21 / 64 / 13 |
| 11 | 4 Villagers | 16 / 66 / 16 | 21 / 62 / 14 | 28 / 57 / 13 |
| **12** | **5 Villagers (as played)** | **19 / 63 / 15** | **26 / 58 / 14** | **34 / 52 / 13** |
| 13 | 6 Villagers | 22 / 60 / 16 | 31 / 53 / 14 | 42 / 45 / 12 |
| 14 | 7 Villagers | 27 / 56 / 15 | 37 / 48 / 13 | 49 / 38 / 11 |

The alternatives were further off: one Mafia member fewer at 10 (36 / 42 / 20) or 11 (42 / 37 / 19), one more at 14 (19 / 70 / 10), or no Serial Killer at 10 (28 / 72 / 0). The setup leans Mafia: the Serial Killer costs the town about 20 points (26% with it at 12, 45% with a Villager instead), while its own wins are steady at 12–15%. Its house rules barely matter (each within ±2 points).

### What the hidden-roles ghost rules cost, and the Ghosts preset

Roles hidden on death, the ghost chat and a one-use ghost vote together cost the Village 8–9 points at 8–9 players and 1–5 at 10–14 (no ghost vote: about 2 points less at 11–14, but 1–3 more at 8–9, where dead Mafia ghost-voting with their team outweighs the town's ghosts). A ghost vote every day instead of once would give back 2–5 points, but it lets the dead outvote the living late in the game, so the preset keeps the existing one-use vote and makes up the difference with roles and rules instead. Village wins (%) for each fix, against the Classic suggestion:

| Players | Classic | Ghost rules only | Chosen fix | With it |
|---|---|---|---|---|
| 8 | 44 | 36 | an extra Bodyguard and Lover (for 2 Villagers) | 46 |
| 9 | 46 | 37 | a Doctor (for a Villager) | 49 |
| 10 | 17 | 14 | no kills on night 1 | 16 |
| 11 | 20 | 19 | no kills on night 1 | 21 |
| 12 | 27 | 23 | no kills on night 1 | 26 |
| 13 | 31 | 27 | no kills on night 1 | 31 |
| 14 | 37 | 33 | no kills on night 1 | 37 |

Other fixes tried: a Vigilante (as close at 10–13, 2–4 points short at 8 and 14), a Bodyguard or a Mayor (2–10 short), a Bodyguard and a Mayor (2–6 short), or no kills on night 1 at 8–9 (3–7 too many).

### Fewer early deaths

No kills on night 1 plus an extra Bodyguard (for a Villager) gives the Village 3–18 points (the most at 8–9). The counterweights the owner suggested, an extra Mafia member or a Roleblocker in place of a Villager, take away far too much (the Village falls to 4–23%). A Godfather who looks innocent to the Detective gives back almost exactly the right amount; at 13–14, also making one Mafia member a Roleblocker brings it closer still.

### Results: Village win % at s = 0.25 / 0.35 / 0.45

| Players | Classic (new suggestion) | Ghosts | Fewer early deaths |
|---|---|---|---|
| 8 | 33 / 45 / 57 | 36 / 46 / 56 | 29 / 45 / 61 |
| 9 | 32 / 47 / 63 | 33 / 49 / 63 | 32 / 49 / 65 |
| 10 | 13 / 17 / 21 | 12 / 16 / 22 | 12 / 15 / 21 |
| 11 | 15 / 21 / 27 | 15 / 21 / 30 | 14 / 21 / 28 |
| 12 | 19 / 26 / 34 | 19 / 26 / 36 | 18 / 26 / 38 |
| 13 | 22 / 30 / 42 | 22 / 31 / 43 | 21 / 31 / 43 |
| 14 | 26 / 37 / 49 | 24 / 36 / 50 | 25 / 38 / 53 |

The full split at s = 0.35 (Village / Mafia / Serial Killer), and how many days a game lasts:

| Players | Classic | Ghosts | Fewer early deaths | Days (Classic / Ghosts / Fewer) |
|---|---|---|---|---|
| 8 | 45 / 55 / 0 | 46 / 54 / 0 | 45 / 55 / 0 | 2.5 / 2.4 / 2.8 |
| 9 | 47 / 53 / 0 | 49 / 51 / 0 | 49 / 51 / 0 | 2.5 / 2.8 / 3.2 |
| 10 | 17 / 67 / 14 | 16 / 60 / 18 | 15 / 66 / 15 | 2.3 / 3.1 / 3.0 |
| 11 | 21 / 62 / 15 | 21 / 56 / 19 | 21 / 63 / 15 | 2.7 / 3.5 / 3.4 |
| 12 | 26 / 58 / 14 | 26 / 50 / 18 | 26 / 57 / 14 | 3.1 / 3.9 / 3.9 |
| 13 | 30 / 54 / 14 | 31 / 47 / 18 | 31 / 56 / 12 | 3.5 / 4.3 / 4.3 |
| 14 | 37 / 48 / 13 | 36 / 44 / 17 | 38 / 50 / 12 | 3.9 / 4.6 / 4.6 |

With the Ghosts preset the Serial Killer wins a little more (its victims' roles stay hidden too), and both presets add most of a day to a 10–14 player game.

### Meter changes

- **The Serial Killer now counts against the town**: −5, or −6 when protection can't stop it. It used to count 0, so the group setup scored −5 ("Balanced") while the Village won 26%; it now scores −11 ("Leans Mafia"; −15 at 10, −7 at 14).
- **An unstoppable Serial Killer no longer raises the neutral threat** (or brings the "neutral roles will dominate" warning): it doesn't win more often (14% either way at 12, 19–20% at 8); it costs the town a point instead.
- Each preset's suggestion scores within 2 points of the Classic one at the same count.

## Open questions (rules the group chose; not changed)

- Make "Jester wins, game goes on" the default.
- Let the Lover's partner keep their vote.
