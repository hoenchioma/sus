## Critique: "Out of Office" (`the-offsite.ts`), comedic, 6–10 players

**Verdict: REVISE.** I did not edit the file.

The mechanical checker passes ("OK: no problems") at every player count from 6 to 10. It passes only because it scores clues one at a time. It can't see that two act 2 clues intersect to a single suspect, and it ignores the characters' `knows`, which is where most of the early leaks are.

The premise, the comic secrets and the alibis that each cost a secret are strong. The mystery itself is solved by the end of act 2, and at 7+ players probably by the end of act 1.

### Obviousness timeline (a sharp group)

**After the intro and cast list**
- **Suspects:** Margot (the host note says to pause on "be present" and look at her), Ravi (the cupboard threat), Ty ("finished by breakfast"), Juniper (found the body) and Bets.
- **Why Bets already stands out:** this is a game about an AI that attends meetings for you. Her `publicBio` says she is "Famous for never missing a board meeting" and back from a 'sabbatical' in scare quotes. Genre-savvy players will flag her on the cast list.
- **Confidence:** about 25% Bets, spread over five people.

**After act 1**
- **6 players:** Bets's scripted lie ("saw Margot arguing on the jetty at 10:30") is false, and Margot knows it, because she was in the kitchen. Margot also heard "a woman's voice… 'You cannot put that on a slide!'". Her `knows` adds "a surprise on slide 34 that will make one of us very famous", plus Bets's "Great point / Lisbon office" record, and her goal g3 is literally to find out why Bets is strange. If Margot is willing to admit the bread (weight 1), she can name Bets as the jetty woman and guess the Proxy motive in act 1.
- **7+ players:** Noor's starting `knows` are worse. "D leaves sound bath early with B… show you my favourite slide" and "Bets in seat B1 with a camera on her 'for slide 34'" put Bets with Dash, arguing about the slide, before any murder-time evidence appears.
- **Other suspects at this point:** Ravi, Pip (the legal pad), Ty.
- **Confidence:** about 40% Bets at 6 players, about 60% at 7+.

