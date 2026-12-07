import type { Story } from '../story';

const story: Story = {
  id: 'night-express',
  title: 'Still Counting',
  tagline: `The night express stops in the snow where fourteen men died in 1912. By three in the morning, one passenger has walked out to meet the Lampman.`,
  tone: 'spooky',
  setting: `A sleeping car on the Carpathian Night Express, stranded by a snowdrift in the cutting below the Black Saddle pass, eastern Czechoslovakia, on the night of 8 to 9 January 1937.`,
  minPlayers: 6,
  maxPlayers: 10,

  intro: `On the evening of the eighth of January, 1937, the Carpathian Night Express left Prague with one extra sleeping car on the back. It carries the official party to tomorrow's memorial at the Black Saddle, where twenty-five years ago an avalanche buried the workmen's camp below the half-built tunnel. Thirteen men were dug out dead in the spring. Their foreman went back up for them with his lamp, and was never found.

Since dusk, a light has kept pace with the train out in the forest. It does not bob like a lantern on a sledge. It glides.

At dinner, Anton Brandl, the engineer who built this line, stood up and said that tomorrow, at the stone, he would tell the whole truth about the ninth of January. Nobody finished their soup.

At ten to midnight the engine drove into a drift in the cutting below the Saddle and stopped dead. The electric lights browned and went out. The conductor lit the oil lamps. At twenty past twelve, something tapped its way slowly down the outside of the car, from one end to the other.

At one o'clock the snow stopped, and the moon came out.`,

  victim: {
    name: 'Anton Brandl',
    description: `Sixty-six. Chief engineer of the Black Saddle line in 1912, the man who drove the tunnel through the mountain. Retired, rich, with a failing heart. He travels with his own silver cup and the brass site lamp he carried in 1912, which he meant to leave at the memorial stone tomorrow.`,
  },

  characters: [
    // ───────────────────────── core ─────────────────────────
    {
      id: 'hanus',
      name: 'Viktor Hanus',
      role: 'Deputy Director of the State Railways in the east',
      pronouns: 'he/him',
      core: true,
      killer: true,
      costume: `A dark three-piece suit with a black armband, a silver watch chain, and a long black dressing gown over it. A glove on the right hand.`,
      publicBio: `Viktor is forty-nine, Deputy Director of the State Railways in the east, and married to Klára. In 1912 he was one of the young engineers at the Black Saddle works, and he lost two fingers to frostbite digging in the snow after the avalanche. He rarely talks about it. Anton Brandl has been his patron ever since, and tomorrow Viktor gives the address at the stone.`,
      backstory: `On the morning of the ninth of January 1912, Havran the foreman came down from the slope at dawn shouting that it was loaded. Brandl didn't trust a foreman's eye, so he sent you, his assistant, up to measure properly. You were twenty-four and hungover. You climbed as far as the tool hut, smoked a cigarette out of the wind, came down and wrote in the snow book: Measured. Stable. Brandl signed under it. At ten past four the slope came down on the camp.

You dug until your hands froze. You got a medal and a career. The inquiry called it an act of God. Brandl kept the truth, for your sake and his.

Then the anonymous letters started, and Anton softened. On the platform at Prague tonight he said it plainly: "I'll name you, Viktor. Step down first, if you like." Last month, when he tried to have a new line cut into the memorial, you had the Directorate wire the sculptor forbidding it.

Play Viktor as the steady, grieving protégé who keeps everyone calm. You loved the old man, in your way. That part is true.`,
      killerTruth: `What you did:
• 12:40. The conductor slipped outside, leaving Anton's cup of milk and rum on the pantry tray. You crushed seven veronal tablets from your pillbox into it, then hid in the lavatory while Helena used the urn. Felix saw you come out.
• 12:55. You slid a note under Anton's door, signed with the lamp from his letters. The light was waiting at the trees.
• 1:05. Klára slipped out. You let her.
• 1:24. You met Anton in the corridor, slow with the drug, held the rear door open, and watched him walk to the light and lie down.
• 1:30. You shut the door, took the speech from his open briefcase, and waited in your compartment while the conductor banked the stove.
• 1:40. He left. You burned the speech, with the snow book's 9 January leaf pinned to it. You never knew he had the book itself.

Your story: you slept until the shouting. The lavatory? The front one was frozen. The doorway? Felix's gown and the conductor's greatcoat are dark too. The pillbox? Klára left the compartment unlocked for an hour.`,
      secrets: [
        { id: 'hanus-stable', text: `In 1912 you wrote "stable" in the snow book without climbing the slope. Fourteen men died.`, weight: 3 },
        { id: 'hanus-door', text: `You drugged Anton's cup, sent him a note, and held the rear door open for him.`, weight: 3 },
        { id: 'hanus-alibi', text: `You know Klára left your compartment in the night, and you are letting her lie for you.`, weight: 2 },
      ],
      goals: [
        { id: 'hanus-scapegoat', text: `Get someone else accused: at the end, at least two people accuse Lida, Felix or the conductor, and nobody accuses you.`, points: 3 },
        { id: 'hanus-speech', text: `Find out who has read any part of Anton's speech, and get them to doubt what it said.`, points: 2 },
        { id: 'hanus-klara', text: `Keep your alibi standing: nobody says aloud, before act 3, that Klára left your compartment.`, points: 1 },
      ],
      knows: [
        `Anton showed you the anonymous letters at dinner in October and asked you to trace them. Every one was posted at Kamenná, the village below the Saddle, and signed with a little drawn lamp. You told him you'd found nothing.`,
        `That same month Anton asked you to get his new typist a railway pass. The application said: Lida Novak, born Kamenná, June 1912. The foreman's widow married a man called Novak.`,
        `Helena has been trying to get a doctor to certify Anton as of unsound mind. Anton laughed about it to you on the platform.`,
        `A Directorate report last year said the conductor on this run sells something out of the train at the Saddle. You never acted on it.`,
        `Years ago Anton told you that one of the navvies had promised to go up the slope with Havran that morning, and backed out. He never said which.`,
      ],
    },
    {
      id: 'klara',
      name: 'Klára Hanus',
      role: `Viktor's wife, once a soprano in operetta`,
      pronouns: 'she/her',
      core: true,
      costume: `An evening dress under a fur coat, pearls, satin slippers, a silk scarf over pinned hair.`,
      publicBio: `Klára is thirty-four. She sang operetta in Brno until she married Viktor Hanus eight years ago, and she can still hold a room. She and Viktor share a double compartment in the middle of the car.`,
      backstory: `You married a hero, and found out slowly that heroes don't talk and stand at windows at four in the morning. Last summer, at Karlsbad, Felix Brandl made you laugh for the first time in years. It has gone on since, in hotel corridors and borrowed flats.

Anton Brandl found out. At dinner he leaned over while Viktor was talking and said, very kindly: "End it with my son, Klára, or I'll tell Viktor myself, the day after tomorrow." You smiled and passed the salt.

At about five past one, when Viktor seemed asleep, you crept next door to Felix's compartment. On the way you saw the typist, Lida, standing outside Anton's door. You stayed with Felix until about ten to two. When you crept back, the whole corridor smelled of burnt paper. Viktor was asleep, or seemed to be.

When the body was found you said you and Viktor had slept through. You meant to protect yourself. It protects him too.

Play Klára warm and quick, a performer who always knows where the light falls.`,
      secrets: [
        { id: 'klara-affair', text: `You are having an affair with Felix Brandl.`, weight: 3 },
        { id: 'klara-alibi', text: `You were not in your own compartment from about one until two. Your alibi for Viktor is a lie.`, weight: 2 },
        { id: 'klara-threat', text: `At dinner Anton threatened to tell Viktor about you and Felix.`, weight: 2 },
      ],
      goals: [
        { id: 'klara-viktor', text: `Find out what Viktor really did last night while you were away.`, points: 2 },
        { id: 'klara-felix', text: `Keep Felix safe: at the end, fewer than two people accuse him.`, points: 2 },
        { id: 'klara-lida', text: `Find out why the typist was standing at Anton's door at one in the morning.`, points: 1 },
      ],
      knows: [
        `At about twenty to one Viktor got up, for the lavatory he said, and was gone a while. He came back cold, lay down and was still. You waited till you were sure, then went to Felix.`,
        `At about five past one you saw Lida, the typist, standing very still outside Anton's door, staring at the floor.`,
        `At about ten to two the whole corridor smelled of burnt paper.`,
        `Helena asked you last month for the name of a good nerve specialist, "for Anton".`,
      ],
    },
    {
      id: 'felix',
      name: 'Felix Brandl',
      role: `Anton's only son, an architect with debts`,
      pronouns: 'he/him',
      core: true,
      costume: `A good suit worn badly, a loosened tie, a hip flask, a long navy dressing gown.`,
      publicBio: `Felix is thirty-one, Anton Brandl's son by his first wife. He trained as an architect, built very little, and owes money in three cities. He wasn't invited on this trip and came anyway. When his father stood up to make his toast at dinner, Felix knocked over a glass of wine.`,
      backstory: `Your father paid for everything once, and then stopped. You owe a bookmaker in Brno who doesn't write letters; he sends men. In November you signed your father's name on a cheque for eight thousand crowns. He found out.

On the platform at Prague you asked him for one last loan. In front of the porters he said: "Not a heller. Not now, not when I'm gone. It's going to the families of the Saddle." You walked straight to the kiosk and bought a railway accident insurance coupon: thirty thousand crowns if Anton Brandl dies by accident on this journey, payable to you. It felt like spitting. At midnight you tore it up and dropped it in the lavatory bin.

You brought a box of veronal; you've taken three since Prague and still can't sleep. At a quarter to one you crept down to steal the conductor's rum, and waited in the dark by the lavatory while people came and went. From about five past one until ten to two, Klára Hanus was in your compartment. You love her, which is inconvenient.

Play Felix bitter and funny. He jokes fastest when he's frightened.`,
      secrets: [
        { id: 'felix-cheque', text: `You forged your father's signature on a cheque for eight thousand crowns.`, weight: 2 },
        { id: 'felix-coupon', text: `You bought an accident insurance coupon on your father's life at Prague tonight.`, weight: 3 },
        { id: 'felix-klara', text: `Klára Hanus was in your compartment for most of the hour after one o'clock.`, weight: 2 },
        { id: 'felix-rum', text: `You stole the conductor's rum from the pantry.`, weight: 1 },
      ],
      goals: [
        { id: 'felix-helena', text: `Get Helena accused by at least two people.`, points: 2 },
        { id: 'felix-will', text: `Find out whether your father had already changed his will.`, points: 1 },
        { id: 'felix-protect', text: `Protect Klára: nobody says aloud where she was in the night.`, points: 2 },
      ],
      knows: [
        `At a quarter to one, waiting in the dark to steal the rum, you saw your father's silver cup alone on the pantry tray. Helena filled a glass at the urn and stood a moment by the tray before she left. Then the lavatory bolt slid back and Viktor Hanus came out, nodded to you, and went back up the corridor.`,
        `At about eleven, through the partition, you heard Helena in your father's compartment: "Say one word tomorrow, Anton, and I'll have you put in a sanatorium. I have the papers."`,
        `On the platform your father said his speech would name "a man who was there that morning and has kept quiet ever since".`,
        `At half past eleven a man's voice came through the partition from your father's compartment, raised: "...damn the living to comfort the dead." You didn't see who.`,
        `In October your father read some anonymous letters aloud at dinner, signed with a little lamp. You laughed. He didn't.`,
      ],
    },
    {
      id: 'helena',
      name: 'Helena Brandl',
      role: `Anton's second wife, Vienna society`,
      pronouns: 'she/her',
      core: true,
      costume: `Black silk, a long string of jet beads, a lorgnette, and a leather dressing case she never lets out of reach.`,
      publicBio: `Helena is forty-five and has been married to Anton Brandl for twelve years. She runs his houses, his dinners and his diary. Everyone knows she cannot sleep without veronal, and that she and Anton have taken separate compartments for years.`,
      backstory: `You married a famous engineer and a fortune. You did not marry a penitent. For a year Anton has been strange: reading anonymous letters at breakfast, sending money to the widows of the Saddle. Last month he told you his plan. Tomorrow he confesses at the stone, then gives nearly everything to the families. You'd be left with a scandal and an allowance.

So you tried the respectable way: a certificate that Anton is of unsound mind. You gave it to his heart doctor with five thousand crowns, and it still isn't signed. At eleven tonight you told Anton you would use it.

Then you found a new, sealed bottle of veronal in his washstand, and you were frightened he meant to take the lot before he could be stopped. At dinner you asked how many tablets would be dangerous for his heart.

At about a quarter to one you fetched hot water from the pantry urn for your powders; his cup was on the tray. At a quarter past one you went to his door one last time. You were the last to hear his voice.

Play Helena composed and sharp. You will cry at the funeral, properly, in a good hat.`,
      secrets: [
        { id: 'helena-certificate', text: `You paid Anton's heart doctor five thousand crowns to certify him insane.`, weight: 3 },
        { id: 'helena-threat', text: `At eleven you threatened Anton with a sanatorium if he spoke tomorrow.`, weight: 2 },
        { id: 'helena-door', text: `You were at Anton's door at a quarter past one, the last to hear him alive.`, weight: 2 },
        { id: 'helena-pantry', text: `You were in the pantry at about a quarter to one, next to his cup.`, weight: 2 },
      ],
      goals: [
        { id: 'helena-writer', text: `Find out who wrote the anonymous letters to Anton, and get it said aloud.`, points: 2 },
        { id: 'helena-copy', text: `Find out whether anyone else has read or kept a copy of Anton's speech.`, points: 2 },
        { id: 'helena-mind', text: `Get someone else to agree, aloud, that Anton had not been in his right mind.`, points: 1 },
      ],
      knows: [
        `At a quarter past one you said through Anton's door: "Anton, please. Not tomorrow." He answered: "Go to bed, Helena. It's decided." He sounded thick, half asleep.`,
        `Felix forged his father's name on a cheque in November. Anton told you.`,
        `At dinner, Klára Hanus and Felix never once looked at each other. People who aren't lovers look at each other.`,
        `In December you paid the sculptor of the memorial three thousand crowns to refuse a change Anton wanted to the stone.`,
        `Anton hasn't changed his will yet. He meant to see the notary on Monday, after the stone.`,
      ],
    },
    {
      id: 'lida',
      name: 'Lida Novak',
      role: `Anton Brandl's typist since October`,
      pronouns: 'she/her',
      core: true,
      costume: `A plain grey dress, a darned cardigan, ink on the fingers, hair in a long plait.`,
      publicBio: `Lida is twenty-four, a typist from a Prague agency, hired by Anton Brandl in October to type his memoirs. She is quiet, fast and polite, and has barely spoken all evening.`,
      backstory: `Your real name is Ludmila Havran. Your father was Matěj Havran, the foreman who went back up the Saddle with his lamp and never came down. You were born five months later and grew up in Kamenná under the mountain.

At sixteen you began writing to Anton Brandl. Forty letters in eight years, typed on the schoolmaster's machine, posted in Kamenná, signed with a little lamp, every one ending: He is still one short. You never threatened him. You only reminded him.

In October you took a job as his typist under your stepfather's name, to see his face. He was kind, sick and haunted. On Tuesday he dictated his speech and you typed it, all but the last page, which he wrote himself.

At five past one tonight you went to his door to tell him who you are. A folded paper lay under it, and you lost your nerve. Later you heard boots, his door, two low voices going towards the rear, and the cold of the outer door.

Play Lida watchful and polite. She has waited twenty-four years and can wait an hour more.`,
      secrets: [
        { id: 'lida-name', text: `You are Matěj Havran's daughter, travelling under a false name.`, weight: 2 },
        { id: 'lida-letters', text: `You wrote the anonymous letters to Anton: forty of them, over eight years.`, weight: 3 },
        { id: 'lida-door', text: `At five past one you were at Anton's door and saw a paper lying under it.`, weight: 2 },
      ],
      goals: [
        { id: 'lida-truth', text: `Get someone who was at the Saddle in 1912 to admit aloud what they failed to do that day.`, points: 3 },
        { id: 'lida-conductor', text: `Protect the conductor: at the end, fewer than two people accuse him.`, points: 2 },
        { id: 'lida-father', text: `Hear someone say your father's name, Matěj Havran, with respect.`, points: 1 },
      ],
      knows: [
        `The note says HE IS STILL COUNTING. You never wrote that in your life. Every letter you sent ended: He is still one short.`,
        `The speech you typed said: "I will tell you what our chaplain told Havran the night before, and what was done that morning, and by whom." The last page he wrote himself.`,
        `Your mother always said one navvy heard your father shouting that morning and never said so at the inquiry.`,
        `The conductor, Josef Kroupa, drops a parcel of saccharin for your mother's shop every Friday at the Saddle. Your stepbrother Pavel skis down for it and is home before the kettle boils.`,
        `At five past one, at Anton's door, you saw Klára Hanus slip into Felix Brandl's compartment in her fur.`,
      ],
    },
    {
      id: 'kroupa',
      name: 'Josef Kroupa',
      role: 'The sleeping-car conductor',
      pronouns: 'he/him',
      core: true,
      costume: `A brown conductor's uniform with brass buttons, a long uniform greatcoat, a peaked cap, a pencil behind one ear, a ring of keys.`,
      publicBio: `Josef is fifty-five and has looked after the sleeping car on this line for twenty years. He was a navvy at the Black Saddle camp in 1912, and every ninth of January since he has taken a day's leave to stand at the old camp with the survivors. He told the Lampman story in the corridor tonight.`,
      backstory: `On the night of the eighth of January 1912, Havran asked you to climb the slope with him at first light and measure the snow. You said yes. In the morning you were afraid of the cornice, so you took an errand to the depot instead, and he went up alone. Passing the engineers' hut you heard him shouting that the slope was loaded. When you came back there was no camp. You told the inquiry nothing.

Since 1919, every Friday, you drop a parcel of saccharin from the rear steps for Havran's widow, and her son Pavel skis down for it. It is smuggling. It would cost you your job and your pension.

Tonight, at about twenty to one, with snow still falling, you took the parcel out to Pavel at the trees, leaving Anton Brandl's hot milk and rum on the tray. Pavel skied off with his lantern at once. When you looked back from the steps, there was still a light at the trees. You crossed yourself and came in.

You recognised the typist straight away: she stands exactly like her father, weight on one hip, head on one side.

Play Josef courteous, tired, and afraid of the snow.`,
      secrets: [
        { id: 'kroupa-1912', text: `In 1912 you promised Havran you'd climb with him at dawn, then ran off on an errand, and told the inquiry nothing.`, weight: 3 },
        { id: 'kroupa-smuggling', text: `You smuggle saccharin off this train every Friday for the Havran family.`, weight: 3 },
        { id: 'kroupa-outside', text: `You went outside at twenty to one and left Anton's cup alone on the tray for ten minutes.`, weight: 2 },
      ],
      goals: [
        { id: 'kroupa-pantry', text: `Find out who was in your pantry while you were outside.`, points: 3 },
        { id: 'kroupa-typist', text: `Keep the typist's real name from being said aloud until act 3.`, points: 2 },
        { id: 'kroupa-lampman', text: `Get at least one other person to say they believe the Lampman walked tonight.`, points: 1 },
      ],
      knows: [
        `Anton Brandl rang for hot milk and rum at half past twelve, in his own silver cup. When you brought it, about ten to one, he asked: "Do you think he's still counting, Josef?"`,
        `When you came back in at ten to one, your rum had gone from the pantry.`,
        `The front lavatory froze at midnight. Everyone has been using the rear one, beside your pantry.`,
        `From ten past one you sat in the dining car with the steward, except for about ten minutes after half past, when you came back alone to bank the stove. The rear end was ice-cold, as if the door had just been open. You saw nobody, and nobody saw you.`,
        `When you came back for good at a quarter to two, the stove you had banked was hanging open and roaring.`,
        `Years ago the Havran widow told you her girl writes to the engineer, and signs with a little lamp.`,
      ],
    },

    // ───────────────────────── optional, in the order to add them ─────────────────────────
    {
      id: 'feldmann',
      name: 'Dr Greta Feldmann',
      role: `Anton Brandl's heart doctor, from Vienna`,
      pronouns: 'she/her',
      core: false,
      costume: `A tweed suit, sensible shoes, steel spectacles, a black doctor's bag.`,
      publicBio: `Greta is forty-two, a heart specialist from Vienna, and has been Anton Brandl's doctor for six years. She came on this trip, she says, to keep him on his feet through tomorrow. She went out to the body with the conductor.`,
      backstory: `Anton Brandl's heart was failing. You gave him six months, perhaps less, and told him so in December. Last week he asked you, as if asking about the weather, how many veronal tablets a man would need "not to wake up". You didn't answer. Then you wrote him a fresh prescription anyway: a sealed bottle of twenty. You told yourself he wouldn't.

Your clinic in Vienna is failing too. A month ago Helena Brandl brought you five thousand crowns and a certificate declaring Anton of unsound mind. You took the money. You haven't signed. The certificate is in your bag.

Tonight you knelt beside Anton in the snow. No wound, no bruise, no sign of a fall or a struggle. Cold doesn't kill a man that quickly unless he's already asleep.

Play Greta dry and exact. Something about the coat bothers you: he buttoned it wrong, like a child dressed in the dark.`,
      secrets: [
        { id: 'feldmann-money', text: `You took five thousand crowns from Helena to certify Anton insane. The certificate sits unsigned in your bag.`, weight: 3 },
        { id: 'feldmann-bottle', text: `You gave Anton a full bottle of veronal last week, after he asked how many would kill him.`, weight: 2 },
      ],
      goals: [
        { id: 'feldmann-cup', text: `Work out how Anton was made to sleep, and whose doing it was.`, points: 3 },
        { id: 'feldmann-suicide', text: `Get the group to agree that Anton did not take his own life.`, points: 2 },
        { id: 'feldmann-helena', text: `Get Helena to promise, privately, never to mention the envelope.`, points: 1 },
      ],
      knows: [
        `Anton's heart would have killed him within six months. He knew.`,
        `Kneeling by the body: no wound, no bruise, no struggle. He lay down calmly. Something made him sleep.`,
        `Helena Brandl takes her veronal as powders in water.`,
      ],
    },
    {
      id: 'benedikt',
      name: 'Father Benedikt Ort',
      role: 'Parish priest of Kamenná, chaplain at the camp in 1912',
      pronouns: 'he/him',
      core: false,
      costume: `A black cassock, a heavy wool cloak, a breviary, a rosary wound round one hand.`,
      publicBio: `Father Benedikt is fifty-two. In 1912 he was the young chaplain at the Black Saddle camp, and in the spring he buried the thirteen men they dug out. He is parish priest of Kamenná now, and he will bless the stone tomorrow.`,
      backstory: `On the night before the avalanche, Matěj Havran came to your hut with snow in his beard. The slope was loaded, he said, and the engineers wouldn't listen. Should he take the men off the work? You were twenty-seven and you believed in order. You told him to trust his superiors and say his prayers. At the inquiry you called it an act of God.

In Advent, Anton Brandl told you he would tell the truth at the stone and wanted you beside him. Tonight at half past eleven you went to his compartment and begged him to keep silent. "You'll damn the living to comfort the dead." You raised your voice.

In June 1912 you baptised a girl called Ludmila Havran, and saw the strawberry mark behind her left ear. The typist has it. She is in this car, calling herself Novak.

Play Benedikt gentle and evasive: a good man with one terrible sentence on his conscience.`,
      secrets: [
        { id: 'benedikt-havran', text: `In 1912 Havran asked you whether to take the men off the slope. You told him to obey.`, weight: 3 },
        { id: 'benedikt-night', text: `At half past eleven tonight you begged Anton not to confess, and raised your voice.`, weight: 2 },
        { id: 'benedikt-lida', text: `You know who Lida Novak really is.`, weight: 1 },
      ],
      goals: [
        { id: 'benedikt-named', text: `Find out whether Anton's speech was going to name you.`, points: 2 },
        { id: 'benedikt-lida-goal', text: `Get Lida to tell you, privately, why she has come.`, points: 1 },
        { id: 'benedikt-out', text: `Find out who else was out of their compartment after one o'clock.`, points: 2 },
      ],
      knows: [
        `The conductor passed your door towards the rear at about half past one, and came back about ten minutes later. Just after, from your door at the front of the car, you saw someone at the far end crouched by the open stove. The lamps down there had guttered; you saw only a shape in the glow.`,
        `The night before the avalanche Havran told you: "It isn't safe, Father. I've asked one of the lads to come up with me at first light."`,
        `Lida Novak is Ludmila Havran, whom you baptised.`,
      ],
    },
    {
      id: 'mira',
      name: 'Mira Sokol',
      role: 'A photographer-reporter for a Prague picture weekly',
      pronouns: 'she/her',
      core: false,
      costume: `Trousers, a man's overcoat, a beret, a folding plate camera on a strap, a notebook.`,
      publicBio: `Mira is twenty-nine and takes pictures for the Prague Pictorial. She is covering the anniversary, and her editor wants Viktor Hanus on the cover. After the snow stopped, she sat at her window with her camera, hoping to catch the light in the trees.`,
      backstory: `Your editor wants a hero on the cover, and the Directorate paid for your ticket. You want more than a hero. At half past ten, while Anton Brandl was smoking in the dining car, you slipped into his compartment and read the first page of his speech in his briefcase. Then you got out.

At half past eleven, passing his door, you heard the priest inside, his voice raised: "You'll damn the living to comfort the dead."

At nearly half past one you were at your window, camera on the sill, hoping for the Lampman. A figure with a lamp walked out from the back of the car towards the light at the trees, slow as a sleepwalker. Your flash bulb didn't fire in the cold, so you held the shutter open for a long exposure. The figure lay down. You told yourself it was a ghost, because a ghost makes a better picture than a man. You got into bed with your coat on.

You carry a developing tank and chemicals. You haven't dared use them yet.

Play Mira bright and nosy. She asks questions so that nobody asks her any.`,
      secrets: [
        { id: 'mira-briefcase', text: `You sneaked into Anton's compartment at half past ten and read his speech.`, weight: 3 },
        { id: 'mira-watched', text: `You watched a man walk out to his death and did nothing.`, weight: 2 },
      ],
      goals: [
        { id: 'mira-name', text: `Find out what Anton was going to say at the stone, and about whom.`, points: 3 },
        { id: 'mira-record', text: `Get Viktor Hanus to describe, in his own words, the morning of 9 January 1912.`, points: 2 },
        { id: 'mira-copy', text: `Find out whether anyone else read the speech before it vanished.`, points: 1 },
      ],
      knows: [
        `The first page of Anton's speech: "Tomorrow I will say aloud what I did, what our chaplain told Havran, and what was done that morning by a man who has kept quiet ever since."`,
        `At half past eleven the priest was in Anton's compartment, shouting.`,
      ],
    },
    {
      id: 'varga',
      name: 'Agnes Varga',
      role: 'The sculptor who carved the memorial',
      pronouns: 'she/her',
      core: false,
      costume: `A clay-stained smock under a sheepskin coat, a headscarf, heavy boots.`,
      publicBio: `Agnes is thirty-eight, a sculptor from Bratislava. She carved the memorial: the foreman Havran in stone, holding up his lamp, with the names of the dead below. It went up on the rise above the cutting in December and waits under a tarpaulin for tomorrow.`,
      backstory: `The memorial is the best thing you have ever made, and you have been paid for half of it.

In December Anton Brandl came to your studio with cash and asked you to cut one more line under the names: He went up alone. A week later the Directorate wired you: No alterations to the approved text. You took Brandl's money anyway, went up the Saddle on skis in the new year, cut the line by lantern light, and laced the tarpaulin back over it.

Then Helena Brandl paid you three thousand crowns to refuse her husband. You took that too, and didn't tell her it was already done.

You believe in stone. Tonight a light kept pace with the train for an hour, through forest with no road in it.

Play Agnes blunt and practical, with a bad conscience about money.`,
      secrets: [
        { id: 'varga-money', text: `You took money from Anton to cut a new line into the stone, and money from Helena to refuse him.`, weight: 3 },
        { id: 'varga-carved', text: `You cut the line in secret, against a Directorate telegram forbidding it.`, weight: 2 },
      ],
      goals: [
        { id: 'varga-unveil', text: `Get Viktor Hanus to promise the stone will be unveiled exactly as it now stands.`, points: 2 },
        { id: 'varga-why', text: `Find out who at the Directorate sent that telegram, and why one line mattered.`, points: 2 },
        { id: 'varga-paid', text: `Find out who will pay what Anton still owed you.`, points: 1 },
      ],
      knows: [
        `Everyone in Kamenná knows the conductor on the night express drops parcels at the Saddle.`,
        `There is no road in the forest along the line below the Saddle. Nothing on a sledge could have kept pace with the train.`,
      ],
    },
  ],

  acts: [
    {
      title: 'One Line of Footprints',
      narration: `At twenty to three the conductor knocked on Anton Brandl's door to offer him a blanket. The compartment was empty and cold, and the blind was up. Out in the moonlight, forty paces from the train, an old brass lamp was burning on the snow.

Beside it lay Anton Brandl, in his overcoat and pyjamas, on his back, as if he had lain down to look at the stars. He was dead. There was frost in his eyebrows.

One line of bootprints runs from the rear steps of this car to where he lies. None come back. At the edge of the trees beyond him, the light that waited there all night has gone out.

In his coat pocket was a note in pencilled capitals, signed with a small drawing of a lamp.

The driver says the snowplough cannot reach us before first light. Until then, nobody leaves the car.`,
      hostNotes: `Turn the lights down before you start. Read slowly. Pause after "as if he had lain down to look at the stars", and again before the last sentence.`,
      directions: [
        { to: 'hanus', text: `Be the steady one: comfort Helena, keep people calm, say the body must stay where it lies for the police. Mention, as if it pains you, that Anton had been getting anonymous letters signed with a lamp. Don't name anyone yet.` },
        { to: 'klara', text: `When anyone asks, say you and Viktor slept through until the shouting. Hold to it for now.` },
        { to: 'felix', text: `Everyone saw you and your father at dinner. Don't hide it: be angry and grieving at once. Ask, loudly, who gets the money now. Keep the pantry to yourself for now; if the conductor presses you about the rum, admit the rum and nothing else.` },
        { to: 'helena', text: `Dry eyes. Tell people Anton hadn't been himself for months: the letters, the ghosts, the giving away. It's the story you need.` },
        { to: 'lida', text: `Say as little as you can. You know the note isn't yours, but saying so means saying what is. When anyone mentions the letters, answer with a question.` },
        { to: 'kroupa', text: `Swear you never went outside all night. If anyone asks about the light, tell them what the old men of the Saddle say.` },
        { to: 'feldmann', text: `Tell people what you found at the body: no wound, no struggle. Keep the word veronal to yourself for now.` },
        { to: 'benedikt', text: `Begin by saying a short prayer for Anton aloud. Then find out, without asking directly, who heard voices in his compartment before midnight.` },
        { to: 'mira', text: `Go round with your notebook asking everyone where they were at half past one. Don't say what you saw.` },
        { to: 'varga', text: `Insist it was an accident: a sick old man, a walk in the snow. Ghosts are for peasants. Keep the words you cut into the stone to yourself until someone sees them.` },
      ],
    },
    {
      title: 'The Silver Cup',
      narration: `Four o'clock. The stove ticks. Frost ferns have grown on the inside of the glass, and the lamps at the rear of the car keep guttering, though nobody can find the draught.

Anton Brandl's compartment has been searched. His bed was turned down. He had not got into it. His briefcase lay open on the berth, and the speech he meant to give tomorrow is gone.

His silver cup stood on the washstand, a skin of milk dried round the rim. At the bottom is a grey sludge, bitter on the tongue.

Out past the body, at the edge of the trees, the snow is trampled, and softened like the rest. Two ski tracks run away uphill into the forest. They are soft and half filled, like the older bootprints beside his.`,
      hostNotes: `Let the first two sentences sit. If you have a candle, let it gutter. Read the line about the cup slowly.`,
      directions: [
        { to: 'hanus', text: `The conductor went out at twenty to one and came in at ten to, snow to his knees. Use it, but say the cold from the rear door woke you and you looked out; don't say for how long. If anyone asks to see your veronal, say it's in your waistcoat on the hook and you'll show them later. If the typist's name comes up, remind people she was born in Kamenná.` },
        { to: 'klara', text: `Felix has just whispered to you that he bought an insurance coupon on his father and tore it up. If anyone accuses him, defend him without showing how well you know him.` },
        { to: 'felix', text: `Now you know what was in the cup. Tell people what you saw at the pantry, all of it. It costs you the rum, but it puts Helena beside the cup.` },
        { to: 'helena', text: `You've seen inside the typist's case. Decide when to use it. If the pantry comes up, admit the hot water: you take powders and everyone knows it.` },
        { to: 'lida', text: `If anyone says your real name, don't deny it. Say who your father was, and that you came to hear the truth, not to stop it.` },
        { to: 'kroupa', text: `Decide who to tell about the coupon. If anyone mentions the old tracks to the trees, say the Lampman walks there.` },
        { to: 'feldmann', text: `Tell one person, privately, that you gave Anton that sealed bottle last week, and what he'd asked you first. Ask them to keep it quiet.` },
        { to: 'benedikt', text: `Someone may know you argued with Anton tonight. If asked, admit you went to talk to him, but not what about.` },
        { to: 'mira', text: `Tell one person, privately, that you read the first page of Anton's speech. Choose carefully.` },
        { to: 'varga', text: `Find out whether Helena knows the stone was changed. If anyone mentions the Directorate, ask Viktor Hanus why one line of an inscription mattered to it.` },
      ],
    },
    {
      title: 'The Snow Book',
      narration: `Five o'clock. The moon is low, and the cold has got into everything.

The conductor carried Anton Brandl's brass lamp in from the snow to put it back in its case. It went out the moment it crossed the step. Under the felt lining of the case was a small book bound in oilcloth.

The driver climbed the rise above the cutting with a lamp, to see if the line could be dug from above. The wind has torn the tarpaulin off the memorial stone. The foreman holds up his lamp, carved, unlit. Under the names of the dead, someone has cut a new line. It reads: He went up alone.

Back from the rise, the driver mentions, as if it were nothing, what he saw from his cab at half past one.

At the edge of the trees, the light is back. Nobody goes to look.`,
      hostNotes: `Read the inscription slowly and flatly. Leave a long silence after "the light is back" before the last four words. Tell the players this is the last act before accusations.`,
      directions: [
        { to: 'hanus', text: `The doorway: Felix's gown is dark, and so is the conductor's greatcoat. The pillbox: Klára left your compartment unlocked for an hour, and anyone could have come in; let that land on her. The snow book: J.K. was a navvy, and so was the conductor. Ask him his initials.` },
        { to: 'klara', text: `You can't un-count those tablets. Your word on where Felix was counts most, because saying it ends Viktor's alibi. Decide who you're protecting.` },
        { to: 'felix', text: `The driver's doorway puts you in the frame. Klára can clear you, and you can clear her. Decide whether to ask her.` },
        { to: 'helena', text: `If cornered, admit the certificate and the money: you wanted Anton quiet and alive in a sanatorium, not dead in the snow. Explain the dose question.` },
        { to: 'lida', text: `Own the letters: say you wrote all forty and why. Then ask who J.K. was, and who was sent up the slope after your father came down.` },
        { to: 'kroupa', text: `The snow book says J.K., and you can't prove where you were after half past one. Confess the parcels if you must, to explain the old tracks. Decide whether to tell them about the morning of the ninth. Ask Lida first, if you can.` },
        { to: 'feldmann', text: `You looked at the sludge in the cup again: chalky flakes of tablet coating. It was tablets, not powder. Ask the people who take veronal to show you what they have left.` },
        { to: 'benedikt', text: `Tell what you saw at the stove. If anyone says a cassock looks like a gown at that distance, tell them you were praying at your door at the front all that hour. If the snow book comes up, say plainly what you told Havran in 1912.` },
        { to: 'mira', text: `You developed your plate in the dark lavatory. It shows the black trees and a trail of lamplight walking out across the snow. Where the light at the trees was, there is nothing on the plate. Tell people, and admit you watched.` },
        { to: 'varga', text: `Tell them you cut the new line, and that the Directorate forbade it. Ask who at the Directorate signed that telegram.` },
      ],
    },
  ],

  clues: [
    // ───────── opening briefing ─────────
    {
      id: 'legend',
      act: 0,
      to: 'public',
      pointsTo: [],
      text: `The conductor's story, as he told it in the corridor after dinner: when a train stops on the Black Saddle in snow, the foreman Matěj Havran comes down out of the trees with his lamp. He walks the length of the train and counts the lit windows. He is still counting his men. If you hear him tapping, keep your blind down.`,
    },
    {
      id: 'programme',
      act: 0,
      to: 'public',
      pointsTo: [],
      text: `Tomorrow, 9 January, at four o'clock, at the memorial stone below the Black Saddle tunnel: a blessing by the parish priest of Kamenná; an address by Deputy Director Viktor Hanus; words of remembrance by Engineer Anton Brandl. At ten past four, the minute the snow came down in 1912, a minute's silence.`,
    },
    {
      id: 'layout',
      act: 0,
      to: 'public',
      pointsTo: [],
      text: `The sleeping car, from the rear: the rear door and steps, the conductor's seat, the stove, the pantry, and the only working lavatory (the front one froze at midnight). Then the compartments in a row: Lida Novak, Anton Brandl, Felix Brandl, Viktor and Klára Hanus, Helena Brandl, and the rest of the party up towards the dining car. Every compartment window faces the forest.`,
    },

    // ───────── act 1 ─────────
    {
      id: 'tracks',
      act: 1,
      to: 'public',
      pointsTo: [],
      text: `Anton Brandl's bootprints go from the rear steps to his body, sharp-edged in the snow that stopped falling at one. Beside them runs an older line of prints, soft and half filled, out to the trees and back again.`,
    },
    {
      id: 'note',
      act: 1,
      to: 'public',
      pointsTo: [],
      text: `The note from Anton Brandl's pocket, in pencilled capitals, damp from the snow: HE IS STILL COUNTING. COME TO THE LIGHT AT THE TREES AT HALF PAST ONE, ALONE, AND I WILL TELL YOU WHO I AM. Under it, instead of a name, a small drawing of a lamp.`,
    },
    {
      id: 'alarm',
      act: 1,
      to: 'public',
      pointsTo: [],
      text: `When the alarm went up at twenty to three, the car came out into the corridor. Felix Brandl was in a long navy dressing gown, Viktor Hanus in a long black one. Klára Hanus had her fur on, Helena Brandl was fully dressed, Lida Novak wore her coat, and the conductor was in his long uniform greatcoat.`,
    },
    {
      id: 'rum',
      act: 1,
      to: 'kroupa',
      pointsTo: ['felix'],
      text: `At a quarter to three, when you knocked on Felix Brandl's door with the news, he opened it smelling of your rum and kept the door half shut behind him. Something on the floor of his compartment clinked against his foot.`,
    },
    {
      id: 'lantern',
      act: 1,
      to: 'varga',
      fallback: 'hanus',
      pointsTo: ['kroupa'],
      text: `At about twenty to one, with snow still falling, a lantern went from the rear steps of this car out towards the trees, carried by someone in a peaked cap. About ten minutes later it came back.`,
    },
    {
      id: 'reference',
      act: 1,
      to: 'helena',
      pointsTo: ['lida'],
      text: `The little lamp on the note: you've seen it before. In October Anton read you a dozen anonymous letters, typed, posted at Kamenná, each signed with that lamp. And the typist he hired that month came with a reference from the schoolmaster at Kamenná.`,
    },

    // ───────── act 2 ─────────
    {
      id: 'cup',
      act: 2,
      to: 'public',
      key: true,
      pointsTo: ['helena', 'hanus', 'felix', 'kroupa'],
      text: `The sludge in Anton Brandl's silver cup is veronal: a heavy dose, seven or eight tablets' worth, stirred into his milk and rum. His own bottle is sealed and full. At dinner three people talked about veronal: Helena; Viktor Hanus, who joked that he and veronal had been married longer than he and Klára had; and Felix, who'd brought a box. The conductor keeps a tin in his pantry medicine chest.`,
    },
    {
      id: 'diary',
      act: 2,
      to: 'lida',
      key: true,
      pointsTo: ['helena', 'hanus', 'felix'],
      text: `The conductor found Anton's pocket diary in his overcoat and gave it to you, his typist, to keep with his papers. He never let you read this one. 14 October: "Read the Lampman letters at dinner. Felix laughed. Helena wants them burned. Viktor will trace them. Klára was in Brno. Nobody else must see them."`,
    },
    {
      id: 'letters',
      act: 2,
      to: 'public',
      pointsTo: ['lida'],
      text: `The briefcase also holds a bundle of about forty letters, tied with string. They are typed. Every envelope is postmarked Kamenná, the village below the Saddle. Every letter ends with the same line, and a small drawn lamp: He is still one short. The earliest is from 1929.`,
    },
    {
      id: 'coupon',
      act: 2,
      to: 'kroupa',
      pointsTo: ['felix'],
      text: `Emptying the lavatory bin, you found torn pieces of a railway accident insurance coupon and fitted them together on the pantry shelf. Bought at Prague Main Station at 18:52 tonight: thirty thousand crowns if Anton Brandl dies by accident on this journey, payable to F. Brandl. It had been torn into eight pieces.`,
    },
    {
      id: 'typewriter-case',
      act: 2,
      to: 'helena',
      pointsTo: ['lida'],
      text: `While the typist was out of her compartment, you looked in her typewriter case. Under the ribbon tins: a photograph of a big man holding up a railway lamp, written on the back "Tatínek, 1911", which means Daddy. And a baptism card: Ludmila Havran, born 14 June 1912, Kamenná.`,
    },
    {
      id: 'dose',
      act: 2,
      to: 'feldmann',
      fallback: 'felix',
      pointsTo: ['helena'],
      text: `At dinner, under the general talk, Helena Brandl asked how many veronal tablets would be dangerous for a man with Anton's heart. The answer was: more than five. She didn't ask anything else all evening.`,
    },

    // ───────── act 3 ─────────
    {
      id: 'snow-book',
      act: 3,
      to: 'public',
      key: true,
      pointsTo: ['hanus', 'kroupa'],
      text: `The book in the lamp case: SNOW BOOK, BLACK SADDLE WORKS, 1911–12. The last entry left, 8 January 1912, in the foreman's hand: "Cornice loaded. Not safe. Someone must go up with me at first light and measure. J.K. says he will come. M. Havran." The 9 January leaf has been cut out. In the margin, in Anton's pencil: "The ninth goes with my speech. He will hear it read."`,
    },
    {
      id: 'pillbox',
      act: 3,
      to: 'klara',
      key: true,
      pointsTo: ['hanus'],
      text: `Viktor keeps his veronal in a silver pillbox in his waistcoat. At twenty to twelve you watched him take his nightly tablet and snap it shut. Eleven left; you counted, the way you always do. Just now, while his waistcoat hung on the hook and he was out in the corridor, you opened it. Four.`,
    },
    {
      id: 'driver',
      act: 3,
      to: 'public',
      pointsTo: ['hanus', 'felix', 'kroupa', 'benedikt'],
      text: `The driver's account: at about half past one he leaned out of his cab to look back along the train. Far back, the rear door of this car stood open and lit. Someone stood in it, a man by the shape of him, in something long and dark, a gown or a greatcoat; at that distance he couldn't tell which. They watched. They did not follow. Then the door shut.`,
    },
    {
      id: 'pillbox-warning',
      act: 3,
      to: 'hanus',
      pointsTo: ['klara'],
      text: `Your pillbox is in the wrong pocket of the waistcoat you left on the hook. Someone has had it out. Klára has been watching you since she came back from the corridor.`,
    },
  ],

  solution: {
    killer: 'hanus',
    how: `While the conductor was outside, Viktor Hanus crushed seven veronal tablets from his own pillbox into Anton Brandl's silver cup. He slid a note under Brandl's door, signed with the lamp from the anonymous letters, luring him to the light at the trees at half past one. Then he held the rear door open and watched the drugged man walk out, lie down in the snow and die of cold. He burned the speech, and the snow book leaf pinned to it, in the stove.`,
    why: `In 1912, as Brandl's assistant, Hanus was sent up to check the slope and wrote "stable" in the snow book without climbing. The avalanche killed fourteen men. Brandl had covered for him for twenty-five years, and tomorrow at the stone he meant to name him.`,
    reveal: [
      `Anton Brandl did walk out alone. But he walked out drugged, and he was sent. His cup held seven or eight crushed veronal tablets, and his own bottle was still sealed.`,
      `From twenty to one until ten to one the cup stood alone on the tray, while Josef Kroupa took saccharin out to a boy on skis: the older tracks. Viktor Hanus drugged it, then hid in the lavatory while Helena used the urn; Felix, waiting to steal the rum, saw him come out. Helena had asked about doses only because she feared Anton would turn his new bottle on himself.`,
      `The note borrowed the lamp from the letters and the words from the conductor's ghost story. Lida Havran wrote all forty letters, and every one ended He is still one short. Anton's diary shows only Helena, Felix and Viktor had been shown the lamp.`,
      `The driver saw something long and dark in the rear doorway at half past one. Felix was with Klára from five past one until ten to two. The conductor came back to bank the stove only after the door had shut. Viktor Hanus's pillbox held eleven tablets at twenty to midnight and four by morning.`,
      `Hanus held the door and watched Brandl lie down. He did not follow. Then he burned the speech in the stove. Pinned to its last page was the leaf Anton had cut from the snow book. He never knew the book itself was in the lamp case.`,
      `Why: on the morning of 9 January 1912, Havran came down shouting that the slope was loaded, and Brandl sent his young assistant up to check. Hanus never climbed. He wrote stable, and fourteen men died. Josef Kroupa, J.K., had failed Havran too, and kept quiet for twenty-five years, which is why the snow book frightened him.`,
      `Everyone else was hiding something smaller. Lida came to hear the truth, not to stop it. Felix tore up his coupon. Helena wanted her husband in a sanatorium, not in the snow. Anton paid for the new line on the stone, He went up alone, in December.`,
      `Pavel, the boy on skis, was home in Kamenná before one o'clock. Nobody can say whose light Anton walked towards. When the plough came at first light it was still there, a little higher up the slope; two of the crew climbed to it and found nothing, and no tracks but their own.`,
    ],
  },

  detectiveRole: {
    name: 'The Fireman',
    brief: `You are the fireman from the engine. You came back to the sleeping car to get warm and have been told to stay put. At twenty past twelve you walked once down this side of the train, tapping each wheel with your hammer to listen for cracks: that was the tapping people heard. You have no secrets and no goals but one: find out who killed Anton Brandl. Ask anyone anything. They have to answer you. They don't have to tell the truth.`,
  },
};

