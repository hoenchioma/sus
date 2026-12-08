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
  | Godfather | −9 (−11 when looking innocent: only with a Detective and another Mafia member in play) |
  | Roleblocker | −10 |
  | Detective | +7 |
  | Doctor | +3 |
  | Bodyguard | +2 |
  | Lover | +3 |
  | Vigilante | +3 |
  | Mayor | +3 |

  - Modifiers: −1 baseline, −2 when nothing is revealed on death, +4 for no kills on night 1, +6 when protectors can repeat targets, +2 when the dead can talk.
  - Balanced is ±5 (about one Villager either way).
- **New suggested setups for 5–15 players,** each validated at roughly 40–60% Village wins. 6, 10 and 15 players also turn on "No kills on night 1". (Since replaced by one deal order built around a group's 12-player setup; see below.)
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

## Suggestions that only grow: one deal order

A group played 12 with Godfather, 2 Mafia, Serial Killer, Detective, Doctor, Lover and 5 Villagers, with the Lover's partner dying when the Lover is voted out, an unstoppable Serial Killer, "at least half" the votes to eliminate and a random pick on a tied runoff, and liked it. It leaned Mafia in simulated games (the Village won 17–37% at 10–14), so the suggestion at 12 keeps its roles and house rules with **one Mafia member instead of two**, plus a Bodyguard, Vigilante, Mayor and Jester; 13 is the same with one more Villager.

The suggestions used to be balanced one size at a time, so they jumped around (the Doctor in at 8, out at 9 and back at 10; no kills on night 1 on and off four times). Now they are **monotonic**: every suggestion is the first n cards of one deal order, so going from n to n + 1 players adds exactly one card. No role ever leaves, no Villager turns into a role, and each rule switches at most once across 5–15 players. Above 15 each player adds a Villager. A test (`packages/engine/test/mafia-presets.test.ts`) checks this for Classic and every preset from 5 to 20.

### Method

- The same bot simulator as above, on the real engine: a ghost vote can't be cast again in the runoff of the day it was used, and with the ghost chat a dead Detective tells the other ghosts what they found and the ghosts agree on one target. Hidden reveals: a Detective's claim is believed less (75%) and the town learns nothing from each elimination. Village read skill s is the share of a townie's uninformed votes that land on a killer.
- With 12 fixed and the Villager count never falling, everything below 12 is a subset of 12's cards (so at most 2 Villagers and one of each role), and the order up to 12 is a permutation of them with the core (Godfather, Mafia, Serial Killer, Detective, Doctor, Lover) in by 10. Every such subset at 5–11 (3,851 mixes, with and without the house rules) was screened at 3,000 games at s = 0.35; then every chain from 5 to 12, for every size the house rules could start at, was scored as a whole (squared distance outside 42–52%, a little for distance from 47%, a penalty when the Serial Killer or the Mafia win under 8% / 15%). The best 76 chains were rerun at 10,000 games at s = 0.25, 0.35 and 0.45, along with each preset's variants, and the final lineups again straight from the engine's suggestions. At 10,000 games a win share is within about ±1 point.
- 14 and 15 add a second Mafia member, a Roleblocker or a Villager each, with and without no kills on night 1.

### What the simulations found

- **Adding a killer costs the Village 15–20 points at every size**; a town role or a Villager adds about 5–11. The band is 10 points wide, so the step that adds a killer can't stay in it: either the size before is high or the size it lands on is low. From 5 to 10 the order has to add two killers (the 12-player setup has three, and five players can't hold more than one), so two sizes land low (6 and 10) and the sizes before them a little high (5 and 9). No order does better: the most even ones leave one size about 6 points out and another about 4.
- **10 can't reach 42% with the house rules**, whatever four cards join the core: 37–40% (without them, up to 43%).
- **The house rules cost the Village 3–8 points**, most in Serial Killer games at 8–9. Starting them at 10 leaves 8 and 9 at about 52% and 61%; from 8 they keep 8–9 near the band.
- **No kills on night 1 is worth 4–8 points.** 14 needs it: 13 plus a Mafia member or a Roleblocker is 37% without it, and 13 plus a Villager 60%. Turned on any earlier it would push 12–13 to 56–62%, so it switches on at 14 and stays on.
- **A Jester that ends the game wins about a third of all games**; with "Jester wins, game goes on" it costs the Village 1–3 points, so every suggested Jester comes with that rule.
- **The Godfather looking innocent costs the Village about 6 points.** Hidden roles and ghost votes cost about 3.

### The suggestions

