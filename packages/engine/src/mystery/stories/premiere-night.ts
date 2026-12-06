import type { Story } from '../story';

const story: Story = {
  id: 'premiere-night',
  title: 'Under Embargo',
  tagline: 'The review is under embargo until the premiere. The critic didn’t make it that far.',
  tone: 'comedic',
  setting:
    'Villa Sentinelle, on the cliffs above the Port-Sylvaine Film Festival on the French Riviera, present day: the night before a much-hyped premiere.',
  minPlayers: 8,
  maxPlayers: 14,

  intro: `Port-Sylvaine, on the French Riviera. The film festival is four days old, the yachts are in, and the whole town smells of sun cream and ambition.

Tomorrow night the festival opens its gala with The Long Sunday: three hours and fifty-one minutes, in black and white, of a man waiting for a ferry. Seven years in the making. It is either a masterpiece or a hostage situation, and only one opinion counts.

Ambrose Pell has been chief critic of The Meridian for thirty years. In that time he has given five stars four times. He types his reviews on an electric typewriter older than most of you, shows nobody a word before it is printed, and ends every festival review with a P.S. about somebody at the festival. People have left the business over a P.S.

He saw the film this afternoon. His review is under embargo until the end credits roll tomorrow night.

Tonight the producer, Olympia Sarkis, is throwing the pre-premiere party at Villa Sentinelle, on the cliffs above the bay. Ambrose arrived at five past ten, said something quiet to almost every one of you, and climbed the outside stair of the old watchtower at the end of the terrace to write. Soon the whole terrace could hear typing.

The fireworks are at a quarter to midnight.`,

  victim: {
    name: 'Ambrose Pell',
    description:
      "71, chief film critic of The Meridian for thirty years. Five stars four times in his career; a one-word review when he's bored ('No.'); a P.S. at the end of every festival review, about somebody at the festival. Types on an electric typewriter he has carried to every festival since 1979, shows nobody a word before it's printed, and has been called 'the last man in Europe who can close a film in a sentence'.",
  },

  characters: [
    // ------------------------------------------------------------------ core
    {
      id: 'olympia',
      name: 'Olympia Sarkis',
      role: 'Producer of The Long Sunday, and tonight’s host',
      pronouns: 'she/her',
      core: true,
      costume: 'Gold, everywhere: a kaftan, a big necklace, a glass that is never empty.',
      publicBio:
        "Independent producer and owner of Villa Sentinelle, where you are all drinking her wine. Put seven years and, as she likes to say, 'every penny I have' into The Long Sunday. Married to a perfume magnate who is never here. Throws the best party of every festival.",
      backstory: `You are Olympia Sarkis. You have produced eleven films and believed in every one of them, which is how you came to be broke in a villa worth eleven million euros.

'Every penny I have' is not a figure of speech. The villa is mortgaged to a very patient man in Monaco called Monsieur Brack, and his patience runs out on Monday. If The Long Sunday sells, you keep the house. If it flops, he gets the house, the furniture and probably the fireworks. You couldn't afford real wine for tonight, so Mathis made some.

Mathis is the other thing. You've been seeing him for five months. Your husband, Laurent, is in Gstaad with arrangements of his own, but a divorce now would end the money that keeps the lights on. You got Mathis the sommelier job so Benedikt would notice him: he's an actor, and Benedikt is casting.

At the bar Ambrose kissed your hand and said, 'Lovely villa. Whose is it?'

At half past eleven you went to your study to take a call from Monsieur Brack. It ended just before the fireworks. You slipped down to the cellar to meet Mathis, and came back up at about ten past twelve.

Play Olympia as the perfect host on the edge of a breakdown: generous, loud, and topping everyone up.`,
      secrets: [
        {
          id: 'olympia-mortgage',
          text: 'Villa Sentinelle is mortgaged to a lender in Monaco. If the film flops, you lose it on Monday.',
          weight: 3,
        },
        {
          id: 'olympia-mathis',
          text: "You've been secretly seeing Mathis for five months. During the fireworks you were with him in the cellar.",
          weight: 2,
        },
        { id: 'olympia-wine', text: 'The wine is fake. You told Mathis to relabel supermarket Merlot.', weight: 1 },
      ],
      goals: [
        {
          id: 'olympia-ready',
          text: 'Get Benedikt to tell you, in front of a witness, that the premiere is ready to go ahead tomorrow.',
          points: 3,
        },
        {
          id: 'olympia-money',
          text: 'Get someone at the party to promise out loud to put money into your next film. Any amount counts.',
          points: 2,
        },
        {
          id: 'olympia-speech',
          text: 'Get Isadora to promise she will thank you and the villa in her award speech.',
          points: 1,
        },
      ],
      knows: [
        "At about ten past ten, Ambrose leaned in and said something to Celeste at the bar. You caught only two words: 'forty-one'. Celeste laughed far too loudly and dropped a canapé into the pool.",
        "Benedikt has asked you twice tonight whether you have twenty thousand euros. In cash.",
        "This afternoon Isadora asked your housekeeper whether 'the little bridge to the tower' still opens.",
        "Ambrose's column called Zara Quill 'the end of criticism' last month. She has been telling everyone the festival 'needs new voices'.",
      ],
    },
    {
      id: 'benedikt',
      name: 'Benedikt Vorn',
      role: 'Director of The Long Sunday',
      pronouns: 'he/him',
      core: true,
      costume: 'A black polo neck in spite of the heat, a long scarf, sunglasses after dark, an orange in one pocket.',
      publicBio:
        "Auteur. The Long Sunday is his first film in seven years: a man waits for a ferry for three hours and fifty-one minutes, including an eleven-minute single take of him peeling an orange. Calls his audience 'the witnesses'. His last film got a one-word review from Ambrose Pell. He found the body.",
      backstory: `You are Benedikt Vorn, and you are a genius, which is exhausting for everyone, you most of all. Your last film, Rain, Mostly, got one word from Ambrose Pell: 'Mostly.' It took you seven years and Olympia's entire fortune to answer him.

The Long Sunday is the answer. You have never watched it all the way through. You fall asleep at about minute 140, every time, which you tell yourself shows how restful it is.

This afternoon something worse happened. The only premiere copy of the film, a hard drive the size of a sandwich, was in your bag, and your bag went to Monaco in a taxi. The driver has it. He wants twenty thousand euros, in cash, and a speaking part. The premiere is in nineteen hours.

At twenty to eleven you climbed the tower stair to beg Ambrose for mercy. You shouted. Everyone heard. At half past eleven you went down to the boathouse to bargain with the taxi driver, and you were on the phone until nearly twenty past twelve. You promised him Kit's old part. Then you climbed the tower stair to beg again, and found Ambrose dead.

Play Benedikt as grand, wounded and permanently on the verge. Peel your orange when stressed.`,
      secrets: [
        {
          id: 'benedikt-drive',
          text: 'The only premiere copy of The Long Sunday is in a taxi in Monaco. The driver wants €20,000 in cash and a speaking part.',
          weight: 3,
        },
        {
          id: 'benedikt-kit',
          text: "You cut Kit's only scene a month ago, and tonight you offered Kit's part to a taxi driver.",
          weight: 2,
        },
        { id: 'benedikt-asleep', text: 'You have never watched your own film to the end. You fall asleep at minute 140.', weight: 1 },
      ],
      goals: [
        {
          id: 'benedikt-cash',
          text: 'Get someone to promise you €20,000 in cash by morning, without telling them what it is for.',
          points: 3,
        },
        {
          id: 'benedikt-art',
          text: "Get Kit to agree, in front of a witness, that cutting their scene was 'artistically necessary'.",
          points: 2,
        },
        { id: 'benedikt-brave', text: "Get at least two people to call The Long Sunday 'brave' to your face.", points: 1 },
      ],
      knows: [
        "Ambrose's whisper to you at the bar: 'Three hours fifty-one, Benedikt. I'll be brief.'",
        "Olympia has asked twice tonight whether you 'need anything', in the voice of someone who needs something.",
        "Every time you walk past the bar, the sommelier starts doing what looks like a monologue at the wine.",
      ],
    },
    {
      id: 'remy',
      name: 'Rémy Valcourt',
      role: 'Star of The Long Sunday',
      pronouns: 'he/him',
      core: true,
      costume: 'Open-necked white shirt, a cigarette he never lights, an air of profound disappointment.',
      publicBio:
        "The face of French cinema abroad: two Golden Lighthouses for Best Actor, a fragrance called Ennui, and a scowl insured for millions. Plays the man waiting for the ferry. Says 'Ah, bof' a great deal. Does not give interviews in English, for reasons of the soul. Staying in the guest wing tonight.",
      backstory: `You are Rémy Valcourt. You were born Raymond Vallance, in Swindon, above a carpet shop.

At drama school in Bristol you were cast as a Frenchman, did the accent for a term, signed with an agent who assumed you were French, and never stopped. That was twenty-three years ago. You learn your lines phonetically. Your 'accent coach' is Pauline from next door to your mum. You have two Golden Lighthouses, a fragrance, and a mother who rings every night at half past eleven.

Ambrose Pell reviewed your student play in 1999. Tonight at the bar he put a hand on your shoulder and said, 'Bonsoir, Raymond.'

At twenty-five past eleven you went up to your room in the guest wing, between Isadora's and Celeste's, shut the door and video-called your mum in your own voice, one earbud in, until about ten past twelve. She told you about the carpet shop and asked whether you're eating. Then you went back down to the terrace. Nobody can ever know about that call: a man with a carpet-shop accent cannot sell a fragrance called Ennui.

Play Rémy as brooding, wounded and very, very French. If anyone speaks French to you, be too upset to answer.`,
      secrets: [
        { id: 'remy-swindon', text: 'You are Raymond Vallance from Swindon. You are not French.', weight: 3 },
        {
          id: 'remy-call',
          text: 'During the fireworks you were in your room on a video call with your mum, in your real accent.',
          weight: 2,
        },
        { id: 'remy-phonetic', text: "You don't speak French. You learn every line phonetically.", weight: 1 },
      ],
      goals: [
        {
          id: 'remy-french',
          text: "Reach the accusations without anyone saying out loud, to your face, that you aren't French.",
          points: 3,
        },
        {
          id: 'remy-whispers',
          text: 'Before act 3, find out what Ambrose whispered at the bar to at least three other people.',
          points: 2,
        },
        {
          id: 'remy-isadora',
          text: 'Get Isadora to say something to you in French, and answer it convincingly.',
          points: 1,
        },
      ],
      knows: [
        "Kit cried in the loo for an hour this afternoon, after a meeting with Benedikt.",
        "At the bar Ambrose kissed Olympia's hand and said, 'Lovely villa. Whose is it?' She went white.",
        "Mathis described your wine as 'a forest after an argument'. Olympia laughed much too hard.",
        "Isadora told you at dinner that she has 'buried better critics than Ambrose Pell', then asked for a stronger drink.",
      ],
    },
    {
      id: 'isadora',
      name: 'Isadora Klee',
      role: 'Screen legend; tomorrow’s Honorary Golden Gull',
      pronouns: 'she/her',
      core: true,
      costume: 'A turban, a kaftan and enormous sunglasses. Optional: something small and gold under one arm.',
      publicBio:
        "Star of forty films and three marriages that anyone knows about. Plays ninety seconds as the ferry ticket seller in The Long Sunday. Receives the festival's Honorary Golden Gull tomorrow night, was handed it a day early for the photographers, and carried it around all evening. Staying in the guest wing tonight.",
      backstory: `You are Isadora Klee. In 1979 yours was the most photographed face in Europe, and you still sit as if someone is about to take your picture. You travel with your own case of real champagne, because you have tasted other people's.

In 1987, in Gibraltar, after a long lunch, you married Ambrose Pell. It lasted eleven days. On the twelfth he reviewed your film and wrote that you had 'two expressions, and one of them is a hat'. You walked out, and neither of you ever bothered with a divorce. In law you are still Mrs Pell. Nobody alive knows.

Now you are engaged to Tomás, a retired Argentine polo player of eighty-one who wants a spring wedding, which needs a divorce. Tonight at the bar Ambrose whispered, 'Thirty-nine years, Izzy. Happy anniversary.'

You know this villa: you stayed here in 1979, avoiding a prince. At ten to eleven you crossed the little covered bridge from the guest wing to the tower to demand your divorce. Ambrose laughed and said he'd 'think about it in the P.S.'. You threw the Gull at him. You missed. It landed on the sofa, and you were far too proud to pick it up. You went back over the bridge, went to bed, and slept like a stone until the screaming.

Play Isadora as grand, funny and unshockable. Grief is beneath you. So is panic.`,
      secrets: [
        { id: 'isadora-married', text: 'You have been legally married to Ambrose Pell since 1987.', weight: 3 },
        {
          id: 'isadora-tower',
          text: 'At about eleven you crossed the bridge to the tower, threw the Gull at Ambrose, missed, and left it there.',
          weight: 2,
        },
        { id: 'isadora-tomas', text: "You're engaged to an eighty-one-year-old polo player called Tomás.", weight: 1 },
      ],
      goals: [
        {
          id: 'isadora-gull',
          text: 'Get Olympia to promise, in front of a witness, that your Gull will still be presented tomorrow night.',
          points: 3,
        },
        {
          id: 'isadora-apology',
          text: 'Find out who has been telling people you did it, and make them apologise in front of a witness.',
          points: 2,
        },
        {
          id: 'isadora-french',
          text: 'Get Rémy to hold a conversation with you in French for one full minute.',
          points: 1,
        },
      ],
      knows: [
        "Benedikt asked you this afternoon whether you knew anyone who keeps twenty thousand euros in cash. You do. Not for him.",
        "Zara Quill walked out of this afternoon's press screening after about ten minutes. You were in the row behind. She posted her review from the lobby.",
        "The 'Château Sentinelle 2009' tastes exactly like the wine they served on a ferry to Corsica in 1994.",
        "From 1979 you remember the old service stair: it runs from the wine cellar straight up to the guest-wing landing, right beside the door to the bridge. Anyone in the cellar could be at that door in a minute without crossing the terrace.",
      ],
    },
    {
      id: 'celeste',
      name: 'Celeste Marchbanks',
      role: 'Publicist for The Long Sunday; founder of Marchbanks PR',
      pronouns: 'she/her',
      core: true,
      killer: true,
      costume: 'All white, a headset, a clipboard, sunglasses pushed up into the hair.',
      publicBio:
        "Founder of Marchbanks PR in London, the most sought-after film publicist in Europe, and the woman running tomorrow's premiere. Calls everything 'breathtaking', including the canapés. Has represented Rémy Valcourt since his first fragrance. Has never, by her own account, had a bad night. Staying in the guest wing tonight.",
      backstory: `You are Celeste Marchbanks: twenty-six years in film publicity, your name on the door, and a reputation for results. Your clients' films always seem to get Ambrose Pell.

They don't, actually. Years ago a film of yours opened to nothing but shrugs, so you put a line on the poster: 'A masterpiece. — Ambrose Pell.' He had never written it. Nobody checked. Ambrose doesn't look at posters; he says he doesn't do bus stops. So you did it again. 'Unmissable.' 'I wept.' Forty-one posters and counting. Clients flocked to you because Marchbanks films 'always get Pell'. Three of Olympia's films are among them, and she has no idea. Tomorrow's posters are already printed. Guess whose name is on them.

Tonight, at ten past ten, Ambrose leaned in at the bar and said one word: 'Forty-one.' Then he went up to the tower to write. You popped up to the guest wing for a phone charger at ten to eleven, and spent the next hour being breathtaking at people while your knees shook.

Ambrose is dead now, and you killed him. Read your killer brief carefully.

Play Celeste as the warmest person in the room: hands on arms, tissues for the grieving, a plan for everything. You are shocked, tearful, and sure the review should be published in his memory. Every crisis is an opportunity. That isn't an act. That's you.`,
      killerTruth: `At half past eleven you told the terrace you had to ring LA, left your phone charging in your room, and at 23:41 crossed the covered bridge to beg. Ambrose had just finished. He read you his P.S.: forty-one posters, the invoices, your firm named at the closing night. The fireworks began. Isadora's Gull was on the sofa. You hit him once.

You grabbed all three pages and crossed back at 23:57. In the guest wing's only working loo you flushed pages two and three; it took eleven goes. Page one was a five-star rave. You couldn't destroy it. At 00:16, by reflex, you emailed your press list an embargoed release quoting it. At twenty past twelve you slipped page one into Benedikt's jacket.

Your story: a video call to LA, on your laptop, in your room. LA did the talking; you never answer your phone on a call. 'Forty-one' is your table number at tomorrow's dinner, by the loos. If the release surfaces, you write a five-star release for every film, and you'd read page one in Benedikt's jacket first.`,
      secrets: [
        { id: 'celeste-killer', text: "You killed Ambrose Pell with Isadora's Golden Gull during the fireworks.", weight: 3 },
        {
          id: 'celeste-posters',
          text: 'For years you have invented Ambrose Pell quotes for your clients’ posters. Forty-one of them.',
          weight: 3,
        },
        {
          id: 'celeste-pages',
          text: "You flushed pages two and three of his review, and planted page one in Benedikt's jacket.",
          weight: 2,
        },
      ],
      goals: [
        { id: 'celeste-escape', text: 'Make sure someone other than you is the most accused at the end.', points: 3 },
        {
          id: 'celeste-publish',
          text: "Get the group to agree that Ambrose's review should be published as soon as possible, in his memory, whatever it says.",
          points: 2,
        },
        { id: 'celeste-who', text: 'Find out whether Ambrose told anyone else what was in his P.S.', points: 1 },
      ],
      knows: [
        "At the bar Ambrose told Mathis, loudly enough for you to hear: 'Supermarket Merlot with a sticker on, and you know it.' Mathis went the colour of the wine.",
        "Isadora has carried that Gull all evening and told at least two people she'd like to 'introduce it to Ambrose'.",
        "Kit's only scene was cut from the film a month ago. Kit's famous parents don't know. You've been telling journalists 'no comment'.",
        "Zara Quill had a long lunch with The Meridian's editor on Tuesday. Word is there's a job going.",
        "Benedikt's last film got one word from Ambrose: 'Mostly.' It was called Rain, Mostly.",
      ],
    },
    {
      id: 'zara',
      name: 'Zara Quill',
      role: 'Film influencer, @QuillTakes',
      pronouns: 'she/her',
      core: true,
      costume: 'Something bright and very online; a phone held at arm’s length at all times.',
      publicBio:
        "Reviews films in fifteen seconds for 3.1 million followers, with a rating in pineapples. The first influencer ever given press accreditation at Port-Sylvaine, which Ambrose Pell called 'the end of criticism' in print. Has been filming the party all night. On Celeste's press list for the film.",
      backstory: `You are Zara Quill, twenty-six, and you are the future, whether or not the future asked for you. You review films in fifteen seconds and rate them from one to five pineapples.

Secret one: you don't always watch the films. You walked out of The Long Sunday's press screening after eleven minutes and posted 'a meditation. 4 pineapples' from the lobby.

Secret two: last week The Meridian's editor offered you a job, 'next-generation critic', starting in September, in Ambrose's slot. He was being eased out after this festival. He didn't know. Or perhaps he did: tonight at the bar he murmured, 'Minute eleven, Zara. Give my regards to my editor.'

At ten past eleven you climbed the tower stair to film a confrontation: Critic versus Creator, part one. He listened for ten seconds, took your phone and dropped it out of the window into the champagne bucket at the bottom of the stair. You came down, fished it out (dead), left it in a bowl of rice in the kitchen, fetched your backup phone, and went live on the terrace at twenty past eleven, with the tower over your shoulder, until long after the screaming.

Play Zara as fearless, fast and always filming. Narrate everything as if it's content. Rate people in pineapples.`,
      secrets: [
        { id: 'zara-job', text: "The Meridian has offered you Ambrose's job, starting in September.", weight: 3 },
        {
          id: 'zara-minute',
          text: 'You walked out of The Long Sunday after eleven minutes and reviewed it anyway.',
          weight: 2,
        },
        {
          id: 'zara-tower',
          text: 'You went up to the tower at ten past eleven, and Ambrose threw your phone out of the window.',
          weight: 1,
        },
      ],
      goals: [
        {
          id: 'zara-theory',
          text: 'At the accusation, accuse the killer, having first got two other people to agree with your theory out loud.',
          points: 3,
        },
        {
          id: 'zara-takes',
          text: "Film (or pretend to film) a fifteen-second 'take' on the night from at least three suspects.",
          points: 2,
        },
        {
          id: 'zara-plot',
          text: 'Get Rémy to tell you what happens in The Long Sunday after minute eleven, without him realising why you ask.',
          points: 1,
        },
      ],
      knows: [
        "Kit has four hundred followers on their own account, and somehow knows a lot of gossip before it's posted anywhere.",
        "Rémy's accent slipped at this afternoon's photocall when a pigeon stole his croissant. For one word he sounded like a man from a market town in England.",
        "Mathis told you this wine had 'notes of a forest after an argument'. You've done wine content. That was not wine talk.",
      ],
    },
    {
      id: 'kit',
      name: 'Kit Ashdown-Lowe',
      role: 'Actor; plays the ferryman’s son in The Long Sunday',
      pronouns: 'they/them',
      core: true,
      costume: 'Vintage designer worn carelessly: an expensive jacket over a band T-shirt.',
      publicBio:
        "Only child of screen legends Dominic Ashdown and Marianne Lowe, who fly in tomorrow for what every magazine is calling 'Kit's debut'. Plays the ferryman's son in The Long Sunday. Everyone says Kit has 'such a famous face', which is technically true of both their parents. Staying in the guest wing tonight.",
      backstory: `You are Kit Ashdown-Lowe, twenty-two, and you have never had to audition for anything, which is the problem. Your parents got you a part in The Long Sunday: the ferryman's son, two lines, both of them 'Papa'.

A month ago Benedikt cut your scene. You aren't in the film at all. Your parents land at noon tomorrow, and they have told every journalist in Europe about Kit's debut. You haven't told them. Tonight Ambrose, who saw the film this afternoon, kissed you on both cheeks and said, 'Lovely to not see you, darling.'

Your other secret: you are @SunloungerSpy, the anonymous gossip account that has had this festival in hysterics all week. Four hundred thousand followers. Your parents follow it.

At half past eleven you took a whole brie and a bottle of the Château Sentinelle to your room in the guest wing, to sulk. Your room is right next to the door at the end of the corridor. You stayed there until about ten past twelve, listening to the house through the walls, as you do. Just after midnight you posted about what you'd heard. After the scream you deleted it, in a panic.

Play Kit as charming, a little lost, and always angling for gossip. When cornered, become extremely interested in your phone.`,
      secrets: [
        { id: 'kit-cut', text: "You've been cut from The Long Sunday. Your famous parents don't know.", weight: 3 },
        { id: 'kit-account', text: 'You run @SunloungerSpy, the anonymous festival gossip account.', weight: 2 },
      ],
      goals: [
        { id: 'kit-scene', text: 'Get Benedikt to promise, in front of a witness, to put your scene back in.', points: 3 },
        {
          id: 'kit-gossip',
          text: "Collect two other people's secrets for @SunloungerSpy (get them confirmed, not guessed).",
          points: 2,
        },
        { id: 'kit-advice', text: 'Get Isadora to give you one piece of career advice.', points: 1 },
      ],
      knows: [
        "At the bar Ambrose whispered to Isadora, 'Thirty-nine years, Izzy. Happy anniversary.' She told him to go and type.",
        "Benedikt has been whispering 'Monaco' and 'cash' into his phone all day.",
        "You've drunk wine with your parents since you were nine. Whatever is in the 'Château Sentinelle 2009' bottles, it is not from 2009.",
      ],
    },
    {
      id: 'mathis',
      name: 'Mathis Garrigue',
      role: 'Sommelier for the evening',
      pronouns: 'he/him',
      core: true,
      costume: 'Black waistcoat, a silver tasting cup on a ribbon round the neck, a white cloth over one arm.',
      publicBio:
        "Sommelier hired for the night, from 'one of the great wine families of Burgundy', according to Olympia. Has been pouring the house Château Sentinelle 2009 all evening from his bar at the foot of the tower, and describing it in ways nobody has heard before.",
      backstory: `You are Mathis Garrigue, thirty-one, from Lyon, and you are an actor. You have been an actor for nine years, mostly as a corpse in a television detective series. You know nothing about wine. Until tonight you thought a sommelier was a kind of fish.

Olympia Sarkis, whom you have been seeing secretly for five months, got you this job so Benedikt Vorn would notice you. The 'Château Sentinelle 2009' is six-euro supermarket Merlot. This afternoon you steamed off the labels and printed new ones on Olympia's inkjet, because she can't afford real wine and nobody can know why.

At ten past ten Ambrose Pell sniffed his glass and said, loudly enough for the end of the bar, 'Supermarket Merlot with a sticker on, and you know it.'

At twenty to twelve you told the bar you were fetching champagne from the cellar. You met Olympia there. At about midnight, wanting one real bottle for a toast, you crept up the old service stair to the guest wing and took a bottle of Isadora's own champagne from her room. She was snoring. On the landing, somebody in the loo was flushing and flushing. You went back down and drank it with Olympia, then went to the bar at about ten past twelve.

Play Mathis as a man giving the performance of his life: one hand behind the back, a lot of swirling, total commitment to every invented word.`,
      secrets: [
        {
          id: 'mathis-actor',
          text: "You are not a sommelier. You're an out-of-work actor who knows nothing about wine, and the 'Château Sentinelle 2009' is supermarket Merlot you relabelled.",
          weight: 2,
        },
        {
          id: 'mathis-champagne',
          text: "At about midnight you went up the service stair and stole a bottle of Isadora's champagne from her room while she slept.",
          weight: 2,
        },
        {
          id: 'mathis-olympia',
          text: 'You and Olympia are secretly together. During the fireworks you were in the cellar with her.',
          weight: 2,
        },
      ],
      goals: [
        {
          id: 'mathis-audition',
          text: 'Perform your ninety-second audition piece for Benedikt (any speech will do) and get him to say one nice thing about it.',
          points: 3,
        },
        {
          id: 'mathis-notes',
          text: 'Get three different people to repeat one of your wine descriptions back to you.',
          points: 2,
        },
        { id: 'mathis-good', text: "Get someone who doubts the wine to agree out loud that it's 'very good'.", points: 1 },
      ],
      knows: [
        "Isadora refused your wine all evening and drank from her own bottle.",
        "Benedikt keeps peeling oranges and saying 'Monaco' under his breath.",
        "Kit has had four glasses and asked you twice whether 'a person can be taken out of a film after it's finished'.",
      ],
    },

    // -------------------------------------------------------------- optional
    {
      id: 'fen',
      name: 'Fen Hadley',
      role: 'Ambrose Pell’s assistant of fourteen years',
      pronouns: 'he/him',
      core: false,
      costume: 'A rumpled linen suit, two bags, and a spare coat that isn’t his.',
      publicBio:
        "Ambrose Pell's assistant, driver, researcher and coat-carrier since 2012. Knows Ambrose's habits better than anyone alive, and has the look of a man who has held someone else's umbrella for fourteen years.",
      backstory: `You are Fen Hadley, forty-four. For fourteen years you have carried Ambrose's coat, booked his tables, changed his typewriter ribbon every morning and been introduced to producers as 'the boy'.

Ambrose never shows anyone a review before it's printed, not even you. But you can read his moods, and for two years you've been selling them. A man in Andorra runs a private book on Pell's stars at every festival, and you tip him off for a cut. After this afternoon's screening Ambrose muttered, 'Two... hours too long, and my knees.' You texted Andorra: two stars, tops. They have bet eighty thousand euros on it. If the review is any better, you owe a man in Andorra an explanation you can't give.

Your other secret: you have had Ambrose's obituary written since 2020. You update it monthly. It's very good.

Tonight you drove Ambrose here, then ate in the kitchen with the caterers from half past eleven until the scream, texting Andorra.

Play Fen as devoted, exhausted and quietly furious, with a kind word for Ambrose always ready, just slightly too late.`,
      secrets: [
        {
          id: 'fen-bets',
          text: "You tip off a bookmaker in Andorra about Ambrose's star ratings, for a cut. Today you told them 'two stars'.",
          weight: 3,
        },
        { id: 'fen-obit', text: "You've had Ambrose's obituary written since 2020.", weight: 1 },
      ],
      goals: [
        {
          id: 'fen-suppress',
          text: "Persuade the group that Ambrose's review must not be published until his editor has seen all of it.",
          points: 3,
        },
        {
          id: 'fen-quotes',
          text: 'Collect three quotes about Ambrose for your obituary. At least one must be kind.',
          points: 2,
        },
        { id: 'fen-last', text: 'Find out who was the last person to see Ambrose alive (and admit it).', points: 1 },
      ],
      knows: [
        "Ambrose never, ever shows a review to anyone before it's printed. Not his editor. Not you.",
        "Ambrose hasn't given five stars since 2015. He told you he'd sooner give a kidney.",
        "In the car tonight Ambrose was humming. In fourteen years you have heard him hum four times.",
        "Ambrose keeps a creased photo in his wallet: a wedding on sunny steps, Gibraltar 1987, the bride in an enormous hat. He has never explained it.",
      ],
    },
    {
      id: 'tonino',
      name: 'Tonino Russo',
      role: 'A waiter from the catering firm',
      pronouns: 'he/him',
      core: false,
      costume: 'A waiter’s white jacket that doesn’t quite fit, a tray, and a suspicious bulge in one pocket.',
      publicBio:
        "Waiter, hired with the caterers from Nice. Has dropped more glasses tonight than the rest of the staff together, and has twice offered Isadora Klee a canapé from the wrong side. Very attentive. Always seems to be wherever something is happening.",
      backstory: `You are Tonino Russo, and you are not a waiter. You are the second-best paparazzo on the Riviera. The best is your cousin Enzo, and you would rather die than call him.

You paid a real waiter two hundred euros for his jacket and his shift. Your camera is the size of a cigarette packet and lives in your pocket. So far tonight you've got Isadora with her Gull, Rémy pulling faces when he thinks nobody's looking, and Olympia touching the sommelier's arm three times in a minute.

A murder at the party of the festival is either the best night of your career or the end of it, depending on whether anyone works out who you are before the gendarmes do. You've already sent three photos of the party to a magazine in Milan.

Fourteen glasses dropped. One canapé offered to a lamp. You have a terrible memory for orders and a perfect one for faces.

During the fireworks you followed Benedikt down to the boathouse, hoping he was meeting a lover. He was meeting a phone. You took his picture anyway.

Play Tonino as an eager, clumsy waiter who listens to everything and always has a tray in the way.`,
      secrets: [
        {
          id: 'tonino-pap',
          text: "You're a paparazzo, not a waiter, with a hidden camera full of tonight's guests.",
          weight: 3,
        },
        { id: 'tonino-milan', text: "You've already sold three photos of the party to a magazine in Milan.", weight: 1 },
      ],
      goals: [
        {
          id: 'tonino-confess',
          text: "Get someone to admit a secret in front of you. You're only the waiter, after all.",
          points: 3,
        },
        {
          id: 'tonino-cover',
          text: 'Reach the accusations with at least one person still believing you are a waiter.',
          points: 2,
        },
        { id: 'tonino-autograph', text: "Get Isadora's autograph for your mother.", points: 1 },
      ],
      knows: [
        "Fen Hadley spent the evening in the kitchen texting someone saved in his phone as 'ANDORRA'. Every reply made him paler.",
        "Rémy Valcourt says 'Ah, bof' whenever someone is watching, and checks his phone like a teenager when nobody is.",
        "Olympia touched the sommelier's arm three times in one minute. He wasn't pouring her anything.",
      ],
    },
    {
      id: 'augustin',
      name: 'Augustin Ferrand',
      role: 'Artistic director of the Port-Sylvaine Film Festival',
      pronouns: 'he/him',
      core: false,
      costume: 'A linen suit, the festival lanyard worn like a medal, a phone in each hand.',
      publicBio:
        "Artistic director of Port-Sylvaine for nineteen years, and the man who chose The Long Sunday to open the festival, calling it 'the film of the decade'. Knows everyone, kisses everyone, and has a seating plan for every argument.",
      backstory: `You are Augustin Ferrand, and for nineteen years you have run the second most glamorous film festival in France, which you call 'the first most interesting'.

Two problems. First, to lure this year's best films to Port-Sylvaine, you promised the Golden Lighthouse, the festival's top prize, to three different directors. Benedikt is one of them. The jury hasn't met yet. You are relying on charm and a long lunch.

Second, the bronze bust of the festival's 'founder' in the lobby, the one every guest is photographed beside, is your own face, aged forty years by a sculptor in Grasse. The real founder was a hotelier nobody remembers. You unveiled it yourself, with tears.

Ambrose knew about the first. At the bar he said, 'Three Lighthouses, Augustin? Even you can count to one.'

You also know the waiter. He is a paparazzo called Russo, whom you've had thrown out of the festival twice. You haven't decided whether to say so.

During the fireworks you were in the lower-garden pergola, alone, rehearsing tomorrow's opening speech to a statue.

Play Augustin as smooth, delighted to see everyone, and one bad question away from collapse.`,
      secrets: [
        {
          id: 'augustin-lighthouses',
          text: "You've promised the Golden Lighthouse to three different directors, Benedikt among them.",
          weight: 3,
        },
        { id: 'augustin-bust', text: "The bust of the festival's 'founder' in the lobby is your own face.", weight: 2 },
      ],
      goals: [
        {
          id: 'augustin-premiere',
          text: 'Get both Olympia and Isadora to say, out loud, that the premiere goes ahead tomorrow.',
          points: 3,
        },
        {
          id: 'augustin-tower',
          text: 'Before act 3, get two people to admit they were in the tower tonight before Benedikt found the body.',
          points: 2,
        },
        {
          id: 'augustin-scene',
          text: 'Get Isadora to describe her scene in the film, so you can quote it in your speech.',
          points: 1,
        },
      ],
      knows: [
        "The 'waiter' who keeps dropping glasses is Tonino Russo, a paparazzo you've had thrown out of the festival twice.",
        "Isadora told you she'd 'rather melt that Gull down for earrings than take it from this festival', then refused to let go of it.",
        "Zara Quill's accreditation was your idea. The old critics have not forgiven you.",
      ],
    },
    {
      id: 'solveig',
      name: 'Solveig Lund',
      role: 'A Swedish dentist on holiday, apparently',
      pronouns: 'she/her',
      core: false,
      costume: 'A slightly too blonde wig, sensible shoes, a cardigan over an evening dress.',
      publicBio:
        "Introduces herself as Inga, a dentist from Malmö who 'loves the cinema'. Nobody is sure who invited her. Has an unusually firm opinion about the third act of every film at the festival.",
      backstory: `You are Solveig Lund, and you are not a dentist. You are the president of this year's festival jury.

Jury members are forbidden, in writing, from attending filmmakers' parties. You came anyway, in a wig, because you have sat through nine films this week and wanted one evening of champagne and gossip. You borrowed the wig from a production of Hedda Gabler.

Your second secret is worse. You've already decided the Golden Lighthouse goes to The Long Sunday. You haven't seen it. Nobody has. But it's three hours and fifty-one minutes long, and you respect a film that isn't afraid of you.

Ambrose saw through the wig in four seconds. 'Nice hair, Madam President.'

You know Augustin Ferrand well, and he knows you, so you have avoided him all night. During the fireworks you hid in the hedge beside the lower-garden pergola, because he walked in. He spent twenty minutes rehearsing tomorrow's speech to a statue. It was very moving. From the hedge you could also see the house, which matters more than you realised.

Play Solveig as warm, curious and extremely Swedish. Ask everyone about their teeth.`,
      secrets: [
        {
          id: 'solveig-jury',
          text: "You're Solveig Lund, the jury president, at a filmmaker's party in a wig. It's against every rule.",
          weight: 3,
        },
        {
          id: 'solveig-prize',
          text: "You've already decided The Long Sunday wins the Golden Lighthouse. You haven't seen it.",
          weight: 2,
        },
      ],
      goals: [
        {
          id: 'solveig-name',
          text: 'Reach the accusations without anyone saying your real name out loud.',
          points: 3,
        },
        {
          id: 'solveig-sentence',
          text: 'Get Rémy to sum up The Long Sunday in one sentence, in French.',
          points: 2,
        },
        {
          id: 'solveig-teeth',
          text: 'Give three people genuine dental advice, and get one of them to thank you for it.',
          points: 1,
        },
      ],
      knows: [
        "Every bottle of 'Château Sentinelle 2009' on that bar spells Château 'Chateua'.",
        "Two directors have each told you, in confidence, that Augustin promised them the Golden Lighthouse. You suspect Benedikt makes three.",
        "Rémy Valcourt said 'Bonsoir' to you in an accent you have only ever heard in English hotel bars.",
      ],
    },
    {
      id: 'hugo',
      name: 'Hugo Dunmore',
      role: 'World sales agent for The Long Sunday',
      pronouns: 'he/him',
      core: false,
      costume: 'A blazer over a T-shirt, a lanyard, and a phone that never leaves the ear.',
      publicBio:
        "Sells films to distributors around the world, from a phone, at speed. Has sold The Long Sunday to thirty-one countries in four days. Always has a deal on and a lanyard round his neck.",
      backstory: `You are Hugo Dunmore, and you have sold The Long Sunday to thirty-one countries in four days, which is a record, and a lie.

You told every one of those buyers you'd 'seen Pell's review' and that it was five stars. There was no review. You were going on Ambrose's track record with Marchbanks films and a gut feeling. If the review is anything less, thirty-one distributors will want their deposits back, and your company will be a phone and a lanyard.

At the bar Ambrose smiled at you and said, 'Thirty-one territories, Hugo. Let me know how it ends.'

Your second secret: you can't afford a hotel during the festival, so you've been sleeping on Olympia's speedboat at the villa's jetty. She doesn't know. You brush your teeth in the sea.

During the fireworks you were on the speedboat, watching Benedikt at the end of the boathouse pier, shouting at his phone. You didn't look at your email all night. You were saving the battery for buyers.

Play Hugo as a man permanently mid-deal: fast, friendly, and always closing.`,
      secrets: [
        {
          id: 'hugo-lie',
          text: "You told thirty-one distributors you'd seen Pell's review and that it was five stars. You hadn't.",
          weight: 3,
        },
        { id: 'hugo-boat', text: "You've been secretly sleeping on Olympia's speedboat.", weight: 1 },
      ],
      goals: [
        {
          id: 'hugo-page',
          text: 'Get someone to promise, in front of a witness, to send your buyers a photo of the review by morning.',
          points: 3,
        },
        {
          id: 'hugo-sell',
          text: 'Sell someone at the party the rights to The Long Sunday in one country. Any price, said out loud.',
          points: 2,
        },
        { id: 'hugo-room', text: 'Get Olympia to offer you a room at the villa tonight.', points: 1 },
      ],
      knows: [
        "'Inga the dentist' is Solveig Lund, president of the festival jury. You pitched her a film in Berlin.",
        "At the bar Ambrose said something to Augustin about 'three Lighthouses'. Augustin laughed, then left the terrace before the fireworks.",
        "Benedikt asked you for a twenty-thousand-euro advance this afternoon. In cash. You laughed. He didn't.",
      ],
    },
    {
      id: 'ilse',
      name: 'Ilse Vandermeer',
      role: 'Composer of The Long Sunday’s score',
      pronouns: 'she/her',
      core: false,
      costume: 'Black, layered, a pair of headphones round the neck at all times.',
      publicBio:
        "Dutch composer. Her score for The Long Sunday is a single cello note, held for three hours and fifty-one minutes, which an early viewer called 'unbearably pure'. Speaks rarely, and always in a whisper. Staying in the guest wing tonight.",
      backstory: `You are Ilse Vandermeer, composer, and the most celebrated single note in modern cinema is your fridge.

Two years ago you left a microphone running in your Rotterdam kitchen overnight. In the morning you found four hours of a low, pure, trembling hum. You sent it to Benedikt as a joke while you worked on the real score. He wept, called it 'a cello at the end of the world', and locked the film. You have been accepting compliments for the cello ever since. You can't play the cello.

The score is shortlisted for the festival's music prize. The fridge is still in your kitchen, humming away, unaware.

Ambrose said it to you at the bar, in front of half the room: 'Lovely fridge, Ilse.' Nobody understood. You laughed like a woman who didn't either.

During the fireworks you were in your room in the guest wing, recording them through the open window onto your phone, because you record everything now, just in case. You haven't listened back yet.

Play Ilse as intense, mysterious and very quiet. Whisper everything. Make meaningful eye contact with appliances.`,
      secrets: [
        { id: 'ilse-fridge', text: 'The famous one-note score is the hum of your fridge, recorded by accident.', weight: 3 },
        { id: 'ilse-cello', text: "You can't play the cello.", weight: 1 },
      ],
      goals: [
        {
          id: 'ilse-flush',
          text: 'Find out who in the guest wing was awake during the fireworks, and get them to admit it.',
          points: 2,
        },
        {
          id: 'ilse-hum',
          text: 'Get someone to hum the score of The Long Sunday. It is one note; any note will do.',
          points: 1,
        },
      ],
      knows: [
        "Last night, through your wall, you heard Kit practise the word 'Papa' thirty different ways.",
        "Celeste told you this afternoon that your score is 'breathtaking, like being held underwater by someone who loves you'.",
        "You saw Hugo Dunmore brushing his teeth on Olympia's speedboat at seven this morning.",
      ],
    },
  ],

  acts: [
    {
      title: 'No Stars',
      narration: `At twenty-four minutes past midnight, Benedikt Vorn climbed the tower stair to beg one more time. Then he screamed.

Ambrose Pell is dead at his desk, struck once on the back of the head. On the rug beside him lies a bronze seagull on a marble base. It is the Honorary Golden Gull that Isadora Klee is to receive tomorrow night, and has carried around all evening like a small, heavy dog. Everyone saw it under her arm after ten. Nobody remembers seeing it after eleven.

The typewriter is empty. There is no review on the desk, in the bin, or anywhere in the room. On the far side of the tower, the door to the little covered bridge that runs back to the guest wing is standing open.

The gendarmerie has been called. Every officer on this stretch of coast is guarding a red carpet tonight, and they will come at dawn. Olympia has locked the gates.

Somewhere in this villa is a review that everybody wanted to read, and somebody has.`,
      hostNotes: `Start with the lights up and music on, then cut the music before the first line. Pause after "Then he screamed." Read the Gull sentence straight; the comedy is in the dog. Let the last line land before anyone speaks.`,
      directions: [
        {
          to: 'olympia',
          text: "You're the host: take charge. Nobody leaves, and everyone must say where they watched the fireworks. Your story: you watched them alone from your study window. If someone saw you near the cellar, you were choosing a special bottle for after the fireworks.",
        },
        {
          to: 'benedikt',
          text: "You found him. Describe it: the empty typewriter, the open bridge door. Admit you went up earlier to beg. Never say why you were at the boathouse; say you went to 'look at the sea and think about death'.",
        },
        {
          to: 'remy',
          text: "You were in your room from twenty-five past eleven, 'meditating'. If anyone mentions voices from your room, be magnificently offended, in French.",
        },
        {
          to: 'isadora',
          text: "Say you put the Gull down on the guest-wing landing at about eleven and went to bed, so anyone could have taken it. Don't mention the tower. Be magnificent.",
        },
        {
          to: 'celeste',
          text: "Comfort Benedikt first. Then mention, sadly, that Isadora had been carrying that Gull around 'as if she meant to use it'. Your story: a video call to LA in your room from half past eleven. Don't mention the bridge unless someone else does.",
        },
        {
          to: 'zara',
          text: "Keep filming. Tell everyone you've been live on the terrace since twenty past eleven, which is true. Don't mention your tower visit unless someone proves it.",
        },
        {
          to: 'kit',
          text: "Say you were in your room from half past eleven. Decide what to do with what you heard: it's the best gossip of your life, and sharing it means admitting you were listening.",
        },
        {
          to: 'mathis',
          text: "Keep pouring, and describe every glass. Say you were at the bar all night except for one trip to the cellar for champagne. Don't say how long it took. Never mention the service stair.",
        },
        {
          to: 'fen',
          text: "Ambrose's things are your responsibility: ask everyone who has been in the tower. Insist that whatever he wrote must go to his editor first, untouched.",
        },
        {
          to: 'tonino',
          text: "Stay a waiter: offer drinks, overhear everything. Your camera has a photo that matters. Showing it means showing the camera.",
        },
        {
          to: 'augustin',
          text: "Your festival needs tomorrow. Tell everyone the gendarmes will be 'discreet' and the premiere goes ahead. Find out what Ambrose whispered to each person at the bar.",
        },
        {
          to: 'solveig',
          text: "Stay Inga the dentist. Ask people about their teeth and their alibis, in that order. Avoid Augustin, and avoid the waiter who keeps pointing his pocket at people.",
        },
        {
          to: 'hugo',
          text: "Tell everyone the film is 'sold out worldwide' and the review was 'definitely five stars, I have it on authority'. Then quietly panic about where the review is.",
        },
        {
          to: 'ilse',
          text: "Whisper. Say you were in your room recording the fireworks. Tell people, mysteriously, that you 'hear everything'. Don't say what, yet.",
        },
      ],
    },
    {
      title: 'Continued Overleaf',
      narration: `Ten to one. Benedikt reached into the inside pocket of the jacket he'd left on his chair, looking for his cigarettes, and pulled out a folded sheet of typing paper.

It is page one of Ambrose Pell's review. Five stars: his first in eleven years. At the bottom of the page are two words: continued overleaf. Pages two and three, where Ambrose always kept his P.S., are nowhere to be found.

Meanwhile, Zara Quill's livestream is still online, all eighty minutes of it, and she is delighted to play it for anyone who asks. Over her shoulder, for the whole of the fireworks, is the stone stair up the outside of the tower.

Rémy Valcourt has asked for a moment of silence, in French. Mathis has opened another bottle. It is, he says, a wine for grief, with notes of confession.`,
      hostNotes: `Read the page-one paragraph with real warmth: it's a rave. Pause after "five stars". Then show or read the page-one and livestream clues before people break off.`,
      directions: [
        {
          to: 'olympia',
          text: "Monsieur Brack has texted: 'I hear there's been an incident. I'll come for breakfast.' Keep smiling. If someone says you went to the cellar, say you were choosing a special bottle for after the fireworks.",
        },
        {
          to: 'benedikt',
          text: "Page one was in your jacket and you have no idea how. It's a rave: you're torn between grief, triumph and terror. Insist someone planted it. You still can't explain the boathouse without the taxi.",
        },
        {
          to: 'remy',
          text: "Decide whether to share what you heard during your call. It means admitting you were in your room, awake, with company of some kind.",
        },
        {
          to: 'isadora',
          text: "If anyone puts you in the tower, change your story: you went over the bridge 'to wish him luck' and left the Gull there. Never say why. You know this house better than anyone: tell them about the service stair.",
        },
        {
          to: 'celeste',
          text: "It's a rave: be thrilled, tearful, and push to publish. Note aloud where page one was found. If your phone comes up: 'Headphones in, darling. LA doesn't wait.' Hold that story; don't add to it.",
        },
        {
          to: 'zara',
          text: "The stream is your alibi and your content. Remind everyone you were on camera the whole time. If anyone brings up your phone in the champagne bucket, tell it as a story about Ambrose, not about you.",
        },
        {
          to: 'kit',
          text: "Decide whether to share what you heard by the bridge door. If you do, you're admitting you were alone in the guest wing for the whole of the fireworks.",
        },
        {
          to: 'mathis',
          text: "Tell people what you noticed about Benedikt's jacket. If anyone asks how long it takes to fetch champagne from a cellar, describe the champagne instead.",
        },
        {
          to: 'fen',
          text: "Andorra has texted: 'FIVE?? You said two. Call me.' The review must not be published. Argue it isn't finished: two pages are missing, so it isn't really his review.",
        },
        {
          to: 'tonino',
          text: "A magazine in Milan offers fifty thousand euros for the first photo of the tower room. Decide whether you're a waiter or a paparazzo. Meanwhile, find out who is lying about the fireworks.",
        },
        {
          to: 'augustin',
          text: "Ambrose knew about the three Lighthouses. If that's on the missing pages, you're finished. Find out who might have the pages, and steer suspicion towards anyone with a reason to hide one.",
        },
        {
          to: 'solveig',
          text: "You can give Augustin an alibi for the whole of the fireworks: he was in the pergola talking to a statue. But only by explaining why you were in a hedge. Decide when it's worth it.",
        },
        {
          to: 'hugo',
          text: "Five stars! You're saved, but only if the review is published. Push for it, loudly, and find out who has been near Benedikt's jacket.",
        },
        {
          to: 'ilse',
          text: "Decide who to tell about the loo. Whisper it to them. If anyone mentions the score, change the subject to fridges, then panic.",
        },
      ],
    },
    {
      title: 'Embargo',
      narration: `Two in the morning. The firework smoke has drifted out to sea, and Mathis has run out of words for the wine.

At half past twelve, on the gendarmes' advice, Olympia locked the tower. At half past one she went back up alone, she says for a bottle she'd hidden there. Twenty minutes later she came down with the ribbon from Ambrose's typewriter and a magnifying glass.

It is electric, and it has never used ink. Its ribbon is a strip of black film, and every key Ambrose struck lifted one letter of black off it, in order. Hold it to a lamp, read it backwards, and there is everything he typed tonight, including the pages somebody took. It is slow going. Ambrose typed the word 'regrettably' more often than seems healthy.

The last paragraph is the P.S. Olympia read it twice, and then she came downstairs.`,
      hostNotes: `Before you read, give the room the timeline, facts only: typing stopped at 23:38; the fireworks ran from 23:45 to 23:55; Benedikt climbed the tower stair at 00:24; page one turned up in his jacket at ten to one. Then read the narration. Slow down for the ribbon, and read the P.S. clue aloud yourself in Ambrose's driest voice. Tell the players this is the last act before the accusations.`,
      directions: [
        {
          to: 'olympia',
          text: "Before you came down you snipped four inches out of the ribbon. Just before the P.S. he'd typed: 'A word to our hostess: lovely villa. Monsieur Brack's, from Monday, I hear.' You cut in a hurry and missed the end. It's in your pocket. Three of your films had Pell quotes on their posters; you never checked them. Deny the snip. Produce it, and admit the cellar, only if two people accuse you.",
        },
        {
          to: 'benedikt',
          text: "If people still suspect you, clear yourself: your phone shows one call, 23:31 to 00:19, forty-eight minutes, to a taxi driver in Monaco. Then explain the hard drive. It's the worst sentence you'll ever say.",
        },
        {
          to: 'remy',
          text: "If anyone accuses you, or the stranger's voice comes up, it's time: tell them it was you, Raymond, talking to your mum. Do it in the accent.",
        },
        {
          to: 'isadora',
          text: "Someone took a bottle of your champagne from your room tonight while you slept. You want it back. If you're cornered, tell the truth: Gibraltar, 1987, eleven days, and the divorce you went up to ask for.",
        },
        {
          to: 'celeste',
          text: "'Every producer who paid it' means Olympia, and Olympia was alone with that ribbon for twenty minutes. Push it. If your press release comes up, you write a five-star release for every film, and you'd read page one in Benedikt's jacket first. If the loo comes up, you were being sick with nerves.",
        },
        {
          to: 'zara',
          text: "Your drowned main phone has come back to life in its bowl of rice, with one new email. Check it's real before you share it: posting a fake would end you. Ask around about times first. Then decide how many pineapples it gets.",
        },
        {
          to: 'kit',
          text: "Someone screenshotted your post before you deleted it. Confess the account and explain you only heard a door and posted for clout, or let them wonder. Either way, point out that when you posted, nobody knew anyone was dead, least of all you.",
        },
        {
          to: 'mathis',
          text: "If someone saw a torch on the service stair, it was you, borrowing Isadora's champagne. You drank it with Olympia in the cellar; it was a toast. Admitting it means admitting the wine, the cellar and Olympia. If you do, you can add that someone was flushing the guest-wing loo over and over.",
        },
        {
          to: 'fen',
          text: "You changed that ribbon every morning for fourteen years. Ambrose had the machine converted to film in 1981 'so nobody can read my drafts off it'. You should have thought of it at midnight. Say so, bitterly. Then tell people what you've noticed about the ribbon.",
        },
        {
          to: 'tonino',
          text: "Your camera has a photo from 23:52: the boathouse pier, fireworks overhead, Benedikt at the very end of it, phone to his ear, mid-shout. It clears him and unmasks you. Decide which matters more.",
        },
        {
          to: 'augustin',
          text: "The P.S. wasn't about the festival. Relief, then panic: what was on the four inches of ribbon Olympia cut? It could have been the three Lighthouses. Make her produce them.",
        },
        {
          to: 'solveig',
          text: "Last chance to clear Augustin by admitting the hedge. If nobody has guessed who you are, give one person a hint, for your own amusement.",
        },
        {
          to: 'hugo',
          text: "Something you saw from the speedboat: just before midnight the little window of the guest-wing loo lit up, and stayed lit for a good ten minutes. Share it if it helps. Five stars saves you, but saying how you knew in advance means admitting you didn't.",
        },
        {
          to: 'ilse',
          text: "Listen back to your fireworks recording: a door creak along the corridor at 23:41, just before the first rocket; under the third rocket, about 23:47, a flat, heavy thud from the tower; at 23:57 the creak again. Share it. Then hum the score.",
        },
      ],
    },
  ],

  clues: [
    // ---------------------------------------------------------- briefing
    {
      id: 'c0-ps',
      act: 0,
      to: 'public',
      pointsTo: [],
      text: `Some of Ambrose Pell's festival postscripts, as quoted in this week's festival daily. Venice, 2017: "P.S. The producer's yacht was better lit than her film." Berlin, 2019: "P.S. To the festival director: the toupee is fooling no one, least of all the toupee." Port-Sylvaine, 2021: "P.S. To the jury: you are allowed to watch the films."`,
    },
    {
      id: 'c0-villa',
      act: 0,
      to: 'public',
      pointsTo: [],
      text: `Villa Sentinelle: a main house (Olympia's rooms, her study, the wine cellar beneath), a long terrace with the pool and the bar, and a guest wing where Isadora, Rémy, Celeste, Kit, Benedikt and anyone else Olympia couldn't fit in the house are staying tonight. The guest wing has eleven bedrooms and one working loo; Olympia blames the plumber. At the cliff edge stands the old watchtower, reached by a stone stair that climbs its outside wall from the terrace.`,
    },

    // ------------------------------------------------------------- act 1
    {
      id: 'c1-shout',
      act: 1,
      to: 'public',
      pointsTo: ['benedikt'],
      text: `At about a quarter to eleven, the whole terrace heard Benedikt Vorn shouting through the tower window: "Four hours is not long! Life is long!" and then, "You will bury me!" He came down the stair five minutes later, peeling an orange with great violence.`,
    },
    {
      id: 'c1-tower',
      act: 1,
      to: 'zara',
      pointsTo: ['isadora'],
      text: `When you burst into the tower at ten past eleven, Ambrose was typing. On the far side of the room the door to the covered bridge stood ajar, and Isadora's Golden Gull lay on the sofa on its side, as if it had been thrown. He didn't look up: "Out, unless you'd like to be in the P.S." Then he took your phone.`,
    },
    {
      id: 'c1-voice',
      act: 1,
      to: 'kit',
      pointsTo: ['remy'],
      text: `From about half past eleven until gone midnight (apart from the fireworks), there was a voice in Rémy's room across the corridor. Not Rémy's. English, broad as a farm gate, laughing, saying things like "Don't be daft" and "Nobody here's sussed it, honest." You never heard Rémy himself say a word.`,
    },
    {
      id: 'c1-lawyer',
      act: 1,
      to: 'fen',
      fallback: 'public',
      pointsTo: ['celeste', 'olympia', 'benedikt', 'mathis'],
      text: `On the drive to the villa at ten to ten, Ambrose rang his lawyer. From the front seat every word was audible: "I've got the invoices now. At the closing night I name them, here, at the festival. It'll end a career, and for once it isn't an actor's."`,
    },
    {
      id: 'c1-landing',
      act: 1,
      to: 'tonino',
      fallback: 'celeste',
      pointsTo: ['isadora'],
      text: `At about ten to eleven, on the guest-wing landing, Isadora Klee swept past you with her Golden Gull under one arm, heading for the door at the end of the corridor: the one that opens onto the covered bridge to the tower.`,
    },
    {
      id: 'c1-cellar',
      act: 1,
      to: 'augustin',
      fallback: 'public',
      pointsTo: ['olympia'],
      text: `Just before the fireworks, from the lower garden, Olympia Sarkis was seen slipping out of her study's side door and down the steps to the wine cellar, while everyone else was heading to the terrace rail.`,
    },

    // ------------------------------------------------------------- act 2
    {
      id: 'c2-page1',
      act: 2,
      to: 'public',
      pointsTo: ['benedikt'],
      text: `Page one, found in Benedikt's jacket: "THE LONG SUNDAY. Five stars. I have given five stars four times in thirty years. This is the fifth. For three hours and fifty-one minutes a man waits for a ferry, and so, God help me, did I, and I would do it again tomorrow. Rémy Valcourt has never been better, or quieter. Isadora Klee sells a ticket like a woman selling her soul. The eleven-minute take is the finest orange ever peeled on screen. I wept. (continued overleaf)"`,
    },
    {
      id: 'c2-stream',
      act: 2,
      to: 'public',
      key: true,
      pointsTo: ['celeste', 'isadora', 'remy', 'kit', 'olympia', 'mathis', 'benedikt', 'ilse'],
      text: `Zara Quill's livestream, twenty past eleven to twenty to one. Over her shoulder the whole time is the stone stair up the outside of the tower. Nobody climbs it until Benedikt Vorn at 00:24. His scream comes about ten seconds later. Under her voice you can faintly hear typing from the tower window until 23:38: then a bell, a long ratchet as a page is pulled out, and no more typing.`,
    },
    {
      id: 'c2-ring',
      act: 2,
      to: 'remy',
      pointsTo: ['celeste', 'isadora'],
      text: `During your call, a few minutes before the fireworks, a phone rang and rang through the wall. You couldn't tell whether it was Isadora's side or Celeste's. Nobody answered. It rang out, started again, and rang out again. All evening, not one word was spoken on either side of you: just a low groaning from Isadora's side that you took for the pipes. This house's plumbing is famous.`,
    },
    {
      id: 'c2-creaks',
      act: 2,
      to: 'kit',
      pointsTo: ['isadora', 'remy', 'celeste', 'mathis'],
      text: `The door to the covered bridge is right beside your room, and it creaks like an old man getting out of a deckchair. It creaked at 23:41, just before the fireworks, and again at 23:57, just after them. Both times someone went past your door quickly. You didn't look. You were in pyjamas, with a brie.`,
    },
    {
      id: 'c2-arrivals',
      act: 2,
      to: 'mathis',
      pointsTo: ['remy', 'kit', 'benedikt'],
      text: `At 00:14 you borrowed a lighter from the inside pocket of Benedikt's jacket, hanging on his chair on the terrace, and put it back a minute later. There was nothing else in that pocket. From your bar you watched people drift back: Rémy and Kit at about ten past twelve, others after them, and Benedikt from the boathouse steps just before he went up the tower stair.`,
    },
    {
      id: 'c2-flush',
      act: 2,
      to: 'ilse',
      fallback: 'kit',
      pointsTo: ['celeste', 'remy', 'isadora', 'kit'],
      text: `A few minutes before midnight you went to the guest wing's one working loo. The door was locked. Inside, someone flushed, waited, and flushed again: eleven times in all. They didn't answer when you knocked, and you gave up and went back to your room.`,
    },
    {
      id: 'c2-champagne',
      act: 2,
      to: 'zara',
      pointsTo: ['mathis'],
      text: `Rewatching your stream: at twenty to twelve you can hear Mathis behind you say, "Back in a minute, champagne from the cellar." The champagne is in the fridge under his bar; you watched him open six bottles from it tonight. He came back at about ten past twelve, empty-handed.`,
    },

    // ------------------------------------------------------------- act 3
    {
      id: 'c3-ribbon',
      act: 3,
      to: 'public',
      key: true,
      pointsTo: ['celeste', 'olympia'],
      text: `The last paragraph on the typewriter ribbon: "P.S. For years my name has been printed on posters above words I never wrote. 'A masterpiece.' 'Unmissable.' 'I wept.' I had never written 'I wept' in my life, until page one of this review, where I meant it. I have counted forty-one posters. I have the list, and the invoices of the firm that wrote them. At this festival's closing night I will name it, and every producer who paid it."`,
    },
    {
      id: 'c3-snip',
      act: 3,
      to: 'fen',
      fallback: 'public',
      pointsTo: ['olympia'],
      text: `Look closely at the ribbon: just before the P.S., about four inches of film have been cut out with scissors, recently and in a hurry. Between the gap and the P.S., a few letters survive: "...ck's, from Monday, I hear." Nobody has the missing piece.`,
    },
    {
      id: 'c3-release',
      act: 3,
      to: 'zara',
      key: true,
      pointsTo: ['celeste'],
      text: `On your main phone, back from the dead after an hour in a bowl of rice: an email from Celeste Marchbanks to her press list, sent at 00:16 tonight: "EMBARGOED UNTIL 23:00 SATURDAY. AMBROSE PELL GIVES THE LONG SUNDAY FIVE STARS. 'The finest orange ever peeled on screen.' Breathtaking news. More to follow. C."`,
    },
    {
      id: 'c3-terrace',
      act: 3,
      to: 'kit',
      pointsTo: ['celeste'],
      text: `You've been thinking about when people came back last night. You reached the terrace at about ten past twelve, and Celeste wasn't there. She came out of the house a good ten minutes after you, looking at her phone and smiling.`,
    },
    {
      id: 'c3-account',
      act: 3,
      to: 'public',
      pointsTo: ['kit'],
      text: `A screenshot is going round of a post on @SunloungerSpy, the anonymous gossip account the whole festival follows. Posted at 00:03, twenty minutes before anyone found the body, and deleted at about half past twelve: "Someone's been creeping over the little bridge to the critic's tower at the Sarkis villa. Twice. During the fireworks. Watch this space."`,
    },
    {
      id: 'c3-torch',
      act: 3,
      to: 'solveig',
      fallback: 'public',
      pointsTo: ['mathis', 'olympia'],
      text: `From the lower garden, someone saw a torch in the little windows of the villa's old service stair, the one that runs from the cellar to the guest-wing landing. At about midnight it went up from the cellar, and a few minutes later it came back down.`,
    },
    {
      id: 'c3-walrus',
      act: 3,
      to: 'remy',
      pointsTo: [],
      text: `A text from your mum: "Lovely to see you, love. That wasn't the pipes, by the way. That was snoring. Like a walrus in a drainpipe, through your wall, the whole time. Never stopped once, not even for the fireworks." It came from Isadora's side.`,
    },
  ],

  solution: {
    killer: 'celeste',
    how: "During the fireworks Celeste crossed the covered bridge from the guest wing to the tower, struck Ambrose with Isadora's Golden Gull, which Isadora had thrown at him and left on the sofa, and took all three pages of his review. She flushed the two P.S. pages, emailed an embargoed press release quoting page one at 00:16, and planted page one in Benedikt's jacket.",
    why: "For years Celeste had invented Ambrose Pell quotes for her clients' posters: forty-one of them. His P.S. promised to name her firm, and every producer who paid it, at the festival's closing night.",
    reveal: [
      "Ambrose Pell was killed by Celeste Marchbanks, the film's publicist. He hadn't come to bury the film. He'd come to correct the posters.",
      "For years Celeste had been writing his quotes for him, on her clients' posters. 'Forty-one' was the word he whispered to her at the bar, and the number in his P.S.",
      "Zara's stream shows nobody climbed the tower stair after twenty past eleven until Benedikt, so the killer used the covered bridge. Kit heard its door at 23:41 and 23:57. In between, through Rémy's wall, a phone rang out and nobody said a word: there was no call to LA.",
      "Ambrose had finished typing at 23:38. Celeste crossed, he read her the P.S., and under the fireworks she hit him with the Gull that Isadora had thrown at him an hour before, still on the sofa where Zara saw it. Her 00:16 email proves the pages had left the tower long before Benedikt climbed it.",
      "Back in the guest wing she flushed pages two and three, eleven times, in its only working loo. Page one was his first five-star review in eleven years, and she couldn't destroy it. So at 00:16, by reflex, she emailed an embargoed press release quoting it.",
      "Then she slipped page one into Benedikt's jacket. Mathis found that pocket empty at 00:14, and Kit saw Celeste reach the terrace around twenty past twelve, after her email had gone, so she can't have read it there first.",
      "Olympia was alone with the ribbon, but the four inches she cut out only said the villa belongs to Monsieur Brack from Monday. She was in the cellar with Mathis, and the torch on the service stair was Mathis borrowing Isadora's champagne for a toast.",
      "Isadora was Ambrose's wife, but she went up to ask for a divorce, missed with the Gull, and snored through the murder, as Rémy's mum can confirm. The stranger in Rémy's room was Raymond, ringing home. Kit's post was gossip from a creaking door, and Benedikt spent the fireworks bargaining with a taxi driver for his film.",
      "The Long Sunday premiered the next night to an eleven-minute standing ovation, roughly the length of the orange. The posters were reprinted overnight, and for once every word on them was his.",
    ],
  },

  detectiveRole: {
    name: 'The Off-Duty Gendarme',
    brief:
      "You're a gendarme from Lyon on holiday, here as somebody's plus-one, two glasses into the Château Sentinelle. You have no secrets and no jurisdiction. Ask everyone where they were during the fireworks, keep a timeline, and compare what people say with what the clues show. At the start of act 3, offer to read your timeline back to the room. Name the killer at the end.",
  },
};

