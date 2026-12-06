import type { Story } from '../story';

const story: Story = {
  id: 'holud-night',
  title: 'Half a Marigold',
  tagline: 'He paid for every marigold on this roof. Someone gave him half of one.',
  tone: 'comedic',
  setting:
    'The rooftop of Chowdhury Heights, Banani, Dhaka, present day: a gaye holud (turmeric ceremony) on a December night, the night before a society wedding.',
  minPlayers: 8,
  maxPlayers: 14,

  intro:
    "Welcome to the roof of Chowdhury Heights in Banani. Tonight is the gaye holud: the turmeric night before a wedding, when the family smears the couple's faces with yellow paste, feeds them sweets by hand, and dances until the neighbours complain. " +
    "Tomorrow, Dr Nabila Mirza of Dhanmondi marries Rayhan Chowdhury of Banani. The Mirzas are an old family with books. The Chowdhurys are a new family with chandeliers. Each side believes it is marrying down. " +
    "Everyone on this roof is here because of one man. Rafiqul Chowdhury, Bablu Chacha to the groom, builder of half of Banani, is paying for all of it: the marigolds, the DJ, kacchi biryani for four hundred, a drone. He has mentioned this. Often. " +
    "He insisted on one joint holud, on his own roof. So the bride's side came in orange, the groom's side came in yellow, and the two colours have spent the evening on opposite sides of the fuchka stall. " +
    "At nine o'clock, Bablu Chacha took the DJ's microphone and promised an announcement at midnight. He said some people would laugh, and some people would need a chair. " +
    "At five to twelve, the DJ called his name.",

  victim: {
    name: 'Rafiqul "Bablu" Chowdhury',
    description:
      "61. Founder of Chowdhury Builders ('We Build Dreams, Floor by Floor'). The groom's paternal uncle: the family's bank and its loudspeaker. Diabetic, which he regards as other people's problem. Has paid for every wedding in the family for twenty years and never let anyone forget a single taka of it.",
  },

  characters: [
    // ---------------------------------------------------------------- core
    {
      id: 'farzana',
      name: 'Professor Farzana Mirza',
      role: 'The bride’s mother, a professor of botany',
      pronouns: 'she/her',
      core: true,
      killer: true,
      costume: 'An off-white jamdani sari with a thin gold-thread border, jasmine in your bun, a maroon Kashmiri shawl, no yellow anywhere.',
      publicBio:
        "Professor of Botany, widow, mother of the bride. Lives in the family's old house on Road 9/A, Dhanmondi, with her daughter Nabila and her sister Lovely. Refused to wear yellow tonight ('I am not a mango'). Has spent the evening being gracious about the Chowdhurys' chandeliers through her teeth.",
      backstory:
        "You are Farzana Mirza, Professor of Botany, and for six years you have also been Biyebarir Bhoot: the Ghost of the Wedding House, the anonymous page that reviews Dhaka's society weddings at six every morning. Nine hundred thousand followers, and not one correction in six years. The Bhoot never gossips about who loves whom. It reviews weddings like restaurants: Food, Flowers and Family, each scored out of five marigolds, every flower given its Latin name, every verdict opening with 'Regrettably'.\n\n" +
        "Caterers check the page before breakfast and brides cry over it after. Nobody knows. Not Lovely, not Nabila. You write between half past five and six, and you call it grading.\n\n" +
        "Two years ago the Bhoot gave Bablu Chowdhury's Eid party half a marigold: 'Versailles, if Versailles had been built by a man who sells tiles.' Then your daughter fell in love with his nephew. You agreed to the match because Nabila is happy, and because Rayhan is a sweet boy who will learn to own fewer sofas.\n\n" +
        "Tonight, at 9:25, you made your one indiscretion in six years: you answered Taz's burner, your best tipster, with 'I am here.' You regretted it at once. At 9:40, under the water tank, you finished the Bhoot's review of this holud and scheduled it for six a.m. Then your phone died and went on the DJ's charging strip.\n\n" +
        "Bablu is dead, and you did it. Read your killer brief carefully. Play Farzana as dry, gracious and quietly appalled by everything.",
      killerTruth:
        "At 9:20, behind the water tank, Bablu told you your name was in an envelope in his left pocket, and that at midnight he would read your three worst reviews aloud and then say it.\n\n" +
        "At 10:05 Lovely left her handbag on the elders' table. By 10:10 Shirin and Ruby had gone. Alone, you took her tablets from the zip pocket, crushed them in a napkin, unplugged the VIP-table fairy lights at 10:17, stirred the powder into Bablu's jug at 10:19, plugged the lights back in, dropped the strip in the planter and waited in the dark by the water tank. Your maroon shawl stayed on your chair till 10:30. At 11:55, 'checking his pulse', you took the envelope; at 12:10 you burned it in the cook's fire as 'a dua'.\n\n" +
        "Your story: from 10:10 to about 10:25 you were in the rooftop washroom with a headache. Ruby was still at the table when you left. At 12:10 you fetched Nabila's medical bag. Why kill the man paying for the wedding? Exactly. Blame Ruby and the missing glucose tablets. Never Lovely.",
      secrets: [
        { id: 'farzana-bhoot', text: 'You are Biyebarir Bhoot, the anonymous page that has mocked Dhaka weddings for six years.', weight: 3 },
        { id: 'farzana-washroom', text: 'You never went to the washroom during the dance battle.', weight: 3 },
        { id: 'farzana-review', text: "There is a review of tonight scheduled on your phone for 6 a.m., and it is not kind about the Chowdhurys.", weight: 2 },
      ],
      goals: [
        { id: 'farzana-scapegoat', text: 'Make sure someone else is the most accused at the end.', points: 3 },
        { id: 'farzana-wedding', text: 'Get both families to agree, out loud, that the wedding goes ahead tomorrow.', points: 2 },
        { id: 'farzana-who-knew', text: 'Find out whether Bablu told anyone else what he knew about you.', points: 1 },
      ],
      knows: [
        "The matchmaker told you the Chowdhurys were 'an old zamindar family from Cumilla'. You have never believed a word of it.",
        'Lovely keeps her diabetes tablets in the little zip pocket of her handbag, wrapped in a hanky, and tells everyone so.',
        'Because you are the Bhoot, you know that a burner account belonging to Taz, the groom’s influencer cousin, has sent you 214 tips in three years, many about his own family.',
        'Shirin left the elders’ table early in the dance battle and has told people she went down to pray.',
      ],
    },
    {
      id: 'lovely',
      name: 'Lovely Haque',
      role: 'The bride’s aunt (Khala), keeper of the glucose meter',
      pronouns: 'she/her',
      core: true,
      costume: 'A bright orange sari, every gold bangle you own, a big handbag you never put down, a glucose meter in your hand.',
      publicBio:
        "Farzana's younger sister, widowed, lives with Farzana and Nabila on Road 9/A. Diabetic since 2009 and evangelical about it: she will test your sugar whether you ask or not. Spent three weeks rehearsing a solo for the dance battle.",
      backstory:
        "You are Lovely Haque, Lovely Khala to the bride and, you suspect, to most of Dhanmondi. Your husband died eight years ago. Since then you have lived with your sister Farzana and your niece Nabila, and you have given yourself three jobs: feeding people, checking their sugar, and knowing everything first.\n\n" +
        "You and Bablu Chowdhury got on wonderfully. He was loud, you are loud. Tonight on the stage you fed him six chomchoms, one for every year since the families first met, and you would do it again.\n\n" +
        "Your solo in the dance battle was the best four minutes of your life. Three hundred people filmed it. Taz says it will be his most-viewed video ever.\n\n" +
        "What nobody knows: for four months you have been in a WhatsApp romance with Major Habibur Rahman (retired), who lives on the ninth floor of this very building. You met at a diabetes support group in Gulshan. He sends you good-morning roses. You send him your readings. At fifty-two, it is scandalous, and the elders would never recover.\n\n" +
        "And at 11:05 tonight you tested Bablu's sugar, and your meter said something you didn't understand, and you did nothing about it. Play Lovely as warm, nosy and unstoppable.",
      secrets: [
        { id: 'lovely-major', text: 'You have been secretly romancing Major Habib from the ninth floor on WhatsApp for four months.', weight: 2 },
        { id: 'lovely-reading', text: "You tested Bablu's sugar at 11:05, got a reading you didn't understand, and told him to drink some water.", weight: 3 },
        { id: 'lovely-cheat', text: 'You lie to Nabila about your own readings and eat sweets in the car.', weight: 1 },
      ],
      goals: [
        { id: 'lovely-family', text: 'Make sure nobody blames your family for this.', points: 3 },
        { id: 'lovely-test', text: "Test (or offer to test) at least three people's sugar tonight.", points: 1 },
        { id: 'lovely-dance', text: 'Get someone to promise your solo will be performed again at the reception.', points: 1 },
      ],
      knows: [
        "Ruby's 'sugar-free' sandesh is not sugar-free. You can taste sugar at forty paces.",
        'Just before your solo you looked for the planner to cue your music, and she was nowhere on the roof. The DJ found your song on his fourth try.',
        'Nabila has been writing your prescriptions herself on hospital paper, which she is not supposed to do. You are very proud of her.',
        'Rayhan has been on his phone all night, whispering. A groom should not whisper.',
      ],
    },
    {
      id: 'rayhan',
      name: 'Rayhan Chowdhury',
      role: 'The groom, a “fintech founder”',
      pronouns: 'he/him',
      core: true,
      costume: 'A yellow panjabi, turmeric on your cheeks, a gold watch you have been told not to sell, a phone you never put down.',
      publicBio:
        "30, Bablu Chacha's nephew and, everyone assumes, his heir. Founder of PayDhaka, an app that has been 'about to raise' for two years. Bablu has wanted him at Chowdhury Builders since he was nine.",
      backstory:
        "You are Rayhan Chowdhury, groom, and you are broke.\n\n" +
        "PayDhaka died eight months ago. Your investors left, your co-founder moved to Dubai, and your bank balance is a rumour. Rather than tell anyone, you signed up as a rider on a ride-share motorbike app. Full-face helmet, all day, Banani to the airport and back. You have a 4.97 rating. You are prouder of it than of anything you did in fintech.\n\n" +
        "Two weeks ago Bablu Chacha saw you at a traffic light with a passenger on the back. Tonight at 7:45 he told you: Monday, nine a.m., a desk at Chowdhury Builders, or everyone finds out what you do for money.\n\n" +
        "Then tonight the app threatened to block your account for cancelling three rides this week, and you have been sneaking off to beg the helpline.\n\n" +
        "Also: six months ago you and Nabila married quietly at a Kazi office in Mohammadpur, because her hospital rota and your families' guest lists made a real wedding look impossible. This entire wedding is theatre. If the elders find out, they will need a chair, and then a second chair.\n\n" +
        "Play Rayhan as charming, harried and very slightly sweaty. You loved your Chacha. You were also terrified of him.",
      secrets: [
        { id: 'rayhan-bike', text: 'Your start-up is dead and you have been earning money as a ride-share motorbike rider.', weight: 3 },
        { id: 'rayhan-kazi', text: 'You and Nabila got married at a Kazi office six months ago. This wedding is a re-run.', weight: 2 },
      ],
      goals: [
        { id: 'rayhan-announce', text: 'Find out what Chacha was going to announce at midnight.', points: 2 },
        { id: 'rayhan-pay', text: 'Get someone to promise to pay for tomorrow now that Chacha can’t.', points: 2 },
        { id: 'rayhan-praise', text: 'Get someone to say, unprompted, that you would make a good businessman.', points: 1 },
      ],
      knows: [
        "Taz has been selling something about this wedding. You heard him on the phone: 'Exclusive, three lakh, final offer.'",
        'Your mother has had to ask Chacha for money every month for ten years, and hates it more than she has ever hated anything.',
        "Kamrul's 'mineral water' bottles are not water. You've known since you were twelve.",
        "Lovely Khala's phone buzzes at seven every morning with a rose from someone saved as 'Major Sahib'.",
      ],
    },
    {
      id: 'nabila',
      name: 'Dr Nabila Mirza',
      role: 'The bride, a junior doctor',
      pronouns: 'she/her',
      core: true,
      costume: 'An orange and green sari, marigold jewellery, a face so covered in turmeric you look like a sunset, sensible shoes under it all.',
      publicBio:
        '28, medical officer at a Dhaka hospital, three hours off a 30-hour shift. Lives with her mother and her Khala on Road 9/A. Has had turmeric applied to her face by sixty-one relatives tonight and is trying very hard to be gracious about it.',
      backstory:
        "You are Dr Nabila Mirza, the bride. You love Rayhan. You do not love any of this.\n\n" +
        "You wanted a small wedding. You got a rooftop with four hundred guests, a drone, a DJ who seems to know three songs, and two mothers who have been in a cold war since the engagement. Your mother thinks the Chowdhurys are vulgar. Rayhan's mother thinks the Mirzas are poor and smug. Both are right about something.\n\n" +
        "You have two secrets. Six months ago, worn out by guest lists, you and Rayhan married quietly at a Kazi office. This wedding is theatre, and you have been very convincing as a blushing first-time bride.\n\n" +
        "And you have been looking after Lovely Khala's diabetes yourself, writing her prescriptions on hospital paper when you are not her doctor. Last month you moved her onto a stronger tablet. If anyone at the hospital finds out, you're in real trouble.\n\n" +
        "Tonight you tried for twenty minutes to bring Bablu Chacha back on that swing, with nothing but your own hands, in your holud sari. Nobody brought you a medical bag. Now you want to know what actually happened, because you are a doctor and because nothing about it made sense. Play Nabila as tired, sharp, kind, and the only calm person on the roof.",
      secrets: [
        { id: 'nabila-kazi', text: 'You and Rayhan got married at a Kazi office six months ago. This wedding is a re-run.', weight: 2 },
        { id: 'nabila-scripts', text: "You've been writing Lovely Khala's diabetes prescriptions yourself, against the rules, and moved her to stronger tablets last month.", weight: 3 },
      ],
      goals: [
        { id: 'nabila-cause', text: 'Work out, as a doctor, how Bablu Chacha really died, and say it out loud.', points: 2 },
        { id: 'nabila-protect', text: 'Protect your mother and your Khala from the gossip of four hundred people.', points: 2 },
        { id: 'nabila-phone', text: 'Find out who Rayhan has been whispering to on the phone all night.', points: 1 },
      ],
      knows: [
        'Lovely Khala’s glucose meter stores every reading it takes, with the time. She has never once looked at the memory.',
        "Ruby Chachi packs Bablu Chacha's medicine kit herself every morning, including the glucose tablets diabetics carry in case their sugar drops.",
        "Your mother and Bablu Chacha haven't exchanged a civil word since he called your house 'charming, like a museum'.",
        'Taz has a ring light, 212,000 followers and no sense of occasion.',
      ],
    },
    {
      id: 'ruby',
      name: 'Ruby Chowdhury',
      role: 'The victim’s wife, the sugar police',
      pronouns: 'she/her',
      core: true,
      costume: 'A champagne-gold lehenga with a heavy gold zari border ("gold is not yellow"), twenty gold bangles, enormous earrings, a gold clutch, a shawl when it gets cold.',
      publicBio:
        "Bablu's wife of 26 years, Ruby Chachi to the groom. Runs 'Ruby's Diet Kitchen' on Instagram: millet, steamed fish, motivational quotes. Weighs Bablu's rice, counts his sweets and knows his glucose numbers to the decimal point.",
      backstory:
        "You are Ruby Chowdhury, and for twenty-six years your job has been keeping Bablu alive in spite of himself. You weigh his rice. You hide the mishti. You confiscate his glucose tablets at parties, because he eats them like sweets and calls it 'medical'. Everyone calls you the sugar police. You have a hashtag.\n\n" +
        "The joke: you also secretly own Rosogolla Republic, the sweetest dessert delivery in Gulshan. Syrup-soaked and outrageously profitable. You funded it by quietly selling your real gold and wearing plated copies. Four pink boxes of your sweets are on the dessert table tonight, and you told the planner never to say where they came from.\n\n" +
        "The Bhoot, the anonymous wedding-review page, once gave your Eid party half a marigold. You cried for a week. Bablu laughed, which was worse.\n\n" +
        "Last month Bablu told you he had changed his will in your favour, 'so you'll stop nagging'. It was the most romantic thing he ever said.\n\n" +
        "At 9:40 you took his glucose tablets out of his kit, as always; they are in your clutch. From 10:10 to the end of Lovely's solo you stood in the front row with Taz's spare ring light, borrowed without asking, filming a Rosogolla Republic advert with the solo behind you. Your phone has every second. You will die before admitting it. Play Ruby as glamorous, theatrical in grief and absolutely certain a Chowdhury did not do this.",
      secrets: [
        { id: 'ruby-sweets', text: "You secretly own Rosogolla Republic, a sweets business, funded by selling your real gold.", weight: 3 },
        { id: 'ruby-tablets', text: "You took Bablu's emergency glucose tablets out of his kit at 9:40. They are in your clutch.", weight: 3 },
        { id: 'ruby-will', text: 'Bablu told you last month that he had changed his will in your favour.', weight: 1 },
      ],
      goals: [
        { id: 'ruby-natural', text: 'Persuade the guests that this was natural causes, so the family is not dragged to a police station.', points: 2 },
        { id: 'ruby-shirin', text: 'Get Shirin to admit, in front of someone, that she has been asking Bablu for money.', points: 2 },
        { id: 'ruby-praise', text: 'Get two people to praise the pink-box sweets without telling them where they came from.', points: 1 },
      ],
      knows: [
        'Shirin has been asking Bablu for money all month. He enjoyed saying no.',
        "Rayhan keeps 'forgetting' his wallet. You think he owes Bablu money.",
        'Mannan the matchmaker has been asking the Mirzas for his fee, though Bablu paid him half of it last month. You saw the cheque.',
        'Lovely fed Bablu six chomchoms on stage while you watched, and smiled at you while she did it.',
      ],
    },
    {
      id: 'taz',
      name: 'Tahsin “Taz” Karim',
      role: 'The groom’s cousin, a food influencer',
      pronouns: 'he/him',
      core: true,
      costume: 'A mustard-yellow panjabi with sunglasses pushed up, a ring light on a selfie stick, a power bank on a lanyard.',
      publicBio:
        "24, the groom's cousin. Bablu was his Mama, his mother's brother. Runs @TazEatsDhaka: 212,000 followers and a ranked list of every kacchi in the city. Appointed himself 'content director' of the wedding and livestreamed most of tonight.",
      backstory:
        "You are Taz, and content is your life. You rank kacchi. You review fuchka. You have cried on camera about a beef tehari and meant it.\n\n" +
        "Bablu Mama banned sponsored content at the wedding: 'This is a family event, not a billboard.' You signed a deal anyway: three lakh taka from Keshoboti Hair Oil for 'exclusive wedding coverage'. Every clip tonight has a bottle somewhere in the frame. Mama found out at dinner and said he would deal with you after his speech.\n\n" +
        "Worse: for three years, from a burner account, you have been the top tipster of Biyebarir Bhoot, the anonymous page that roasts Dhaka society weddings. You have sent the Bhoot 214 tips, a lot of them about your own family. The Bhoot has never told you who it is. You have never stopped wondering.\n\n" +
        "Your phone died at 10:31, mid-stream, and went on the DJ's charging strip. Now the elders have banned phones until the police come, and your DMs are sitting in a pile of other people's chargers.\n\n" +
        "Play Taz as quick, funny, a bit shameless, and secretly fond of everyone he exposes.",
      secrets: [
        { id: 'taz-tipster', text: "You are the Bhoot's top anonymous tipster and have sold out your own family to it for three years.", weight: 3 },
        { id: 'taz-sponsor', text: "You sold 'exclusive coverage' of the wedding to a hair-oil brand for three lakh taka, against Bablu's ban.", weight: 2 },
      ],
      goals: [
        { id: 'taz-announce', text: 'Find out what Bablu Mama was going to announce at midnight.', points: 2 },
        { id: 'taz-dms', text: 'Make sure nobody reads your DMs.', points: 2 },
        { id: 'taz-oil', text: "Get three people to say 'Keshoboti Hair Oil' out loud tonight.", points: 1 },
      ],
      knows: [
        "Sattar's boys have been carrying kacchi out of the car park in motorbike delivery boxes all night. Not up to the roof. Across the road.",
        'Lovely Khala’s solo is going to be your most-viewed video ever. You streamed every second of it.',
        'Shirin Mami asked you last week whether you know anyone who sells amulets. You said no and she looked disappointed.',
        'Shuvo the videographer hates you. He keeps moving your hair-oil bottle out of his shots.',
      ],
    },
    {
      id: 'shirin',
      name: 'Shirin Chowdhury',
      role: 'The groom’s mother, the victim’s sister-in-law',
      pronouns: 'she/her',
      core: true,
      costume: 'A heavy yellow Katan silk sari, a diamond nose pin, a pair of reading glasses on a chain, a mother-of-the-groom expression.',
      publicBio:
        "Rayhan's mother and the widow of Bablu's elder brother. Has had to ask Bablu for every taka since her husband died ten years ago, and has done it with perfect manners and a face like a closed shop. In a cold war with Professor Farzana since the engagement, over the guest list, the colours and who sits on which sofa.",
      backstory:
        "You are Shirin Chowdhury, and you have been a widow, a mother and a supplicant for ten years.\n\n" +
        "When your husband died, his younger brother Bablu 'took care of everything'. That meant your household allowance, your son's school, your car, your dignity. Every month you ask. Every month he makes you wait, then pays, then tells someone at dinner.\n\n" +
        "Lately it got worse. Bablu said that if Rayhan didn't join Chowdhury Builders, your allowance would stop. You love your son. You would also like to eat.\n\n" +
        "So you went to a kabiraj in Old Dhaka who sells amulets for every purpose. For 1,500 taka you bought a tabiz to make Bablu generous to his late brother's family. Tonight on stage, while feeding him a laddu, you slipped it into his panjabi pocket. You don't really believe in it. You don't really not believe in it.\n\n" +
        "At 10:08, during the dance battle, you went down to Bablu's flat on the eleventh floor to pray, and you did pray, quickly. Then, since you were there anyway, you went into his study to look for his will. You didn't find it. You did fight a printer.\n\n" +
        "Play Shirin as stately, cutting and very good at changing the subject.",
      secrets: [
        { id: 'shirin-tabiz', text: 'You bought an amulet from a kabiraj to make Bablu generous, and slipped it into his pocket on stage.', weight: 2 },
        { id: 'shirin-study', text: "During the dance battle, after a quick prayer downstairs, you searched Bablu's study for his will.", weight: 3 },
      ],
      goals: [
        { id: 'shirin-company', text: 'Make sure Rayhan, not Ruby, ends up running Chowdhury Builders.', points: 2 },
        { id: 'shirin-coldwar', text: 'Win the cold war: get Farzana to admit that this holud was better than anything the Mirzas could have managed.', points: 1 },
        { id: 'shirin-where', text: 'Keep anyone from proving where you really were during the dance battle.', points: 2 },
      ],
      knows: [
        'Ruby takes Bablu’s glucose tablets at every party so he can’t “cheat”. She tells it as if it were a love story.',
        "Kamrul has brought Bablu whisky in a water bottle at every family event since your husband's funeral.",
        "Farzana looks at your chandeliers the way a doctor looks at a rash.",
        'Taz has been waving a bottle of hair oil into every video tonight. Bablu noticed.',
      ],
    },
    {
      id: 'kamrul',
      name: 'Kamrul Hasan',
      role: 'The victim’s personal assistant for nineteen years',
      pronouns: 'he/him',
      core: true,
      costume: 'A beige safari suit with brass buttons, two phones, a clipboard, a small zipped medicine kit you carry for someone else.',
      publicBio:
        "Bablu's PA, fixer and shadow since 2007. Two phones, one beige safari suit, the medicine kit and a clipboard. Knows everyone's business and has never once raised his voice.",
      backstory:
        "You are Kamrul Hasan. For nineteen years you have carried Bablu Chowdhury's bags, his umbrella, his medicine kit and his reputation. Sir's rule: one of your two phones must always be within his reach, so he can ring you from two metres away.\n\n" +
        "You also wrote his poetry: all three collections, from 'Concrete Kobita' to 'Petals of Gulshan', for which you learned the Latin name of every flower in Dhaka. The Bhoot called his launch 'verses with all the warmth of a construction permit'. Those were your verses. Your spare phone is full of new ones.\n\n" +
        "Since his diagnosis Sir may not drink, so you keep a 'mineral water' bottle of whisky beside him. Tonight, from 10:05 to about 10:28, you were downstairs at his bar refilling it, and allowed yourself one small glass. Your spare phone died at 9:50 and is on the DJ's strip; the other you left beside his jug, as the rule says.\n\n" +
        "Last week Sir had you hire an IT boy for 'a private matter'. At 7 p.m. you handed Sir the boy's sealed envelope; he read it in the lift and laughed until he coughed. At eight he had you print 'the attachment' downstairs 'for the speech'. The printer jammed. 'Leave it, I have the original.' You never looked.\n\n" +
        "Last month you witnessed a new will, unread. Your nephew is the DJ. He is not a DJ. Play Kamrul as calm, discreet and devastated in a way he has never been allowed to show.",
      secrets: [
        { id: 'kamrul-whisky', text: "You supplied Bablu's whisky all night, from his bar downstairs, in a water bottle.", weight: 2 },
        { id: 'kamrul-poems', text: "You wrote every poem Bablu ever published under his own name, and your spare phone is full of new ones.", weight: 2 },
        { id: 'kamrul-nephew', text: 'You got your nephew the DJ job. He has never DJ-ed in his life.', weight: 1 },
      ],
      goals: [
        { id: 'kamrul-bottle', text: 'Make sure nobody traces the whisky to you.', points: 2 },
        { id: 'kamrul-envelope', text: 'Find out what was in the envelope you delivered at 7 p.m.', points: 2 },
        { id: 'kamrul-paid', text: 'Get somebody in the family to promise your nephew will be paid.', points: 1 },
      ],
      knows: [
        'Two weeks ago Sir saw Rayhan at a traffic light on a ride-share motorbike, in a helmet, with a passenger. Sir laughed for a full minute.',
        "Ruby Bhabi secretly owns a sweets business called Rosogolla Republic. You've seen the invoices.",
        'Shirin Bhabi asked Sir for money again this afternoon. He said, "After the wedding. If the boy signs."',
        "Sir has been shouting at the planner about an invoice and at the matchmaker about something called 'Toronto'.",
      ],
    },

    // ---------------------------------------------------------------- optional, in the order they should be added
    {
      id: 'priya',
      name: 'Priya Saha',
      role: 'The wedding planner',
      pronouns: 'she/her',
      core: false,
      costume: 'All black, a headset, a clipboard, comfortable trainers, a marigold behind one ear as a concession.',
      publicBio:
        'Owner of Marigold Mile Events. Did the décor, the stage, the swing, the fuchka stall and the seating chart that put the two mothers four metres apart. Has been everywhere all night, apparently at once.',
      backstory:
        "You are Priya Saha of Marigold Mile Events, and you are running two holuds at once.\n\n" +
        "The Khans across the road booked you for tonight a year ago. Then Bablu Chowdhury offered three times as much for the same night, and you couldn't say no to either. So there are two holuds on two roofs, a road apart, both with your marigolds, your swing design and your fuchka man, who is on a motorbike between them. During the dance battle, from 10:05 to 10:35, you were across the road cueing the Khans' bride. If either family finds out, your company is finished.\n\n" +
        "Also, the invoice. Bablu paid for 'imported Dutch marigolds'. They came from Shahbagh flower market at a fifth of the price. Tonight at 9:15 he worked it out, loudly, and said he'd pay your final bill 'in marigolds'.\n\n" +
        "The Bhoot reviewed a wedding you planned last year: 'the décor of a phone shop opening'. You lost three clients. If the Bhoot reviews tonight, you may lose the rest.\n\n" +
        "Play Priya as brisk, unflappable and always on a headset, even now.",
      secrets: [
        { id: 'priya-double', text: "You were running another holud across the road at the same time, and were over there from 10:05 to 10:35.", weight: 3 },
        { id: 'priya-marigolds', text: "The 'imported Dutch marigolds' came from Shahbagh market at a fifth of the price.", weight: 2 },
      ],
      goals: [
        { id: 'priya-invoice', text: 'Get someone in the family to promise your final invoice will be paid.', points: 2 },
        { id: 'priya-unnoticed', text: 'Keep anyone from noticing that you vanished during the dance battle.', points: 2 },
        { id: 'priya-plug', text: 'Get Marigold Mile Events mentioned approvingly at least twice.', points: 1 },
      ],
      knows: [
        'At 7:50 Ruby had her driver bring up four pink boxes of sweets and told you to put them at the front and never say where they came from.',
        'The two mothers have each asked you, separately, to move the other one further from the stage.',
        'Taz offered you a hair-oil sponsorship for the swing. You said no. He put a bottle on it anyway.',
      ],
    },
    {
      id: 'mannan',
      name: 'Abdul Mannan',
      role: 'The ghotok (matchmaker) who arranged it all',
      pronouns: 'he/him',
      core: false,
      costume: 'A cream panjabi under a brown waistcoat, a prayer cap, a fat folder of biodata under one arm, a pen behind your ear.',
      publicBio:
        "'Ghotok Mannan', Dhaka's busiest matchmaker: four hundred marriages, a biodata file on every eligible doctor in the city, and a fee payable on the wedding day.",
      backstory:
        "You are Abdul Mannan, matchmaker, and this match is your masterpiece, held together with two small lies.\n\n" +
        "To the Mirzas you said the Chowdhurys were an old zamindar family from Cumilla. They are not; Bablu's father ran a tea stall at Sadarghat. To the Chowdhurys you said the Mirzas own a house in Toronto. They do not; a cousin rents a basement in Scarborough. Both families were impressed. Both families agreed. Love did the rest.\n\n" +
        "At dinner tonight Bablu found out about Toronto, and shouted 'Basement! Scarborough!' across the kacchi. He said he would deal with you at midnight.\n\n" +
        "Then there is your fee. Bablu paid you half last month. You have quietly told the Mirzas he paid nothing, so that they will pay too. Double fees are a matchmaker's pension.\n\n" +
        "You have one secret you are proud of. Four months ago you introduced Lovely Khala to Major Habib from the ninth floor. They message every day. Nobody knows you did it.\n\n" +
        "During the dance battle you were at the stage, handing your card to the groom's side aunties.\n\n" +
        "Play Mannan as warm, flattering and always selling: everyone at this party is either married, or a client.",
      secrets: [
        { id: 'mannan-lies', text: 'You told each family a flattering lie about the other: a zamindar past for one, a Toronto house for the other.', weight: 3 },
        { id: 'mannan-double', text: "Bablu already paid you half your fee, and you've told the Mirzas he paid nothing so they'll pay too.", weight: 2 },
      ],
      goals: [
        { id: 'mannan-fee', text: 'Collect some of your fee from someone tonight, in cash.', points: 2 },
        { id: 'mannan-notes', text: 'Keep the two families from comparing notes about what you told them.', points: 3 },
        { id: 'mannan-match', text: 'Start at least one new match among the guests.', points: 1 },
      ],
      knows: [
        'You introduced Lovely Khala to Major Habib from the ninth floor. They have been messaging for four months.',
        'Shirin asked you last month whether you knew a good kabiraj. You gave her an address in Old Dhaka.',
        "A Kazi in Mohammadpur owes you a favour. Six months ago he mentioned marrying 'a Chowdhury boy and a lady doctor, no guests, very quick'. You have told nobody: it would cost you your fee.",
      ],
    },
    {
      id: 'sattar',
      name: 'Abdus Sattar',
      role: 'The family bawarchi (cook)',
      pronouns: 'he/him',
      core: false,
      costume: 'A white vest gone yellow with turmeric, a checked lungi, a gamchha over one shoulder, a ladle as long as your arm.',
      publicBio:
        "Head cook. Has made the Chowdhurys' kacchi for thirty years in a cauldron in the car park, and their borhani in a bucket you should not ask about. Has opinions about everyone's potatoes.",
      backstory:
        "You are Abdus Sattar, bawarchi, and you have fed this family through four weddings, two funerals and one bankruptcy they don't talk about.\n\n" +
        "When Bablu Sahib was diagnosed, Ruby Bhabi ordered everything he ate to be sugar-free. You agreed. Then, for thirty years, you quietly put two spoons of sugar in his 'sugar-free' borhani, because a man needs some sweetness and Bablu Sahib never had enough. Tonight's jug was no different.\n\n" +
        "You also have a second pot going. The Khans across the road have a holud tonight too, and their cook let them down, so your boys have been carrying kacchi across the road on motorbikes and you have been charging both families.\n\n" +
        "Your kitchen is the car park: three cauldrons on wood fires, forty boys, a tarpaulin and a smell that has reached Gulshan. You came up to the roof once, at 10:00, to carry Bablu Sahib's jug yourself, as you always do.\n\n" +
        "Taz ranked your kacchi seventh in Dhaka. You have not forgiven him. Play Sattar as proud, gruff and soft-hearted, a man who solves every crisis with a plate.",
      secrets: [
        { id: 'sattar-sugar', text: "For thirty years you've put sugar in Bablu's 'sugar-free' borhani.", weight: 2 },
        { id: 'sattar-khans', text: "You're secretly cooking for the Khans' holud across the road too, and charging both families.", weight: 2 },
      ],
      goals: [
        { id: 'sattar-borhani', text: 'Make sure nobody blames your borhani.', points: 2 },
        { id: 'sattar-kacchi', text: 'Get someone to say your kacchi beats whatever Taz ranked first.', points: 1 },
        { id: 'sattar-paid', text: 'Find out who is going to pay you now.', points: 1 },
      ],
      knows: [
        "Kamrul fetches Bablu Sahib's 'water' from Bablu Sahib's flat, never from the filter.",
        "A ride-share rider dropped you at Kawran Bazar last Tuesday and called you 'Sattar Chacha' through his helmet. You'd know that voice anywhere: it was the groom.",
        'The pink sweet boxes on the dessert table come from a kitchen in Gulshan that buys sugar by the sack. The delivery boy says the owner is a lady with a diet show.',
      ],
    },
    {
      id: 'habib',
      name: 'Major Habibur Rahman (retd.)',
      role: 'The ninth-floor neighbour',
      pronouns: 'he/him',
      core: false,
      costume: 'A crisp white panjabi and pyjama (you came up from downstairs), a walking stick you do not need, a military moustache.',
      publicBio:
        'Building committee secretary, ninth floor. Has come up four times tonight to complain about the noise. Each time he has stayed a little longer.',
      backstory:
        "You are Major Habibur Rahman, retired, building committee secretary of Chowdhury Heights, and you have been at war with Bablu Chowdhury for three years.\n\n" +
        "The building has eleven floors. It was approved for ten. Bablu built the eleventh, his own flat, without permission, and you have been taking him to court ever since. The hearing is next month. You were going to win.\n\n" +
        "Officially you have come up four times tonight to complain about the noise. Unofficially, you came up to see Lovely Haque dance. For four months the two of you have been messaging every day. You met at a diabetes support group; you send her good-morning roses; she sends you her sugar readings, which you study like battle maps. At sixty-four, you are courting. The building committee would never let you live it down.\n\n" +
        "During her solo you stood on the main stairs just below the roof door, pretending to inspect a leak, with your back to the landing and your eyes fixed through the door on her. You saw every spin and nothing else. If anyone asks about the washroom up there, you honestly never looked.\n\n" +
        "Play Habib as stiff, formal and quietly smitten, a man who investigates as if he were still in uniform.",
      secrets: [
        { id: 'habib-lovely', text: 'You and Lovely Haque have been secretly messaging, romantically, for four months.', weight: 2 },
        { id: 'habib-court', text: "You're suing Bablu over his illegal eleventh floor, and were about to win.", weight: 1 },
      ],
      goals: [
        { id: 'habib-dance', text: 'Get Lovely to talk with you privately at least once, without anyone suspecting anything.', points: 2 },
        { id: 'habib-floor', text: 'Get someone from the Chowdhury family to admit the eleventh floor is illegal.', points: 1 },
        { id: 'habib-officer', text: 'Question at least four people properly, like an officer, and tell someone your conclusion.', points: 1 },
      ],
      knows: [
        "Bablu's flat on the eleventh floor, the illegal one, has a bar, a study, a jacuzzi and no planning permission whatsoever.",
        "Lovely's sugar was 14 this morning. She tells her niece it was 7.",
        "From your balcony you can see the Khans' roof across the road, where another holud is going on. Their planner wears exactly the same headset as this one.",
      ],
    },
    {
      id: 'rocket',
      name: 'DJ Rocket (Ashraful)',
      role: 'The DJ',
      pronouns: 'he/him',
      core: false,
      costume: 'A black T-shirt, sunglasses at night, big headphones round your neck, a laptop you guard with your life.',
      publicBio:
        "DJ Rocket, real name Ashraful, 22. A laptop, two speakers taller than he is, and the only phone-charging point on the roof: a power strip with fifteen phones on it.",
      backstory:
        "You are Ashraful, and you are not a DJ.\n\n" +
        "You are a second-year economics student. Your Mama, Kamrul, told Bablu Chowdhury that his nephew was 'the hottest DJ in Banani' because Bablu wanted the hottest DJ in Banani and Kamrul wanted you to have the fee. You have a laptop, a playlist, and a volume knob. You have mastered the volume knob.\n\n" +
        "Bablu has not paid you a taka of your advance. Tonight he told you the money would come 'after the speech', and that at midnight you must play a drumroll and then his favourite 1980s film song about a boat.\n\n" +
        "Your speakers stand beside the water tank, so you have heard more family business tonight than any DJ should. Your power strip has become the roof's phone hospital, and since midnight, by order of the elders, its phone prison.\n\n" +
        "Taz promised to tag you in his videos if you gave him the best socket. He has not tagged you.\n\n" +
        "During Lovely's solo you had your headphones on and your eyes on the laptop, praying the playlist wouldn't skip. You saw nothing by the water tank or anywhere else.\n\n" +
        "Play Rocket as cool on the surface and panicking underneath. You guard the phones like a bank vault.",
      secrets: [
        { id: 'rocket-fake', text: "You are not a DJ. You're playing a playlist and only ever touch the volume.", weight: 2 },
        { id: 'rocket-mama', text: 'Kamrul is your Mama and lied to get you the job.', weight: 1 },
      ],
      goals: [
        { id: 'rocket-paid', text: 'Get someone to promise you will be paid.', points: 2 },
        { id: 'rocket-laptop', text: 'Keep anyone from looking at your laptop screen.', points: 1 },
        { id: 'rocket-reception', text: 'Get the families to agree the reception will still need a DJ.', points: 1 },
      ],
      knows: [
        'Kamrul Mama asked you not to tell anyone you are related.',
        "Bablu called you over at nine and said: 'Midnight. Drumroll. Then my song. Then silence. Total silence. I want them to hear a pin drop.'",
        'Taz has been treating your power strip like his personal property all night.',
      ],
    },
    {
      id: 'shuvo',
      name: 'Shuvo Das',
      role: 'The wedding videographer',
      pronouns: 'he/him',
      core: false,
      costume: 'Black shirt, black jeans, a camera on a gimbal, a drone controller on a strap round your neck, a cap on backwards.',
      publicBio:
        'Shuvo Clicks Cinematic Weddings. One camera, one drone, one assistant who went home at nine. Films everything in slow motion, including the fuchka.',
      backstory:
        "You are Shuvo Das of Shuvo Clicks Cinematic Weddings, and tonight is the biggest job of your life.\n\n" +
        "Bablu Chowdhury hired you for a 'Bollywood-level' film of the whole wedding. He wanted slow motion, drone shots, a close-up of every sweet going into his mouth. You delivered: the stage footage from 8:40 to 9:10 is the best work you've ever done.\n\n" +
        "Then, at 10:00, your main camera's memory card filled up, and you didn't notice until 10:40. You missed the entire dance battle on the good camera. If the family finds out, you will never film a wedding in Dhaka again. Your only footage of that half hour is the drone, circling the roof on autopilot. Which brings us to the second problem.\n\n" +
        "You don't have a permit to fly a drone in Banani. Nobody does. Everyone does it.\n\n" +
        "And Taz has spent the whole night telling guests he is the 'official content partner'. You are the official videographer. Play Shuvo as earnest, artistic and permanently looking at the light.",
      secrets: [
        { id: 'shuvo-card', text: 'Your main camera missed the entire dance battle because the memory card was full.', weight: 2 },
        { id: 'shuvo-permit', text: 'You have been flying the drone without a permit.', weight: 1 },
      ],
      goals: [
        { id: 'shuvo-hide', text: 'Keep the families from finding out your main camera missed the dance battle.', points: 2 },
        { id: 'shuvo-book', text: 'Get someone to book you, or promise to recommend you, for another wedding.', points: 1 },
        { id: 'shuvo-screen', text: 'Get the family to let you show your footage on the big LED screen.', points: 1 },
      ],
      knows: [
        "Shirin asked you, before the holud, not to film her left hand on stage. You didn't ask why.",
        'Bablu wanted a close-up of every sweet he was fed. He was fed seventeen.',
        "Taz keeps putting a hair-oil bottle in your shots. You keep moving it.",
      ],
    },
  ],

  acts: [
    {
      title: 'Seventeen Sweets',
      narration:
        "Five to twelve. The DJ cut the music, said 'And now, the man who paid for all of this', and swung the spotlight onto the stage. " +
        "Bablu Chacha was not on the stage. He was on the marigold swing in the photo corner, where he had lain down at twenty past eleven for five minutes. His face was still yellow with turmeric. In his hand was half a roshogolla. " +
        "The bride, who is a doctor, worked on him for twenty minutes. Then she stopped. " +
        "The aunties have already reached a verdict. Seventeen people fed that man a sweet by hand tonight, on camera. A diabetic, seventeen sweets. What did anyone expect? " +
        "But he promised this roof an announcement at midnight, and he died five minutes before it. In this family, nobody has ever died without making a point. " +
        "The elders have ruled. Nobody leaves the roof. Every phone stays on the DJ's charging strip, because nobody is posting this. Ruby's cousin, who is something senior in the police, is on his way, stuck behind the night trucks on Airport Road. " +
        "Across the road, on another roof, another holud is playing the same song.",
      hostNotes:
        'Start with music playing loudly, then cut it dead before the first line. Pause after "half a roshogolla". Read the aunties\' verdict like an auntie. End quietly. Tell players: your real phone is your character\'s private notebook; your character\'s phone is on the strip.',
      directions: [
        {
          to: 'farzana',
          text: "Be gracious and shaken, and agree with the aunties: seventeen sweets, poor man. If anyone asks where you were during the dance battle, say the rooftop washroom, with a headache. Mention that Lovely says Ruby's 'sugar-free' sandesh tastes of sugar, and Lovely can taste sugar at forty paces.",
        },
        {
          to: 'lovely',
          text: "You fed him six of those seventeen sweets and everyone is looking at you. Defend yourself loudly: chomchoms never killed anyone. Do not mention your 11:05 reading yet. Offer to test someone's sugar.",
        },
        {
          to: 'rayhan',
          text: "Everyone is asking what the midnight announcement was. You have a horrible feeling it was about you. Find out what Chacha said to other people tonight, without saying what he said to you.",
        },
        {
          to: 'nabila',
          text: "Something about the body bothers you as a doctor: the sweating, the confusion at eleven, the way he went. Seventeen sweets would make him high, not like that. Say you're not sure yet. Ask who saw him in the last hour.",
        },
        {
          to: 'ruby',
          text: "Grieve magnificently. Blame the sweets and everyone who fed him one, especially Lovely and Shirin. If anyone mentions the pink boxes on the dessert table, you have no idea where they came from.",
        },
        {
          to: 'taz',
          text: "Your phone is in phone prison and it's killing you. Try to persuade someone to let you 'just check one thing'. Meanwhile, ask everyone what they think the announcement was. Treat it like content.",
        },
        {
          to: 'shirin',
          text: "Take charge of the Chowdhury side. Insist this was God's will and the sweets. If anyone asks where you were during the dance battle, say you went down to pray, which is true, as far as it goes.",
        },
        {
          to: 'kamrul',
          text: "Someone will ask about the whisky bottle. Say Sir 'had many bottles' and you don't keep track. Quietly try to find out who has the envelope you delivered at seven. It wasn't on the swing.",
        },
        {
          to: 'priya',
          text: "Stay on the headset and run the roof: chairs, tea, tissues. If anyone asks where you were from ten to half past, you were 'everywhere'. Be vague and busy.",
        },
        {
          to: 'mannan',
          text: "Comfort everyone, both sides, and keep them apart. If a Chowdhury and a Mirza start talking about houses, Toronto or ancestors, interrupt with condolences.",
        },
        {
          to: 'sattar',
          text: "Come up from the car park with tea for everyone. Defend the food. Say, firmly, that nobody has ever died of your borhani.",
        },
        {
          to: 'habib',
          text: "Introduce yourself as building committee secretary and offer to 'secure the scene'. Stand near Lovely. Do not look at Lovely.",
        },
        {
          to: 'rocket',
          text: "You are in charge of the phone prison. Nobody touches a phone. Enjoy this power. If anyone mentions DJ-ing, change the subject.",
        },
        {
          to: 'shuvo',
          text: "Everyone wants to see your footage. Show the stage, not the dance battle. Say the dance battle footage is 'still processing'.",
        },
      ],
    },
    {
      title: 'LO',
      narration:
        "Quarter past one. Nabila has stopped crying and started reading. Specifically, she is reading Lovely Khala's glucose meter, the one that tested Bablu Chacha's finger on the swing. " +
        "It does not say high. It says LO. LO does not mean low battery. It means his blood sugar was too low for the machine to count. " +
        "Seventeen sweets did not kill Bablu Chowdhury. Something pushed his sugar through the floor, and the sweets were the only thing on this roof trying to save him. " +
        "The catering boys have been searching the VIP table. The family has been searching his pockets. Between them they have found a jug that should be empty and isn't, a strip of tablets that should be full and isn't, four speech cards, and an amulet nobody will admit to buying. " +
        "His left pocket, the one he patted all evening, is empty. " +
        "The police cousin has texted. He is past the trucks. He is now behind a wedding procession with a brass band.",
      hostNotes:
        'Say "LO" as two letters, slowly: L. O. Pause after "trying to save him". Read the list of finds with a beat between each.',
      directions: [
        {
          to: 'farzana',
          text: "The tablets are Lovely's. People will look at your family. Say calmly that half of Dhanmondi knows where Lovely keeps her tablets, because she tells everyone. Then mention, sadly, that Ruby takes his glucose tablets at parties: 'I hope she gave them back.' Whoever took them wanted him low. And somebody should ask Taz why he's so interested in that card about the Bhoot.",
        },
        {
          to: 'lovely',
          text: "Those are your tablets and you are horrified. Tell people where your handbag was during the dance battle. Your 11:05 reading is now very important, and very bad for you. Decide whether to confess it.",
        },
        {
          to: 'rayhan',
          text: "Card two mentions 'the motorbike'. People will ask. Deflect: say it's a business thing. If anyone asks what you saw from the stairs, say you were too busy begging to notice anything. Something about it is nagging at you. You've been off-stage at bad moments tonight; you'll need an alibi for the dance battle that isn't the helpline.",
        },
        {
          to: 'nabila',
          text: "Explain to the room, as a doctor, what LO means. Those tablets are the ones you prescribed Khala. Don't volunteer that. Find out who knew where Khala kept them.",
        },
        {
          to: 'ruby',
          text: "Everyone now knows his sugar went low. You have his emergency glucose tablets in your clutch. Do not open your clutch. If cornered, say you always take them, everyone knows, ask Kamrul.",
        },
        {
          to: 'taz',
          text: "Card four is about the Bhoot, and the Bhoot is on this roof. If anyone sees your DMs, they'll think you're the Bhoot, or worse, its accomplice. Find out who the Bhoot is before anyone finds out about you.",
        },
        {
          to: 'shirin',
          text: "That amulet is yours. Deny it the first time. If someone has proof, say half the aunties on this roof have one sewn into a blouse, and it was a blessing, not a curse. Also: you found a Kazi receipt in your son's wallet. Decide whether to be furious now or after the funeral.",
        },
        {
          to: 'kamrul',
          text: "Now you know what the envelope was: the Bhoot's name. Tell people about the envelope if it helps. Keep the whisky out of it.",
        },
        {
          to: 'priya',
          text: "Someone will notice the planner disappeared during the dance battle. Prepare an answer. If anyone mentions the Dutch marigolds on card three, laugh it off.",
        },
        {
          to: 'mannan',
          text: "Card three says 'GHOTOK: TORONTO??' in capitals. Both families are now looking at you. Explain it as a joke between old friends. Keep collecting, gently, for your fee.",
        },
        {
          to: 'sattar',
          text: "Your jug is the murder weapon. Defend yourself: it left your hands clean. Decide whether admitting the thirty years of sugar would help you or sink you.",
        },
        {
          to: 'habib',
          text: "Lovely is in trouble. Help her without revealing why you care. Share what you saw on the stairs if it takes the heat off her.",
        },
        {
          to: 'rocket',
          text: "Share what you know about the lights. Keep guarding the phones. Several people will try to get theirs back; note who tries hardest.",
        },
        {
          to: 'shuvo',
          text: "People want the dance battle footage now. Stall. Say your drone was up and you'll 'pull it' soon. Do not admit the memory card.",
        },
      ],
    },
    {
      title: 'Regrettably',
      narration:
        "Two o'clock. Word has reached the next roof. The other holud turned its music down out of respect, then up again out of habit. " +
        "The videographer's drone was up through the whole dance battle, and someone has finally found the cable to put its footage on the big LED screen. " +
        "The family lawyer, woken by four phone calls, has confirmed that Bablu changed his will last month. Nobody has said Ruby's name out loud. Everyone is thinking it in her direction. " +
        "And on the DJ's charging strip, among fifteen dead and dying phones, one has just lit up. It is a reminder. A post is scheduled for six this morning, on a page called Biyebarir Bhoot, the Ghost of the Wedding House. It is a review of tonight. " +
        "The wedding is in fourteen hours. Both families want it to go ahead. Both want it to go ahead without the other family. " +
        "The police will be here in thirty minutes. By then, this roof needs a name, and the aunties already have three.",
      hostNotes:
        'Read the will line looking at nobody in particular. After "a review of tonight", pause. Then announce that accusations will be taken in about twenty minutes.',
      directions: [
        {
          to: 'farzana',
          text: "That phone is yours. If anyone asks you to unlock your phone, refuse on principle: a woman's phone is private. Push the will: Ruby inherits, Ruby wears pale gold, Ruby hid his tablets. Once Taz describes his stream, point out that it loses Ruby for five minutes. Kamrul is pale, has gold buttons, a spare phone on the strip, twenty lakh in the will and a back stair nobody was watching. Stay gracious.",
        },
        {
          to: 'lovely',
          text: "One of those three phones is yours. Yours is full of good-morning flower GIFs, sugar readings and messages from a Major. Decide whether to unlock it to clear yourself, and what it will cost you.",
        },
        {
          to: 'rayhan',
          text: "You saw something on that landing that matters. Telling it means admitting the helpline and the motorbike. Decide. Your wife may be standing next to you when you do.",
        },
        {
          to: 'nabila',
          text: "If anyone reads out a post that begins 'Regrettably', you will know whose it is. Decide what you do with that. Whatever you decide, keep the court marriage secret if you can.",
        },
        {
          to: 'ruby',
          text: "The will makes you the obvious suspect. Taz's livestream shows you in the front row at 10:16 and 10:22, but not in between. Your own advert video covers every second, and it would expose your sweets empire. Decide which is worse.",
        },
        {
          to: 'taz',
          text: "Tell people what your livestream of the solo showed. The Bhoot is about to post about tonight. Push everyone to find out whose phone that is. If your tipster DMs come out, own it with style: 'Everyone in this family has sold someone out. I just had followers.'",
        },
        {
          to: 'shirin',
          text: "You are holding something that could solve this, but only if you admit you went into Bablu's study. You also saw Kamrul at Bablu's bar at 10:20, filling a water bottle with whisky: vouching for him means admitting where you were. Decide. Rayhan's future may depend on who gets blamed.",
        },
        {
          to: 'kamrul',
          text: "You and Shirin saw each other downstairs. Either of you can clear the other, at the cost of a secret. The will, the drone and your spare phone make you look bad. Unlocking your spare would clear it of the Bhoot's post, and show everyone your poems. Negotiate.",
        },
        {
          to: 'priya',
          text: "Your alibi for the dance battle is the Khans' holud across the road. Using it ends your career. Decide whether anyone's suspicion is bad enough to make you use it.",
        },
        {
          to: 'mannan',
          text: "Before the police arrive, try to get both mothers to agree the wedding goes ahead, ideally with your fee paid in full.",
        },
        {
          to: 'sattar',
          text: "What you saw at your fire matters now. Tell it. Then offer everyone a plate. A roof that is about to accuse someone should not do it hungry.",
        },
        {
          to: 'habib',
          text: "Give your conclusion, like an officer. And if Lovely is accused, defend her with everything you have, even if it costs you your secret.",
        },
        {
          to: 'rocket',
          text: "You saw that phone light up. People will want to grab it. Don't let anyone take a phone until you've shown someone what you saw.",
        },
        {
          to: 'shuvo',
          text: "The drone footage is on the screen. Narrate it as if it were a film. Admit the memory card only if someone corners you.",
        },
      ],
    },
  ],

  clues: [
    // ---------------------------------------------------------------- briefing
    {
      id: 'colours',
      act: 0,
      to: 'public',
      pointsTo: [],
      text:
        "Who is wearing what. After three weeks of WhatsApp war the families agreed on colours: the bride's side in orange, the groom's side in yellow. A few people refused. Professor Farzana Mirza wears an off-white jamdani with a thin gold-thread border. Ruby Chowdhury wears a champagne-gold lehenga with a heavy gold zari border ('Gold is not yellow'). Kamrul wears his beige safari suit with brass buttons, as he does to everything. The planner, the DJ and the videographer wear black. It is December on a roof, so most of the elders have a dark Kashmiri shawl over their shoulders.",
    },
    {
      id: 'evening',
      act: 0,
      to: 'public',
      pointsTo: [],
      text:
        "The evening so far. 8:30: the holud on stage, where elders smear turmeric on the couple and feed them sweets by hand. 9:00: Bablu promises his midnight announcement. 9:30: dinner, kacchi biryani for four hundred. 10:05 to 10:40: the dance battle, bride's side against groom's side, with everyone crowded at the stage. Midnight: Bablu's speech.",
    },

    // ---------------------------------------------------------------- act 1
    {
      id: 'stage',
      act: 1,
      to: 'public',
      pointsTo: ['lovely', 'shirin', 'ruby'],
      text:
        "The stage footage, 8:40 to 9:10. Bablu sat himself between the bride and groom and announced that he too was 'marrying into this family'. Seventeen people fed him a sweet by hand. Lovely Khala fed him six chomchoms. Shirin pressed a laddu into his mouth, 'your mother's recipe', and held it there until he swallowed. Ruby, who weighs his rice, fed him a sandesh she swore was sugar-free. Taz fed him a roshogolla twice, because the first take was blurry. Farzana declined: 'I don't feed grown men.'",
    },
    {
      id: 'clock',
      act: 1,
      to: 'public',
      pointsTo: [],
      text:
        "The rest of the evening by the clock. The dance battle began at 10:05 with the bride's side, and Lovely Khala's solo ran from 10:12 to 10:25 in front of three hundred phones. The groom's side took over at 10:25. At 10:35 Bablu closed the battle himself with a 1980s film song about a boat, then drank from his personal steel jug of sugar-free borhani, which stands on the VIP table and which nobody else may touch. By 11:00 he was sweating, slurring and trying to give the DJ his watch. At 11:20 he lay down on the swing.",
    },
    {
      id: 'bottle',
      act: 1,
      to: 'public',
      pointsTo: ['kamrul'],
      text:
        "Beside Bablu's chair on the VIP table: his 'mineral water' bottle, half empty. It is whisky. At a holud. In front of the elders. Nobody will admit to knowing where it came from.",
    },
    {
      id: 'kit',
      act: 1,
      to: 'kamrul',
      pointsTo: ['ruby'],
      text:
        "At 9:40, while everyone queued for kacchi, you saw Ruby Bhabi unzip Sir's medicine kit, take something out and drop it into her gold clutch. She saw you see her, and smiled the smile she uses on waiters.",
    },
    {
      id: 'water-tank',
      act: 1,
      to: 'rocket',
      fallback: 'rayhan',
      pointsTo: [],
      text:
        "Overheard at 9:20, behind the water tank, beside the DJ's speakers: Bablu's voice, delighted. 'Half a marigold, you gave me. Tonight you get the whole garland. Midnight, in front of everyone.' A second voice, low and lost under the dhol: 'You wouldn't dare. Not tonight.' Then the dhol got louder, and when it stopped, both of them had gone.",
    },
    {
      id: 'live-915',
      act: 1,
      to: 'taz',
      pointsTo: ['shirin', 'rayhan'],
      text:
        "Your livestream at 9:15 caught Bablu Mama in the background with Shirin Mami. Him: 'Bhabi, the answer is still no. Not one taka until the boy signs.' Her: something you can't lip-read, through a smile so tight it looked painful. Then she noticed your camera and smiled at that too.",
    },
    {
      id: 'meter-1105',
      act: 1,
      to: 'lovely',
      pointsTo: [],
      text:
        "Your meter's memory. At 11:05, when Bablu Bhai was staggering, you tested him behind the stage. It said LO. You had never seen it say that. You assumed the battery was going and told him to drink some water. At 11:58, on the swing, it said LO again.",
    },
    {
      id: 'fuchka',
      act: 1,
      to: 'priya',
      fallback: 'kamrul',
      pointsTo: ['rayhan'],
      text:
        "At 9:30 by the fuchka stall, Bablu jabbed a finger into Rayhan's chest: 'Monday, nine a.m., your desk at Chowdhury Builders. Or at midnight I tell everyone exactly what you've been doing for money.' Rayhan went the colour of borhani.",
    },
    {
      id: 'tabiz-frame',
      act: 1,
      to: 'shuvo',
      fallback: 'ruby',
      pointsTo: ['shirin'],
      text:
        "The stage footage at 8:52, frame by frame: as Shirin fed Bablu the laddu with one hand, her other hand slid into the right pocket of his panjabi and came out empty.",
    },
    {
      id: 'jug-1000',
      act: 1,
      to: 'sattar',
      fallback: 'nabila',
      pointsTo: ['kamrul'],
      text:
        "At 10:00 Bablu's jug of sugar-free borhani came up the service stairs from the car park, the back way behind the water tank, full and freshly washed, in the cook's own hands, and went straight to Kamrul at the VIP table. Kamrul set it down and said, 'Nobody touches this but Sir.'",
    },
    {
      id: 'stair-door',
      act: 1,
      to: 'habib',
      fallback: 'lovely',
      pointsTo: [],
      text:
        "At 11:00, by the stairwell door, Bablu lurched into you, grabbed your arm and said: 'The Bhoot is here. On my roof. At midnight, I catch it.' Then he asked whether the stairs had always been moving.",
    },
    {
      id: 'pink-boxes',
      act: 1,
      to: 'mannan',
      fallback: 'shirin',
      pointsTo: ['ruby'],
      text:
        "At 7:50, before the holud, Ruby's driver carried four pink boxes of sweets to the dessert table, marked 'Rosogolla Republic'. Ruby told the planner: 'Put these at the front. And never say where they came from.' The sandesh she fed Bablu on stage came out of one of those boxes.",
    },

    // ---------------------------------------------------------------- act 2
    {
      id: 'strip',
      act: 2,
      to: 'public',
      pointsTo: ['lovely', 'kamrul', 'sattar'],
      text:
        "Under the last of the borhani in Bablu's steel jug: a chalky white sludge. In the marigold planter beside the VIP table: an empty blister strip of diabetes tablets, every one gone. The pharmacy sticker reads 'Mrs Lovely Haque, Road 9/A, Dhanmondi'. Nabila looks at it for a long time and says, 'That explains the LO.'",
    },
    {
      id: 'cards',
      act: 2,
      to: 'public',
      pointsTo: ['taz', 'rayhan', 'priya', 'mannan'],
      text:
        "Bablu's speech cards, from his right pocket, in furious capitals. Card 1: THANK EVERYONE. ESPECIALLY ME. Card 2: RAYHAN: DIRECTOR, MONDAY 9 AM. IF NO, THE MOTORBIKE. Card 3: PLANNER: DUTCH MARIGOLDS?? GHOTOK: TORONTO?? (PAUSE FOR LAUGHS.) Card 4: THE BHOOT. READ THE THREE WORST REVIEWS. THEN THE NAME. ENVELOPE, LEFT POCKET. (Everyone on this roof has read the Bhoot: weddings reviewed like restaurants, Food, Flowers and Family, each out of five marigolds, every morning at six.)",
    },
    {
      id: 'amulet',
      act: 2,
      to: 'public',
      pointsTo: ['shirin', 'rayhan'],
      text:
        "Also in his right pocket: a tiny black-thread amulet of the kind a kabiraj sells in Old Dhaka. Folded inside, under a small square of numbers, someone has written in Bangla: 'Make him generous to his late brother's family. Paid: 1,500 taka.'",
    },
    {
      id: 'handbag',
      act: 2,
      to: 'lovely',
      key: true,
      pointsTo: ['lovely', 'farzana', 'shirin', 'ruby'],
      text:
        "Your handbag. At 10:05, just before your solo, you left it on the elders' table, where Farzana Apa, Shirin Bhabi and Ruby Bhabi were sitting, and told them to guard it with their lives. When you came back at 10:27, glowing, the table was empty except for your bag and Farzana Apa's maroon shawl over her chair. The zip pocket where you keep your tablets is open. One strip is gone.",
    },
    {
      id: 'envelope',
      act: 2,
      to: 'kamrul',
      pointsTo: ['lovely', 'farzana', 'ruby', 'nabila', 'rayhan', 'shirin'],
      text:
        "Card four explains the envelope you delivered at 7 p.m.: the IT boy, it turns out, was tracing the Bhoot's account. Sir put it in his left pocket and patted it all night, until he lay down on the swing at 11:20. For the next thirty-five minutes he lay alone in the photo corner. When he was found, half the family was on him at once: Lovely with her meter, Ruby throwing herself on him, Rayhan shouting his name, Shirin calling on God, Farzana 'checking his pulse', Nabila doing CPR.",
    },
    {
      id: 'glucose-tabs',
      act: 2,
      to: 'nabila',
      pointsTo: ['ruby'],
      text:
        "You checked Bablu Chacha's medicine kit for his glucose tablets, the quick sugar every diabetic carries for exactly this. If anyone had given him some at eleven, he might be alive. The slot where the tube should be is empty. Ruby Chachi packs that kit herself every morning.",
    },
    {
      id: 'dm',
      act: 2,
      to: 'taz',
      pointsTo: ['taz'],
      text:
        "Your DMs, from memory. At 9:25 tonight you sent the Bhoot a video of Bablu Mama dancing with a chomchom in his mouth. The reply came in eleven seconds: 'Darling, stop sending me videos. I am here. I can see the chomchom with my own eyes.' The Bhoot is on this roof, and you are the only person with proof that you talk to it.",
    },
    {
      id: 'third-glass',
      act: 2,
      to: 'mannan',
      fallback: 'taz',
      pointsTo: ['lovely'],
      text:
        "At 10:40, after his dance, Bablu was sweating and fanning himself with a menu. Lovely Khala poured him another glass from his steel jug and held it to his lips: 'Drink, Bablu Bhai, drink, you've dried out.' He drank it all.",
    },
    {
      id: 'lights',
      act: 2,
      to: 'rocket',
      fallback: 'public',
      pointsTo: [],
      text:
        "At 10:17, in the middle of the dance battle, the fairy lights over the VIP table went dark. The DJ's power board shows that corner's extension lead was pulled from the socket under the table. At 10:20 it was plugged back in, and the lights came on. Nobody asked the DJ to fix anything.",
    },
    {
      id: 'stairs',
      act: 2,
      to: 'habib',
      fallback: 'shirin',
      pointsTo: ['rayhan'],
      text:
        "Heard on the main stairs just below the roof door, early in the dance battle: the groom himself, pacing in his yellow panjabi with a phone to his ear. 'Bhai, please, don't block my account. I'll take the airport trips. Five stars, Bhai, I always get five stars.'",
    },
    {
      id: 'phone-lid',
      act: 2,
      to: 'priya',
      fallback: 'shirin',
      pointsTo: ['kamrul'],
      text:
        "At 10:05, just as the dance battle started, Kamrul laid one of his phones on the VIP table beside Bablu's jug like a paperweight, picked up an empty water bottle and headed for the stairs, past the elders' table. That was the last you saw of him on the roof.",
    },
    {
      id: 'chandelier',
      act: 2,
      to: 'ruby',
      pointsTo: ['taz'],
      text:
        "The Bhoot's review of your Eid party two years ago ran one photo: your chandelier, shot from halfway up your own staircase during the party. You have only ever seen that photo once before, on Taz's phone, the morning after, when he was showing it to his mother.",
    },
    {
      id: 'kazi-receipt',
      act: 2,
      to: 'shirin',
      pointsTo: ['rayhan', 'nabila'],
      text:
        "When Rayhan knelt by the swing, his wallet fell open and you picked it up for him. Folded behind his ID: a receipt from a Kazi office in Mohammadpur, six months old. 'Nikah registration: R. Chowdhury and N. Mirza. Witnesses: two. Guests: none.'",
    },
    {
      id: 'khans-roof',
      act: 2,
      to: 'sattar',
      fallback: 'taz',
      pointsTo: ['priya'],
      text:
        "Word from the boys running kacchi across the road to the Khans' holud: at 10:15 the planner from this roof was on the Khans' roof, in the same headset, shouting 'Cue the bride!' She was still there at half past ten.",
    },
    {
      id: 'orbit',
      act: 2,
      to: 'shuvo',
      fallback: 'nabila',
      pointsTo: [],
      text:
        "The drone runs an automatic slow orbit, over the VIP corner every four minutes. On the 10:07, 10:11 and 10:15 passes: Bablu's steel jug on the VIP table, Kamrul's phone lying beside it, nobody near. The files from 10:16 onward are still copying to the laptop.",
    },
    {
      id: 'clean-pot',
      act: 2,
      to: 'sattar',
      fallback: 'nabila',
      pointsTo: ['kamrul'],
      text:
        "The borhani in Bablu's jug came from the same pot that served three hundred guests tonight. Not one of them is lying on a swing.",
    },

    // ---------------------------------------------------------------- act 3
    {
      id: 'drone',
      act: 3,
      to: 'public',
      key: true,
      pointsTo: ['farzana', 'ruby', 'kamrul'],
      text:
        "The drone footage on the LED screen. The drone flies an automatic slow orbit of the roof, passing over the VIP corner every four minutes. From 10:17 that corner is dark, and in the dark the camera sees only the pale things: white, cream, beige, champagne. Every yellow and orange on the roof disappears. On the 10:19 pass a pale figure stands at Bablu's jug, lifts the lid, tips something in from a folded napkin and stirs with a dessert spoon. The face is out of frame. As the arm moves, something on the figure catches the stage lights: a glint of gold. At 10:21 the orbit carries the drone on toward the stage. On the 10:23 pass the lights are back on and nobody is near the jug.",
    },
    {
      id: 'will',
      act: 3,
      to: 'public',
      pointsTo: ['ruby', 'kamrul'],
      text:
        "The lawyer, on speakerphone: last month Bablu changed his will. Nearly everything goes to Ruby. Rayhan gets the building only if he joins the company. Kamrul gets twenty lakh taka, 'and my poems, he knows why'. Asked whether Ruby knew, the lawyer said he couldn't possibly comment, in the voice of a man who could.",
    },
    {
      id: 'printer-page',
      act: 3,
      to: 'shirin',
      key: true,
      pointsTo: ['farzana', 'lovely', 'nabila'],
      text:
        "At 10:20 in Bablu's study the printer was blinking. You yanked out a mangled sheet, the printer whirred and pushed out another, and you stuffed that one in your blouse. You've finally read it. 'Page 2 of 2. Conclusion: the Bhoot account has posted at 6 a.m. every day for six years from one place: the home Wi-Fi at House 14, Road 9/A, Dhanmondi.' You know that address. You sent your son's marriage proposal to it.",
    },
    {
      id: 'scheduled',
      act: 3,
      to: 'rocket',
      fallback: 'taz',
      key: true,
      pointsTo: ['farzana', 'lovely', 'kamrul'],
      text:
        "The phone that lit up on the charging strip showed a banner: 'Biyebarir Bhoot. Scheduled for 6:00 a.m. Regrettably, the borhani was to die for. The marigolds were Tagetes erecta sprayed gold, and fooled nobody...' It was one of three identical old phones at the end of the strip, the same grey model half of Dhaka's elders bought in 2019: Lovely Khala's (plugged in at ten), Professor Farzana's (9:45) and Kamrul's spare (9:50). The screen went dark before anyone looked closer, and the three have been shuffled since. Two share a lock-screen photo of a baby Nabila dressed as a frog. On these phones, notification previews only show once the phone is unlocked.",
    },
    {
      id: 'landing',
      act: 3,
      to: 'rayhan',
      pointsTo: ['farzana'],
      text:
        "From 10:08 to 10:24 you were on the landing at the top of the main stairs, right beside the rooftop washroom, begging the ride-share helpline not to block you. Your mother went past you down the stairs at 10:08 without a word. The washroom door stood open with the light off the whole time. Nobody went in. Nobody came out. An old man in a white panjabi stood a few steps below you, staring through the roof door at the dancing. Round the far side of the water tank, the cooks' back stairs creaked now and then; you couldn't see who.",
    },
    {
      id: 'study-door',
      act: 3,
      to: 'kamrul',
      pointsTo: ['shirin'],
      text:
        "At 10:20, downstairs in Sir's flat, refilling the bottle at his bar, you saw Shirin Bhabi come out of his study with printer dust in her hair and a crumpled page in her hand. She saw you, and the bottle. Neither of you said a word. You'd allowed yourself one small glass first. You were both back on the roof by 10:30.",
    },
    {
      id: 'solo-stream',
      act: 3,
      to: 'taz',
      pointsTo: ['ruby', 'farzana', 'kamrul'],
      text:
        "Your livestream of Lovely Khala's solo, which you can still see with your eyes shut. At 10:16, in the front row, Ruby Mami holds her phone up at a pink sweet box under your spare ring light and mouths something that looks like a script. From 10:17 to 10:22 it's all close-ups of Khala's spins: you were in the zone. At 10:22 Ruby Mami is back in frame, in the same spot, still filming.",
    },
    {
      id: 'stage-pass',
      act: 3,
      to: 'shuvo',
      fallback: 'public',
      pointsTo: [],
      text:
        "The drone's 10:21 pass over the stage, slowed right down: Lovely mid-spin, three hundred phones in the air, and in the front row Ruby in her gold lehenga, ring light on, holding up a pink box of sweets as if it were a newborn.",
    },
    {
      id: 'across-road',
      act: 3,
      to: 'priya',
      fallback: 'public',
      pointsTo: ['farzana', 'ruby', 'kamrul'],
      text:
        "Seen from the Khans' roof across the road at 10:19: the fairy lights over the Chowdhurys' VIP table were dark, and something pale moved under them, bent over the table, then away toward the water tank. Far too far to see who.",
    },
    {
      id: 'cauldrons',
      act: 3,
      to: 'priya',
      fallback: 'taz',
      pointsTo: ['sattar'],
      text:
        "A photo from the Khans' roof across the road, taken at 10:20 and already doing the rounds before the phones went into prison: the Khans' kacchi arriving in three cauldrons, stamped in white paint, 'CHOWDHURY. SATTAR. DO NOT REMOVE.'",
    },
    {
      id: 'regrettably',
      act: 3,
      to: 'nabila',
      pointsTo: ['farzana'],
      text:
        "Ma's students call her Professor Regrettably. Every bad grade she has ever written starts with that word. She is up at half past five every morning, 'grading', even in the holidays.",
    },
    {
      id: 'chula',
      act: 3,
      to: 'sattar',
      fallback: 'ruby',
      pointsTo: ['farzana', 'lovely', 'ruby', 'nabila'],
      text:
        "At 12:10, just after the body was found, someone wrapped in a shawl came down to the cooking fires in the car park, dropped a folded envelope into the chula and said, 'A dua for the departed. It has to be burned.' Before the flames took it, the printed label was clear: 'Confidential: Bablu Sir'. The face, behind the shawl, was not. As the cook keeps saying: 'I have never heard of burning a dua, and I would never put one in my fire. But the voice was educated, and a cook does not argue with an educated voice.'",
    },
  ],

  solution: {
    killer: 'farzana',
    how:
      "During the dance battle, alone at the elders' table with Lovely's handbag, Farzana took a strip of her sister's diabetes tablets and crushed them in a napkin. At 10:17 she unplugged the fairy lights over the VIP table, at 10:19 (on the drone's pass) tipped the powder into Bablu's steel jug of borhani and stirred, plugged the lights back in and dropped the empty strip in the planter. Bablu drank it at 10:35 and 10:40; with his own medicine and the whisky, his sugar crashed and he died on the swing. At 11:55, checking his pulse, she took the envelope with her name from his left pocket and burned it in the cook's fire at 12:10.",
    why:
      "Farzana is Biyebarir Bhoot, the anonymous page that has mocked Dhaka's weddings for six years and once gave Bablu's Eid party half a marigold. Bablu's IT boy unmasked her, and at 9:20 he told her he would read her worst reviews aloud at midnight and then say her name, in front of four hundred guests, at her daughter's holud.",
    reveal: [
      "Bablu Chowdhury was not killed by seventeen sweets. Lovely's meter said LO: his sugar had crashed. Someone crushed a strip of Lovely's diabetes tablets into his personal jug of borhani during the dance battle, and the whisky did the rest.",
      "The tablets came out of Lovely's handbag, which she left on the elders' table at 10:05 with Farzana, Shirin and Ruby. The drone's passes show the jug untouched until 10:15; then, at 10:17, the lights over the VIP table went out.",
      "On its 10:19 pass the drone caught a pale figure tipping a napkin of powder into the jug, and a glint of gold. Three pale outfits on this roof carry gold: Ruby's zari border, Kamrul's brass buttons and Farzana's gold-thread jamdani. Farzana's dark shawl was lying on her chair.",
      "Ruby was in the front row the whole time, filming an advert for Rosogolla Republic, the secret sweets empire of the sugar police; Taz's stream catches her either side of the gap and her own video fills it. Kamrul was downstairs at Bablu's bar, where Shirin saw him after her prayer took a detour into Bablu's study.",
      "Farzana said she spent those minutes in the rooftop washroom with a headache. Rayhan, begging a ride-share helpline on that landing from 10:08 to 10:24, watched it stand empty the whole time.",
      "Professor Farzana Mirza is Biyebarir Bhoot. The page Shirin pulled from Bablu's jammed printer traces the Bhoot to the Mirza house on Road 9/A. Of the three grey phones on the strip, Lovely's holds flower GIFs and Kamrul's spare holds poems; the scheduled review was on Farzana's. It opens with the word her students named her after: Regrettably.",
      "At 9:20, behind the water tank, Bablu promised her the whole garland at midnight for the half a marigold she once gave him. At 11:55, kneeling to check his pulse, she took the envelope with her name from his left pocket, and at 12:10 she burned it in the cook's fire as 'a dua for the departed'.",
      "Everyone else was hiding something smaller: a tabiz and a detour to the study, a motorbike, a Kazi receipt, a sweets empire, a whisky bottle and a book of borrowed poems, a Major on the ninth floor, and two holuds' worth of marigolds and kacchi across the road.",
      "The wedding will go ahead this afternoon. Both families agree on that, and on nothing else. The Bhoot's review of tonight will not be posted. Regrettably.",
    ],
  },

  detectiveRole: {
    name: 'The Cousin Nobody Can Place',
    brief:
      "Every Bangladeshi wedding has a cousin nobody can quite place. Tonight that's you. Everyone assumes you're from the other side. You have no secrets, only a plate of kacchi and a talent for being underestimated. Ask everyone how they're related to whom, listen to the answers, and work out who did it.",
  },
};