Each row adds one card to the row above. Win shares are Village / Mafia / Serial Killer (the rest are draws, 0–5%, up to 11% at 6–7 where the Godfather and the Serial Killer often end one-on-one) at s = 0.25, 0.35 and 0.45; **bold** is in the 42–52% target.

**Classic.** The house rules (the Lover's partner dies when the Lover is voted out, an unstoppable Serial Killer, at least half the votes, a random pick on a tied runoff) from 8, the Jester from 8 with "game goes on", no kills on night 1 from 14.

| Players | Adds | Lineup | s = 0.25 | s = 0.35 | s = 0.45 |
|---|---|---|---|---|---|
| 5 | | Godfather, Doctor, Lover, Vigilante, Villager | 44 / 56 / – | 54 / 46 / – | 64 / 36 / – |
| 6 | Serial Killer | Godfather, Serial Killer, Doctor, Lover, Vigilante, Villager | 28 / 30 / 31 | 35 / 28 / 28 | 43 / 24 / 24 |
| 7 | Detective | 6 + Detective | 38 / 23 / 30 | **46** / 20 / 26 | 54 / 18 / 23 |
| 8 | Jester; house rules | 7 + Jester | 39 / 24 / 32 | **46** / 21 / 28 | 55 / 18 / 23 |
| 9 | Bodyguard | 8 + Bodyguard | 44 / 23 / 30 | 54 / 18 / 25 | 64 / 15 / 19 |
| 10 | Mafia | core + Bodyguard, Vigilante, Jester, 1 Villager | 29 / 45 / 23 | 37 / 40 / 20 | 45 / 36 / 18 |
| 11 | Mayor | core + Bodyguard, Vigilante, Mayor, Jester, 1 Villager | 33 / 39 / 24 | **43** / 35 / 20 | 52 / 28 / 17 |
| 12 | Villager | core + Bodyguard, Vigilante, Mayor, Jester, 2 Villagers (the group's) | 37 / 38 / 22 | **48** / 31 / 18 | 61 / 24 / 14 |
| 13 | Villager | 12 + 1 Villager (the owner's pick) | 42 / 35 / 21 | 55 / 27 / 16 | 67 / 20 / 12 |
| 14 | Mafia; no kills on night 1 | 13 + a second Mafia member | 31 / 50 / 16 | **45** / 39 / 15 | 59 / 28 / 12 |
| 15 | Villager | 14 + 1 Villager | 35 / 46 / 17 | **50** / 34 / 14 | 65 / 24 / 10 |

"core" is Godfather, Mafia, Serial Killer, Detective, Doctor and Lover.

**Ghosts** deals the same cards; roles are never revealed on death, the dead have a ghost chat, guesses and one ghost vote, and the Lover's partner never dies on a vote (locked off, as in any game where roles aren't fully revealed on death, Hidden roles included: it would give the Lover and partner away). Hidden roles cost the Village a few points, so no kills on night 1 comes in at **10** instead of 14 (any earlier, 7–9 would be at 51–59%).

| Players | s = 0.25 | s = 0.35 | s = 0.45 |
|---|---|---|---|
| 5 | 40 / 59 / – | **51** / 49 / – | 63 / 37 / – |
| 6 | 25 / 32 / 33 | 33 / 30 / 29 | 40 / 27 / 27 |
| 7 | 35 / 24 / 34 | **44** / 21 / 30 | 54 / 18 / 25 |
| 8 | 39 / 20 / 34 | **49** / 18 / 28 | 57 / 16 / 23 |
| 9 | 43 / 19 / 33 | 54 / 15 / 27 | 64 / 13 / 21 |
| 10 (no kills on night 1 from here) | 29 / 35 / 30 | 39 / 31 / 26 | 51 / 25 / 22 |
| 11 | 33 / 33 / 29 | **45** / 28 / 24 | 59 / 20 / 19 |
| 12 | 36 / 31 / 28 | **51** / 23 / 22 | 66 / 17 / 16 |
| 13 | 40 / 29 / 26 | 56 / 22 / 19 | 70 / 14 / 14 |
| 14 | 25 / 48 / 22 | 38 / 40 / 19 | 52 / 30 / 16 |
| 15 | 28 / 46 / 21 | **42** / 37 / 17 | 58 / 26 / 14 |

**Fewer early deaths** keeps its rules everywhere (no kills on night 1, the Godfather looks innocent) and deals the **Bodyguard from the start, in the Lover's place**; the Lover joins at 9, where Classic adds the Bodyguard, so from 9 on the cards are Classic's. (Of the cards it could trade with, the Lover keeps 5 nearest the band: in the Villager's place 5 would be 68%, the Doctor's 65%, the Vigilante's 67%.) The house rules come in a count earlier than in Classic, at **7** (49% with them, 50% without, but the meter would read +6 without them).

**The Godfather only looks innocent with another Mafia member in play**, in any setup (locked off otherwise, like it is without a Detective): at 7–9 the Godfather is the only Mafia member, so a Godfather who looked innocent left the Detective nobody to find. In this preset that means from 10. Without it 7–9 gain the Village 4–7 points: 7 and 8 stay near the band, and 9 goes from 58% to 62%. No other order fixes 9: every chain to 12 that keeps the Detective in by 10 (all 62 mixes of 12's cards at 7–11 were run at 10,000 games, with the house rules from 7 or 8) has 9 at 61–64%, and putting the Mafia member at 9 instead gives 26–31% there. Orders that leave the Detective out until 11 do only a little better (9 at 60%).

| Players | Lineup | s = 0.25 | s = 0.35 | s = 0.45 |
|---|---|---|---|---|
| 5 | Godfather, Doctor, Bodyguard, Vigilante, Villager | 39 / 61 / – | 56 / 44 / – | 69 / 31 / – |
| 6 | + Serial Killer | 23 / 32 / 33 | 33 / 28 / 28 | 46 / 23 / 24 |
| 7 | + Detective; house rules | 38 / 22 / 37 | **49** / 18 / 32 | 61 / 14 / 24 |
| 8 | + Jester | 41 / 22 / 35 | 53 / 17 / 27 | 66 / 13 / 20 |
| 9 | + Lover (Classic's from here) | 49 / 19 / 29 | 62 / 15 / 22 | 74 / 10 / 16 |
| 10 | + Mafia | 26 / 48 / 22 | 36 / 42 / 18 | 48 / 35 / 14 |
| 11 | + Mayor | 32 / 43 / 23 | **44** / 36 / 18 | 57 / 28 / 14 |
| 12 | + Villager | 36 / 42 / 20 | **50** / 32 / 16 | 65 / 23 / 11 |
| 13 | + Villager | 42 / 36 / 19 | 57 / 28 / 14 | 71 / 19 / 9 |
| 14 | + Mafia | 26 / 56 / 15 | 40 / 46 / 12 | 54 / 34 / 10 |
| 15 | + Villager | 31 / 52 / 15 | **46** / 40 / 12 | 62 / 28 / 9 |

**Beginner** has its own order, with none of the roles marked as trickier (Serial Killer, Vigilante, Jester, Roleblocker; the lobby hides them while the preset is on). It used Classic's order before, so it dealt the Vigilante from 5, the Serial Killer from 6 and the Jester from 8, and from 8 it was Classic. Its cards are the Godfather, Mafia members, Detective, Doctor, Bodyguard, Lover, Mayor and Villagers. Every mix at 5–15 of the Godfather, a range of Mafia members for the count (none or one at 5–6, up to two or three at 13–15) and any of the five town roles (823 mixes) was run at 4,000 games at s = 0.35 with Classic's rule switches, and again at 3,000 for every other place the house rules (7–12) and no kills on night 1 (9–15) could switch on; every chain from 5 to 15 was scored as Classic's were, and the chosen one rerun at 10,000 games straight from the engine.

With no Serial Killer, the Mafia members are the killer steps, and each costs the Village about 15–25 points: from one Mafia member at 5 to four at 13, three of the eleven sizes land low and the ones before them high. No kills on night 1 comes in at **10**, with the second Mafia member; the house rules from 8, as in Classic.

| Players | Adds | s = 0.25 | s = 0.35 | s = 0.45 |
|---|---|---|---|---|
| 5 | Godfather, Detective, Doctor, Mayor, Villager | 51 / 49 | 61 / 39 | 69 / 31 |
| 6 | Mafia | 33 / 67 | 38 / 63 | 42 / 58 |
| 7 | Bodyguard | 42 / 58 | **49** / 51 | 57 / 43 |
| 8 | Villager; house rules | 37 / 63 | **48** / 52 | 60 / 40 |
| 9 | Villager | 43 / 57 | 56 / 44 | 69 / 31 |
| 10 | Mafia; no kills on night 1 | 28 / 72 | 39 / 61 | 55 / 45 |
| 11 | Lover | 37 / 63 | **51** / 49 | 65 / 35 |
| 12 | Villager | 43 / 57 | 59 / 41 | 74 / 26 |
| 13 | Mafia | 22 / 78 | 35 / 65 | 49 / 51 |
| 14 | Villager | 27 / 73 | **43** / 57 | 61 / 39 |
| 15 | Villager | 33 / 68 | **50** / 50 | 68 / 32 |

At 12–14 a Mafia member moves the Village about 30 points (12 is 59% with two, 27% with three), so one size there is far out wherever it goes: with a Villager at 13 and the Mafia member at 14, 13 would be 66%. Without a Mafia member at 6, a lone Godfather needs the Detective and Doctor in by 6 to keep 7 near the band once the Mafia member joins, and those put 6 at 70% or more.

**Hidden roles** deals Classic's cards and rules with nothing revealed on death, so the Lover's partner never dies on a vote (Classic's house rules would turn it on from 8). The Village wins 52 / 32 / 44 / 47 / 53 / 35 / 39 / 45 / 49 / 36 / 40% at 5–15 (s = 0.35).

The Serial Killer wins 14–28% in Classic once it's in (more in Ghosts, where its victims' roles stay hidden), and the Mafia 18–46%.

### Sizes outside the target, and the closest options

- **6 (35%; Ghosts and Fewer early deaths 33%):** the Serial Killer's step. A second killer at 6 reaches at most 41% (Godfather, Mafia, Detective, Doctor, Vigilante, Mayor), but every 5-card start that leads to it has the Village at 59% or more. Putting the step at 7 instead (Mafia, Doctor, Vigilante, 2 Villagers; then a Jester; the Serial Killer at 7) gives 45 / 55 / 36 at 5–7: the same gap, one size later.
- **10 (37%; Ghosts 39%, Fewer early deaths 36%):** the Mafia member's step, and at most 38–40% with the house rules whatever four cards join the core (the best, a Bodyguard, Vigilante, Mayor and Villager, comes after a 9 at about 58% that the meter calls leaning Village). Without the house rules 10 could reach 43%, but 8 and 9 would then be at about 52% and 61%.
- **9 (54%; Ghosts 54%, Fewer early deaths 62%):** the size before the Mafia member, which has to be 10 without one killer. Fewer early deaths is higher since its Godfather only looks innocent from 10 (see above).
- **Beginner 5 (61%), 6 (38%), 9 (56%), 10 (39%), 12 (59%), 13 (35%):** the Mafia members' steps at 6, 10 and 13, and the sizes before them (see above).
- **13 (55%; Ghosts 56%, Fewer early deaths 57%):** 12 plus a Villager, kept as chosen (12 is 48%).
- **5 (54%; Fewer early deaths 56%)**, **Ghosts 14 (38%)** and **Fewer early deaths 14 (40%)** are a little outside. 14 has the only Mafia step left after 13, and Ghosts and Fewer early deaths can't add no kills on night 1 there (they already have it); a Roleblocker in place of the second Mafia member would be 42% in Classic.

### Meter

The meter reads every Classic suggestion as Balanced (+1, −4, +3, +2, +4, −5, −2, 0, +2, −3, −1 at 5–15). In the presets it reads three as leaning, as the simulations also say, and these are left as they are; 10–12 and 14 are Balanced everywhere:

- **Ghosts at 6 leans Mafia (−6; the Village wins 33%).** It's the Serial Killer's step, as in Classic (−4, 35%), with hidden roles costing two more points. Putting a Bodyguard or the Jester at 6 and the Serial Killer at 7 (both kept monotonic) reads −1 to +1 at 6, but the Village wins 60–62% there and 37–39% at 7, which then reads −4 to −6.
- **Fewer early deaths at 9 leans Village (+8; 62%).** See the preset above: no order that keeps the Detective in by 10 brings it down. Its 7 and 8 read +5.
- **Beginner at 13 leans Mafia (−7; 35%):** the step that adds its third Mafia member (four with the Godfather; see above).

Earlier meter changes for the group's setup:

- **The Serial Killer counts against the town**: −5, or −6 when protection can't stop it. It used to count 0, so the group's 2-Mafia setup scored −5 ("Balanced") while the Village won 26%; it scores −11 ("Leans Mafia").
- **An unstoppable Serial Killer no longer raises the neutral threat** (or brings the "neutral roles will dominate" warning): it doesn't win more often (14% either way at 12, 19–20% at 8); it costs the town a point instead.

## Open questions (rules the group chose; not changed)

- Make "Jester wins, game goes on" the default (every suggestion with a Jester already sets it).
- Let the Lover's partner keep their vote.
