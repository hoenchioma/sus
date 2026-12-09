# Sus

A helper app for in-person party games: the social deduction games Mafia / Werewolf, Polashi / Avalon and Chameleon, and the team word game Codenames.

- **Mode 1 — Host tracker:** one phone; the host runs the game out loud and the app tracks choices, deaths, votes, and lets you step back and forth.
- **Mode 2 — Everyone on their phone:** the app runs the game, with an optional TV dashboard.

In Mode 2 the first person in a room is its host. If the host's phone drops for more than a minute, the next person who's really there stands in (a phone that has said nothing for 35 seconds counts as gone, even if it never disconnected), and the host gets the room back the moment they return. Handing over, or leaving on purpose, passes it on for good.

A phone that drops comes back on its own: it remembers the room. A phone that has lost that (the link reopened in another browser, or the iPhone home-screen app instead of Safari) types the same name to get its seat back (**Rejoin by name**, on unless the host turns it off in the host menu). From the same phone, that's straight back in; from another phone, the host gets an Allow / Deny prompt first, so nobody can take a seat, or see its role, just by typing a name. If the player is away, the new phone shares the seat with their own phone; if they're here right now, the host sees it as **switching phones**, and allowing it signs the old phone out. There are no rejoin codes. The host menu and the lobby also have **Share room link**, which opens the phone's share sheet (or copies the link) to send in a chat.

Who is in the game:
- **Offline isn't out.** A player whose phone goes offline stays in the game, and the game waits for them when it needs them (a vote, a night action, a card); back, they carry on. The host's phone says who is offline, with **Remove from game** and **Keep waiting** (it comes back if they drop again later). The host's **Skip waiting** still moves the game on, counting missing answers the usual way.
- **Kick** (host menu, or the ✕ in the lobby): in a game, out of this game and back for the next one; their phone stays and watches. In the lobby, out of the lobby, free to join again.
- **Ban:** out of the game or the lobby, and kept out of the room (by name, phone, stats device or saved link) until the host unbans them from the **Banned** list in the host menu.
- **Leave** is at the top of every menu, and says first what leaving means for that game at that moment. Leaving during a game takes you out of it; coming back to the room, you watch, and you're in the next lobby.
- Someone who arrives after a game started watches it and is in the next lobby. A player out of a game sees nothing private from it.

**Sound.** With no TV connected, the host's phone is the room's one speaker (the other phones stay quiet): it plays the game's sounds and spoken lines, saying what is happening at each step. Its sound starts on, with a 🔊/🔇 button whose choice the phone remembers. Browsers only allow sound after a tap, so the host's first tap anywhere turns it on; if something is due to play before then, the host's phone shows **Tap to turn on sound**, and that tap plays it. Once a TV is connected, the TV speaks instead and the phone stays quiet.

## Games

### Mafia / Werewolf

A hidden team kills one player each night; everyone else talks it out by day and votes someone out. The town wins by removing every killer. The Mafia wins once it matches the rest in number, but only after any Serial Killer is dead. If nobody survives, it's a draw. For 5+ players (up to 20 on phones). The setup screen suggests a balanced mix for the player count and scores any mix you pick.

The two games play by the same rules; only the names, art and narration differ. Each role is listed below as **Mafia name / Werewolf name**. Each role card also tells a short, quirky story about its character in each skin (the Lover who protects her beloved with black magic, the Jester who has rigged the town hall with fireworks), which hints at the power; the power itself is spelled out underneath in its own colour, and the rules for the game's settings below that.

| Role | Team | Power |
|---|---|---|
| **Civilian / Villager** | Town | No power: just your wits and your vote. |
| **Mafia / Werewolf** | Mafia | Picks a victim with the rest of the team each night. |
| **Godfather / Alpha Wolf** | Mafia | Leads the team and has the final say on the kill. Optionally looks innocent to the Detective. |
| **Roleblocker / Witch** | Mafia | Cancels one player's power each night. |
| **Doctor / Healer** | Town | Protects one player from being killed each night. |
| **Detective / Seer** | Town | Checks one player each night: Mafia or not? |
| **Bodyguard / Guardian** | Town | Guards one player and dies in their place if they're attacked. |
| **Lover** | Town | Protects a partner each night. If the Lover dies at night, the partner dies too. The partner is named in the morning and can't vote that day. |
| **Vigilante / Hunter** | Town | One shot at night, once per game. |
| **Mayor / Elder** | Town | Can reveal themselves by day; from then on their vote counts twice. |
| **Serial Killer / Lone Wolf** | Neutral | Kills every night. Wins when they're the last one standing, or left one-on-one with a non-Mafia player. While they live, nobody else can win. |
| **Jester / Fool** | Neutral | Wins by getting voted out. |