export default story;

// Changes in round 2
// - Ruby is now cleared by clues, not her word: Taz's act 3 livestream (`solo-stream`) and the drone's stage pass
//   (`stage-pass`, public when Shuvo isn't played) put her in the front row at 10:19.
// - The drone shows "a glint of gold", not "gold thread". Ruby's lehenga has a gold zari border and Kamrul's safari suit
//   has brass buttons, so the drone points at three people. Kamrul stays live into the accusation: the will now leaves
//   him twenty lakh, his alibi depends on Shirin giving up her secret, and Farzana's act 3 direction pushes him.
// - Farzana's "I hope she gave them back" line moved to act 2; act 1 has her point at the sandesh instead.
// - `envelope` now names six people at the body, and says only that card four explains what the IT boy was tracing.
// - Fewer starting knowers: removed Farzana (tablets), Rayhan (tablets), Lovely and Ruby (whisky), Habib (whisky),
//   Taz (motorbike, sugar). New knows: Mannan knows the Kazi marriage; Shirin finds a Kazi receipt in act 2.
// - Farzana schedules the review at 9:40, after the threat. Her washroom story covers 10:10 to about 10:25, which
//   Rayhan's `landing` contradicts.
// - The drone's automatic four-minute orbit is the reason it passes over the VIP corner (in `drone`, `orbit` and Shuvo's
//   backstory). The printer page comes from Bablu's 8 p.m. print of the email attachment, which jammed (Kamrul's backstory).
// - Shuvo gets clues in acts 1, 2 and 3. Sattar's boys spot Priya on the Khans' roof (act 2); Priya sees Sattar's
//   cauldrons there (act 3).
// - Ruby's act 2 `chandelier` clue makes Taz a real second Bhoot candidate. The Bhoot's method is spelt out: weddings
//   reviewed like restaurants (Food, Flowers, Family), Latin flower names, no gossip about romance.
// - Nabila's act 3 direction no longer hands her the conclusion.
// - Culture: Shirin's prayer is real, then a detour to the study; "half the aunties on this roof"; "blushing first-time
//   bride"; no drug name or tablet count; Nabila says only "That explains the LO".
// - Lines: "nobody has ever died without making a point"; "the aunties already have three"; "a chair, and then a
//   second chair"; the cook finds a burned dua odd. Host note about real phones vs characters' phones.
// - Reveal rewritten so every time it cites comes from a clue.

