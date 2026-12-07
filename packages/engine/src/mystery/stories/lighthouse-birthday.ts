import type { Story } from '../story';

const story: Story = {
  id: 'lighthouse-birthday',
  title: 'The Corrach Light',
  tagline: 'The light has had no keeper since 1998. Someone is still writing in the log.',
  tone: 'spooky',
  setting:
    'The Corrach Light, a lighthouse turned holiday let on a small island off the west coast of Scotland, during a December storm, present day',
  minPlayers: 6,
  maxPlayers: 9,

  intro:
    `Rhona Galbraith turned fifty on Saturday, on a rock in the Atlantic she had bought for herself. The Corrach Light: a white tower off the west coast, two keepers' cottages joined to its foot by a short stone corridor, a slipway, a generator shed, a roofless foghorn house on the point, and the sea. The sale completes on Monday. She came out alone on Wednesday to get to know the place. On Friday the people she has loved longest followed her, on the last boat before the storm. ` +
    `The boat from Mallaig hasn't run since. There is no phone signal anywhere on the island except on the gallery at the top of the tower, a hundred and thirteen steps up. ` +
    `Nobody has kept this light since 1998. The lamp turns by itself, two white flashes every fifteen seconds, and the beam passes through every window in the house. At the foot of the stair, in a glass case, sit the old keepers' logbooks. Beside them lies a guest log. Every morning there is a new entry in it, in a keeper's hand. ` +
    `At midnight Rhona raised a glass to the ones who aren't here. By one, the house had gone to bed. At quarter past one, the generator died, and the only light left on Corrach was the lamp.`,

  victim: {
    name: 'Rhona Galbraith',
    description:
      'Fifty for one day. Co-founder of Skerry Outdoor, the jacket on half the hills in Scotland: generous, restless, impossible to say no to. She bought the Corrach Light outright. She was found at the foot of the tower stair at twenty to seven on Sunday morning, in her dressing gown.',
  },

  characters: [
    // ---------------------------------------------------------------- core
    {
      id: 'alasdair',
      name: 'Alasdair Kerr',
      role: "Rhona's oldest friend, and the face of the weather on the evening news",
      pronouns: 'he/him',
      core: true,
      killer: true,
      costume: 'A good waxed jacket, a navy fisherman\'s jumper, reading glasses pushed up into grey hair',
      publicBio:
        `Alasdair met Rhona in their first week at Glasgow University and has been her closest friend ever since; he is godfather to her daughter. For fifteen years he has presented the weather on the evening news, and half of Scotland trusts him to say when it will rain.`,
      backstory:
        `You met Rhona Galbraith in freshers' week at Glasgow in 1994, and you have been the steady one in her life ever since: the friend who drives through the night when it matters, the godfather, the voice of reason at every party. For fifteen years you have presented the weather on the evening news. ` +
        `In August 1996 you skippered your father's yacht, the Kittiwake, overnight from Oban to Barra, with Rhona, her brother Lachie, who was seventeen, Morven and Priya. You had the midnight watch. You told the inquiry that Lachie came up seasick, went below at two, and that you handed over to Morven at three, all quiet. At six his bunk was empty. He was never found. The Sheriff decided he was lost during Morven's watch, while she dozed. You let that stand, through thirty Christmases, two weddings and a christening. ` +
        `You stopped drinking nine years ago. At the toast last night you poured yourself a large whisky. ` +
        `Play Alasdair warm, wry and useful: the one who makes the tea, covers the body, calms the frightened and takes charge kindly. You are very good at weather. You know how to tell people a storm will pass.`,
      killerTruth:
        `1996: drunk on watch, at 2:38 you gybed and the boom took Lachie over the side. You searched, saw nothing, and chose. At three you woke Morven: "All quiet. Lachie's below." ` +
        `Tonight Rhona said, "Base room. Half one. Just you." The 1996 log lay open at "0240 Shout heard W by S. Vessel not identified." She had photographed it. Only you two ever read that page: never quote it. She turned to go up and ring her mother. At 1:47 you hit her once with the brass telescope, wiped it, coiled the strap without thinking, cut out the page with your rigging knife (now in your pocket), took her phone, and left by the outer door in the coat you'd taken off the Rayburn. Page and phone off the slipway; in by the boot room at 2:01. You did not write the pencil line. When you saw it, your legs went. ` +
        `Lie: asleep from 12:45; you moved your coat to the boot room before bed. Cornered: you walked to the point, not the slipway.`,
      secrets: [
        { id: 'alasdair-killer', text: 'You killed Rhona at the foot of the tower stair.', weight: 3 },
        {
          id: 'alasdair-lachie',
          text: "Lachie went over the side on your watch, at 2:38, because of your drunken gybe, and for thirty years you have let everyone believe he was lost on Morven's.",
          weight: 3,
        },
        { id: 'alasdair-drink', text: 'You were nine years sober until the toast last night, and you have been pretending otherwise since.', weight: 1 },
      ],
      goals: [
        { id: 'alasdair-scapegoat', text: 'Get at least two other players to accuse Morven or Gavin at the end.', points: 3 },
        { id: 'alasdair-angus', text: "Get at least one other player to say out loud that a dead lightkeeper's word about a night thirty years ago can't be trusted.", points: 2 },
        { id: 'alasdair-vouch', text: 'Get another player to say out loud that you could not have done it.', points: 1 },
      ],
      knows: [
        `On Friday Rhona told you her marriage was over: "Gavin won't be my husband by spring. I'm telling him this weekend."`,
        `At Mallaig, Niamh took a call on the pier and hung up when Rhona walked over. You caught: "...not while Rhona's in the picture."`,
        `Morven has written Rhona's sleeping pills privately for years. Rhona calls her "my dealer". Morven doesn't laugh.`,
        `On the jetty on Friday, Dougie watched Rhona walk up to the tower and said, loud enough for her to hear, "She'll not last a winter here."`,
      ],
    },
    {
      id: 'morven',
      name: 'Dr Morven Baird',
      role: "A GP from Skye, and Rhona's university flatmate",
      pronouns: 'she/her',
      core: true,
      costume: 'A shapeless fleece, walking trousers, a doctor\'s bag she never quite puts down',
      publicBio:
        `Morven shared a flat with Rhona for three years at Glasgow University and now runs a one-doctor practice on Skye, where people ring her at 3 a.m. about chest pains and lambing accidents alike. She crews in the Portree regatta every summer, and she is sharing the twin room with Priya this weekend. This morning she was the first to kneel beside Rhona.`,
      backstory:
        `Rhona was your flatmate for three years and has been your sister in all but blood since. ` +
        `In August 1996 you crewed on Alasdair's father's yacht, the Kittiwake, with Rhona, Priya and Rhona's brother Lachie. Your watch was three till six. At midnight, unable to sleep in the airless cabin, you took two of your mother's temazepam. Alasdair woke you just after three: "All quiet. Lachie's below." You sat in the cockpit with a mug of tea, and you slept. Not a doze. You woke near six with the dawn coming up and the tea cold, and Lachie's bunk was empty. At the inquiry you said you "may have closed your eyes for a minute". Rhona never once said she blamed you. That has been worse. ` +
        `For years you have written Rhona's sleeping tablets privately, off the books, because she won't see her own doctor. At the party she asked for more and you palmed her a strip. ` +
        `Last night Priya slipped out of your room. At 1:35 you got up for water by candlelight, and at the tower door you heard Rhona's voice, raised. You went back to bed. ` +
        `Play Morven dry, practical, unshockable and very tired. You are the person who copes.`,
      secrets: [
        {
          id: 'morven-slept',
          text: "In 1996 you took two temazepam before your watch and slept through nearly all of it. You've let \"may have closed my eyes\" stand for thirty years. If it came out now, with Rhona's tablets, you'd lose your licence.",
          weight: 3,
        },
        { id: 'morven-pills', text: "You've prescribed Rhona's sleeping tablets privately for years, against every rule, and gave her a strip last night.", weight: 2 },
        { id: 'morven-door', text: 'At about 1:40 you stood outside the tower door, heard Rhona arguing with someone, and went back to bed without looking.', weight: 2 },
      ],
      goals: [
        { id: 'morven-who', text: 'Find out who Rhona was arguing with in the tower last night.', points: 3 },
        { id: 'morven-tablets', text: "Get the group to agree, out loud, that Rhona's tablets had nothing to do with her death.", points: 2 },
        { id: 'morven-priya', text: 'Get Priya to tell you where she went in the night.', points: 1 },
      ],
      knows: [
        `Priya slipped out of your twin room at about five past one. At 1:35 her bed was empty and cold. She crept back in after two, hair wet, smelling of the sea.`,
        `At about 1:40, outside the tower door, you heard Rhona: "Not tomorrow. Tonight. I'm ringing Mum tonight." The other voice was too low to make out.`,
        `At about 2:15 you heard a door and looked out: a phone screen glowing in the corridor, heading for the tower, and Niamh's face lit blue above it. A couple of minutes later she came back fast, the screen dark.`,
        `On Friday at midnight you saw Dougie at the desk in the base room, writing in the guest log in an old-fashioned hand, like a keeper on watch.`,
      ],
    },
    {
      id: 'gavin',
      name: 'Gavin Weir',
      role: "Rhona's husband, a chef with a restaurant in Glasgow",
      pronouns: 'he/him',
      core: true,
      costume: 'Chef\'s whites under a cardigan, a tea towel over one shoulder, a good watch',
      publicBio:
        `Gavin, 42, married Rhona six years ago. He runs Weir's, a small, much-praised restaurant in Finnieston, and he cooked last night's birthday dinner: langoustines, venison, and a cake shaped like the lighthouse. He thinks buying the Corrach Light is the maddest thing Rhona has ever done, and said so at dinner.`,
      backstory:
        `You married Rhona six years ago, eight years younger and a great deal poorer. Weir's is the restaurant critics love and nobody can afford to keep open; Rhona has lent it a hundred and eighty thousand pounds, and you signed for every penny. You signed a prenup too, and laughed about it at the time. ` +
        `For a year you have been seeing Priya, Rhona's solicitor and one of her oldest friends. It started at a party you catered and never stopped. ` +
        `On Friday night Rhona told you she wanted a divorce, and that she'd say the rest on Monday. Last night at ten to one you had it out again. She said, "Monday, Gavin. I mean it." You slammed out with a torch to the old foghorn house on the point, where Priya met you, and you stayed until after two. You came in through the boot room and found Rhona's side of the bed empty. You assumed she'd gone to sleep somewhere else. ` +
        `You know Rhona's younger brother Lachie drowned in 1996 on a sailing trip with her university friends. She never talked about it. ` +
        `Play Gavin charming and busy, cooking for everyone because it gives your hands something to do. Underneath, you are frightened.`,
      secrets: [
        { id: 'gavin-priya', text: "You've been having an affair with Priya for a year. Last night you were with her in the foghorn house from about one until after two.", weight: 3 },
        { id: 'gavin-divorce', text: 'Rhona told you on Friday she wanted a divorce. Under the prenup you would leave with almost nothing.', weight: 2 },
        { id: 'gavin-debt', text: 'Your restaurant owes Rhona £180,000 and cannot pay it back.', weight: 1 },
      ],
      goals: [
        { id: 'gavin-last', text: 'Find out who was the last person to see Rhona alive.', points: 3 },
        { id: 'gavin-niamh', text: "Get Niamh to admit, in front of others, that she's been trying to sell the company.", points: 2 },
        { id: 'gavin-will', text: 'Find out whether Rhona had changed her will.', points: 1 },
      ],
      knows: [
        `Last week Rhona said: "Niamh wants to sell us to the Americans. I've said no twice. She doesn't hear no."`,
        `Rhona was going to end the holiday let when the sale went through, and Dougie's tenancy of the attendant's cottage with it. Dougie found out on Friday.`,
        `Alasdair has been sober for nine years; he tells everyone. At the toast you saw him pour himself a large whisky and drink it fast.`,
        `At the party Morven slipped Rhona something under the table, quick as a card trick.`,
        `At about 12:45, when you went to the kitchen for water before bed, Alasdair was hanging his dripping coat on the Rayburn rail to dry. "Force ten," he said, delighted.`,
      ],
    },
    {
      id: 'priya',
      name: 'Priya Sandhu',
      role: "Rhona's solicitor, and her friend since university",
      pronouns: 'she/her',
      core: true,
      costume: 'A tailored black coat, silver earrings, a phone she keeps checking for a signal that never comes',
      publicBio:
        `Priya shared the Glasgow flat with Rhona and Morven, still sails most summers, and has been Rhona's solicitor for twenty years: the company, the house, the lighthouse purchase that completes on Monday. She is a partner at an Edinburgh firm with her name on the door, and she gave the funniest speech at dinner.`,
      backstory:
        `You have been Rhona's solicitor for twenty years: the company, the house, the prenup, the will, and now the lighthouse. For a year you have also been sleeping with her husband, Gavin. If the Law Society found out, you'd be finished, and you would deserve it. ` +
        `Rhona's current will, which you drafted, leaves Gavin the Glasgow house and a million pounds if they are married when she dies. On Friday she asked you to draft a new one cutting him out, to sign after the divorce. It isn't signed. ` +
        `In August 1996 you were on the Kittiwake with Rhona, Lachie, Morven and Alasdair. You'd sailed with the flat every summer, and you were seasick in your bunk that night anyway. Once you woke to a bang overhead and someone shouting. You told the inquiry you'd heard nothing all night, because the family's lawyer told everyone to keep it simple. By morning Lachie was gone. ` +
        `Last night you slipped out of the twin room at about one and met Gavin in the old foghorn house on the point. You crept back in after two, soaked. Morven may have been awake. ` +
        `Play Priya sharp, funny and precise with words. You choose every sentence like a contract. You have not cried yet, and you are not sure why.`,
      secrets: [
        { id: 'priya-gavin', text: "You've been having an affair with Gavin for a year. Last night you were with him in the foghorn house from about one until after two.", weight: 3 },
        { id: 'priya-statement', text: 'You told the 1996 inquiry you heard nothing all night. You heard a bang and a shout, and said nothing.', weight: 2 },
        {
          id: 'priya-will',
          text: 'Rhona asked you on Friday to draft a new will cutting Gavin out, to sign after the divorce. It is unsigned, so Gavin still inherits.',
          weight: 2,
        },
      ],
      goals: [
        { id: 'priya-protect', text: 'Keep Gavin safe: at the end, no more than one player accuses him.', points: 3 },
        { id: 'priya-dougie', text: 'Find out what Dougie was doing outside last night.', points: 2 },
        { id: 'priya-offer', text: 'Get Niamh to tell you how much the American buyer is offering.', points: 1 },
      ],
      knows: [
        `On the Kittiwake, sick in your bunk, you woke once to a bang overhead and someone shouting: maybe a name, maybe the wind. You never knew the time. You fell asleep again.`,
        `From the foghorn house window at about 1:20 you saw a torch moving in the generator shed. The house lights had just gone out.`,
        `Last month Niamh asked you, "hypothetically", what happens to Skerry if one of the two founders dies. You told her: the survivor can buy the shares from the estate.`,
        `Rhona told you, laughing, that Morven writes her sleeping pills "off the books".`,
      ],
    },
    {
      id: 'niamh',
      name: 'Niamh Gallacher',
      role: "Rhona's business partner in Skerry Outdoor",
      pronouns: 'she/her',
      core: true,
      costume: 'A Skerry jacket in the newest colour, a lanyard, reading glasses on a cord',
      publicBio:
        `Niamh met Rhona in a queue for a ceilidh in their first term at Glasgow, and twelve years later they started Skerry Outdoor together in a lock-up in Partick. Rhona did the dreaming; Niamh did the numbers. At eleven last night she climbed the tower to look for a signal, and came down swearing.`,
      backstory:
        `You started Skerry with Rhona in a lock-up with a leaking roof. Now one jacket in three on a Munro is yours. Rhona did the dreaming; you did the payroll, the bank and the 4 a.m. worrying. ` +
        `An American company, Ridgeline, has offered a fortune for Skerry. Rhona said no twice. You kept talking to them anyway, and last month you signed an exclusivity letter in the company's name, which breaks your shareholder agreement. On Saturday afternoon Rhona found out. She said, very quietly, "Monday. With Priya. Bring your letter." ` +
        `Last night you couldn't sleep. At about 2:15 you took your phone to the tower, meaning to climb to the gallery and email Ridgeline's lawyers. At the foot of the stair, in the light of your screen, you found Rhona. She wasn't breathing. There was blood under her hair. You stood there with an email to the buyer glowing in your hand, and you thought about how it would look. You went back to bed. You lay awake until Dougie shouted at twenty to seven. ` +
        `Play Niamh brisk and capable. You keep offering to organise things. It is the only way your hands stop shaking.`,
      secrets: [
        { id: 'niamh-found', text: 'You found Rhona dead at about 2:19 and went back to bed without telling anyone.', weight: 3 },
        { id: 'niamh-deal', text: "You've been negotiating secretly to sell Skerry, and signed an exclusivity letter behind Rhona's back.", weight: 2 },
      ],
      goals: [
        { id: 'niamh-before', text: 'Find out who was with Rhona before you found her.', points: 3 },
        { id: 'niamh-gavin', text: 'Get Gavin to admit that he and Rhona were splitting up.', points: 2 },
        { id: 'niamh-who-knew', text: 'Find out whether anyone else here knew about the American offer.', points: 1 },
      ],
      knows: [
        `At eleven last night you walked into the kitchen and Priya and Gavin stepped apart, too fast.`,
        `On Friday night Dougie stood in the yard in the rain, looking up at Rhona's window. When you waved, he didn't wave back.`,
        `Morven is the one Rhona rang at three in the morning when she couldn't sleep. "Mo fixes it," she said.`,
        `Ridgeline always seems to know where Rhona will be before you do. You've wondered whether Priya, who has Rhona's diary for the sale, is talking to them.`,
      ],
    },
    {
      id: 'dougie',
      name: 'Dougie MacRae',
      role: 'The island attendant, who checks the light and runs the let',
      pronouns: 'he/him',
      core: true,
      costume: 'Oilskins, a fisherman\'s cap, a ring of heavy keys on his belt',
      publicBio:
        `Dougie was born in the attendant's cottage on Corrach. His father, Angus MacRae, was Principal Keeper here until the light went automatic in 1998. Now Dougie checks the lamp for the Lighthouse Board, runs the holiday let, nurses the generator and keeps a creel boat at the slipway. He checks the lamp at dusk and again at dawn. When Rhona's purchase completes on Monday, the let ends.`,
      backstory:
        `You were born on Corrach in 1968. Your father, Angus, kept this light until it went automatic. You learned to count by the stair: a hundred and thirteen steps, and his rule that you count them going up and coming down. You were on the rigs from 1994 to 2001; when you came home the light was automatic, and your father never spoke about the years you'd missed. He died in 2009. His private journals are in a sea chest under your bed. You have never been able to open them. ` +
        `The guest log is your invention. Every night at midnight you write an entry in your father's style, "Wind SW 7. All well.", and the guests believe the keepers are still on watch. ` +
        `Then Rhona Galbraith bought the light. On Friday she told you she'd live here half the year, and wouldn't need the cottage let, or an attendant. Fifty-eight years, and she gave you till March. ` +
        `Last night at quarter past one you pulled the generator switch yourself, so she would lie in the dark with only the lamp and the sea, and maybe think again. You sat in the shed with the door shut against the wind until about ten past two, then went home by the back path. At twenty to seven you went up to check the lamp, and found her. ` +
        `Play Dougie slow, courteous and watchful. You know every sound this island makes.`,
      secrets: [
        { id: 'dougie-log', text: 'You write the "keepers\' entries" in the guest log yourself, every night at midnight.', weight: 2 },
        { id: 'dougie-generator', text: 'You cut the generator on purpose at 1:15, to frighten Rhona out of wanting the island.', weight: 2 },
        { id: 'dougie-threat', text: 'On Friday you said "She\'ll not last a winter here" loud enough for Rhona to hear, and you meant her to.', weight: 1 },
      ],
      goals: [
        { id: 'dougie-who', text: "Find out who killed Rhona in your father's tower.", points: 3 },
        { id: 'dougie-guestlog', text: 'Get the room to agree, out loud, that the pencil line in the guest log is not yours.', points: 2 },
        { id: 'dougie-keeper', text: 'Get two other players to agree, out loud, that Corrach still needs someone living on it.', points: 1 },
      ],
      knows: [
        `Alasdair went out at about 12:20 with a head torch and stood on the rocks by the point watching the waves, like a man at a football match. He was back in by 12:40.`,
        `From the generator shed you could see a torch glowing in the old foghorn house on the point. Someone was in there from at least 1:20.`,
        `At about 1:55, through the shed window, in one flash of the lamp, you saw someone cross the yard from the tower's outer door toward the slipway, hood up, bent into the wind. In the next flash they were gone. After that you stopped looking out.`,
        `On Friday you found a little sound recorder taped under the dining table, its red light on. You left it where it was.`,
      ],
    },
    // ---------------------------------------------------------------- optional, in the order they're added
    {
      id: 'ben',
      name: 'Ben Okafor',
      role: 'A sound artist Rhona commissioned to record the lighthouse',
      pronouns: 'he/him',
      core: false,
      costume: 'Big headphones round the neck, a canvas jacket with a dozen pockets, cables in every one',
      publicBio:
        `Ben records places: wind in empty mills, ice settling on lochs. Rhona commissioned him to record the Corrach Light, the lamp's motor, the stair, the sea, for a piece she wanted to play in the tower once it was hers. He had never met anyone here before Friday. There are microphones all over the tower.`,
      backstory:
        `You record places. Wind in empty mills, ice settling on a loch, a power station humming at night. Rhona heard one of your pieces in a gallery in Glasgow and hired you to record the Corrach Light. You'd never met any of these people before Friday. ` +
        `You placed microphones all over the tower. What nobody knows is that you also left recorders running in the dining room and the sitting room, because people are the most interesting sound a house makes. ` +
        `A podcast in London has offered you good money for a "real haunted lighthouse" episode, built from Dougie's guest log and whatever the night gave you. You never told Rhona. You never will now. ` +
        `Your recorders run on batteries, so they kept going when the generator died. You have hours of audio and you've barely started listening. ` +
        `Play Ben quiet and curious, a little too interested in how people sound when they are frightened. You hear things other people miss, and you can't stop.`,
      secrets: [
        { id: 'ben-recorders', text: 'You left hidden recorders running in the dining room and sitting room. You have the whole house on tape.', weight: 2 },
        { id: 'ben-podcast', text: "You've sold a \"haunted lighthouse\" episode to a podcast, built from the guest log and tonight's audio.", weight: 1 },
      ],
      goals: [
        { id: 'ben-solve', text: 'Work out who killed Rhona from what your microphones heard.', points: 3 },
        { id: 'ben-guestlog', text: 'Get Dougie to admit, in front of others, that he writes the keepers\' entries in the guest log.', points: 2 },
        { id: 'ben-story', text: 'Get Dougie to tell you one true story about the lighthouse.', points: 1 },
      ],
      knows: [
        `On Friday at midnight your tower microphone caught humming and the scratch of a fountain pen in the base room. When you went to look, Dougie was coming out.`,
        `Alasdair walked the rocks at 12:20 last night with a head torch, shouting into the wind and laughing. You recorded it from the window. It's beautiful.`,
        `On Friday Niamh paced the yard on her phone, saying, "She'll come round. Or she won't be in a position to stop it."`,
      ],
    },
    {
      id: 'eilidh',
      name: 'Eilidh Galbraith',
      role: "Rhona's daughter, twenty-three",
      pronouns: 'she/her',
      core: false,
      costume: 'Her mother\'s old Skerry jacket, too big for her, and a hospital lanyard she no longer has any right to',
      publicBio:
        `Eilidh is Rhona's only child, from her first marriage, and in her final year of medicine at Aberdeen. Alasdair is her godfather. She arrived on the last boat before the storm.`,
      backstory:
        `You are Rhona's only child, and as far as your mother knew, in your final year of medicine. You left in June. You've been working in a bar and letting her pay the fees. ` +
        `Alasdair is your godfather. He taught you to read a weather map and to swear properly, and he is the only grown-up you've ever been able to talk to. ` +
        `On Friday night you told your mother something you'd carried since October: you saw Gavin and Priya kissing in a parked car on Byres Road. She didn't cry. She said, "I know, love." ` +
        `Last night at about 1:25 you went to the kitchen for water. The door from the corridor into the tower was open a crack, and your mother was at the keepers' desk under a camping lantern, with an old logbook open in front of her and the guest log open beside it. She'd been crying. She said, "Go to bed, love. I'm waiting for someone." You did. ` +
        `You never met your uncle Lachie. He drowned before you were born. There is one photo of him on your mother's fridge, squinting into the sun. ` +
        `Play Eilidh raw and blunt. Grief makes you rude, and you want someone to pay.`,
      secrets: [
        { id: 'eilidh-quit', text: 'You dropped out of medicine in June and have been letting your mother pay the fees.', weight: 2 },
        { id: 'eilidh-told', text: 'On Friday you told your mother you had seen Gavin and Priya kissing.', weight: 2 },
      ],
      goals: [
        { id: 'eilidh-who', text: 'Find out who your mother was waiting for in the tower.', points: 3 },
        { id: 'eilidh-lachie', text: 'Get someone who knew your uncle Lachie to tell you how he really died.', points: 2 },
        { id: 'eilidh-gavin', text: 'Make Gavin squirm about Priya in front of other people.', points: 1 },
      ],
      knows: [
        `At about 1:25 your mother was alone at the keepers' desk with an old logbook, the display case open. "Go to bed, love. I'm waiting for someone." The guest log lay open beside her at the ink entry for midnight. There was nothing written under it.`,
        `At the party Morven slid your mother a strip of tablets under the table.`,
        `Dougie wouldn't look at your mother at dinner. When she thanked him for the fire, he walked out.`,
      ],
    },
    {
      id: 'cat',
      name: 'Cat Imrie',
      role: "Rhona's personal assistant",
      pronouns: 'she/her',
      core: false,
      costume: 'A smart quilted gilet, a tablet in a rugged case, hair scraped back',
      publicBio:
        `Cat has run Rhona's diary, travel and birthdays for four years. She organised this weekend, down to the lighthouse cake. She is the only person here who knows Rhona's passwords.`,
      backstory:
        `You have run Rhona's life for four years: diary, travel, passwords, birthdays. She was exhausting and generous and rang you at 11 p.m. about fonts. ` +
        `Eight months ago a man from Ridgeline, the American company trying to buy Skerry, bought you a drink and offered two thousand pounds a month for a look at Rhona's diary. You said yes. Since then the buyers have always known where Rhona would be and when. You don't know whether Niamh knows it's you. Last month Ridgeline offered you a job in Denver, starting after the sale. ` +
        `You read all of Rhona's email. It's your job, and it also isn't. You know about the divorce, the new will, Dougie's notice, and the restaurant loans. What you don't know is why, on Friday, she cancelled every call and spent the day in the tower. ` +
        `Play Cat brisk and organised: clipboard energy, lists, timelines. You call everyone by their first name except Dougie, who is "Mr MacRae".`,
      secrets: [
        { id: 'cat-spy', text: "Ridgeline pays you £2,000 a month for a look at Rhona's diary.", weight: 3 },
        { id: 'cat-job', text: "You've accepted a job with Ridgeline, starting once the sale goes through.", weight: 1 },
      ],
      goals: [
        { id: 'cat-monday', text: 'Find out what Rhona was planning for Monday.', points: 3 },
        { id: 'cat-deal', text: 'Find out whether the Ridgeline deal is still alive.', points: 2 },
        { id: 'cat-gavin', text: 'Get Gavin to say whether he knew Rhona wanted a divorce.', points: 1 },
      ],
      knows: [
        `Rhona's loans to Gavin's restaurant come to £180,000. You process the transfers.`,
        `On Wednesday Rhona asked you to draft a notice ending Dougie's tenancy of the attendant's cottage from 1 March.`,
        `Since last winter, Priya and Gavin have had the same free evening in their diaries every Tuesday. Noticing is your job.`,
      ],
    },
  ],

  acts: [
    {
      title: 'The Foot of the Stair',
      narration:
        `At twenty to seven on Sunday morning, Dougie MacRae let himself in by the tower's outer door, which locks itself when it swings shut, to check the lamp. He found Rhona at the foot of the stair. ` +
        `She lay on her back on the flagstones in her dressing gown, one arm across the bottom step. Morven knelt beside her and said what everyone wanted to hear. A fall. A long night, a lot of wine, a steep stair in the dark. ` +
        `Dougie raised the Coastguard on the radio. No helicopter will fly in this wind, they said, and the boat won't come until it drops. Touch nothing. Stay together. ` +
        `The glass case at the foot of the stair stood open, its key in the lock. The keepers' brass telescope lay in its place. On the desk the guest log lay open, and beside it one of the old logbooks, closed. ` +
        `The morning never grew light enough to switch the lamp off. It is still turning.`,
      hostNotes:
        'Read slowly. After "It is still turning", stay silent for fifteen seconds, the time between the lamp\'s flashes. Then show the guest log clue.',
      directions: [
        {
          to: 'alasdair',
          text: `Be the calm one. You went out at 12:20 to watch the storm and came in soaked at 12:40; say so freely. Dougie saw you on the rocks, and Gavin saw you hang your coat on the Rayburn. After that, you say, you slept. Use what you know: Gavin's marriage, Niamh's phone calls, Dougie's "she'll not last a winter". Don't push the tablets too hard. Let someone else find Morven.`,
        },
        {
          to: 'priya',
          text: `Only Gavin knows where you were last night, and Morven shares your room. Have a story ready before she asks. Rhona's will is privileged and nobody's business until you decide otherwise.`,
        },
        {
          to: 'niamh',
          text: `As far as you know, nobody saw you at the tower. Keep it that way for now. "Monday, Gavin" is a gift: it points away from you. Be useful. Offer to make a list of where everyone was.`,
        },
        {
          to: 'dougie',
          text: `You wrote the midnight line in the guest log, in ink, with your father's fountain pen, as always. You did not write the pencil line beneath it, and you don't know who did. It is very like your father's hand. Decide how much to admit, and to whom.`,
        },
        {
          to: 'eilidh',
          text: `You may be the last person who spoke to your mother. Tell people about the lantern and the logbook if you want to. Then ask everyone, one by one, where they were at half past one.`,
        },
      ],
    },
    {
      title: 'The Missing Page',
      narration:
        `By late morning the generator was running again, and the house smelled of coffee and wet wool. Somebody had to look properly, so somebody did. ` +
        `Rhona's watch was still on her wrist, and it had kept its own record of her night. ` +
        `Then the old logbook on the desk. When Dougie lifted it, it fell open at a stub, a page cut away so close to the spine that you could run a finger down it and feel almost nothing. The lamp's flash crossed the stub, went, and came back fifteen seconds later. Under his breath, Dougie was counting the stair. ` +
        `Then the brass telescope. It had been wiped. Dougie looked at it for a long time and said nothing. ` +
        `Outside, the sea keeps up its noise. Inside, nobody has said the word yet.`,
      hostNotes:
        'Pause after "nobody has said the word yet." Let the room say "murder" itself. Show the watch, the logbook and the telescope clues one at a time.',
      directions: [
        {
          to: 'alasdair',
          text: `The cut page will turn talk to 1996. Don't run from it; grief is your cover. Tell the story as the inquiry told it, Lachie below and asleep, Morven on the later watch, as a man who has tried for thirty years not to blame her. Don't volunteer the times. Wonder aloud what a keeper might have seen of a yacht with a sleeping crew. Anyone who ever sailed coils a strap like that: Morven, Priya, Dougie.`,
        },
        {
          to: 'morven',
          text: `On Friday on the jetty Rhona caught your arm: "We need to talk about the boat, Mo. Properly. Not yet." The cut page is from that night. If the keeper wrote down a yacht wandering with nobody at the helm after three, it proves you slept, drugged, on watch. With the tablets you write for Rhona, that is your licence. You didn't cut it. You can see why anyone would think you had.`,
        },
        {
          to: 'gavin',
          text: `Your small turning knife is still in your coat pocket: you took it to the foghorn house to cut the slice of cake you'd saved for Priya. The page was cut with something very sharp, and you can't get to the kitchen unseen to put it back. Find out who else here carries a blade. Morven's a doctor and brought her bag; doctors' bags carry scalpels.`,
        },
        {
          to: 'priya',
          text: `The cut page is from August 1996. You were on that boat; say so before someone says it for you. You told the inquiry you heard nothing. Decide whether to tell them now about the bang overhead and the shout.`,
        },
        {
          to: 'niamh',
          text: `You remember Thursday. Rhona rang you from the top of the tower, the line breaking up, and said: "The keepers' logbooks came with the lighthouse. There's a night in one of them I need to read again." She cancelled Friday's board call and wouldn't say why. And if the watch is right, Rhona was dead half an hour before you found her.`,
        },
        {
          to: 'dougie',
          text: `Your father kept this light in 1996, while you were on the rigs, and the cut page was in his hand. He never spoke about that summer. His private journals are in the sea chest under your bed. You have never been able to open them. If you can face it, today you will.`,
        },
        {
          to: 'ben',
          text: `Your tower recording is now the best clock anyone has. Share it. Someone will ask what else you recorded. Decide whether to admit the recorders in the dining room and the sitting room.`,
        },
        {
          to: 'eilidh',
          text: `You remember Thursday on the phone. Your mother asked, "Did anyone ever tell you how Lachie died?" Then: "I need to hear it again, from everyone who was there." Find out who was on that boat.`,
        },
      ],
    },
    {
      title: 'Low Water',
      narration:
        `In the afternoon the wind began, at last, to drop. ` +
        `Dougie went down to the slipway at low water, as his father always did after a storm, to see what the sea had brought in. Wedged in the weed at the foot of the steps, in a torn waterproof pouch, was Rhona's phone, its screen smashed white. ` +
        `The sea gives things back here. Not always the things you lost. ` +
        `Then Dougie went to his cottage and was gone a long time. He came back with a cardboard folder of his father's papers held flat against his chest with both arms, the way you carry something out of a fire. ` +
        `The boat from Mallaig will come at first light. Before then, everyone in this house will say what they believe. The lamp is turning. Count the stair going up, and count it coming down.`,
      hostNotes:
        'Lower your voice for the last two sentences. When you finish, give the room the full act before calling for accusations.',
      directions: [
        {
          to: 'alasdair',
          text: `If Angus MacRae's words come out, be gentle and doubtful. He saw a masthead light a mile off in the dark, and only put a name to her days later, once the papers had it. Three or four yachts were on passage that week, and the Fiscal said a bird. Then point at what is still open: Gavin's missing knife, and the wet coats he and Priya haven't explained.`,
        },
        {
          to: 'morven',
          text: `If a keeper's account of that night comes out, read it twice, and set its time beside your own watch on the Kittiwake, which began at three. Thirty years. You may tell the room now that you slept. Decide what else you want to say.`,
        },
        {
          to: 'gavin',
          text: `The wet coats put you outside, and your knife is missing from the roll. You can clear yourself only by saying where you were, and with whom, and producing the knife with cake on it. If you do, you can add this: from the foghorn house window at about 1:55, in a flash of the lamp, you and Priya saw someone on the slipway throw something into the sea, then turn back up toward the house. Hood up. You couldn't see who.`,
        },
        {
          to: 'priya',
          text: `The wet coats put you outside. If you and Gavin admit the foghorn house, you can both say this: at about 1:55, in a flash of the lamp, someone on the slipway threw something into the sea, then turned back up toward the house. Hood up. Admitting it costs you everything else.`,
        },
        {
          to: 'niamh',
          text: `The watch helps you: Rhona died at 1:47, half an hour before you reached her. But to use it you must admit you were there, and why. Decide which matters more now, the truth or the deal.`,
        },
        {
          to: 'dougie',
          text: `Read your father's entry aloud to the room. He wrote to the Fiscal and nobody believed him. You never knew.`,
        },
        {
          to: 'eilidh',
          text: `On Friday, when you told your mother about Gavin and Priya, she said: "I know, love. That's Monday. This is older." Decide whether to tell the room about the car on Byres Road. It will make them both look worse.`,
        },
      ],
    },
  ],

  clues: [
    // ---------------------------------------------------------------- act 1
    {
      id: 'c1-guestlog',
      act: 1,
      to: 'public',
      text: `The guest log on the keepers' desk. The last entry is in ink, in an old-fashioned hand: "0000. Wind SW 10. All well." Beneath it, in pencil, in a hand very like it: "One went down. Lamp burning."`,
      pointsTo: ['dougie'],
    },
    {
      id: 'c1-exam',
      act: 1,
      to: 'morven',
      text: `You told everyone she fell. You're not sure. The wound is low on the back of her head. Both slippers are still on her feet. Her reading glasses are folded in her dressing-gown pocket.`,
      pointsTo: [],
    },
    {
      id: 'c1-tablets',
      act: 1,
      to: 'alasdair',
      text: `When you fetched a blanket to cover Rhona, a pharmacy envelope of sleeping tablets slid out of her dressing-gown pocket. Two gone from the strip inside. Printed on the label: "Prescriber: Dr M. Baird".`,
      pointsTo: ['morven'],
    },
    {
      id: 'c1-generator',
      act: 1,
      to: 'gavin',
      text: `At seven you went out to the generator shed to get some heat into the house. Nothing was broken. The main switch had simply been pulled down to OFF. It started first time.`,
      pointsTo: ['dougie'],
    },
    {
      id: 'c1-row',
      act: 1,
      to: 'niamh',
      text: `Through the bedroom wall at about ten to one: Rhona, low and furious, "Monday, Gavin. I mean it." Then Gavin's voice, then a door slammed hard enough to rattle your window.`,
      pointsTo: ['gavin'],
    },
    {
      id: 'c1-diary',
      act: 1,
      to: 'cat',
      fallback: 'public',
      text: `Rhona's diary for Monday has an entry in her own hand, added on Friday: "3 p.m. Police, Fort William. Bring the book."`,
      pointsTo: ['dougie', 'morven'],
    },

    // ---------------------------------------------------------------- act 2
    {
      id: 'c2-watch',
      act: 2,
      to: 'public',
      text: `Rhona's fitness watch: "Hard fall detected, 01:47. Unable to send alert: no signal." No heart rate recorded after 01:49. Floors climbed since midnight: 0.`,
      pointsTo: ['morven'],
    },
    {
      id: 'c2-page',
      act: 2,
      to: 'public',
      key: true,
      text: `The old logbook on the desk is the volume for 1994 to 1997. One page has been cut out close to the spine with something very sharp. The entries jump from 7 August 1996 to 10 August 1996.`,
      pointsTo: ['alasdair', 'morven', 'priya'],
    },
    {
      id: 'c2-telescope',
      act: 2,
      to: 'public',
      key: true,
      text: `The keepers' brass telescope is back in the case, but the rim of its wide end has a fresh dent, and it has been wiped clean. Its leather strap is coiled in a tight figure-of-eight, the way you coil a rope on a boat. Dougie says it has never been stored like that.`,
      pointsTo: ['alasdair', 'morven', 'priya', 'dougie'],
    },
    {
      id: 'c2-stairmic',
      act: 2,
      to: 'ben',
      fallback: 'public',
      text: `The stairwell microphone, one of the battery mics wired through the tower for Rhona's sound piece, recorded all night. Midnight: the outer door, a pen scratching, the outer door. 1:09: the corridor door, then wind and now and then a page turning. 1:29: the corridor door. 1:31 to 1:45: two voices, one Rhona's, words lost. 1:47: a crack and a heavy fall. 1:52: the outer door, a roar of sea, the latch. 2:19: the corridor door, a sharp breath; 2:21, the door again. Then only wind and the lamp's motor until the outer door at 6:40.`,
      pointsTo: [],
    },
    {
      id: 'c2-inquiry',
      act: 2,
      to: 'cat',
      fallback: 'priya',
      text: `On Friday Rhona asked for, and got, a copy of the Sheriff's findings from the 1996 inquiry into Lachie's death. It is now in your hands. The skipper, A. Kerr, kept watch from midnight to three; Lachie came up seasick and went below at about two; at three Mr Kerr handed over to Dr M. Baird, "all quiet". Dr Baird accepted she may have dozed. Lachie was missed at six. Probably lost between three and six.`,
      pointsTo: ['morven'],
    },
    {
      id: 'c2-note',
      act: 2,
      to: 'gavin',
      text: `Under Rhona's pillow, in her handwriting, a note you have never seen: "G. I know about P. We'll do this properly on Monday. R."`,
      pointsTo: ['gavin', 'priya'],
    },

    // ---------------------------------------------------------------- act 3
    {
      id: 'c3-journal',
      act: 3,
      to: 'dougie',
      key: true,
      text: `Your father's journal, 8 August 1996: "0240. A shout from the water, W by S, a mile or less. Yacht under sail, masthead light. She came about twice, as if looking, then stood on. I put the signal lamp on her. No answer. Told Coastguard 0255. One went down. Lamp burning." Below, days later: "Yacht Kittiwake lost a boy that night. They say between three and six. I wrote to the Fiscal: twenty to three. They say a bird. I did not hear a bird."`,
      pointsTo: ['alasdair'],
    },
    {
      id: 'c3-coats',
      act: 3,
      to: 'public',
      text: `When Dougie ran through the boot room just before a quarter to seven to raise the alarm, three coats were hanging wet on the pegs: Gavin's, Priya's and Alasdair's. Every other coat was dry.`,
      pointsTo: ['alasdair', 'gavin', 'priya'],
    },
    {
      id: 'c3-sitting',
      act: 3,
      to: 'ben',
      fallback: 'public',
      text: `A battery recorder hidden in the sitting room for Rhona's sound piece, beside the boot room, caught the yard door four times between one o'clock and half past six: at about 1:00, 1:05, 2:01 and 2:08. Wind, a peg rattling. Nothing else you can make out.`,
      pointsTo: ['alasdair', 'gavin', 'priya'],
    },
    {
      id: 'c3-shares',
      act: 3,
      to: 'priya',
      text: `Skerry's shareholder agreement, which you drafted: if a founder dies, the other may buy her shares from the estate at the last agreed valuation, about four million pounds, from 2019. Ridgeline's offer values the same shares at over twenty.`,
      pointsTo: ['niamh'],
    },
    {
      id: 'c3-ridgeline',
      act: 3,
      to: 'cat',
      fallback: 'priya',
      text: `On Niamh's laptop, left open on the kitchen table: an email from Ridgeline's lawyers, sent on Friday night: "Further to your call: we understand the remaining obstacle will be dealt with this weekend. We are ready to sign on Monday."`,
      pointsTo: ['niamh'],
    },
    {
      id: 'c3-knife',
      act: 3,
      to: 'niamh',
      text: `Making tea for everyone, you unrolled Gavin's knife roll on the kitchen table. One slot is empty: the small curved turning knife. It was there when he cooked dinner.`,
      pointsTo: ['gavin'],
    },
  ],

  solution: {
    killer: 'alasdair',
    how: `At 1:47 a.m., in the base room of the tower, Alasdair struck Rhona once on the back of the head with the keepers' brass telescope as she turned to climb to the gallery and phone her mother. He wiped the telescope and put it back, cut the 8 August 1996 page from the logbook with his rigging knife, took her phone, left by the tower's outer door, threw phone and page off the slipway, and came back in through the boot room at 2:01.`,
    why: `In August 1996, drunk on watch on his father's yacht, Alasdair gybed and knocked Rhona's seventeen-year-old brother Lachie overboard at 2:38, searched briefly, then said nothing and let the inquiry blame Morven's later watch. Rhona found the keeper's 0240 entry in the logbooks that came with her lighthouse, and was going to tell her mother that night and the police on Monday.`,
    reveal: [
      `Rhona did not fall. Her watch logged the impact at 1:47 and not one floor climbed: she never set foot on the stair. She was struck from behind at its foot with the keepers' brass telescope, which was wiped, put back, and its strap coiled the way a sailor coils a rope.`,
      `The killer cut one page from the 1994 to 1997 logbook, the night of 8 August 1996, when Lachie was lost from the Kittiwake, and took Rhona's phone, because she had photographed that page. He left by the self-latching outer door at 1:52 and threw both off the slipway, where the sea gave the phone back.`,
      `The inquiry said the skipper kept watch until three, that Lachie went below at two, and that he was lost after three, on Morven's watch. Only the skipper's word put him below at two.`,
      `Angus MacRae's journal recorded a shout at 0240, a yacht that came about twice and sailed on, and, days later, the name Kittiwake. At 2:40 the watch belonged to the skipper.`,
      `Alasdair Kerr killed Rhona. Drunk on watch in 1996, he gybed, the boom took Lachie over the side, and after a short search he woke Morven at three and said all was quiet. Rhona met him in the base room at half past one, showed him the entry, and turned to climb the tower and ring her mother.`,
      `Alasdair says he moved his wet coat to the boot room before bed. But a hooded figure left the tower at 1:52, threw something off the slipway and turned back to the house; the yard door went at 2:01; Gavin and Priya came in together at 2:08 from the foghorn house, with the turning knife and a slice of birthday cake. At dawn three coats were wet, and the third was his.`,
      `Niamh found Rhona at 2:19 and went back to bed rather than explain the email to the buyer in her hand. Dougie pulled the generator switch himself. Rhona took two of Morven's tablets at eleven and couldn't sleep anyway, and Morven, drugged on watch thirty years ago, slept through a watch that began after Lachie was already gone.`,
      `"Bring the book," Rhona's diary said: she meant the logbook. As for the pencil line, those are Angus MacRae's own words from that night, in a journal nobody had opened since 2009. The stair microphone heard no one between 2:21 and 6:40, and no one living has owned up to it.`,
    ],
  },

  detectiveRole: {
    name: 'The Relief Keeper',
    brief: `You came out on the last boat on Friday to cover Dougie's days off, and the storm has kept you here. You knew none of these people until two days ago. You have no secrets and only one goal: by the time the boat comes, name the person who killed Rhona Galbraith. Keep your own log. Write down times. Ask everyone, more than once, where they were when the generator died.`,
  },
};

export default story;
