import type { Story } from '../story';

const story: Story = {
  id: 'river-launch',
  title: 'The Night Call',
  tagline: 'Engines dead, fog on the Meghna, and something on the water calling a passenger by name.',
  tone: 'spooky',
  setting:
    'The MV Megher Rani, a three-deck overnight passenger launch from Dhaka to Barishal, stranded in winter fog on the Meghna below Chandpur, present day',
  minPlayers: 6,
  maxPlayers: 10,

  intro:
    `The MV Megher Rani left Sadarghat at half past eight, three decks of light easing away from Dhaka into the dark. Deck passengers unrolled their mats. The tea stall at the stern lit its stove. Up top, the searchlight began its slow sweep of the water. ` +
    `By midnight, below Chandpur, the fog came down. The searchlight hit it like a wall. Fishing boats became lamps, then nothing. ` +
    `Twenty years ago this week, a launch called the Kajol Rekha went down on this stretch of river, in fog like this. A hundred and twelve people drowned. Tomorrow morning, in Barishal, their families will gather. Rafiq Sarkar, who owns this launch and owned that one, is going to the memorial for the first time. He has asked to speak. ` +
    `At eleven, at the tea stall, someone told the deck about the nishi. It calls you by name, at night, in the voice of someone you love. Softly. Never more than twice. Answer, and you follow it. ` +
    `At five past one, the engines stopped. Then every light on the launch went out. ` +
    `In the dark, somewhere near the top deck, a voice called a name. Twice. ` +
    `Someone answered.`,

  victim: {
    name: 'Rafiq Sarkar',
    description:
      `Owner of Sarkar Navigation, 66: white panjabi, black shawl, a widower for twenty years. Travelling in VIP Cabin 1 of his own flagship. Pulled from the river in a fisherman's net at ten to two.`,
  },

  characters: [
    // ---------------------------------------------------------------- core
    {
      id: 'mizan',
      name: 'Mizanur Haque',
      role: `General manager of Sarkar Navigation, at Rafiq's side for twenty-four years`,
      pronouns: 'he/him',
      core: true,
      killer: true,
      costume: 'Grey safari suit or a plain shirt and sleeveless sweater, reading glasses on a cord, a cheap ballpoint in the pocket',
      publicBio:
        `Mizan, 52, joined Sarkar Navigation as a clerk in 2002 and never left. He runs the Dhaka office and Mr Sarkar's diary, travels everywhere with him, and calls him "Sir" even after twenty-four years. Quiet, tidy, always the first to arrive and the last to sleep. He is in first-class Cabin 5, one deck down.`,
      backstory:
        `You were a clerk with a good hand and no family name when Rafiq Sarkar noticed you. He made you. You have never once said no to him. ` +
        `When the Kajol Rekha sank in 2006, Rafiq could not bear to look at it. He set up a fund, three thousand taka a month to each of the hundred and twelve families, and handed it to you. In 2010 you began to keep it. Receipts with thumbprints, forged in your own careful hand. Sixteen years. Nobody checked; nobody wanted to. ` +
        `You also take forty percent of Bablu's gold runs. The launch stops in the fog, a boat comes alongside, a package goes over. You arranged it five years ago. ` +
        `Last month a widow wrote to Rafiq. He said nothing to you; he quietly rang a dozen families instead. At 11:45 tonight, still shaking from a row with Tahmina, he called you in and showed you page two of his speech. "Tomorrow, in front of the families, you will tell them what you did. Then I will take you to the police myself." ` +
        `You had an hour and twenty minutes, and you knew exactly when the lights would go out. ` +
        `Play Mizan helpful, precise and grieving. You fetch water, you make lists. Nobody has asked you a real question in twenty-four years.`,
      killerTruth:
        `At 11:45 you pocketed three of his sleeping tablets. At 12:15 you confirmed 1:05 with Bablu and took his big spanner. At 12:28 you took Sir's tea from Joba's stall boy, crushed the tablets in, and left the tray outside his door. You sign out the spare key ring. ` +
        `At 1:05 the lights died. Past Dola, filming blind, through the gate. At his verandah door you whispered "Rofu" twice: Rokeya's word, which you heard him repeat to Dola. He opened: "Ke? Rokeya?" One blow, over the rail, the spanner after him. You relocked the gate at 1:11, went down the stairs with the ring in your fist, dropped it over the lower-deck rail, and reached the engine room at 1:13. Bablu thinks you'd been there all along. ` +
        `If that breaks, get Bablu alone: you were with him at the stern hatch, checking the steering gear. The keys: left in your cabin bag, now gone. The fund: you ran it until madam became MD; ask who has signed the accounts since. The gate: a daughter with her own door who goes round by the gate wants it to look like a stranger. Never say "Rofu" first.`,
      secrets: [
        { id: 'mizan-killer', text: 'You drowned Rafiq Sarkar.', weight: 3 },
        { id: 'mizan-fund', text: `Since 2010 you have stolen most of the Kajol Rekha families' compensation, with forged receipts.`, weight: 3 },
        { id: 'mizan-gold', text: `You arranged Bablu's gold runs and take forty percent. You knew the lights would go out at 1:05.`, weight: 2 },
      ],
      goals: [
        { id: 'mizan-scapegoat', text: 'Get at least two other players to accuse Tahmina or Jalal at the end.', points: 3 },
        { id: 'mizan-alibi', text: 'Get Bablu to say, in front of at least two others, that you were with him in the engine room during the blackout.', points: 2 },
        { id: 'mizan-stairs', text: 'Find out whether anyone was on the top deck or its stairs during the blackout, and what they noticed.', points: 1 },
      ],
      knows: [
        `Tahmina has signed a letter of intent to sell three Sarkar launches, this one included, to a ship-breaking yard in Chattogram. Her father never agreed. You typed it.`,
        `At the 2006 inquiry, Jalal swore that the Kajol Rekha's master, Habibur Rahman, insisted on sailing into the fog. A month later Rafiq gave Jalal his first command.`,
        `At ten tonight Dola Ferdous interviewed Rafiq in his cabin for her channel. You sat in the corner. She kept steering him back to his late wife.`,
        `Kamrul sells some cabins twice and pockets the second fare. You have let it go for years. It may be useful.`,
      ],
    },
    {
      id: 'tahmina',
      name: 'Tahmina Sarkar',
      role: `Managing director of Sarkar Navigation, and Rafiq's only child`,
      pronouns: 'she/her',
      core: true,
      costume: 'A sharp kameez or a blazer over a sari, a dark shawl, two phones',
      publicBio:
        `Tahmina, 38, runs Sarkar Navigation day to day: MBA from Singapore, two phones, very little patience for the river. She is travelling in VIP Cabin 2, next to her father's, and both cabins open onto the same private verandah on the top deck.`,
      backstory:
        `You were eighteen when your mother, Rokeya, drowned on the Kajol Rekha. Your father never talked about it again. He just kept buying launches. ` +
        `Your mother had a name for him: Rofu. Women of her generation did not call their husbands anything at all in front of people, and she said it laughing, in front of crew and clerks. It embarrassed you then. After 2006 nobody said it again. ` +
        `Since the Padma Bridge opened, half the passengers have gone to the buses. You want out: scrap the old launches in Chattogram, buy container barges, survive. Your father refused. Last month you signed a letter of intent with a ship-breaking yard anyway. ` +
        `At 11:15 he found out. He said he would sink the company with his own hands before he let you cut it up. You said, "Then sink it, Abba. You've had practice." It was the last thing you said to him. ` +
        `During the blackout you sat in your cabin with headphones in, playing the buyer's voice notes, hearing nothing. At 1:19, lights back, you went out on the verandah to apologise. His verandah door was open and his cabin was empty; you thought he'd gone to the bridge to shout at Jalal, as he did on bad nights. On his table lay a handwritten speech for tomorrow. You read it, took it, went back, and waited until Kamrul knocked. ` +
        `Play Tahmina controlled, brisk, and close to breaking.`,
      secrets: [
        { id: 'tahmina-speech', text: `At 1:19 you went into your father's empty cabin from the verandah and took his speech. It is folded in your handbag.`, weight: 3 },
        { id: 'tahmina-scrap', text: `You signed a deal to scrap three Sarkar launches behind your father's back. You quarrelled about it at 11:15.`, weight: 2 },
        { id: 'tahmina-mizan', text: 'Yesterday you asked Mizan to talk your father out of whatever he planned to say at the memorial.', weight: 1 },
      ],
      goals: [
        { id: 'tahmina-who', text: 'Find out who killed your father, and how they got to him.', points: 3 },
        { id: 'tahmina-scrap-keep', text: 'Keep the scrap deal secret until the accusation.', points: 2 },
        { id: 'tahmina-bridge', text: `Get Jalal to admit, in front of others, what really happened on the Kajol Rekha's bridge in 2006.`, points: 1 },
      ],
      knows: [
        'Your mother called your father "Rofu". Nobody has used that name since she died.',
        `At dinner, Dola Ferdous asked your father three questions about your mother. You didn't like the way she listened.`,
        `Bablu Sheikh has a new house in Barishal and a new motorbike, on a chief engineer's salary.`,
        `Last year Mizan uncle told your father you were "not ready" to run the company. Abba repeated it to you, laughing.`,
        `Jalal has been sick over the side before every night crossing of the Chandpur confluence for twenty years. Tonight he didn't touch his dinner.`,
      ],
    },
    {
      id: 'jalal',
      name: 'Jalal Uddin',
      role: 'Master of the Megher Rani, forty years on the rivers',
      pronouns: 'he/him',
      core: true,
      costume: `A white master's cap gone grey, a navy sweater, a muffler wound twice, prayer beads in one hand`,
      publicBio:
        `Jalal, 60, is the master of the Megher Rani and has sailed for Sarkar Navigation for twenty years. In 2006 he was second master of the Kajol Rekha, and one of the few of her crew to come out of the river alive. He is a man of very few words, most of them about the weather.`,
      backstory:
        `On the night the Kajol Rekha sailed, Master Habibur Rahman did not want to go. The fog was coming and there were nine hundred people on a launch licensed for four hundred. Rafiq rang the bridge and ordered her out. You heard the call. At the inquiry you swore that Habibur chose to sail. A month later you had your own command. ` +
        `Rokeya Sarkar used to bring tea to the bridge and tease her husband in front of the crew: "Rofu, let the poor man steer." The crew pretended not to hear. Nobody's wife talked like that. ` +
        `For two years Bablu has paid you to look away on the nights the engines "fail". At 12:50 he came up: "Engine trouble at five past, Captain." At eleven you had begged two tablets "for the nerves" from a passenger who said she was a doctor. They did nothing. ` +
        `When the dark came down you could not breathe. You went out on the starboard wing, over the verandah. In the fog below, a soft voice said "Rofu" twice. Rafiq answered: "Ke? Rokeya?" A thud, a splash. Then a metal creak, further aft. You held the rail. When it was quiet you climbed down the ladder, saw his door open and the verandah empty, and climbed back up. You lost your cap and told nobody anything. ` +
        `Play Jalal slow, polite, haunted.`,
      secrets: [
        { id: 'jalal-2006', text: 'At the 2006 inquiry you lied: Rafiq ordered the Kajol Rekha to sail, not Master Habibur. You were paid with a command.', weight: 3 },
        { id: 'jalal-wing', text: `From the bridge wing you heard the call, Rafiq's answer and the splash. Then you climbed down onto the empty verandah, climbed back, and told nobody.`, weight: 2 },
        { id: 'jalal-money', text: 'Bablu pays you to look the other way when the engines "fail" at night.', weight: 1 },
      ],
      goals: [
        { id: 'jalal-bury', text: 'Keep what you said at the 2006 inquiry buried.', points: 3 },
        { id: 'jalal-real', text: 'Find out whether what you heard tonight was a living person.', points: 2 },
        { id: 'jalal-accident', text: 'Persuade at least one passenger that the engines failed by accident.', points: 1 },
      ],
      knows: [
        'Rokeya Sarkar called her husband "Rofu" in front of the crew. Nobody who heard it forgot it.',
        'At midnight Dola Ferdous came up to the bridge uninvited and asked exactly where the Kajol Rekha went down. You sent her away.',
        'Kamrul takes money from Bablu too. You have seen the envelopes.',
        `Rafiq told you last week, on the bridge: "I'm going to say it, Jalal. All of it. You should be ready."`,
        `The spare keys in your office are the mate's business. You couldn't say tonight where they are.`,
      ],
    },
    {
      id: 'bablu',
      name: 'Bablu Sheikh',
      role: 'Chief engineer: on the launches they call him the driver',
      pronouns: 'he/him',
      core: true,
      costume: 'Oil-stained vest and lungi, a rag over one shoulder, a heavy gold ring',
      publicBio:
        `Bablu, 45, lives below the waterline with two old Japanese diesels and talks to them more kindly than to people. He says the engines stopped at 1:05 because of a blocked fuel filter, and that the generator tripped with them. He got the backup generator running at 1:17.`,
      backstory:
        `The engines didn't fail. You shut them down, and the generator with them, at 1:05 exactly, as arranged. Twice a month, in the Chandpur reach, a fishing boat with no lights comes alongside the stern and you pass down a package from under the bilge plates. Gold. You never open it. ` +
        `Mizan set it up five years ago and takes forty percent. Kamrul gets five thousand a night to keep deck passengers away from the stern. The master gets an envelope to keep quiet. ` +
        `Tonight Kamrul came down at 12:05 for his envelope; Mizan came down at 12:15 to check the time; Sobhan, the helmsman, came for a torch at 12:35; deck passengers wandered in and out to warm their hands. Your greaser, Rubel, fourteen, came off shift at one and lay down behind the generator; he sleeps like the dead. At 12:50 you went up to warn the master and left the engine room empty, hatch open, for ten minutes. At 1:06 you rang the bridge to say "done"; Sobhan the helmsman answered and said the master had gone outside. ` +
        `From 1:06 to 1:13 you were at the stern hatch, passing the package down in the dark. At 1:14 you got back and Mizan was there, breathing hard. "I came down the moment the lights went." You both agreed: you were together, the whole time. That suits you. ` +
        `Play Bablu loud, sweaty, joking, and touchy about his engines.`,
      secrets: [
        { id: 'bablu-gold', text: `You shut the engines down on purpose so a smugglers' boat could take a package of gold off the stern.`, weight: 3 },
        { id: 'bablu-mizan', text: 'Mizan is your partner in the gold runs and takes forty percent.', weight: 2 },
        { id: 'bablu-pay', text: 'You pay Kamrul and the master to keep quiet.', weight: 1 },
      ],
      goals: [
        { id: 'bablu-keep', text: 'Keep the gold runs secret until the accusation.', points: 3 },
        { id: 'bablu-nothing', text: 'Get two people to say out loud that the engine stoppage had nothing to do with the murder.', points: 2 },
        { id: 'bablu-who', text: 'Find out who really killed Rafiq Sarkar, so nobody looks at the engine room.', points: 1 },
      ],
      knows: [
        'When you got back to the engine room at 1:14, Mizan was there. You did not see him between 1:06 and 1:14. You have both said you were together.',
        'At 1:06 Sobhan told you on the bridge phone that the master had "gone outside".',
        'Jalal and Kamrul are both on your payroll.',
        'Tahmina came down to the engine room yesterday with a man from Chattogram, who measured the hull plates and wrote numbers in a notebook.',
      ],
    },
    {
      id: 'dola',
      name: 'Dola Ferdous',
      role: 'Ghost-story YouTuber, host of the channel 3 AM Bangla',
      pronouns: 'she/her',
      core: true,
      costume: 'A puffer jacket, a head torch, a phone on a gimbal, a ring light clipped to the collar',
      publicBio:
        `Dola, 27, runs 3 AM Bangla: 1.4 million subscribers, real ghost stories from real places, filmed at three in the morning. She is aboard to make an episode about the Meghna confluence and the Kajol Rekha, and she interviewed Rafiq Sarkar in his cabin at ten tonight. Cabin 4, one deck down.`,
      backstory:
        `Your most famous video, "The Nishi of Kirtankhola", has nine million views. The voice in it is your cousin Mitu, recorded in a bathroom. ` +
        `Tonight you planned another. At 12:40 you hid a Bluetooth speaker under the bow rail and played a soft voice calling "Amina... Amina..." out of the fog, filming the deck passengers' faces. Kamrul caught you. You gave him two thousand taka. ` +
        `You also paid a singer on the lower deck five hundred taka to creep up to the top deck the next time it went dark and call "Amina" for your camera. Bablu had joked that the lights "sometimes go after one, below Chandpur". When they did, and a voice called, you thought it was your man. ` +
        `At ten you interviewed Rafiq. He told you, eyes shut, "She called me Rofu. Nobody else ever dared." Mizan sat in the corner, writing. You were going to use that line. ` +
        `During the blackout you were on the open top deck, a few steps from the verandah gate, filming the fog on night mode, head torch off so the camera could find the fog. The voice did not call "Amina", but you kept filming through the thud and the splash: you thought it was your singer, throwing something over the side for effect. When the lights came back you left the phone recording on the rail and ran down to find him. You haven't watched any of it since. ` +
        `Play Dola bright and quick, always narrating to camera.`,
      secrets: [
        { id: 'dola-kirtankhola', text: 'Your famous nishi video was faked. The voice is your cousin in a bathroom.', weight: 3 },
        { id: 'dola-speaker', text: 'At 12:40 you played a fake nishi call from a hidden speaker at the bow, and paid Kamrul to keep quiet.', weight: 2 },
        { id: 'dola-paid', text: `You paid a deck passenger to fake a ghost voice from the top deck in the dark, and you've sold tonight's footage, unseen, to a TV channel.`, weight: 1 },
      ],
      goals: [
        { id: 'dola-voice', text: 'Find out who made the voice in the dark tonight, and how.', points: 3 },
        { id: 'dola-keep-speaker', text: 'Keep your 12:40 speaker stunt secret.', points: 2 },
        { id: 'dola-camera', text: 'Get two people to tell you their story "on camera" (in character).', points: 1 },
      ],
      knows: [
        `Rafiq told you, in your interview, that his late wife called him "Rofu" and nobody else ever had. Mizan was in the room.`,
        `At 11:30 Bablu laughed and told you the lights on this launch "sometimes go after one, below Chandpur. Bring a torch."`,
        `Jalal refused to let you film on the bridge, then asked you, very quietly, whether you had ever recorded a voice you couldn't explain.`,
        `Kamrul offered to sell you "the real story of the Kajol Rekha" for five thousand taka.`,
      ],
    },
    {
      id: 'kamrul',
      name: 'Kamrul Islam',
      role: 'Cabin supervisor of the Megher Rani',
      pronouns: 'he/him',
      core: true,
      costume: 'A company jacket over a lungi, a big ring of keys on the belt, a ledger under one arm',
      publicBio:
        `Kamrul, 40, is the cabin supervisor: every cabin key on the launch hangs on his belt, along with the key to the padlocked gate of the VIP verandah. He has a cousin in every ticket office from Sadarghat to Barishal, and a price for most things.`,
      backstory:
        `Twelve years on the Megher Rani. You know which cabin doors stick, which passengers tip, and which ones will pay twice for the same cabin if you tell them it's the last one. ` +
        `On gold nights, Bablu pays you five thousand to keep the deck passengers away from the stern. Tonight, from 1:05 to about 1:15, you were at the stern in the dark with a torch, saying "Engine trouble, go back to your mats." Your keys never left your belt. There's a spare ring somewhere in the master's office, not in your drawer; you've never had reason to look. ` +
        `At 12:40 you caught Dola with a speaker under the bow rail. She gave you two thousand taka. You let her keep it there. ` +
        `At 11:15 you were outside VIP 1 with fresh towels and heard Rafiq and Tahmina quarrel. At about 12:30, passing on the top deck, you saw Rafiq's tea tray sitting on the shelf outside his door, nobody with it. At 1:20, coming back from the stern, you passed the tea stall. ` +
        `At 1:24 a passenger told you he'd heard a splash under the verandah. You knocked at VIP 1 and got no answer; the door was bolted inside. Tahmina came out of VIP 2 and knocked with you, as if she'd just woken. You broke the door. ` +
        `Play Kamrul quick, wheedling, helpful, always slightly selling something.`,
      secrets: [
        { id: 'kamrul-stern', text: 'Bablu pays you to keep the stern clear on smuggling nights. That is where you were during the blackout.', weight: 2 },
        { id: 'kamrul-speaker', text: `You took two thousand taka from Dola to ignore her fake ghost speaker.`, weight: 2 },
        { id: 'kamrul-cabins', text: 'You sell some cabins twice and keep the second fare.', weight: 1 },
      ],
      goals: [
        { id: 'kamrul-clear', text: 'Convince the room that nobody could have used your keys tonight.', points: 3 },
        { id: 'kamrul-stern-keep', text: 'Keep the stern business hidden.', points: 2 },
        { id: 'kamrul-sell', text: 'Get someone to pay you (in character) for a piece of information.', points: 1 },
      ],
      knows: [
        'At 12:20 Jalal asked you to sit with him on the bridge for a while. He has never asked that before.',
        'Twice at the Barishal ghat you have seen Mizan take a fat envelope from a man carrying a gold-shop bag. Not your business.',
        'Mizan has caught you double-selling cabins twice, and said nothing either time.',
        `Bablu's "engine trouble" always comes in the Chandpur reach, always after midnight, about twice a month.`,
      ],
    },

    // ---------------------------------------------------------------- optional, in the order they join
    {
      id: 'joba',
      name: 'Joba Begum',
      role: `Keeper of the tea stall at the stern, and of the river's stories`,
      pronouns: 'she/her',
      core: false,
      costume: 'A worn cotton sari, a cardigan, a shawl over the head, a kettle never far away',
      publicBio:
        `Everyone calls her Joba Khala. For fifteen years she has run the tea stall at the stern of the middle deck: milk tea, ginger tea, biscuits in jars, and stories. At eleven tonight she told the deck about the nishi.`,
      backstory:
        `In 2006 you sold peanuts on the Kajol Rekha. Your son Rasel, twelve, sold water beside you. When she went over, you came up and he didn't. ` +
        `For a few years an envelope came from the Sarkar office. Then it stopped, and nobody answered your letters. ` +
        `Last month you wrote to Rafiq Sarkar himself. You were not polite. The last line was: "You sent my son out on that water. You can send me what you owe." Last week he wrote back, in his own hand: "Come to the memorial. I will make it right." The letter is in your blouse. ` +
        `Tonight you told the nishi story the way your grandmother told it: never answer the first call, never answer the second. And a nishi never comes by itself. Someone sends it. ` +
        `Every night Mr Sarkar has a milk tea, no sugar, around half past twelve. You make it and someone fetches it from the foot of the top-deck stairs: Mizan most nights, a cabin boy some nights, Tahmina once in a while. Tonight the deck crowd wouldn't let you go after the nishi story, so your stall boy, Polash, carried it to the stairs. You didn't see who took it from him. During the blackout you lit your kerosene lamp and poured tea for frightened people. ` +
        `Play Joba unhurried and watchful. You call everyone "baba" or "ma". You stopped being afraid of the river long ago. You are afraid of men in offices.`,
      secrets: [
        { id: 'joba-letter', text: 'Last month you wrote Rafiq Sarkar an angry letter about what he owed you for your drowned son.', weight: 2 },
        { id: 'joba-rasel', text: 'Your son drowned on the Kajol Rekha, on a Sarkar launch, and you have worked on Sarkar launches ever since.', weight: 2 },
        { id: 'joba-sugar', text: 'For years you have taken sugar and milk powder from the company store for your stall.', weight: 1 },
      ],
      goals: [
        { id: 'joba-right', text: `Find out what Rafiq Sarkar meant to "make right" at the memorial.`, points: 3 },
        { id: 'joba-clear', text: `Make sure nobody accuses "the woman with the letter".`, points: 2 },
        { id: 'joba-story', text: 'Get someone to ask you to tell the nishi story again, and tell it.', points: 1 },
      ],
      knows: [
        'Your grandmother said a nishi never comes by itself. Someone sends it: an ojha, a tantrik, somebody who wants a person gone.',
        'At 11:50 Jalal came to your stall, sat down, and could not lift his tea. He said the fog tonight was "the same fog".',
        'At eleven, while you told the nishi story, Dola Ferdous was filming the faces, not you.',
        'Kamrul has asked you twice tonight whether you "saw anything at the stern". You hadn\'t, until he asked.',
      ],
    },
    {
      id: 'laila',
      name: 'Dr Laila Akhter',
      role: 'A doctor going home to Barishal',
      pronouns: 'she/her',
      core: false,
      costume: `A cardigan over a salwar kameez, glasses, a large black doctor's bag`,
      publicBio:
        `Laila, 44, is a GP with a clinic in Barishal, travelling home in first-class Cabin 6. She is the only doctor on board, and she carries a large black bag everywhere.`,
      backstory:
        `In October the medical council suspended your licence for selling prescriptions for sleeping tablets without seeing the patients. You have not told your husband. You told your clinic you're on leave. ` +
        `Your black bag holds a hundred and fifty strips of strong sleeping tablets, bought cheap in Dhaka to sell to a pharmacy in Barishal. It is the only way to pay the clinic's rent. ` +
        `At eleven the master asked you, very quietly, for "something for the nerves". You gave him two tablets. At 10:30 Rafiq Sarkar stopped you in the corridor: "A doctor? Something to make me sleep tonight. Stronger than my usual." You sold him a strip for five hundred taka. He asked you not to tell his daughter. ` +
        `During the blackout you were on the lower deck, selling another strip to a man who said he hadn't slept since his wife left. ` +
        `At two you examined the body because nobody else could. You were good at this once. ` +
        `Play Laila calm and clinical, a little too quick to say "I'm a doctor".`,
      secrets: [
        { id: 'laila-licence', text: 'Your licence is suspended, and your bag is full of sleeping tablets to sell.', weight: 3 },
        { id: 'laila-sold', text: 'Tonight you sold Rafiq a strip of strong sleeping tablets, and gave Jalal two.', weight: 2 },
      ],
      goals: [
        { id: 'laila-keep', text: 'Keep your bag shut and your licence secret.', points: 3 },
        { id: 'laila-how', text: 'Work out exactly how Rafiq died and explain it to the room before the police arrive.', points: 2 },
        { id: 'laila-sell', text: 'Find someone aboard willing to buy something from your bag.', points: 1 },
      ],
      knows: [
        'Dola asked you for "anything to stay awake till four".',
        'Kamrul offered you a "better cabin" for a thousand taka cash. Then you saw him sell it to someone else.',
        'Tahmina, at dinner, refused the hilsa and said she hadn\'t slept properly in a month.',
      ],
    },
    {
      id: 'imran',
      name: 'Imran Hossain',
      role: 'A reporter covering the Kajol Rekha memorial',
      pronouns: 'he/him',
      core: false,
      costume: 'A khadi panjabi, a canvas satchel, a voice recorder in the top pocket',
      publicBio:
        `Imran, 31, is a reporter for a Dhaka daily, travelling to Barishal to cover the twentieth Kajol Rekha memorial. He has an interview with Rafiq Sarkar booked for six tomorrow morning. Cabin 8.`,
      backstory:
        `Your father was Habibur Rahman, master of the Kajol Rekha. The inquiry said he chose to sail into the fog with nine hundred people aboard. He drowned at the wheel and the country called him a murderer. Your mother changed your surname so the boys at school would stop. ` +
        `You became a reporter to get to this week. Rafiq Sarkar agreed to an interview, and you never told him who you were. Tonight your phone has been on silent in your cabin since dinner. ` +
        `During the blackout you were at the lower-deck starboard rail, smoking, right under the VIP verandah. High above, a soft voice said a name twice; you were cupping a match against the wind and couldn't catch it. Then an old man answered: "Ke? Rokeya?" Then a heavy splash, close. ` +
        `You didn't shout. You ran to your cabin for your recorder first, because you thought it was the story. By the time you told Kamrul, at 1:24, fifteen minutes had gone. ` +
        `Play Imran polite and persistent, always asking one more question.`,
      secrets: [
        { id: 'imran-father', text: 'You are the son of Habibur Rahman, the master blamed for the Kajol Rekha.', weight: 3 },
        { id: 'imran-delay', text: 'You heard the splash and fetched your recorder before raising the alarm.', weight: 2 },
      ],
      goals: [
        { id: 'imran-truth', text: 'Get someone to admit, in front of others, who really ordered the Kajol Rekha to sail.', points: 3 },
        { id: 'imran-who', text: `Find out who killed Rafiq Sarkar before your father's story is buried again.`, points: 2 },
        { id: 'imran-name', text: `Keep your father's name secret until you choose to say it.`, points: 1 },
      ],
      knows: [
        'You have the river police log: the Megher Rani has reported "engine trouble" in the Chandpur reach nine times this year.',
        `Dola Ferdous's famous nishi video was faked. You know the cousin who did the voice.`,
        `Jalal Uddin was the inquiry's star witness in 2006.`,
      ],
    },
    {
      id: 'gopal',
      name: 'Gopal Das',
      role: 'A singer who rides the night launches',
      pronouns: 'he/him',
      core: false,
      costume: 'A muffler and a woollen cap, a dotara or any small stringed instrument in a cloth bag',
      publicBio:
        `Gopal, 35, rides the night launches with his dotara, singing old boatmen's songs on the lower deck for tips and selling his own recordings on memory cards. Tonight he sang until midnight, then curled up on a mat by the stairs.`,
      backstory:
        `The voice is yours. Half the songs are not. Your guru, Abdul Majid, wrote them and died ten years ago with nothing; you sell them on memory cards as your own. ` +
        `At 12:30 the YouTuber, Dola, offered you five hundred taka: next time the launch went dark, creep up to the top deck and call "Amina... Amina..." softly, for her camera. You took the money. ` +
        `At 1:05 the dark came. You went up the stairs, slowly, feeling for each step. Before you reached the top, at about 1:08, you heard a voice ahead of you in the fog, calling softly. Not "Amina". Then a splash. You froze on the stairs. At about 1:12 or 1:13 (you weren't counting) someone came down past you fast in the dark, close enough to touch, with keys jingling. You never called anything. You went back to your mat and lay there shaking. ` +
        `Play Gopal easy and warm. Offer songs. Change the subject with a verse.`,
      secrets: [
        { id: 'gopal-paid', text: `You took Dola's money to fake a ghost voice on the top deck, and you were on its stairs during the blackout.`, weight: 2 },
        { id: 'gopal-songs', text: 'Half the songs you sell as your own were written by your dead guru.', weight: 1 },
      ],
      goals: [
        { id: 'gopal-clear', text: 'Convince people that whatever called in the dark, it was not you.', points: 3 },
        { id: 'gopal-stairs', text: 'Find out who came down the top-deck stairs past you.', points: 2 },
        { id: 'gopal-song', text: 'Get someone to ask you for a song, and pay for it.', points: 1 },
      ],
      knows: [
        'During the blackout Dr Laila sold a strip of tablets to the man on the mat next to yours. She counted the money by lamplight.',
        'At about one, Imran the reporter was smoking at the starboard rail on the lower deck, right under the verandah.',
        `Joba Khala lost a son on the Kajol Rekha. She doesn't tell strangers which launch.`,
      ],
    },
  ],

  acts: [
    {
      title: 'What the Fishermen Brought',
      narration:
        `At seventeen minutes past one, the lights came back. Nobody had seen anything. Half the launch had heard the voice. ` +
        `A little later, a passenger told the cabin supervisor there had been a splash under the VIP verandah. Rafiq Sarkar's cabin door was bolted on the inside. Nobody answered. When the door was broken open, the cabin was empty. His bed had been slept in. His verandah door stood open to the fog, and one of his slippers lay outside it. ` +
        `At ten to two, a small boat came out of the white, with a hurricane lamp in its bow and two fishermen at the oars. They had heard a splash, and a voice, and they had followed the sound. In their net was Rafiq Sarkar. ` +
        `He had been struck once, hard, on the back of the head. He was still breathing when he went into the river. ` +
        `The launch is at anchor. The river police will come back up from Chandpur when the fog lets them. Until then, nobody leaves. ` +
        `Between five past one and seventeen minutes past, where were you?`,
      hostNotes:
        'Turn the lights down. Read slowly. After "In their net was Rafiq Sarkar", stop for two full seconds. Read the last line straight at the room, then let them answer it.',
      directions: [
        {
          to: 'mizan',
          text: `Be the loyal man: stunned, useful, making lists. Your story: the moment the lights died you went down to the engine room to find Bablu, and stayed there till they came back. Bablu will back you; he needs the alibi as much as you do. Steer people gently towards the verandah: only two cabins open onto it, and Sir told you himself that he and Tahmina had a terrible row tonight.`,
        },
        {
          to: 'tahmina',
          text: `Your story: you were in VIP 2 with headphones on and heard nothing until Kamrul knocked. Nobody knows you went into your father's empty cabin at 1:19. His speech is folded in your handbag. Don't show it to anyone yet. Find out who knew what he planned to say tomorrow.`,
        },
        {
          to: 'jalal',
          text: `The engines did not fail: Bablu warned you at 12:50, as he has before. You'll be asked where you were. The truth is the wing, above the verandah, hearing a name you knew, and then the verandah itself. For now, say the bridge. Your helmsman, Sobhan, has not said otherwise. Yet.`,
        },
        {
          to: 'bablu',
          text: `Stick to the fuel filter for as long as it holds. And stick to the alibi: Mizan was with you in the engine room the whole time. If you say otherwise, someone will ask where you were. Nobody must go near the stern hatch.`,
        },
        {
          to: 'dola',
          text: `Your speaker is still taped under the bow rail. If anyone finds it, they'll say the voice in the dark was yours. It wasn't, and it wasn't the man you paid either: he was meant to call "Amina". Get the speaker back without being seen. Keep filming. Your hands are shaking. That has never happened before.`,
        },
        {
          to: 'kamrul',
          text: `Your keys never left your belt, and the verandah gate was locked when you checked it at 1:40. Say so, loudly. Don't say where you really were during the blackout. If anyone asks, you were "doing rounds".`,
        },
        {
          to: 'joba',
          text: `The deck is whispering "nishi", and they are looking at you, because you told the story. Tell them the rest of it if they ask: a nishi is always sent by someone. Your letter to Rafiq Sarkar is somewhere in his cabin. When the police find it, they will want "the woman who wrote it".`,
        },
        {
          to: 'laila',
          text: `You examined him. He was struck from behind with something heavy and hard-edged, and he was alive when he went in. He didn't fight the river: no marks on his hands, nothing under his nails. He was full of something to make him sleep. Perhaps the strip you sold him. Decide how much of that to say.`,
        },
        {
          to: 'imran',
          text: `You were under the verandah when it happened. You couldn't catch the name the voice called, but you heard Rafiq answer: "Ke? Rokeya?" Tell people what you heard if you like. They will ask why you waited fifteen minutes.`,
        },
        {
          to: 'gopal',
          text: `Dola's five hundred taka is in your pocket and you were on the top-deck stairs when a man died above you. If anyone works out where you were, you are the voice. Keep your head down, and keep your ears open.`,
        },
      ],
    },
    {
      title: 'Rofu',
      narration:
        `Three o'clock. The foghorn sounds every two minutes, and every two minutes the fog swallows it. Out on the water, the fishermen's lamp has not moved. They have not asked for anything. They are just waiting. ` +
        `An old boatman who sleeps on the lower deck, under the verandah, has finally said what he heard. He is certain of the name. It wasn't Rafiq. It was Rofu. Twice, softly, the way you would wake someone you loved. And the old man above him answered: "Ke? Rokeya?" Who's there? Rokeya? ` +
        `Rokeya Sarkar was Rafiq's wife. She drowned on the Kajol Rekha, twenty years ago this week, about a mile from where this launch is anchored. ` +
        `Somebody has been down to the engine room with a lamp. The greaser boy, they say, slept through all of it. ` +
        `And someone has finally looked into the teacup by Rafiq's bed.`,
      hostNotes:
        'Before you start, make one long low note, or play a foghorn sound, and wait for it to finish. Read "Ke? Rokeya?" quietly. Pause after "where this launch is anchored". Read the last two sentences flat, like a police report.',
      directions: [
        {
          to: 'mizan',
          text: `They have the name. Don't flinch, and don't be the first to say who knew it. Remind people who did: his daughter, the master who sailed with Rokeya, and the YouTuber who had him say it on camera. You carry Sir's tea most nights: admit it calmly if asked, because hiding it would be worse, then add that you left it on the shelf outside his door. If the gold comes out, you knew nothing about it.`,
        },
        {
          to: 'tahmina',
          text: `Read it again. The speech in your handbag, in your father's hand: "The Kajol Rekha did not sink because of the fog. I sent her out with nine hundred people on a licence for four hundred. A man who stood on her bridge swore otherwise, and I paid him for it. My daughter would cut these launches up for scrap. I would rather cut up the lie." Share it, and you hand everyone a motive: yours.`,
        },
        {
          to: 'jalal',
          text: `"Rofu." Everyone knows the name now, and you heard it from the wing with your own ears: Rokeya's word, in a voice you couldn't place. If you say so, you admit you left the bridge and did nothing. If you don't, you are a man with every reason to fear what Rafiq would say tomorrow.`,
        },
        {
          to: 'bablu',
          text: `Your big spanner is missing from its hook, and the doctor says the blow came from something heavy and hard-edged. Since midnight the engine room has had Kamrul, Mizan, Sobhan from the bridge, deck passengers warming their hands, and ten empty minutes with the hatch open. Telling people that means explaining why they came down. If you're cornered, the stern gives you an alibi, and it sinks the gold, Kamrul and Mizan with it.`,
        },
        {
          to: 'kamrul',
          text: `Bablu could clear you: he knows you were at the stern the whole blackout, nowhere near the verandah gate. Getting him to say it means the gold comes out, and your envelopes with it. Decide whether your keys or your envelopes are the bigger danger.`,
        },
        {
          to: 'laila',
          text: `On Rafiq's bedside table, beside his usual tablets, is the unlabelled strip you sold him at 10:30. It is untouched. Saying so helps clear you, and tells the room exactly what is in your bag.`,
        },
        {
          to: 'imran',
          text: `Rafiq meant to tell you everything at six. Now there is only Jalal, who swore to the lie in 2006. Push him. You can say who your father was, if you think it will make him talk.`,
        },
        {
          to: 'gopal',
          text: `The boatman who heard "Rofu" sleeps on the mat beside yours, and he saw you go up the stairs. You were paid to call "Amina", and you never called anything. Whoever came down past you at 1:12 or so had keys. Decide who to tell, and how much.`,
        },
        {
          to: 'joba',
          text: `Rofu. A name from inside a family. Your grandmother always said someone sends the nishi. Find out who on this launch knew what Rokeya called her husband.`,
        },
      ],
    },
    {
      title: 'What the River Gave Back',
      narration:
        `Half past four. The fog is thinning. Across the water, the lamps of the fishing boats are coming back one by one, like someone walking along the bank lighting candles. Far downriver, a searchlight is moving: the river police. ` +
        `The papers from Rafiq's pocket have been drying beside the tea-stall stove for two hours. The ink has run, but not everywhere. They have been handed to his next of kin. ` +
        `The helmsman, Sobhan, has decided to stop lying for the captain. ` +
        `And in the master's office, someone has finally thought to open the drawer where the spare keys are kept. ` +
        `Within the hour they will be aboard. The river has given back everything it is going to give back tonight. They will want names.`,
      hostNotes:
        'Light a candle, or turn one lamp back up, before you start. Read the first paragraph gently and the rest plainly. Give the room the full act, then call for accusations.',
      directions: [
        {
          to: 'mizan',
          text: `At ten past four, alone at the rail, you heard your own name called from the water. Twice. Softly. In Sir's voice: "Mizan. Mizan." You did not answer. Do not answer. If your engine-room story breaks, get Bablu alone before you say anything. The new story: you were with him at the stern hatch, checking the steering gear in the dark. He backs it, or the room hears about the gold from you, and it becomes his crime, not yours. Then finish it: Jalal's cap, Tahmina's door. Make the room choose between those two.`,
        },
        {
          to: 'tahmina',
          text: `Someone may know you were on the verandah at 1:19. The truth (ten minutes after the splash, the empty cabin, the speech) may clear you, and costs you the speech. Look hard at page two. You were eighteen when Abba set up the families' fund; he gave it to Mizan uncle to run and never looked at it again. Neither did you. And Mizan uncle has a flat in Dhanmondi that his salary cannot explain.`,
        },
        {
          to: 'jalal',
          text: `Everyone knows you left the bridge, and your cap was on the verandah. The only way to explain it is the whole truth: the name, twice; Rafiq's answer; the thud and the splash; then a metal creak somewhere aft. Then you climbed down, saw his door open and nobody there, and climbed back up. Say it, and you admit you stood there and did nothing. And when they press you about the cap, ask them who carried his tea up tonight.`,
        },
        {
          to: 'bablu',
          text: `You never saw Mizan between 1:06 and 1:14. You said you did. Taking it back costs you the gold, and your partner. Keeping it means trusting him. Decide.`,
        },
        {
          to: 'dola',
          text: `Your footage is the only record of the top deck tonight. Showing it means admitting where you were, and why. Your viewers would call it the best thing you've ever made. Decide who sees it first.`,
        },
        {
          to: 'kamrul',
          text: `Your own ring never left your belt, and the other one hasn't come back. You also saw that tea tray sitting alone outside his door at 12:30. Decide what those two things are worth, and to whom.`,
        },
        {
          to: 'laila',
          text: `The police will search every bag at Barishal. A hundred and fifty strips of sleeping tablets and a suspended licence will put you in a cell before lunch. Get rid of them, or tell someone the truth first and ask for help.`,
        },
        {
          to: 'imran',
          text: `Dawn is coming and Rafiq's interview never will. If Jalal confesses what he swore in 2006, in front of the room, you have your father back. Say who you are. Ask him.`,
        },
        {
          to: 'gopal',
          text: `The police will talk to the boatman, and the boatman saw you on the stairs. Tell your story before he does: the money, the stairs, the voice you heard ahead of you, the keys going past you just after. Or let them decide what a singer was doing on the top deck in the dark.`,
        },
        {
          to: 'joba',
          text: `The police are coming, and your letter is somewhere in his things. Before they read it, tell someone why you wrote it, and what he wrote back.`,
        },
      ],
    },
  ],

  clues: [
    // ---------------------------------------------------------------- act 0 (briefing)
    {
      id: 'c0-plan',
      act: 0,
      to: 'public',
      pointsTo: [],
      text: `The Megher Rani, deck by deck. Top deck: the bridge at the front, with an open wing on each side; behind it VIP 1 (Rafiq Sarkar) and VIP 2 (Tahmina Sarkar), each with a door onto a shared private verandah along the starboard side. The verandah has a padlocked gate at its back end, onto the open top deck. Middle deck: first-class cabins, and the tea stall at the stern. Lower deck: the engine room and the deck passengers.`,
    },
    {
      id: 'c0-times',
      act: 0,
      to: 'public',
      pointsTo: [],
      text: `Left Sadarghat 8:30 pm. Passed Chandpur 12:10 am. Fog from midnight. Engines and all lights out at 1:05 am. Lights back at 1:17 am. Due in Barishal 5:30 am. The Kajol Rekha memorial is at the Barishal launch terminal at ten.`,
    },

    // ---------------------------------------------------------------- act 1
    {
      id: 'c1-cabin',
      act: 1,
      to: 'public',
      pointsTo: ['tahmina', 'kamrul', 'jalal'],
      text: `Rafiq's corridor door was bolted from inside. The only ways onto his verandah are through VIP 1, through VIP 2, through the gate at the back end, or down the short ladder from the starboard bridge wing, which hangs over the verandah's front end. The gate's padlock was locked when Kamrul checked it at 1:40. He carries the key.`,
    },
    {
      id: 'c1-engines',
      act: 1,
      to: 'public',
      pointsTo: ['bablu'],
      text: `The engines and the generator stopped at the same instant, 1:05. The backup generator, which Bablu says takes "two minutes" to start, came on twelve minutes later. Bablu blames a blocked fuel filter.`,
    },
    {
      id: 'c1-quarrel',
      act: 1,
      to: 'kamrul',
      pointsTo: ['tahmina'],
      text: `At 11:15, outside VIP 1 with towels, you heard Rafiq shout: "I'll sink this company with my own hands before I let you cut it up!" And Tahmina: "Then sink it, Abba. You've had practice." She came out white and slammed her own door.`,
    },
    {
      id: 'c1-speaker',
      act: 1,
      to: 'jalal',
      pointsTo: ['dola', 'kamrul'],
      text: `At 12:40, from the bridge, you saw Dola Ferdous crouched at the bow rail with her phone, and a soft voice came out of the fog: "Amina... Amina..." Deck passengers stood up. Then Kamrul went forward, spoke to her, and the voice stopped. Nobody raised it with you.`,
    },
    {
      id: 'c1-hatch',
      act: 1,
      to: 'bablu',
      pointsTo: ['dola'],
      text: `At 11:30 Dola Ferdous was in your engine-room hatch with her camera, asking what would happen "if all the lights went off for a minute or two". You laughed and said they sometimes do, below Chandpur. She asked twice what time.`,
    },
    {
      id: 'c1-doctor',
      act: 1,
      to: 'laila',
      fallback: 'public',
      pointsTo: [],
      text: `Dr Laila Akhter's examination, by lamplight: one blow to the back of the skull, from something heavy with a hard edge. River water and froth in the airway: he was alive when he went in. No marks on his hands, nothing under his nails: he was still breathing, and he didn't fight the river. He had taken, or been given, a heavy dose of something to make him sleep.`,
    },

    // ---------------------------------------------------------------- act 2
    {
      id: 'c2-rofu',
      act: 2,
      to: 'public',
      key: true,
      pointsTo: ['tahmina', 'jalal', 'dola', 'mizan'],
      text: `The voice in the dark called "Rofu", twice. That was Rokeya Sarkar's name for her husband. She used it in front of people, which nobody's wife did, and those who heard it remembered. She died in 2006. Rafiq answered the voice: "Ke? Rokeya?"`,
    },
    {
      id: 'c2-engine',
      act: 2,
      to: 'public',
      pointsTo: ['bablu'],
      text: `The fuel filter is clean. And the heaviest spanner in the engine room, heavy enough and hard-edged enough for that wound, is missing from its hook. Bablu says it was there at midnight.`,
    },
    {
      id: 'c2-stern',
      act: 2,
      to: 'joba',
      fallback: 'dola',
      pointsTo: ['bablu', 'kamrul'],
      text: `Deck passengers at the lower-deck stern are muttering that during the blackout a boat with no lights bumped alongside for a few minutes, and someone from the crew with a torch kept sending everyone forward: "Engine trouble, go back to your mats."`,
    },
    {
      id: 'c2-tea',
      act: 2,
      to: 'laila',
      fallback: 'public',
      pointsTo: ['laila', 'tahmina', 'mizan', 'dola'],
      text: `The dregs of Rafiq's bedtime tea are gritty with crushed tablet: several. By his one-a-night count, with tonight's still to take, his own strip of sleeping tablets should have seven left. It has four. Beside it, an unlabelled strip of a stronger kind, untouched. His cabin was open to visitors from dinner until he bolted it at about 12:35.`,
    },
    {
      id: 'c2-creak',
      act: 2,
      to: 'dola',
      pointsTo: ['kamrul', 'jalal'],
      text: `Your night-mode footage from the open top deck, a few steps from the verandah gate. The picture is black; the sound is there. 1:07: a metal creak; the gate, or the wing ladder, in this fog you can't tell. 1:08: something soft, too low to make out; then an old man's voice asking something, the words lost. 1:09: a thud, and a splash. 1:11: the creak again. 1:12: more creaking, fainter, the same sound or not, you can't say. Under it all, the deck passengers shouting below; no footsteps you can pick out.`,
    },
    {
      id: 'c2-text',
      act: 2,
      to: 'imran',
      fallback: 'tahmina',
      pointsTo: ['jalal'],
      text: `A text from Rafiq Sarkar to Imran Hossain, the reporter in Cabin 8, sent at 11:52 pm and unread until now: "Bring your recorder at six. I'll tell you who sent the Kajol Rekha out that night, and who swore otherwise afterwards. You of all people should hear it."`,
    },
    {
      id: 'c2-stall',
      act: 2,
      to: 'joba',
      fallback: 'kamrul',
      pointsTo: ['jalal'],
      text: `You were at the tea stall at 1:20 when the master came down without his cap, hands wet with fog, and said to nobody: "I heard her. I heard Rokeya call him." It meant nothing then. Now everyone is saying Rokeya.`,
    },

    // ---------------------------------------------------------------- act 3
    {
      id: 'c3-tea-book',
      act: 3,
      to: 'joba',
      fallback: 'jalal',
      key: true,
      pointsTo: ['mizan', 'joba'],
      text: `Joba Khala's order book: "12:28. VIP 1. Milk tea, no sugar." She made it, and her stall boy, Polash, carried it to the foot of the top-deck stairs. Polash says Mizan took the cup from him there and carried it up.`,
    },
    {
      id: 'c3-keys',
      act: 3,
      to: 'kamrul',
      key: true,
      pointsTo: ['mizan', 'tahmina'],
      text: `The master's mate has shown you the register in the master's office. The spare key ring, which opens the verandah gate, was signed out at Sadarghat, 8:05 pm, to "H.O.", head office, as on every trip Mr Sarkar makes. The mate says both Mizan sir and Tahmina madam have signed for it before. Tonight's signature is a scrawl. The ring has not come back.`,
    },
    {
      id: 'c3-greaser',
      act: 3,
      to: 'public',
      key: true,
      pointsTo: ['mizan'],
      text: `Rubel, the fourteen-year-old greaser, was asleep behind the generator when the lights died, and woke a minute or two later in the dark. He says the engine room was empty until Mizan came down the ladder at about 1:13, out of breath, and sat on the toolbox to wait. Bablu came in a minute later.`,
    },
    {
      id: 'c3-wing',
      act: 3,
      to: 'public',
      pointsTo: ['jalal'],
      text: `Sobhan, the helmsman: the master was not on the bridge during the blackout. He went out onto the starboard wing at 1:06 and came back in at 1:13. And Kamrul has just found the master's cap wedged under the slatted bench at the foot of the wing ladder.`,
    },
    {
      id: 'c3-page',
      act: 3,
      to: 'tahmina',
      pointsTo: ['mizan', 'tahmina'],
      text: `The papers from your father's pocket: page two of the speech in your handbag. Most of the ink has run. You can read: "...the fund for your families... not one taka since 2010... receipts with thumbprints... head office... someone close to me... tomorrow, in front of you, the one responsible will..."`,
    },
    {
      id: 'c3-footage',
      act: 3,
      to: 'dola',
      pointsTo: ['tahmina', 'kamrul', 'mizan'],
      text: `You've finally watched the rest of the file you left running on the rail. 1:19: Tahmina steps onto the verandah, goes in through her father's open door, and comes out holding folded papers, back into VIP 2. Kamrul says that at 1:25 she was knocking on her father's door as if just woken. And on headphones, the 1:07 and 1:11 creaks are right beside you, at the gate. The fainter 1:12 creaks come from further forward.`,
    },
  ],

  solution: {
    killer: 'mizan',
    how:
      `Mizan knew the lights would go out at 1:05, because he takes a cut of Bablu's gold runs. He took Bablu's spanner at 12:15 and put three of Rafiq's own sleeping tablets into his 12:28 tea. In the blackout he opened the verandah gate with the head-office spare key ring, whispered "Rofu" at Rafiq's verandah door, struck him from behind as he stepped out, and tipped him over the rail. He relocked the gate and reached the engine room at 1:13, then claimed he had been there since 1:06.`,
    why:
      `Since 2010 Mizan had stolen most of the compensation Rafiq paid to the families of the Kajol Rekha's dead, forging their receipts. A widow's letter made Rafiq check. At 11:45 tonight he told Mizan he would confess it all at the memorial in the morning, and hand him to the police.`,
    reveal: [
      `Rafiq Sarkar was killed by Mizanur Haque, the clerk he made into his right hand. The ruined second page from Rafiq's pocket says why: the fund for the Kajol Rekha families had paid "not one taka since 2010", and in the morning "the one responsible" was going to answer for it. That was Mizan, who had run the fund for sixteen years.`,
      `Mizan knew the lights would go out at five past one. The engines were stopped by hand so a boat with no lights could take a package of gold off the stern, and Mizan takes forty percent of every run. At 12:15 he went down to check the time and took Bablu's heaviest spanner off its hook.`,
      `At 12:28 he took Rafiq's tea from Joba Khala's stall boy and crushed in three of Rafiq's own tablets, pocketed from the bedside at 11:45. Then he left it on the shelf outside the door, where anyone might have touched it. Rafiq's strip was three short; the doctor's stronger strip was never opened.`,
      `At 1:07 Mizan opened the verandah gate with the spare key ring that head office signs out every trip. Dola's microphone caught it, and its relocking at 1:11, right beside her. Tahmina had her own door and needed no key.`,
      `At Rafiq's verandah door he whispered the one word that would make a drugged, grieving man open it: Rofu. Mizan had heard Rokeya say it at the office years ago, and heard Rafiq say it again tonight in Dola's interview. Rafiq opened the door saying "Ke? Rokeya?", and Mizan hit him from behind and put him over the rail.`,
      `He went down the dark stairs, past a frightened singer Dola had paid to fake a ghost, and into the engine room at 1:13, where the greaser boy saw him arrive. When Bablu came back from the stern at 1:14, Mizan told him he had been waiting since the lights went out. Bablu backed him to protect the gold.`,
      `The others lied for their own reasons. Tahmina took her father's speech at 1:19 because it confessed the Kajol Rekha and named her scrap deal. Jalal froze on the wing, climbed down to an empty verandah when it was over (the faint creaks at 1:12), and lost his cap there, and said nothing because he had lied about this river once before.`,
      `One more thing. The nishi, they say, never calls more than twice, and someone always sends it. At ten past four, alone at the rail, Mizan heard his own name called from the water, twice, in Rafiq's voice, and didn't answer. The fishermen who brought Rafiq back were gone by dawn, and nobody on the Megher Rani ever learned the name of their boat.`,
    ],
  },

  detectiveRole: {
    name: 'The Deck Passenger',
    brief: `You bought a three-hundred-taka deck ticket and a mat by the stairs, and you have seen everyone go up and down all night. You have no secrets. Work out who was where between 1:05 and 1:17, who knew the name the voice called, and who could have got onto that verandah. Ask to see people's clues, notice whose story changes, and accuse whoever you think did it.`,
  },
};

export default story;
