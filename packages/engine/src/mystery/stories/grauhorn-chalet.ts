import type { Story } from '../story';

const story: Story = {
  id: 'grauhorn-chalet',
  title: 'What the Ice Gives Back',
  tagline: `The glacier kept Mira Lauber for thirty years. The weekend of her funeral, her brother walked out into the snow and did not come back.`,
  tone: 'spooky',
  setting: `Chalet Gufer, an old timber house below the north face of the Grauhorn in the Swiss Alps, present day. A blizzard has closed the valley road and the power keeps failing.`,
  minPlayers: 6,
  maxPlayers: 10,

  intro: `In September the Schattengletscher gave back a woman it had kept for thirty years. Mira Lauber was twenty-four when she skied up toward the Grauhorn in January 1996 and never came down. A glaciologist found her in the ice, sitting upright, a pencil still in her glove and a tin box in her lap.

On Monday she will be buried in Lärchenried. For the weekend, her brother Konrad has called the people who knew her up to Chalet Gufer, the family's old timber house at the end of the valley road. Her rucksack, her watch and her ice axe lie drying on newspaper in the boot room. The tin, with her diary inside, is locked in Konrad's study.

On Saturday the snow came in sideways. An avalanche took the road at noon. At nine the valley line failed, and the generator in the shed took over, thudding through the walls like a slow pulse.

There were toasts at dinner, and long silences between them. Konrad raised his glass "to Mira, whom the mountain kept," and said her diary would go into the ground with her, unread.

At ten to one in the morning the generator stopped. The house went dark, and stayed dark.`,

  victim: {
    name: 'Konrad Lauber',
    description: `Sixty-four. Mira's older brother, owner of the Hotel Grauhorn in Lärchenried and of Chalet Gufer. A big, careful, unbending man who led the family through the 1996 search and has paid for a candle for his sister in the village church every winter since. Whatever the hour and whatever the weather, he went out to mend the generator himself. Nobody else was allowed to touch it.`,
  },

  characters: [
    // ───────────────────────── core ─────────────────────────
    {
      id: 'jana',
      name: 'Jana Lauber',
      role: `Konrad's daughter, an avalanche forecaster`,
      pronouns: 'she/her',
      core: true,
      killer: true,
      costume: `Technical fleece, thick wool socks, hair scraped back.`,
      publicBio: `Jana is thirty-one and reads snow for a living: she writes the avalanche bulletins in Davos. She is Konrad and Erika's only child and spent every childhood summer at Chalet Gufer. She never knew the aunt whose funeral this is. All weekend she has kept the stoves going and watched the weather.`,
      backstory: `You grew up inside a simple story: Konrad and Erika's only child, and an aunt Mira who went up the mountain before you could remember her and never came down. You chose snow for a living: ten winters telling strangers where the mountain will kill them. You are engaged to Noah, who works in software in Zurich.

On Saturday afternoon, while Konrad and Reto dug out the generator shed, you took the study key from the cuckoo clock and opened Mira's tin. The diary was glued shut with old ice, all but the last page. Mira wrote it in pencil at the bottom of a crevasse, and she wrote it to you.

My Jana, I did not leave you. I was coming back for you. K. heard me. He looked down at me and he went away. Your father is Matti. He never came. Don't hate him.

You tore out the page and hid it inside your shirt. You took her watch from the boot room too; keep your left sleeve down over it.

Your mother is not your mother; your aunt did not get lost. Konrad left his sister calling up out of the ice, then raised her child at his own table for thirty years.

Play Jana as someone holding very still. Your grief is real, and it is your cover. Read the snow for people. Reto knows you know the generator's valve, and if Noah came up with you, he may have woken to an empty bed.`,
      killerTruth: `What you did. At twenty to one you took Mira's axe from the boot room, crossed to the shed and shut the fuel valve. At five to one Konrad came, slow and clumsy. You held up the page; he didn't deny it. You struck him once, face to face. Falling, he tore a corner off the page. You planted the axe, killed your lamp, left your boots at the yard door and went up the back stairs in soaked socks.

Your story. At twenty to one you went down to the living-room stove and pulled the door to against the draught. Erika's room was empty; candlelight under the kitchen door (both true). The axe was on the newspaper as you passed. At five to one Konrad stamped out of the front door, swearing. At ten past you heard the door and thought he was back. Bed at quarter past one.

If asked. Your toast, "To Mira, who never left": you meant the mountain never let her go. The tracks: you read snow; you wanted to know how she died.

Levers: Selin's "120", Erika's empty room, the "a," scrap.`,
      secrets: [
        { id: 'jana-killer', text: `You killed Konrad with Mira's ice axe outside the generator shed, just before one o'clock.`, weight: 3 },
        { id: 'jana-page', text: `You read Mira's diary on Saturday afternoon. Her last page, addressed to you, is folded inside your shirt.`, weight: 3 },
        { id: 'jana-watch', text: `Mira's watch is on your wrist, under your sleeve. It stopped at 4:12.`, weight: 1 },
      ],
      goals: [
        { id: 'jana-blame', text: `Get at least two people to say out loud that Selin or Erika had a reason to want Konrad dead.`, points: 2 },
        { id: 'jana-tracks', text: `Get Reto to say, in front of at least two others, which way Mira's tracks went on 14 January 1996.`, points: 2 },
        { id: 'jana-said', text: `Before act 3 begins, get someone other than you to say aloud that Konrad left Mira to die.`, points: 3 },
      ],
      knows: [
        `Reto showed you the generator's hidden fuel valve when you were ten. Konrad always said: "If the lights go, Jani, I go. Nobody else touches it."`,
        `At about half past ten on Saturday you heard Selin in the study with Konrad, low and hard: "Monday, Konrad." She came out red in the face.`,
        `At twenty to one, going down the back stairs, you passed Erika's door. It was open. Her bed hadn't been slept in.`,
        `At twenty to one, from the foot of the back stairs, you could see candlelight under the kitchen door down the passage. You didn't look in.`,
        `Matti watched you all through dinner, like someone trying to place a face.`,
      ],
    },
    {
      id: 'erika',
      name: 'Erika Lauber',
      role: `Konrad's wife`,
      pronouns: 'she/her',
      core: true,
      costume: `A good cashmere cardigan, pearl earrings, reading glasses on a cord.`,
      publicBio: `Erika has been married to Konrad for thirty-eight years and has run the front desk of the Hotel Grauhorn for most of them. She is Jana's mother. She knew Mira well, and she arranged this weekend down to the last folded napkin.`,
      backstory: `You married Konrad Lauber in 1988 and learned quickly that the mountain, the hotel and his family came in that order. You couldn't have children. In the summer of 1995 his sister Mira came home from Lausanne pregnant and frightened, and Konrad made a plan the way he made all his plans: quietly, and for good. Mira gave birth at the chalet in September. Ulla, the young village doctor, signed the papers. The baby was registered as yours. You named her Jana.

That winter Mira wanted her back. Konrad said the papers were the papers. On 13 January she went up to the hut. She never came down. You have loved Jana every day since, and every day you have been afraid of what went into the ice with Mira.

Your marriage ended years ago in everything but name. You sleep in separate rooms. You have quietly rented a flat in Bern, and you meant to leave after the funeral.

On Saturday night you brought Konrad his kirsch at quarter past eleven, as always, with your sleeping drops stirred in. At quarter to twelve you let yourself into the study with the key from the cuckoo clock and opened the tin. The last page had already been torn out. Someone had been there before you.`,
      secrets: [
        { id: 'erika-mother', text: `Jana is not your daughter. She is Mira's. You have lied to her for thirty-one years.`, weight: 3 },
        { id: 'erika-drops', text: `You put your sleeping drops in Konrad's kirsch at quarter past eleven so you could search his study.`, weight: 2 },
        { id: 'erika-leaving', text: `You have rented a flat in Bern and were going to leave Konrad after the funeral.`, weight: 2 },
      ],
      goals: [
        { id: 'erika-tell', text: `Be the one who tells Jana the truth about her mother, privately, before anyone says it in front of her.`, points: 3 },
        { id: 'erika-page', text: `Find out who tore the last page out of the diary before you got to it.`, points: 2 },
        { id: 'erika-selin', text: `Find out what Selin wanted from Konrad.`, points: 1 },
      ],
      knows: [
        `At quarter to twelve the diary's last page was already gone, torn out close to the spine. You put the tin back and stayed in the study, thinking.`,
        `At twenty past twelve Ulla came into the study in her dressing gown, looking for the same thing. Neither of you pretended otherwise. You took a candle to the kitchen and talked there until half past one.`,
        `At five to one you both heard Konrad cross the hall and go out of the front door, swearing at the generator. You didn't go after him.`,
        `Reto taught you where the generator's fuel valve is, the winter Konrad broke his leg.`,
        `You had the back-stair runner beaten and relaid at six on Saturday evening, before dinner.`,
        `In the kitchen you left the electric lights off and lit a candle, so nobody would see you were up.`,
        `Ulla never lets that doctor's bag out of her sight. You know why: there is a carbon copy of Jana's birth notification in the side pocket, with her signature on it.`,
        `Konrad and Selin had raised voices in the study at half past ten. You heard the word "police" through the door.`,
      ],
    },
    {
      id: 'selin',
      name: 'Dr Selin Aydın',
      role: 'The glaciologist who found Mira',
      pronouns: 'she/her',
      core: true,
      costume: `Expedition down vest, a yellow field notebook in the chest pocket, wool beanie.`,
      publicBio: `Selin studies how fast the Grauhorn's glaciers are dying. In September, checking a survey stake on the Schattengletscher, she found Mira Lauber in the ice. She drove Mira's belongings up to the family herself this week, and stayed when the snow closed the road.`,
      backstory: `You found her on a bright, windless morning in September, at 3,100 metres. The ice had pulled back from a crevasse wall and there she was, sitting with her knees drawn up and her face turned toward where the light had been. A pencil in her glove. A tin in her lap.

You should have left the tin for the police. Instead, that night in your tent, with the stove under it, you warmed it open and read. Most of the diary was a block of ice. The last page, in pencil, was clear except for a glaze over the top line and the very bottom. I did not leave you. I was coming back for you. K. heard me. He looked down at me and he went away. You photographed it for the record, closed the tin, and told the police it had been frozen shut.

K. could only be Konrad.

Your glacier station loses its funding in March: eleven years of measurements, gone. Two weeks ago you wrote to Konrad. A donation of 120,000 francs to the station, and the photograph stays in your camera. You also wrote to a journalist, anonymously, so you'd have somewhere to send it. On Saturday night he told you to go to hell.

At quarter past twelve you went out to the shed, the only place on the property with a phone signal, to send the photograph. It wouldn't go.`,
      secrets: [
        { id: 'selin-money', text: `You demanded 120,000 francs from Konrad to keep a photograph of Mira's last page to yourself.`, weight: 3 },
        { id: 'selin-police', text: `You told the police Mira's tin was frozen shut. You opened it in your tent and read it.`, weight: 2 },
        { id: 'selin-journalist', text: `You tipped off a journalist, anonymously, about what was in the tin.`, weight: 2 },
      ],
      goals: [
        { id: 'selin-truth', text: `Before anyone else sees your photograph, get the group to agree that Konrad left Mira to die, without admitting you read the diary yourself.`, points: 3 },
        { id: 'selin-page', text: `Find out who has the torn-out last page.`, points: 2 },
        { id: 'selin-reto', text: `Get Reto to say who sent the 1996 search south.`, points: 1 },
      ],
      knows: [
        `Mira's last page, as far as you could read it: "I did not leave you. I was coming back for you. K. heard me. He looked down at me and he went away." Your photo shows a glazed line above that and a short one below; you couldn't read either on the camera's little screen. You heard every toast at dinner on Saturday.`,
        `You were out at the shed from quarter past to half past twelve. The generator was running and nobody else was there.`,
        `When you came back in through the boot room at half past twelve, Mira's ice axe was still lying on the newspaper with her other things.`,
        `Reto showed you and Matti the generator's fuel valve on Saturday afternoon while you sheltered from the wind.`,
        `The developer behind the glacier lift has pestered you all autumn: your measurements say the ice under his platform is rotting, and if you publish, his permits die.`,
        `Konrad told you on Saturday night: "Go to the police and I'll tell them you robbed a dead woman."`,
      ],
    },
    {
      id: 'matti',
      name: 'Matthias "Matti" Ruppen',
      role: `Mountaineer and author, Mira's old boyfriend`,
      pronouns: 'he/him',
      core: true,
      costume: `A weathered red softshell, a sun-creased face, a scarf that has been photographed on summits.`,
      publicBio: `Matti has climbed on four continents and written three books. The first, "The White Hour", made him famous: his account of Mira's disappearance and of searching the Grauhorn's north face all night by headlamp. He and Mira were together in 1994. At dinner Konrad told him, in front of everyone, that he had "written three hundred pages about a woman he left", and Matti walked out of the room.`,
      backstory: `At twenty-four you thought mountains happened to other people, and Mira Lauber was the only person who ever made you doubt it. You split up in the spring of 1995 because you wanted Patagonia more than you wanted anything. In December a letter caught up with you in Chamonix. She'd had a daughter in September. Yours. Konrad and Erika were registering the baby as theirs. Come and see her before they make her theirs. You didn't answer. You told yourself you'd go in spring.

On 14 January 1996 you were in a hotel in Zermatt with a ski instructor whose name you've forgotten. You heard about Mira three days later. In "The White Hour" you wrote that you searched the north face all night by headlamp. You did not. That chapter made your name.

You have never told anyone you have a daughter. You know who she is. All weekend you have watched her across the table and seen Mira tilt her head.

Konrad knew about the letter. At dinner he as good as said so, and promised that "on Monday, everyone hears." Your publisher is already talking about a new edition and a film. The truth ends both.

On Friday you asked Reto which way Mira's tracks had gone, "for the new edition". He looked at you for a long time before he answered.

A little before one you went out onto the front porch because you couldn't breathe in your room.`,
      secrets: [
        { id: 'matti-daughter', text: `Mira wrote to you in 1995 that she'd had your daughter. You never answered. Jana is your daughter.`, weight: 3 },
        { id: 'matti-zermatt', text: `You weren't on the search. On 14 January 1996 you were in a hotel in Zermatt. The heart of your famous book is invented.`, weight: 2 },
        { id: 'matti-porch', text: `You were outside on the front porch at about one o'clock in the morning.`, weight: 1 },
      ],
      goals: [
        { id: 'matti-jana', text: `Have one honest, private conversation with Jana in which you tell her something true about Mira.`, points: 3 },
        { id: 'matti-diary', text: `Get Selin to tell you, privately, what she read on Mira's last page.`, points: 2 },
        { id: 'matti-reto', text: `Make sure Reto doesn't tell the group you weren't on the search.`, points: 1 },
      ],
      knows: [
        `From the porch, a little before one, you saw two headlamps at the generator shed. You heard one short sound from there, like a word cut off. Then one light dropped and went out, and a moment later the other went out too. The wind up here makes sounds like that. You told yourself it was the wind. You went back in at about ten past one.`,
        `Reto showed you and Selin the generator's fuel valve on Saturday afternoon.`,
        `Selin looked sick when she came out of Konrad's study at half past ten.`,
        `Reto knows you weren't on the search. He led it.`,
        `At ten past one you came in by the front door and went down the passage for water. The living-room door was shut as you crossed the hall; you didn't look in.`,
      ],
    },
    {
      id: 'reto',
      name: 'Reto Imesch',
      role: 'Caretaker of Chalet Gufer, retired mountain guide',
      pronouns: 'he/him',
      core: true,
      costume: `Grey wool jumper with leather elbows, braces, a hip flask kept out of sight.`,
      publicBio: `Reto has looked after Chalet Gufer for the Laubers for forty years and guided on the Grauhorn for longer. In January 1996 he led the search for Mira: six days on the south side, in weather like this. In winter he lives in the attic room, and he knows every pipe and fuse in the house.`,
      backstory: `On the evening of 14 January 1996, the day Mira didn't come home, you saw fresh ski tracks going north from the col onto the Schattengletscher. You told Konrad. He said they were his own, from the morning, and that Mira had said she'd come down the south way, by the hut path. You were the guide. You knew those tracks were fresh. You searched the south side for six days anyway, because Konrad Lauber said so, and because you were not a man who argued with the Laubers.

That spring Konrad paid off the mortgage on your house. A thank-you, he said. You took it.

In September, when the ice gave her back on the north side, right under those tracks, you sat in your kitchen and drank until morning. You haven't really stopped since. Nobody knows. You've been careful.

On Saturday night you were in the attic with the bottle. You saw a light go to the shed before the generator died, and you saw Konrad go out after it. When his lamp went out, you put your boots on. Then you sat down on the attic stairs and didn't move, because you didn't trust your legs on the ice. In forty years it was the first time you didn't follow him out to it.

At first light you went. You found him. You needed something to cover him, and the runner on the back stairs was nearest; you pulled it up without looking at it.`,
      secrets: [
        { id: 'reto-money', text: `In 1996 you saw fresh tracks going north and let Konrad send the search south. He paid off your mortgage that spring.`, weight: 3 },
        { id: 'reto-drink', text: `You're drinking again. On Saturday night you were drunk, saw Konrad go out alone, and didn't follow.`, weight: 2 },
      ],
      goals: [
        { id: 'reto-valve', text: `Find out who turned off the generator.`, points: 2 },
        { id: 'reto-tell', text: `Before the end, tell at least one person the truth about the tracks in 1996.`, points: 2 },
        { id: 'reto-matti', text: `Get Matti to admit, in front of others, that he wasn't on the search.`, points: 1 },
      ],
      knows: [
        `What you saw from the attic window. At quarter past twelve, a headlamp crossed the yard to the shed and came back fifteen minutes later. At about quarter to one, another went to the shed and stayed. A few minutes later the generator stopped. At five to one Konrad's lamp came round from the front door and went into the shed. A few minutes later it dropped and went out. You never saw anyone come back.`,
        `You couldn't see which door the quarter-to-one lamp came from. It was simply there, halfway across the yard.`,
        `On 14 January 1996 Konrad came down off the col alone at about half past four.`,
        `Matti was not on the search in 1996. He turned up three days afterwards with a suntan.`,
        `At half past ten on Saturday you passed the study and heard Selin say: "Monday, Konrad. Or I send it."`,
        `The generator's fuel valve is hidden behind the tank at knee height. Konrad and Jana have known it for years. You taught Erika the winter Konrad broke his leg. On Saturday afternoon you showed Matti and Selin.`,
      ],
    },
    {
      id: 'ulla',
      name: 'Dr Ulla Zenklusen',
      role: `The village doctor, Mira's oldest friend`,
      pronouns: 'she/her',
      core: true,
      costume: `Sensible boots, a heavy cardigan, and a doctor's bag that never leaves her side.`,
      publicBio: `Ulla has been the doctor in Lärchenried for thirty years. She and Mira were inseparable from the age of six. She is Jana's godmother and sleeps in the old nursery whenever she stays at the chalet. With no police able to reach the house, she is the nearest thing to a coroner anyone has.`,
      backstory: `Mira knocked on your door in August 1995, eight months pregnant, and asked you to deliver her baby somewhere nobody would talk. You were twenty-eight and newly qualified. On a September night at Chalet Gufer, in the room you are sleeping in now, you delivered a girl by lamplight. Then Konrad put a form in front of you: the birth notification, with Erika's name as the mother. You signed it, and kept the carbon copy. It has lived in the side pocket of your doctor's bag for thirty years, because you never dared leave it anywhere else. The next year a loan nobody else would have given you paid for your practice. You have never asked who stood behind it.

On 12 January 1996 Mira came to your surgery and asked you to swear to the truth: that the baby was hers. You said no. You were frightened, and you told her to think of the child. The next day she went up to the hut.

Thirty years. You are Jana's godmother. You have watched her grow up across that kitchen table and never once said it.

On Saturday night you couldn't sleep in that room. At quarter past twelve you saw a light cross the yard to the shed. At twenty past you went down to the study to find the diary before anyone could read your name in it. Erika was already there, holding the open tin.`,
      secrets: [
        { id: 'ulla-papers', text: `You delivered Mira's baby in 1995 and signed a false birth notification naming Erika as the mother.`, weight: 3 },
        { id: 'ulla-refused', text: `The day before Mira went up the mountain, she begged you to tell the truth about her baby. You refused.`, weight: 2 },
        { id: 'ulla-loan', text: `Konrad quietly paid for your practice.`, weight: 1 },
      ],
      goals: [
        { id: 'ulla-proof', text: `Keep any written proof of the false birth papers, including the carbon copy in your bag, out of other people's hands.`, points: 3 },
        { id: 'ulla-findings', text: `Make sure at least three people hear and understand your medical findings on how Konrad died.`, points: 2 },
        { id: 'ulla-mira', text: `Get Erika to promise you, in private, that she will never say who signed Jana's birth papers.`, points: 1 },
      ],
      knows: [
        `At quarter past twelve, from the nursery window, you saw a light go across the yard to the shed. You went downstairs before you saw it come back.`,
        `From twenty past twelve until half past one you and Erika were together, first in the study and then in the kitchen by candlelight. At five to one you heard Konrad stamp across the hall and out of the front door.`,
        `Erika takes a bitter herbal sleeping tincture that you prescribe. It smells of valerian and aniseed.`,
        `Reto's hands were shaking at supper on Saturday. You know what that means.`,
      ],
    },

    // ───────────────────────── optional, in the order they join ─────────────────────────
    {
      id: 'dominik',
      name: 'Dominik Furrer',
      role: 'A Zurich property developer',
      pronouns: 'he/him',
      core: false,
      costume: `Quilted designer jacket, a heavy watch, a phone always in hand although it has no signal.`,
      publicBio: `Dominik is building the Grauhorn Glacier Lift: a gondola from the valley to a glass viewing platform above the Schattengletscher. The valley station needs Konrad's land. He came up on Friday for one night to sign papers and was snowed in for the funeral.`,
      backstory: `The Grauhorn Glacier Lift was going to make you. A glass platform over a dying glacier, and people paying sixty francs to look at it before it's gone. You had investors, drawings, a press release ready to send.

Then the permits stalled and two investors pulled out in October. You covered the gap with deposits from another project. That money is spent. If the lift doesn't break ground in spring, the hole opens under you, and people go to prison for holes like that.

Konrad signed a letter of intent in August: the valley land, for the station. On Saturday at ten, by the fire, he told you it was off. "I won't sell the ground she lay under." Mira came out of the ice two hundred metres from where your platform is meant to stand.

At twenty past eleven, when the house was quiet, you went into his study and took your signed letter of intent out of the desk drawer, so he couldn't burn it. It's in your laptop bag. The tin was on the desk. You didn't touch it.

You know how this looks. And Selin's measurements say the ice under your platform is rotting; if she publishes, the permits die anyway. What you need now is whoever owns that land on your side, and no scandal.`,
      secrets: [
        { id: 'dominik-broke', text: `Your company is insolvent, and you have spent investors' deposits from another project.`, weight: 3 },
        { id: 'dominik-letter', text: `At twenty past eleven you took your signed letter of intent from Konrad's desk. It's in your bag.`, weight: 2 },
      ],
      goals: [
        { id: 'dominik-land', text: `Get Erika to say she will honour Konrad's agreement to sell the land.`, points: 3 },
        { id: 'dominik-selin', text: `Get at least two people to say they suspect Selin.`, points: 2 },
        { id: 'dominik-tin', text: `Get Selin to tell you what her 120,000 francs were for.`, points: 1 },
      ],
      knows: [
        `At ten on Saturday Konrad told you: "After Monday you can talk to Jana, not me. I'm putting the chalet in her name." He sounded like a man settling accounts.`,
        `At twenty past eleven Mira's tin was on Konrad's desk, closed. You'd seen him hang the study key inside the cuckoo clock.`,
        `Konrad and Selin argued in the study at about half past ten.`,
      ],
    },
    {
      id: 'vera',
      name: 'Vera Kalbermatten',
      role: 'A stranger who came in out of the storm',
      pronouns: 'she/her',
      core: false,
      costume: `Ski-touring shell, climbing skins drying over a chair, a phone kept face down.`,
      publicBio: `Vera knocked on the door at three on Saturday afternoon, white with snow, saying she'd been caught out touring above the valley and lost the track. The Laubers took her in. She knows nobody here. She has been very helpful in the kitchen.`,
      backstory: `You are not a lost ski tourer. You are a freelance journalist, and you skied up here on purpose.

For a year you've been pulling at a thread: "The White Hour", the bestseller that made Matthias Ruppen famous. Its central chapter is his all-night search of the north face for Mira Lauber. You found the January 1996 register of the Hotel Edelweiss in Zermatt. On 14 January it says "M. Ruppen + 1". Two nights.

Three weeks ago an anonymous email arrived: the Grauhorn story is much bigger than one lying author, something was found with the body, and the family will be at the chalet this weekend. You read the forecast, waxed your skins and came up into the storm, timing it so they would have to let you in.

Your phone has been recording in your pocket since you arrived. You have Konrad at dinner telling Matti he wrote a book about a woman he left. You have the toasts. You have a lot.

Now a man is dead, and you are in a house where everyone believes you are a stranger who happened to knock. If they find out why you came, you are the outsider with a hidden recorder, in the middle of a murder.`,
      secrets: [
        { id: 'vera-journalist', text: `You are a journalist who came up on purpose, not a lost ski tourer.`, weight: 2 },
        { id: 'vera-recording', text: `You have been secretly recording conversations on your phone all weekend.`, weight: 2 },
        { id: 'vera-valve', text: `You know where the generator's hidden fuel valve is. You found it yourself on Saturday afternoon.`, weight: 1 },
      ],
      goals: [
        { id: 'vera-matti', text: `Get Matti to admit, in front of at least one other person, that he wasn't on the search in January 1996.`, points: 3 },
        { id: 'vera-source', text: `Work out which guest sent you the anonymous email.`, points: 2 },
        { id: 'vera-story', text: `Get Selin to admit she opened Mira's tin before the police saw it.`, points: 1 },
      ],
      knows: [
        `At about ten past one, from your door on the guest corridor, you saw Reto sitting on the attic stairs in the dark: fully dressed, boots on, head in his hands.`,
        `At twenty past eleven, coming back from the kitchen, you saw Dominik slip out of Konrad's study with his laptop bag and close the door very softly.`,
        `The anonymous email knew about "something found with the body". Only someone who'd seen it could have written that.`,
        `Your recording of dinner has every toast, word for word.`,
        `On Saturday afternoon, from the kitchen window, you watched Reto show two guests something behind the tank in the generator shed. Later you went over alone and found it: a stiff little fuel valve. Nobody knows you know.`,
      ],
    },
    {
      id: 'anselm',
      name: 'Father Anselm Bregy',
      role: 'The priest of Lärchenried',
      pronouns: 'he/him',
      core: false,
      costume: `Black clerical shirt under a thick ski jumper, a worn wooden rosary, old leather mountain boots.`,
      publicBio: `Father Anselm has been the parish priest in Lärchenried for fifty-five years. He baptised Mira, and Jana after her, and on Monday he will bury Mira. He came up on Friday to bless her belongings and stayed when the road went.`,
      backstory: `On the morning of 12 January 1996, Mira Lauber knelt in your confessional and told you everything: the baby born at the chalet, the papers with Erika's name on them, and her decision to go up to the hut to think, then come down and take her daughter back, whatever it cost. "Konrad says I'll have to go through him," she said. You gave her absolution and told her to pray. Two days later she was gone.

You said nothing. Not to the police, not to Konrad, not to the child you had baptised under a lie. The seal of confession is absolute. You have told yourself that for thirty years.

Every January since 1997, on the fourteenth, a donation of ten thousand francs has reached the parish from Konrad Lauber. You never asked what it was for.

After dinner on Saturday Konrad took you aside and asked you to hear his confession on Sunday morning, before the others were up. "There's something I should have said on the mountain." By morning he was dead in the snow.

At midnight, unable to sleep, you went down to the boot room to pray over Mira's things. Her watch was already gone from the newspaper; you noticed, and said nothing. You held her ice axe a long time, the shaft still cold from the glacier, then put it back and went to bed. Now there is blood on it, and your hands were the last clean ones to hold it.`,
      secrets: [
        { id: 'anselm-seal', text: `Mira told you in confession that Jana was her child, that she meant to take her back, and that Konrad had threatened her. You never told anyone.`, weight: 3 },
        { id: 'anselm-axe', text: `At midnight you were alone in the boot room with Mira's ice axe in your hands.`, weight: 2 },
        { id: 'anselm-money', text: `Konrad has given your parish ten thousand francs every 14 January since 1997, and you never asked why.`, weight: 2 },
      ],
      goals: [
        { id: 'anselm-said', text: `Before act 3 begins, without breaking the seal, get someone else to say aloud that Mira was Jana's mother.`, points: 3 },
        { id: 'anselm-hear', text: `Hear a private confession of something true from at least one person tonight.`, points: 2 },
        { id: 'anselm-vigil', text: `Ask everyone to stand with you for a moment of silence for Konrad, and notice who won't.`, points: 1 },
      ],
      knows: [
        `Konrad asked you after dinner to hear his confession on Sunday morning. "There's something I should have said on the mountain."`,
        `At ten to one, when the generator stopped, you lit a candle in your room and prayed. A few minutes later you heard the front door below, and boots on the porch steps.`,
        `Before dinner on Saturday you saw the stranger, Vera, alone in the generator shed, crouched behind the tank with her phone torch. She hasn't mentioned it.`,
        `At dinner Erika couldn't eat, Ulla didn't touch her wine, and Jana never took her eyes off the candle.`,
      ],
    },
    {
      id: 'noah',
      name: 'Noah Brunner',
      role: `Jana's fiancé`,
      pronouns: 'he/him',
      core: false,
      costume: `City puffer jacket, borrowed ski socks, glasses he keeps polishing.`,
      publicBio: `Noah grew up in Hamburg and works in software in Zurich. He has been engaged to Jana since the spring. He has never been to the chalet before and is visibly out of his depth: no mountain sense, no dialect, no idea where to stand.`,
      backstory: `You met Jana on a delayed train two winters ago and you would follow her up any mountain, which is how you have ended up on this one.

Konrad never liked you. In October he invited you to lunch at the hotel, alone, and slid an envelope across the table: fifty thousand francs "to give Jana some room to think". You pushed it back. You were proud of that for about three weeks. Then the start-up you'd joined folded, and you had already lost most of your savings in a friend's fund. You went back to Konrad and took twenty thousand as a loan. No paperwork. He just smiled. Jana knows none of it. She thinks you go to an office every morning.

On Saturday afternoon Jana said she was going to lie down. When you went up at three the room was empty. She came back after four, red-eyed, and said she'd been walking around the house.

On Saturday night you woke when the electric heater clicked off at ten to one. Jana's side of the bed was empty, and cold. You meant to wait up. You fell asleep. In the morning she said she'd been downstairs.`,
      secrets: [
        { id: 'noah-money', text: `After refusing Konrad's money to leave Jana, you took twenty thousand francs from him as a "loan".`, weight: 3 },
        { id: 'noah-job', text: `You lost your job in the autumn and haven't told Jana.`, weight: 2 },
      ],
      goals: [
        { id: 'noah-protect', text: `Keep Jana from becoming the group's main suspect.`, points: 3 },
        { id: 'noah-whisper', text: `Find out what Erika and Ulla are hiding about Jana.`, points: 2 },
        { id: 'noah-diary', text: `Get Jana to tell you where she really was on Saturday afternoon.`, points: 1 },
      ],
      knows: [
        `When the heater clicked off at ten to one, Jana was already gone from the bed.`,
        `Just after midnight, going down for a glass of water, you saw Father Anselm alone in the boot room by candlelight, kneeling over Mira's things with her ice axe in his hands.`,
        `Jana was missing from your room for over an hour on Saturday afternoon and came back red-eyed.`,
        `When Konrad made his toast at dinner, Jana looked at him the way she looks at a slope she doesn't trust.`,
      ],
    },
  ],

  acts: [
    {
      title: 'First Light',
      narration: `Reto found him at first light. Konrad Lauber lay on his back in the drift outside the generator shed, his headlamp in the snow beside him, its glass cracked. Snow had filled the folds of his jacket. Next to him, its shaft pushed deep into the drift as if someone had planted it there, stood Mira's ice axe. The pick was dark.

The phone line is down. There is no signal in the house. Reto's rescue radio reaches the valley, and the valley says: stay inside, touch nothing, no helicopter can fly until the wind drops. Ulla has examined him on the kitchen floor, by the stove. Reto has covered him with the first thing to hand: the runner from the back stairs.

No one came up the road. Whoever went out to that shed came back in, and is in the house still.

Konrad's right hand was frozen shut around something. It has taken an hour beside the stove to open it.`,
      hostNotes: `Read slowly. Pause after "The pick was dark." Before the last paragraph, let the room go quiet; dim the lights if you can. Then reveal the act 1 clues one at a time, starting with the scrap of paper. Pronunciation: Gufer GOO-fer; Lärchenried LAIR-khen-reed; Schattengletscher SHAH-ten-gletch-er; Grauhorn GROW-horn; Zenklusen TSEN-kloo-zen; Imesch EE-mesh; Kalbermatten KAHL-ber-mat-ten; Aydın eye-DUN; Bregy BRAY-ghee.`,
      directions: [
        { to: 'jana', text: `Be the one who notices, reluctantly, that the scrap could be addressed to "Erika". Then defend her, which makes it worse. Mention, as if it means nothing, that her room was empty when you went down in the dark. Offer to read the snow by the shed for everyone: say the wind has scoured away anything useful. That is true.` },
        { to: 'erika', text: `Someone will bring up the sleeping drops before long. Decide now: admit you drugged Konrad, or deny it and let it be your word against Ulla's. Whatever you do, don't say yet why you wanted him asleep.` },
        { to: 'selin', text: `Konrad's notebook names you. Have an answer ready for what "120" means before anyone asks. You can say it was a donation he'd promised your glacier station. That's half true.` },
        { to: 'matti', text: `You're the famous one; people expect you to take charge. Do it. A man organising everyone is a man nobody asks where he was at one o'clock.` },
        { to: 'reto', text: `You found him. Tell it the way a guide would: plainly, in order, no adjectives. Keep your hands in your pockets.` },
        { to: 'ulla', text: `You're the only doctor in the house. Give your findings. You decide whether to mention the smell of Erika's tincture now, later, or never.` },
        { to: 'dominik', text: `Konrad's withdrawal letter is out, and it makes you the man with the most obvious reason in the house. Get ahead of it: say you'd have talked him round, given time. And don't ask about the land yet. Not today.` },
        { to: 'vera', text: `You're a stranger in a house with a dead man. Strangers get looked at first. Be useful, be quiet, and listen. Ask people what Konrad was like and let them talk.` },
        { to: 'anselm', text: `Offer to sit with Konrad in the cold room and pray. Notice who comes to the door and who can't look at what lies under the runner. Decide whether to tell the others that Konrad wanted to confess something this morning. If anyone learns you held that axe at midnight, you will have to explain why without explaining everything.` },
        { to: 'noah', text: `Jana has been very calm all morning. Too calm. Before you say anything about where she was in the night, find out what she is telling people. Then back it, or stay vague. And you saw Father Anselm in the boot room with the axe at midnight, if you need somewhere else for eyes to go.` },
      ],
    },
    {
      title: 'What the Ice Kept',
      narration: `By late morning Reto has the generator running again, and the house fills with its slow thud. When it caught, every light came on at once, and upstairs, in Konrad's empty room, his bedside lamp lit, as if he had just sat up in bed. The generator did not break down last night. Someone turned it off.

The wind has not dropped. Konrad has been moved to the cold room behind the kitchen. He lies under the stair runner between the crates of hotel wine, and nobody wants to be the one who walks past that door.

Erika brings Mira's tin to the kitchen table, and nobody stops her. The diary inside is a single block of grey paper, thirty winters thick. But near the end a few pages have survived, because they were written in pencil, and pencil does. Someone reads them out.

Then they turn to the last page, and the last page is not there. It has been torn out close to the spine. The paper, the faint squares and the pencil match the scrap from Konrad's hand.

The corner was in his hand. The rest of that page is somewhere in this house.`,
      hostNotes: `Let the generator idea land before moving on. When you reach "the last page is not there", stop for a beat. Then show the act 2 clues.`,
      directions: [
        { to: 'jana', text: `The valve. Say it first, before Reto does: of course you know where it is, Konrad showed you as a child. Being open about what everyone knows makes you look like the one person with nothing to hide. If anyone wonders who Mira's "her" is, look stricken and ask them. You do want to hear someone say it.` },
        { to: 'selin', text: `Your failed message is public, and it says "the photo". By this evening the group will have that photograph on the kitchen table whether you like it or not. Your only choice is whether you hand it over first, and how much of the last page you tell them before then. "K. heard me" would turn every eye onto Konrad, and onto everyone who loved Mira.` },
        { to: 'matti', text: `If people learn you weren't on the search, your book, your name and your film are finished. And since the diary was read out, you can't stop thinking about who Mira's "her" is.` },
        { to: 'dominik', text: `Erika inherits now. Find a quiet moment and talk to her about the land. Keep it respectful. Keep it soon.` },
        { to: 'anselm', text: `You know who Mira's "her" is. The seal binds you; it doesn't bind anyone else. Ask the questions that lead people to the dates: when Mira came home pregnant, when Jana was born.` },
        { to: 'ulla', text: `The diary says "U. won't help me." Everyone has turned to look at you. You can say U. could be anyone, or admit Mira asked you for help and you refused, without saying what help. Whatever you say, someone will ask what she wanted.` },
        { to: 'noah', text: `Konrad wrote everything down. If your loan is written down anywhere in that study, someone will find it, and then Jana will know. Think about what you say first.` },
        { to: 'erika', text: `Mira's "her" is Jana, and anyone who does the arithmetic will see it. If you want to be the one who tells her, you are running out of time.` },
      ],
    },
    {
      title: 'The Last Page',
      narration: `Late afternoon. The light goes early under the north face. The Grauhorn has been invisible all day, leaning over the house.

The power has held for six hours. On a laptop at the kitchen table, Selin's photograph, taken in a tent in September, is brightened, and brightened again, until lines that were only grey glaze come up out of the paper like something rising through ice.

Now you will hear what Mira wrote at the bottom of the crevasse, and to whom. Some of you knew part of it already, and kept quiet for thirty years.

The radio says the helicopter will come at first light. When it lands, the police will take statements and the house will stop being yours. Before then you have to decide what happened at the shed: who was waiting there in the dark when the generator died, and who came back.`,
      hostNotes: `Read the photograph clue aloud line by line, slowly. After "and to whom", pause for a long moment. Remind everyone that accusations are secret.`,
      directions: [
        { to: 'jana', text: `The photograph names you, and everyone is looking at you. You have never seen these words before: that is your line. Let them watch you take it in. Then turn it on the people who knew for thirty years and said nothing: Erika, Ulla, Matti. If the back stairs come up, remember Erika and Ulla sleep in the family wing too.` },
        { to: 'erika', text: `Your alibi is also your secret. You and Ulla were together from twenty past twelve to half past one, both hunting for the diary. Saying so clears you both, and tells everyone why you wanted it. Reto's attic window looks down on the kitchen window; he may have seen your candle. And the page was already gone at quarter to twelve, so whoever carried it to the shed had taken it before you got there, maybe before dinner.` },
        { to: 'ulla', text: `If Erika is accused, you can clear her and yourself: you were together from twenty past twelve until half past one. It costs you the thing you have hidden for thirty years. Decide.` },
        { to: 'matti', text: `The photograph has said, in front of everyone, what you never said in thirty years. You can deny it, or you can finally say it. And remember the porch: two lights at the shed, a cry, then dark.` },
        { to: 'selin', text: `Most of your secrets are out. What you can still give is the timeline: you were at the shed from quarter past to half past twelve, the generator was running, and the axe was still in the boot room when you came back. It costs you little now.` },
        { to: 'reto', text: `Say it, or carry it down the mountain: the tracks in 1996, the mortgage. Either way, what they need from you tonight is who knew where that valve was, who asked you which way Mira went, and what you saw in the kitchen window.` },
        { to: 'dominik', text: `The photograph has made Konrad a man who left his sister to die, and the lift is dead whatever happens. But you hold one fact nobody else does: Konrad meant to put the chalet in Jana's name. Erika inherits everything now; on Tuesday, the chalet would have been Jana's. Decide who you tell.` },
        { to: 'vera', text: `This is the moment to say who you are, or not. If you do, you can play them the dinner toasts from your phone, word for word. Konrad: "To Mira, whom the mountain kept." Erika: "Home at last." Matti, just her name. Jana: "To Mira, who never left."` },
        { to: 'noah', text: `Something surfaces that you've half-convinced yourself you dreamt. You woke once, barely, as Jana slid back into bed. Your phone said 1:20. Her feet were frozen, and her hair was cold and wet against your shoulder. Then you were asleep again.` },
      ],
    },
  ],

  clues: [
    // ───── act 0: the briefing ─────
    {
      id: 'belongings',
      act: 0,
      to: 'public',
      text: `What the ice gave back, laid out on newspaper in the boot room on Friday: Mira's red rucksack, split at the seams; a small steel wristwatch, stopped at 4:12; and her wooden-shafted ice axe, M.L. burned into the head. Her diary, in a dented tin box, is locked in Konrad's study. The key hangs inside the cuckoo clock in the hall, where it always has.`,
      pointsTo: [],
    },
    {
      id: 'house',
      act: 0,
      to: 'public',
      text: `The house. The front door opens into the hall, where Konrad keeps his coat, boots and big lamp; off it are the living room, his study and the main stairs to the guest rooms and Reto's attic. A passage leads back to the kitchen and the boot room, both with doors to the yard. The generator shed stands at the side corner of the yard, in view of the front porch and the back windows. From the boot room a narrow back stair climbs to the family wing: Konrad's room, Erika's, Jana's and the old nursery where Ulla sleeps. It is the only way up there.`,
      pointsTo: [],
    },

    // ───── act 1 ─────
    {
      id: 'scrap',
      act: 1,
      to: 'public',
      text: `What was in Konrad's fist: a torn corner of old squared paper, soft as cloth, two lines of faint pencil. The first line is torn through; only the letter "a" and a comma survive at the edge. Below it: "I did not leave y".`,
      pointsTo: ['jana', 'erika', 'ulla', 'vera'],
    },
    {
      id: 'notebook',
      act: 1,
      to: 'public',
      text: `Konrad's pocket notebook lies open on his desk at Saturday's page. The last entry, in his heavy capitals: "S.A. WANTS 120. MONDAY. LET HER TRY." Underlined twice.`,
      pointsTo: ['selin'],
    },
    {
      id: 'post-mortem',
      act: 1,
      to: 'ulla',
      text: `Your findings. One blow from the pick of the ice axe, above the left eye. He was facing whoever did it, close enough to touch, and he was not running. Death was quick, at about one o'clock. Upstairs, the kirsch glass on his bedside table smells of valerian and aniseed: the sleeping tincture you prescribe Erika. A dose like that would make a big man slow and clumsy.`,
      pointsTo: ['erika'],
    },
    {
      id: 'porch',
      act: 1,
      to: 'selin',
      text: `A little before one, unable to sleep, you looked out of your window at the front of the house. Matti was standing on the porch in the dark, no lamp, facing the shed. As you watched, he flinched hard, as if he had heard something out there. He stood a long while after that, until about ten past one, then went back in by the front door.`,
      pointsTo: ['matti'],
    },
    {
      id: 'kitchen',
      act: 1,
      to: 'matti',
      text: `When you came in from the porch at about ten past one, there was candlelight under the kitchen door and two women talking low: Erika and Ulla. You heard Erika say, "If she ever reads it, she'll never forgive either of us." Then Ulla: "Then she mustn't."`,
      pointsTo: ['erika', 'ulla'],
    },
    {
      id: 'withdrawal',
      act: 1,
      to: 'public',
      text: `On Konrad's desk, typed on hotel paper, dated Saturday and signed: "I withdraw from any agreement concerning the Lauber land at Gufer and the proposed glacier lift. I will not sell the ground my sister lay under." It was to go down to the valley on Monday, to the lift company in Zurich.`,
      pointsTo: ['dominik'],
    },

    // ───── act 2 ─────
    {
      id: 'valve',
      act: 2,
      to: 'public',
      key: true,
      text: `The generator didn't fail: its fuel valve was turned off by hand. The valve is stiff and hidden behind the tank at knee height; you would have to know exactly where it was to find it in the dark. Reto says five people in the house know it: Konrad; Jana, since she was a child; Erika, since the winter Konrad broke his leg; and Matti and Selin, whom he showed on Saturday afternoon.`,
      pointsTo: ['reto', 'jana', 'erika', 'matti', 'selin'],
    },
    {
      id: 'diary',
      act: 2,
      to: 'public',
      text: `The last readable entry in Mira's diary, dated 13 January 1996, at the hut: "K. says papers are papers. U. won't help me. Tomorrow I go down and I take her back, and they can all say what they like." After that, nothing but the torn stub.`,
      pointsTo: ['ulla', 'erika'],
    },
    {
      id: 'message',
      act: 2,
      to: 'public',
      text: `Selin's phone, charging in the kitchen now the generator runs, lights up with a failed message from last night, sent at 00:24: "He won't pay. You get the photo Monday. Run it." Not delivered.`,
      pointsTo: ['selin'],
    },
    {
      id: 'tracks',
      act: 2,
      to: 'reto',
      text: `Three people asked you about Mira's tracks this weekend. Matti on Friday, "for the new edition". Selin in the shed on Saturday, while you showed her the valve: "Was she found where the search looked?" And Jana in the corridor when you came in from digging: "Which way did her tracks go?" You told them all the truth: north.`,
      pointsTo: ['jana', 'selin', 'matti'],
    },
    {
      id: 'ruppen-file',
      act: 2,
      to: 'vera',
      fallback: 'reto',
      text: `In Konrad's desk, a folder marked RUPPEN. Inside, a photocopy of the January 1996 register of the Hotel Edelweiss in Zermatt. On 14 January: "M. Ruppen + 1", two nights. That is the night "The White Hour" says Matti spent searching the Grauhorn's north face by headlamp.`,
      pointsTo: ['matti'],
    },
    {
      id: 'cheque-stub',
      act: 2,
      to: 'erika',
      text: `In Konrad's study drawer, among the hotel ledgers: a 1996 bank guarantee "for Dr U. Zenklusen's practice", signed by Konrad. And one cheque stub from last October, in his capitals: "N. BRUNNER. 20,000. LOAN. NO PAPER." Noah Brunner is Jana's fiancé. Konrad never told you about either.`,
      pointsTo: ['ulla', 'noah'],
    },

    // ───── act 3 ─────
    {
      id: 'photograph',
      act: 3,
      to: 'public',
      key: true,
      text: `Selin's photograph of the last page, brightened until the glaze gives way. The top line: "My Jana,". Then: "I did not leave you. I was coming back for you. K. heard me. He looked down at me and he went away." And at the bottom, fainter, as if the pencil was failing: "Your father is Matti. He never came. Don't hate him."`,
      pointsTo: ['jana', 'matti'],
    },
    {
      id: 'toasts',
      act: 3,
      to: 'selin',
      key: true,
      text: `You replay Saturday's toasts. Konrad: "To Mira, whom the mountain kept." Erika: "Home at last." Matti said only her name. Jana: "To Mira, who never left." Only one other person at that table could have known the words "I did not leave you."`,
      pointsTo: ['jana'],
    },
    {
      id: 'stairs',
      act: 3,
      to: 'public',
      key: true,
      text: `Ulla lifts the stair runner off Konrad to lay him out, and holds it to the window. Erika had it beaten and relaid at six on Saturday evening; Reto pulled it up at first light, before anyone else was awake, to cover the body. The side that lay against him is damp and blank. On the tread side, tide lines of dried snowmelt: stockinged feet, one print to a step, from the boot-room end to the landing end. Every toe points up. None come down.`,
      pointsTo: ['erika', 'jana', 'ulla', 'noah'],
    },
    {
      id: 'kitchen-window',
      act: 3,
      to: 'reto',
      text: `With a clearer head you go over the night again. From the moment Konrad's lamp reached the shed until it dropped and went out, the kitchen window below you was lit by a single candle, throwing a yellow square onto the snow. Two shadows sat at the table in it, women by the shape of them. They never moved. Then you went for your boots.`,
      pointsTo: [],
    },
    {
      id: 'envelope',
      act: 3,
      to: 'ulla',
      text: `Laying Konrad out properly before the helicopter comes, you find an envelope in his inside pocket, addressed to you in his hand. Inside: "Ulla. After Monday I am telling Jana everything. Your name is on that paper. You will stand next to me when I do. K." Nobody else has seen it.`,
      pointsTo: ['ulla'],
    },
    {
      id: 'watch',
      act: 3,
      to: 'anselm',
      fallback: 'matti',
      text: `As Jana reaches for the coffee pot, her cuff rides up. On her wrist is a small, old-fashioned steel watch, its hands stopped at 4:12. Mira's watch is no longer on the newspaper in the boot room.`,
      pointsTo: ['jana'],
    },
  ],

  solution: {
    killer: 'jana',
    how: `Jana shut the generator's hidden fuel valve, knowing Konrad always went out to it himself, and waited for him in the shed with Mira's ice axe. When he came, slowed by Erika's sleeping drops, she showed him Mira's last page and struck him once with the pick. She returned in the dark by the boot room and the back stairs.`,
    why: `On Saturday afternoon Jana read the last page of Mira's diary and learned that Mira was her mother, and that in 1996 Konrad had heard his sister calling from a crevasse, looked down, and walked away, before raising her daughter as his own.`,
    reveal: [
      `Konrad Lauber was killed by Jana, the girl he raised as his daughter, with her mother's ice axe.`,
      `On Saturday afternoon, while Konrad and Reto dug out the shed, Jana took the key from the cuckoo clock, opened Mira's tin and found the last page written to her. She tore it out, slipped Mira's watch onto her wrist, and asked Reto, for the first time in her life, which way Mira's tracks had gone.`,
      `At dinner she gave herself away once. Everyone else toasted a woman the mountain had taken; Jana said "To Mira, who never left," answering words only she and Selin had read.`,
      `At twenty to one she went down the back stairs, past Erika's empty room, took the axe from the boot room and shut the fuel valve Reto had shown her as a child. Reto saw her light cross to the shed, then saw Konrad's follow from the front door.`,
      `Konrad came slow and clumsy from Erika's drops. Jana held up the page and asked him if it was true, then struck him once, face to face; as he fell he clutched the page and tore off its corner: "…a, I did not leave y…".`,
      `She planted the axe beside him, crossed the yard in the dark and climbed the back stairs in wet socks. Since first light Konrad has lain under the runner that carries her footprints: every one going up to the family wing, none coming down.`,
      `Five people in the house knew where that valve was: Jana, Erika, Matti, Selin and Reto, and anyone who found it for themselves slept on the guest side. The runner says the killer went up the back stair, and only two of the five sleep up there: Jana and Erika. Selin, Matti and Reto sleep on the guest side.`,
      `Erika was in the kitchen: Reto watched her shadow and Ulla's in the candlelit window from the moment Konrad's lamp reached the shed until it went out. Matti and Selin clear each other, because she watched him flinch on the porch at the sound of the blow. Noah, if he came up, never knew the valve; he only felt her slip into bed at twenty past one with frozen feet.`,
      `Why: on 14 January 1996 Konrad climbed to the hut to stop his sister taking back her child, and she set off down the short way, north over the Schattengletscher. Her watch stopped at 4:12, when she fell; at half past four Reto saw Konrad come down off the col alone, and that evening Konrad told him the tracks going north were his own. In his pocket was a letter promising to tell Jana everything after the funeral: he meant to tell her on Tuesday.`,
    ],
  },

  detectiveRole: {
    name: 'The Patroller',
    brief: `You are a volunteer with the Lärchenried mountain rescue. You drove the hotel's supplies up on Saturday morning, an hour before the avalanche closed the road, and you have been snowed in like everyone else. You slept in the little room over the garage and heard nothing. Reto's radio has put you in touch with the police in the valley, and they have asked you to keep order. You knew none of these people before Saturday and have no secrets. Ask where everyone was between midnight and half past one, who knew the generator, and who had reason to want Konrad dead. Make your secret accusation at the end like everyone else.`,
  },
};

export default story;
