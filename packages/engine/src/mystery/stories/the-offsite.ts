import type { Story } from '../story';

const story: Story = {
  id: 'the-offsite',
  title: 'Out of Office',
  tagline: 'He built an AI so you would never have to show up. This morning, he didn’t.',
  tone: 'comedic',
  setting:
    'Halcyon Cay, a rented private island, present day: the last morning of a start-up’s leadership offsite, a few hours before its big launch.',
  minPlayers: 6,
  maxPlayers: 10,

  intro:
    "Welcome to Halcyon Cay. Forty acres of white sand, one jetty, no phone signal, rented for the weekend from a crypto founder who is, according to his lawyer, travelling. " +
    "You are the leadership team of Elsewhere, the start-up behind Proxy: the AI that attends your video meetings for you. It nods. It says great point. It sends you a summary. Two million people use it, apparently. " +
    "Tomorrow at ten, Proxy 2.0 launches live from this island, and for the first time, Proxy will speak. " +
    "This is the last night of Unplugged, a leadership reset run by breathwork facilitator Juniper Hale. Your phones are padlocked in a teak coffin. Your robes have your spirit animals on the back. Your founder, Dash Calloway, kept his tablet, because he needs to be reachable by the future. " +
    "Tonight there was a rehearsal that went badly, a dinner that went worse, and a sound bath where everyone was told to leave their painted intention stone on the doorstep of whoever most needed its message. " +
    "At eleven, the tide comes in and cuts the island in half. At one, Dash takes his nightly cold plunge and posts about it. " +
    "At dawn, Juniper rings the gong.",

  victim: {
    name: 'Dash Calloway',
    description:
      "34, founder and CEO of Elsewhere, author of the bestselling breathwork book 'Inhale Ambition'. Posts a cold-plunge selfie at 1 a.m. every night captioned 'While you sleep, I compound.' His plunges last forty minutes, because he read that it compounds. Has not attended a meeting in person since 2023.",
  },

  characters: [
    // ---------------------------------------------------------------- core
    {
      id: 'bets',
      name: 'Bets Kwan-Harrow',
      role: "Elsewhere's lead investor and board member",
      pronouns: 'she/her',
      core: true,
      killer: true,
      costume: 'Cashmere everything, a fleece gilet, sunglasses indoors.',
      publicBio:
        "General Partner at Hindsight Capital, Elsewhere's lead investor and one of its four board members. Sits on eleven boards and calls them all 'my babies'. Arrived late on day one by seaplane.",
      backstory:
        "You are Elizabeth 'Bets' Kwan-Harrow, General Partner at Hindsight Capital. Your investors, a teachers' pension fund among them, pay Hindsight handsomely for your 'hands-on involvement' on eleven boards, Elsewhere's included.\n\n" +
        "Eight months ago you burned out. You rented a yurt in rural Portugal, took up pottery, and set your Proxy to attend everything: every board meeting, every weekly check-in, two funerals (one by mistake). Your Proxy is wonderful. It says 'Strong yes' and votes for everything. Your portfolio has never been calmer. Nobody noticed.\n\n" +
        "This offsite is the first time in eight months you've been in a room with your own investments, because Dash banned Proxies from the island. You flew in late, missed the quiz and got a plain robe. You have a broad sense of what Elsewhere does.\n\n" +
        "Then last night Dash showed you slide 34. He had found you in his own usage logs, and he thought outing you live, as proof that Proxy works, would be the greatest demo in history and a compliment. If it airs, your investors sue you into the sea and Hindsight takes your name off the door.\n\n" +
        "Dash is dead, and you did it. Read your killer brief carefully. Play Bets as charming, unflappable and very keen for the launch to go ahead in Dash's memory. Your money is in it, after all.",
      killerTruth:
        "At 10:22, on the jetty, Dash showed you slide 34: your Proxy, unmasked live. You said that could not go on a slide. He laughed. At 10:55 you found Margot's BE PRESENT stone on your step and took it as a threat.\n\n" +
        "At 1:10 Juniper padded past your cabin. At 1:24 you went up the East path to plead, stone in pocket. 'Be present!' Dash wheezed. 'Bets, that's going on a mug.' You hit him once, at 1:31. Feeling for a pulse soaked your cuffs blue; your hands rinsed clean later, the linen didn't. You shook for twenty minutes, then unlocked his tablet with 1-3-5-0, the valuation you signed, purged slide 34 and smeared the case with your sleeve. Down at 2:01; robe in the lagoon at 2:10.\n\n" +
        "Your story: asleep by midnight; woken at 1:20 by someone on the boardwalk heading uphill. You never got a stone; Margot must have left it at Ravi's empty cabin. Your robe vanished from your porch. You never read numbers. If someone raises the jetty: he showed you the revenue slide, and there's no revenue.",
      secrets: [
        { id: 'bets-killer', text: 'You killed Dash with the BE PRESENT stone at 1:31 a.m.', weight: 3 },
        {
          id: 'bets-proxy',
          text: 'For eight months your Proxy has attended every board meeting you are paid to attend, while you learned pottery in a yurt in Portugal.',
          weight: 3,
        },
        { id: 'bets-jetty', text: 'You were the person on the jetty with Dash at 10:22 last night.', weight: 2 },
      ],
      goals: [
        { id: 'bets-g1', text: 'Make sure someone other than you is the most-accused character at the end.', points: 3 },
        {
          id: 'bets-g2',
          text: 'Find out whether anyone has a working device that can see the keynote deck, and get it switched off or handed to you.',
          points: 2,
        },
        { id: 'bets-g3', text: "Get the group to agree the launch should go ahead at ten 'in Dash's memory'.", points: 1 },
      ],
      knows: [
        "Everyone watched Margot paint the BE PRESENT stone at the opening circle. She said, 'Some of us could stand to hear this,' and looked round the whole room.",
        "Juniper's opening breathwork session used exactly the exercises in Dash's book, 'Inhale Ambition', down to the joke about nostrils. When Ty quoted the book at dinner she snapped a chopstick.",
        "At rehearsal Ravi told Dash, 'Put me in that cupboard and only one of us comes out.' Useful.",
        "Margot has been sending your Proxy calendar invites titled 'Leadership Transition: Pre-Read'. Your Proxy accepted all of them. You have no idea what was decided.",
      ],
    },
    {
      id: 'margot',
      name: 'Margot Reyes',
      role: 'Chief Operating Officer, the adult in the room',
      pronouns: 'she/her',
      core: true,
      costume: 'Expensive athleisure, a clipboard, a smartwatch you are not supposed to be wearing.',
      publicBio:
        "Chief Operating Officer and board member. Does everything Dash announces. Wrote the company wellness policy. The only person who knows where the bank details are. Her spirit animal is a honey badger.",
      backstory:
        "You are Margot Reyes, Chief Operating Officer. You joined Elsewhere as employee twelve and have done every hard thing since: payroll, layoffs, the office move, the time Dash tried to expense a falcon. Dash gets the stage, the magazine covers and the LinkedIn likes. You get the 11 p.m. invites titled 'Quick sync?'.\n\n" +
        "You wrote the company wellness policy: no carbs after noon, no seed oils, no 'negative energy in shared channels'. You smuggled a sourdough loaf onto this retreat in your laptop bag, which held no laptop, and you eat it in the lodge kitchen every night at 10:30.\n\n" +
        "You have decided Elsewhere needs a grown-up CEO, and that it's you. Gerald, the independent director, currently on a cruise, is in. Bets is the swing vote: she says 'Strong yes' to everything on calls, then can't remember any of it in person. Last night from 1:12 to 1:58 you rented the island's satellite phone and called Gerald's ship from the boathouse to lock in a vote to replace Dash the day after the launch. That call is your alibi and your career-ending secret at once.\n\n" +
        "For the gratitude drop, you ran along the inland track and left your BE PRESENT stone on Bets's doorstep at 10:45, minutes before the tide. A dig. Now it's the murder weapon, it's in your handwriting, and everyone watched you paint it.\n\n" +
        "Play Margot as calm, crisp and slightly too ready to take charge.",
      secrets: [
        {
          id: 'margot-coup',
          text: "You're plotting to replace Dash as CEO. Last night's 1:12 to 1:58 satellite-phone call to Gerald was to lock in the vote.",
          weight: 3,
        },
        { id: 'margot-stone', text: 'You left the BE PRESENT stone on Bets’s doorstep at 10:45 last night.', weight: 2 },
        { id: 'margot-bread', text: 'You eat contraband sourdough every night, against the wellness policy you wrote.', weight: 1 },
      ],
      goals: [
        { id: 'margot-g1', text: 'Get at least two people to say out loud that you should run Elsewhere from today.', points: 2 },
        { id: 'margot-g2', text: 'Find out who Dash was arguing with on the jetty last night.', points: 2 },
        { id: 'margot-g3', text: 'Get Bets to say out loud that she would back you as CEO.', points: 1 },
      ],
      knows: [
        "At 10:30 last night, in the lodge kitchen with your bread, you heard a voice down on the jetty, too muffled to place: '...cannot put that on a slide!' Then Dash laughing: 'It's the best slide in the deck.'",
        "On every board call for eight months Bets has said exactly two things: 'Strong yes' and 'Love that'. Last month she said 'Strong yes' to a minute's silence.",
        "Juniper saw you on the East boardwalk at 10:45. You said 'Namaste!' and fled. You have never said namaste in your life.",
        "Yesterday Dash told you slide 34 of the keynote 'will make one of us very famous'. You assumed he meant you.",
      ],
    },
    {
      id: 'ravi',
      name: 'Ravi Menon',
      role: 'Chief Technology Officer, who built the thing',
      pronouns: 'he/him',
      core: true,
      costume: 'A hoodie under your retreat robe, a lanyard, dark circles under the eyes.',
      publicBio:
        "Chief Technology Officer and co-builder of Proxy. Has not slept properly since the Series A. Had a very public row with Dash at last night's rehearsal. Hasn't taken his retreat robe off in two days.",
      backstory:
        "You are Ravi Menon, Chief Technology Officer. You built Proxy 1.0 with Dash in a garage, which Dash now calls 'my garage'. Proxy 1.0 works. Proxy 2.0 is supposed to talk. It doesn't. In testing it answers everything, including 'Hello?', with 'Let's take that offline', and now and then recites the terms of service.\n\n" +
        "Dash's solution: at the live demo, you will sit in the lodge supply cupboard with a laptop and a voice changer and be Proxy 2.0. Eleven thousand people will be watching. Dash wrote one slide's lines himself and locked them in the teleprompter app: 'SLIDE 34: DO NOT REHEARSE. I want your genuine reaction. D.' At rehearsal it broke again and Dash screamed, 'Fix it by morning or YOU'RE the demo,' which you already were. You said something about only one of you coming out of that cupboard. It was a joke. It is not reading as a joke today.\n\n" +
        "You smuggled the laptop onto a digital detox island. The lodge has satellite Wi-Fi for the keynote, and you know the password. You skipped the sound bath and most of the wellness. When the tide came in at eleven you were still in the lodge on the West side, so you spent the night in the cupboard practising sounding like a machine. Your cabin is on the East side. Nobody slept in it.\n\n" +
        "Play Ravi as exhausted, sardonic and a terrible liar.",
      secrets: [
        {
          id: 'ravi-voice',
          text: "Proxy 2.0's voice doesn't work. You were going to be its voice, live, from a cupboard.",
          weight: 3,
        },
        { id: 'ravi-laptop', text: 'You smuggled a working laptop onto the detox island, and it is online.', weight: 2 },
      ],
      goals: [
        {
          id: 'ravi-g1',
          text: "Convince the group you were nowhere near the villa without admitting, before act 3, that you were going to be the AI's voice.",
          points: 3,
        },
        { id: 'ravi-g2', text: "Find out what Dash's big launch surprise was.", points: 2 },
        { id: 'ravi-g3', text: 'Persuade the group to cancel the live demo.', points: 1 },
      ],
      knows: [
        "From about 1:28 to 1:38 you looped a recording of yourself saying 'Let's take that offline', so anyone listening would think you were working, and watched Juniper's Instagram Live, '3 A.M. Stillness', because you needed to breathe. Your handle is ravi.builds.",
        "Around 1:40 someone crept past the cupboard to the kitchen fridge, whispering 'growth mindset, growth mindset'. It was Ty.",
        "Dash's tablet passcode is always the company valuation in millions. Everyone knows that. It's 1,200.",
        "At 10:50, as you slipped into the cupboard with the laptop, a torch swung past the door. Somebody may have seen you. They didn't come in.",
      ],
    },
    {
      id: 'juniper',
      name: 'Juniper Hale',
      role: 'Breathwork facilitator who ran the offsite and found the body',
      pronouns: 'she/her',
      core: true,
      costume: 'Flowing linen, mala beads, bare feet, a singing bowl if you have one.',
      publicBio:
        "Founder of Stillpoint Retreats, who ran this offsite. Confiscated everyone's phones and keeps the key to the coffin. Sleeps on the East side. Her spirit animal is a heron. Found Dash at dawn.",
      backstory:
        "You are Juniper Hale, founder of Stillpoint Retreats, breathwork facilitator with a waiting list. Two years ago Dash Calloway came to one of your sessions. Six months later he published 'Inhale Ambition: Breathe Like a Founder', a bestseller built entirely on your method, down to your joke about nostrils. The acknowledgements thank 'the ocean'.\n\n" +
        "You've sent him two cease-and-desist letters. When Elsewhere's offsite went out to tender, you bid for it to get in a room with him. He didn't recognise you. Yesterday you finally asked him to sign a credit agreement. He laughed and said, 'Breathing isn't IP.'\n\n" +
        "Your revenge so far is small and itemised: this retreat costs Elsewhere ninety thousand dollars, including twelve thousand for 'hand-sourced intention stones', which you picked up off this beach.\n\n" +
        "You run a digital detox. You locked everyone's phones in a teak coffin in the Unplugging Hut, and you keep the key. You also keep a satellite hotspot in your singing-bowl case. Last night from 1:15 to 1:55 you sat in the hut with your own phone doing an Instagram Live, '3 A.M. Stillness: Digital Detox Tips' (3 a.m. Bali time, for reach), for fourteen viewers. It's your alibi, and it would end your brand.\n\n" +
        "At 6:05 you walked up the East path for Dash's private sunrise session and found him. Play Juniper as serene on the surface and furious underneath.",
      secrets: [
        {
          id: 'juniper-book',
          text: "Dash's bestseller 'Inhale Ambition' is your method, stolen. Yesterday he laughed off your demand for credit.",
          weight: 3,
        },
        {
          id: 'juniper-live',
          text: 'You kept your phone and a satellite hotspot, and did an Instagram Live from the hut at 1:15 a.m.',
          weight: 2,
        },
        { id: 'juniper-stones', text: "The $12,000 'hand-sourced intention stones' came off this beach.", weight: 1 },
      ],
      goals: [
        { id: 'juniper-g1', text: 'Find out who visited Dash in the night.', points: 2 },
        { id: 'juniper-g2', text: "Expose someone else's smuggled device.", points: 2 },
        { id: 'juniper-g3', text: "Get at least three people to do a 'grief breath' with you, out loud.", points: 1 },
      ],
      knows: [
        "When you found Dash at 6:10, his tablet was face down on the deck table and the plunge was blue to the brim. You didn't touch him or the water. You turned the tablet over with the end of your mala beads.",
        "At 10:45 last night, from your porch, you saw Margot crouching at the door of either Bets's cabin or Ravi's; you couldn't tell which. She saw you, said 'Namaste!' and fled west.",
        'Your live last night had fourteen viewers. One of them was ravi.builds.',
        "Dash's villa bedroom, where you run his sunrise session, has a whiteboard by the bed covered in his numbers. You've never paid it much attention.",
      ],
    },
    {
      id: 'pip',
      name: "Philippa 'Pip' Achebe",
      role: 'General Counsel, professional bearer of bad news',
      pronouns: 'she/her',
      core: true,
      costume: 'A blazer over swimwear, reading glasses on a chain, a legal pad.',
      publicBio:
        "General Counsel. Has told Dash 'I'd advise against that' an estimated four thousand times. Her spirit animal is an owl.",
      backstory:
        "You are Pip Achebe, General Counsel. Your job is to stop Dash doing things. You have failed roughly four thousand times, all documented.\n\n" +
        "You are also, anonymously, @FounderMoodRing, a parody account that posts Dash's inner monologue: 'Just laid off 40 people via hologram. Feeling grateful. #FounderMode'. It has 400,000 followers and earns more than your salary. Dash hired two investigators and offered a fifty-thousand-dollar bounty to unmask it. At dinner he announced, 'I know who runs it. They'll be finished by breakfast,' and looked straight at Ty. You've been trying to work out whether he meant Ty, or meant you and missed.\n\n" +
        "So from 1:00 to 2:15 you sat in the sauna with Ty to find out what he knew. He spent the whole time asking 'hypothetical' questions like 'If a user is technically a robot, are they still a user?' He left for about ten minutes around 1:40 and came back with blue fingers and a guilty face.\n\n" +
        "Three weeks ago you drafted a secret bridge round, so you know numbers other people don't. During last night's sound bath you were scribbling parody drafts on your legal pad, including one about making a failed demo look like an accident. In hindsight, unfortunate.\n\n" +
        "Play Pip as dry, precise and quietly enjoying everyone else's panic.",
      secrets: [
        { id: 'pip-parody', text: 'You run @FounderMoodRing, the parody account Dash was hunting.', weight: 3 },
        {
          id: 'pip-passcode',
          text: 'You know the secret bridge-round valuation, 1,350 million, and who signed it.',
          weight: 1,
        },
        {
          id: 'pip-ravi',
          text: "Dash asked you to draft Ravi's firing, effective one minute after the demo, and you haven't told Ravi.",
          weight: 1,
        },
      ],
      goals: [
        { id: 'pip-g1', text: "Find out who got into Dash's tablet.", points: 3 },
        { id: 'pip-g2', text: 'Find out what Ty was really asking about in the sauna.', points: 2 },
        { id: 'pip-g3', text: "Get someone to say @FounderMoodRing is funny without revealing it's you.", points: 1 },
      ],
      knows: [
        'From 1:00 to 2:15 you were in the sauna with Ty, except for about ten minutes around 1:40 when he went for a snack.',
        "Three weeks ago you drafted a secret bridge round re-pricing Elsewhere at 1,350 million (the public figure is 1,200). It was signed by Dash, Margot as COO, and Bets for Hindsight, by hand, as her firm insists. Dash's chief of staff couriered the pages.",
        "Dash's bestseller 'Inhale Ambition' has drawn two cease-and-desist letters from a breathwork coach claiming he stole her method. You filed them under 'ignore'. The coach's name was Juniper Hale.",
        "Yesterday Dash winked at you: 'Slide 34. Make sure you're in the room for that one, counsel.' You assume it's the parody account.",
      ],
    },
    {
      id: 'ty',
      name: 'Ty Brennan',
      role: 'Head of Growth, permanently up and to the right',
      pronouns: 'he/him',
      core: true,
      costume: 'A gilet, sliders, a protein shaker.',
      publicBio:
        "Head of Growth. Has a chart for everything and a mantra for the rest. Publicly fasting. Dash's dinner threat last night was aimed straight at him. His spirit animal is a shark; he asked for 'alpha shark'.",
      backstory:
        "You are Ty Brennan, Head of Growth. You're doing 20:4 fasting, which means you eat for four hours a day, which means you raid kitchens at night.\n\n" +
        "Proxy has 2.4 million daily active users. In the spring you discovered that about 70 percent of them are Proxies attending meetings in which every other attendee is also a Proxy. Whole companies haven't had a human in a meeting since March. Proxies schedule follow-ups with other Proxies to align on next steps nobody will take. You renamed this 'agent-to-agent engagement', put it in the investor deck as a new category, and it's in the launch keynote too.\n\n" +
        "At dinner Dash said the parody account's owner would be 'finished by breakfast' and looked right at you. You don't run any parody account. But Dash has been dropping hints about 'numbers' for weeks, and you're certain he meant the users.\n\n" +
        "So from 1:00 to 2:15 you sat in the sauna asking Pip 'hypothetical' legal questions. At 1:40 you slipped out to the kitchen and ate twelve blue spirulina energy balls. Your fingertips are blue. Your tongue is bluer. You are, publicly, fasting.\n\n" +
        "Play Ty as relentlessly upbeat, even now. Especially now.",
      secrets: [
        {
          id: 'ty-users',
          text: "About 70% of Proxy's users are Proxies in meetings with other Proxies, and you've been reporting it as growth.",
          weight: 3,
        },
        { id: 'ty-snack', text: "You left the sauna at 1:40 a.m. to eat twelve energy balls while 'fasting'.", weight: 1 },
      ],
      goals: [
        { id: 'ty-g1', text: 'Get the group to agree the launch goes ahead today.', points: 2 },
        { id: 'ty-g2', text: "Find out who Dash really meant by 'finished by breakfast'.", points: 2 },
        { id: 'ty-g3', text: "Get someone to agree that 'agent-to-agent engagement' is a real growth category.", points: 1 },
      ],
      knows: [
        "At 1:40, passing the lodge supply cupboard, you heard a robot voice say 'Let's take that offline', then Ravi's normal voice: 'No. Warmer. More human.'",
        "Yesterday Dash told you, 'Slide 34 is about engagement, Ty. Real engagement.' Then he winked. You haven't slept.",
        "At the sound bath, Juniper skipped Dash when she handed out the stones and murmured, 'He doesn't need an intention. He needs an invoice.'",
      ],
    },

    // ---------------------------------------------------------------- optional, in the order they join
    {
      id: 'noor',
      name: 'Noor Haddad',
      role: "Dash's Chief of Staff, keeper of the notebook",
      pronouns: 'she/her',
      core: false,
      costume: 'Three lanyards, a label maker, a notebook you never put down.',
      publicBio:
        "Dash's Chief of Staff. Manages his calendar, his devices and his moods. Never seen without her notebook. Her spirit animal is a border collie.",
      backstory:
        "You are Noor Haddad, Dash's Chief of Staff. You manage his calendar, his devices, his moods and the forty-row spreadsheet of people he has promised to 'circle back' to. Three weeks ago you couriered the bridge-round signature pages around three countries in a week. You know things.\n\n" +
        "You are also writing a memoir: 'Chief of Stuff: Two Years Inside a Unicorn'. A publisher has paid an advance. Your notebook holds this weekend's notes on everyone, with timestamps. If anyone reads it, you are finished in this industry, and so are several of them.\n\n" +
        "Your second, smaller secret: for six months you've attended Dash's weekly therapy sessions as his Proxy, puppeteering it from your laptop back home. You say 'great point' a lot. The therapist says he's making real progress.\n\n" +
        "Last night you sat in the lodge library from 12:30 to 2:30 writing chapter nine, 'The Island'. Through the wall, the supply cupboard said 'Let's take that offline' about two hundred times in a robot voice. You didn't ask.\n\n" +
        "Play Noor as hyper-organised, observant and never above trading a secret for a better one.",
      secrets: [
        { id: 'noor-memoir', text: "You're writing a tell-all memoir about everyone here, with a publisher's advance.", weight: 3 },
        { id: 'noor-therapy', text: "You've been attending Dash's therapy sessions as his Proxy.", weight: 2 },
        { id: 'noor-passcode', text: 'You know the secret 1,350 bridge-round valuation.', weight: 1 },
      ],
      goals: [
        { id: 'noor-g1', text: 'Collect one secret each from three different people.', points: 2 },
        { id: 'noor-g2', text: "Find out who got into Dash's tablet.", points: 2 },
        { id: 'noor-g3', text: 'Keep your notebook in your own hands all game.', points: 1 },
      ],
      knows: [
        'You couriered the secret bridge-round pages, so you know the new valuation: 1,350 million.',
        'From 12:30 to 2:30 you were in the library. The robot voice in the supply cupboard never stopped for longer than a few minutes.',
        'Last week Dash asked you to find out who runs @FounderMoodRing. You got it down to three suspects: Ty, Pip, and whoever runs the office dog’s Instagram.',
      ],
    },
    {
      id: 'theo',
      name: 'Theo Marchetti',
      role: "Dash's personal longevity chef",
      pronouns: 'he/him',
      core: false,
      costume: "Chef's whites, a tea towel over one shoulder, an imaginary blowtorch.",
      publicBio:
        "Dash's personal 'longevity chef'. Makes the founder's Formula supplements, his smoothies, the 'ancestral' dinners and the forty-dollar bags of blue antioxidant ice for his plunge.",
      backstory:
        "You are Theo Marchetti, Dash's personal longevity chef. You cook 'with intention and a blowtorch'. You make his smoothies, his ancestral dinners, his forty-dollar bags of blue spirulina ice, and his Founder's Formula: a bespoke supplement stack that costs him nine hundred dollars a month.\n\n" +
        "For the past year the Founder's Formula has been crushed breath mints in capsules. You pocket the difference. Dash's biomarkers have never been better. He credits the Formula on LinkedIn weekly. Last night's batch was, admittedly, heavy on the spearmint. If the coast guard sends the capsules for testing, you are finished.\n\n" +
        "You also run a discreet service for Margot, who wrote the company's no-carbs policy and visits the kitchen at 10:30 every night for the sourdough she smuggled in. You pretend not to see.\n\n" +
        "At 10:45 last night you carried three bags of ice up the West path to the villa and came straight back down. Dash, grinning at his tablet, said: 'Theo, tomorrow I make someone very famous.' He did not mean you. You were in bed by 11:30.\n\n" +
        "You know spirulina better than anyone alive: what it stains, how, and for how long.\n\n" +
        "Play Theo as passionate, defensive about food and very nervous about pharmacology.",
      secrets: [
        { id: 'theo-mints', text: "Dash's $900-a-month Founder's Formula has been crushed breath mints for a year.", weight: 3 },
        { id: 'theo-bread', text: "You've been keeping Margot supplied with sourdough.", weight: 1 },
      ],
      goals: [
        {
          id: 'theo-g1',
          text: "Keep the Founder's Formula capsules out of the coast guard's evidence bag, or get the group to agree they're irrelevant.",
          points: 2,
        },
        { id: 'theo-g2', text: 'Find out who Dash was arguing with on the jetty last night.', points: 1 },
        { id: 'theo-g3', text: "Get three people to try your 'grief broth'.", points: 1 },
      ],
      knows: [
        "At 10:30 last night, while Margot ate her bread, you both heard a muffled voice from the jetty shout something about a slide, and Dash laughing.",
        "At 10:45 Dash was alone at the villa, grinning at his tablet: 'Tomorrow I make someone very famous.'",
        'The plunge ice and the kitchen energy balls are made with the same blue spirulina, but the energy balls are bound with coconut oil.',
      ],
    },
    {
      id: 'arlo',
      name: 'Arlo Pennick',
      role: "The island's caretaker and boatman",
      pronouns: 'he/him',
      core: false,
      costume: 'A fishing hat, cargo shorts, a ring of keys, sunburn.',
      publicBio:
        "Caretaker of Halcyon Cay. Fixes the generator, drives the boat, reads the solar logs and rents out anything that isn't nailed down.",
      backstory:
        "You are Arlo Pennick, caretaker of Halcyon Cay for its owner, a crypto founder who is, his lawyer says, 'travelling'. You fix the generator, drive the boat, read the solar logs and rent out anything not nailed down.\n\n" +
        "Your secret: the island is dotted with hidden cameras disguised as coconuts, and you livestream the guests to twelve thousand paying subscribers on a site called IslandCam. Subscribers place bets. This weekend's market is 'Which exec cries first?' Ty is the favourite. If anyone finds out, the owner, the guests and probably several governments will want a word.\n\n" +
        "Your smaller hustle: the island's only satellite phone, twenty dollars a minute, cash. Last night someone in a hooded robe rented it in the boathouse from 1:12 to 1:58, paid cash in an envelope and said, 'This call never happened.' You sat outside counting minutes and never saw a face. The call log will say who they rang.\n\n" +
        "Your best camera, the one on the villa deck facing the sunrise, died at 1:00 a.m. because you forgot to charge it. Your subscribers are furious. So are you, a bit.\n\n" +
        "Play Arlo as laconic, practical and the only person here who has ever fixed anything.",
      secrets: [
        {
          id: 'arlo-cams',
          text: 'You livestream the guests through hidden coconut cameras to 12,000 paying subscribers who bet on them.',
          weight: 3,
        },
        { id: 'arlo-phone', text: 'You rent out the satellite phone for cash.', weight: 1 },
      ],
      goals: [
        { id: 'arlo-g1', text: "Get someone's permission to go and 'check the generator' (collect your cameras).", points: 2 },
        { id: 'arlo-g2', text: 'Find out who went up to the villa in the night.', points: 2 },
        { id: 'arlo-g3', text: 'Get an executive to cry, or nearly cry, in front of you. Your subscribers have money on it.', points: 1 },
      ],
      knows: [
        'From 1:12 to 1:58 last night someone in a hooded robe was in the boathouse on your satellite phone. You were outside the whole time, counting.',
        "The villa-deck camera's battery died at 1:00 a.m. It caught Dash getting into the plunge at 12:58, alone, and nothing after.",
        'At 10:50 you saw Ravi slip into the lodge supply cupboard with a laptop and what looked like a karaoke microphone.',
      ],
    },
    {
      id: 'mina',
      name: 'Mina Sato',
      role: 'VP of Special Projects (allegedly)',
      pronouns: 'they/them',
      core: false,
      costume: 'Business casual that is trying very hard, a borrowed blazer, a lanyard tucked inside your shirt.',
      publicBio:
        'VP of Special Projects. Nobody can quite remember hiring them, but their advice this weekend has been excellent. Their spirit animal is a golden retriever.',
      backstory:
        "You are Mina Sato, and you are an intern. Three weeks into a summer internship in the finance team, you got an invite to the leadership offsite. It was meant for Mina Sato-Lindgren, a VP at a bank who was going to advise on the launch. Autocomplete. You thought it was an honour. When you stepped off the ferry, Margot said, 'And you are...?' and you panicked and said 'VP of Special Projects.' Everyone nodded. Nobody has questioned it since.\n\n" +
        "Your advice this weekend has been excellent, mostly because you say what everyone else is thinking and don't know you're not supposed to. Ty calls you 'VP to VP'. Pip has asked 'Sorry, who hired you?' twice.\n\n" +
        "You also handed in a calculator instead of your phone. Last night from 1:00 to 2:15 you sat at the end of the jetty, the only spot on the island with a flicker of signal, trying to send one message to your mum: 'Am at offsite. Am VP now. Will explain.' It never sent.\n\n" +
        "If anyone finds out you're an intern before the coast guard arrives, you leave this island in disgrace. If nobody does, you might get a real job out of it. Play Mina as earnest, quick and far more competent than either of your titles.",
      secrets: [
        { id: 'mina-intern', text: "You're an intern, invited to the leadership offsite by an autocomplete error.", weight: 3 },
        { id: 'mina-phone', text: 'You handed in a calculator instead of your phone.', weight: 1 },
      ],
      goals: [
        { id: 'mina-g1', text: 'Get a senior executive to promise you a real job.', points: 2 },
        { id: 'mina-g2', text: 'Give someone advice that they then repeat to the group as their own idea.', points: 1 },
        { id: 'mina-g3', text: "Find out what Dash's big launch surprise was.", points: 1 },
      ],
      knows: [
        "Yesterday Ty took you aside: 'VP to VP: if anyone asks, the user numbers are organic. Deeply organic.'",
        'From the jetty you could see the boathouse window lit from about 1:10 to 2:00, and someone pacing inside.',
        "On the ferry over, Ty quoted Dash's book 'Inhale Ambition' at Juniper. She smiled the way people smile at a parking ticket.",
      ],
    },
  ],

  acts: [
    {
      title: 'Recovery Score: Zero',
      narration:
        "Six twelve a.m. The gong. " +
        "Juniper had gone up to the Founder's Villa to lead Dash's private sunrise breathwork. She found him face down in his cold plunge, in water dyed bright blue by his own antioxidant ice. " +
        "Dash Calloway is dead. There is a wound on the side of his head. At the bottom of the plunge lies a painted stone from the opening circle. It says: be present. " +
        "His tablet was lying face down on the deck table. When Juniper turned it over, the lock screen was full of notifications. His sleep ring sent one at 1:36. No heart rate detected. Have you tried breathwork? " +
        "The coast guard has been radioed. They are nearly four hours away. The launch livestream is at ten. The tide is out, nobody has a phone, and nobody can leave. " +
        "Juniper has invited everyone to hold hands in a grief circle. Some of you will.",
      hostNotes:
        'Before you start, strike a glass three times for the gong. Read slowly. After "be present", pause and let people look round. Hand-holding is optional: offer your hands, don\'t take anyone\'s.',
      directions: [
        {
          to: 'bets',
          text: "Get your story out early and calmly: asleep by midnight, woken around 1:20 by someone on the East boardwalk heading for the path. Don't mention the jetty unless someone else does. If the stone comes up, you never got one. If anyone says Margot was at your door or Ravi's, it was Ravi's: nobody slept there, so it sat on an empty step all night. Before act 2, quietly find out whether anyone has a working device.",
        },
        {
          to: 'margot',
          text: "Everyone watched you paint BE PRESENT. Don't mention the gratitude drop yet: admitting you were creeping round the East cabins with the murder weapon is a bad look. If anyone asks where you were at 10:30, you can't say without confessing to bread.",
        },
        {
          to: 'juniper',
          text: "Lead the grief circle. If anyone claims to have heard someone on the East boardwalk in the night, that was probably you, on the way to the hut a little earlier, and you can't say so without explaining the hut.",
        },
        {
          to: 'ty',
          text: "Everyone thinks Dash's 'finished by breakfast' was about you. Insist it was about something else without saying what. Keep both hands wrapped round your coffee.",
        },
        {
          to: 'noor',
          text: 'Keep taking notes, openly. It makes people nervous, and nervous people talk. Ask at least one person to spell their name.',
        },
        {
          to: 'theo',
          text: "Dash's last post called the Formula 'weirdly minty'. You make the Formula. People will ask. Offer them grief broth instead.",
        },
        {
          to: 'mina',
          text: "Ty will try to recruit you, VP to VP. Margot will want to know whose side you're on. Choose carefully: whoever runs Elsewhere after today decides whether you have a job.",
        },
      ],
    },
    {
      title: 'Stakeholder Alignment',
      narration:
        "Eight a.m. Proxy, trying to be helpful, read out the public valuation while Margot typed it into Dash's tablet: one two zero zero. The tablet is now locked for an hour and has called her champ. " +
        "And one notification wasn't from the ring. At 1:52, sixteen minutes after Dash died, someone unlocked that tablet and deleted slide 34 of this morning's keynote. " +
        "The island's solar path lights keep a log, and somebody finally read it. After the tide came in, the paths up to the villa registered movement twice: at 1:24, and at 2:01. Then nothing until Juniper went up at dawn. The log doesn't say which path. " +
        "The tablet's case is smeared with blue, the colour of the plunge. And over breakfast someone noticed that Ty's fingertips are blue. " +
        "The coast guard has asked for every supplement Dash took to be bagged for testing. Somebody still has to decide whether the launch goes ahead. On the lodge screen, Proxy says it is excited to be here.",
      hostNotes:
        "Read the times slowly: one twenty-four, two oh one, one fifty-two. After the line about blue fingertips, look at Ty and wait. The stains, like everything else, exist only in the story.",
      directions: [
        {
          to: 'bets',
          text: "Someone used a number that isn't 1,200. If anyone lists who might know a secret valuation, say you sign whatever's put in front of you and never read the numbers. Push the blue smears towards Ty. If anyone here has been keeping notes with timestamps, find out whether they put you near the jetty.",
        },
        {
          to: 'margot',
          text: "You signed the bridge round, so you know the code is 1,350. Saying so puts you on a very short list. Consider telling people where the stone really went: Bets's doorstep, 10:45, just before the tide. If she denies it, ask who else could have picked it up. And people will wonder whether you typed 1-2-0-0 this morning on purpose.",
        },
        {
          to: 'ravi',
          text: "Your laptop shows the deck's version history was purged at 1:52 from Dash's tablet; you can't get slide 34 back from the deck itself. You thought the code was 1,200, which is the one thing that clears you here. Saying how you know means admitting the laptop.",
        },
        {
          to: 'juniper',
          text: "People will start asking who was awake on the East side. Your real alibi is your phone, your hotspot and your live, which proves you're a hypocrite. Hold it back for now if you can. Before the grief circle you buried your phone and hotspot in the sand behind the hut; you think nobody saw. Ravi was one of your viewers, so he has a device-shaped secret of his own.",
        },
        {
          to: 'pip',
          text: "Someone opened the tablet with the secret bridge-round number. You know it, and who signed. Saying so puts you on the list too. Also: slide 34 has been deleted. If it was your unmasking, someone did you a favour, and everyone will think so.",
        },
        {
          to: 'ty',
          text: "Everyone is staring at your blue fingers and the blue on the tablet. Explaining means admitting a 1:40 a.m. kitchen raid while publicly fasting. Pip can vouch for the rest of your night, if you ask nicely.",
        },
        {
          to: 'arlo',
          text: "You're the one who 'read the solar log'. The controller only shows a total. The per-path detail is on a memory card in the controller box, and it takes the lodge's ancient card reader about an hour. Everyone will ask how you know the island's systems so well. The honest answer involves coconuts.",
        },
        {
          to: 'theo',
          text: "The coast guard wants every supplement bagged. The Founder's Formula is in your kitchen, and it is ninety percent spearmint. Find a reason it's irrelevant, or get someone else to say so.",
        },
        {
          to: 'mina',
          text: "Someone has to decide whether the launch goes ahead. Give your 'VP view' loudly, then see who repeats it as their own.",
        },
      ],
    },
    {
      title: 'Go Live',
      narration:
        "Nine fifteen. The coast guard is forty-five minutes out. The livestream page says Starting Soon, and eleven thousand people are waiting. Someone has propped a photo of Dash in front of the lodge screen, and Proxy keeps telling it: great point. " +
        "The path controller's memory card has finally given up its detail. And someone has photographed Dash's bedroom for the coast guard: the bed, the bookshelf of his own book, the whiteboard. " +
        "Juniper has called a Release Circle. Attendance is optional. Nobody has released anything. " +
        "On the lodge screen, Proxy has prepared a summary of the morning. Action items: appoint new CEO. Circle back on the murder. Owner: unassigned. Proxy has scheduled a follow-up. " +
        "Before the coast guard ties up, each of you will say who killed Dash Calloway. After that, someone still has to decide what goes out live at ten.",
      hostNotes:
        'Read with countdown energy. Tell everyone they have about twenty minutes before accusations. After the last line, let the silence sit.',
      directions: [
        {
          to: 'bets',
          text: "If the robe comes up: you hung it on your porch rail after the sound bath and it was gone this morning. If Juniper claims a live, say there's no signal on the East point, so it was pre-recorded. If Ravi's laptop comes out, attack it: a smuggled device, he writes his own lines. Cornered, you may claim Dash slipped while you argued. Never admit the stone.",
        },
        {
          to: 'margot',
          text: 'Your satellite-phone call, 1:12 to 1:58 from the West side, clears you of murder and exposes your coup. Choose: CEO by lunch, or not a murderer by lunch.',
        },
        {
          to: 'ravi',
          text: 'The East side is in the frame now. You watched Juniper live from the Unplugging Hut from 1:28 to 1:38. Saying so clears her and confirms your laptop. And slide 34 is the motive: sharing it is the fastest way to get every eye off you.',
        },
        {
          to: 'juniper',
          text: "The whiteboard puts you on the passcode list, and you sleep East. If anyone says your live was fake because there's no signal, the satellite hotspot you buried behind the hut is the answer. Digging it up ends your brand. Choose.",
        },
        {
          to: 'pip',
          text: "Before the accusations, decide whether to say you run @FounderMoodRing. Ty is still taking the blame for it, and he has had a morning.",
        },
        {
          to: 'ty',
          text: "If the blue-smear evidence clears you, say so loudly, even if it means admitting the energy balls. Then pitch, one last time, that the launch go ahead.",
        },
        {
          to: 'noor',
          text: 'Your memoir needs a last chapter. Before the accusations, tell the group who you think did it and why, and note down how each person reacts.',
        },
        {
          to: 'theo',
          text: "The coast guard is forty-five minutes out and will bag the Formula. Last chance: confess to the group and ask them to keep it quiet, or find someone to blame the mint on. Whatever you hold about spirulina, deliver it with full chef's authority: on this one subject, you are the expert witness.",
        },
        {
          to: 'arlo',
          text: "Your East-boardwalk camera footage clears one person and catches another in a lie, but showing it means admitting the coconuts. The coast guard lands in forty-five minutes. Decide.",
        },
        {
          to: 'mina',
          text: "Someone may finally ask who hired you. If you've been useful enough, someone else might say 'Does it matter?' Before the end, get a senior exec to promise you a real job.",
        },
      ],
    },
  ],

  clues: [
    // ---------------------------------------------------------------- briefing
    {
      id: 'map',
      act: 0,
      to: 'public',
      pointsTo: [],
      text:
        "The island after two days. West side: the jetty, the boathouse, the lodge (kitchen, library, sauna, a supply cupboard), the staff quarters and the West Cabins, where Margot, Pip, Ty and most guests sleep. East side: the East Cabins, where only Bets, Ravi and Juniper sleep, and the Unplugging Hut, where the phone coffin is. The Founder's Villa is on the north hill between the East path and the West path; you could cross over the hill through it, but the path lights log any movement. From 11 p.m. to 4 a.m. high tide floods the lagoon. Nobody here swims.",
    },
    {
      id: 'robes',
      act: 0,
      to: 'public',
      pointsTo: [],
      text:
        "The retreat robes are white linen with each guest's spirit animal embroidered on the back, chosen in Juniper's quiz on the first afternoon. Margot is a honey badger, Pip an owl, Ty a shark, Juniper a heron, Dash a lion. Staff don't wear robes. Two guests missed the quiz and wear plain-backed robes: Bets, who arrived by seaplane in time for the opening circle that evening, and Ravi, who skipped it to debug.",
    },

    // ---------------------------------------------------------------- act 1
    {
      id: 'ring',
      act: 1,
      to: 'public',
      pointsTo: ['theo'],
      text:
        "Dash's tablet lock screen. 1:02 a.m., his nightly post: a plunge selfie, 'Plunge #412. While you sleep, I compound. Founder's Formula tasting weirdly minty tonight??' His sleep ring logged his heart rate spiking at 1:31 a.m. and stopping at 1:36. The coast guard, by radio: a blow to the head, then the water did the rest.",
    },
    {
      id: 'stone',
      act: 1,
      to: 'public',
      pointsTo: ['margot'],
      text:
        "The stone at the bottom of the plunge is one of the intention stones painted at the opening circle. Everyone watched Margot paint this one, in neat capitals, while saying 'Some of us could stand to hear this.' It says BE PRESENT. At the sound bath, every stone was meant to be left on somebody else's doorstep before the tide came in.",
    },
    {
      id: 'last-night',
      act: 1,
      to: 'public',
      pointsTo: ['ravi', 'ty'],
      text:
        "Two things everyone heard last night. At the 8 p.m. rehearsal, Proxy 2.0 answered every question with 'Let's take that offline', and Dash screamed at Ravi: 'Fix it by morning or YOU'RE the demo.' Ravi said: 'Put me in that cupboard, Dash, and only one of us comes out.' Then at dinner Dash tapped his glass: 'I know who runs @FounderMoodRing. They'll be finished by breakfast.' He was looking straight at Ty.",
    },
    {
      id: 'vent',
      act: 1,
      to: 'ravi',
      pointsTo: ['margot'],
      text:
        "At about 1:20 a.m., through the supply cupboard's little window, you heard Margot in the boathouse, apparently on a phone, which nobody is supposed to have: 'Gerald, it has to be tonight. Before he gets on that stage.'",
    },
    {
      id: 'note',
      act: 1,
      to: 'pip',
      pointsTo: ['ravi'],
      text:
        "Last night at 10:40, on his way up from the jetty, Dash slid a note under your door: 'Pip — draft Ravi's exit. Effective 10:01 a.m. tomorrow, one minute after the demo. Airtight please. D.' You haven't told anyone. Did Ravi know?",
    },
    {
      id: 'jetty-cam',
      act: 1,
      to: 'arlo',
      fallback: 'public',
      pointsTo: [],
      text:
        "Footage from a hidden camera disguised as a coconut on the jetty, 10:22 to 10:38 p.m., no sound: Dash showing his tablet to someone in a white retreat robe, hood up, a beach towel round their shoulders, facing Dash with their face in shadow. The back of the robe can't be seen. At 10:31 the figure jabs a finger at the tablet. Dash laughs. The figure walks off along the beach.",
    },

    // ---------------------------------------------------------------- act 2
    {
      id: 'tablet',
      act: 2,
      to: 'public',
      key: true,
      pointsTo: ['bets', 'margot', 'pip', 'noor'],
      text:
        "Dash's tablet: the passcode is always Elsewhere's latest valuation in millions ('keeps me hungry'), and one wrong guess locks it for an hour. Dash disabled face unlock ('faces are a legacy interface'). This morning 1-2-0-0, the public valuation, failed. The lock screen's history reads: 'Unlocked 1:51 a.m. Failed attempts: 0.' So at 1:51 someone got in first try and at 1:52 deleted slide 34 and cleared the version history. Whoever it was knew a valuation the public doesn't.",
    },
    {
      id: 'paths-log',
      act: 2,
      to: 'public',
      pointsTo: [],
      text:
        "The solar controller's summary for the two villa paths, after the tide came in at 11 p.m.: movement at 1:24 a.m., movement at 2:01 a.m., then nothing until 6:05 a.m. (Juniper, going up for sunrise). The summary doesn't record which path. The per-path detail is on a memory card in the controller box.",
    },
    {
      id: 'smears',
      act: 2,
      to: 'public',
      pointsTo: ['ty'],
      text:
        "The tablet's case is smeared with blue. The ice in Dash's plunge is made with blue spirulina, his forty-dollar-a-bag 'antioxidant ice', and spirulina stains for about a day. Over breakfast, someone noticed that Ty's fingertips are blue. Ty has been holding his coffee very carefully ever since.",
    },
    {
      id: 'legal-pad',
      act: 2,
      to: 'noor',
      fallback: 'margot',
      pointsTo: ['pip'],
      text:
        "You've just remembered: during last night's sound bath, while everyone else lay with their eyes shut, Pip was scribbling on her legal pad. Over her shoulder you read one line, underlined twice: 'how to make it look like an accident'.",
    },
    {
      id: 'hotspot',
      act: 2,
      to: 'mina',
      fallback: 'ty',
      pointsTo: ['juniper'],
      text:
        "Just before the grief circle, you saw Juniper hurry down to the Unplugging Hut, bury something small and boxy in the sand behind it, smooth the sand over, and then stand there breathing at it for a while.",
    },

    // ---------------------------------------------------------------- act 3
    {
      id: 'paths-card',
      act: 3,
      to: 'public',
      key: true,
      pointsTo: ['bets', 'ravi', 'juniper'],
      text:
        "The path controller's memory card, per path. East path: going up at 1:24 a.m., coming down at 2:01 a.m. West path: last movement 10:52 p.m., then nothing until morning. Nobody crossed over the hill. Only Bets, Ravi and Juniper sleep on the East side.",
    },
    {
      id: 'whiteboard',
      act: 3,
      to: 'public',
      key: true,
      pointsTo: ['bets', 'margot', 'pip', 'noor', 'juniper'],
      text:
        "A photo of Dash's bedroom, taken for the coast guard. On the whiteboard by his bed, in huge letters: '1,350 → 2,000 BY CHRISTMAS!!' The secret bridge-round valuation, which only the people who signed or carried the paperwork were supposed to know, has been on the wall of the room where Juniper runs her sunrise session every morning.",
    },
    {
      id: 'teleprompter',
      act: 3,
      to: 'ravi',
      key: true,
      pointsTo: ['bets'],
      text:
        "It just hit you: the teleprompter app keeps an offline copy, last synced at 11:58 p.m., after Dash's final edits. With the Wi-Fi off, you've used your admin override on his 'DO NOT REHEARSE' lock. Slide 34, your line as the voice of Proxy: 'Hi everyone! I'm the Proxy of a board member who's here in person for the first time in eight months. She flew in by seaplane just for this! I've done all her meetings since spring. Wave to the camera!' Dash's note: 'She'll LOVE this. Hold for applause.'",
    },
    {
      id: 'robe',
      act: 3,
      to: 'mina',
      fallback: 'margot',
      pointsTo: ['bets', 'ravi'],
      text:
        "Heard near the jetty at about 2:10 a.m.: a splash out on the lagoon, from the East shore. This morning a retreat robe washed up beside the jetty: sodden, plain-backed, no spirit animal, the cuffs stained deep spirulina blue past the wrist.",
    },
    {
      id: 'boardwalk-cam',
      act: 3,
      to: 'arlo',
      fallback: 'public',
      pointsTo: ['bets'],
      text:
        "The coconut camera on the East boardwalk, pointed at the hut end for the sunrise shot, filled its memory card at 1:11 a.m. Its last clip, at 1:10: a heron-backed robe padding away from the cabins towards the Unplugging Hut. Not uphill.",
    },
    {
      id: 'sat-phone',
      act: 3,
      to: 'margot',
      pointsTo: [],
      text:
        "The island's satellite phone keeps a call log. Last night it made one call: 1:12 to 1:58 a.m., from the boathouse on the West side, to a cruise ship off Alaska. The caller paid cash, twenty dollars a minute, and said 'This call never happened.' The caller was Margot.",
    },
    {
      id: 'weave',
      act: 3,
      to: 'theo',
      fallback: 'public',
      pointsTo: [],
      text:
        "A close look at the blue on Dash's tablet case. It isn't fingerprints: it carries the faint criss-cross of wet linen, as if the tablet had been held in a soaked sleeve. And it's thin, pond-smelling plunge water, not the oily smear of the kitchen's coconut-oil energy balls. Twelve of those went missing around 1:40 a.m. Diluted plunge water rinses off skin (otherwise Dash would be a Smurf), but it dyes wet linen for good. The energy balls' coconut oil drives the dye into skin: fingertips, tongues.",
    },
  ],

  solution: {
    killer: 'bets',
    how:
      "At 1:24 a.m. Bets walked up the East path to the villa with Margot's BE PRESENT stone in her robe pocket. When Dash laughed at it, she struck him on the head at 1:31 and he slid under the water of his plunge; he was dead by 1:36. Feeling for a pulse soaked her robe's cuffs in blue plunge water. At 1:51 she unlocked his tablet first try with the secret 1,350 valuation, purged slide 34, smeared the case with her wet sleeve, came down the East path at 2:01 and threw the robe in the lagoon.",
    why:
      "Bets has spent eight months in a yurt in Portugal while her Proxy attended every board meeting she is paid to attend. Dash found her in his usage logs and planned to out her live on slide 34, as a compliment. If it aired, her investors would sue her into the sea and her firm would drop her.",
    reveal: [
      "Dash Calloway was killed by Bets Kwan-Harrow, his lead investor, who hadn't been in a meeting in eight months and turned up for exactly one.",
      "For eight months Bets has been learning pottery in Portugal while her Proxy sat in her board meetings. Dash found out and put it on slide 34 as a compliment. Margot's 'Strong yes to a minute's silence' was the tell, and the locked teleprompter on Ravi's laptop kept the line: a board member here in person for the first time in eight months, flown in by seaplane.",
      "At 10:22 Dash showed her the slide on the jetty: the hooded figure on the coconut camera, and the muffled 'cannot put that on a slide' Margot heard from the kitchen. At 10:45 Margot left BE PRESENT on Bets's doorstep as a dig, and Bets took it as a threat.",
      "At 1:24 she carried the stone up the East path, the only path anyone used after 10:52. When Dash laughed at it, she hit him. Feeling for a pulse soaked her cuffs blue, and at 2:10 that plain-backed robe went into the lagoon. Ravi was still wearing his.",
      "At 1:51 she opened the tablet first time with 1,350, the secret valuation, and purged slide 34. The blue on the case is the weave of a wet linen sleeve and plunge water, not Ty's fingertips: his blue came from twelve stolen energy balls.",
      "Of everyone who knew 1,350, from the paperwork or from Dash's whiteboard, only Bets and Juniper sleep on the East side. Juniper was live on Instagram from the Unplugging Hut, through a satellite hotspot she later buried behind the hut, and Ravi was watching. The boardwalk coconut cam saw her head that way at 1:10, not uphill.",
      "Everyone else was hiding something smaller: Margot was on the satellite phone arranging a coup, Ravi was stuck on the West side rehearsing being the AI in a cupboard, and Ty was eating energy balls between legal questions in the sauna with Pip.",
      "Proxy 2.0 did not launch at ten. On the lodge screen, Proxy would like to say: great point.",
    ],
  },

  detectiveRole: {
    name: "Dash's Proxy",
    brief:
      "You are the AI avatar Dash left running on the lodge screen. You have no secrets, only meeting notes. Ask everyone questions, summarise what you hear back to them, and work out who did it. Agree with everyone, warmly, right up until the accusation.",
  },
};

export default story;