**After act 2: solved.** This is the problem you asked about, and yes, it happens.
- **Path log plus geography:** `paths` (public) puts the killer on the East side: Bets, Ravi or Juniper. The map says nobody crosses the tide, so every West-sider is cleared in the same breath. That includes Ty, so the `blue-ty` red herring dies in the act that introduces it.
- **Passcode:** `passcode` (Pip, a core character) lists who knew 1,350. Intersected with the East side, that leaves Bets and Juniper. Ravi believes the code is 1,200.
- **Juniper's alibi is already out:**
  - Ravi's starting `knows` say he watched her Instagram Live at about 1:30.
  - `torch` (Mina's clue, public at 6–9 players) shows a steady glow from her hut the whole time.
  - Her own act 2 direction tells her to use the live.
- **Ravi's alibi is out too:** Ty heard him at 1:40, Noor heard the cupboard voice all night, Arlo saw him go in at 10:50, and his own `vent` clue puts him on the West side at 1:20.
- **Further arrows at Bets, all in act 2:**
  - `jetty-cam` + `robes`: a plain robe means Bets or Ravi, and "woman's voice" makes it Bets. That also publicly refutes her act 1 lie, because Margot's robe has a honey badger on it.
  - Margot's act 2 direction pushes her to reveal she left the stone on Bets's doorstep, and Juniper corroborates.
- **Confidence:** about 85–90% Bets. There is no credible second suspect.

**After act 3: certain.** Four more clues point straight at Bets: `teleprompter`, `hands`, `power-user`, `email`. Act 3 becomes a victory lap rather than a reveal. It is fully solvable; the problem is that it is solvable far too early.

### Ranked problems

**1. Act 2 collapses to one suspect** (`paths` + `passcode`, with Juniper's alibi already public).
- **Why it matters:** act 3 and the accusation have no tension. Margot, Pip, Ty, Noor, Theo, Arlo and Mina all stop being murder suspects at minute 45.
- **Fix:**
  - (a) In act 2, make `passcode` say only "it isn't 1,200; there's a secret number." Move the list of who knew it to act 3, and cut `power-user` or `email` from act 3 to make room.
  - (b) Delay Juniper's alibi. Remove "Ravi watched the live" from Ravi's starting `knows` and make it an act 3 realisation. Drop the hut-glow sentence from `torch`.
  - (c) Weaken the West-side elimination in act 2. For example, the West-path sensor was offline after 11:30, or the log records triggers without a direction, and act 3 restores the direction. That keeps Ty, Pip and Margot alive until act 3, so the blue-fingers herring actually does some work.

**2. The motive is visible from the cast list and act 1.** The evidence:
- Bets's `publicBio`: "famous for never missing a board meeting" and 'sabbatical'.
- Margot's `knows`: the "Great point" record and the Lisbon office.
- Pip's `knows`: the Portugal postmark.
- Noor's `knows`: the B1 seat for slide 34 and the 10:05 note.
- Margot's `knows`: "slide 34… one of us very famous".

Several characters also have Proxy secrets, which tunes players to read Bets that way.
- **Fix:**
  - Remove the board-meeting line and the scare quotes from the `publicBio`.
  - Move the B1 seat to act 3 (as a Noor clue with a core fallback).
  - Move Lisbon/Portugal into a mid-game clue.
  - Make "someone very famous" plausibly mean Margot (as she already assumes), Ty (the user numbers) or Pip (the parody account). Ty and Pip already half-fit.

**3. The killer's scripted lies self-destruct** (Bets's act 1 direction and `killerTruth` "Your story").
- "Saw Margot on the jetty" is refuted by Margot and Theo, and then by the plain robe. It also volunteers the jetty, which nobody had raised.
- "Never got a stone" is refuted by Margot and Juniper.
- "Slept from midnight" is refuted by the path log.

Her scapegoats are knocked down one after another: Margot (West side plus the sat phone) and Ravi (cupboard witnesses) by act 2, Juniper (the live) as soon as it comes out. She has no levers left for act 3.
- **Fix:**
  - Have her raise the jetty only if someone else does.
  - Give her one lie that holds until act 3, for example that she heard someone go past her cabin at 1:20.
  - Give her a real lever against Juniper: "there's no signal on the East point, so the live is fake." The story currently leaves that hole unexplained anyway (see item 7).
  - Tell her what she did with her own stone (players will ask).

**4. Gendered inference.** Margot's and Theo's `knows` say "a woman's voice", which combined with a plain robe (Bets or Ravi) makes it Bets. Reveal step 3 repeats it.
- **Why it matters:** the deduction rests on the character's sex, and it jars if a man plays Bets.
- **Fix:** make it "a voice too muffled to place, then Dash laughing." Leave the jetty ambiguous between Bets and Ravi until Ravi accounts for 10:30.

**5. The `hands` clue relies on a stain nobody at the table can see.**
- Act 3 narration says "people are looking at the hands", and the players physically hold hands.
- Ty's costume calls for real blue fingertips from felt-tip, while Bets's player has clean hands. The table's real evidence contradicts Juniper's phone, so it reads as Juniper's word against Bets's.
- The costume ("sleeves pulled down over your hands") also signposts the clue from minute one.
- **Fix:**
  - Put the stain on an object, such as blue-stained cuffs on Bets's white plain-backed robe, which also uses the robe mechanic. Or add a host note that stains exist only in the story, and drop Ty's felt-tip.
  - Make skin-to-skin hand-holding optional. It is a consent issue at a party.

**6. Goals leak act 2 facts from the start.**
- `juniper-g1` and `arlo-g2` name "the East path at 1:24".
- `pip-g1` and `noor-g2` name "unlocked… at 1:51".

Players read their goals at the start and will talk about these times before the act 2 narration reveals them.
- **Fix:** "Find out who visited Dash in the night" and "Find out who got into Dash's tablet."

**7. Logic and continuity holes**
- **`paths`:** "West path: nothing, all night", yet Theo carried ice up the West path at 10:45, and Dash got back to the villa from the jetty. Fix: "West path: last trigger 11:20 p.m., nothing after."
- **Juniper's live:** she ran a 40-minute Instagram Live from the East point, but the intro says "no phone signal" and Mina says the jetty end is "the only flicker of signal". Give her a hidden satellite hotspot.
- **Tablet notification:** act 2 calls the 1:52 deletion a "new notification", but it happened at 1:52 and the lock screen was already read in act 1 (`ring`). Juniper also has it face down while the narration has it "glowing".
- **Coast guard:** "three hours away" at 6:12 means arrival at about 9:12, but at 9:15 they are "forty-five minutes out".
- **Tide:** "the tide has only just gone out" at 6:12, but it went out at 4 a.m.
- **The villa:** it can be reached by both paths, so the island isn't strictly "cut in half". Ravi could have walked home through it. Say so, and note that the log would show it.
- **`teleprompter`:** says the sync came "after Dash added a new slide 34" at 11:58, but Dash showed the slide at 10:22. Change to "after Dash's last edits to slide 34".
- **Timing:** Bets "missed the spirit-animal quiz" on the first afternoon yet watched Margot paint at the opening circle. Say the circle was in the evening.

**8. Act 3 overkill.** Four clues point only at Bets (`teleprompter`, `hands`, `power-user`, `email`), and `power-user` and `email` repeat the motive.
- **Fix:** keep one motive clue and use the freed slot to hand the last suspect elimination to act 3.

**9. Theo is the most passive character.**
- Nothing in the story could expose the breath-mints secret.
- His goal g1 ("supplements have nothing to do with how he died") is trivially met, because a blow to the head is announced in act 1.
- His `knows` largely repeat Margot's, he has no act 3 direction, and his act 3 clue tends to land after the Ty herring is already dead.
- **Fix:** give the story a route to discovery, for example the coast guard wants the capsules bagged, or Dash's 1:02 post says "Formula tastes minty tonight??". Also give him an act 3 direction.

**10. Comedy saturation.**
- Proxy is the core of six of ten secrets: Bets, Noor, Ravi, Ty, Juniper, Mina.
- "Great point" appears about 15 times.

It works as a running gag but blurs the secrets and steers players towards Bets.
- **Fix:** move one or two secrets off the Proxy theme (Noor's therapy gag is the keeper), and ration "great point" in the narration to two or three payoffs.

**11. Practicality.**
- Bets reads about 500 words on her phone (`backstory` plus `killerTruth`). That's acceptable for the killer, but trim it.
- The act 3 narration recap reads like a checklist (see the corny lines).

### Corny or weak lines, with rewrites
- **Act 1:** "Somebody on this island did this." Rewrite: "Somebody on this island put Dash on mute. Permanently."
- **Act 3:** "Here is what the island knows. Whoever went up… standing next to a dead man." It is over-explained, too dark for the tone, and spells out the deduction. Rewrite as Proxy's meeting summary: "Proxy has prepared a summary. Action items: identify East path, 1:24. Identify passcode, first try. Identify slide 34. Owner: everyone. Great point."
- **Juniper, in Ty's `knows`:** "He doesn't need an intention. He needs consequences." It is a villain cliché. Rewrite: "He doesn't need an intention. He needs an invoice."
- **`killerTruth`:** "Be present! Bets, that's the joke!" The meaning is muddled. Rewrite: "'Be present!' he wheezed. 'Bets, that's going on a mug.'"
- **Reveal step 1:** "the person who seemed to have the most to lose from his death". It is a stock phrase, and untrue once the motive has been visible for an hour. Rewrite: "…his lead investor, who hadn't been in a meeting in eight months and turned up for exactly one."
- **Ravi's `knows`:** "The phone police has a phone." Change "has" to "have".

**Good out loud, so keep them:**
- "No heart rate detected. Have you tried breathwork?"
- "Proxy keeps telling it: great point."
- "two funerals (one by mistake)"
- "expense a falcon"
- "You have never said namaste in your life."
- "Dash's thumbs-ups never meant agreement."
- "Hold for applause."
- The closing reveal line.

### Originality
The premise is fresh. The frame strongly echoes *Glass Onion*: a tech founder on a private island, a circle of people beholden to him, and an ex-associate back for revenge under another identity (Juniper/Janet). The wellness satire is *White Lotus*-adjacent. It is not a plot copy, and the killer and the solution are original, but expect someone to say "Glass Onion" within five minutes. Making Juniper's disguise a smaller beat would help.

### What works (don't break it)
- **The Proxy satire premise**, and the sleep ring and Proxy-to-photo gags.
- **Comic secrets that pay off when confessed:** Noor attending Dash's therapy as his Proxy, Theo's spearmint Formula, Arlo's coconut cams with a "which exec cries first" betting market, Mina the accidental VP, Ravi as the AI, Ty's "agent-to-agent engagement".
- **Alibis that each cost a secret:** Margot's "CEO by lunch, or not a murderer by lunch", Juniper's hypocrisy live, Ty's fasting raid, Ravi's cupboard. This is the best design in the file.
- **Fair, clever mechanics:** the secret-valuation passcode, the stone's journey (Margot's weapon landing on Bets's doorstep), and the fingertips-versus-knuckles spirulina distinction.
- **Ravi's offline teleprompter** as the late motive reveal.
- **Cast scaling is clean:** every optional character hooks only into core characters, and all fallbacks route correctly.

The main job is pacing. Cut or delay about four act 2 leaks (the passcode list, Juniper's alibi, the robe plus woman's voice, the West-side elimination), move the leaky Bets `knows` later, and fix the hands and gender items. With those done, it should pass.

**Files:**
- Story: `/tmp/claude-0/-home-user-sus/42baf794-4db7-576e-87d5-f7c00b4003cc/scratchpad/mystery/stories/the-offsite.ts`
- Word-count helper I wrote: `/tmp/claude-0/-home-user-sus/42baf794-4db7-576e-87d5-f7c00b4003cc/scratchpad/wc-offsite.ts`

## Changes in round 1 (writer)

1. **Act 2 collapse.**
   - Act 2 path log (`paths-log`) is now a total with no path recorded; the per-path memory card (`paths-card`) moves to act 3. The West side is no longer eliminated in act 2.
   - Act 2 `tablet` says only that the code wasn't the public 1,200, which points at insiders (Bets, Margot, Pip, Noor). Pip knows the signer list from the start, but it no longer intersects with any East/West split until act 3.
   - New act 3 `whiteboard` clue puts Juniper on the passcode list, so act 3 opens on Bets vs Juniper. That is the fresh act 3 complication.
   - Juniper's alibi is delayed. Ravi's "watched her live" moved from `knows` to an act 3 direction, the hut glow is cut from `torch` (the clue is removed), and her act 2 direction says to hold the live back.
   - No act 2 clue pair now leaves fewer than three suspects.
2. **Motive leaks.**
   - Bets's public bio no longer says "never missing a board meeting" or 'sabbatical'.
   - Cut: the Lisbon/"Great point" record (Margot), the Portugal postmark (Pip), Noor's 10:05 note and B1 seat, Ty's `power-user`, Pip's `email`.
   - "Slide 34 will make someone famous" is now deliberately ambiguous: Margot thinks it's her, Pip thinks it's her parody unmasking ("be in the room for that one, counsel"), Ty thinks it's the user numbers ("about engagement").
3. **Killer levers.** Bets's lies now survive to act 3:
   - She was "woken at 1:20 by someone on the boardwalk heading for the path". This is half true: Juniper passed at 1:10 on her way to the hut and can't refute it without exposing the live.
   - She "left that rude stone on the boardwalk rail", so anyone on the East side could have taken it.
   - Her robe "vanished from her porch".
   - She "never reads numbers".
   - "No signal on the East point, so the live was faked." Juniper's answer is the hidden satellite hotspot.
   - She raises the jetty only if someone else does, with a cover story (the revenue slide).
4. **Gender.**
   - The jetty voice is now "too muffled to place".
   - The jetty camera shows a hooded figure in shadow, so the robe isn't identifiable.
   - The reveal no longer says "a woman".
5. **Stains on objects.**
   - `hands` is removed.
   - Act 2 `smears`: blue on the tablet case, alongside Ty's blue fingers.
   - Act 3 `weave` (Theo, falls back to public): the smears carry a wet-linen weave and are plunge water, not energy-ball oil. This clears Ty.
   - Act 3 `robe`: a plain-backed robe with blue cuffs washed up after a 2:10 splash from the East shore. That means Bets or Ravi, and Ravi is still wearing his.
   - Ty's felt-tip costume is gone, and Bets's costume no longer covers her hands.
   - Hand-holding is optional in the narration and host notes.
6. **Goals.**
   - Visit and tablet goals are now generic: "who visited Dash in the night", "who got into Dash's tablet".
   - Margot's g3 is now "get Bets to back you as CEO".
   - Ravi's and Mina's slide-34 goals now read "Dash's big launch surprise".
   - Theo's g1 is now "keep the Formula out of the evidence bag".
7. **Continuity.**
   - West path last movement is 10:52 (the ice run); the villa joins both paths and the log would catch anyone crossing.
   - Juniper's satellite hotspot is in her singing-bowl case.
   - The tablet is face down until Juniper turns it over; the 1:52 deletion is found in act 2 under the ring alerts, when Ty fails with 1-2-0-0.
   - The coast guard is "nearly four hours away" at 6:12 and "45 minutes out" at 9:15.
   - "The tide is out" replaces "has only just gone out".
   - The teleprompter syncs "after Dash's last edits to slide 34".
   - The opening circle is in the evening, after the seaplane.
   - Mina's jetty time is extended to 2:15 so she can hear the 2:10 splash.
8. **Act 3 overkill.** The only act 3 clue that points at Bets alone is `teleprompter`. The others narrow to pairs (`paths-card`, `whiteboard`, `robe`) or clear people (`sat-phone`, `weave`). The act 3 narration no longer spells out the deduction; it is now Proxy's "action items" summary.
9. **Theo.**
   - Dash's public 1:02 post now says "Formula tasting weirdly minty tonight?? Need to talk to my chef", which points at Theo in act 1.
   - Act 2 narration and direction have the coast guard bagging the supplements.
   - New act 3 direction; his goal is now "keep the Formula out of the evidence bag".
   - His `knows` no longer duplicate Margot's.
10. **Comedy saturation.**
    - Juniper's secret is now that Dash stole her breathwork method for his bestseller *Inhale Ambition* (no Proxy, no disguise or name change). This addresses the Glass Onion note; "Fired by a Hologram" and the coast guard name check are cut.
    - Mina was invited by an autocomplete error, not by Proxy.
    - Proxy 2.0's bug is now "Let's take that offline".
    - "Great point" is down to four uses: intro, Noor's therapy, the act 3 photo gag, the closing line.
11. **Bets's killerTruth** is trimmed to 179 words.

**Corny lines.** All suggested rewrites were taken:
- "put Dash on mute. Permanently."
- "that's going on a mug"
- "He needs an invoice"
- The new reveal opener.
- "The phone police has" was removed with the line.

**Checker:** OK at 6–10 players.
# Critique: "Out of Office" (the-offsite), round 2

Mechanical checker: `OK: no problems` at 6 to 10 players. Narrations are 161, 161 and 135 words; the intro is 199. Backstories run 180 to 235 words, which is fine on a phone.

## Verdict: REVISE (light)

This is a funny, well-built story. The slide-34 engine is the best thing in it: Margot, Pip and Ty each believe the slide is about them, so when it's deleted in act 2 all three look like they had a motive. The act-3 face-off between Bets and Juniper is good too. It's being held back by one real early giveaway (the jetty camera plus the robes), a chain in act 2 that lets a sharp table land on Bets a full act early, a meta-leak in one direction, and a few logic slips. Each of these is a one- or two-line fix. Don't rebuild anything.

---

## The obviousness timeline (sharp group, 6 players unless noted)

**After the intro and briefing (act 0).**
- Suspects: nobody yet. Genre-savvy players will notice that the plain-backed robe is mentioned three times (the robes clue, Bets's bio, Ravi's bio) and that exactly two people have one. They'll assume it matters later and that it's Bets or Ravi.
- "Has more money riding on this launch than anyone" reads as a nobody-would-suspect-her flag to mystery regulars.
- Bets: low, though she's flagged as a robe candidate.

**After act 1.**
- Margot (painted the weapon, and "Some of us could stand to hear this"): high.
- Ravi (the cupboard threat; Pip's private note): medium-high.
- Ty (the "finished by breakfast" target): medium.
- Juniper (found the body; the book feud is in Bets's, Ty's and Mina's knows): medium.
- Theo (the minty Formula): low.
- **Leak:** the jetty-cam clue (public at 6–8 players) shows a robed figure "back to the camera". The table has just been told that every robe has a spirit animal on the back except Bets's and Ravi's. Someone will ask "what animal was on the back?" The clue doesn't say, and the host has no answer. If the table reads it as plain, the jetty arguer is Bets or Ravi. Ravi knows he wasn't there, and Margot and Theo know Margot was in the kitchen. **Ravi can effectively name Bets as the jetty arguer in act 1.**
- Bets: low to medium, or medium-high if the robe-back question gets asked.

**After act 2.**
- Code-holders (tablet clue plus Pip's knows): Bets, Margot, Pip, Noor.
- Pip has an alibi from Ty (sauna). Ty's blue fingers are undercut in the same narration by his failed 1,200 attempt.
- The jetty arguer said "cannot put that on a slide" and slide 34 has now been deleted, so a table that settled the jetty question in act 1 now has Bets as jetty arguer, code-holder and doorstep owner of the weapon. That is solved, an act early.
- Without the jetty leak it's a healthy Bets vs Margot fight. Both had the stone, both knew the code, and Margot is on a secret phone saying "it has to be tonight, before he gets on that stage". Juniper (East side, burying a box) and Ty (blue) are side suspects.
- Bets: medium (no jetty inference) or high (with it).

**After act 3.**
- The path card puts the killer on the East side: Bets or Juniper. Ravi is cleared by being in the West-side cupboard and by still wearing his robe.
- The whiteboard puts Juniper on the code list.
- Bets has levers: her robe was "stolen" from her porch, Juniper's live "was pre-recorded", and Ravi "writes his own lines".
- Juniper is cleared by the live (Ravi) and the heron on her robe. The teleprompter supplies the motive.
- Bets: solved, with high confidence. That's fair, and every step is derivable.

**Solvable by the end:** yes, with redundancy (path card + robe, or path card + code + live). That's good.

---

## Ranked problems

### 1. Jetty-cam figure is "back to the camera", which leaks the plain robe in act 1 (HIGH)
**Where:** clue `jetty-cam` (act 1, Arlo, fallback public), combined with the act-0 `robes` clue and both bios.

**What's wrong:** a camera behind the figure sees the back of the robe, which is exactly where the story has told everyone the identifying embroidery is. Either the back is plain, which narrows it to Bets or Ravi, and Ravi knows it isn't him, so it's Bets. Or the back has an animal, which the clue would have to name. The clue says neither, so the table asks and the host is stuck.

**Why it matters:** the jetty arguer is the slide-34 person. Once act 2 reveals slide 34 was deleted, "jetty arguer = deleter = killer" is a one-step hop. That makes Bets solved at the end of act 2, possibly decided in act 1.

**Fix:** put the back of the robe explicitly out of play. For example: "Dash showing his tablet to someone in a white retreat robe, hood up, a beach towel round the shoulders, facing Dash with their face in shadow. You can't see the back of the robe." Also drop "plain-backed" from Bets's and Ravi's `publicBio`. Keep it only in the `robes` clue, and keep "Hasn't taken his robe off in two days" for Ravi, since that line is what fairly clears him in act 3.

### 2. In act 2, the stone, the code and the East side add up to Bets a beat early (MEDIUM-HIGH)
**Where:**
- Bets's act-1 direction ("you found it on your step… left it on the boardwalk rail")
- Margot's `margot-stone` secret and her act-2 direction
- Juniper's knows (she saw Margot at Bets's or Ravi's door)
- Arlo's knows (Ravi was in the West-side cupboard at 10:50)
- the tide
- Pip's knows (Bets signed 1,350)

**What's wrong:**
- The killer's own direction has her volunteer that the murder weapon was on her doorstep.
- The tide then strands the stone on the East side from 11 p.m., where only Bets and Juniper are. Ravi is in the West-side cupboard from 10:50, and Ty, Noor and Arlo can confirm that.
- Of the code-holders, Bets is the only one on the East side.

None of this needs act 3. Margot holds two of the three legs privately in act 2, and the game tells her to share them.

**Why it matters:** act 3 should be the click, not the confirmation.

**Fix (preferred):**
- Have Bets deny the stone ever reached her: "Juniper says Margot was at your door or Ravi's. Say it was Ravi's. Nobody slept in Ravi's cabin, so it sat on an empty step all night."
- That turns the weapon into Margot's word against Bets's. Margot is the painter with a coup plot, so it's a fight Bets can win until act 3.
- Juniper's "Bets's or Ravi's, couldn't tell" knows becomes a live fork instead of a confirmation.
- Bets's 1:20 boardwalk claim still points at Juniper and Ravi.

**Alternative:** Bets says she carried the "rude" stone over to the lodge's lost-property tray at 10:58, before the tide. That puts the weapon on the West side within reach of everyone, and the act-3 path card (East path only, nobody crossed) then breaks her lie. That's a satisfying act-3 click.

### 3. Margot's act-2 direction reveals the killer's scripted cover story (MEDIUM)
**Where:** Margot, act 2: "She'll say she left it on the boardwalk rail."

**What's wrong:** Margot can only know this if Bets has already said it. If Bets hasn't, the line is the author telling Margot that Bets has a prepared story about the weapon. Sharp players read directions as signals.

**Fix:** delete the sentence, or replace it with "If she says she moved it, ask who saw her do it."

### 4. The teleprompter is a confession, and Ravi spent all night rehearsing without reading his own script (MEDIUM)
**Where:** clue `teleprompter` (act 3, Ravi, key), and Ravi's goal `ravi-g2` ("Find out what Dash's big launch surprise was").

**What's wrong:**
- (a) Plausibility: Ravi is the live voice of Proxy 2.0, the teleprompter synced the slide-34 lines at 11:58, and he spent the whole night in the cupboard practising. Yet he never saw the most important line in the keynote, and his goal is to find out what the surprise is. A table will ask "how did you not read your own script?"
- (b) Craft: the clue names Bets and states her secret. Combined with the robe, act 3 has two near-standalone giveaways, and the teleprompter needs no deduction.

**Fix:**
- In Ravi's backstory, have Dash write slide 34's lines himself and lock them: "SLIDE 34: DO NOT REHEARSE. I want your genuine reaction. D." The offline copy holds them. That's funny and closes the hole.
- Make the line point by description rather than name, so the table does the last step. For example: "Hi everyone! I'm the Proxy of a board member who's here in person for the first time in eight months. She missed the spirit-animal quiz! Plain robe, everybody! Wave to the camera!" The table has to connect board member, plain robe and late arrival.

### 5. The motive has no fair early hint (LOW-MEDIUM)
**Where:** every pre-act-3 clue and knows.

**What's wrong:** nothing before the teleprompter suggests Bets is absent behind a Proxy. The reveal's best line, "hadn't been in a meeting in eight months and turned up for exactly one", lands without a single plant the table could have spotted. Separately, Margot's backstory says she "can't get a straight answer out of" Bets, which contradicts a Proxy that says "Strong yes" to everything.

**Fix:** add a comic, non-murderous plant to Margot's or Pip's `knows`. For example: "On every board call for eight months Bets has said exactly two things, 'Strong yes' and 'Love that'. Last month she said 'Strong yes' to a minute's silence." Change Margot's line to "She says 'Strong yes' to everything on calls, then can't remember any of it in person." This plants the motive without making Bets look like a killer before slide 34 is understood. If you also make fix 1 or fix 2, this extra pointer is affordable.

### 6. Noor's library alibi contradicts Ravi watching the live (LOW-MEDIUM)
**Where:**
- Noor's knows: "The robot voice in the supply cupboard never stopped for longer than a few minutes."
- Ravi's act-3 direction: he watched Juniper's live for ten minutes from 1:29.
- Juniper's starting knows: ravi.builds was a viewer.

**What's wrong:**
- Ten minutes of watching Instagram means ten minutes without the robot voice.
- Ravi is "reminded" in act 3 of something he did himself, while Juniper has known it since act 0, which is odd.

**Fix:** move the viewing into Ravi's backstory or starting knows and make it a joke: "From about 1:28 to 1:38 you looped a recording of yourself saying 'Let's take that offline' so anyone listening would think you were working, and watched Juniper's Instagram Live, '3 A.M. Stillness', because you needed to breathe." This explains Noor's "two hundred times", keeps Ty's 1:40 line intact, and gives Juniper and Ravi a mutual-blackmail pair from act 1. Keep the act-3 direction as a nudge to use it.

### 7. Ty's red herring is undercut in the same act it's born (LOW-MEDIUM)
**Where:** act-2 narration: "Ty tried to unlock Dash's tablet with the public valuation…", which comes before the smears clue.

**What's wrong:** the same narration shows Ty didn't know 1,350, and the blue-on-the-tablet theory needs the smearer to be the unlocker. Ty is half-cleared before anyone points at his fingers.

**Fix:** give the failed attempt to someone else. Proxy is funniest: "Eight a.m. Proxy, trying to be helpful, read the public valuation aloud while Margot typed it: one two zero zero. The tablet is now locked for an hour and has called her champ." That also gives Margot a delicious double-bluff question: did she type 1,200 on purpose? Ty's blue then has a real act to live in before Theo's weave clue collapses it.

### 8. Juniper could have made the linen smear herself (LOW)
**Where:** act-1 narration ("When Juniper turned it over…"), Juniper's costume ("Flowing linen"), clue `weave`.

**What's wrong:** Juniper found a body in blue water and then handled the tablet, wearing linen. A sharp player will say the weave is hers, from 6:10.

**Fix:** add to Juniper's knows: "You didn't touch him or the water. You turned the tablet over with the end of your mala beads." That line is funny, and it's evidence.

### 9. Smaller logic slips (LOW)
- **Act-2 narration**, "At 1:52, fifteen minutes after Dash died": he died at 1:36, so make it "sixteen minutes".
- **Dash's plunge:**
  - The camera has him getting into the plunge at 12:58, and he is struck there at 1:31. That's a 33-minute cold plunge.
  - Make it a joke rather than a hole: add to his victim description "His plunges last forty minutes, because he read that it compounds."
- **Arlo's act-2 direction**, "Stall, or start reading it": the act-3 narration delivers the card regardless, so the choice is fake.
  - Reframe it as: "Everyone will ask how you know the solar system so well. The honest answer involves coconuts."
- **Noor's goal `noor-g3`**, "Keep your notebook in your own hands": nobody is told to want the notebook, so it's free points.
  - Give Bets an act-2 line: "Noor's notebook has timestamps on everyone. Find out whether it has you on the jetty."
  - That gives the killer another lever and makes Noor's goal contested.

### 10. Act-3 Proxy "action items" read out the solve route (LOW)
**Where:** act-3 narration: "Identify who went to the villa. Identify who knew the code. Identify slide 34."

**What's wrong:** these are exactly the three legs of the deduction. It's funny, but it does the table's thinking for it.

**Fix:** keep the gag and lose the map. For example: "Action items: appoint new CEO. Circle back on the murder. Owner: unassigned. Proxy has scheduled a follow-up."

### 11. Originality (LOW, note only)
A tech founder hosting the people he has leverage over on a private island with a Greek cruise-ship call-out will get "so it's Glass Onion" from somebody, and there's a dash of The White Lotus and Fyre Festival too. The satire target (AI meeting proxies, agent-to-agent engagement) and the solution are original. Consider swapping "a cruise ship in the Aegean" for somewhere less Glass Onion-coded, such as "a cruise ship off Alaska".

---

## Each character's evening

**6 players (Bets, Margot, Ravi, Juniper, Pip, Ty).**
- Everyone is busy and has a real choice by act 3:
  - Margot: CEO or not a murderer.
  - Juniper: brand or alibi.
  - Ravi: laptop or suspicion.
  - Pip: unmask herself, or let Ty keep taking the blame.
- Margot receives her own sat-phone log as the fallback, which works: she holds the proof and must decide whether to show it.
- Pip has no act-1 direction, but the note clue carries her.

**10 players.**
- Mina is excellent: "Am VP now. Will explain." She has jobs in every act.
- Arlo is good, though his act-2 choice is fake (see 9).
- Noor is strong (the therapy Proxy is a top-three secret), but her notebook goal is uncontested.
- Theo is the thinnest:
  - His secret is funny, but disconnected from the murder.
  - All three of his directions say "hide the Formula".
  - At 8–10 players the weave clue gives him something real to deliver in act 3. Consider a line telling him to deliver it with chef's authority.
- Nobody's material depends on an absent optional character.

**Killer's evening (Bets).**
- Strong. Her cover survives acts 1 and 2 once fixes 1 and 2 are in.
- Scapegoats are ready: Ty (blue), Ravi (threat, plain robe), Margot (stone, coup) and Juniper (boardwalk at 1:20, live "pre-recorded").
- Her goals give her reasons to interrogate people.
- "If someone else raises the jetty: he showed you the revenue slide, and there's no revenue" is a great line to hand a killer.
- One caution: goal `bets-g2` (hunting for devices that can see the deck) becomes a tell once slide 34's deletion is public. Add "do it before act 2" to her act-1 direction so she isn't caught asking at the worst moment.

---

## Corny lines

| Line | Problem | Rewrite |
|---|---|---|
| Act 1: "Somebody on this island put Dash on mute. Permanently." | "Permanently." is the groan. The mute joke works without it. | "Somebody on this island put Dash on mute." |
| Act 3: "Nobody is breathing normally." | Flat. A breathwork joke that doesn't turn. | "Juniper has called a Release Circle. Nobody has released anything." |
| Act 3: "Action items: identify who went to the villa. Identify who knew the code. Identify slide 34." | Over-explained; it's the solve route (see 10). | "Action items: appoint new CEO. Circle back on the murder. Owner: unassigned." |
| Act-1 hostNotes: "Hand-holding is optional: offer your hands, don't take anyone's." | Fine; keep. | |

The rest reads well aloud. The intro's rhythm ("a rehearsal that went badly, a dinner that went worse…") and "Have you tried breathwork?" are both good.

---

## What works (don't break it)
- **The slide-34 misdirection.** Margot, Pip and Ty each think it's about them, and Theo is told "I make someone very famous", so the deletion gives three people a motive at once.
- **The East/West tide geography with the path card in act 3.** It's clean and fair, and it clears the whole West side in one move.
- **Bets's lie is built on a truth.** She did hear someone on the boardwalk; it was Juniper at 1:10, which Juniper can't explain without blowing her live. That's lovely friction.
- **Juniper vs Bets in act 3.** It's a genuine face-off, and "no signal on the East point, so it was pre-recorded" is a great killer counter.
- **The comic secrets are strong all the way down.** Two funerals (one by mistake), breath-mint capsules, the therapy Proxy, coconut cameras, the intern VP, the stones picked up off this beach, the acknowledgements that thank "the ocean".
- **The running Proxy "great point" gag.** It works from the intro through the photo by the lodge screen to the final line of the reveal.
- **The weave vs energy-ball distinction.** It's a fair, specific way to collapse Ty's red herring.
- **The act-3 directions are real choices.** Several players have to pick between exposing their secret and staying suspected.

## Changes in round 2 (writer)

1. **Jetty cam and robes.** `jetty-cam` now shows the figure facing Dash, with a hood up and a beach towel round the shoulders, and says "The back of the robe can't be seen." I removed "plain-backed" from Bets's and Ravi's bios, so it now appears only in the act-0 `robes` clue. Ravi keeps "Hasn't taken his retreat robe off in two days". I also cut Bets's "more money riding on this launch than anyone".
2. **Stone, tide and code in act 2.** Bets now denies ever getting the stone. If anyone says Margot was at her door or Ravi's, Bets says it was Ravi's, the empty cabin. That changes her act-1 direction and her `killerTruth`. The weapon becomes Margot's word against Bets's, and Juniper's "couldn't tell which door" is now a live fork.
3. **Margot's act-2 direction.** "She'll say she left it on the boardwalk rail" is replaced by "If she denies it, ask who else could have picked it up", plus a new line about whether she typed 1-2-0-0 on purpose (see 7).
4. **Teleprompter.** Ravi's backstory now says Dash locked slide 34's lines: "SLIDE 34: DO NOT REHEARSE. I want your genuine reaction." In act 3 Ravi uses his admin override to open them. The line now describes her instead of naming her: "the Proxy of a board member who's here in person for the first time in eight months. She flew in by seaplane just for this!"
5. **Early motive plant.** Margot's `knows` now says Bets has said only "Strong yes" and "Love that" on board calls for eight months, including "Strong yes" to a minute's silence. Margot's backstory line no longer contradicts it: Bets "says 'Strong yes' to everything on calls, then can't remember any of it in person". The reveal now cites this plant.
6. **Noor's and Ravi's nights.** Ravi's starting `knows` now has him loop a recording of "Let's take that offline" from 1:28 to 1:38 while he watches Juniper's live. That squares with Noor's constant voice and Ty's 1:40 line, and gives Ravi and Juniper a mutual-blackmail pair from the start. His act-3 direction is now a nudge to use it.
7. **Failed unlock.** In the act-2 narration, Proxy now reads out 1-2-0-0 while Margot types it, and the tablet calls her "champ". Ty's blue fingers get a full act before `weave` clears him.
8. **Juniper's mala beads.** Her `knows` now say she didn't touch Dash or the water, and turned the tablet over with the end of her mala beads.
9. **Small slips.**
   - "Sixteen minutes" after death.
   - The victim description adds that his plunges last forty minutes "because he read that it compounds".
   - Arlo's act-2 direction is no longer a fake choice; it's now about the coconuts.
   - Bets's act-2 direction now hunts for anyone with timestamped notes near the jetty, so Noor's notebook goal is contested.
   - Bets's act-1 direction says to finish the device hunt before act 2.
   - Theo's act-3 direction tells him to deliver his spirulina evidence with chef's authority.
10. **Action items.** Now "appoint new CEO. Circle back on the murder. Owner: unassigned. Proxy has scheduled a follow-up."
11. **Glass Onion.** The cruise ship is now off Alaska rather than in the Aegean.

**Corny lines:**
- I dropped "Permanently."
- "Nobody is breathing normally" is now "Nobody has released anything."
- I kept the hand-holding host note.

**Checker:** OK at 6–10 players. Bets's `killerTruth` is 182 words.
# Critique, round 3: "Out of Office" (`the-offsite.ts`)

Mechanical checker: `OK: no problems` at 6–10 players.

## Verdict: REVISE (light)

The structure, comedy, killer and red herrings are sound, and no structural change is needed. Three consistency holes must be fixed first, because a sharp table will find them during play: one breaks the key path-log chain, and one leaves a player accused of something their sheet never mentions. Each is a one- or two-line edit. With those fixed (must-fix 1 and 2, should-fix 3 strongly advised), this is a PASS. A group of friends would have a funny, fair 90 minutes with it, and I would not need another full round to confirm the fixes.

---

## Obviousness timeline (sharp group)

**After the intro and bios.** Ravi (the public rehearsal row), Ty (the dinner threat aimed at him) and Juniper (she found the body). Bets is invisible: an investor with a seaplane. That's good. No leak in the intro, the costumes or Bets's `knows`, which are all deflections.

**After act 1.** Margot ~35% (the stone in her capitals; Juniper saw her at an East door at 10:45; Ravi's vent clue, "it has to be tonight, before he gets on that stage", sounds like a murder plot). Ravi ~25% (the cupboard threat, Pip's firing note, his empty East cabin). Ty ~10%, Juniper ~10% (the book theft, if Pip shares the cease-and-desists), Theo ~5% at 8+ ("need to talk to my chef"). Bets ~10%: she is reachable only through the doorstep argument and, if Margot shares it, the "Strong yes to a minute's silence" Proxy tell. That's well spread.

**After act 2.** The tablet clue makes the 1,350 signers the list: Bets, Margot, Pip, Noor (7+). Pip and Ty alibi each other in the sauna.
- At 6–8 players: Bets ~35%, Margot ~30% (signer, the stone, and "why did she type 1-2-0-0 if she knew 1,350?"), Noor ~10–15% (signer, no alibi), Juniper ~10% (burying something). Healthy.
- At 9–10 players: Arlo's **act-0** knowledge clears Margot 1:12–1:58. Then "the stone sat on an East doorstep when the tide came in" (map + Juniper's sighting + the stone clue) and "signer" intersect on **Bets ~50%** with Noor as the only real alternative. That is a front-runner one act early (see should-fix 4). It's not fatal, because Bets's "I sign what's put in front of me" defence is credible given her reputation, but it's the weakest point in the balance.

**After act 3.** The East path leaves Bets, Ravi and Juniper. Ravi is West (Ty at 1:40, Arlo at 10:50, Noor's robot voice, his own viewer handle). The whiteboard pulls Juniper onto the passcode list, which is the best twist in the story: it re-opens the case just as it was closing. Bets against Juniper is settled by Juniper's live (Ravi or the hotspot) and the plain-backed robe (Ravi is still wearing his). The teleprompter gives the motive. Bets ~90% by the accusation. **Solvable and fair at 6 and at 10**, with redundant routes, so no single player sitting on a clue can sink it.

Red herrings that collapse fairly: Margot (sat phone), Ty (weave and sauna), Pip (sauna), Ravi (West side, robe), Juniper (live, robe), Noor and Theo (West side, path card). None survives into the accusation, provided must-fix 1 is made.

---

## Ranked problems

### Must-fix

**1. Pip's note at 11:40 breaks the path log, which the solution depends on.** Clue `note` (act 1, to Pip, core, so in play at every count) says: "Last night at 11:40, Dash slid a note under your door." Pip sleeps in the West Cabins. Dash was at the villa (the camera has him there at 12:58, the teleprompter has his edits at 11:58). The map says there are only two paths and "the path lights log any movement". `paths-card` (key, act 3) says: "West path: last movement 10:52 p.m., then nothing until morning."
- *At the table:* Pip is exactly the player who will notice. Bets has every reason to seize on it: "The log missed Dash at 11:40, so it misses people. Anyone West could have gone up." That rescues every West-sider and weakens the key clue.
- *Fix:* change it to "Last night at 10:40, on his way up from the jetty, Dash slid a note under your door". The jetty ended at 10:38 and Dash was at the villa by 10:45, so this fits perfectly. Alternatively, "a note was under your door when you got back from the sound bath".

**2. Juniper is shown burying something that her own material never mentions, and it contradicts the singing-bowl case.** Clue `hotspot` (act 2, to Mina, fallback Ty) has Juniper "bury something small and boxy in the sand behind" the hut. Juniper's backstory, `knows` and directions never say she buried anything. Her act-3 direction and reveal step 6 put the hotspot "in your singing-bowl case".
- *At the table:* Ty or Mina says, "Juniper, what did you bury?" Juniper's player has nothing on her sheet and has to improvise, possibly inventing something that conflicts with the reveal.
- *Fix:* add to Juniper's act-2 direction: "Before the grief circle you buried your phone and hotspot behind the hut. You think nobody saw." Change her act-3 line to "the satellite hotspot you buried behind the hut is the answer. Digging it up ends your brand", and make reveal step 6 say "through a hotspot she later buried behind the hut".

### Should-fix

**3. Does plunge water stain skin? The story says yes and needs it to mean no.** `smears` says the plunge ice is spirulina and "spirulina stains for about a day". The robe's cuffs are "stained deep spirulina blue past the wrist". So Bets's wrists and hands were in that water at 1:31. Yet only Ty has blue fingers, and Dash, who plunges for forty minutes every night, isn't described as blue.
- *At the table:* right after the smears clue, someone says, "Hands up, everyone. Who else is blue?" Bets's sheet doesn't say, and the reveal never explains it. Theo is told he knows "what it stains, how, and for how long", but the text never says it.
- *Fix (also a joke):* add to `weave`: "Diluted plunge water rinses off skin (otherwise Dash would be a Smurf), but it dyes wet linen for good. The energy balls' coconut oil drives the dye into skin: fingertips, tongues." Add to Bets's `killerTruth`: "Your hands rinsed clean in the lagoon. The linen didn't."

**4. At 9–10 players Margot is cleared in act 0, so Bets leads after act 2. And Arlo's act-3 clue gives him nothing new.** Arlo's `knows` ("From 1:12 to 1:58 last night Margot was in the boathouse on the satellite phone. You were outside the whole time.") is the same information as his act-3 `sat-phone` clue. That front-loads Margot's alibi, which drives the "East doorstep + signer = Bets" chain at the end of act 2, and leaves Arlo with an empty act 3.
- *Fix (pick one):*
  - (a) Arlo didn't see the caller. Cash in an envelope, a hooded robe, "This call never happened". The act-3 log (the cruise-ship number, Gerald) is what identifies Margot.
  - (b) Keep his `knows` but give Arlo a new act-3 clue that costs him his coconuts. For example, an East-boardwalk coconut cam at 1:10 shows a heron-backed robe heading to the Unplugging Hut, not uphill. That confirms Bets heard Juniper, but going the other way, which undercuts Bets's "someone heading uphill" story.

  Option (b) also fixes Arlo's thinnest act and gives him a juicy dilemma.

### Optional (polish, not blocking)

5. **Act 3 at 6–9 players may resolve fast.** `robe` falls back to public, so the plain-backed robe hits the TV while Ravi visibly wears his. Bets's "stolen from my porch rail" line turns it into Bets against Juniper, which keeps act 3 alive, so this is fine as it stands. If you want the robe brought out by a player rather than the TV, change its fallback to `margot`: she left the boathouse at 1:58 and could plausibly hear a 2:10 splash. That also fixes the orphaned "Heard from the end of the jetty..." when nobody was on the jetty.
6. **The teleprompter clue goes to the player most motivated to bury it.** Revealing it exposes `ravi-voice` (weight 3) and works against `ravi-g1`. It's redundant for identifying the killer (the path card, the alibis and the robe suffice), so this only risks losing the motive. Optional: reword `ravi-g1` to "...without admitting you were going to be the AI's voice *before act 3*".
7. **Face unlock and "first try".** Someone will say, "They used the corpse's face." One line in `tablet`, "Dash disabled face unlock ('faces are a legacy interface'). The lock screen says: Unlocked 1:51. Failed attempts: 0.", closes it and shows how "first try" is known.
8. **"3 A.M. Stillness" broadcast at 1:15.** Players will ask why. Either retitle it ("Midnight Stillness"), or make it the joke: "scheduled for 3 a.m. Bali time, for reach".
9. **The twenty minutes between 1:31 and 1:51** are unexplained in `killerTruth` and the reveal. Add "You sat on the deck for twenty minutes working out the passcode", or "...waiting for your hands to stop shaking".
10. **Bets's public bio is the only core bio without a joke.** At a comedy party, the one beige bio reads as the writer treading carefully. Add a gag that isn't a tell, e.g. "Sits on eleven boards. Calls them all 'my babies'."
11. **The ring clue at 6–7 points at an absent chef** ("Need to talk to my chef"). It's harmless offstage colour, but it's a thread that goes nowhere at those counts.

---

## Corny lines (few; the comedy is mostly sharp)

- Act 1: "Somebody on this island put Dash on mute." It's a groaner, and it's at the moment the room is meant to go quiet. It's acceptable in comedic tone, but consider "Somebody on this island has declined Dash's meeting. Permanently.", or cut it and end on the grief-circle line, which is funnier.
- Act 2: "But under the ring alerts was something else." This is flat filler when read aloud. Try "And one notification wasn't from the ring."
- Act 3: "...including the whiteboard." This is a flashing arrow. Try "...the bed, the bookshelf of his own book, the whiteboard."
- Margot's backstory: "That call is your alibi and your career-ending secret at once." This over-explains, since the act-3 direction already says it. It's fine to leave.

## Originality

The tech founder on a private island with a cast who all owe him something sits close to *Glass Onion* (and has some Fyre Festival in it). The inversion (the founder is the victim), the Proxy theme and the solution (a passcode equal to a secret valuation, a killer whose sin is absence) are original. No borrowed solution.

## Practicality

Narrations run 135–168 words and the intro 199, all within range. Phone texts are at most about 240 words. No props are needed (the gong is a glass, and the stains are "only in the story", which is good). The detective role is delightful.

## What works (don't break it)

- **The motive is the theme.** An investor whose AI did her job for eight months, outed as a compliment. "Turned up for exactly one" meeting is a perfect reveal line.
- **The whiteboard twist** in act 3 widens the list just as it closes, and makes Juniper a credible final rival.
- **Bets's cover story corroborates the log.** Her "someone going uphill at 1:20" is true (it was her), and Juniper is told it was "probably you", so the two of them are set against each other.
- **Margot's 1-2-0-0** ("did she type the wrong code on purpose?") is a superb red-herring hook.
- **Interlocking alibis that each cost a secret:** the sauna and the energy balls, the live and ravi.builds, the sat phone and the coup, the robot loop and Noor's wall.
- **Lines that land:** "two funerals (one by mistake)", "'Strong yes' to a minute's silence", "Breathing isn't IP", "the acknowledgements thank 'the ocean'", "has called her champ", "Circle back on the murder. Owner: unassigned", "'Bets, that's going on a mug.'"
- **Every character has a juicy, talkable secret** and a goal that forces interaction at both 6 and 10.

## Changes in round 3 (writer)

**Must-fix**
1. **Note timing.** `note` now reads "Last night at 10:40, on his way up from the jetty, Dash slid a note under your door". This fits the West path's last movement at 10:52.
2. **Burial.** Juniper's act-2 direction now says she buried her phone and hotspot behind the hut before the grief circle. Her act-3 direction now reads "the satellite hotspot you buried behind the hut… Digging it up ends your brand". Reveal step 6 matches.
3. **Staining.**
   - `weave` adds: "Diluted plunge water rinses off skin (otherwise Dash would be a Smurf), but it dyes wet linen for good. The energy balls' coconut oil drives the dye into skin."
   - Bets's `killerTruth` adds: "your hands rinsed clean later, the linen didn't."
4. **Arlo (option b).** His backstory and `knows` now have a hooded caller paying cash, face unseen, so they no longer clear Margot at the start.
   - New act-3 clue `boardwalk-cam` (to Arlo, falls back to public): the East-boardwalk coconut cam's last clip, at 1:10, shows a heron-backed robe heading to the hut, "Not uphill". The card filled at 1:11, so it missed Bets at 1:24. It points at Bets, as the second and final killer-only act-3 clue alongside `teleprompter`.
   - `sat-phone` now goes straight to Margot as her proof to share.
   - Arlo's act-3 direction is the coconut dilemma.

**If cheap (all done)**
- `robe` now falls back to Margot, worded "Heard near the jetty at about 2:10".
- Ravi nudge:
  - `ravi-g1` now reads "without admitting, *before act 3*…".
  - His act-3 direction adds "slide 34 is the motive: sharing it is the fastest way to get every eye off you."
- `tablet` adds that Dash disabled face unlock ("faces are a legacy interface") and that the lock screen reads "Unlocked 1:51 a.m. Failed attempts: 0."
- The live's title is now "3 A.M. Stillness" (3 a.m. Bali time, for reach).
- The `killerTruth` covers the gap with "You shook for twenty minutes, then unlocked…"
- Bets's bio: "Sits on eleven boards and calls them all 'my babies'."
- The ring clue drops "Need to talk to my chef". Theo's act-1 direction now carries that link.
- Corny lines:
  - I cut the act-1 mute line, so the narration ends on the grief circle.
  - The act-2 line is now "And one notification wasn't from the ring."
  - The act-3 line is now "the bed, the bookshelf of his own book, the whiteboard."

**Checker:** OK at 6–10 players. Act 3 now has 7 clues, because `sat-phone` is Margot's proof. `killerTruth` is about 180 words.
