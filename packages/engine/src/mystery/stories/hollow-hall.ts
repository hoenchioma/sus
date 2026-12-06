import type { Story } from '../story';

const story: Story = {
  id: 'hollow-hall',
  title: 'Live from Skelmer Hall',
  tagline: 'Four million people watched the ghost hunt live. Nobody saw the murder.',
  tone: 'spooky-comedic',
  setting:
    'Skelmer Hall, a crumbling manor at the end of a flooded lane in Northumberland, during a live overnight TV special, present day',
  minPlayers: 6,
  maxPlayers: 10,

  intro:
    "Good evening, and welcome to Skelmer Hall. For nine series, Knock Twice has taken Corwin Ashe into the most haunted houses in Britain, and every week he has whispered the same question into the dark. If you're with us, knock twice. " +
    'Tonight is the biggest night the show has ever had: a live special, midnight to dawn, from the house where it all began. ' +
    'Fifteen years ago, on a staircase somewhere in this house, a camera caught a young crew member thrown down the steps by nothing at all. The Skelmer Push made Corwin famous. It still opens every episode. At four o’clock this morning, he plans to recreate it, live. ' +
    'The ford at the bottom of the lane has flooded. There is no phone signal in this valley. Four million people are watching. ' +
    'At three o’clock, Corwin was locked alone in the attic nursery, where the Weeping Nursemaid is said to rock an empty chair. The rest of you went to your vigils, spread through the house. ' +
    'Everyone in this house is faking something tonight. Not everything in this house is.',

  victim: {
    name: 'Corwin Ashe',
    description:
      'Host of Knock Twice for nine series, 56: velvet coat, stage whisper, famous for fainting on cue. Found dead in the rocking chair of the locked attic nursery, in the middle of a live broadcast.',
  },

  characters: [
    // ---------------------------------------------------------------- core
    {
      id: 'kenzie',
      name: 'Kenzie Vale',
      role: 'The new co-host, a ghost-hunting influencer with two million followers',
      pronouns: 'she/her',
      core: true,
      killer: true,
      costume: 'An oversized hoodie with your own logo, glittery nails, a faded red woven wristband, phone always in hand',
      publicBio:
        "Kenzie Vale, 24, is @kenziesees: two million followers watch her whisper in abandoned places at 3 a.m. Margo hired her this spring to bring in younger viewers, and the gossip says she's being groomed to replace Corwin. She never takes off a faded red woven wristband ('for luck'). Tonight she had a vigil in the old laundry, and at 4 a.m. she's the one in the harness for the anniversary Push.",
      backstory:
        "You were nine when your brother Danny came home from his first job in television and never walked again. He was nineteen, a runner on a ghost show. The production said he fell off a ladder somewhere else. Your parents signed something, took money that ran out in four years, and stopped talking about it. " +
        "Danny told you the truth once, late at night: the back stair at Skelmer Hall, the harness Corwin rigged himself to save paying a stunt coordinator, the rotten fourth step, and Corwin shouting 'keep rolling' while Danny lay at the bottom. That fall became the Skelmer Push. Danny still watches the show. He laughs at the opening titles, which is worse. " +
        "You built @kenziesees over three years, half hustle and half your mum knocking on the garage wall, with one aim: get inside Knock Twice. You did. Then yesterday, at the recce, Corwin told you tonight's plan: the Push, recreated live, with you in the harness. 'The original kid went down like a sack of potatoes,' he said. 'Great telly.' He had no idea who you were. That decided it. " +
        "Play Kenzie bright, quick and helpful: 'literally shaking', 'no, because', a hand on people's arms. Underneath, you are very calm.",
      killerTruth:
        "At yesterday's recce you found the boarded stair behind the laundry panelling, where Danny said it would be, and filmed six minutes of yourself whispering there, with the boards in shot, screwed shut. You scheduled it to go out at 3:00 tonight, dressed up as a live. " +
        "Around 2:00 you took Tobias's long screwdriver from his empty desk. At 2:30 you unscrewed the boards and propped them back. As part of Corwin's stunt, you knew every camera would go dark at 3:02. " +
        "You climbed by phone torch, whispering to yourself to mind the fourth step, and squeezed out through the wardrobe's false back behind Corwin. You said one word: 'Danny.' He didn't turn round; he thought it was a cue. One blow with the flat iron. You took his chest-camera card (it had your voice on it), wiped the iron, went back down. By 3:07 you were knocking on his door. " +
        "Lie: you were in the laundry, streaming. If that breaks, confess the smaller fake: it was pre-recorded, and you hid in the laundry cupboard, scared. Never say Mercer.",
      secrets: [
        { id: 'kenzie-killer', text: 'You killed Corwin Ashe, by way of the hidden back stair.', weight: 3 },
        { id: 'kenzie-mercer', text: 'Your real name is Mackenzie Mercer. Danny, the runner paralysed in the Skelmer Push, is your brother.', weight: 3 },
        { id: 'kenzie-fake', text: "Your famous 3 a.m. 'lives' are pre-recorded and your mum does the knocks. Tonight's was filmed yesterday.", weight: 2 },
      ],
      goals: [
        { id: 'kenzie-scapegoat', text: 'Get at least two other players to accuse Tobias, Margo or Venetia at the end.', points: 3 },
        { id: 'kenzie-who-knows', text: 'Find out who in this house knows the name Danny Mercer, without ever saying it first.', points: 2 },
        { id: 'kenzie-alibi', text: 'Get someone to say out loud that your stream proves where you were.', points: 1 },
      ],
      knows: [
        "Madame Oriel wears a flesh-coloured earpiece under her hair. You saw it in make-up. Her spirit guide sounds a lot like Tobias doing a voice.",
        "Felix's doctorate is from 'Pacific Sunset University'. Your followers found it in ten minutes. It's a website.",
        'Crossing the yard to the laundry at about 2:30, you saw a torch on the roof right beside the attic window. Tobias said later he was fixing the dish.',
        "At dinner, Margo hissed at Corwin: 'If you fake one more faint on my budget, I'll make it a real one.'",
      ],
    },
    {
      id: 'margo',
      name: 'Margo Fenwick',
      role: 'Executive producer, and co-founder of the company that makes the show',
      pronouns: 'she/her',
      core: true,
      costume: 'Black puffer jacket, headset round the neck, clipboard, a vape she hides in her sleeve',
      publicBio:
        "Margo co-founded Fenwick Ashe Productions with Corwin sixteen years ago and runs everything on Knock Twice: crew, schedule, budget, Corwin. She insists the show has no 'scare sheet'. Tonight she locked Corwin into the nursery at 2:58 and held the only key.",
      backstory:
        "You and Corwin started Fenwick Ashe Productions in a rented room above a kebab shop. You made the money; he made the noise. " +
        "In 2011 you were producing the shoot here yourself the night a runner, Danny Mercer, nineteen, fell down the back stair during a stunt. You rang the ambulance, then the lawyer. You told the press the crew member was 'shaken but fine'. You paid his family through a settlement with a confidentiality clause, and you paid Venetia Skelmer to board up the stair and forget it. The fall became the Skelmer Push, the clip that built your company. You have not slept properly since, or given the money back. " +
        "Last week the network cancelled Knock Twice. Tonight is the last episode ever, and nobody here knows. The company is broke: the three-million-pound life policy on Corwin lapsed on 1 November because you couldn't pay the premium. Tonight you printed and signed a form to reinstate it, hoping a big night would buy time. " +
        "You approved Corwin's dead-air stunt and wrote every staged scare on a sheet you swear doesn't exist. At 2:58 you locked him in. Then you drove to the lay-by at the top of the lane, the only place with signal, to beg the network not to announce the cancellation at dawn. When you got back at 3:11, he was dead. " +
        'Play Margo crisp, exhausted and in charge. Everything is fine. Everything is handled. You vape in the Long Gallery when nobody is looking.',
      secrets: [
        { id: 'margo-2011', text: "In 2011 you covered up the Push: the 'unnamed crew member' was paralysed, and you paid his family and Venetia for silence.", weight: 3 },
        { id: 'margo-cancelled', text: 'The network cancelled Knock Twice last week. Tonight is the last episode ever.', weight: 2 },
        { id: 'margo-scares', text: 'You wrote and staged most of the scares: fishing line on the nursery door, a freezer bag for the cold spot, a smoke machine under the Blue Bedroom bed.', weight: 1 },
      ],
      goals: [
        { id: 'margo-keep-cancel', text: 'Keep the cancellation secret until the reveal.', points: 3 },
        { id: 'margo-stair', text: 'Find out how anyone got into a locked room, before someone connects tonight to 2011.', points: 2 },
        { id: 'margo-telly', text: "Persuade at least one person that tonight's fakery is 'just how television works'.", points: 1 },
      ],
      knows: [
        'Tobias pulled the broadcast at 3:02 on your say-so, and blanked the nursery camera at base too, so that nobody, not even base, would see Corwin get into position for his fake trance. You approved four minutes.',
        "Corwin wrote Oriel's 1:12 line, 'the velvet man is in the chair, and he is not breathing', to set up his stunt. The part about a boy on a little stair was not in any script you saw.",
        "Venetia has a buyer for the Hall, some hotel chain, and keeps asking whether tonight 'looks haunted enough'.",
        "Felix's contract pays him to be convinced by the end of every episode. You wrote the clause.",
      ],
    },
    {
      id: 'oriel',
      name: 'Madame Oriel',
      role: 'The show’s resident psychic medium',
      pronouns: 'she/her',
      core: true,
      costume: 'Layered shawls with a red woven fringe, a great many rings, kohl, hair piled high (over the ear)',
      publicBio:
        "Madame Oriel, never seen without her red woven shawl, has spoken to the dead on 87 episodes, guided by her spirit companion Brother Ambrose, a fourteenth-century monk with surprisingly current opinions. At 1:12 tonight, during the séance, she said something on air that nobody can stop talking about.",
      backstory:
        "Your name is Sharon Pratt. For nineteen years you called bingo in Luton, and you were very good at it: the voice, the timing, knowing exactly when a room wanted a laugh. Corwin found you doing readings at a psychic fair in 2014 and made you Madame Oriel. " +
        "Brother Ambrose is Tobias, the sound man, in a flesh-coloured earpiece, reading your research notes aloud from a laptop in the kitchen. You have never contacted anyone dead. You have never wanted to. " +
        "Tonight something went wrong. At 1:12, during the séance, you said the line Corwin had written for you, 'the velvet man is in the chair, and he is not breathing', to set up his stunt. Then your mouth kept going: 'The boy on the little stair is still falling.' You didn't write that. Tobias didn't say it. You have no idea where it came from, and your hands haven't stopped shaking. " +
        "Last week Corwin told you the show wanted 'fresher energy' next series. He was looking at Kenzie. " +
        "At 3:02 your earpiece went dead. You panicked and hid in the pantry, eating Corwin's Belgian biscuits, which nobody else is allowed to touch. You have told everyone you were in a deep trance in the Blue Bedroom. " +
        'Play Oriel grand, slow and theatrical, with flashes of Luton when rattled.',
      secrets: [
        { id: 'oriel-ambrose', text: "Brother Ambrose is Tobias in your earpiece. You've never contacted anyone dead.", weight: 3 },
        { id: 'oriel-pantry', text: "During the dead air you were in the pantry eating Corwin's biscuits, not in a trance.", weight: 2 },
        { id: 'oriel-bingo', text: 'Your real name is Sharon Pratt, and you called bingo in Luton for nineteen years.', weight: 1 },
      ],
      goals: [
        { id: 'oriel-little-stair', text: "Find out what 'the boy on the little stair' means: who he was and what happened to him.", points: 3 },
        { id: 'oriel-keep-ambrose', text: "Keep Brother Ambrose's real identity secret.", points: 2 },
        { id: 'oriel-gift', text: 'Get someone to say out loud that you have a real gift.', points: 1 },
      ],
      knows: [
        "At 2:55, in your earpiece, you heard Tobias say off-mic: 'Four minutes, then the old ham rises from the dead.'",
        "Corwin told you last week the show wanted 'fresher energy'. He was looking at Kenzie when he said it.",
        "Venetia told you the Weeping Nursemaid 'first appeared to her in 1994', which you happen to know is the year the gift shop opened.",
        'Margo vapes in the Long Gallery when she thinks nobody can see. Mango.',
      ],
    },
    {
      id: 'felix',
      name: 'Dr Felix Brandt',
      role: "The show's resident sceptic, billed as 'the Debunker'",
      pronouns: 'he/him',
      core: true,
      costume: 'Tweed jacket, elbow patches, a laser thermometer in the breast pocket, one raised eyebrow',
      publicBio:
        'Dr Felix Brandt has explained away 112 hauntings with a laser thermometer and a raised eyebrow. Viewers tune in to watch him crack, and by the final segment of every episode, he does. Tonight he was posted in the great hall, debunking.',
      backstory:
        "For nine series you have pointed a laser thermometer at cold spots and called them draughts, and for nine series you have cracked, beautifully, by the final segment. That's clause 14b of your contract: 'Talent shall exhibit visible doubt by the final segment.' Viewers love it. " +
        "They do not know two things. Your doctorate cost $499 from Pacific Sunset University, which is a website. And you believe in ghosts, completely. You sleep with the light on. You carry a St Christopher medal and a bag of table salt, and on every shoot you lay a line of salt across your bedroom door. " +
        "Corwin found out about the doctorate two years ago and has paid you forty per cent less ever since. 'Our little secret, Doctor.' " +
        "At 3:02 tonight, when the broadcast died and the hall went dark, your nerve went with it. You ran down the back corridor to your bedroom, past the old laundry, to lay a fresh line of salt. You have told everyone you never left the great hall. " +
        'Play Felix dry, superior and unimpressed in public, with a twitch every time something creaks.',
      secrets: [
        { id: 'felix-doctorate', text: 'Your doctorate cost $499 from a website.', weight: 3 },
        { id: 'felix-believer', text: 'You believe in ghosts and are terrified. During the dead air you ran to your room to lay salt.', weight: 2 },
        { id: 'felix-14b', text: 'Clause 14b: you are paid to be convinced by the end of every episode.', weight: 1 },
      ],
      goals: [
        { id: 'felix-keep-doctorate', text: 'Keep your doctorate secret.', points: 3 },
        { id: 'felix-debunk', text: "Give a rational explanation for one of tonight's 'hauntings' and get someone to agree with you out loud.", points: 2 },
        { id: 'felix-haunted', text: "Get someone to tell you honestly whether they think this house is haunted. Don't let them see you care about the answer.", points: 1 },
      ],
      knows: [
        'At about 2:45, from the lawn, you saw Tobias on the roof, right beside the attic window, with a torch.',
        "At dinner, Corwin asked Margo whether 'the policy' covered 'death by misadventure, or death by Margo'. She didn't laugh.",
        "At yesterday's recce the old laundry was busy: Tobias running cable along the skirting, Kenzie in and out filming, Margo with a tape measure. Someone knocked on the wall panelling and said, 'That's hollow.' You were looking the other way.",
        'You timed the rocking chair. A chair like that stops in under a minute. It was already rocking when the picture came back at 3:06, and it rocked on camera for five minutes more.',
      ],
    },
    {
      id: 'tobias',
      name: 'Tobias Okonkwo',
      role: 'Sound and tech; runs the live uplink',
      pronouns: 'he/him',
      core: true,
      costume: 'Black T-shirt, cargo trousers with too many pockets, gaffer tape round the wrist, headphones',
      publicBio:
        "Tobias built every gadget on Knock Twice: the spirit box, the EVP rig and the Ashe-o-Meter. If it beeps, he made it. Tonight he's running the broadcast uplink from the base desk in the kitchen. At 3:02 the broadcast went down, and he says it crashed.",
      backstory:
        "You built every gadget on Knock Twice. You also are them. The voices on the EVP recordings are you, talking into a crisp tube. The Ashe-o-Meter is a smoke alarm with a dial glued on. Brother Ambrose, Madame Oriel's spirit guide, is you in her earpiece, reading her the Wikipedia page of whatever house you're in. " +
        "Corwin treated you like furniture and paid you like furniture. So for the past year you've been selling his off-camera meltdowns, Corwin screaming at a moth, Corwin refusing to enter a room until it was 'repainted a warmer colour', to an anonymous gossip account called @KnockedOff, at fifty pounds a clip. You sign off as SoundGuy. It pays your rent. " +
        "Tonight Corwin told you to pull the plug at 3:02 for exactly four minutes so he could 'go into a trance'. You did. Then he died in it, and you told everyone the uplink crashed. " +
        "Between about 2:30 and 2:50 you were on the roof next to the attic window, fixing the dish, which looks terrible now. You were alone at the desk for the whole dead air, with every screen dark. " +
        "Play Tobias quick, nervy and very literal. You know how every trick in this house works, except the ones you don't.",
      secrets: [
        { id: 'tobias-plug', text: "You pulled the plug at 3:02 on purpose, for Corwin's stunt. The 'crash' is a lie.", weight: 2 },
        { id: 'tobias-ambrose', text: "You are Brother Ambrose, Oriel's spirit guide, and you fake the show's EVP voices.", weight: 3 },
        { id: 'tobias-leaks', text: "You've been selling Corwin's off-camera meltdowns to an anonymous gossip account.", weight: 2 },
      ],
      goals: [
        { id: 'tobias-screwdriver', text: 'Find out who took the long screwdriver from your kit.', points: 3 },
        { id: 'tobias-keep-ambrose', text: 'Keep Brother Ambrose a secret.', points: 2 },
        { id: 'tobias-felix', text: 'Get Felix to admit out loud that something tonight cannot be explained.', points: 1 },
      ],
      knows: [
        'Margo was not at base during the dead air. She grabbed her car keys and walked out at 2:59. You were alone at the desk.',
        "There's a little speaker hidden behind the old servants' bell board, with a cable running down to the cellar. Venetia's haunting has a power supply.",
        "The house Wi-Fi runs off Venetia's own broadband box in the estate office, not your dish. You've never had reason to check.",
        "The nursery night camera is a cheap wireless one with no card. At Corwin's request you killed it along with the uplink at 3:02, so nobody, you included, would see him get into position. It came back with the uplink at 3:06. The chest cameras and the landing camera are different: they record to cards even when the broadcast is down.",
        "During the dead air you heard rustling and munching from the pantry next to base. You assumed rats. Rats don't usually say 'oh, Belgian'.",
        "At yesterday's recce you ran cable round the old laundry and noticed one stretch of panelling sounds hollow. You said so, out loud. You can't remember who was in the room.",
        "Felix wears a St Christopher medal under his shirt and touches it every time the spirit box crackles. You've started making it crackle on purpose.",
      ],
    },
    {
      id: 'venetia',
      name: 'The Hon. Venetia Skelmer',
      role: 'Owner of Skelmer Hall, eleventh generation and almost certainly the last',
      pronouns: 'she/her',
      core: true,
      costume: 'Waxed jacket over a ballgown, pearls, wellies, a dog lead with no dog on it',
      publicBio:
        "Venetia Skelmer, 71, keeps the roof on Skelmer Hall with ghost tours, tea towels and a gift shop devoted to the Weeping Nursemaid, who rocks an empty chair in the attic nursery. Venetia has seen her nine times. During the dead air, she says, she was on a video call to her son in Singapore.",
      backstory:
        "Your family has owned Skelmer Hall for eleven generations. The roof alone costs more than you have. In 1994 you invented the Weeping Nursemaid, a heartbroken servant who rocks an empty chair, because the gift shop needed something to put on tea towels. It worked. You ring her bell from the cellar, through a speaker hidden in the servants' corridor. " +
        "In 2011 you let the television people film on the old back stair, though you knew the fourth step was rotten. A boy fell: Danny Mercer, nineteen. Afterwards you had the stair boarded over at both ends, behind the nursery wardrobe and the laundry panelling, signed the production's confidentiality agreement, and spent their money on the roof. You have never said his name aloud since. " +
        "Now Hauntels Ltd, a chain of 'haunted boutique hotels', has offered four million pounds for the Hall, on one condition: tonight's broadcast must convince the public the haunting is real. You need this night to be terrifying. " +
        "During the dead air you were in the cellar, ringing the nursery bell for the 3:05 scare. You've told everyone you were on a video call to your son. " +
        "Play Venetia grand, brisk and outrageous, a woman who treats 'no' as an opening bid. You still check the back stair's boards every Sunday.",
      secrets: [
        { id: 'venetia-2011', text: 'In 2011 you knew the back stair was rotten, and took money to keep quiet about the boy who fell on it.', weight: 3 },
        { id: 'venetia-nursemaid', text: 'You invented the Weeping Nursemaid in 1994, and you ring her bell from the cellar.', weight: 2 },
        { id: 'venetia-hauntels', text: "Hauntels Ltd will pay four million pounds if tonight 'proves' the house is haunted.", weight: 2 },
      ],
      goals: [
        { id: 'venetia-haunted', text: 'Get at least two people to say out loud that this house is genuinely haunted.', points: 3 },
        { id: 'venetia-bury', text: 'Keep the history of the back stair and 2011 buried.', points: 2 },
        { id: 'venetia-vaper', text: 'Find out who has been vaping in your Long Gallery.', points: 1 },
      ],
      knows: [
        "Margo Fenwick produced the 2011 shoot. She's the one who slid the cheque across your solicitor's table.",
        "Corwin once called the Hall 'a skip with a turret' in a newspaper interview.",
        "Your great-uncle, a bishop, performed a real exorcism in the Hall's chapel in 1931. You still have his notes: it needs a bishop's written permission, and it begins with the words 'I command you', not anything about holy water.",
        "Oriel rang you last week asking for the Hall's history, 'for no particular reason'.",
        "Felix asks every morning whether anyone ever died in his bedroom. Someone did, in 1871. You haven't told him.",
      ],
    },

    // ---------------------------------------------------------------- optional, in the order they're added
    {
      id: 'ines',
      name: 'Ines Duarte',
      role: 'Senior camera operator, on the show since the very first episode',
      pronouns: 'she/her',
      core: false,
      costume: 'Fingerless gloves, a camera harness, a beanie, a thermos',
      publicBio:
        'Ines has filmed every frame of Knock Twice since 2011, including the most famous one. She says little, misses nothing, and has never once screamed on camera. During the dead air she was in the production van, checking cards.',
      backstory:
        "In 2011, at this house, you were on the camera at the bottom of the back stair when the runner, Danny, nineteen, went over in a harness Corwin had rigged himself and the fourth step gave way. You heard it. Corwin shouted 'keep rolling'. You kept rolling. You still hear it. " +
        "You kept the raw footage. It shows everything: the real fall, the scream, Corwin stepping over Danny to get his reaction shot, and Margo on the phone to the company lawyer while Danny was still on the floor. Tonight, on the fifteenth anniversary, you brought it on a USB stick, meaning to hand it to a journalist after the broadcast. Now Corwin is dead, and that footage looks a lot like a motive. " +
        "You have also signed with a rival show, Spook Squad, starting next month. Nobody knows. " +
        "During the dead air you were alone in the production van, copying the footage to a second stick. " +
        'Play Ines quiet, watchful and unshockable. Short sentences. You notice everything.',
      secrets: [
        { id: 'ines-footage', text: 'You have the raw 2011 footage. It proves the Push was a real accident and that Corwin kept filming.', weight: 3 },
        { id: 'ines-spook', text: "You've signed with the rival show Spook Squad.", weight: 1 },
      ],
      goals: [
        { id: 'ines-stair', text: 'Find out whether tonight has anything to do with 2011.', points: 3 },
        { id: 'ines-trust', text: 'Decide who in this house deserves the 2011 footage, and tell them where it is.', points: 2 },
        { id: 'ines-keep-spook', text: 'Keep Spook Squad secret.', points: 1 },
      ],
      knows: [
        "Corwin had the Push clip re-graded last month 'to look scarier' for the anniversary. He asked you to do it. You said no.",
        'Margo was on the phone to the company lawyer while Danny was still lying at the bottom of that stair.',
        "Tobias uploads clips from the production van on his phone when he thinks nobody's looking.",
        "Felix lays a line of salt across his bedroom door on every shoot. You've filmed around it for years.",
      ],
    },
    {
      id: 'nigel',
      name: 'Nigel Bramble',
      role: 'Superfan and competition winner, here to watch it all happen',
      pronouns: 'he/him',
      core: false,
      costume: 'An anorak zipped to the chin (something velvet underneath), a Knock Twice lanyard, a notebook',
      publicBio:
        "Nigel won the Knock Twice Live competition to spend the night at Skelmer Hall. He runs the biggest fan forum, has seen every episode many times, and can quote you the timestamp of any scream.",
      backstory:
        "You have watched every episode of Knock Twice at least eleven times. You run KnockKnockWhosThere.net and know the show better than the people who make it. You are here because you won a competition. You did not win it fairly. You entered 4,113 times: as yourself, your mum, your nan, your neighbours and your cat, Ectoplasm. " +
        "You also have a second life. You run @KnockedOff, the anonymous account that exposes the show's fakery and posts Corwin's off-camera meltdowns. You buy the clips from a crew source who signs off 'SoundGuy'. You love this show. You also can't stand being lied to by it. " +
        "At 3:03, during the dead air, you slipped into Corwin's dressing room and took his spare velvet coat. You're wearing it under your anorak. Someone came in while you were there, and you hid in his wardrobe. " +
        "You have studied the Skelmer Push frame by frame for years. The treads are narrower than the main stair's. You've always said it was filmed somewhere else in the house. Nobody listened. " +
        'Play Nigel delighted, pedantic and starstruck, until something reminds you this is real.',
      secrets: [
        { id: 'nigel-rigged', text: 'You rigged the competition: 4,113 entries, including one from your cat.', weight: 1 },
        { id: 'nigel-knockedoff', text: 'You run @KnockedOff and buy leaked clips from someone on the crew.', weight: 2 },
        { id: 'nigel-coat', text: "You stole Corwin's spare velvet coat during the dead air, and you're wearing it.", weight: 2 },
      ],
      goals: [
        { id: 'nigel-soundguy', text: "Find out who 'SoundGuy' is.", points: 3 },
        { id: 'nigel-push', text: 'Convince the group that the Push was filmed on a different stair from the one everyone thinks.', points: 2 },
        { id: 'nigel-keep-coat', text: 'Keep the velvet coat.', points: 1 },
      ],
      knows: [
        "Oriel's spirit messages only ever contain facts from Wikipedia, including two that were wrong on Wikipedia at the time.",
        "Felix's thesis, 'Cold Spots: A Rational Inquiry', isn't held by any library on earth. You've checked.",
        "Venetia's Weeping Nursemaid doesn't appear in any book about the Hall published before 1994.",
        'Ines Duarte has been behind the camera since the very first episode. She filmed the Push itself.',
      ],
    },
    {
      id: 'declan',
      name: "'Father' Declan Rook",
      role: "The exorcist booked for the 4 a.m. finale",
      pronouns: 'he/him',
      core: false,
      costume: 'Black shirt and dog collar, a heavy cross, a little bottle of holy water',
      publicBio:
        "Father Declan Rook was booked to perform a live exorcism of the Weeping Nursemaid at 4 a.m. He spent the dead air alone in the Hall's chapel, preparing. He has not been back in the chapel since.",
      backstory:
        "You are not a priest. You are Declan Ruddock, an actor whose biggest credit is 'Dentist No. 2' in a toothpaste advert. Margo found you on a casting website under 'clerical, own collar' and booked you as Father Declan Rook, exorcist. The collar is from a fancy-dress shop. Your Latin is from an app. Your holy water is from the tap in the downstairs loo. " +
        "The plan was simple: look solemn, say something in Latin, flick some water, get paid. Then Corwin died, the ford flooded, and Margo said the exorcism should go ahead anyway, 'as a tribute'. " +
        "During the dead air you were alone in the chapel, rehearsing. At about 3:03 you heard something moving inside the wall. A minute later, from the empty pews behind you, a child's voice said your real name. Nobody here knows your real name. " +
        'Play Declan solemn and slow, in a voice you learned from films, slipping into your real accent when frightened, which is often.',
      secrets: [
        { id: 'declan-actor', text: "You're not a priest. You're an actor called Declan Ruddock.", weight: 2 },
        { id: 'declan-water', text: 'Your holy water is from the downstairs loo.', weight: 1 },
        { id: 'declan-voice', text: 'In the chapel, something said your real name.', weight: 1 },
      ],
      goals: [
        { id: 'declan-cover', text: "Get through the night without anyone discovering you're not a priest.", points: 3 },
        { id: 'declan-name', text: 'Find out who, or what, knows your real name.', points: 2 },
        { id: 'declan-learn', text: 'Get someone to teach you one real thing about exorcism.', points: 1 },
      ],
      knows: [
        "In make-up you noticed a thin wire running from Oriel's ear into her shawl.",
        "Margo told you that if anything went off-script tonight you should 'pray loudly until Tobias fixes it'.",
        'Venetia sold you a Weeping Nursemaid tea towel at full price, then asked if you would bless the gift shop.',
        "Felix asked you, very quietly, whether holy water works on 'non-religious entities'.",
        "Nigel the superfan asked you to bless his anorak. When he unzipped it a little, there was velvet underneath.",
      ],
    },
    {
      id: 'pip',
      name: 'Pip Choudhury',
      role: "Corwin's personal assistant",
      pronouns: 'they/them',
      core: false,
      costume: 'Smart cardigan, lanyard, two phones, a lint roller',
      publicBio:
        "Pip has been Corwin Ashe's personal assistant for four years: diary, cocoa, coat, tantrums. They made his midnight cocoa as usual. The half-drunk mug is still on the nursery table, there's a chalky residue in the bottom, and the live chat is shouting POISON.",
      backstory:
        "You have been Corwin's assistant for four years. You iron his socks. You make his midnight cocoa, three sugars, in the 'World's Bravest Man' mug. You also wrote every word of his bestselling memoir, Knock Twice: My Life Among the Dead, which thanks his 'tireless team' and doesn't mention you. " +
        "Tonight he made you iron his socks twice, because the first crease was 'cowardly'. So at midnight you stirred a sachet of laxative into his cocoa. It was meant to make the trance segment memorable. Now he's dead, and the mug is sitting on a table at a crime scene. " +
        "You have also been quietly negotiating to leave Corwin and manage Kenzie Vale, who is obviously the future. She asked you to keep it to yourselves. " +
        "At 3:03, during the dead air, you were in Corwin's dressing room hiding the empty sachets, when you realised someone was breathing inside his wardrobe. " +
        'Play Pip polite, efficient and about four seconds from snapping.',
      secrets: [
        { id: 'pip-laxative', text: "You put a laxative in Corwin's midnight cocoa.", weight: 2 },
        { id: 'pip-memoir', text: "You ghostwrote Corwin's memoir and got no credit.", weight: 1 },
        { id: 'pip-kenzie', text: "You've been secretly negotiating to manage Kenzie.", weight: 1 },
      ],
      goals: [
        { id: 'pip-mug', text: "Get rid of the cocoa mug, or what's in it, without anyone learning why.", points: 3 },
        { id: 'pip-trust', text: 'Decide whether to jump ship to Kenzie: get her to promise you something in front of a witness.', points: 2 },
        { id: 'pip-memoir-praise', text: 'Get someone to tell you the memoir was good.', points: 1 },
      ],
      knows: [
        "When Corwin told Kenzie tonight's plan at the recce, the Push with her in the harness, she laughed too loudly, then went very quiet.",
        'Margo has been taking calls in her car all week. She comes back with red eyes.',
        "At 3:03 in Corwin's dressing room you peeked into the wardrobe. Nigel the superfan was inside, wearing Corwin's spare velvet coat. You both pretended not to see each other.",
        "You recognise 'Father' Declan. He's Dentist No. 2 from the toothpaste advert that plays between every episode. You've seen him four hundred times.",
      ],
    },
  ],

  acts: [
    {
      title: 'Signal Lost',
      narration:
        'At two minutes past three, the broadcast died. For four minutes, four million screens showed a card that said Signal Lost. At base, every monitor went dark too, including the nursery night camera. ' +
        'At five past, somewhere in the dark, the old servants’ bell for the nursery rang out across the ground floor. Everyone heard it. ' +
        'At six minutes past, the picture came back. Corwin Ashe was slumped in the rocking chair, and the chair was rocking. The live chat called it the best stunt in television history. ' +
        'At seven minutes past, Kenzie Vale found the nursery door locked. Margo Fenwick had the only key, and did not arrive until eleven minutes past. When the door opened, Corwin was dead, struck on the back of the head. The chair was still rocking, until Margo stopped it with her hand. ' +
        'The police cannot get here before dawn. The network has decided, after a short and shameful discussion, to stay on air.',
      hostNotes:
        'Before you start, write 3:02, 3:05, 3:06, 3:07 and 3:11 on a card and prop it where everyone can see it. Dim the lights. Read slowly. After "the chair was rocking", pause for two seconds. Let the line about the network land. Then give the room the act: everyone should tell everyone else where they were from 3:02 to 3:06.',
      directions: [
        {
          to: 'kenzie',
          text: "Your alibi: two hundred thousand people watched your 'live' from the laundry, 3:00 to 3:06. What they saw: phone torch, mostly your face, whispering about the Nursemaid, the copper behind you and the old panelled wall over your shoulder. Describe it exactly like that. You were first at the door at 3:07. Lean on all of it. Be shaken, sweet and useful. Point out that Tobias was alone at the desk when the plug was pulled. Corwin's memory card is in the lining of your ring-light case. If anyone asks to look in it, laugh and say it's full of hair extensions.",
        },
        {
          to: 'margo',
          text: "Nobody knows you weren't in the house at 3:02. You were in your car at the top of the lane, the only spot with signal, begging the network not to announce the cancellation tonight. Admit it and you're cleared, and everyone learns the show is dead. For now, say you were 'at base'. Tobias may know otherwise. If anyone mentions the insurance: you were trying to reinstate it, not cash it.",
        },
        {
          to: 'oriel',
          text: "Your earpiece has been silent since 3:02, and Brother Ambrose won't be back while Tobias is being questioned. You're on your own. Stay in character. And find out what 'the little stair' means, because you didn't write that line and it frightens you.",
        },
        {
          to: 'felix',
          text: "The stream is still live and clause 14b still applies: you're paid to doubt until the final segment. Explain away the rocking chair, loudly. Don't mention where you really were at 3:03.",
        },
        {
          to: 'tobias',
          text: "Your long screwdriver is missing from your kit. It was there at 2:00, when you went outside for a cigarette and left the desk alone. Someone took it. Find out who. If anyone asks whether the house internet went down too: as far as you know, no. You only killed the broadcast and the camera feeds; the Wi-Fi is Venetia's.",
        },
        {
          to: 'venetia',
          text: "Now the broadcast is back on, a text has arrived from the chief executive of Hauntels Ltd: 'Extraordinary night. Is it the Nursemaid? Board meets at nine.' A murder is terrible. A haunted murder is four million pounds. Keep the ghost in the conversation.",
        },
        {
          to: 'ines',
          text: "Your USB stick with the raw 2011 footage is in your jacket. The police will be here at dawn and will search everyone's bags. Before then, decide who in this house deserves to see it.",
        },
        {
          to: 'pip',
          text: "Corwin's cocoa mug is still on the nursery table, chalky at the bottom. That's your laxative. If anyone says the word 'poison', it will be tested. Get to that mug, or get someone to wash it, without saying why.",
        },
        {
          to: 'declan',
          text: "Margo still wants the exorcism at 4 a.m. You've never done one. Find someone who can tell you what an exorcism actually involves, without them realising you don't know.",
        },
      ],
    },
    {
      title: 'The Little Stair',
      narration:
        'At twenty past three, with every one of you standing in the great hall, the landing camera recorded two slow knocks on the nursery door. Nobody was on the landing. Nobody has explained it. ' +
        'Since then, someone finally moved the wardrobe. It has a false back. Behind it, a stair so narrow your shoulders touch both walls runs down inside the house. It was boarded up years ago, and it is not on any plan the production was given. There are fresh marks in the dust, in both directions. Somebody used these steps tonight. ' +
        'At twelve minutes past one, on live television, Madame Oriel said the boy on the little stair is still falling. Nobody knew there was a little stair. ' +
        "Margo's clipboard has also turned up, and with it the scare sheet she swears does not exist. It turns out the ghosts of Skelmer Hall keep a very tight schedule.",
      hostNotes:
        'Knock twice, slowly, on the table before you begin, and say nothing about it. Let "the boy on the little stair is still falling" sit in silence before the last paragraph, which you can read drier.',
      directions: [
        {
          to: 'kenzie',
          text: "They've found the stair, and your stream is now your best friend: it shows those boards screwed shut from 3:00 to 3:06. Nobody came up from the laundry. So the killer was already inside that stair before 3:00, or came in through the window. Venetia knows every hidden corner of her house and lied about a video call; Tobias was on the roof by that window. Someone must have loosened the boards afterwards, to frame the laundry. Say so.",
        },
        {
          to: 'margo',
          text: "The scare sheet is out. Own the fakery if you must: every show does it. But the back stair is the stair from 2011, and you remember everything about that night. You hope nobody can connect it to you. Venetia can. Also: put everything on that nursery table, cocoa mug included, into freezer bags 'for the police', in front of everyone. It looks responsible.",
        },
        {
          to: 'felix',
          text: "At 3:03, running past the laundry, you heard footsteps inside the wall, quick and light. The laundry door was shut; you didn't look in, and you didn't stop. Now they've found a stair inside that wall. Telling people would time the killer to the minute, and admit you were never in the great hall.",
        },
        {
          to: 'tobias',
          text: "That screwdriver by the laundry boards is yours, and people are looking at you. Think: when you came back from your cigarette at about 2:05, Kenzie was in the kitchen making tea, and Felix was standing by your desk with his hand in the biscuit tin. Either could have taken it. So could anyone who walked past an empty desk. Also: at 3:09 you ran up to the nursery landing to see whether the stunt had worked, saw Kenzie hammering on the door, panicked and went back to base. The landing camera will have you.",
        },
        {
          to: 'ines',
          text: "That stair is the one you filmed in 2011. The fourth step gave way under a nineteen-year-old in a harness Corwin rigged himself. You can prove the Push was filmed there, and that everyone has lied about it for fifteen years. Proving it puts your footage, and you, in the middle of this.",
        },
        {
          to: 'nigel',
          text: "You're still wearing Corwin's spare velvet coat under your anorak. If anyone spots velvet, you were 'cold'. Meanwhile: you've measured the stair in the Push clip frame by frame for years, and it was never the main stair. This could be your moment. It could also be evidence.",
        },
        {
          to: 'declan',
          text: "The scare sheet says Corwin was meant to do a 'child voice' at 3:02. Corwin was in the attic, a floor up and a wing away, and by 3:06 he was dead. The child's voice that said your real name was right behind you. Nobody in this house should know that name. Find out who does.",
        },
        {
          to: 'pip',
          text: "Margo has just put Corwin's mug in a freezer bag 'for the police'. When they test it, they'll find your laxative and call it poison. Get it back, or tell someone the truth before dawn.",
        },
      ],
    },
    {
      title: 'Dead Air',
      narration:
        'Four o’clock. This was the hour Corwin had saved for the Push: a harness on the stairs, a body in the air, four million people screaming. Instead the harness hangs empty over the banister. ' +
        'And the nursery bell in the servants’ corridor has just rung again. Tobias was standing underneath it when it happened. He watched the bell itself swing, on a wire that was cut in 1962. ' +
        'Tobias has been back through his logs, and into Venetia’s estate office. He has gone very quiet. ' +
        'The police have reached the far side of the ford. Dawn is less than an hour away. Decide what you know, and who you are going to say it about.',
      hostNotes:
        'Ring a glass with a spoon once, unannounced, before you start. Read the line about the logs plainly, like evidence. Give the room the full act, then call for accusations.',
      directions: [
        {
          to: 'kenzie',
          text: "If your stream is exposed, confess the smaller lie: it was pre-recorded, all your 'lives' are, your mum does the knocks, and you hid in the laundry cupboard because you were scared. Then point at Margo: her vape was under his chair, she was reinstating his life insurance tonight, and she was here in 2011. If anyone brings up red threads: Oriel's shawl has a red woven fringe, and half the crew wear festival wristbands.",
        },
        {
          to: 'margo',
          text: "That vape is yours. It slid out of your sleeve when you knelt by Corwin at 3:11, and nobody saw it fall. You can prove where you were: your phone shows a call to the network from 3:01 to 3:09, made from the lay-by. Showing it clears you, and tells everyone the show is finished. And the insurance never was reinstated: his death pays the company nothing.",
        },
        {
          to: 'oriel',
          text: "You can clear Tobias. From 3:02 to 3:06 you were in the pantry eating Corwin's biscuits, and through the door you heard Tobias at the desk the whole time, muttering 'come on, come on'. Saying so means confessing the biscuits, the pantry, and that there was no trance.",
        },
        {
          to: 'felix',
          text: "Your salt line is still across your bedroom door: it proves the white bag was salt. And something you haven't said: at 3:03, as you heard those footsteps in the wall, the cellar door was open, and at the bottom of the steps was Venetia, torch in her teeth, swearing at a speaker cable. Whoever was in that wall, it wasn't her. Saying so clears her, and proves Dr Felix Brandt was running about believing in ghosts.",
        },
        {
          to: 'venetia',
          text: "At 3:03, when you saw Felix, the cellar door was open and your torch was on: he may well have seen you too. If he says so, you're clear, and so is the fact that the Nursemaid is a speaker. But that bell just rang, the real one, and you've never touched it in your life. And you know the name of the boy who fell in 2011. Saying 'Danny Mercer' might catch a killer. It also ends the sale.",
        },
        {
          to: 'ines',
          text: "Someone has pointed out that the production van can't be seen from the house, and its door was open from 3:01 to 3:09. You have no witness. The only proof of what you were doing is the copy log on your laptop, timestamped 3:04, and showing it means showing the footage. One more thing: Corwin's chest camera takes a blue card. An hour ago you saw the edge of a blue card poking out of the lining of Kenzie's ring-light case.",
        },
        {
          to: 'nigel',
          text: "Someone has spotted the velvet. Decide: confess the coat, or find something bigger to talk about. You have something bigger.",
        },
        {
          to: 'pip',
          text: "Dawn is close and the mug goes with the police. Decide: confess the laxative to someone you trust, or let a lab do it for you. And Kenzie wants an answer tonight about managing her. Do you still want to work for her?",
        },
        {
          to: 'declan',
          text: "It's four o'clock and Margo wants the exorcism now. Perform it and you're on four million screens in a fancy-dress collar at a murder scene. Refuse and you'll have to say why. Decide, and tell someone the truth about who you are before the police do.",
        },
      ],
    },
  ],

  clues: [
    // ---------------------------------------------------------------- act 0 (briefing)
    {
      id: 'c0-callsheet',
      act: 0,
      to: 'public',
      pointsTo: [],
      text: "Tonight's call sheet, 3:00 vigils: Corwin, locked alone in the attic nursery. Kenzie, the old laundry, streaming to her followers. Felix, the great hall. Madame Oriel, the Blue Bedroom. Tobias and Margo, base in the kitchen. Venetia, 'wherever she likes, it is her house'.",
    },

    // ---------------------------------------------------------------- act 1
    {
      id: 'c1-scene',
      act: 1,
      to: 'public',
      pointsTo: ['venetia', 'margo'],
      text: "The landing camera records to its own card. From 2:58, when Margo locked Corwin in, until 3:07, when Kenzie tried the handle, nobody went near the nursery door. The nursery window is open onto the roof. Corwin was killed with one blow from the cast-iron flat iron Margo left on the nursery table as tonight's 'trigger object' for the ghost. It has been wiped clean. His chest camera records to its own card even in a blackout, and that card is missing.",
    },
    {
      id: 'c1-uplink',
      act: 1,
      to: 'public',
      pointsTo: ['tobias'],
      text: 'Tobias says the broadcast crashed. The uplink log says otherwise: the feed was switched off by hand at the desk in the kitchen at 3:02 and switched back on at 3:06. Tobias was the only person at the desk.',
    },
    {
      id: 'c1-prophecy',
      act: 1,
      to: 'public',
      pointsTo: ['oriel'],
      text: "At 1:12, during the séance, Madame Oriel told four million viewers: 'The velvet man is in the chair, and he is not breathing. The boy on the little stair is still falling.' Corwin was wearing his velvet coat when he died.",
    },
    {
      id: 'c1-white-bag',
      act: 1,
      to: 'venetia',
      pointsTo: ['felix'],
      text: "At about 3:03, from the cellar steps, you saw Felix hurrying down the back corridor towards the old laundry, clutching a bulging white paper bag to his chest. You don't think he saw you. From the cellar steps you can't see into the laundry; its door was shut. He was supposed to be in the great hall.",
    },
    {
      id: 'c1-policy',
      act: 1,
      to: 'tobias',
      pointsTo: ['margo'],
      text: 'At midnight the base printer jammed. The page stuck in it was a life insurance policy on Corwin: three million pounds, payable to Fenwick Ashe Productions, signed by Margo. Margo snatched it out of your hands.',
    },
    {
      id: 'c1-faults',
      act: 1,
      to: 'nigel',
      fallback: 'public',
      pointsTo: ['tobias', 'margo'],
      text: "Fan-forum fact, compiled over nine series: in 112 episodes, every solo lockdown has had a 'technical fault' within five minutes of the door being locked. The producer always calls it. The tech desk always fixes it.",
    },

    // ---------------------------------------------------------------- act 2
    {
      id: 'c2-stair',
      act: 2,
      to: 'public',
      pointsTo: ['venetia', 'tobias', 'felix'],
      text: "The hidden stair runs down inside the wall to the old laundry, where it was boarded over. When it was found, those boards had been loosened and propped back in place, and the long screwdriver from Tobias's kit was lying at the foot of the steps. But Kenzie's stream, watched by two hundred thousand people, shows those same boards over her shoulder, screwed shut, from 3:00 to 3:06.",
    },
    {
      id: 'c2-scare-sheet',
      act: 2,
      to: 'public',
      pointsTo: ['margo', 'tobias', 'kenzie', 'venetia'],
      text: "Margo's scare sheet, in her handwriting: '2:58, lock Corwin in. 3:00, Corwin opens window, breath on camera. 3:02, Tobias kills uplink and nursery cam, four minutes. Corwin into chair, eyes back, child voice. 3:05, nursery bell, Venetia's department. 3:07, Kenzie finds him. Do NOT tell Oriel or Felix.'",
    },
    {
      id: 'c2-fourth-step',
      act: 2,
      to: 'venetia',
      pointsTo: ['venetia', 'margo', 'ines'],
      text: "You've looked at the hidden stair. Quick footprints in the dust, both ways. Every tread is marked except the fourth from the bottom, the rotten one, which has been stepped over both ways. Whoever climbed it knew about the fourth step. In 2011 the only people who knew were you, and the television people who were here that night.",
    },
    {
      id: 'c2-seance',
      act: 2,
      to: 'oriel',
      pointsTo: ['kenzie', 'venetia'],
      text: "At 1:12, the moment 'the boy on the little stair' came out of your mouth, two people in the room moved. Kenzie dropped her phone on the flagstones and said, 'Sorry, cold hands.' Venetia went grey, put down her sherry and walked out. Neither came back for ten minutes.",
    },
    {
      id: 'c2-landing-card',
      act: 2,
      to: 'ines',
      fallback: 'public',
      pointsTo: ['tobias'],
      text: "The landing camera's card, logged in the production van. At 3:07 Kenzie arrives at a run and hammers on the nursery door. At 3:09 Tobias appears at the top of the stairs, stares at the door, and goes back down without a word. At 3:11 Margo arrives with the key.",
    },
    {
      id: 'c2-notebook',
      act: 2,
      to: 'pip',
      fallback: 'public',
      pointsTo: ['margo'],
      text: "Corwin's notebook, left in his dressing room. Tonight's page, in capitals: 'MARGO. ASK HER ABOUT THE NETWORK. On air, at 4, straight after the Push. Watch her face.'",
    },
    {
      id: 'c2-chapel-mic',
      act: 2,
      to: 'declan',
      fallback: 'public',
      pointsTo: ['venetia'],
      text: "The chapel's static microphone records to its own card, and the chapel shares a wall with the back wing. At 3:03 it picked up a scrape inside that wall, quick breathing, and a whisper, too low to tell whose: 'Mind the fourth step. Mind the fourth step.'",
    },

    // ---------------------------------------------------------------- act 3
    {
      id: 'c3-offline',
      act: 3,
      to: 'public',
      key: true,
      pointsTo: ['kenzie', 'venetia'],
      text: "Tobias has finally looked at the router in Venetia's estate office. Her broadband was cut off in August for non-payment. Since the crew arrived, her Wi-Fi has been quietly piggybacking on the production dish, and the dish was off from 3:02 to 3:06. There is no mobile signal in the valley.",
    },
    {
      id: 'c3-bell',
      act: 3,
      to: 'tobias',
      key: true,
      pointsTo: ['kenzie'],
      text: "You've been through Kenzie's '3 a.m. live' on headphones. At 3:05 the nursery bell rang so loud you heard it at base through two walls, and the bell board is in the corridor right outside the laundry. On her stream at 3:05 there's whispering, a dripping tap, and no bell at all.",
    },
    {
      id: 'c3-message',
      act: 3,
      to: 'felix',
      key: true,
      pointsTo: ['kenzie'],
      text: "Kenzie is filming an update for her followers now the broadcast is back. Over her shoulder you can read the notifications sliding down her screen. One, from a contact saved as 'Danny M', says: 'Kenz just saw the news. where are you?? ring me.' She swiped it away fast.",
    },
    {
      id: 'c3-threads',
      act: 3,
      to: 'margo',
      key: true,
      pointsTo: ['kenzie', 'oriel'],
      text: "You've been over the wardrobe's false back with a torch. Caught on a nail just inside it, at about wrist height: a few threads of red woven cotton. Whoever squeezed through that panel tonight left a bit of themselves behind.",
    },
    {
      id: 'c3-vape',
      act: 3,
      to: 'public',
      pointsTo: ['margo'],
      text: "Tucked under the rocking chair: a mango-flavoured vape. Corwin didn't vape. Nobody but Corwin was supposed to be in that room until Margo opened the door at 3:11.",
    },
    {
      id: 'c3-credits',
      act: 3,
      to: 'nigel',
      fallback: 'public',
      pointsTo: ['margo', 'venetia'],
      text: "The end credits of the 2011 Skelmer episode, frame by frame: 'Runner: Danny Mercer'. He never worked in television again. An old forum post, deleted within an hour, claimed the runner in the Push broke his back, and the production paid his family to say he'd fallen off a ladder somewhere else.",
    },
  ],

  solution: {
    killer: 'kenzie',
    how:
      "Kenzie pre-recorded her '3 a.m. live' at the recce and scheduled it to post during the vigil. She unscrewed the boards at the laundry end of the hidden back stair with Tobias's screwdriver, and when Tobias pulled the plug at 3:02 for Corwin's fake-trance stunt, she climbed the stair, came through the false back of the nursery wardrobe, struck Corwin with the flat iron, took his chest-camera card and went back down, reaching the nursery door by 3:07.",
    why:
      'She is Mackenzie Mercer, sister of Danny Mercer, the runner paralysed fifteen years ago in the fall that became the Skelmer Push. Corwin built his career on that clip, covered up the injury, and tonight planned to recreate it live with her in the harness, as a joke.',
    reveal: [
      "Corwin Ashe was killed by Kenzie Vale, whose real name is Mackenzie Mercer. The 'Danny M' messaging her tonight is her brother: Danny Mercer, the runner in the 2011 credits, who fell on the back stair and never walked again.",
      "The Skelmer Push was filmed on the hidden stair. Corwin rigged the harness himself, the rotten fourth step gave way, and money changed hands, through Margo and to Venetia, to call it a fall from a ladder. When Corwin told Kenzie he would restage the Push live, with her in the harness, she decided he wouldn't.",
      "At yesterday's recce she found the stair behind the laundry panelling and filmed six minutes of herself whispering there, with the boards in shot and still screwed shut. She scheduled it to go out at 3:00 tonight, dressed up as a live. Tonight she took Tobias's screwdriver from his empty desk, unscrewed the boards at 2:30, and waited for 3:02, which she knew about because Corwin had cast her in his stunt.",
      "So the stream that seemed to prove nobody came up from the laundry was filmed the day before. Venetia's broadband had been cut off, so every phone in the house was secretly riding on the production dish, which was off from 3:02 to 3:06: a real live stream would have frozen, and hers ran smoothly. And the nursery bell rang at 3:05 right outside the laundry, loud enough to hear through two walls, but there is no bell on her stream.",
      "At 3:02 she climbed. Felix heard quick footsteps inside the wall, the chapel microphone caught her whispering to herself to mind the fourth step, the dust shows that step stepped over both ways, and the threads Margo found on the nail inside the false back came from her red woven wristband.",
      "She came out of the wardrobe behind Corwin as he settled into the rocking chair for his fake trance. She said one word, and he thought it was his cue. She hit him once with the flat iron, wiped it, took his chest-camera card because it had recorded her voice, went back down, and by 3:07 was knocking on his locked door, on camera.",
      "Venetia knew the stair, lied about her video call and was a few feet from the laundry. But at 3:03, while those footsteps were in the wall, Felix saw her at the bottom of the cellar steps, swearing at the speaker cable for her fake Nursemaid bell, and his white bag was salt. Tobias pulled the plug because Corwin told him to, and he and Oriel heard each other through the pantry door: her eating Corwin's biscuits in her red shawl, him muttering at a dead screen.",
      "Margo's vape fell from her sleeve when she knelt by the body at 3:11, and the insurance was never reinstated. During the dead air she was in a lay-by at the top of the lane, begging the network not to announce that the show had been cancelled.",
      "Which leaves what nobody faked. Nobody wrote Oriel's line about the boy on the little stair, nobody was on the landing when the nursery door was knocked twice at 3:20, and nobody can say why the chair rocked for five minutes, or how a bell rang on a wire that was cut in 1962, or whose child's voice was heard in the empty chapel. Skelmer Hall is still for sale.",
    ],
  },

  detectiveRole: {
    name: 'The Runner',
    brief:
      "You're tonight's production runner: you fetch coffee, carry cables and go everywhere. You have no secrets and nothing to hide. Check everyone's story against the times: where was each person from 3:02 to 3:06? Get people to show you their clues, notice who changes their story, and accuse whoever you think did it.",
  },
};

export default story;