// Changes in round 3
// - Act 3 is a real choice again. Three people stay live until private material is spent:
//   - Ruby: Taz's `solo-stream` shows her only at 10:16 and 10:22, and `stage-pass` at 10:21. Only her own advert
//     video, which costs her the Rosogolla Republic secret, fills the gap.
//   - Kamrul: the drone now says "something on the figure ... a glint of gold" (his brass buttons count), and defines
//     pale as white, cream, beige or champagne. The cook's service stairs behind the water tank (`jug-1000`, `landing`)
//     let him come up unseen. His spare phone is one of three identical grey phones on the strip (`scheduled`), and he
//     knows Latin flower names from 'Petals of Gulshan'. Clearing him costs Shirin her study secret, or costs him his
//     poems if he unlocks the spare.
//   Only two act 3 clues point at Farzana alone (`landing`, `regrettably`). The printer page costs Shirin a secret, and
//   the phone test no longer settles it on Lovely's unlock alone.
// - Ruby's and Kamrul's whereabouts during the dance battle (and Kamrul's phone-by-the-jug rule) are in their backstories.
// - Fallbacks fixed: `stairs` now goes to Shirin (she passed Rayhan at 10:08), `cauldrons` to Taz (a photo doing the
//   rounds), and `phone-lid` says "on the roof".
// - Farzana left her maroon shawl on her chair: in her killerTruth and in Lovely's `handbag` clue.
// - Habib faced the roof door and never looked at the washroom (his backstory). `landing` mentions an old man a few
//   steps below; Rayhan's watch now starts at 10:08.
// - Priya has a usable act 3 clue at 9–10 players (`across-road`). Shirin's act 2 direction covers the Kazi receipt.
//   Farzana now cites Lovely about the sandesh. Her 9:25 DM is framed as her one indiscretion. Nabila had no medical
//   bag, so she can catch Farzana's 12:10 cover story.
// - Rewrites: the tagline, "not one correction in six years", the Shuvo run-on, the `solo-stream` opening, `clean-pot`
//   ("Not one of them is lying on a swing"), and the cook would never put a dua in a cooking fire.

// Changes after round 3
// - `lights` now has the corner plugged back in at 10:20, so Ruby keeps a window until she plays her advert video.
//   Lovely's act 3 direction now says "three phones".
// - `scheduled`: notification previews only show on unlocked phones, and the crack is replaced by "the grey model
//   half of Dhaka's elders bought in 2019".
// - Rayhan's act 2 direction tells him to say he noticed nothing from the stairs, until `landing` arrives.
// - `stairs` now says "early in the dance battle", which fits Shirin passing him at 10:08 and fits Habib.
// - The elders' shawls are dark. Mannan's backstory gives his dance-battle whereabouts. The DJ saw nothing by the
//   water tank.
// - Farzana points out the gap in Taz's stream only once Taz has described it. `chula` now quotes the cook in his own words,
//   which reads right whether the cook or the fallback receives it.
// - Line rewrites: `scheduled`, `landing` (the creaking back stairs) and `drone` (the pale things).