export default story;

// Changes in round 2
// - Act 3 no longer closes in minute one. The P.S. says "for years" (no "ten years" match), and both bios lose the
//   Celeste-did-Olympia's-films line. Olympia gets a real act 3 case: she was alone with the ribbon for twenty
//   minutes, and c3-snip shows four inches cut before the P.S. (her Monsieur Brack line). The cellar is confessed
//   only if two people accuse her. Mathis gets a fresh act 3 case too: c3-torch (Solveig, falling back to public)
//   puts a torch on the service stair at midnight, because he was stealing Isadora's champagne.
// - Free clearances removed. c3-photo is now a Tonino-only direction; c3-will is cut. Benedikt clears himself only
//   by confessing the taxi.
// - The release needs one more step. Celeste's terrace arrival has moved from c2-arrivals to an act 3 Kit clue
//   (c3-terrace). The release goes to Hugo at 13-14 (falling back to Zara), and Zara's goal and direction no longer
//   push her to read it out at once. Act 3 clues that point only at Celeste: c3-release and c3-terrace.
// - Celeste's act 2: the bathroom switch is deleted (laptop story plus "LA did the talking"). Hugo's 23:43 call is
//   gone. c2-ring has no exact time, can't tell which side, and adds "not one word spoken from either side", so it
//   points at Celeste or Isadora, not Celeste alone.
// - Ribbon: the typewriter is electric, converted to film in 1981. The act 3 narration says Olympia locked the tower
//   and went back alone; Fen's act 3 direction regrets not thinking of it.
// - Rémy: the 2021 P.S. is replaced, and Rémy leaks are cut from Benedikt's and Mathis's knows.
// - Clue load: c1-icebucket, c1-boathouse, c2-kitask and c2-izzy are cut (acts now 6 / 8 / 7). Non-load-bearing
//   times are rounded. Kit's return moved off 00:16. The act 3 hostNotes and detective brief recap the timeline.
// - At 14: Solveig gets c3-torch and Hugo gets c3-release. Ilse's recording pays off in her act 3 direction (creaks
//   at 23:41 and 23:57, a thud at 23:47), and her goal now asks who was in the loo. Benedikt-dependent goals are
//   re-aimed: Solveig and Zara to Rémy, Augustin to Isadora and Olympia.
// - Smaller points:
//   - c2-stream's pointsTo is honest.
//   - The top prize is now the Golden Lighthouse; @SeagullSeesAll is now @SunloungerSpy; the creak simile is a
//     deckchair; the croissant thief is a pigeon.
//   - Augustin's "unseen film" secret is now the bust. Fen's bookmaker is in Andorra, so Gibraltar means only the
//     wedding.
//   - The lawyer line says "I've got the invoices now". The Rémy line is "Nobody here's sussed it". The Seagull post
//     was deleted and resurfaces as a screenshot. The shared bathroom is a joke ("one working loo").
//   - Reveal steps are 2-3 sentences each, with the old step 7 split.
//   - Used the line rewrites (Gull "end an argument", act 1 and act 3 endings, Hugo's whisper, the bury/posters
//     reveal line). Act 3 narration gets a dry joke ("regrettably").

