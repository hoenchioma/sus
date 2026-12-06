import type { Story } from '../story';

const story: Story = {
  id: 'zamindar-will',
  title: 'Hilsa for the Ghost',
  tagline: 'Every flood night, the family leaves the best piece of fish out for the ghost. Tonight, the ghost came for the master.',
  tone: 'spooky-comedic',
  setting:
    "Chhayaganj Rajbari, a crumbling zamindar's mansion in the river country of eastern Bengal, on a flood night in the rainy month of Srabon, 1945",
  minPlayers: 6,
  maxPlayers: 10,

  intro:
    `Chhayaganj, in the river country of eastern Bengal. It is the rainy month of Srabon, 1945, and it has rained for nine days. This afternoon the river came over its bank, through the mango orchard and in at the front door of the rajbari, the zamindar's great house. The ground floor is under brown water to the knee. Ledgers float in the estate office. Frogs sit on the stairs.

Upstairs, by lantern-light, the family has gathered anyway. Rai Bahadur Haranath Roychowdhury, seventy-six, master of Chhayaganj, summoned them by telegram to hear his new will. It is his twelfth. Two years ago he pretended to die for an afternoon, to see who would cry. Nobody did.

This will, he announced at dinner over a plate of boiled papaya, tells the truth about every person in the house. He would read it aloud at midnight.

The house has a ghost. The Boro-karta, the old master, drowned downstairs in the flood of 1905. On flood nights he walks the drowned rooms and calls people by name. He is a proper mechho bhoot, a fish-ghost, and he expects to be fed. So the best of tonight's hilsa has been left out for him, as always.

At twenty to twelve, Haranath took his lantern and went down to fetch the will.`,

  victim: {
    name: 'Rai Bahadur Haranath Roychowdhury',
    description:
      'Zamindar (landlord) of Chhayaganj, 76: vain, stingy and theatrical, in a white kurta, on a strict no-fish diet. Found face down in knee-deep water in his own flooded estate office at five past midnight, with the safe open and his will gone.',
  },

  characters: [
    // ---------------------------------------------------------------- core
    {
      id: 'thakurma',
      name: 'Thakurma (Nayantara Debi)',
      role: "The elder master's widow, and the house's expert on its ghost",
      pronouns: 'she/her',
      core: true,
      killer: true,
      costume: 'A plain white widow’s sari with no border, the end over your head, prayer beads always in your hand, and a silver betel box',
      publicBio:
        'Nayantara Debi, 81, called Thakurma (Grandmother) by everyone, including people nearly as old as she is. She is the widow of Shibnath, the elder master, who drowned downstairs in the flood of 1905, and she will tell you his ghost, the Boro-karta, still walks the drowned rooms. She has feuded with Haranath for forty years over the mango orchard, the pond and the stuffed tiger. She dresses in widow’s white, is never without her prayer beads, and chews her betel with sweet scented zarda tobacco.',
      backstory:
        `You were married young to Shibnath Roychowdhury, master of Chhayaganj: a man who drank his breakfast, gambled your dowry, and on flood nights locked you out on the roof "to keep the ghosts company". On the flood night of 1905 he went down to the strongroom, drunk, to count the last of your wedding silver. He slipped, struck his head on the safe and called your name. You stood on the stairs with your lantern and watched until he was quiet. Then you looked up and saw Haranath on the landing. He said nothing, ever, and became master.

For forty years you two have fought about mangoes and kept one silence. In 1906 you began leaving fish out for your husband's ghost, and eating the tail yourself. In 1925 you met Haranath at the meat-safe, fingers in the gravy. Since then you take the tail at a quarter past ten; he takes the belly at a quarter to eleven.

A fortnight ago he wrote: "Boudi, I will not go to the burning ghat with my mouth shut. On the flood night I'll say it all. Forgive me." Ten days ago you sent twenty old Victoria silver rupees, wrapped in a strip torn from your own sari end, to a Calcutta holy woman, to come and prophesy that the water would take the master. If Bhairavi Ma is here, she doesn't know it was you.

You are the authority on this house's ghost and its sins, and enjoy both.`,
      killerTruth:
        `The will's last page doesn't name you: he meant to say the name aloud. So at ten you took the third thorn-apple from the shrine, split it behind the lamp, and ground the seeds in your brass betel mortar. At 10:15, your usual hour, you stirred them into the gravy round the belly, whispering to Shibnath, "Not tonight." Someone came up close behind you, gasped and fled. You didn't turn round. You finished, set the lid back, and left the tail. At 10:45 he ate. From eleven you sat in his chair. A little after half past twelve you slipped the leftover seeds, twisted in paper, into Purohit-moshai's shawl on the shrine peg.

Lies: from ten to half past you were praying in the shrine. If that breaks, you were on the front veranda talking to your husband. Thorn-apple? Widows keep the leaves for their knees. Fish? Never; if the tail is proved, a scream frightened you off. The 1905 lantern was Purohit-moshai's. Hired Bhairavi Ma? Only to scare him out of reading. Blame the priest, Hemangini or Khuku.`,
      secrets: [
        { id: 'thakurma-killer', text: 'You poisoned Haranath: thorn-apple seeds in the belly of the ghost’s fish.', weight: 3 },
        { id: 'thakurma-1905', text: 'In 1905 you watched your husband drown and did nothing to save him.', weight: 3 },
        { id: 'thakurma-fish', text: 'You have eaten the tail from the ghost’s bowl every flood night for forty years.', weight: 2 },
        { id: 'thakurma-hire', text: 'You paid a "holy woman" to come and foretell Haranath’s death.', weight: 2 },
      ],
      goals: [
        { id: 'thakurma-scapegoat', text: 'At the end, get at least two players to accuse Purohit-moshai, Hemangini or Khuku.', points: 3 },
        { id: 'thakurma-witness', text: 'Find out exactly what anyone saw on the back veranda tonight, without seeming to care.', points: 2 },
        { id: 'thakurma-ghost', text: 'Get three different people to say aloud that the Boro-karta may have taken his brother.', points: 1 },
      ],
      knows: [
        'Mejda has not met your eye since 1943, when Champa, the estate elephant, was suddenly "sent to a temple in Puri for her old age". Postcards from Champa arrive monthly. Elephants cannot write.',
        'Purohit-moshai polishes the silver throne of the household god every single night. Silver does not need that much polishing. Tin does.',
        'Khuku hides copies of a Calcutta weekly called The Whip under the rice sacks, and laughs at it alone.',
        'At dinner Haranath said the will had "a page for every one of you". He looked at Khuku when he said "surprised".',
      ],
    },
    {
      id: 'mejda',
      name: 'Mejda (Bhabatosh Roychowdhury)',
      role: "Haranath's son, a Calcutta gentleman of large plans and small results",
      pronouns: 'he/him',
      core: true,
      costume: 'A crumpled white silk kurta, gold-rimmed spectacles, a racing paper in your pocket and a black umbrella you never put down, indoors or out',
      publicBio:
        'Bhabatosh, 52, Haranath’s only surviving son, called Mejda (second elder brother) by everyone, his own father included. He lives in Calcutta on an allowance and a series of companies: the Bengal Umbrella Syndicate, a gramophone shop, a goat dairy. He wears a white silk kurta and carries a black umbrella everywhere. At dinner his father promised a page in the will "that will make Mejda eat his words". At 11:50 Mejda went down to help his father carry the ledgers, and came back alone at 11:58.',
      backstory:
        `Money comes to you by allowance and leaves by syndicate. In 1943 the bookmakers at the Calcutta racecourse wanted four thousand rupees by Friday, so you sold Champa, the estate elephant, to a travelling circus and told everyone she had retired to a temple in Puri. A temple clerk sends Father a postcard "from Champa" every month, at a rupee a card.

Tonight at 9:50 you lured Purohit-moshai into your dressing room for twenty-nine, a Bengali card game, at an anna a point. You kept the score in pencil on the back of your racing paper. By 10:50 he owed you three rupees four annas and made you swear to tell nobody: a priest gambling in the holy month.

At 11:50 you went down to help Father. He was face down in the water. You poked him with your umbrella. "Baba, not again." He didn't sit up. The will floated by his hand. Page three said: "To my son Bhabatosh I leave the elephant Champa, whom he will find at the Great Eastern Circus, Barrackpore, where he sold her." You tore it out and ate it. Then a voice above you called "Haro!" in your dead mother's voice. You dropped the umbrella, ran up, stuffed the will into the jaws of the stuffed tiger on the landing, and told everyone Father had sent you away.

Mejda is affable, evasive, and always just about to explain.`,
      secrets: [
        { id: 'mejda-found', text: 'You found Father already dead at 11:50, took the will, hid it in the tiger, and said he was alive.', weight: 3 },
        { id: 'mejda-elephant', text: 'You sold Champa the elephant to a circus in 1943 to pay racing debts.', weight: 2 },
        { id: 'mejda-cards', text: 'From 9:50 to 10:50 you were playing cards for money with the family priest.', weight: 1 },
        { id: 'mejda-page', text: 'You ate page three of the will.', weight: 1 },
      ],
      goals: [
        { id: 'mejda-page3', text: 'Make sure nobody learns what page three of the will said.', points: 2 },
        { id: 'mejda-deflect', text: 'Make sure someone other than you is the most suspected person by the end of act 2.', points: 2 },
        { id: 'mejda-clear', text: 'Before the accusation, clear an innocent person of the murder with facts the room accepts.', points: 2 },
      ],
      knows: [
        'Nayeb-moshai left the drawing room at about 11:15, clutching his stomach. He was not back when you went down at 11:50.',
        'Thakurma and Father have not exchanged a civil word in forty years, yet she is the only person he lets sit in his chair.',
        'Your wife cannot cook. In twenty-two years of marriage you have never seen her boil an egg. Tonight’s fish was suspiciously good.',
        'The household god’s silver throne had a dent you put in it as a boy. Since last winter, it hasn’t.',
      ],
    },
    {
      id: 'mejobou',
      name: 'Hemangini Roychowdhury',
      role: "Mejda's wife, a Calcutta lady exiled to the mud, who served tonight's fish",
      pronouns: 'she/her',
      core: true,
      costume: 'A Dhaka jamdani sari with a red border, too much gold, vermilion in the parting of your hair, and a lace handkerchief held to your nose against the damp',
      publicBio:
        'Hemangini, 44, Mejda’s wife (the household calls her Mejo-bou, the second son’s wife): a Calcutta lady who lets everyone know it. Electric light, the cinema, a telephone in her building. The cook went home before the river rose, so Hemangini cooked tonight’s dinner herself: khichuri, fried hilsa and hilsa in mustard sauce. It was, everyone agreed, astonishingly good. At 9:45 she set out the ghost’s bowl. She says she saw the ghost tonight.',
      backstory:
        `You married into the Roychowdhurys at twenty-two because they had a rajbari and a Rai Bahadur. Then you discovered that the rajbari leaked and the title had been bought with a donation to a war fund. Calcutta saved you: above all, the pictures. You have seen every film in Calcutta twice.

This spring you sent your photographs to Moonlight Talkies in Tollygunge, the film district. They wrote back: a screen test next month, for the part of a wicked sister-in-law. You gave the rajbari as your address so Mejda wouldn't see the letter. Your father-in-law did. At dinner he smiled at you and said, "Some of us will soon be seen by all of Bengal, at four annas a seat."

After dinner you lay on your bed with a film magazine. You cannot cook. Tonight's fish was cooked by the boatman's wife, in the boathouse, for two rupees, and carried up under a cloth.

At 10:15 you walked along the dark back veranda from the stairs to check the meat-safe was latched against the cat. At the far end, a white figure stood at the meat-safe, whispering. You got within three steps. It didn't turn. You ran. At 11:45 you slipped up to the little stair-room on the roof, sandalwood paste on your face, to rehearse your screen-test speech by lantern-light.

Hemangini never asks for sympathy. She arranges to receive it.`,
      secrets: [
        { id: 'mejobou-film', text: 'You have a screen test at a Calcutta film studio next month. Mejda knows nothing.', weight: 2 },
        { id: 'mejobou-roof', text: 'The white face at the roof window at 11:45 was you, in sandalwood paste, rehearsing.', weight: 1 },
        { id: 'mejobou-cook', text: 'You didn’t cook the fish. The boatman’s wife did, for two rupees.', weight: 1 },
      ],
      goals: [
        { id: 'mejobou-mejda', text: 'Keep the screen test secret from Mejda.', points: 2 },
        { id: 'mejobou-ghost', text: 'Make the room take your ghost sighting seriously, and find out what you really saw.', points: 2 },
        { id: 'mejobou-praise', text: 'Get three different people to praise your cooking.', points: 1 },
      ],
      knows: [
        'At 10:15, on the back veranda, you saw a white figure at the meat-safe, whispering. You ran. You assumed it was the Boro-karta.',
        'Before dinner, through a door, you heard your father-in-law tell Khuku: "At midnight you’ll find out what I really think of you."',
        'Purohit-moshai wears a white shawl over his head whenever it rains, and it has rained for nine days.',
        'Mejda lost a great deal of money in 1943. He said it was the war. He also stopped mentioning the elephant.',
      ],
    },
    {
      id: 'purohit',
      name: 'Purohit-moshai (Panchanan Bhattacharya)',
      role: 'The family priest, who has served the household gods since he was a boy',
      pronouns: 'he/him',
      core: true,
      costume: 'A white dhoti, a white cotton shawl over your head, the sacred thread across your chest, sandalwood on your forehead, prayer beads in your hand',
      publicBio:
        'Panchanan Bhattacharya, 62, Purohit-moshai: the family priest, as his father was before him. He has lived in the room beside the shrine since he was a boy, and was in the house on the flood night of 1905. He wears a white shawl over his head in the rain, tells his prayer beads constantly, chews his betel with sweet zarda, like Thakurma, and is paid five rupees a month to keep the Boro-karta at peace. At 9:45 tonight he chanted a blessing over the ghost’s bowl.',
      backstory:
        `You were born in the priest's room beside the shrine and expect to die there. Your father served the household gods; at twenty-two you were his apprentice, and at forty you were him.

Since 1941 you have been selling the household silver to a dealer in Calcutta, piece by piece: the lamp stand, the conch holder, and last winter the little silver throne of Gobinda, the household Krishna. Each was replaced with a plated copy that you polish every night so nobody looks closely. The money went on cards. You are a terrible card player who believes he is a brilliant one.

You also draw five rupees a month from the estate for the rites that keep the Boro-karta at peace. You have not performed them since 1931. The ghost has been no worse.

Tonight at 9:50 Mejda invited you to his dressing room for twenty-nine. By 10:50 you owed him three rupees four annas. You made him swear to tell nobody: a priest gambling in Srabon, the holy month, would never be hired again.

In 1905 you were asleep in the shrine. You remember a shout from below, and next morning your father saying, "You heard nothing."

You speak in long, solemn sentences, which gives you time to think of the next lie.`,
      secrets: [
        { id: 'purohit-silver', text: 'You have sold the household silver and replaced it with plated copies.', weight: 3 },
        { id: 'purohit-rites', text: 'You’ve been paid for ghost-calming rites you haven’t performed since 1931.', weight: 2 },
        { id: 'purohit-cards', text: 'From 9:50 to 10:50 you were gambling at cards with Mejda.', weight: 1 },
      ],
      goals: [
        { id: 'purohit-shrine', text: 'Keep anyone from examining the shrine silver closely.', points: 2 },
        { id: 'purohit-blame', text: 'Make sure suspicion about the evening’s worship lands on someone other than you.', points: 2 },
        { id: 'purohit-winback', text: 'Win back your three rupees four annas from anyone, by any wager.', points: 1 },
      ],
      knows: [
        'Khuku cleared the shrine at 9:30 and put the three thorn-apples on the shelf by the lamp.',
        'After the worship, Thakurma stayed in the shrine with her prayer beads. She always does.',
        'Haranath asked you last week how a man confesses in a will without the lawyers striking it out. You said, "Write it plainly." He laughed.',
        'In forty years of flood nights the ghost’s bowl has always been empty by morning. You have never asked who empties it.',
      ],
    },
    {
      id: 'nayeb',
      name: 'Nayeb-moshai (Jogesh Sarkar)',
      role: 'The estate manager, keeper of the rents and the ledgers',
      pronouns: 'he/him',
      core: true,
      costume: 'A short dhoti, a buttoned black coat, spectacles on a string, an ink-stained finger and a ledger under your arm',
      publicBio:
        'Jogesh Sarkar, 58, Nayeb-moshai (the manager): collector of rents, keeper of the ledgers and of the estate keys, as his father was in 1905. Haranath ordered him to bring the account books up from the flooded office for the will reading. He left the drawing room at about 11:15 holding his stomach and came back at 11:52 looking worse.',
      backstory:
        `You have kept the Chhayaganj accounts for thirty years in a fine copperplate hand. In 1943, the famine year, tenants on the river side of the estate were boiling grass. You let forty-one families off their rent and made the books balance anyway, with invented figures and quiet sales of timber from the estate's forest. There are two ledgers: the true one, and the fair copy, which is beautiful and false. You spent this evening, from dinner until eleven, in your little office upstairs beside the shrine, finishing the copy.

The master demanded the ledgers at midnight. At 11:15 you left the drawing room, took the boat across the flooded courtyard, unlocked the padlock on the office's river door, and slipped in to swap the true ledger for the copy.

At 11:40 you heard the master coming down the main stairs, singing a hymn to Kali off-key and laughing. You put out your lantern and pushed off. From the doorway you heard him say, "Dada? Wait for me, Dada. The water's warm." Then a splash. Then nothing. You told yourself he was playing dead again. You rowed back, came up the servants' stair dripping, and returned at 11:52, the true ledger buttoned inside your coat.

Nobody in this house has ever heard Nayeb-moshai raise his voice, or noticed how much he gives away.`,
      secrets: [
        { id: 'nayeb-splash', text: 'You heard the master laugh, call to his dead brother, and fall. You rowed away.', weight: 3 },
        { id: 'nayeb-rents', text: 'Since 1943 you have forgiven forty-one families’ rent and forged the ledgers to hide it.', weight: 2 },
        { id: 'nayeb-ledger', text: 'The true ledger is buttoned inside your coat right now.', weight: 1 },
      ],
      goals: [
        { id: 'nayeb-will', text: 'Find out who took the will from the office.', points: 2 },
        { id: 'nayeb-ledger-gone', text: 'Get rid of the true ledger without anyone reading it.', points: 2 },
        { id: 'nayeb-company', text: 'Get at least one other person to admit they went downstairs tonight.', points: 1 },
      ],
      knows: [
        'At 11:10 the master called you "Dada" and asked whether the water was cold. In thirty years he has called you nothing but "Jogesh" and "thief".',
        'Rowing back at about 11:45, you saw a white face at the window of the little stair-room on the roof. No body under it. You rowed faster.',
        'Letters from a Calcutta moneylender come here for Mejda, marked URGENT.',
        'Khuku has quietly run this estate for ten years. The tenants call her Rani-ma.',
      ],
    },
    {
      id: 'khuku',
      name: 'Khuku (Sudhamoyee Chakraborty)',
      role: "Haranath's daughter, who runs the house and despairs of it",
      pronouns: 'she/her',
      core: true,
      costume: 'A crisp cotton sari with a red border, a ring of keys at your waist, spectacles pushed up into your hair, a pencil behind your ear',
      publicBio:
        'Sudhamoyee, 46, Haranath’s daughter, still Khuku (little girl) to him. She runs the house, the servants, the kitchen accounts and her father’s diet: no fish, no sweets, no salt, by order of his Calcutta doctor. She cleared the shrine after the worship. At 12:05, uneasy at the quiet, she took a lantern downstairs and found him.',
      backstory:
        `Your father never forgave you for being a daughter, and you never forgave him for being right about everything else. For ten years you have run Chhayaganj in all but name, down to shutting the office safe every evening, while Mejda ran up debts in Calcutta.

Since 1942 you have also written "The Zamindar of Kankalpur", a comic serial in The Whip, a Calcutta weekly, under the name Shrimati Kakatua: Mrs Cockatoo. It is a thinly disguised portrait of this family, and half of Bengal reads it. The money is in a Post Office account in your own name. Your husband, Nibaran, appears in it as Pantu the Professional Son-in-Law. Last month Father found a copy under the rice sacks, read three instalments and laughed until he coughed.

You also know Father's other secret. Last Srabon you found mustard on his pillow: he is the ghost who eats the fish. Since then you have checked the ghost's bowl at 10:50 every flood night, and every time it was bare: Father takes the belly, and someone, or something, takes the tail. You said nothing. He is old, and it is his only pleasure.

At seven tonight he told you: "You'll be surprised at midnight, Khuku. Pleasantly, for once." You have no idea what he meant.

You take notes on everyone, and nobody has surprised you since 1931.`,
      secrets: [
        { id: 'khuku-whip', text: 'You are Shrimati Kakatua, author of the scandalous serial about this family.', weight: 3 },
        { id: 'khuku-fish', text: 'You knew Father ate the ghost’s fish every flood night, and let him.', weight: 2 },
        { id: 'khuku-account', text: 'You have three thousand rupees of your own that no one in the family knows about.', weight: 1 },
      ],
      goals: [
        { id: 'khuku-pen', text: 'Keep your pen name secret.', points: 3 },
        { id: 'khuku-material', text: 'Collect material for next week’s instalment: get two different people to tell you a secret about someone else.', points: 2 },
        { id: 'khuku-timeline', text: 'Write down where every person says they were tonight, and catch one lie.', points: 1 },
      ],
      knows: [
        'Nayeb-moshai keeps two ledgers, a fat one and a thin one. You have seen both and asked about neither.',
        'At 8:15 the boatman’s wife came up the back steps with a covered pot, and went down again with two rupees.',
        'Purohit-moshai owes money to half the card players in the district.',
        'Father has been writing in a locked notebook every night for a month. He said, "Confession is cheaper than a lawyer."',
      ],
    },

    // ---------------------------------------------------------------- optional, in order
    {
      id: 'jamai',
      name: 'Jamai-babu (Nibaran Chakraborty)',
      role: "Khuku's husband: a live-in son-in-law and unpublished detective novelist",
      pronouns: 'he/him',
      core: false,
      costume: 'A checked dressing-gown over your dhoti, a pipe you cannot keep lit, a magnifying glass on a string round your neck',
      publicBio:
        'Nibaran Chakraborty, 54, Jamai-babu (son-in-law): Khuku’s husband, who moved into her father’s house when they married in 1920 and has been fed magnificently and insulted daily ever since. A ghar-jamai, a son-in-law who lives with his wife’s family, is a stock joke in Bengal, and he knows it. His midnight raids on the larder are another family joke. He has written eleven detective novels starring Inspector Hukka Haldar, and published none. He means to solve this case before the police can cross the river.',
      backstory:
        `Eleven novels, eleven rejection letters, all kept in a biscuit tin. You have lived here twenty-five years on your father-in-law's rice and your wife's patience, and grown round on both.

For three years you have read a serial in The Whip called "The Zamindar of Kankalpur", and in it is a character called Pantu the Professional Son-in-Law, who is obviously you. You have written nine furious letters to the editor, unsigned, in disguised handwriting. You have no idea who the author is. It is driving you mad.

Tonight at 10:45 you crept along the back veranda to the meat-safe for a piece of fried hilsa, and found the ghost already there, eating fish from the ghost's bowl with its fingers. It had your father-in-law's face. You fled and lay under your blanket until eleven. You have since worked out, slowly, that it was your father-in-law.

Jamai-babu is pompous and kind, and much less stupid than everyone assumes.`,
      secrets: [
        { id: 'jamai-letters', text: 'You have sent nine furious anonymous letters to The Whip about the son-in-law in its serial.', weight: 2 },
        { id: 'jamai-raid', text: 'At 10:45 you were raiding the meat-safe, and saw Haranath eating the ghost’s fish.', weight: 1 },
      ],
      goals: [
        { id: 'jamai-author', text: 'Find out who writes "The Zamindar of Kankalpur".', points: 2 },
        { id: 'jamai-time', text: 'Establish, to the room’s satisfaction, the exact time Haranath swallowed what killed him.', points: 2 },
        { id: 'jamai-detective', text: 'Get at least three people to call you "Detective".', points: 1 },
      ],
      knows: [
        'Mejda once took his umbrella into the bath. He would never leave it behind willingly.',
        'Your wife has a Post Office passbook in her sewing basket. You have never asked about it.',
        'Hemangini has been practising speeches in front of the mirror, in a voice that isn’t hers.',
        'At about 12:04, just before the scream, you heard someone splashing about in the flooded dance hall, then wet feet on the back stair.',
      ],
    },
    {
      id: 'bhairavi',
      name: 'Bhairavi Ma',
      role: 'A holy woman hired to banish the household ghost',
      pronouns: 'she/her',
      core: false,
      costume: 'A red sari, loose wild hair, vermilion smeared on your forehead, a trident and a coconut-shell begging bowl, and underneath it all, sensible Calcutta sandals',
      publicBio:
        'Bhairavi Ma, a holy woman, arrived by boat this afternoon, summoned, she says, by the spirits to rid Chhayaganj of the Boro-karta. At eight o’clock on the roof she burned mustard seeds, rang a bell, rolled her eyes and announced: "The water will take the master of this house before the will is read." It did.',
      backstory:
        `Your name is Bela Dey. Until 1942 you were a telephone operator at the Calcutta exchange; then the Japanese bombed the docks, your office closed, and you found that holy women earn more than operators. You do prophecies, exorcisms and good-luck charms, mostly for shopkeepers.

Ten days ago an envelope came to your lodgings in Kidderpore with no name inside. In it were twenty silver rupees with Queen Victoria's head on them, wrapped in a strip of plain white cotton that smelled of camphor, and a letter in careful capitals: which boat to take, which day to arrive, and the exact words to say on the roof. You assumed it was a family joke at the old man's expense. You kept the cloth.

Now the master is dead, exactly as you foretold, and everyone in this house looks at you as either a saint or a murderer.

In public Bhairavi Ma rolls her eyes and rings her bell. In private she is a sharp Calcutta girl who wants to get home alive.`,
      secrets: [
        { id: 'bhairavi-fraud', text: 'You are Bela Dey, a former telephone operator, and no holy woman at all.', weight: 2 },
        { id: 'bhairavi-hired', text: 'Someone paid you anonymously to come and to prophesy those exact words.', weight: 2 },
      ],
      goals: [
        { id: 'bhairavi-who', text: 'Find out who hired you.', points: 3 },
        { id: 'bhairavi-fee', text: 'Get someone to ask you to bless or exorcise something tonight.', points: 1 },
        { id: 'bhairavi-fear', text: 'Make at least one person genuinely afraid of the ghost.', points: 1 },
      ],
      knows: [
        'At 11:45, smoking a bidi on the roof, you saw a white face at the window of the little stair-room. No body. Then it sneezed.',
        'During your rite at eight, Mejda asked you quietly whether the spirits could find a lost elephant.',
        'The silver incense dish in the shrine has a little copper showing at the rim.',
      ],
    },
    {
      id: 'montu',
      name: 'Montu (Arun Roychowdhury)',
      role: "Mejda's son, a Calcutta college student on his fourth try at the B.A.",
      pronouns: 'he/him',
      core: false,
      costume: 'Trousers instead of a dhoti, a shirt with an American army badge, hair oiled flat, a cigarette tin, sunglasses at night',
      publicBio:
        'Arun, 21, Montu to the family: Mejda and Hemangini’s only son, studying for his B.A. in Calcutta. He says "okay" like the American soldiers and has opinions about jazz. His grandfather adored him and said so in front of everybody else, which everybody else remembers.',
      backstory:
        `You failed your B.A. in 1943, again in 1944, and stopped enrolling. The fees your father sends now pay for a better education: buying American cigarettes, nylon stockings and tinned peaches from soldiers' stores in Calcutta and selling them in district towns at three times the price. It's the black market. If the police catch you, it's prison.

This afternoon you brought a crate up by boat and hid it on the old stage in the flooded dance hall downstairs. At 11:55 you crept down the servants' stair and waded in waist-deep to lift it higher. You were back up by 12:03, soaked, just before Khuku screamed.

Two Srabons ago you caught Grandfather at the meat-safe late at night, mustard on his chin, eating the ghost's fish. He gave you five rupees to forget it, and said something about the tail that you didn't understand. You never told anyone. You liked him for it.

Grandfather said you could talk your way out of your own funeral. Tonight he gets to find out.`,
      secrets: [
        { id: 'montu-black', text: 'You sell black-market American goods. A crate is hidden in the flooded dance hall.', weight: 2 },
        { id: 'montu-college', text: 'You haven’t been enrolled at college for two years.', weight: 2 },
        { id: 'montu-bribe', text: 'Grandfather paid you to keep quiet about him eating the ghost’s fish.', weight: 1 },
      ],
      goals: [
        { id: 'montu-crate', text: 'Get someone to help you move "some books" from the dance hall at dawn, without asking what’s in them.', points: 2 },
        { id: 'montu-sell', text: 'Sell something (cigarettes, stockings, peaches) to someone tonight.', points: 1 },
        { id: 'montu-who', text: 'Find out who was on the back stairs before you.', points: 1 },
      ],
      knows: [
        'Grandfather ate the ghost’s fish. You caught him two Srabons ago; five rupees bought your silence.',
        'Purohit-moshai asked you last month whether you could get him a price on "some old silver" in Calcutta.',
        'Last week Grandfather told you, "Your father’s elephant sends her love," and laughed for a full minute.',
      ],
    },
    {
      id: 'doctor',
      name: 'Dr. Ghosal (Sabitri Ghosal)',
      role: "Haranath's physician, a lady doctor from Calcutta",
      pronouns: 'she/her',
      core: false,
      costume: 'A blue cotton sari worn the modern way, a wristwatch, short hair pinned flat, a stethoscope in a leather bag',
      publicBio:
        'Dr. Sabitri Ghosal, 33, one of a handful of women doctors in Calcutta, and Haranath’s physician for the past year. It was she who forbade him fish, sweets and salt, and who told the family this spring that his heart would give him a few months. She came out on the steamer for the will reading at his particular request, and has been treated all evening as something between a servant and a circus act.',
      backstory:
        `You trained at the medical school against the wishes of every relative you have, and you still earn less than the men who failed beside you. So when a rich old zamindar offered a fee, you took it.

Here is what the family doesn't know. This spring Haranath had indigestion and a fine, strong heart. He paid you two hundred rupees to tell everyone he had a few months to live. He wanted to see how nicely they would treat a dying man. They treated him exactly as before.

Tonight's fee was a hundred more. After reading his will he meant to clutch his chest and fall, and you were to declare him dead and stand back while he listened to what they said about him. Then he would sit up. When Khuku screamed at 12:05, you honestly thought for a second that the show had started early.

It hadn't. And he did not look like a sound man who had simply drowned.

You came to be correct, and you will be, even if it costs you the fee.`,
      secrets: [
        { id: 'doctor-prognosis', text: 'Haranath was never dying. He paid you to say so.', weight: 2 },
        { id: 'doctor-stunt', text: 'You were hired to help him fake his death tonight, after the reading.', weight: 2 },
      ],
      goals: [
        { id: 'doctor-when', text: 'Be the first to say correctly when Haranath was poisoned.', points: 2 },
        { id: 'doctor-final', text: 'Get the family to agree that a doctor’s word, even a woman doctor’s, settles the cause of death.', points: 1 },
        { id: 'doctor-surprise', text: 'Find out who else Haranath meant to surprise tonight.', points: 1 },
      ],
      knows: [
        'When you took his pulse before dinner at 8:30, Haranath was perfectly himself: pupils normal, rude to you as usual.',
        'Hemangini asked you at dinner whether sandalwood paste is good for the skin "before a photograph".',
        'Haranath told you the will would "bury three reputations and dig up one corpse".',
      ],
    },
  ],

  acts: [
    {
      title: 'Knee-Deep',
      narration: `At five past midnight, Khuku's lantern found him. Haranath lay face down in the estate office, his white kurta spread around him like a lily pad. His own lantern still burned on the clerk's desk. The iron safe stood open, and it was empty.

For a long moment nobody moved, because he had done this before. Mejda said, "Baba, that's enough." Somebody laughed. Then Khuku turned him over, and nobody laughed again.

That was when the voice came down the stairwell. Soft and pleased, calling the pet name only his late wife ever used. Haro. O Haro. Out in the bamboo, the jackals answered.

The police station is on the far side of the river, and nobody is crossing the river tonight. The water came to his knee. It had been enough. And the will is gone too. It had a page for every one of them.`,
      hostNotes:
        'Read slowly. Pause before "Haro" and say it softly, almost fondly. If you can, dim the lights for the jackals. Then let people loose: who left the drawing room, and when?',
      directions: [
        { to: 'thakurma', text: 'Lead with the ghost. For forty years you said the Boro-karta would come for his brother on a flood night, and he did. Be frightened, not pleased. Steer talk towards the umbrella at the foot of the stairs and the boat at the back steps: people who went downstairs. You never left the drawing room after eleven.' },
        { to: 'mejda', text: 'Everyone has seen your umbrella floating at the foot of the stairs. Your story: you slipped on the bottom step, Father was alive at the safe and told you to clear off. Before eleven, you were asleep in your room.' },
        { to: 'mejobou', text: 'Nobody suspects your cooking. Enjoy the compliments. Tell people about the ghost you saw at the meat-safe at 10:15; you were genuinely terrified. If anyone mentions a white face on the roof, you know nothing about it.' },
        { to: 'purohit', text: 'Keep people out of the shrine tonight: the silver won’t survive a good look by lantern-light. If asked where you were from 9:50 to 10:50, you were in your room reading scripture.' },
        { to: 'nayeb', text: 'The boat and the open padlock point at you. Say you went for the ledgers as ordered and found the office dark and empty. Don’t say you heard him come down. Keep the true ledger inside your coat.' },
        { to: 'khuku', text: 'You found him, so people will look at you first. If asked why you shut the safe: habit, you shut it every evening. Find out who left the drawing room, when, and who came back wet. Keep quiet, for now, about Father and the fish.' },
        { to: 'jamai', text: 'Announce that you are taking charge of the investigation. Ask everyone where they were from 11:00 to 12:05 and write it down. Keep your 10:45 larder raid to yourself for now.' },
        { to: 'bhairavi', text: 'Everyone heard your prophecy at eight. Some think you’re a saint; some think you knew. Stay mysterious and hint that the spirits gave you more names: it makes people talk to you. Don’t mention the letter.' },
        { to: 'montu', text: 'Your crate is in the dance hall and the water is still rising. Find out who else went downstairs tonight, and keep people out of the dance hall until dawn.' },
        { to: 'doctor', text: 'Examine the body. No wound, but the pupils are black and huge, and the skin is hot and dry under the wet. That isn’t plain drowning, and you can say so. Don’t say why he wanted a doctor at the reading.' },
      ],
    },
    {
      title: 'Thorn-Apple',
      narration: `Just before one, Lord Curzon came into the drawing room sideways. He is the master's tomcat, named after the Viceroy who tried to cut Bengal in two, so that Haranath would always have a Curzon to shout at. Tonight the cat fought the curtain, lost, and sat staring at something in the corner that nobody else could see. His eyes were black from rim to rim.

So, under the lantern, were his master's.

Anyone who grew up in a village knows the rest. Hot, dry skin. A thirst nothing quenches. Laughter at nothing, and long conversations with the dead. Thorn-apple. Dhutura.

Two more things happened before half past one. Someone reached into the jaws of the stuffed tiger on the landing and pulled out the will, soaked through. And someone lifted the cloth from the old birdcage beside it, and the late mistress's hill myna put her head on one side and said, in her mistress's voice, Haro.

So that is one ghost accounted for.`,
      hostNotes:
        'When the myna speaks, say "Haro" in exactly the voice you used in act one, and allow the laugh. The pages of the will are now drying over the lanterns; they will be readable in act three.',
      directions: [
        { to: 'thakurma', text: 'Thorn-apple, in the ghost’s bowl, and seeds in the priest’s shawl. Stay calm and sorrowful. Purohit-moshai offered the fruit and blessed the bowl; Hemangini made the gravy; Khuku cleared the shrine. If a white figure at the meat-safe comes up, remind people who wears a white shawl over his head in the rain.' },
        { to: 'mejda', text: 'The will turned up in the tiger, where the footprints ended, minus page three. You can keep denying it, or admit you found Father already dead at 11:50 and panicked: a smaller sin than murder. Your call. Page three stays in your stomach either way.' },
        { to: 'mejobou', text: 'Your fish carried the poison, so eyes are on you. Defend yourself with what you saw: the white figure at 10:15, and what Purohit-moshai did with his finger at 9:45. Stop fishing for compliments: they now sound like a confession.' },
        { to: 'purohit', text: 'Your thorn-apples, your blessing on the bowl, and now seeds in your shawl. They weren’t there when you hung it up. Admitting the card game would help, but it would ruin a priest in the holy month. Hold out if you can. Push suspicion towards Khuku: you saw her at the meat-safe at 10:50.' },
        { to: 'nayeb', text: 'Poison changes everything. In the office at 11:40 you heard the master come down singing and laughing and calling "Dada, wait", then a splash. He was already out of his mind. Telling it helps the truth and hurts you: you rowed away. Choose your moment, or don’t.' },
        { to: 'khuku', text: 'Decide whether to tell anyone that Father was the ghost who ate the fish. It explains the poison, but it means admitting you knew and let him. Find out where everyone was after dinner, before the drawing room.' },
        { to: 'jamai', text: 'At 10:45 you saw your father-in-law eating from the ghost’s bowl. That fixes when he swallowed the poison, which would be a triumph of detection. It would also mean admitting the larder raid. Perhaps you could present it as a deduction.' },
        { to: 'bhairavi', text: 'Your fee came wrapped in plain white cotton that smelled of camphor. Half this house smells of camphor: the shrine, the linen chests, the sari trunks. Sniff around, discreetly. Whoever hired you wanted the ghost blamed before the fact.' },
        { to: 'montu', text: 'You know who “the ghost” really was: Grandfather. The poison was in the ghost’s bowl. Decide whether to admit you knew: it helps, but it makes you a suspect.' },
        { to: 'doctor', text: 'Someone will ask why you came tonight. Hold back the stunt and the prognosis for now. Stick to medical facts, and insist on them.' },
      ],
    },
    {
      title: 'What the Pages Said',
      narration: `By half past two the rain had thinned to a drizzle, and the pages of the will had dried stiff and brown over the lanterns. The ink had run, but not far enough. Most of them were read aloud in the drawing room, with the stuffed tiger watching from the landing and Lord Curzon asleep at last under the harmonium.

Page four was a long complaint about the Viceroy and the price of kerosene. It ended: As for the rest of you, you know what you did, and so do I. Squirm.

Downstairs, very slowly, the water has started to go down. It is leaving a brown line on the walls of the estate office, at exactly the height of the old line from 1905.

At two, something knocked three times on the river door of the estate office. The only boat was tied at the back steps. Nobody went down to look.

At first light the police boat will cross. Before it does, this house has to decide who sent the master down to the water.`,
      hostNotes: 'Read the public will pages in this order: page two, then the last page. Give each a beat of silence.',
      directions: [
        { to: 'thakurma', text: 'If the 1905 page is read, the lantern was Purohit-moshai’s: he was in the house, a young man. Khuku inherits everything, and page two says he told her. If it comes out that she was at the bowl at 10:50, use it. If the tail comes up, a scream frightened you off. Make one scapegoat stick.' },
        { to: 'mejda', text: 'Purohit-moshai is drowning in suspicion, and you know he was losing at cards in your dressing room from 9:50 to 10:50. He was sober and sharp all hour; he just plays badly. Clearing him earns you a goal and costs you a small secret. Decide. If pressed about page three, you may confess you ate it.' },
        { to: 'mejobou', text: 'You now hold two things: what you remember about the figure at 10:15, and Mejda’s card score. Sharing the score shames your husband and clears a priest. You might also explain the white face on the roof. Choose who hears what.' },
        { to: 'purohit', text: 'Mejda knows where you were from 9:50 to 10:50, and so may his wife. Confirm the card game if it comes out, or confess it yourself if the shawl is about to hang you. As for 1905, tell them what you remember, which is very little.' },
        { to: 'nayeb', text: 'He knew, and he meant to thank you. Showing the slip clears your motive but confesses the forgery. Decide.' },
        { to: 'khuku', text: 'Page two says Father told you. He didn’t: he only said you’d be surprised. It’s your word against a dead man’s, and you inherit everything. Fight with facts: the bowl at 10:50, page five, and who claims to have been where.' },
        { to: 'jamai', text: 'One more thing, Detective. At 10:45, when you reached the meat-safe, the tail was still in the bowl, and you had a fork ready. Then the ghost turned round. Put it together out loud, and name your killer.' },
        { to: 'bhairavi', text: 'Dried by the lantern, your cloth shows a woven edge on one side and a torn edge on the other: the end of a dhoti, a shawl or a widow’s sari. Under the camphor is a faint sweetness you hadn’t noticed: zarda. Work out who it could be (and ask yourself who in this house is paid to keep the ghost exactly where it is), then decide whether to tell the room.' },
        { to: 'montu', text: 'Now you remember what Grandfather said when he paid you: "Never mind the tail, Montu. The tail has its own ghost. We have an arrangement." Share it, or don’t.' },
        { to: 'doctor', text: 'The last truth is yours to tell or keep: Haranath wasn’t dying. You said so because he paid you. Whoever killed him killed a healthy old man. Telling it costs you; decide whether the room needs it.' },
      ],
    },
  ],

  clues: [
    // ---------------------------------------------------------------- act 0
    {
      id: 'c0-bowl',
      act: 0,
      to: 'public',
      pointsTo: [],
      text: 'House custom: on flood nights the best of the fish is left for the Boro-karta in the meat-safe, a wire-mesh cupboard at the far end of the back veranda. Tonight’s brass bowl went in at 9:45: the belly and tail pieces of hilsa, in mustard sauce. By morning the bowl is always bare. Family lore says the ghost takes the belly; the tail is blamed on Lord Curzon, the cat, or on Jamai-babu.',
    },
    {
      id: 'c0-evening',
      act: 0,
      to: 'public',
      pointsTo: [],
      text: 'The evening: 7:00, the rainy-month worship of Shiva at the shrine. 8:30, dinner. 11:00, everyone gathers in the drawing room. Haranath comes in at 11:10 and announces that the stuffed tiger on the landing winked at him. At 11:40 he goes down alone with his lantern.',
    },

    // ---------------------------------------------------------------- act 1
    {
      id: 'c1-office',
      act: 1,
      to: 'public',
      pointsTo: [],
      text: 'The estate office: Haranath face down beside the open, empty safe. The safe key still on the cord round his waist. His lantern still burning on the clerk’s desk, set down neatly. No wound, no bruise, no sign of a struggle.',
    },
    {
      id: 'c1-umbrella',
      act: 1,
      to: 'public',
      pointsTo: ['mejda'],
      text: 'At the foot of the main stairs a black umbrella floats handle-up. Wet bare footprints, a man’s, climb the main stairs and fade out on the landing beside the stuffed tiger. Mejda’s dhoti is wet to the knee.',
    },
    {
      id: 'c1-boat',
      act: 1,
      to: 'public',
      pointsTo: ['nayeb'],
      text: 'The estate boat is tied at the back steps, wet inside, its oar still dripping. The estate office’s river door has been padlocked since the afternoon. Now the padlock hangs open. The only key hangs on Nayeb-moshai’s watch-chain.',
    },
    {
      id: 'c1-khuku-mustard',
      act: 1,
      to: 'khuku',
      pointsTo: [],
      text: 'When you turned Father over, there was a yellowish smear down the front of his kurta, and his fingers smelled faintly of mustard oil. Then again, mustard oil is in half the lamps and all the cooking in this house.',
    },
    {
      id: 'c1-mejobou-water',
      act: 1,
      to: 'mejobou',
      pointsTo: ['khuku'],
      text: 'In the drawing room at 11:10, your father-in-law drank four glasses of water, his face red as a hibiscus. Khuku poured every glass and stood very close while he drank. She did not look surprised.',
    },
    {
      id: 'c1-purohit-lantern',
      act: 1,
      to: 'purohit',
      pointsTo: ['nayeb'],
      text: 'At about 11:30, from the drawing-room window, you saw a lantern in the estate boat crossing the flooded courtyard towards the office’s river door. Nayeb-moshai’s chair was empty. A few minutes later the lantern went out.',
    },
    {
      id: 'c1-nayeb-safe',
      act: 1,
      to: 'nayeb',
      pointsTo: ['khuku'],
      text: 'When you came down with the others at 12:05, Khuku was already kneeling in the water by her father, and her free hand was on the safe door, swinging it shut.',
    },
    {
      id: 'c1-jamai-eyes',
      act: 1,
      to: 'jamai',
      fallback: 'khuku',
      pointsTo: [],
      text: 'When Haranath was lifted from the water, his pupils were black from rim to rim, like an owl’s, and his skin was hot and dry under the wet.',
    },
    {
      id: 'c1-backstair',
      act: 1,
      to: 'montu',
      fallback: 'public',
      pointsTo: ['nayeb'],
      text: 'On the servants’ stair at the back of the house: wet shoe-prints coming up from the water, made before midnight, and a long wet smear along the banister, as if from a coat-sleeve.',
    },

    // ---------------------------------------------------------------- act 2
    {
      id: 'c2-thornapple',
      act: 2,
      to: 'public',
      key: true,
      pointsTo: ['purohit', 'thakurma', 'khuku', 'mejobou'],
      text: 'At the shrine, three thorn-apples went on the shelf by the lamp at 9:30. Now there are two. Behind the lamp lies the third, split and scraped out, a few flat kidney-shaped seeds on the floor. Purohit-moshai made the offering; Hemangini arranged the flowers; Thakurma stayed to pray after the worship; Khuku cleared up. The shrine has a curtain, not a door.',
    },
    {
      id: 'c2-bowl',
      act: 2,
      to: 'public',
      key: true,
      pointsTo: ['mejobou', 'purohit', 'thakurma', 'khuku'],
      text: 'The meat-safe: the bowl’s lid lies on the floor, licked clean by Lord Curzon. In the bowl the belly piece is gone, the gravy is smeared with finger-marks, and the tail has been dragged out and gnawed to the bone. Hemangini put the bowl out at 9:45 and Purohit-moshai blessed it, with Thakurma and Khuku looking on.',
    },
    {
      id: 'c2-tiger',
      act: 2,
      to: 'public',
      pointsTo: ['mejda'],
      text: 'The will was stuffed in the jaws of the tiger on the landing, where the wet footprints ended. Page three has been torn out. Page one is legible: "My last will. Every word of it true, which will make a change in this house."',
    },
    {
      id: 'c2-shawl',
      act: 2,
      to: 'public',
      pointsTo: ['purohit'],
      text: 'Hanging on the peg outside the shrine: Purohit-moshai’s white shawl. In a fold of it, a twist of paper holding a dozen flat, kidney-shaped seeds.',
    },
    {
      id: 'c2-khuku-tail',
      act: 2,
      to: 'khuku',
      key: true,
      pointsTo: ['thakurma', 'purohit', 'mejobou', 'jamai'],
      text: 'Tonight at 10:50 you checked the ghost’s bowl, as on every flood night. The belly was gone, as always. But the tail was still there, untouched. On every other flood night, both were gone by 10:50.',
    },
    {
      id: 'c2-purohit-veranda',
      act: 2,
      to: 'purohit',
      pointsTo: ['khuku'],
      text: 'At 10:50, slipping out of Mejda’s dressing room, you saw Khuku coming back from the far end of the back veranda, where the meat-safe stands, wiping her fingers on the end of her sari.',
    },
    {
      id: 'c2-mejobou-lid',
      act: 2,
      to: 'mejobou',
      pointsTo: ['purohit'],
      text: 'At 9:45, when Purohit-moshai blessed the ghost’s bowl, he lifted the lid, stirred the gravy with one long finger and licked it. "For the ghost," he said. He was the last to touch it while you were there.',
    },
    {
      id: 'c2-time',
      act: 2,
      to: 'doctor',
      fallback: 'public',
      pointsTo: [],
      text: 'Thorn-apple takes from twenty minutes to an hour to turn a mind. Haranath was giggling and parched by 11:10, so he swallowed it no later than about 10:45.',
    },

    // ---------------------------------------------------------------- act 3
    {
      id: 'c3-heir',
      act: 3,
      to: 'public',
      pointsTo: ['khuku'],
      text: 'Page two: "I leave Chhayaganj entire, house, lands, pond and debts, to my daughter Sudhamoyee, who has run it for ten years while the rest of you argued about mangoes. I told her so myself this evening, so she can stop pretending not to care."',
    },
    {
      id: 'c3-1905',
      act: 3,
      to: 'public',
      key: true,
      pointsTo: ['thakurma', 'purohit'],
      text: 'The last page: "In the flood of 1905 my brother Shibnath fell in the strongroom and called for help, and I stood on the landing and did nothing. I was not alone. Someone held a lantern on the stairs and watched with me until he was quiet. We have kept it forty years. Tonight I will say the name."',
    },
    {
      id: 'c3-khuku-pond',
      act: 3,
      to: 'khuku',
      key: true,
      pointsTo: ['thakurma'],
      text: 'Page five, which you dried yourself and slipped into your sari for next week’s Kankalpur: "To my Boudi, Nayantara, who has not touched fish since 1905, I leave the pond and every fish in it. She has taken the tail from the ghost’s bowl for forty years, and I the belly after her for twenty."',
    },
    {
      id: 'c3-mejobou-figure',
      act: 3,
      to: 'mejobou',
      key: true,
      pointsTo: ['thakurma', 'purohit'],
      text: 'Just now someone’s prayer beads clicked behind you, and the back of your neck went cold. You have heard that sound before: at 10:15, three steps from the white figure, under its whisper. And even through your handkerchief, camphor and sweet zarda betel. It never turned round. From the stair door you looked back: still there in the light of the little lamp over the meat-safe, unhurried, setting the lid back on the bowl.',
    },
    {
      id: 'c3-mejobou-score',
      act: 3,
      to: 'mejobou',
      pointsTo: [],
      text: 'Fetching Mejda a dry dhoti from his dressing room, you found his racing paper. On the back, in pencil, the score of a card game: two columns, "B.R." and "P.B.", hands timed from 9:52 to 10:48. At the bottom: "P.B. owes 3 rs 4 as. Swore on the cards."',
    },
    {
      id: 'c3-nayeb-slip',
      act: 3,
      to: 'nayeb',
      pointsTo: [],
      text: 'Tucked in the back of the true ledger, a slip in the master’s hand, dated last week: "Jogesh. I know about the forty-one families. I added it up myself. Bring the real book at midnight. I want to thank you in front of them. H."',
    },
    {
      id: 'c3-nayeb-shrine',
      act: 3,
      to: 'nayeb',
      key: true,
      pointsTo: ['thakurma', 'khuku', 'mejobou'],
      text: 'Fetching ink just now, you passed the shrine shelf and remembered: at ten to ten, going for ink, you saw three thorn-apples there, whole. At 10:15 you passed again. Nobody was in the shrine, the lamps were burning, and there were two.',
    },
  ],

  solution: {
    killer: 'thakurma',
    how:
      'Thakurma took the third thorn-apple from the shrine, split it behind the lamp, ground the seeds in her betel mortar, and at 10:15 stirred them into the gravy round the belly piece in the ghost’s bowl, the piece she knew Haranath secretly ate at 10:45 every flood night. Delirious, he went down to the flooded office at 11:40 and drowned in knee-deep water, while she sat in the drawing room. A little after half past twelve she slipped the leftover seeds into the priest’s shawl.',
    why:
      'In the flood of 1905 she watched her husband drown and did nothing, and Haranath watched her from the landing. They kept the secret forty years. Tonight he meant to say her name aloud at the reading.',
    reveal: [
      'Haranath was poisoned before he ever reached the stairs. At about a quarter to eleven he ate the belly of the ghost’s hilsa, as he secretly did every flood night, and in the gravy was thorn-apple. By 11:10 he was flushed, parched and giggling; at 11:40 he walked down into the flood talking to his dead brother, and drowned in water to the knee.',
      'The seeds came from the third thorn-apple, split behind the shrine lamp. Lord Curzon, who got the poisoned tail after 10:50, showed where they went: into the ghost’s fish, whose belly only one man ever ate.',
      'Those who went downstairs did not kill him. Mejda found him already dead at 11:50, ate the page about the elephant he sold, and hid the will in the tiger. Nayeb-moshai was swapping ledgers and heard him laughing with a ghost; Haranath already knew about the forgiven rents and meant to thank him.',
      'Purohit-moshai was framed. Nayeb-moshai saw the thorn-apples whole at 9:50 and one gone at 10:15, and from 9:50 to 10:50 the priest was losing at cards in Mejda’s dressing room; the seeds were slipped into his shawl long afterwards. Khuku inherits, and Haranath wrote that he’d told her; but she only checked the bowl at 10:50 to see whether her father had broken his diet again.',
      'What Khuku noticed was the tail: still there at 10:50, when on every other flood night it was gone. Page five says whose it was: for forty years Thakurma, the widow who has not touched fish since 1905, took the tail. Tonight she left it alone, because she knew what was in the gravy.',
      'And she was there. At 10:15 Hemangini came within three steps of a white figure at the meat-safe: prayer beads, camphor, sweet zarda. It didn’t run; it put the lid back. Only Thakurma and the priest tell beads and chew zarda, the priest was at cards, and the shrine where Thakurma claimed to be praying was empty.',
      'Why: the last page. In 1905 Shibnath called for help from the strongroom water, and his wife held the lantern on the stairs and watched him drown, while Haranath watched from the landing. Tonight he meant to say her name, so she sent him down to the same water, and sat in his chair to wait.',
      'If Bhairavi Ma is here tonight: even her prophecy was Thakurma’s. Twenty Victoria rupees, wrapped in the torn end of her own sari, sweet with her zarda, brought her up the river to blame the ghost before the fact.',
      'The killer is Thakurma, Nayantara Debi. The ghost who calls names is a myna. And the ghost’s tail? For the first time in forty years, Lord Curzon got it. He has been staring at the corner ever since.',
    ],
  },

  detectiveRole: {
    name: 'The Constable',
    brief:
      'You are the junior constable from the police station across the river. You swam the flooded paddy fields with your uniform in a bundle on your head and arrived at one in the morning, dripping. You have no secrets. Build a timeline of the whole evening, from dinner to the scream. Get people to show you their clues, notice whose story changes, and name the killer before the sub-inspector’s boat arrives at dawn and takes the credit.',
  },
};

