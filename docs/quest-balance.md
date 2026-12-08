# Polashi / Avalon balance notes

Tuned from about 510,000 simulated games played through the quest engine's own step functions. The bots reason about votes, chapter results and Spy claims; Merlin hides, evil coordinates, the Assassin reads voting patterns. Differences between setups are the reliable part; absolute win rates depend on how sharp the group is ("read skill").

## Findings

- **With no powers, the official 5–10 table is close to even at middling skill:** 55/53/52/51/50/51% good wins.
  - Small games lean slightly good.
  - Big games swing hard with group skill: at 15 players good wins 22% at low skill and 62% at high skill.
- **Power values:**

  | Power | Effect on good win rate |
  |---|---|
  | Percival | +9.6pp at 5–10 players, +5.3pp at 11+ |
  | Morgana | −4pp |
  | Mordred | about 0 (evil wins more chapters, but the Assassin's hit rate falls) |
  | Oberon | −11pp at 5–10 players, −16pp at 11+ (good loses its vote-reading signal) |
  | Spy | about +5pp, with no extra boost below 7 players |

- **The "Full" preset at 10–15 players leaned evil** (38–45% good) because Oberon is allowed from 10.
- **The house table at 15 (9 good / 6 evil) leaned evil** by 5–13pp compared with the 10-player game.

## What changed

- **Balance meter:**
  - Percival +4 (+2 at 11+)
  - Morgana −2
  - Mordred 0
  - Oberon −2 / −5 / −6 at ≤6 / 7–9 / 10+ players
  - Spy +2
  - Base offsets +2 / +1 / +1 at 5 / 6 / 7 players

  The fit error dropped from 8.5 to 2.2 points of win rate.
- **House table:**
  - 14 players now use teams 4/4/5/5/6.
  - 15 players are now 10 good / 5 evil, also with teams 4/4/5/5/6. Both now play like the official 10-player game.
- **Warnings:** Oberon at 7+ players warns that it helps evil a lot. The Spy warning just repeats the rulebook's 7+ advice.
- **Engine:** a vote record containing anyone who isn't seated is now rejected.

## Bigger teams for 11–15 players (December 2026)

Players asked for bigger teams in large groups: with the earlier house table, only about a third of the table was on each team, against 42% in the official 10-player game. About 300,000 more simulated games compared options at 11–15 players: no powers at read skill 0.4, 0.6 and 0.8, plus Percival, Morgana and the Spy at 0.6. The rule was the biggest teams that keep good within about 4 points of the official 10-player game, which gives good 54% (59% with those powers).

| Players | Teams | Good wins | With Percival, Morgana, Spy | On a team |
|---|---|---|---|---|
| 10, official | 3/4/4/5/5 | 54% | 59% | 42% |
| 11 | 4/4/5/5/6 (was 3/4/4/5/5) | 50% | 57% | 44% (was 38%) |
| 12 | 4/4/4/5/6 (was 3/4/4/5/5) | 52% | 56% | 38% (was 35%) |
| 13 | 4/4/5/5/6 (unchanged) | 51% | 55% | 37% |
| 14 | 4/5/5/6/6 (was 4/4/5/5/6) | 49% | 56% | 37% (was 34%) |
| 15 | 4/5/5/6/6 (was 4/4/5/5/6) | 49% | 57% | 35% (was 32%) |

**Findings:**
- **Each step up helps evil.** It costs good about 3–5 points, because a team with no evil on it gets rarer. "Much bigger" tables (for example 5/5/6/7/7) gave good only 39–46%.
- **12 players gets less.** It has the most evil for its size (5 of 12, against 33–38% at 11, 13, 14 and 15), so bigger middle rounds hurt good most there. A bigger first round costs good little, because nobody knows anything yet. So 12 grows in rounds 1 and 5.
- **13 stays as it was.** It already leaned slightly evil.
- **Balance meter:** unchanged. The new sizes sit at 49–52%, which its base of 0 already covers.

## A table per preset (December 2026)

The 7–15 tables below have since been replaced by ones that only grow with the player count: see [Tables that grow with the player count](#tables-that-grow-with-the-player-count-december-2026).

Full, with every character that fits (and the Spy from 7 players), is now the default; Beginner (no extra characters, formerly "First game") and Classic (Percival and Morgana) are the other presets. On the one table every game used before, the characters moved the odds a long way: with none of them good won 49–55%, with every one that fits 60–64% at 5–9 players (Percival and the Spy) and 40–46% at 10–15 (Oberon). So each preset now has its own table.

**Method.** About 1.1 million more simulated games, with the same bots as above, on the current engine. For each player count and preset, the candidates were tables whose rounds never shrink (steps of 0 or 1), with no team bigger than the good side and round 1 leaving out at least one good player; at 5–10 no round bigger than the official table's biggest. Each was screened with 1,000–2,200 games at read skill 0.6; the promising ones were run to 4,500 games or more at 0.6 (about ±1.5 points, 95%) and 1,500 at 0.4 and 0.8 (about ±2.5).

**The rule:**
- The goal is 47–53% good wins at read skill 0.6, and 25–75% at 0.4 and 0.8.
- An official 5–10 table stays wherever it was already within 4 points of even.
- Among the tables that meet the goal, the one with the most places on teams; on a tie, the one closer to 50%.
- A good/evil split one step from the usual one only where team sizes alone couldn't get close. Full at 9 has one evil more: sizes alone stayed at 59% or more. Full at 12–14 has one evil fewer: sizes alone only got there with 18–21 places on teams, fewer than the 21–24 of the house table that players had already asked to grow. One evil fewer at 7–8, or one more at 5–6, would give evil half the votes, and it wins about 99% of games by rejecting every team.
- Full at 15 keeps 10 good / 5 evil with smaller teams instead (see [Full at 15 and the Spy below 7](#full-at-15-and-the-spy-below-7-december-2026)): Polashi has only ten named good characters.
- Classic plays on whichever of Beginner's and Full's tables is closer to even for it, or on its own where neither is within 4 points.
- Round 4's two Betrayals from 7 players are unchanged.

Good wins at read skill 0.4 / 0.6 / 0.8. "Before" is the one table every preset used until now.

### Beginner

| Players | Before | Good wins | Now | Good wins |
|---|---|---|---|---|
| 5 | 3/2: 2/3/2/3/3 | 49 / 53 / 53 | unchanged | |
| 6 | 4/2: 2/3/4/3/4 | 50 / 54 / 53 | unchanged | |
| 7 | 4/3: 2/3/3/4/4 | 48 / 55 / 60 | 3/3/4/4/4 | 41 / 49 / 55 |
| 8 | 5/3: 3/4/4/5/5 | 40 / 52 / 55 | unchanged | |
| 9 | 6/3: 3/4/4/5/5 | 41 / 53 / 59 | unchanged | |
| 10 | 6/4: 3/4/4/5/5 | 38 / 53 / 64 | unchanged | |
| 11 | 7/4: 4/4/5/5/6 | 34 / 49 / 61 | 4/4/5/6/6 | 32 / 48 / 59 |
| 12 | 7/5: 4/4/4/5/6 | 31 / 52 / 66 | 4/4/5/5/6 | 28 / 49 / 62 |
| 13 | 8/5: 4/4/5/5/6 | 28 / 50 / 65 | 4/5/5/5/6 | 28 / 47 / 63 |
| 14 | 9/5: 4/5/5/6/6 | 29 / 49 / 63 | 4/5/5/6/7 | 29 / 50 / 61 |
| 15 | 10/5: 4/5/5/6/6 | 28 / 49 / 60 | 5/5/5/6/7 | 29 / 48 / 59 |

### Full

| Players | Before | Good wins | Now | Good wins |
|---|---|---|---|---|
| 5 | 3/2: 2/3/2/3/3 | 59 / 60 / 64 | unchanged, no Spy | 54 / 58 / 60 |
| 6 | 4/2: 2/3/4/3/4 | 62 / 63 / 61 | unchanged, no Spy | 55 / 59 / 61 |
| 7 | 4/3: 2/3/3/4/4 | 55 / 64 / 67 | 3/4/4/4/4 | 47 / 55 / 60 |
| 8 | 5/3: 3/4/4/5/5 | 55 / 61 / 64 | 4/5/5/5/5 | 48 / 54 / 56 |
| 9 | 6/3: 3/4/4/5/5 | 55 / 63 / 67 | **5/4**: 4/4/5/5/5 | 37 / 49 / 54 |
| 10 | 6/4: 3/4/4/5/5 | 37 / 45 / 51 | 4/4/4/4/4 | 38 / 47 / 53 |
| 11 | 7/4: 4/4/5/5/6 | 34 / 42 / 44 | 3/3/4/5/6 | 40 / 48 / 50 |
| 12 | 7/5: 4/4/4/5/6 | 28 / 42 / 53 | **8/4**: 4/4/4/5/6 | 40 / 47 / 53 |
| 13 | 8/5: 4/4/5/5/6 | 28 / 41 / 50 | **9/4**: 4/4/4/5/6 | 42 / 48 / 50 |
| 14 | 9/5: 4/5/5/6/6 | 27 / 40 / 49 | **10/4**: 4/4/5/6/6 | 42 / 48 / 49 |
| 15 | 10/5: 4/5/5/6/6 | 28 / 41 / 46 | 4/4/4/5/5 | 36 / 47 / 54 |

### Classic

| Players | Before | Good wins | Now | Good wins |
|---|---|---|---|---|
| 5 | 3/2: 2/3/2/3/3 | 55 / 57 / 58 | unchanged | |
| 6 | 4/2: 2/3/4/3/4 | 57 / 60 / 59 | unchanged | |
| 7 | 4/3: 2/3/3/4/4 | 52 / 58 / 64 | Full's: 3/4/4/4/4 | 45 / 51 / 55 |
| 8 | 5/3: 3/4/4/5/5 | 47 / 56 / 58 | Full's: 4/5/5/5/5 | 44 / 48 / 51 |
| 9 | 6/3: 3/4/4/5/5 | 46 / 57 / 62 | own: 4/5/5/5/5 | 41 / 51 / 54 |
| 10 | 6/4: 3/4/4/5/5 | 40 / 56 / 65 | own: 4/5/5/5/5 | 32 / 50 / 58 |
| 11 | 7/4: 4/4/5/5/6 | 36 / 51 / 64 | Beginner's: 4/4/5/6/6 | 35 / 51 / 62 |
| 12 | 7/5: 4/4/4/5/6 | 31 / 53 / 67 | Beginner's: 4/4/5/5/6 | 30 / 51 / 64 |
| 13 | 8/5: 4/4/5/5/6 | 31 / 50 / 65 | Beginner's: 4/5/5/5/6 | 30 / 49 / 64 |
| 14 | 9/5: 4/5/5/6/6 | 28 / 52 / 62 | Beginner's: 4/5/5/6/7 | 30 / 50 / 65 |
| 15 | 10/5: 4/5/5/6/6 | 31 / 49 / 62 | Beginner's: 5/5/5/6/7 | 31 / 48 / 61 |

At 0.6, Classic on the table it doesn't use: Beginner's gave 52 / 56 / 57 / 56% at 7–10; Full's gave 44 / 56% at 9–10 and 55 / 57 / 56 / 53 / 54% at 11–15. At 5–6 all three presets share the official table.

**Findings:**
- **Full at 5–6 can't be evened out by team sizes.** Good wins about 60% whatever the sizes, and one evil more gives evil half the votes. It keeps the official table. Full now leaves the Spy out below 7 players, as the rulebook advises, which brings it to 58–59% (the meter shows +3 / +4).
- **Full at 7–8 gets as close as the limits allow: 55% and 54%.** Evening them out fully takes a round-1 team of the whole good side (4/4/4/4/4 at 7 gives 50%; 5/5/5/5/5 at 8 gives 51%).
- **Full depends less on how sharp the group is.** At 9–15 it now gives good 36–42% at read skill 0.4 and 48–54% at 0.8. Beginner's spread there is 28–41% to 59–64%.
- **Beginner 7 was the only official table outside 4 points (55%).**

**Which table a game uses** follows the characters that are on once the seat cap is applied, not the preset's label (`questTableId` in `packages/engine/src/quest/balance.ts`):
1. A preset's own characters, as they come out at this count, play with that preset's table.
2. Any other mix plays with whichever table in use at this count the balance meter rates closest to even. For example, Percival or the Spy alone at 7–8 lean good, so they get Full's bigger teams. Oberon alone at 10+ leans evil, so he gets Full's smaller ones. Full without Oberon at 11+ gets Beginner's.

A host's own team sizes still win. A dealt game keeps the sizes it was dealt with (saved with it), and a game saved before sizes were saved replays with the one table of its time. A game's record keeps the team sizes it was dealt with (`settings.teams`, from record version 3). The one-phone upload check accepts a deck with any good/evil split one of the tables has at that player count, or the earlier one-table split: not only the one these rules get now, since which table a mix plays with follows the meter's bases, and those get retuned. A split no table has is still refused.

**Balance meter:**
- Each table has its own base per player count, fitted so each preset on its own table reads its measured lean.
- Percival is now worth +3 at 10 players (+4 at 5–9, +2 at 11+), which fits both Classic and Full there.
- The other characters' values are unchanged.
- Checked against 24 toggled setups (2,000 games each) on the tables the rule picks: the meter's estimate was off by 2.0 points of win rate on average (largest 4.1).
- The Oberon warning now shows only when the setup leans evil by 3+ meter points (about 42% or less). Full's own table makes up for Oberon, so Full no longer triggers it.

## Full at 15 and the Spy below 7 (December 2026)

Two changes to Full, and the numbers behind them: about 120,000 more simulated games with the same bots.

**Full at 15 keeps 10 good / 5 evil.** Polashi has ten named good characters (Mir Madan, Mohon Lal and eight others), so an eleventh good player, as in the 11/4 split above, would be dealt a generic Avalon "Loyal Servant" card. Full at 15 keeps the usual split and gets smaller teams instead. The rule: the biggest table, rounds never shrinking (steps of 0 or 1) and round 1 leaving out at least one good player, that gets good to about 47% at read skill 0.6. Each candidate was run 4,500–10,000 games at 0.6 (about ±1–1.5 points); the closest ones 2,000 more at 0.4 and 0.8.

| Teams (10 good / 5 evil) | Places | Good wins at 0.6 | At 0.4 / 0.8 |
|---|---|---|---|
| 4/5/5/6/6 (the 11–15 house table) | 26 | 41 | 28 / 46 |
| 4/4/5/5/6 | 24 | 44 | |
| 4/5/5/5/5 | 24 | 42 | |
| 4/4/4/5/6 | 23 | 45.5 | 34 / 54 |
| 4/4/5/5/5 | 23 | 45 | |
| 3/4/5/5/6 | 23 | 44 | |
| **4/4/4/5/5 (chosen)** | 22 | **47.1** | **36 / 54** |
| 3/4/4/5/6 | 22 | 47.1 | 35 / 55 |
| 3/4/5/5/5 | 22 | 45 | |
| 4/4/4/4/5 | 21 | 48 | |

- 4/4/4/5/5 and 3/4/4/5/6 tie; 4/4/4/5/5 has the bigger first round, which costs good little because nobody knows anything yet.
- 4/4/4/5/6, one place bigger, stays at 45.5% over 10,000 games.
- Mixes with Oberon at 15 that play on Full's table get the same.
- **Test:** every Polashi deal at 5–15 players, with any mix of characters, gets a named card for every seat. Avalon is unaffected.

**No Spy in Full below 7 players.** Full's Spy is now set to "from 7 players" (`lady: 'from7'`). Like the cap on evil characters, it's worked out from the player count each time, so a room opened at 6 that grows to 7 brings the Spy in, and one that shrinks below 7 leaves it out. Small rooms open without the "Spy at 7+" warning. A host who turns the Spy on or off by hand keeps that choice at any count.

Full without the Spy at 5–6 is the same set of characters as Classic there (only Morgana fits, with Percival), and plays on the official table, as every preset does at 5–6. Good wins, at 0.4 / 0.6 / 0.8 (3,000 / 6,000 / 3,000 games):

| Players | Table | With the Spy (before) | Without |
|---|---|---|---|
| 5 | 3/2: 2/3/2/3/3 | 59 / 60 / 64 | 54 / 58 / 60 |
| 6 | 4/2: 2/3/4/3/4 | 62 / 63 / 61 | 55 / 59 / 61 |

Other sizes don't help: the best Classic tables at 5–6 measured 58–59%, and one evil more gives evil half the votes.

**Balance meter:** Full's base at 15 is now +2.8, fitted to the new table, so Full at 15 reads −1 (about 47%). At 5–6 Full reads +3 / +4 without the Spy (about 58% / 60%), and +5 / +6 with it.

**Lobby sizes from the server.** In the lobby, the server now sends the split and standard team sizes it will deal with (`table` in the room view), and the lobby shows those, and the server's balance meter, instead of working them out on the phone. A phone with an older copy of the app cached still works them out itself, so it can show the earlier sizes until it updates. That can't be fixed after the fact, but from this version on, a phone shows whatever table its server deals. A new phone talking to an older server, which sends no `table`, works them out itself as before.

## Tables that grow with the player count (December 2026)

The per-preset tables above jumped about from one player count to the next: Full went from 4/4/4/4/4 at 10 to 3/3/4/5/6 at 11 (round 1 shrinks) and from 4/4/5/6/6 at 14 to 4/4/4/5/5 at 15; Beginner's round 4 went from 6 at 11 to 5 at 12; Classic went from 4/5/5/5/5 at 10 to 4/4/5/6/6 at 11. Each had been picked size by size. Now, from 7 players up, adding a player never makes anything smaller:
- no round's team is smaller at n + 1 players than at n, and nor is the total of places on teams (it grows by 0–3 a step);
- the good count and the evil count never go down.

5–6 keep the official tables. The other limits stay: round 1 leaves out at least one good player, no team is bigger than the good side, at 5–10 no round is bigger than the official table's biggest, rounds within a table never shrink (steps of 0 or 1), and round 4 needs two Betrayals from 7 players. Full keeps its splits: 5/4 at 9, one evil fewer at 12–14 (8/4, 9/4, 10/4) and 10 good / 5 evil at 15.

**Method.** About 360,000 more simulated games with the same bots, on top of the earlier screens. For each preset, every table measured with 2,200+ games at read skill 0.6 (and 25–75% at 0.4 and 0.8 where measured) was a candidate, and the search ran over whole 7–15 sequences, not size by size: first the fewest points outside 47–53% at 0.6 (squared, so one far-off size counts more than several near ones), then the fewest steps of more than 2 places, then the most places. The chosen tables were run to 4,500+ games at 0.6 and 1,500+ at 0.4 and 0.8.

Good wins at read skill 0.4 / 0.6 / 0.8; "Before" is the per-preset table this replaces.

### Beginner

| Players | Good / evil | Teams (places) | Good wins | Before | Good wins before |
|---|---|---|---|---|---|
| 7 | 4/3 | 3/3/4/4/4 (18) | 41 / 49 / 55 | same | |
| 8 | 5/3 | 3/4/4/5/5 (21) | 40 / 52 / 55 | same | |
| 9 | 6/3 | 3/4/4/5/5 (21) | 41 / 53 / 59 | same | |
| 10 | 6/4 | 3/4/4/5/5 (21) | 38 / 53 / 64 | same | |
| 11 | 7/4 | 4/4/5/5/5 (23) | 35 / 50 / 61 | 4/4/5/6/6 | 32 / 48 / 59 |
| 12 | 7/5 | 4/4/5/5/6 (24) | 28 / 49 / 62 | same | |
| 13 | 8/5 | 4/5/5/5/6 (25) | 28 / 47 / 63 | same | |
| 14 | 9/5 | 4/5/5/6/7 (27) | 29 / 50 / 61 | same | |
| 15 | 10/5 | 5/5/5/6/7 (28) | 29 / 48 / 59 | same | |

Only 11 changes: one place fewer, so 12 no longer has a smaller round 4. The official 8–10 table stays.

### Classic

| Players | Good / evil | Teams (places) | Good wins | Before | Good wins before |
|---|---|---|---|---|---|
| 7 | 4/3 | 3/4/4/4/4 (19) | 45 / 51 / 55 | same (Full's) | |
| 8 | 5/3 | 3/4/5/5/5 (22) | 43 / 52 / 57 | 4/5/5/5/5 (Full's) | 44 / 48 / 51 |
| 9 | 6/3 | 4/5/5/5/5 (24) | 41 / 51 / 54 | same | |
| 10 | 6/4 | 4/5/5/5/5 (24) | 32 / 50 / 58 | same | |
| 11 | 7/4 | 4/5/5/5/6 (25) | 33 / 50 / 62 | 4/4/5/6/6 (Beginner's) | 35 / 51 / 62 |
| 12 | 7/5 | 4/5/5/5/6 (25) | 28 / 49 / 63 | 4/4/5/5/6 (Beginner's) | 30 / 51 / 64 |
| 13 | 8/5 | 4/5/5/6/6 (26) | 27 / 48 / 62 | 4/5/5/5/6 (Beginner's) | 30 / 49 / 64 |
| 14 | 9/5 | 4/5/5/6/7 (27) | 30 / 50 / 65 | same (Beginner's) | |
| 15 | 10/5 | 5/5/5/6/7 (28) | 31 / 48 / 61 | same (Beginner's) | |

Classic now has a table of its own at every count from 7, a step bigger than Beginner's from 11 (its round 2 never drops back from 5). At 8 it takes 3/4/5/5/5 instead of Full's 4/5/5/5/5, which grew by 5 places from 7.

### Full

| Players | Good / evil | Teams (places) | Good wins | Before | Good wins before |
|---|---|---|---|---|---|
| 7 | 4/3 | 3/4/4/4/4 (19) | 47 / 55 / 60 | same | |
| 8 | 5/3 | 4/4/4/4/5 (21) | 52 / **61** / 64 | 4/5/5/5/5 | 48 / 54 / 56 |
| 9 | 5/4 | 4/4/4/4/5 (21) | 42 / 53 / 59 | 4/4/5/5/5 | 37 / 48 / 52 |
| 10 | 6/4 | 4/4/4/4/5 (21) | 35 / 47 / 52 | 4/4/4/4/4 | 38 / 47 / 53 |
| 11 | 7/4 | 4/4/4/4/5 (21) | 37 / 47 / 53 | 3/3/4/5/6 | 40 / 48 / 50 |
| 12 | 8/4 | 4/4/4/5/5 (22) | 40 / 47 / 51 | 4/4/4/5/6 | 40 / 47 / 53 |
| 13 | 9/4 | 4/4/4/5/5 (22) | 43 / 50 / 53 | 4/4/4/5/6 | 42 / 48 / 50 |
| 14 | 10/4 | 4/4/4/5/5 (22) | 46 / 51 / 55 | 4/4/5/6/6 | 42 / 48 / 49 |
| 15 | 10/5 | 4/4/4/5/5 (22) | 36 / 47 / 54 | same | |

(10, 12 and 15 measure 46.9, 46.9 and 46.8% at 0.6.)

**Full at 8 can't get into range.** Every character that fits leans good at 7–8 (Percival and the Spy, with three evil) and evil from 10 (Oberon), so Full wants big teams at 8 and small ones from 10 up, and teams that only grow can't have both. At 8 every table of 20–22 places gives good about 61% (4/4/4/4/4: 62; 4/4/4/4/5: 61; 4/4/4/5/5: 61; the official 3/4/4/5/5: 61); bigger ones get closer (4/4/5/5/5: 56.5; 4/5/5/5/5: 54) but then every table from 9 to 15 must be at least that big:

| Full's teams from 8 up at least | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 |
|---|---|---|---|---|---|---|---|---|
| 4/4/4/4/5 (chosen) | 61 | 53 | 47 | 47 | 47 | 50 | 51 | 47 |
| 4/4/5/5/5 | 56.5 | 48 | 42 | 42 | 44 | 47 | 49 | 45 |
| 4/5/5/5/5 | 54 | 43 | – | – | 41.5 | 43.5 | 49 | 42 |

Good wins at 0.6 (– not measured; the 4/5/5/5/5 row's 9 and 12–14 from 1,200 games each). One size at 61% (where the official table also gives 61%) was preferred to four sizes at 42–45%. Full at 7 is 55%, as close as the round-1 limit allows (4/4/4/4/4 would take every good player on round 1).

**Full at 12–15.** With 15 at 10 good / 5 evil, its teams cap every table below it. Two caps were compared (good wins at 0.6):

| 12–15 teams | 12 (8/4) | 13 (9/4) | 14 (10/4) | 15 (10/5) |
|---|---|---|---|---|
| **4/4/4/5/5 (chosen)** | 46.9 | 50.3 | 50.7 | 46.8 |
| 4/4/4/5/6 | 47.2 | 48.1 | 51.4 | 45.5 |
| 4/4/5/5/5 | 43.6 | 47.2 | 49.2 | 44.8 |

4/4/4/5/6, one place bigger, would leave 15 leaning evil (45.5%); 4/4/4/5/5 keeps all four within 47–53 (12 and 15 at its edge). 12–14 lose 1–3 places against the tables before.

**Sizes out of range** at read skill 0.6: Full at 8 (61%; closest in an only-growing sequence) and Full at 7 (55%, as before). Full at 5–6 is unchanged (58–59%, see above). Every other preset and size is within 47–53%; at 0.4 and 0.8 all are within 27–65%.

**Which table a toggled mix plays with** still follows `questTableId`: a preset's own characters get its table, any other mix the table the meter rates closest to even. Classic's table is now one of the choices at every count from 7, so some mixes moved: Percival or the Spy alone at 8 now get Classic's table (Full's at 8 is no longer the biggest), Mordred alone or with Classic's characters at 11–14 Classic's instead of Beginner's, and Percival with Oberon and the Spy at 14 Classic's 9/5 instead of Full's 10/4. None of these tables has been live, so no dealt game is affected.

**Balance meter:** the bases were refitted so each preset on its own table reads what it measured (Full at 8 now reads +4, about 61%). Checked against 24 toggled setups (2,000 games each) on the tables the rule picks: off by 1.8 points of win rate on average (largest 3.7).

## The rulebook at 5–10 (December 2026)

The owner pointed out that the official 5–10 table is playtested, so a simulator that finds it leaning good is more
likely to be off than the rulebook. The simulator agreed: at read skill 0.6, the one these notes called "middling",
the base game (no characters) on the official table came out at 52–55% for good, and at 0.4 at 38–48%. The bots'
skill is a free parameter, so it was calibrated against the rulebook instead of guessed:

| Read skill | 5 | 6 | 7 | 8 | 9 | 10 | Average |
|---|---|---|---|---|---|---|---|
| 0.45 | 51.0 | 51.6 | 47.9 | 43.8 | 46.0 | 40.5 | 46.8 |
| 0.5 | 51.9 | 51.6 | 49.7 | 46.1 | 50.2 | 45.5 | 49.2 |
| **0.55** | 51.0 | 52.7 | 52.4 | 49.5 | 49.9 | 46.9 | **50.4** |
| 0.6 | 53.0 | 53.7 | 54.6 | 52.0 | 53.4 | 52.8 | 53.3 |

Good wins, base game on the official 5–10 table, 4,000–5,000 games each. From here on, "middling" means **0.55**.

**5–10 is now the rulebook's table for every preset**, sizes and split, with one change kept from before: Full at 9
deals 5 good / 4 evil (51% at 0.55, against about 63% with 6/3). The characters still tip the official table, and the
balance meter shows it (good wins at 0.55):

| Players | Classic | Full |
|---|---|---|
| 7 | 56.8 | 61.1 |
| 8 | 53.5 | 57.5 |
| 9 | 55.3 | 50.6 (5/4) |
| 10 | 51.2 | 42.3 |

**11–15 was searched again at 0.55**, growing from the official 10-player sizes (3/4/4/5/5):
- The candidates were every table at least that big in each round, with rounds that never shrink and grow by 0–1, round 1 below the good count, no round over 7 and at most 29 places: 390 tables over the three presets and 5 counts.
- The good and evil split per count is as before: Full has one evil fewer at 12–14 and 10 good / 5 evil at 15.
- Each candidate got 1,000 games. Those within 4 points of even got 2,000 more.
- The search ran over whole 11–15 sequences, as before: fewest points outside 47–53% (squared), then the fewest steps of more than 2 places, then the most places.
- The chosen tables then got 2,000 more games at 0.55, and 1,500 each at 0.4 and 0.8.

Good wins at read skill 0.4 / 0.55 / 0.8 (the 0.55 numbers from 3,000–5,000 games):

| Players | Beginner | | Classic | | Full | |
|---|---|---|---|---|---|---|
| 11 | 7/4: 3/4/4/5/6 | 36 / 50.0 / 60 | 7/4: 4/4/4/5/6 | 38 / 51.5 / 65 | 7/4: 3/4/4/5/5 | 41 / 43.8 / 49 |
| 12 | 7/5: 3/4/4/5/6 | 29 / 47.9 / 66 | 7/5: 4/4/4/5/6 | 31 / 48.4 / 68 | 8/4: 3/4/4/5/6 | 42 / 47.1 / 51 |
| 13 | 8/5: 4/4/4/5/6 | 31 / 46.9 / 66 | 8/5: 4/4/5/5/6 | 31 / 46.7 / 65 | 9/4: 3/4/4/5/6 | 43 / 48.5 / 53 |
| 14 | 9/5: 4/4/4/5/6 | 35 / 48.6 / 66 | 9/5: 4/4/5/6/7 | 31 / 47.0 / 66 | 10/4: 3/4/4/5/6 | 46 / 52.1 / 56 |
| 15 | 10/5: 4/5/5/5/6 | 32 / 45.8 / 61 | 10/5: 4/4/5/6/7 | 31 / 47.3 / 62 | 10/5: 3/4/4/5/6 | 35 / 45.0 / 54 |

- The tables are smaller than the ones chosen at 0.6: a slightly weaker read helps evil, so good needs less room.
- **Full at 11 and 15 stays a little evil** (44–45%) on every table that fits the sequence: Oberon takes away good's best signal, and Full's sizes from 11 up are already the smallest that grow from 10. The same is true of the official Full at 10 (42%).
- The step from the official 7 to 8 adds 5 places, more than the at-most-3 rule allows elsewhere; it is the rulebook's own step and stays.

**Balance meter:** the bases were refitted to the 0.55 measurements. On the official table the meter predicts Classic and Full at 7–10 within about 3 points of what was simulated (Full at 7: +5, about 62%; Full at 10: −4, about 40%).