// Changes after round 2
// - c3-snip: the surviving letters now sit between the gap and the P.S. ("...ck's, from Monday, I hear."); Olympia's
//   direction says she cut in a hurry and missed the end.
// - Walrus: c2-ring has a low groaning from Isadora's side that Rémy took for the pipes; his mum's text says it
//   wasn't the pipes.
// - Release: goes to Zara at every count, on her drowned main phone revived in rice (planted in her backstory).
//   Hugo's bio loses "like everyone"; his act 3 direction gives him the lit loo window seen from the speedboat.
//   "Last night" is now "tonight".
// - c2-stream: Benedikt's scream comes ten seconds after he climbs; Benedikt added to pointsTo; reveal step 4 notes
//   that the release proves the pages left before he climbed.
// - Ilse's goal no longer names the loo. Ambrose is 71.
// - Augustin's act 3 direction presses Olympia for the cut ribbon.
// - Clue counts: c2-service moved into Isadora's knows (her act 2 direction points to it); c1-gull folded into the
//   act 1 narration. Acts are now 6 / 7 / 7.
// - Olympia's act 1 direction gives her the special-bottle cover for the cellar.
// - Consistency: c0-villa covers extra guest-wing guests; c3-torch is passive for its public fallback; page one was
//   in the inside pocket; Mathis drank the champagne with Olympia; c2-flush is "a few minutes before midnight".
// - Line rewrites: Kit's act 3 line, the act 3 ribbon sentences, the 2021 P.S. (jury), Augustin and Isadora
//   directions.