export default story;

/*
Changes in round 2
- Act 3 pile-on: the burnt speech page and the copying-pencil clue are gone. Act 3 now has two key clues: the snow book
  (motive; points to both Hanus and Kroupa) and the pillbox (the only clue that points at Hanus alone). The doorway is
  now the driver's public statement ("a long dark dressing gown"), which fits Hanus's black gown or Felix's dark red
  one (the gowns are set up in the public act 1 `alarm` clue). Only Klára can clear Felix, and doing so breaks Hanus's
  alibi. Kroupa stays a live suspect into the accusation through the snow book.
- Motive: Kroupa now has a weight-3 1912 secret (he promised to climb with Havran at dawn, ran off on an errand, and
  told the inquiry nothing). Lida's knows ("one navvy... never said so") and Felix's knows (the speech would name "a
  man who was there that morning and has kept quiet ever since") make the truth a threat to Kroupa as well as Hanus.
  Hanus's public bio is softened: he was "one of the young engineers" and is no longer "the hero of the avalanche".
  Klára's alibi is out of her public bio and into her act 1 direction.
- Originality: there is no paper raked from the fire. The solving document is the 1912 snow book, hidden in Brandl's
  lamp case, with the 9 January leaf cut out. The dressing-gown figure is now a doorway seen by the engine driver, not
  a corridor sighting. The conductor's alibi moved to the dining car. The cast's ties to the old tragedy now split
  across Kroupa and Hanus instead of a single conductor with a stake.
- Remembered clues: `one-short` is now in Lida's starting knows, as a dilemma (proving the note isn't hers means
  confessing the letters); the people who saw the letters come from a new act 2 discovery (Brandl's diary, which names
  Helena, Felix and Viktor). `kamenna` moved to Hanus's knows. The `stove` sighting moved, blurred, into Benedikt's
  knows. Mira's doorway was replaced by a new act 3 discovery: her developed plate shows no light at the trees. The
  pantry sighting is now in Felix's starting knows, with an act 2 direction to tell it.
- The light: Pavel took the parcel and left at once; his ski tracks are softened, so he was gone before one. The light
  that waited from one to half past one, and drew Anton out, has no maker. The act 2 line "Someone was out there..." is
  cut, and the reveal no longer explains the ghost away.
- Contradictions fixed:
  - The certificate is in the doctor's bag, and Helena's backstory explains her dose question.
  - Benedikt's visit moved to half past eleven.
  - Klára smells burnt paper along the whole corridor instead of passing the stove.
  - Hanus's pillbox cover is now "Klára left the compartment unlocked".
  - Mira's flash didn't fire.
  - Kroupa swears he never went outside, and his alibi is the dining car.
  - The driver reads the inscription with a lamp.
  - The reveal says Anton paid for the new line.
  - Feldmann's act 2 direction is now something only she knows.
- Goals:
  - Klára's platform goal became "what Viktor did last night", and her pillbox has an act 3 direction to decide.
  - The `lantern` fallback is now Hanus.
  - Hanus's backstory says he had the telegram sent, so Varga's goal can be worked.
  - Lida's and Mira's speech lines name the chaplain, so Benedikt's goal can be worked.
  - Lida's truth goal now needs someone's admission.
  - Helena knows she bribed the doctor and the sculptor.
  - Lida saw Klára slip into Felix's compartment.
  - Mira heard the priest at half past eleven.
- Length and style: killerTruth is a timeline. The Kroupa and Lida backstories are trimmed. The corny-line rewrites
  are applied, including the "eyes" recognition, Helena's hat, Greta's coat, Mira's ghost and the narration lines.
*/