export default story;

/*
Changes in round 2
- Fish-widow tell: cut the no-fish line from Thakurma's public bio (the irony now arrives on page five, act 3). Removed
  "tail untouched" from the public bowl clue; it lives only in Khuku's private c2-khuku-tail. Family lore now blames
  the tail on Lord Curzon or Jamai-babu. c1-khuku-mustard softened to mustard oil, which is everywhere.
- Opening material: c0-evening no longer lists the datura symptoms or "cattle avoid it" (just the tiger wink); Khuku's
  timeline goal and the Constable brief are time-neutral.
- Key figure clue: no height or clothing. Hemangini came within three steps: prayer beads clicking, camphor and sweet
  zarda, shared by Thakurma and Purohit-moshai (both public bios). Height lines removed everywhere.
- Purohit alibi has two routes: Mejda's choice to confess, or Hemangini's private c3-mejobou-score (his pencilled
  card score). Mejda gets a 2-point goal for clearing an innocent.
- Bhairavi: camphor only (shrine, linen chests, sari trunks), no zarda, no "shaky"; act 3 she learns the cloth is a
  torn plain white sari end. Thakurma's backstory/killerTruth say it was her own. Reveal names the hirer. Letter
  now "a fortnight ago", envelope "ten days ago".
- Red herrings: c2-shawl moved to act 2 so Purohit-moshai sweats an act. c3-nayeb-shrine trimmed. Montu's quote has
  no time. Khuku's fresh act 3 complication: page two says Haranath told her this evening (she says he didn't).
  Act 3 killer-only clues by pointsTo: one (c3-khuku-pond).
- Forced confessions turned into choices (Mejda acts 2–3, Jamai act 2, Doctor act 3); Jamai gets a goal for fixing
  the time; doctor-prognosis weight lowered to 2.
- Tone: no child marriage or beating; Shibnath drank his breakfast, gambled her dowry, locked her on the roof on
  flood nights, and was counting her wedding silver when he fell.
- Logic: coat smear not coat; river door padlock (his key); Nayeb hears him at 11:40; Purohit saw the boat from the
  drawing-room window; page five private and "most of the pages" read; forty years tail / twenty belly; prognosis
  "this spring"; doctor goals re-aimed; Thakurma's act 3 direction conditional; Khuku shuts the safe by habit;
  killerTruth says why (he meant to say her name aloud), explains the whisper ("Not tonight"), and the planting.
- Names: play name first in `name`; Hemangini in play text; Champa replaces Moti (too close to Montu); duplicate
  knows replaced. Boro-karta spelling, mechho bhoot in the intro, "(dhutura)" at first mention. Corny lines rewritten.

Changes in round 3
- The tail deduction is now provable: Hemangini looked back from the stair door and saw the figure still there,
  unhurried, setting the lid back (c3-mejobou-figure, with a trigger: beads clicking behind her in the drawing room).
  killerTruth matches: the witness came up close behind, she never turned, finished, set the lid back. Her "a scream
  frightened me off" lie is now breakable.
- Purohit's 9:45 finger: c3-nayeb-shrine has three whole thorn-apples at 9:50 and two at 10:15, after he sat down to
  cards (with a trigger: passing the shelf again for ink).
- Bhairavi act 3: the cloth is "the end of a dhoti, a shawl or a widow's sari" with faint zarda: Thakurma or Purohit,
  broken by the card alibi. Uncheckable sari hunt dropped.
- Page five no longer says "a quarter past ten"; Khuku pocketed it for next week's Kankalpur. Act 3 killer-only
  clues by pointsTo: one (c3-khuku-pond). Khuku stays live through page two.
- Leaks: new tagline ("the ghost came for the master"); no "(dhutura)"/"spiky" at act 0; thorn-apples cut from
  Purohit's bio.
- Lord Curzon drags out and eats the poisoned tail after 10:50 (public c2-bowl); last reveal line rewritten to match.
- Unexplained eerie beat in act 3: the river door knocks three times at two, with its only key in the drawing room.
- Small: "forty years of flood nights"; c3-mejobou-score pointsTo [] (it clears, not accuses); c2-khuku-tail and
  c3-khuku-pond marked key; shawl planted "a little after half past twelve"; card game moved to Mejda's dressing
  room, Hemangini on her bed with a film magazine; Jamai's knows no longer names Montu; "had done this before";
  one simile in c1-mejobou-water; "Be frightened, not pleased"; mechho bhoot line shortened; c2-time last clause
  cut; Nayeb, Khuku, Montu and doctor backstories end differently.

Changes after round 3
- c2-time: "from twenty minutes to an hour". c0-evening drops the thorn-apples entirely.
- Act 3 eerie beat: "something knocked three times on the river door... The only boat was tied at the back steps."
- Reveal step 8 opens with "If Bhairavi Ma is here tonight". solution.how: shawl "a little after half past twelve".
- Purohit's public bio: paid five rupees a month to keep the Boro-karta at peace; Bhairavi's act 3 direction asks
  who is paid to keep the ghost where it is.
- c3-nayeb-shrine marked key (keys now redundant on Thakurma); jamai added to c2-khuku-tail pointsTo.
- Hemangini sees the lid by the little lamp over the meat-safe; "the back of your neck went cold".
- c1-backstair "made before midnight"; doctor, Montu and Purohit closing lines rewritten.
*/