**Setup.** The suggested mix grows with the player count, one card per player: each count's mix is the one below it plus one role or Villager, so no role ever leaves as more people join. It is built around a setup a group played and liked at 12, with one Mafia member where they had two (with two it leaned Mafia in simulated games): Godfather, Mafia, Serial Killer, Detective, Doctor, Lover, Bodyguard, Vigilante, Mayor, Jester and 2 Villagers. The cards come in this order: Godfather, Doctor, Lover, Vigilante and a Villager at 5, then the Serial Killer (6), Detective (7), Jester (8), Bodyguard (9), Mafia (10), Mayor (11), a Villager (12 and 13), a second Mafia member (14) and a Villager (15); above 15 each player adds a Villager. Each rule the suggestions set switches once: from 8 the group's house rules (the Lover's partner dies when the Lover is voted out, unless roles are hidden on death, an unstoppable Serial Killer, "at least half" the votes to eliminate, a random pick if the runoff is still tied) and "Jester wins, game goes on"; from 14 no kills on night 1. The order was chosen by simulation to keep the Village winning about 42–52% of games; the counts that add a killer (6 and 10) lean Mafia and the ones just before (5 and 9) a little towards the Village (see [docs/mafia-balance.md](docs/mafia-balance.md)). In the setup's **Roles** tab, each role in play has its own power settings right under it:

| Role | Settings under it |
|---|---|
| **Godfather / Alpha Wolf** | Looks innocent to the Detective (needs a Detective and another Mafia member in play: alone, the Detective could never find anyone). |
| **Doctor / Healer** | Can protect themselves: always, once per game or never. Protectors must alternate (shown under the first protector in play; it covers the Doctor, Bodyguard and Lover). |
| **Bodyguard / Guardian** | Protectors must alternate, when there's no Doctor. |
| **Lover** | Can protect themselves. Partner dies when the Lover is voted out (locked off unless roles are fully revealed on death: it would give them both away). |
| **Serial Killer / Lone Wolf** | Protection stops them, or not. |

The **Rules** tab has the presets and the game-wide rules: what a death reveals, no kills on night 1, how many votes are needed and how ties are broken, the Jester, calling dead roles at night (always on unless roles are fully revealed on death, so the calls never tell who has died), and the dead (talking out loud, the ghost chat, ghost guesses, one ghost vote). Choosing a preset sets its suggested roles for the player count as well as its rules:

| Preset | What it does |
|---|---|
| **Classic** | The suggested mix and the standard rules. |
| **Beginner** | Classic's rules with only the simpler roles, and the trickier ones (Serial Killer, Vigilante, Jester, Roleblocker) tucked away. It has its own order: Godfather, Detective, Doctor, Mayor and a Villager at 5, then Mafia (6), Bodyguard (7), Villagers (8, 9), Mafia (10), Lover (11), a Villager (12), Mafia (13) and Villagers (14, 15); no kills on night 1 from 10. |
| **Hidden roles** | Nothing is revealed on death; the dead can talk and have one ghost vote. |
| **Ghosts** (phones only) | Roles are never revealed on death (locked while the preset is on, and dead roles are still called at night), and the dead keep playing: a **ghost chat** that only dead players see on their phones (names only, never a role; never shown to the living or the TV), two **ghost guesses** each night (who dies tonight, and someone in the Mafia; a dead Mafia member gets the same two, but their Mafia guess isn't scored), and one **ghost vote**. The guesses are scored on the end screen and count towards the Oracle. As in any game where roles aren't fully revealed on death, the Lover's partner doesn't die when the Lover is voted out (locked off: it would give them both away). It uses the suggested roles, with no kills on night 1 from 10 players instead of 14, to make up for the hidden roles. |
| **Fewer early deaths** | No kills on night 1 and the Bodyguard dealt early, so people stay in longer; the Godfather looks innocent to the Detective to make up for it, once there's another Mafia member (from 10). It uses the suggested roles, with the Bodyguard dealt from 5 players in the Lover's place; the Lover joins at 9, where the suggestion adds the Bodyguard. The house rules come in at 7. |

On phones, nights are either *quick tap* (everyone taps at once, so nobody can tell who has a power) or *narrated* (the TV or host phone calls each role in turn). A narrated night starts with everyone tapping **I'm ready**; once they all have (or the host skips waiting), night falls: the night sound and "Everyone, close your eyes", and every living phone shows **Close your eyes** with a 6-second countdown, then goes black. Only then is the first role called. A player kicked, banned or leaving during a game on phones dies, revealed as the death-reveal rule says, and their picks and votes that day or night no longer count; if a kick or ban would end the game, the host confirms it first. Unless roles are fully revealed on death, a death is announced without its cause, so nobody learns from "died of heartbreak" who the Lover was. Only living Mafia members see their team's night votes and chat, and the Mafia and ghost chats take one message a second from each player (and so many a night or day).

### Polashi / Avalon

The game runs over up to five rounds: *chapters* in Polashi, *quests* in Avalon. Each round a commander (Avalon's leader) proposes a team and everyone votes on it. If the team is approved, its members secretly play Success or Betrayal (Avalon: Fail). One Betrayal sinks the round, or two in round 4 with 7+ players. Three successful rounds win it for the good side, unless Mir Jafar / the Assassin then names Mir Madan / Merlin. Three failed rounds, or five rejected teams in a row, win it for evil. For 5–15 players (11–15 is a house rule).

**Polashi** retells the 1757 Battle of Plassey: the Nawab's loyalists against the East India Company (EIC) and its conspirators, in English or Bangla. **Avalon** is the classic Arthurian version. Each role is listed below as **Polashi name / Avalon name**.

| Role | Side | Power |
|---|---|---|
| **Mir Madan / Merlin** | Good | Knows who is evil (except Ray Durlov / Mordred). Must guide without being found out. |
| **Mohon Lal / Percival** | Good | Sees Mir Madan / Merlin, but Ghoseti Begum / Morgana looks the same. |
| **Nawab's loyalist / Loyal Servant of Arthur** | Good | No power. |
| **Mir Jafar / Assassin** | Evil | Knows the evil team. If good wins three rounds, gets one guess at Mir Madan / Merlin; a correct guess wins it for evil. |
| **Ghoseti Begum / Morgana** | Evil | Appears as Mir Madan / Merlin to Mohon Lal / Percival. |
| **Ray Durlov / Mordred** | Evil | Hidden from Mir Madan / Merlin. |
| **Umichad / Oberon** | Evil | On the evil side, but unknown to them and they to him. |
| **EIC conspirator / Minion of Mordred** | Evil | Knows the evil team; slips Betrayals into rounds. |

Mir Madan / Merlin and Mir Jafar / Assassin are always in play; the others are optional. Ghoseti Begum / Morgana needs Mohon Lal / Percival. How many of the optional evil powers fit depends on the player count: one up to 6 players, two up to 9, three from 10.

In Polashi, each card also shows a figure of the period, such as Siraj-ud-Daulah or Robert Clive. This is just flavour and doesn't affect the rules. When an optional power is off, its character's name can turn up on a card with no power.

Optional rules:
- **Spy / Lady of the Lake:** after rounds 2–4, the holder secretly learns one player's side.
- **Anonymous votes:** hides who voted for or against each team.
- **Choosing the first commander:** host's pick or random.
- **Team sizes:** each round's team size follows the table for the player count and the characters in play (below); the host can change any of them before dealing (from 1 to the number of players), in the phone lobby or on the one-phone setup screen, or go back to the standard sizes. The phone lobby shows the split and sizes the server will deal with. A dealt game keeps its sizes.
- **Past votes:** tap a round number on the track, or **Past votes**, to see each team proposed in that round, who voted which way, and how the round went (with secret votes, only the counts until the game ends). On phones and in one-phone mode.
- **Seating:** in the lobby (and the one-phone setup), drag a player by the ⠿ handle to a new seat, or use the ↑↓ arrows.

On phones, while that last guess is being made, every phone and the TV say at the top that the game isn't over yet: the good side has its three rounds, Mir Jafar / the Assassin gets one guess at Mir Madan / Merlin, and what a right or wrong guess means. The guesser's choice is in that same box, the round track is marked *Last guess pending*, and the host's End game warns that the guess is still open (ending then means nobody wins).

On phones, a player kicked, banned or leaving during a game keeps their seat: it approves every team and plays Success. The host's **Skip waiting** proposes a random team for a stuck commander, picks at random for a stuck Spy, and makes a random final guess if nobody on the evil side is there to make it.

**Presets:** **Full** (the default for a new room and a new one-phone game: every character that fits at the player count, and the Spy from 7 players), **Classic** (Mohon Lal / Percival and Ghoseti Begum / Morgana) and **Beginner** (no extra characters; it used to be called First game). Rooms and one-phone setups saved before keep their settings.

At 5–10 players every preset uses the rulebook's table (good / evil, then the team size for rounds 1–5), with one change: Full at 9 deals 5 good / 4 evil. 11–15 is a house rule: each preset has its own sizes there, tuned from simulated games so the good side wins about half the time (see [docs/quest-balance.md](docs/quest-balance.md)). From 7 players up the tables only grow: adding a player never makes a round's team, or the good or evil count, smaller.

| Players | Beginner | Classic | Full |
|---|---|---|---|
| 5 | 3/2: 2/3/2/3/3 | same | same |
| 6 | 4/2: 2/3/4/3/4 | same | same |
| 7 | 4/3: 2/3/3/4/4 | same | same |
| 8 | 5/3: 3/4/4/5/5 | same | same |
| 9 | 6/3: 3/4/4/5/5 | same | 5/4: 3/4/4/5/5 |
| 10 | 6/4: 3/4/4/5/5 | same | same |
| 11 | 7/4: 3/4/4/5/6 | 7/4: 4/4/4/5/6 | 7/4: 3/4/4/5/5 |
| 12 | 7/5: 3/4/4/5/6 | 7/5: 4/4/4/5/6 | 8/4: 3/4/4/5/6 |
| 13 | 8/5: 4/4/4/5/6 | 8/5: 4/4/5/5/6 | 9/4: 3/4/4/5/6 |
| 14 | 9/5: 4/4/4/5/6 | 9/5: 4/4/5/6/7 | 10/4: 3/4/4/5/6 |
| 15 | 10/5: 4/5/5/5/6 | 10/5: 4/4/5/6/7 | 10/5: 3/4/4/5/6 |

- The simulator's bots were first calibrated against the rulebook: their read skill is set where the rulebook's own 5–10 base game comes out even. 11–15 was then tuned at that skill.
- On the rulebook's table the characters still tip the game, and the balance meter shows it: Full leans good at 7–8 (Percival and the Spy against three evil) and evil at 10 (Oberon), Classic leans a little good, and Full leans good at 5–6 (about 58–59%) too.
- Full leaves the Spy out below 7 players, as the rulebook advises, and brings it in when the room reaches 7; a Spy the host turns on or off stays that way.
- From 11 up Oberon keeps Full leaning a little evil (about 44–45% at 11 and 15) whatever the sizes.
- Full at 15 keeps 10 good / 5 evil, with smaller teams, so every Polashi card has a named character.
- The table follows the characters that are on, not the preset's name. A preset's own characters get its table. Any other mix gets whichever table the balance meter rates closest to even: at 5–10 every table has the rulebook's sizes, so the only difference is Full's 5 good / 4 evil at 9, which Percival or the Spy alone also get; from 11 up Oberon alone plays with Full's table, for example, and Full without Oberon with Beginner's or Classic's.

### Chameleon

A hidden-word bluffing game, played on everyone's phone (with an optional TV). For 3–12 players.

1. Each round, the app picks a word from a topic. Everyone sees the word except one player, the impostor, who sees only the topic. All 12 of the topic's words are laid out on a grid that every phone shows the same way (and the TV, larger), so the game works without a TV. Holding the grid on your phone shows your word underneath and gives its cell a faint outline (bright enough for you, hard to spot from beside you); the impostor's phone shows the same held grid with no outline.
2. Going round in a random speaking order, shown on every phone and the TV, each player says one clue word out loud: enough to show they know the word, not enough to give it away. The impostor has to bluff from the others' clues. The host can have the table go round once, twice or 3 times. The app doesn't track turns: when everyone has spoken, the host taps **Clues done** to move on to the discussion or the vote.
3. After an optional discussion timer, everyone votes on their phone, in secret, for the impostor. The impostor is caught only if they get the most votes outright; a tie lets them escape.
4. A caught impostor gets one last chance: tap the word on the grid. The result marks the word, and their guess, on the grid.

| Outcome | Points |
|---|---|
| The impostor escapes the vote | Impostor +2 |
| The impostor is caught but picks the right word | Impostor +1 |
| The impostor is caught and picks the wrong word | Everyone else +1 |

Rounds repeat with a new word and a new impostor, and the scores carry over until the host ends the game. The host picks the topics, how many times round the clues go, the discussion timer and the language of the words (English or Bangla). Only the words follow it (the secret word, the grid, the impostor's card and the topics' names); everything else on the phones and the TV, and the spoken lines, is in English. Players who arrive during a game are dealt in from the next round (in the middle of one, they watch it); a phone that isn't connected when a round starts sits that round out. A player kicked, banned or leaving sits out the rest of the game, keeping their score, and their vote in the round no longer counts.

The topics and their words are in [`packages/engine/src/words/topics.ts`](packages/engine/src/words/topics.ts). Each topic has exactly 12 words, to fill the 3×4 grid. Every word and topic name needs English; Bangla is optional per word, and where a word has none, a game played in Bangla shows the English instead.

### Codenames

A team word game for 4+ players, played mainly on the TV. 25 words are laid out 5×5. Two teams, Gold and Purple, each have a leader. The team that starts (picked at random) has 9 words, the other 8; 7 are bystanders and 1 is the assassin.

| Role | Team | Power |
|---|---|---|
| **Leader** | Gold or Purple | Sees which words are whose on their phone (and can hide the colours). On their team's turn, says a one-word clue and a number out loud; typing it shows it on the TV and limits the team to number + 1 guesses. |
| **Guesser** | Gold or Purple | Calls out (or votes for) words to reveal. Their own word: keep going. A bystander or the other team's word (which counts for them): the turn ends. |
| **Assassin** | Neither | Not a player: the one word that loses the game at once for the team that reveals it. |

A team wins once all its words are revealed, even on the other team's turn. After at least one guess the team can end its turn; the host can always end it. Untyped clues have no limit.

Two modes, picked by the host in the lobby:
- **Host picks** (default): the host taps the word the guessing team calls out, with a confirm step, plus End turn. Only the host and the two leaders need a phone; anyone else who joins sees the plain grid.
- **Everyone votes:** everyone joins a team (on their own, or the host shuffles). Guessers tap words to vote; votes show live on teammates' phones and as markers on the TV. A word is revealed, or the turn ends, when a strict majority of the team's guessers in the board agree. A guesser whose phone is offline still counts, so the vote waits for them (the host can take them out, or reveal directly); a phone dropping never settles a vote. The host can still reveal a word or end the turn directly.

The host also picks the word language (English or Bangla: only the board's words follow it; the rest of every screen, and the spoken lines, are in English) and each team's leader (and can swap a leader mid-board, e.g. when a phone dies). Teams change between boards. Only current leaders' phones are ever sent the colours of hidden words; the TV shows the whole key once the board is over.

**Board difficulty**, also picked in the lobby, sets how linked the 25 words are:

| Setting | Board |
|---|---|
| **Easy** | Words at random. |
| **Medium** (default) | Two themes give 3–4 words each (e.g. kitchen: plate, jam, mint); the rest are random. |
| **Hard** | Four themes give 4–5 words each, favouring words with two meanings (bat, spring, তীর arrow / riverbank) that tie the themes together. |

On medium and hard, each theme's words are split between the two teams, and the bigger ones also hold a bystander or the assassin (usually on hard, now and then on medium), so a clue for your team's words in a theme pulls towards the other team's too. The counts (9, 8, 7 and 1) never change.

**Replace a word:** before play starts (no clue typed, no guess, no vote yet), the host's phone has **Replace a word**: tap a word nobody knows to swap it for another. The card keeps its colour, so the leaders' keys stay the same; the new word isn't already on the board, comes from a recent board only when nothing else is left, and on medium and hard comes from one of the old word's themes when it can, so the board stays as linked. A host who leads a team has seen the key, so they don't get the option; a board takes at most 10 swaps, and leaders see which words are new until the first clue.

Who is in a board follows the room rules above, with "board" for "game": a player kicked, banned or leaving mid-board, or arriving mid-board, watches it with no key and can't vote, and (unless banned) plays the next board and is in the next lobby. A leader taken out loses the key, and the host gets a prompt to pick the team's new leader (a leader replaced mid-board has seen the key, so sits out voting until the next board). A guesser taken out stops voting and their votes are dropped. The removal never settles a vote by itself: a choice that now has a majority is settled only when someone votes for it (guessers see "most of the team agrees" with a button to confirm), never by a vote for something else. Between boards, newcomers in vote mode pick a team or the host places them. The word lists are in [`packages/engine/src/grid/wordlists.ts`](packages/engine/src/grid/wordlists.ts): separate English and Bangla lists of short concrete nouns (the Bangla one in everyday spoken Bangla, loanwords included, not bookish words), and words from the last few boards are kept off the next one. Their themes (22, from water, sky and music to war, money and town; the same theme names in both languages, with each language's own words and double meanings) are in [`packages/engine/src/grid/themes.ts`](packages/engine/src/grid/themes.ts).

### Deception: Murder in Hong Kong (phones)

The host can show an animated six-slide how-to presentation on joined phones and the optional TV before dealing.

Four to twelve people join on their own phones. The host is the silent Forensic Scientist. Everyone sees clue and means cards, while the Murderer chooses the answer privately; an optional Accomplice and Witness are available from six players. The Scientist places six scene markers, advances spoken presentations and replaces a scene tile in each later round. Each non-Scientist has one solve attempt, and a correct answer with a Witness triggers the culprits' final Witness guess. An optional TV shows only public evidence. If the Scientist disconnects, the game and answer stay private until the original phone returns. A stand-in cannot moderate, but may explicitly abandon the game back to the lobby without revealing the answer.

| Role | Team | Power |
|---|---|---|
| Forensic Scientist | Investigators | Places evidence markers and guides presentations without speaking during discussion. |
| Murderer | Murderer | Privately chooses one clue and one means from their own cards. |
| Accomplice | Murderer | Knows the answer and helps mislead investigators. Optional with six or more players. |
| Witness | Investigators | Knows both culprits but not which is the Murderer. Optional with Accomplice. |
| Investigator | Investigators | Studies the public cards and evidence, with one solve attempt. |

### Blood on the Clocktower (phones)

The Storyteller can show an animated six-slide how-to presentation on joined phones and the optional TV before dealing.

Five to fifteen players join alongside a separate host Storyteller (seven or more for Bad Moon Rising and Sects & Violets). The host chooses characters from all three base scripts and deals private roles. The Storyteller's Grimoire tracks characters, alignment, life, night choices, notes, private information, nominations and votes. The Storyteller adjudicates character abilities, poisoning, registration, deaths and victory, then enters the results. The TV shows only the public town square. If the Storyteller drops offline, a stand-in host cannot read the Grimoire; the game stays in place until the Storyteller returns or the stand-in explicitly abandons it.

#### Trouble Brewing

| Character | Team | Ability |
|---|---|---|
| Washerwoman | townsfolk | On night one, learn a Townsfolk and two possible players. |
| Librarian | townsfolk | On night one, learn an Outsider and two possible players, or that none are in play. |
| Investigator | townsfolk | On night one, learn a Minion and two possible players. |
| Chef | townsfolk | On night one, learn how many adjacent evil pairs there are. |
| Empath | townsfolk | Each night, learn how many of your nearest alive neighbors are evil. |
| Fortune Teller | townsfolk | Each night, choose two players and learn whether one registers as a Demon. |
| Undertaker | townsfolk | Each night after the first, learn who was executed today. |
| Monk | townsfolk | Each night after the first, protect another player from the Demon. |
| Ravenkeeper | townsfolk | If killed at night, choose a player and learn their character. |
| Virgin | townsfolk | The first Townsfolk to nominate you may be executed immediately. |
| Slayer | townsfolk | Once by day, name a player; if they are the Demon, they may die. |
| Soldier | townsfolk | You are safe from the Demon. |
| Mayor | townsfolk | With three alive and no execution, good may win; a night death may be redirected. |
| Butler | outsider | Each night choose a master; tomorrow vote only when they vote. |
| Drunk | outsider | You believe you are a Townsfolk but have no ability. |
| Recluse | outsider | You may register as evil or as a Minion or Demon. |
| Saint | outsider | If executed, your team loses. |
| Poisoner | minion | Each night poison a player through the next day. |
| Spy | minion | Each night see the Grimoire; you may register as good. |
| Scarlet Woman | minion | If the Demon dies with at least five alive, you may become the Demon. |
| Baron | minion | Add two Outsiders and remove two Townsfolk at setup. |
| Imp | demon | Each night after the first kill a player; choosing yourself may pass the Demon to a Minion. |

#### Bad Moon Rising

| Character | Team | Ability |
|---|---|---|
| Grandmother | townsfolk | Know a good player and character; die if the Demon kills them. |
| Sailor | townsfolk | Each night pick an alive player; one of you is drunk and you cannot die. |
| Chambermaid | townsfolk | Each night pick two alive players; learn how many woke due to their ability. |
| Exorcist | townsfolk | Each night after the first pick a player; a Demon picked cannot wake tonight. |
| Innkeeper | townsfolk | Each night after the first protect two players; one is drunk. |
| Gambler | townsfolk | Each night after the first guess a player and character; die if wrong. |
| Gossip | townsfolk | Each day make a public claim; if true a player may die tonight. |
| Courtier | townsfolk | Once at night name a character; it is drunk for three nights and days. |
| Professor | townsfolk | Once at night after the first resurrect a dead Townsfolk. |
| Minstrel | townsfolk | When a Minion is executed, others are drunk until tomorrow dusk. |
| Tea Lady | townsfolk | If both alive neighbors are good, they cannot die. |
| Pacifist | townsfolk | A good player executed may survive. |
| Fool | townsfolk | The first time you would die, you survive. |
| Goon | outsider | The first player targeting you each night is drunk; you take their alignment. |
| Lunatic | outsider | You think you are the Demon; the real Demon knows your choices. |
| Tinker | outsider | You may die at any time. |
| Moonchild | outsider | When you learn you died, choose an alive player; if good, they die tonight. |
| Godfather | minion | Know the Outsiders; if one died today, choose a player to kill tonight. |
| Devil's Advocate | minion | Each night protect a living player from execution tomorrow. |
| Assassin | minion | Once at night after the first kill a player despite protection. |
| Mastermind | minion | When the Demon is executed, play one more day. |
| Zombuul | demon | If nobody died today, kill tonight; your first death may look real. |
| Pukka | demon | Poison a player each night; the previously poisoned player dies. |
| Shabaloth | demon | Kill two players each night after the first; one may return. |
| Po | demon | Kill one, or skip a night to kill three the next night. |

#### Sects & Violets

| Character | Team | Ability |
|---|---|---|
| Clockmaker | townsfolk | On night one learn the distance to the nearest Demon and Minion. |
| Dreamer | townsfolk | Each night learn one good and one evil possible character for a player. |
| Snake Charmer | townsfolk | Each night choose a player; if Demon, swap characters and alignments. |
| Mathematician | townsfolk | Each night learn how many abilities malfunctioned due to another character. |
| Flowergirl | townsfolk | Each night after the first learn if a Demon voted today. |
| Town Crier | townsfolk | Each night after the first learn if a Minion nominated today. |
| Oracle | townsfolk | Each night after the first learn how many dead players are evil. |
| Savant | townsfolk | Each day hear two private statements, one true and one false. |
| Seamstress | townsfolk | Once at night learn if two players share an alignment. |
| Philosopher | townsfolk | Once at night gain a good character ability. |
| Artist | townsfolk | Once by day ask the Storyteller one yes/no question. |
| Juggler | townsfolk | On day one guess characters; learn how many were right tonight. |
| Sage | townsfolk | If the Demon kills you, learn two possible Demon players. |
| Mutant | outsider | If openly claiming Outsider, you may be executed. |
| Sweetheart | outsider | When you die, one player is drunk for the rest of the game. |
| Barber | outsider | After you die, the Demon may swap two players' characters. |
| Klutz | outsider | On death name an alive player; if evil, good loses. |
| Evil Twin | minion | You know a good twin; good cannot win while both live. |
| Witch | minion | Each night curse a player; if they nominate tomorrow, they may die. |
| Cerenovus | minion | Each night make a player claim a good character tomorrow. |
| Pit-Hag | minion | Each night after the first change a player to an out-of-play character. |
| Fang Gu | demon | Kill each night after the first; the first Outsider hit may become the Demon. |
| Vigormortis | demon | Kill each night after the first; killed Minions retain abilities. |
| No Dashii | demon | Kill each night after the first; nearest Townsfolk neighbors are poisoned. |
| Vortox | demon | Kill each night after the first; Townsfolk info is false. |

## Test mode

A hidden page, **`/test`** (not linked anywhere), makes a **test room** on the same server as everyone else: pick a game and you're taken to its room. Only a room made there is a test room, and nothing played in one is recorded in the game stats. Its host menu has a **🧪 Test tools** panel (in English or Bangla, like the game):

- **Dummies:** in the lobby, add dummy players (up to 15) or remove them. Dummies always count as here, are never the host, and play on their own: every second or two, one of them makes a random legal move (looking at their role; Mafia night picks and votes; Polashi/Avalon teams, votes and cards; the word game's vote and grid guess, its clues being said out loud; Codenames clues and team votes; Deception crime picks, solves and final guesses; Clocktower night choices, nominations and votes). The host can jump through Deception's evidence rounds and Clocktower's night/day cycle; a simulated Clocktower Storyteller ends after day three.
- **Open phone:** opens a dummy's phone in a new tab (`/play/CODE#as=…`), to play its seat yourself; your own seat on your phone stays yours. While that tab is open the dummy waits for you, and when you close it, it plays on.
- **Skip timer** ends the current countdown; **Finish this step** has every dummy who owes a move make it now (except one whose phone you have open); **Jump to…** plays on (everyone, you too, making random moves, with the host's Next and timers pressed for you) to a point ahead: e.g. Mafia's next nights and days or the end, a Polashi/Avalon chapter, the last guess or the end, a word-game round or its scores, a Codenames turn or the end of the board. A room takes one Finish this step or Jump every 1.5 seconds.

Each game's dummies are its `bot.ts` (the interface is [`core/bots.ts`](packages/engine/src/core/bots.ts)); the server runs them through [`core/dummies.ts`](packages/engine/src/core/dummies.ts), so a new game only registers its bot in `BOTS` in [`apps/server/src/index.ts`](apps/server/src/index.ts).

## Development

How code, text and commits are written here: [docs/style-guide.md](docs/style-guide.md).

```bash
npm install
npm test             # engine tests
npm run build        # typecheck + production build
npm run dev          # web app on http://localhost:5173 (Mode 1 works on its own)
npm run dev:server   # Mode 2: builds the web app and serves it + rooms on http://localhost:8787
npm run typecheck    # tsc across engine, web and server
npm run e2e          # simulated games (Mafia and its Ghosts preset, Polashi, Avalon, the hidden-word game and Codenames) plus host hand-over, rejoin-by-name, room (offline, kick, leave, ban), test mode and stats (unfinished games) checks: starts the local Worker and plays full games with bot phones in Chromium
```

For Mode 2 with hot reload, run `npm run dev:server` and `npm run dev` side by side; Vite proxies `/api` to the local Worker.

### CI

- Every push runs the typecheck.
- Pull requests run the engine tests and the simulated games. Run one on its own with `node e2e/run.mjs polashi`. If the simulated game fails, the phone screenshots are uploaded as an artifact. In CI and in the deploy's smoke test a failed game is played once more (`E2E_RETRIES=1`): a real break fails twice, and a game that passes on the retry is printed with `↻`, so the flaw behind it can still be found.
- Claude reviews every pull request (`.github/workflows/claude-review.yml`): inline comments plus a summary, when it opens and on each push. Its check fails while a medium or worse finding is open, so auto-merge waits for a push that fixes it; it also fails when no review ran (a fork, a bot's push, or a change to the workflow itself), and such a pull request is merged by hand. It only reads the checkout and posts comments: it can't edit, commit or push, it sees no comments but the owner's and its own, and pull requests from forks and pushes by bots aren't reviewed. It needs the Claude GitHub App on the repo and a `CLAUDE_CODE_OAUTH_TOKEN` repository secret (from `claude setup-token`).

### Deploying (Mode 2)

Mode 2 runs on Cloudflare's free tier. One Worker serves the app and `/api`, and each room is a Durable Object. Anyone can deploy their own copy to their own Cloudflare account.

**Settings** (environment variables, or a `.env` file at the repo root):

| Variable | Required | Meaning |
|---|---|---|
| `DEPLOY_DOMAIN` | no | Hostname to serve on, e.g. `sus.example.com`. It must be in a zone on your Cloudflare account; Cloudflare creates the DNS record and certificate. Without it, the app is served on your `workers.dev` subdomain. |
| `CLOUDFLARE_ACCOUNT_ID` | only with several accounts | Which account to deploy to. |
| `CLOUDFLARE_API_TOKEN` | in CI | Not needed locally after `wrangler login`. |
| `GAME_STATS` | no | Set to `true` to log finished games anonymously; see [Game stats](#game-stats). |
| `STATS_SECRET` | no | With `GAME_STATS` on: the key that scrambles player names. Only read when the Worker doesn't have one yet; otherwise the first deploy generates it. |

**From your machine:**

```bash
npx -w @sus/server wrangler login
```

```bash
DEPLOY_DOMAIN=sus.example.com npm run deploy
```

It prints the live URL at the end. Check it with the simulated games: `BASE_URL=<that url> npm run e2e`.

**From GitHub:** every push to `main` deploys automatically, then plays the simulated games against the live site. You can also run the Deploy workflow by hand from the Actions tab. Under Settings → Secrets and variables → Actions, add:

- **Secret `CLOUDFLARE_API_TOKEN`:** a token with Workers Scripts: Edit and Account Settings: Read on your account. With a custom domain, also Workers Routes: Edit, DNS: Edit and Zone: Read on that domain's zone. With `GAME_STATS` on, also D1: Edit.
- **Secret `CLOUDFLARE_ACCOUNT_ID`:** shown on the Workers & Pages overview page.
- **Variable `DEPLOY_DOMAIN`** (optional): as above.
- **Variable `GAME_STATS`** (optional): `true` to log game stats.

The workflow uses a `production` environment, so you can require an approval in the repo settings.

### Game stats

Finished games can be logged anonymously to a Cloudflare D1 database, `sus-stats`, enabled by `GAME_STATS=true`. Players appear as codes, never by name. The tables are described in [`apps/server/migrations/0001_stats.sql`](apps/server/migrations/0001_stats.sql); the shape of the JSON columns is in [`packages/engine/src/stats.ts`](packages/engine/src/stats.ts).

**Unfinished games.** A Mafia/Werewolf, Polashi/Avalon, Deception or Blood on the Clocktower phone game that is given up before its end is saved too, with `end_reason` `unfinished` and winner `none`: when the room goes back to the lobby or to another game mid-game, or when the room expires (everyone gone for a day) with a game still in progress, as of the last time anyone was there. It holds the game so far: seats and roles, the finished nights and days (or team votes and chapters), who died, and where it stopped (`stoppedAt` in the timeline). The Deception record includes the final crime card indexes and evidence markers; Clocktower includes the Storyteller's final roles, life state, current night choices and the last day's ballots. These records do not reconstruct every earlier manual ruling. Only a game that progressed far enough is kept (in Mafia its first night, in Polashi/Avalon a team vote, in Deception a chosen crime, in Clocktower the first day); if the same game still ends properly later, that ending replaces it. A game the host ends is saved as before (`host`).

**Test games.** Games in a test room (`/test`) are never recorded. A game with a test phone in it is saved with `is_test` 1: a phone is a test phone when its browser has `sus.test` set to `true` in local storage, and it sends that when it joins (or comes back to a seat by name). Every simulated-game phone is one, browser and plain WebSocket alike, so the smoke tests after each deploy don't count as real games.

### TV screen

Open `<your site>/tv` on any big screen. It shows a 4-digit code; on the host's phone, the lobby's **Show it on a TV** card takes that code and sends the TV into the room. `<your site>/tv/CODE` still works directly.

**Android TV app.** The TV's browser works, but the app is nicer: it opens straight to the pairing code, plays the narrator and sounds without a tap (using the TV's own voice), and keeps the screen awake.

It runs on Android TV, Google TV and Fire TV. To install it on a Fire TV:

1. Install **Downloader** from the Fire TV app store.
2. Turn on developer options: Settings → My Fire TV → About, then click the device name 7 times.
3. Allow installs from Downloader: Settings → My Fire TV → Developer options → Install unknown apps → Downloader → On.
4. In Downloader, enter `<your site>/tv.apk` (for example `sus.example.com/tv.apk`) and install.

Updates install the same way, over the top.

**Builds and releases.** The *Android TV app* workflow builds the APK for the deployed address:

| Trigger | What it publishes |
|---|---|
| Every push to `main` | Refreshes the rolling **`latest`** pre-release. It follows `main`, like the site, and `<your site>/tv.apk` redirects to it. |
| Pushing a version tag, e.g. `v1.2.0` | A versioned release with its own APK, kept on the Releases page. |
| Run workflow (manual) | Same as a push to `main`, e.g. after changing `DEPLOY_DOMAIN`. |

Every build gets a higher version number than the last, so any of them installs over whatever is on the TV. Release downloads need a public repository: the TV can't sign in to GitHub. The workflow needs these repository secrets:

| Secret | What it is |
|---|---|
| `ANDROID_TV_KEYSTORE_BASE64` | The signing keystore, base64-encoded |
| `ANDROID_TV_KEYSTORE_PASSWORD` | Its password |
| `ANDROID_TV_KEY_ALIAS` | The key's alias |
| `ANDROID_TV_KEY_PASSWORD` | The key's password |

Create the keystore once, keep a copy safe, and never change it. Android only installs an update signed with the same key as the installed app.

```bash
keytool -genkeypair -keystore sus-tv.jks -alias sus -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Sus"
```

```bash
base64 -w0 sus-tv.jks
```

The second command prints the value for `ANDROID_TV_KEYSTORE_BASE64`.

To build locally, you need JDK 17+ and the Android SDK:

```bash
cd apps/androidtv && SUS_URL=https://sus.example.com ./gradlew assembleDebug
```

A debug build can point at `wrangler dev`; from the Android emulator that's `SUS_URL=http://10.0.2.2:8787`.

## Layout

- `packages/engine` — pure TypeScript game logic: `mafia/` (roles, night resolution, votes, win checks, house rules, balance meter), `quest/` (Polashi/Avalon tables, rounds, knowledge, balance), `words/` (the hidden-word game: topics and word lists in English, with optional Bangla, rounds, votes, scores) and `grid/` (Codenames: word lists, boards, turns, votes). A game is a setup plus a list of steps; state is always derived by replaying the steps, which is what makes back/forward editing safe. `core/people.ts` holds what every phone game shares about who is in a room: taking a player out of a game, bans, and who carries into the next lobby. `core/retired.ts` reopens a room saved as a game the app no longer has (the murder mystery, removed in December 2026) as a Mafia lobby with the same people.
- `apps/web` — React + Vite + Tailwind PWA (Mafia, Werewolf, Polashi and Avalon skins in `src/skins/`, Polashi/Avalon screens in `src/screens/quest/`, hidden-word game screens in `src/screens/words/`, Codenames screens in `src/screens/grid/`, SVG character art; room controls every game shares, from Leave to the host's kick, ban and offline notice, in `src/components/RoomControls.tsx`). The display names of the games live in one file, [`apps/web/src/config/games.ts`](apps/web/src/config/games.ts): edit a name there and every screen picks it up. The game buttons and pickers name every game in English except Polashi, a Bangla game, which keeps its Bangla name (পলাশী · Avalon). Routes: `/` (home + Mode 1), `/play/CODE` (player phone), `/tv/CODE` (TV dashboard).
- `apps/androidtv` — the Android TV app: a small Android wrapper around `/tv` that adds the TV's voice and keeps the screen on.
- `apps/server` — Cloudflare Worker + `RoomObject` Durable Object. The room logic itself lives in `packages/engine/src/mafia/online.ts`, `packages/engine/src/quest/online.ts`, `packages/engine/src/words/online.ts` and `packages/engine/src/grid/online.ts`; the server only holds sockets, persists the room and sends each client its own view.
- Narration clips go in `apps/web/public/audio/<skin>/<cue>.mp3` (e.g. `wake-mafia.mp3`, `sleep-doctor.mp3`, `night.mp3`, `dawn.mp3`); until they exist the browser's voice reads the lines.