/*
Changes in round 3
- The act 3 public clues no longer overlap on the killer alone:
  - The driver's figure is now "something long and dark, a gown or a greatcoat". The conductor wears a long greatcoat
    (in his costume and in the `alarm` clue).
  - Kroupa now has an alibi gap: after half past one he went back alone to bank the stove.
  - The snow book now reads "J.K. says he will come", so it points at Kroupa as hard as at Hanus.
  - The `cup` clue now includes the conductor's medicine-chest tin of veronal.
  - `diary` (who was shown the letters) is now a private clue to Lida instead of public.
  - So the public act 3 overlap is Hanus or Kroupa. The decision rests on private material shared at a cost: Klára's
    pillbox, Felix's lavatory sighting, Lida's diary, and Kroupa's confession.
- Pointing: the inscription is now "He went up alone." Varga knows what she carved, and has an act 1 direction to
  keep it to herself. Feldmann's and Varga's act 3 directions no longer point at Hanus. Feldmann now has the
  tablets-not-powder detail and asks every veronal user to show their supply. Klára's "only you" line is reworded so
  it is true. Benedikt's act 3 direction rules out his cassock.
- Pantry: Felix sees Helena stand by the tray, then Viktor come out of the lavatory, which reads innocently. His act 1
  direction tells him to hold the sighting.
- Act 2: `cup` gives the dose, not the form. "Powders" is out of Helena's public bio. Felix's box is three short.
- `letters` now prints "He is still one short".
- Hanus knows a navvy backed out, but not which one; his act 3 direction uses "J.K.". He now got Lida a railway pass
  instead of countersigning her employment card.
- Remembered items fixed: Klára's coupon whisper is now "has just whispered". Hanus's sight of the conductor going out
  is now in his killerTruth, with a cover story ("the cold woke me"). The driver mentions the doorway "as if it were
  nothing" on his return from the rise.
- Felix hears a man's voice at half past eleven, which corroborates Benedikt at 8 players. Helena knows the will is
  unchanged, so Felix's will goal can be answered. Benedikt's knows now carry Havran's "one of the lads".
- Small fixes:
  - Pillbox and waistcoat are consistent ("waistcoat hung on the hook").
  - "The last entry left".
  - The trampled snow is "softened like the rest".
  - "Already stiff" is now "frost in his eyebrows".
  - The pillbox clue's pointsTo is Hanus only.
- Lines: the stage cue is dropped; the three "...underneath" endings, Varga's ghost line, Kroupa's "crossed yourself"
  line, Pavel's "kettle" line and "nearly half past one" are rewritten; "Other papers were left behind" is cut;
  "They watched. They did not follow." is restored (driver clue, reveal). Felix's gown is now navy.
*/

/*
Changes after round 3
- The driver's figure is now "a man by the shape of him", which rules Helena out of the doorway.
- Klára now knows Viktor got up "for the lavatory" at about twenty to one and was gone a while.
- killerTruth adds a 1:30 step: Hanus took the speech from the briefcase and waited in his compartment while the
  conductor banked the stove. It is now about 180 words.
- Benedikt knows the conductor passed his door towards the rear at about half past one and came back ten minutes
  later, just before the shape appeared at the stove.
- The `lantern` text is neutral, so it reads correctly for Varga or for the Hanus fallback.
- Mira's bio now says she sat at her window "after the snow stopped".
- Reveal step 3 now says the note borrowed the lamp from the letters and the words from the conductor's ghost story.
- Hanus's act 2 direction now has him stall if asked to show his veronal.
- Small fixes:
  - The `cup` joke is reworded.
  - The diary entry notes "Klára was in Brno".
  - Surnames are consistently anglicised ("Ludmila Havran", not "Havranová").
  - Helena's urn time is now "about a quarter to one" everywhere.
- Line rewrites:
  - Greta's line about the cold.
  - Agnes's line about the stone and the light.
  - "Bitter on the tongue".
*/
