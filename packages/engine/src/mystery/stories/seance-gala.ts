import type { Story } from '../story';

const story: Story = {
  id: 'seance-gala',
  title: 'The Late Lady Greywether',
  tagline: `Two hundred guests, the most fashionable medium in Mayfair, and a dowager who wanted a word with her dead son. Six minutes of darkness later, she could ask him in person.`,
  tone: 'spooky-comedic',
  setting: `Greywether Hall, a grey stone house on the Marlborough Downs in Wiltshire, on the night of Saturday 30 October 1926, during the annual Gala in aid of the Retired Pit Ponies of the West Country. The house makes its own electricity, from an engine and a room of glass batteries in the cellar.`,
  minPlayers: 6,
  maxPlayers: 12,

  intro: `Every October the Dowager Lady Greywether opens Greywether Hall for the Gala in aid of the Retired Pit Ponies of the West Country. Two hundred guests, a dance band down from London, and in the stable yard eleven elderly ponies in rosettes who have no idea why they are famous.

This year there was a second attraction. Madame Sybil Lemaire, the most talked-about medium in Mayfair, would sit in the Long Library under test conditions set by Professor Neville Orme of Cambridge, who has exposed three mediums and means to make it four. The Dowager would try to speak to her son Lionel, killed at Passchendaele nine years ago this month.

At dinner she tapped her glass. "Before the night is out," she said, "my son will tell us something one of you has kept from me." Nobody finished their pudding.

At half past ten a circle of six joined hands around the library table by the light of one red lamp. They sang "Lead, Kindly Light", badly. Madame's spirit guide, a Phoenician sea captain, said good evening. Then the Dowager said, "Lionel, if you are with us, put out the light."

Three knocks sounded under the table. The house has a story about three knocks.

Every light in Greywether went out at once, at twenty-one minutes to eleven.`,

  victim: {
    name: 'Augusta, Dowager Lady Greywether',
    description: `Seventy-four. Widowed in 1912; her only son Lionel was killed in October 1917, aged twenty-four. She owns Greywether outright and has run it, the village and the pit-pony fund like a small, efficient empire. Every Thursday since 1919 she has received messages from Lionel through her companion's pencil. She is funny, exact and unforgiving, and she cannot abide being lied to.`,
  },

  characters: [
    // ───────────────────────── core ─────────────────────────
    {
      id: 'orme',
      name: 'Professor Neville Orme',
      role: `Cambridge physicist and scourge of mediums, tonight's scientific examiner`,
      pronouns: 'he/him',
      core: true,
      killer: true,
      costume: `White tie with a pair of old paste-diamond cufflinks, half-moon spectacles, an unlit pipe, and pockets full of string, tape and sealing wax.`,
      publicBio: `Fellow of St Botolph's College, Cambridge, and inventor of the Orme valve, which sits inside half the wireless sets in England. The New Year honours are expected to make him Sir Neville. His book The Mechanics of Mediumship ended three careers. The Dowager invited him to examine Madame Lemaire under test conditions, and he set every one of them himself.`,
      backstory: `You are fifty-four, a Fellow of the Royal Society, and in two months you will be Sir Neville. The Orme valve made you famous and comfortable. It was not your idea.

Lionel Greywether was your pupil at St Botolph's from 1911 to 1914, the best you ever had. He filled green notebooks with a valve that would oscillate on its own, and when he joined up he left them in your rooms for safekeeping. He was killed in 1917. In 1920 you published his valve as yours. Nobody asked. Nobody was left to ask.

When the Dowager invited you to examine her medium, you were flattered. At tea you asked to search Madame Lemaire's luggage, as you always do; she refused, as they always do. At a quarter past seven, while she was down in the library, you went into her room anyway. It is next door to yours. In her trunk was an envelope that someone had already opened and stuck down again, and inside it the Dowager's script. "Ask them about the green books." Then: "I shall say the name."

You had three hours, a mantelpiece you'd already looked at, and a trick you'd explained in print.

Play Orme as the calmest, most useful person in the house: the man who explains how every trick was done. You are very good at that. It is the one thing tonight you won't have to lie about.`,
      killerTruth: `What you did. When the lights went out you did the trick you have exposed a dozen times. You drew Mrs Spratling's hand and Bobbie's together on the tablecloth, so each believed she still held you. You stood, slipped behind Bobbie's chair to the mantelpiece and lifted Lionel's knife off its hooks. As the trumpet said "Mother", you struck once, at the base of the Dowager's skull. You wiped the hilt, went back the way you came and took their hands again. The lights came back four minutes late. You never touched the photograph. That frightens you most of all.

Your story. You held both neighbours' hands throughout; they'll say so. You never entered Madame's room. If Lionel's college comes up: hundreds of pupils; a pleasant boy, vaguely remembered.

Your levers. Madame was free in the dark. You can prove it, and it's true. The envelope was steamed before it reached Madame, so someone else in this house read that script. Dr Quaile was snoring three feet from you; never let on that you know. And Teddy needs money. Never accuse first. Explain.`,
      secrets: [
        { id: 'orme-killer', text: `You killed the Dowager with Lionel's trench knife during the darkness.`, weight: 3 },
        { id: 'orme-valve', text: `The Orme valve was Lionel Greywether's invention, taken from the green notebooks he left with you in 1914.`, weight: 3 },
        { id: 'orme-trunk', text: `You searched Madame Lemaire's trunk before dinner and read the Dowager's script.`, weight: 2 },
      ],
      goals: [
        { id: 'orme-scapegoat', text: `By the accusation, get at least two other people to say aloud that Madame Lemaire was free in the dark and could have done it.`, points: 3 },
        { id: 'orme-case', text: `Miss Pell has the key to the Dowager's writing case. Be the first person she shows its contents to, before the room sees them.`, points: 2 },
        { id: 'orme-demonstrate', text: `Show at least three people, with their own hands, how a medium frees a hand from a circle in the dark. You can't resist.`, points: 1 },
      ],
      knows: [
        `Madame Lemaire was born Edna Pratt in Walworth. Before the war she had a ventriloquist act on the halls, "Little Edna and Her Talking Parrot". In 1921 Brighton magistrates fined her for pretending to tell fortunes.`,
        `At a quarter to seven, from your bedroom door, you saw Miss Pell carry an envelope into Madame's room. When you opened it at a quarter past seven, the flap was wrinkled as if it had been held over steam, and the wax softened and pressed back. Somebody read it before Madame ever had it.`,
        `Teddy Lisle drank from a hip flask under the table all through dinner.`,
        `At tea Mrs Spratling cried at Lionel's photograph and told everyone within reach that she held his hand at the end.`,
      ],
    },
    {
      id: 'sybil',
      name: 'Madame Sybil Lemaire',
      role: `The most fashionable spirit medium in Mayfair`,
      pronouns: 'she/her',
      core: true,
      costume: `A beaded turban, jet beads to the waist, a great deal of black chiffon, and an expression of distant suffering.`,
      publicBio: `Madame Lemaire's sittings in Curzon Street have a three-month waiting list and two duchesses on it. Her spirit guide is Hamilcar, a Phoenician sea captain with strong opinions. She has never before agreed to test conditions. During the séance she sat tied to a chair inside a curtained cabinet in the window bay.`,
      backstory: `You were born Edna Pratt over a pie shop in Walworth. Before the war you were "Little Edna and Her Talking Parrot" on the halls, and you could throw your voice into a hatbox at forty feet. The parrot died in 1919. Grief was booming. You bought a turban.

You are a fraud, and a careful one. You keep a green notebook of everything you can learn about your sitters. Your secretary, Mr Carew, gathers most of it; he is your son Monty. You can slip a sealed cord in four seconds and get back into it in six.

And yet. Twice in seven years something has come through that you did not put there.

The Dowager booked you for the Gala in June. In September she came to Curzon Street again, alone, with fifty pounds and a plan. Her script reached you tonight in a sealed envelope: at her words the lights would go out, the trumpet would speak as Lionel, and she would do the rest. You arranged the darkness through Alfie, the second footman: three stamps on the floor and he would pull the main switch in the cellar for two minutes. Two pounds. The butler took one of them.

The lights were meant to come back at 10:41. They didn't. When they did, your client was dead, and you were the one person in the room known to cheat for a living.

Play her grand and mysterious, then let Edna out when cornered.`,
      secrets: [
        { id: 'sybil-fraud', text: `You are Edna Pratt from Walworth. In the dark you slipped your cords, raised the trumpet on a folding rod and spoke as Lionel yourself.`, weight: 3 },
        { id: 'sybil-switch', text: `The Dowager paid you fifty pounds to perform her script, and you paid the second footman to pull the main switch.`, weight: 2 },
        { id: 'sybil-book', text: `You keep a green notebook of private facts about your sitters, tonight's guests included.`, weight: 2 },
        { id: 'sybil-son', text: `Your secretary, Mr Carew, is your son.`, weight: 1 },
      ],
      goals: [
        { id: 'sybil-reputation', text: `Reach the accusation without anyone proving that you are a fraud.`, points: 3 },
        { id: 'sybil-reader', text: `Find out who else read the Dowager's script before the séance.`, points: 2 },
        { id: 'sybil-believer', text: `Get someone to say, in front of others, that something happened tonight that they cannot explain.`, points: 1 },
      ],
      knows: [
        `From your green notebook: Mrs Spratling tells every drawing room that she nursed Lionel Greywether at Étaples. Your notes say she spent the war running a tea canteen on Margate pier.`,
        `From your green notebook: Teddy Lisle owes four thousand pounds to a Salisbury bookmaker called Sid Lumb, who has given him until Christmas.`,
        `Miss Pell "takes down" Lionel's messages every Thursday in automatic writing. You know a professional when you see one.`,
        `Dr Quaile has come to your Curzon Street sittings every month for two years, in a veil, as "Mrs Smith", to speak to her late husband. She is pretending not to recognise you tonight.`,
      ],
    },
    {
      id: 'teddy',
      name: 'Teddy Lisle',
      role: `The Dowager's grandson and heir, a Bright Young Thing with an overdraft`,
      pronouns: 'he/him',
      core: true,
      costume: `White tie worn as if slept in, a silver hip flask, a gardenia going brown at the edges.`,
      publicBio: `Edward Lisle, twenty-seven, is the Dowager's only grandchild and heir to Greywether. He once drove a borrowed Bentley into the Serpentine for a bet, and won the bet. He sat at his grandmother's right hand in the circle tonight and held it.`,
      backstory: `Your mother, the Dowager's daughter, died in the influenza when you were twenty. Since then Grandmother has been your bank, your conscience and your weather. Uncle Lionel was your hero when you were small. He taught you to bowl and let you hold his knife. You were eighteen when he died.

You owe four thousand pounds to Sid Lumb, a Salisbury bookmaker with a kind voice and unkind friends. In March, desperate, you took Uncle Lionel's Military Cross out of its velvet frame above the library fireplace, pawned it in Salisbury for sixty pounds, and put a replica in its place. You meant to redeem it by now. You haven't. Every day the frame looks at you.

At dinner Grandmother said her son would tell everyone what one of them had kept from her. You went cold. In the hall afterwards she told you that after tonight you'd have nothing from her but her opinion.

In the dark you held Grandmother's hand in your left and Miss Pell's in your right. Early on you let go of Miss Pell for a few seconds to have a nip from your flask. You never let go of Grandmother.

Play Teddy as charming, frightened and drinking slightly faster than usual. He loved her. That's the trouble.`,
      secrets: [
        { id: 'teddy-medal', text: `You pawned Uncle Lionel's Military Cross in March. The one in the frame on the mantelpiece is a replica.`, weight: 3 },
        { id: 'teddy-debt', text: `You owe a bookmaker four thousand pounds and have until Christmas.`, weight: 2 },
        { id: 'teddy-flask', text: `In the dark you let go of Miss Pell's hand to drink from your flask.`, weight: 1 },
      ],
      goals: [
        { id: 'teddy-ious', text: `Sid Lumb says he has sold your IOUs on to someone. Find out who now owns your debts.`, points: 2 },
        { id: 'teddy-message', text: `Find out what Grandmother meant to announce tonight.`, points: 2 },
        { id: 'teddy-sixty', text: `Get someone to promise you sixty pounds before the night is out, without saying what it's for.`, points: 1 },
      ],
      knows: [
        `Mrs Spratling has been unaccountably kind to you all evening, and has asked twice whether you are "the marrying kind".`,
        `Bobbie slipped off to the gun-room telephone twice during the Gala and came back looking very pleased with herself.`,
        `This afternoon Crabbe stood looking at Uncle Lionel's medal frame for a long time, and then at you.`,
        `In September you asked Dr Quaile, as a joke, how long Grandmother might have. She did not laugh.`,
      ],
    },
    {
      id: 'bobbie',
      name: 'Bobbie Saltash',
      role: `A Bright Young Thing, Teddy's oldest friend and the life of every party`,
      pronouns: 'she/her',
      core: true,
      costume: `A silver beaded shift, a cigarette holder as long as a forearm, and a feather that keeps getting into people's drinks.`,
      publicBio: `The Honourable Roberta Saltash, twenty-four, whose father lost the family money at Monte Carlo with great style. She organised last summer's midnight treasure hunt through the Natural History Museum. She has known Teddy since they were both in sailor suits. She sat at the Dowager's left hand in the circle tonight.`,
      backstory: `Your father lost everything at Monte Carlo in 1922, and since then you have lived on charm, invitations and a secret. You are Lady Lark. Every Friday the Evening Clarion prints "Through the Keyhole", and all London reads it to find out what it did last week. Nobody knows Lady Lark is you except your editor and the people you pay: footmen, maids, a cloakroom attendant at the Savoy. At Greywether it's Alfie, the second footman, at five shillings a letter.

Last month Lady Lark wrote about "a certain Dowager who takes tea with the dead every Thursday, and pours for two". It was very funny. The Dowager did not think so. At dinner tonight she leaned across and said quietly, "I know who Lady Lark is, child. We shall discuss it tomorrow."

Your editor was paying twenty guineas for the séance. Now he'll want the murder.

In the dark you held the Dowager's hand in your right and the Professor's in your left. Someone passed behind your chair. Then her ladyship's hand clenched on yours.

Play Bobbie as quick, funny and always listening. You can't stop being a reporter, even now. Especially now.`,
      secrets: [
        { id: 'bobbie-lark', text: `You are Lady Lark of the Evening Clarion, and you mocked the Dowager's séances in print last month.`, weight: 3 },
        { id: 'bobbie-threat', text: `At dinner the Dowager told you she knew who Lady Lark was and would "discuss it tomorrow".`, weight: 2 },
        { id: 'bobbie-alfie', text: `Alfie the second footman is your paid informant.`, weight: 1 },
      ],
      goals: [
        { id: 'bobbie-why', text: `Find out, before the accusation, why the Dowager really held this séance.`, points: 2 },
        { id: 'bobbie-collect', text: `Collect three secrets from three different people tonight, for the column.`, points: 2 },
        { id: 'bobbie-teddy', text: `Get Teddy to tell you what he's so frightened of.`, points: 1 },
      ],
      knows: [
        `Your racing friends say Sid Lumb has been boasting that he sold a young gentleman's IOUs "to a lady, if you please". They also say the Vicar of Greywether owes Sid ninety pounds and has until Monday.`,
        `Mrs Spratling's diamond, the Spratling Yellow, is insured for more than Greywether Hall. Lady Lark has it on good authority.`,
        `Alfie told you last week that the Dowager spent much of August in the attic going through Lionel's things, and came down grey with attic dust, and laughing.`,
        `At the Gala tea Professor Orme told a circle of admirers that he has never once been fooled by a medium.`,
      ],
    },
    {
      id: 'maud',
      name: 'Maud Spratling',
      role: `Widow of the margarine king, and the Gala's most generous donor`,
      pronouns: 'she/her',
      core: true,
      costume: `Eau-de-nil satin, a tiara she bought from a Grand Duchess, and the Spratling Yellow, a diamond the size of a quail's egg.`,
      publicBio: `Mrs Maud Spratling is the widow of Albert Spratling of Spratling's Golden Spread. This year she gave two thousand pounds to the pit ponies, and the Dowager has been taking her about the county. She tells everyone, often, that she nursed Lionel Greywether in his last days at Étaples. She sat in the circle tonight with her back to Madame's cabinet.`,
      backstory: `You were born over a shop in Leeds and you married margarine. Albert left you everything, and you mean to spend it becoming somebody.

You never nursed Lionel Greywether. You spent the war running a tea canteen on Margate pier. In 1921 you read about Lionel in a nurse's memoir and simply took him: the field hospital, his last words ("Tell Mother I kept her scarf"), your cool hand on his brow. It has opened every door in Wiltshire. At tea yesterday the Dowager asked, too sweetly, which ward he'd been in. You said Ward Seven. You have no idea.

Your other project is Teddy. Through your solicitor you have quietly bought his debts from a bookmaker called Sid Lumb: four thousand pounds of them. You mean to tear them up on your wedding day. To Teddy. You are fifty-two and he is twenty-seven, and you have survived worse ideas.

At dinner, when the Dowager said her son would name what someone had kept from her, you nearly choked on a quail.

In the dark you held Miss Pell's hand on your left and the Professor's on your right, and never let go. His was surprisingly soft for a scientist.

Play Maud as generous, loud, sharp as a tack, and very easily wounded.`,
      secrets: [
        { id: 'maud-etaples', text: `You never nursed Lionel. You ran a tea canteen on Margate pier, and took his story from a book.`, weight: 3 },
        { id: 'maud-ious', text: `You secretly own Teddy's gambling debts and intend to marry him.`, weight: 2 },
      ],
      goals: [
        { id: 'maud-teddy', text: `Get Teddy to agree, in front of a witness, to dine with you in London next week.`, points: 2 },
        { id: 'maud-ward', text: `Find out what the Dowager had learned about your war, and whether it is written down anywhere.`, points: 2 },
        { id: 'maud-thanks', text: `Get at least two people to thank you aloud for your generosity to the ponies.`, points: 1 },
      ],
      knows: [
        `At half past six you saw Miss Pell come out of the still-room holding an envelope, with the kettle steaming on the hob behind her.`,
        `At nine o'clock you heard Bobbie on the gun-room telephone to London: "The séance, darling. Every word."`,
        `Madame Lemaire's secretary, Mr Carew, has her eyes exactly.`,
        `You wear your diamond on your right hand "so people can shake hands with it", and you would not take it off for the Professor's silly salver.`,
      ],
    },
    {
      id: 'winifred',
      name: 'Winifred Pell',
      role: `The Dowager's companion and secretary`,
      pronouns: 'she/her',
      core: true,
      costume: `Grey silk with a cardigan over it, spectacles on a chain, and a small key on a ribbon round the neck.`,
      publicBio: `Miss Winifred Pell, forty-four, a clergyman's daughter and once a governess, has been the Dowager's companion for eight years. Every Thursday since 1919 she has sat with a pencil and let Lionel write through her hand, in green exercise books the Dowager keeps by her bed. Everyone agrees she is a treasure. Nobody has ever asked what she thinks.`,
      backstory: `You came to Greywether in 1918 with one trunk and a reference. The Dowager was drowning. One Thursday, to comfort her, you let your pencil wander, and it wrote "Mother". She wept for an hour and raised your wages.

Lionel has written every Thursday since. Lionel is you. You know it, God knows it, and you have tried not to let it go to your head. But over the years Lionel has suggested a few things: that Miss Pell is underpaid; that Miss Pell should have the Lodge Cottage one day. Both happened. There are seven green exercise books by the Dowager's bed, in Lionel's voice and your handwriting.

Tonight a professional would speak for Lionel instead. At half past six the Dowager gave you a sealed envelope to take to Madame Lemaire. You held it over the still-room kettle, read it, folded it in half exactly as before and pressed the wax back down. "One of you has taken what was mine. Ask them about the green books." Your green books.

You hold the only other key to the Dowager's writing case. You have not opened it. Yet.

In the dark you held Teddy's hand and Mrs Spratling's, except for a few seconds early on that you would rather not discuss.

Play Winifred as mild, precise and furious underneath.`,
      secrets: [
        { id: 'winifred-lionel', text: `Lionel's Thursday messages are your own invention, and "Lionel" got you a pay rise and a cottage in the will.`, weight: 3 },
        { id: 'winifred-steamed', text: `You steamed open the Dowager's envelope and read the séance script before you delivered it.`, weight: 2 },
        { id: 'winifred-free', text: `For a few seconds early in the dark, neither of your hands was held.`, weight: 1 },
      ],
      goals: [
        { id: 'winifred-proof', text: `Reach the accusation without anyone proving that Lionel's Thursday messages were yours.`, points: 3 },
        { id: 'winifred-will', text: `Find out whether the Dowager meant to change her will.`, points: 2 },
        { id: 'winifred-medium', text: `Get Madame Lemaire to admit, in front of a witness, that she is a fraud.`, points: 1 },
      ],
      knows: [
        `You keep the only other key to the Dowager's writing case on a ribbon round your neck. Her ladyship's own key is on her chatelaine, locked in the library with her.`,
        `In August the Dowager wrote several letters she did not dictate to you. One was addressed to a hospital in France.`,
        `In September the Dowager and Crabbe had words about the cellar book. Crabbe said it was "away being rebound".`,
        `The house story about three knocks: they were heard under a table the night before old Lord Greywether drowned in 1912, and again the night before the telegram came about Lionel. The Dowager always said it was the plumbing.`,
        `At the Gala, Madame's secretary Mr Carew asked you about every guest in the house, very charmingly.`,
      ],
    },

    // ───────────────────────── optional (in the order they join) ─────────────────────────
    {
      id: 'crabbe',
      name: 'Crabbe',
      role: `Butler at Greywether for thirty-four years`,
      pronouns: 'he/him',
      core: false,
      costume: `Tailcoat, white gloves, and a face like a closed door.`,
      publicBio: `Horace Crabbe has been at Greywether since 1892 and butler since 1908. He knew Lionel from the cradle. During the séance he stood inside the library door, as the Professor required, and he has not sat down since.`,
      backstory: `You were a footman when Lionel was born. That year the late Lord laid down a pipe of port for the boy's twenty-first: seven hundred bottles. Lionel drank one glass of it in 1914 and went to France. You have been at it since the Armistice, a bottle a week, refilling the empties with cooking port and an honest face. There are eleven real ones left. The green leather cellar book says otherwise. In September her ladyship asked to see it. You said it was being rebound.

You also know things you wish you didn't. The Military Cross in the frame above the library fireplace is a replica. The ribbon is the wrong shade, and Mr Teddy has not met your eye since March. Madame Lemaire's people paid young Alfie to work the main switch tonight, and you took a pound of it for allowing it, because her ladyship had said "Give Madame whatever she asks." And her ladyship was not herself after August.

During the séance you stood inside the door in the dark and did not move. You heard everything and saw nothing.

Play Crabbe as unflappable, loyal past reason, and lying only about wine.`,
      secrets: [
        { id: 'crabbe-port', text: `You have drunk the port laid down for Lionel's twenty-first and falsified the cellar book.`, weight: 2 },
        { id: 'crabbe-pound', text: `You knew the darkness was arranged, and took a pound of the footman's bribe.`, weight: 2 },
        { id: 'crabbe-medal', text: `You know the Military Cross is a replica, and you have covered for Mr Teddy.`, weight: 1 },
      ],
      goals: [
        { id: 'crabbe-justice', text: `See her ladyship's killer named by the majority at the accusation.`, points: 3 },
        { id: 'crabbe-cellar', text: `Keep anyone from finding out what is, and isn't, in the Lionel port.`, points: 2 },
        { id: 'crabbe-teddy', text: `Protect Mr Teddy from his own foolishness: stop anyone exposing him if you can.`, points: 1 },
      ],
      knows: [
        `Mr Teddy's flask has a cap that squeaks. You have heard it in church.`,
        `The house story about three knocks: they came under a table the night before the old Lord drowned in 1912, and again the night before the telegram about Mr Lionel. You heard them both times. Tonight was the third.`,
        `At ten o'clock you carried the Gala cash box to the morning room for the Vicar: four hundred and twelve pounds, by his own count, written on the slip inside the lid.`,
        `Dr Quaile had three large brandies before the séance.`,
        `Miss Saltash telephoned London twice from the gun room, reversing the charges.`,
        `The second footman is walking out with her ladyship's maid, which is against the rules of this house.`,
      ],
    },
    {
      id: 'quaile',
      name: 'Dr Hester Quaile',
      role: `The village doctor, who refused to join the circle`,
      pronouns: 'she/her',
      core: false,
      costume: `A tweed evening jacket, if such a thing exists, a short pipe, and the doctor's bag she takes everywhere.`,
      publicBio: `Dr Hester Quaile has doctored Greywether village for twenty-five years and the Dowager for ten. She is famous for her pipe and for the word "Nonsense". She refused to sit in the circle and watched from the wing chair by the library fire, a few feet behind the Dowager's back. She examined the body.`,
      backstory: `You are the most sensible woman in Wiltshire. And once a month for two years you have taken the train to London, put on a veil and sat in Madame Lemaire's back parlour in Curzon Street as "Mrs Smith", waiting to hear from your late husband Gerald. Gerald has said some very comforting things. The part of you that went to medical school knows what that probably means. You go anyway.

Tonight you refused to sit in the circle because you could not bear Madame to recognise you, and because the Dowager's brandy is very good. You had three. When the lights went out you were watching. Then you weren't. You woke to a metal clatter in the dark, with no idea how long you'd been asleep, and you will not admit that to anyone.

When the lights came up you examined her ladyship. One blow, from behind and above, at the base of the skull, by someone standing. Death would have been immediate.

You sat closer to her than anyone. You know how that looks.

Play Quaile as brisk and certain, especially about things you are not certain about.`,
      secrets: [
        { id: 'quaile-smith', text: `You are "Mrs Smith", one of Madame Lemaire's most loyal clients.`, weight: 2 },
        { id: 'quaile-asleep', text: `You fell asleep in the wing chair and saw nothing of the murder.`, weight: 2 },
      ],
      goals: [
        { id: 'quaile-unrecognised', text: `Get through the night without Madame Lemaire revealing that she knows you.`, points: 2 },
        { id: 'quaile-real', text: `Find out for certain whether Madame Lemaire is a fraud. Part of you hopes she isn't.`, points: 2 },
        { id: 'quaile-moment', text: `Establish, from what people felt in the dark, the exact moment her ladyship died, and say it aloud to the room.`, points: 1 },
      ],
      knows: [
        `In September Teddy asked you, laughing, how long his grandmother might have. You did not laugh.`,
        `Her ladyship's heart was strong. She would have outlived the lot of them.`,
        `Yesterday Mrs Spratling asked you, very casually, what a field-hospital ward in France "would have smelled like".`,
        `Miss Pell asked you last month whether automatic writing could be done "without one quite meaning to".`,
      ],
    },
    {
      id: 'monty',
      name: 'Monty Carew',
      role: `Madame Lemaire's private secretary, an Oxford poet`,
      pronouns: 'he/him',
      core: false,
      costume: `Soft collar, floppy hair, a notebook and pencil, and an overcoat he will not take off.`,
      publicBio: `Montague Carew, twenty-three, reads English at Oxford and writes poetry nobody publishes. He travels with Madame Lemaire as her secretary, and kept "the record" of the séance from the window seat beside her cabinet.`,
      backstory: `Your name is Montague Pratt, and Madame Lemaire is your mum. She paid for Oxford with other people's grief, and you have never asked her to stop, because you like Oxford. Your job is research: before each sitting you make friends with servants, chauffeurs and fellow guests, and everything you learn goes into her green notebook. This summer you spent three weeks in Wiltshire being charming to the staff at Greywether.

Tonight you sat on the window seat beside the cabinet with a pencil, keeping the record. In the dark your mother brushed past your knees with the trumpet up on its rod and spoke as Lionel a foot from your ear. That part was normal.

When the lights came up and everyone screamed, you scooped the sand-filled glove and the folding rod into your overcoat. They are still in the lining.

You are not a brave man. Your mother is the only person in this house who might hang for this, and she didn't do it. You could swear to that. You'd have to explain how you know.

Play Monty as languid, polite and quietly terrified.`,
      secrets: [
        { id: 'monty-son', text: `You are Madame Lemaire's son, Montague Pratt.`, weight: 3 },
        { id: 'monty-research', text: `You spied on tonight's guests and staff for your mother's notebook.`, weight: 2 },
        { id: 'monty-props', text: `The sand-filled "spirit hand" and the folding rod are in your coat lining.`, weight: 2 },
      ],
      goals: [
        { id: 'monty-protect', text: `Make sure Madame Lemaire is not the person most players accuse.`, points: 3 },
        { id: 'monty-reader', text: `Find out who else read your mother's script before the séance.`, points: 2 },
        { id: 'monty-poem', text: `Get someone to listen to one of your poems all the way through.`, points: 1 },
      ],
      knows: [
        `From your summer's research: Crabbe has been drinking the port laid down for Lionel's twenty-first. The second footman told you.`,
        `From your summer's research: the cook says Miss Pell got the Lodge Cottage left to her "on Lionel's advice".`,
        `From your summer's research: Mrs Spratling spent the war running a tea canteen on Margate pier.`,
        `At tea Professor Orme asked your mother twice to let him search her luggage. She told him to search his conscience.`,
      ],
    },
    {
      id: 'alfie',
      name: 'Alfie Dunn',
      role: `The second footman, who believes in ghosts`,
      pronouns: 'he/him',
      core: false,
      costume: `Footman's livery a size too small, and a candle he refuses to put down.`,
      publicBio: `Alfred Dunn, nineteen, is the second footman: six foot two and afraid of the dark. During the séance he was downstairs, "seeing to the cellar".`,
      backstory: `You've been at Greywether three years and you've seen the grey lady twice, whatever Mr Crabbe says. Tonight you saw her a third time.

Madame Lemaire's secretary fixed it with you last month. On the night you were to wait in the cellar under the library, by the electric switchboard. When you heard three stamps through the ceiling you'd pull the main switch down, count two minutes on your watch, and push it back up. Two pounds. Mr Crabbe took one of them for allowing it.

You heard the three stamps at twenty-one minutes to eleven by your watch and pulled the switch. The whole house went dark; you heard the band stop upstairs. Then, a minute later, a white face came floating along the cellar passage toward you with a candle under it and no body you could see. You went up the area steps and didn't stop until the stables. The lights stayed off. When they came back, her ladyship was dead.

You also sell gossip about the house to a London newspaper column, five shillings a letter, through a lady who is staying here tonight.

Play Alfie as large, honest and jumpy.`,
      secrets: [
        { id: 'alfie-switch', text: `You pulled the main switch for Madame's money, then ran and left the house dark.`, weight: 3 },
        { id: 'alfie-lark', text: `You sell house gossip to Lady Lark, and you know Lady Lark is Miss Saltash.`, weight: 2 },
        { id: 'alfie-nancy', text: `You are walking out with Nancy, her ladyship's maid, against the rules.`, weight: 1 },
      ],
      goals: [
        { id: 'alfie-ghost', text: `Find out what the white face in the cellar passage really was, or get two people to agree out loud that it was the grey lady.`, points: 2 },
        { id: 'alfie-place', text: `Keep your place: don't let anyone prove it was you at the switch.`, points: 2 },
        { id: 'alfie-pound', text: `Get Mr Crabbe to give you back your pound.`, points: 1 },
      ],
      knows: [
        `Mr Crabbe's cellar book is bound in green leather, and the port in the Lionel bins is cooking port. You've tasted both.`,
        `Mr Carew asked you in the summer what every member of the family was most ashamed of. You told him, for ten shillings.`,
        `Mr Teddy came back from Salisbury in March with a pawnbroker's ticket, and dropped it in the boot room.`,
      ],
    },
    {
      id: 'nancy',
      name: 'Nancy Teague',
      role: `The Dowager's lady's maid`,
      pronouns: 'she/her',
      core: false,
      costume: `Black dress, white apron, and a faint smell of cold cream.`,
      publicBio: `Nancy Teague has dressed the Dowager for six years and knows the contents of every drawer in her rooms. At a quarter to eleven she got the main switch in the cellar back up, and the lights came on again.`,
      backstory: `You know everything a lady's maid knows about her mistress: which teeth are her own, which letters she reads twice. You are not a snoop. You simply have eyes.

You are walking out with Alfie, the second footman. Courting between servants is a sacking matter at Greywether. Tonight, with everyone upstairs at the séance, you went down to the cellar passage to meet him, in your dressing gown, with your face done in cold cream for the night and a candle in your hand. Alfie took one look at you and went up the area steps like a hare. You found the main switch pulled down, and after a good deal of fumbling by candlelight you pushed it up, because somebody had to.

So you are the grey lady. Nobody must ever know.

You do sometimes read her ladyship's letters while she is in her bath. Only the interesting ones.

Play Nancy as crisp, unflappable and secretly delighted by all of it.`,
      secrets: [
        { id: 'nancy-grey', text: `You are the "grey lady" who frightened Alfie away from the switch.`, weight: 1 },
        { id: 'nancy-alfie', text: `You are courting Alfie, against the rules of the house.`, weight: 2 },
        { id: 'nancy-letters', text: `You read her ladyship's letters while she bathes.`, weight: 1 },
      ],
      goals: [
        { id: 'nancy-ghost', text: `Get through the night without anyone learning who the grey lady was.`, points: 2 },
        { id: 'nancy-staff', text: `Find out who will own Greywether now, and what that means for the staff.`, points: 1 },
        { id: 'nancy-alfie-ran', text: `Get Alfie to admit to someone else that he ran away and left the switch.`, points: 1 },
      ],
      knows: [
        `Her ladyship had a letter from France on Tuesday and read it twice and laughed out loud.`,
        `Mrs Spratling's maid says her mistress has never worn a uniform in her life, "not even for fancy dress".`,
        `Mr Crabbe smokes a pipe in the boot room after the household is in bed, which he tells everyone is the chimney.`,
        `At half past ten, on your way down, you put your ear to the servants' door of the library to hear the séance, and your thumb went straight into the Professor's soft wax seal. You pressed it flat again as best you could. Nobody saw you. Probably.`,
      ],
    },
    {
      id: 'tull',
      name: 'The Reverend Barnabas Tull',
      role: `Vicar of Greywether and chairman of the Pit Pony Fund`,
      pronouns: 'he/him',
      core: false,
      costume: `Dog collar, a frayed dinner jacket, and a racing paper folded small inside a hymn book.`,
      publicBio: `The Reverend Barnabas Tull chairs the Retired Pit Ponies of the West Country and disapproves of séances, as he said from the pulpit last Sunday. He spent the séance in the morning room counting the Gala takings, by lamplight once the electric failed.`,
      backstory: `You love God, the ponies and the two-thirty at Salisbury, in different orders on different days. The church roof leaks, and you owe Sid Lumb, the bookmaker who owns half the young men in Wiltshire, ninety pounds.

The Dowager promised the church a cheque for the roof tonight. At a quarter past ten she told you, "After the séance, Vicar. I may have found a better use for it." Then she went into the library, and you went to count the takings.

When every light in the house went out you sat in the dark with the cash box open in front of you and four hundred pounds in it, and you thought about Sid Lumb. By the time you had the lamp lit, forty pounds of it was in your waistcoat. You meant to put it back. Now there will be a count, and a policeman.

On your way to the morning room you passed the Dowager and Teddy in the hall, and heard her say something to him that you cannot forget.

Play Tull as kindly, flustered and fond of a racing metaphor.`,
      secrets: [
        { id: 'tull-forty', text: `In the dark you took forty pounds from the Gala takings, and it's still in your waistcoat.`, weight: 3 },
        { id: 'tull-sid', text: `You owe a bookmaker ninety pounds.`, weight: 2 },
      ],
      goals: [
        { id: 'tull-return', text: `Get someone to help you put the forty pounds back, or to swear the box was short before you touched it.`, points: 2 },
        { id: 'tull-cheque', text: `Find out what "better use" the Dowager had in mind for the roof money.`, points: 2 },
        { id: 'tull-devil', text: `Persuade at least two people that séances are an open door to the Devil.`, points: 1 },
      ],
      knows: [
        `Teddy owes Sid Lumb a great deal more than you do. Sid told you so, as a comfort.`,
        `Mrs Spratling has asked you three times when her name will go on the Fund's brass plaque.`,
        `Professor Orme refused to give anything to the ponies. "I don't subsidise sentiment, Vicar."`,
        `The morning room looks across the terrace at the library's window bay. The curtains there don't quite meet.`,
      ],
    },
  ],

  acts: [
    {
      title: 'Six Minutes',
      narration: `The lights came back at a quarter to eleven, without warning, as if the house had simply remembered them.

The Dowager was sitting upright, her head a little bowed, as if she were listening. Her hands were still held, Teddy on one side, Bobbie on the other. Lionel's trench knife was in the back of her neck.

Above her, on the mantelpiece, Lionel's photograph had been turned to face the wall. Nobody has admitted to turning it.

The library door was still locked, and the key was in Professor Orme's waistcoat pocket. The tape across the servants' door was unbroken, though one of its wax seals looks as if a thumb has pressed it flat. Downstairs, a maid found the main switch pulled down and pushed it back up. Nobody has explained why it was down.

The constable has telephoned Devizes. An inspector will come at first light. Until then, nobody leaves.

The band has gone home. The ponies have not. And Professor Orme has asked, quite reasonably, that nobody touch the cabinet.`,
      hostNotes: `Read slowly. Pause after "as if she were listening", and again after the knife. Dim the lights for the photograph line if you can, then bring them up. Show the act 1 public clues after the narration, the circle plan first if anyone has forgotten it. Pronunciation: Lemaire luh-MAIR; Quaile KWAIL; Étaples ay-TAHP-luh; Passchendaele PASH-en-dale.`,
      directions: [
        { to: 'orme', text: `You're the examiner and the room expects you to take charge. Explain, kindly and at length, how a medium slips a sealed cord. Offer to examine anything for anyone. If Bobbie or Maud says your hand never left theirs, thank them quietly. Don't overdo it.` },
        { to: 'sybil', text: `Stay grand. Hamilcar is extremely upset. Admit nothing about the cords. Somebody read your script before the séance. Decide whether to ask Miss Pell about the envelope; asking means admitting there was a script.` },
        { to: 'teddy', text: `Everyone knows you're the heir. Get ahead of it: say, loudly, that you held her hand until the end, which is true. Try not to mention the flask. Keep away from the mantelpiece; you can't look at that medal frame.` },
        { to: 'bobbie', text: `You're a reporter even now. Get everyone's account of the dark in their own words, and remember it. If asked, you held the Professor's hand on your left all through; at least, you held a hand, and he was the one sitting there. You may want to keep the sleeve in your hair to yourself for now. It could make you the star witness, or the person sitting closest to the knife.` },
        { to: 'maud', text: `You held Miss Pell's hand on your left and the Professor's on your right; tell anyone who asks. His was surprisingly soft for a scientist, and you may say so. Early in the dark Miss Pell's hand left yours for a few seconds and came back; nothing to fuss about, unless someone fusses. Something cold and damp touched your cheek in the dark, and your diamond knocked against something wooden in the air over the table. Make the most of it. You have been touched by the other side.` },
        { to: 'winifred', text: `Be useful. You know the house, the servants and the Dowager's papers. People will ask about the green exercise books by her bed; say they are private, between a mother and her son. Don't open the writing case yet. You're not sure you want to know.` },
        { to: 'crabbe', text: `Stand where you stood. Early in the dark you heard Mr Teddy's flask cap squeak. You heard the doctor snoring steadily by the fire until something metal clattered on the floor. Nobody came past you at the door. Decide how much of that to say, and to whom.` },
        { to: 'quaile', text: `You're the doctor: give your findings with authority. You were asleep for most of it; never admit that. You were "watching the room". If anyone asks what you saw, say "shapes" and change the subject to the wound.` },
        { to: 'monty', text: `The glove and rod are in your coat lining. Keep your coat on. Be Madame's dutiful secretary. You kept the record by the luminous dial of your watch, and it's the only exact timetable anyone has; offer it round. You wrote down what you heard in the dark, not what you know.` },
        { to: 'alfie', text: `You ran from a ghost and left the whole house dark. Say you were "seeing to the cellar" and heard nothing. If anyone mentions the grey lady, go pale. You've seen her.` },
        { to: 'nancy', text: `You're the heroine who brought the lights back. Enjoy it. If anyone asks why you were in the cellar passage, you were fetching her ladyship's hot-water bottle. There is no hot-water bottle in the cellar.` },
        { to: 'tull', text: `Keep your waistcoat buttoned. You were counting the takings in the morning room, alone, in the dark. Offer comfort to everyone, especially anyone who looks guilty, and listen while you do it. You saw one thing: at about twenty to eleven, a green ring of light hanging in the library window bay, where the curtains don't meet. Saying so means explaining why you were sitting in the dark with the takings.` },
      ],
    },
    {
      title: 'The Green Books',
      narration: `One in the morning. The constable, a large damp young man called Pocock, has searched the bedrooms, with Professor Orme at his elbow explaining what to look for.

In Madame Lemaire's trunk, under the lining of the lid, the Professor found an envelope addressed in the Dowager's hand. Inside was a single sheet in the Dowager's handwriting, and it was not a letter.

The library has been locked again, with her inside it. In the hall the long-case clock has stopped at twenty to eleven. Crabbe wound it on Thursday, and says it has never once stopped in thirty-four years. The ponies have got into the rose garden. Someone has put the kettle on, and nobody can face drinking anything.

Somewhere in this house are the green books.`,
      hostNotes: `Read the narration, then put the script clue on screen and read it aloud slowly, in a dry voice, as stage directions. Let the room react before showing anything else. The clock line wants a pause after it.`,
      directions: [
        { to: 'orme', text: `The script is out, and you were the one who "found" it. Now steer, gently: the envelope had been opened and resealed before Madame ever had it, and Miss Pell carried it. If someone works out that Lionel was at St Botolph's, don't deny it: you taught hundreds of young men there, and you remember him only vaguely. A pleasant boy. If wax on the knife comes up: of course there's wax in that room. You sealed her cords with it, and she slipped them.` },
        { to: 'sybil', text: `The script makes you look like the killer's accomplice. Either admit her ladyship paid you to perform it, or insist Lionel was meant to speak through you of his own accord. Something happened at the window that you can't explain. Telling anyone means admitting you were out of your chair.` },
        { to: 'teddy', text: `"One of you has taken what was mine." You are sure this is about the medal. Somebody is going to find out. Decide whether to confess it now to someone you trust, before it's found out for you. You also have Grandmother's last note to you, about Bobbie. Decide whether to tell Bobbie you know, or keep it in your pocket. And tell people about Uncle Lionel's notebooks; somebody here should know where they went.` },
        { to: 'bobbie', text: `Alfie's story is a scoop and a lever. Someone in this house arranged the dark, and you know how it was done. Decide whether to tell people about the switch. Remember that Alfie knows who Lady Lark is.` },
        { to: 'maud', text: `You own Teddy's debts, and now you know about the medal. Get him alone and let him understand that you could be a great comfort to him. Don't say "marriage" yet.` },
        { to: 'winifred', text: `"The green books." Everyone will look at you. Just before one o'clock, before you came back to the others, you burned all seven green exercise books in the grate of the small drawing room. You don't think anyone saw. If pressed hard, you may admit that you read the script; you need not say why it frightened you. People may ask about the writing case. Not yet. You'll open it when you're alone.` },
        { to: 'crabbe', text: `"The green books." Your cellar book is bound in green leather. Stay calm. If anyone mentions Lionel's port, it is "resting". At midnight you moved the Gala cash box to the safe and counted it: three hundred and seventy-two pounds. The slip in the lid says four hundred and twelve. Decide whom to tell. And the inspector will ask who went near the knife today. You saw them all at tea. Tell the room, every one of them, Mr Teddy included, however it hurts.` },
        { to: 'quaile', text: `Madame Lemaire has looked at you twice. She knows. Get her alone and come to an understanding: her silence for yours. You've found something on the knife's grip that everyone else missed. Decide when to tell the room, and watch who flinches.` },
        { to: 'monty', text: `The script is out, and your mother is in real trouble. Find out who else read it before the séance: ask everyone where they were between seven and ten. If someone threatens her, you have the research on every guest in this house.` },
        { to: 'alfie', text: `You've already blurted the whole thing to Miss Saltash on the back stairs: the switch, the two pounds, the white face. Now decide whether to tell anyone else, and whether to trust her to keep it out of her paper. Mr Crabbe took a pound of it; if you go down, he goes down with you.` },
        { to: 'nancy', text: `Alfie is telling people about a white face in the cellar. That was you. Decide whether to tell him. He will never let you hear the end of it, and nor will anyone else.` },
        { to: 'tull', text: `Crabbe moved the cash box to the safe at midnight, and Crabbe counts everything. Find someone you trust to help you put the forty pounds back, or to swear the box was short when you got it. And Madame is being blamed. The green ring you saw in the window could clear her; decide what that's worth to you.` },
      ],
    },
    {
      title: 'Lead, Kindly Light',
      narration: `Three in the morning. Twice in the last hour the lights have sunk to a brown glow and come back, and each time the whole house has stopped talking. Crabbe says the batteries are tired after the Gala. Nobody finds this as comforting as he means it.

At midnight someone turned Lionel's photograph back to face the room. It is facing the wall again now. The library has been locked all night, and the key has been in the constable's pocket, and the constable has been asleep in the hall chair since two.

In the small drawing room the grate is full of something that was paper a little while ago. Upstairs, Miss Pell has been sitting a long time with the Dowager's writing case on her knees.

Dawn is in two hours. The inspector will want a name.

So, if Madame is to be believed, will the Dowager.`,
      hostNotes: `Before you start, dim the lights for a moment and bring them back up. Read the narration quietly. Give a long pause after "since two". After the last line, show the act 3 public clues, and put the circle plan and the test conditions back on screen. Then tell everyone they have about twenty minutes before accusations.`,
      directions: [
        { to: 'orme', text: `Bobbie may start talking about something hard pressed into her palm. Your answer: your cufflink. You gripped her hand with your wrist turned, as anyone would for twenty minutes, and the stone bit. Show them the paste diamonds (or describe them, if you've dressed without). In pitch dark, a hand is a hand. If Miss Pell produces a letter "from Lionel", remind the room, gently, that she has been writing in Lionel's voice every Thursday for seven years.` },
        { to: 'sybil', text: `You will be accused unless you say where you were. Decide: confess that you slipped your cords and spoke as Lionel from the window, which ruins Madame Lemaire, or say nothing and hope. Either way, tell someone about the hand that closed over yours on the rod.` },
        { to: 'teddy', text: `Grandmother was seeing her solicitor about the will on Monday, and now everyone knows it. Tell them plainly where your hands were and what you felt. If anything has come into your hands about Mrs Spratling, decide what it is worth to you.` },
        { to: 'bobbie', text: `Think about the hand on your left in the dark, and who sat where. Tell the room what you felt, plainly, without turning it into a column.` },
        { to: 'maud', text: `If anyone asks about your ring, answer honestly: it never left your finger, not for a second, whatever the Professor's salver thought. If anyone asks about your hands, think about your right one. Once, a little after the voice said "Mother", the hand in it let go and came back, and it wasn't the same hand: drier, and it gripped differently. You thought the Professor was changing his grip. Then decide how to survive if anything about Étaples comes out.` },
        { to: 'winifred', text: `You have the letter. Decide how to bring it out. You know what they'll say: that you have been writing in Lionel's hand for years. That's true. This isn't that.` },
        { to: 'crabbe', text: `Her ladyship's killer is in this house. Tell the room everything you heard at the door, even if it costs you the port. You may also tell them the Military Cross is a copy, if you decide Mr Teddy can bear it.` },
        { to: 'quaile', text: `Everyone agrees the moment was the word "Mother". Get the room to say, one by one, where they were and whose hands they held at that word. Then decide whether to admit you were asleep.` },
        { to: 'monty', text: `Your mother is about to be accused. You can tell everyone she was beside you at the window with the trumpet when the voice said "Mother". You'd have to explain how you know, and what's in your coat. Decide.` },
        { to: 'alfie', text: `Whatever was in that passage left cold cream on the switch. If someone owns up, you'll know who; if nobody does, it was one of the women of this house ready for bed, and that's answer enough to say aloud. Then decide whether to tell the room you left the switch down, so that everyone knows why the dark lasted six minutes instead of two.` },
        { to: 'nancy', text: `You've found a letter that could ruin Mrs Spratling. Decide what to do with it: show it, sell it, or burn it.` },
        { to: 'tull', text: `Crabbe knows the box is forty pounds short; decide whether to confess to him before he says it aloud. The green ring you saw in the library window at twenty to eleven may matter now: if Madame is accused, you could clear her, at the price of explaining yourself. And Miss Pell has been at the Dowager's papers; she may know about the roof money.` },
      ],
    },
  ],

  clues: [
    // ───────── briefing ─────────
    {
      id: 'c0-conditions',
      act: 0,
      to: 'public',
      pointsTo: [],
      text: `Test conditions, as Professor Orme set them. He tied Madame Lemaire's wrists and ankles to a chair inside a curtained cabinet in the window bay, and sealed every knot with wax. He locked the library door and pocketed the key, and taped and sealed the servants' door in the panelling. He had every sitter put their rings and bracelets on a silver salver, and held up his own bare hands. Only Mrs Spratling refused: her diamond stayed on her right hand.`,
    },
    {
      id: 'c0-circle',
      act: 0,
      to: 'public',
      pointsTo: [],
      text: `The circle, starting at the Dowager's right hand: Teddy Lisle, Winifred Pell, Maud Spratling (her back to the cabinet), Professor Orme, and Bobbie Saltash at the Dowager's left hand. The Dowager sat with her back to the fireplace. Also in the room: Crabbe, standing inside the door; Dr Quaile in the wing chair by the fire; Mr Carew on the window seat. Above the fireplace is Lionel's corner: his photograph, his Military Cross in a velvet frame, and his trench knife on two brass hooks.`,
    },
    {
      id: 'c1-wound',
      act: 1,
      to: 'public',
      pointsTo: ['sybil', 'teddy', 'bobbie', 'crabbe', 'quaile', 'monty'],
      text: `The doctor's findings. One thrust at the base of the skull, from behind and above, by someone standing. Death would have been immediate. The weapon is Lionel's trench knife from the mantelpiece; Crabbe and Miss Pell both saw it on its hooks when the circle sat down. The hilt has been wiped clean. Teddy and Bobbie each swear they held her hands from the moment the lights went out until they came back.`,
    },
    {
      id: 'c1-bonds',
      act: 1,
      to: 'public',
      pointsTo: ['sybil'],
      text: `After the lights came back, Professor Orme examined the cabinet in front of everyone. Every wax seal on Madame Lemaire's cords was unbroken. Then he had his own wrist tied the same way, slipped it out of the loop and back in under five seconds, and said, "The seals prove nothing." The séance trumpet, with its ring of luminous paint, lay on the carpet at the window end of the table.`,
    },
    {
      id: 'c1-record',
      act: 1,
      to: 'monty',
      fallback: 'public',
      pointsTo: [],
      text: `The séance record kept on the window seat, timed by the luminous dial of a wristwatch: "10.39, three knocks. Lights out, whole house. Half a minute later, trumpet rises, glowing. About 10.40, trumpet speaks: 'Mother.' 10.41, trumpet falls to the floor. Lights do not return. 10.45, lights. Screaming."`,
    },
    {
      id: 'c1-hall',
      act: 1,
      to: 'tull',
      fallback: 'public',
      pointsTo: ['teddy'],
      text: `At a quarter past ten, in the hall outside the library, the Dowager was heard telling her grandson: "After tonight, Teddy, you will have nothing from me but my opinion."`,
    },
    {
      id: 'c1-clench',
      act: 1,
      to: 'teddy',
      pointsTo: [],
      text: `In the dark, Grandmother's hand was in your left hand the whole time. Just as the trumpet voice said "Mother", her fingers clenched hard on yours, once, and then went loose. You thought she was overcome. You kept holding on until the lights came up.`,
    },
    {
      id: 'c1-passing',
      act: 1,
      to: 'bobbie',
      pointsTo: ['sybil', 'crabbe', 'quaile', 'monty'],
      text: `A little while into the dark, someone passed close behind your chair. You felt the air move, and a sleeve brushed your hair. You thought it was Madame's "spirit". Some seconds later, as the voice said "Mother", the Dowager's hand clenched on yours and went limp. The hand on your left, the Professor's, you assumed, was there whenever you thought about it.`,
    },
    {
      id: 'c1-refold',
      act: 1,
      to: 'sybil',
      pointsTo: ['winifred'],
      text: `Miss Pell brought you the Dowager's envelope at a quarter to seven. You read the script, folded it in half as it came, and hid it under the lining of your trunk lid before you went down to the library at seven. When you checked it at ten, it was folded in thirds. Someone read it while you were out of your room.`,
    },
    {
      id: 'c1-cheek',
      act: 1,
      to: 'winifred',
      pointsTo: ['teddy', 'sybil'],
      text: `Early in the dark, before the trumpet rose, Teddy's hand let go of yours, and at almost the same moment something cold and soft touched your cheek, like a dead hand in a wet glove. You snatched your other hand from Mrs Spratling's to your face. For a few seconds nobody was holding you at all. Then Teddy's hand came back, damp and smelling of brandy, and you found Mrs Spratling's again. You did not scream. You are rather proud of that.`,
    },
    {
      id: 'c2-script',
      act: 2,
      to: 'public',
      key: true,
      pointsTo: ['sybil', 'winifred', 'orme', 'teddy', 'maud', 'crabbe', 'monty'],
      text: `The sheet from Madame's trunk, in the Dowager's handwriting, headed "For the sitting": "At my words 'Lionel, put out the light': three knocks, and dark for two minutes. I shall ask for Lionel. What I hope he will say: 'Mother. One of you has taken what was mine.' And: 'Ask them about the green books.' Then lights, and I shall say the name. A.G."

The envelope's wax seal has been softened and pressed down again at least once. Miss Pell carried it to Madame's room before dinner. At tea, Professor Orme twice asked to search Madame's luggage and was refused.`,
    },
    {
      id: 'c2-shrine',
      act: 2,
      to: 'crabbe',
      fallback: 'maud',
      pointsTo: ['maud', 'teddy', 'winifred', 'orme'],
      text: `At tea this afternoon several people lingered at Lionel's corner above the library fireplace. Mrs Spratling wept at the photograph, loudly, and told the room he had died holding her hand. Teddy stared at the medal frame and walked out without a word. Miss Pell lifted the trench knife to dust its hooks, as she does every day. Professor Orme looked at the photograph for some time and said nothing. It shows Lionel at twenty, in a gown, on the steps of St Botolph's College, Cambridge, in 1913.`,
    },
    {
      id: 'c2-wax',
      act: 2,
      to: 'quaile',
      fallback: 'public',
      pointsTo: ['orme', 'winifred', 'sybil'],
      text: `Under a strong lamp, the trench knife's brass grip shows something the wiping missed: a flake of red sealing wax caught in the grooves.`,
    },
    {
      id: 'c2-lark',
      act: 2,
      to: 'teddy',
      pointsTo: ['bobbie'],
      text: `The constable has handed you an envelope from Grandmother's evening bag, addressed "Teddy, after the sitting". Inside, in her hand: "Before you hear it elsewhere: the Lady Lark creature is your friend Roberta Saltash. I shall see her tomorrow. You and I will talk on Monday. G."`,
    },
    {
      id: 'c2-notebooks',
      act: 2,
      to: 'teddy',
      pointsTo: [],
      text: `"Ask them about the green books." It makes you think of Uncle Lionel, who always had a green notebook in his pocket, full of sums and drawings you couldn't follow. He filled dozens. When his trunk came home from France in 1917 there wasn't a single one in it, and nobody has seen one since.`,
    },
    {
      id: 'c2-pawn',
      act: 2,
      to: 'maud',
      pointsTo: ['teddy'],
      text: `When your solicitor bought Teddy's IOUs, Sid Lumb's man let slip that Teddy had also pawned "a war medal, a good one, white and purple ribbon" in Salisbury in March. The Military Cross has a white and purple ribbon. So does the one in Lionel's frame on the mantelpiece.`,
    },
    {
      id: 'c2-switch',
      act: 2,
      to: 'bobbie',
      pointsTo: ['sybil'],
      text: `Alfie, your footman informant, caught you on the back stairs, shaking. Madame's people paid him two pounds to wait in the cellar under the library, pull the main switch at three stamps, and push it back up after two minutes. At about a minute into the dark, a white face with a candle under it came at him along the cellar passage, and he ran. He begs you to keep it out of the paper.`,
    },
    {
      id: 'c2-letters',
      act: 2,
      to: 'nancy',
      fallback: 'winifred',
      pointsTo: [],
      text: `On Thursday night the Dowager sat up until two with one of Lionel's old letters, the one she brought down from the attic in August, saying "The cheek of it. The sheer cheek." By morning it was gone from her bedside table, and her writing case was locked.`,
    },
    {
      id: 'c2-voice',
      act: 2,
      to: 'sybil',
      pointsTo: ['winifred'],
      text: `At the window, with the trumpet up on its rod, you said "Mother" in Lionel's voice. In the same breath a cold hand closed over yours on the rod, and a young man's voice that was not yours said, at your ear: "Every page was mine." Then the hand was gone. Monty was on the window seat behind you; it wasn't him. Seven years, and you have never been held before.`,
    },

    // ───────── act 3 ─────────
    {
      id: 'c3-ring',
      act: 3,
      to: 'bobbie',
      key: true,
      pointsTo: ['orme'],
      text: `Under the lamp you notice two small fresh nicks across your left palm, as if something small and sharp-cornered had been pressed into it. In the dark, the hand on your left had something hard and many-sided pressed into your palm the whole time, and you gripped it harder when you were frightened. Once, a little after the Dowager's hand clenched, that hand let go and found yours again. After that there was nothing hard at all.`,
    },
    {
      id: 'c3-letter',
      act: 3,
      to: 'winifred',
      key: true,
      pointsTo: ['orme'],
      text: `You have opened the Dowager's writing case. On top lies a letter in Lionel's hand, dated September 1917 and never posted: "My tutor has my green books safe in his rooms at St Botolph's. When this show is over, he and I will build my valve together, and I'll make your fortune, Mater." Pinned to it, in the Dowager's pencil: "Saturday." And underneath: "Roof money to St Botolph's instead. A Lionel Greywether prize. Tell the Vicar."`,
    },
    {
      id: 'c3-grate',
      act: 3,
      to: 'public',
      pointsTo: ['winifred'],
      text: `In the grate of the small drawing room: the charred covers of seven green exercise books, burned some time after midnight. Nothing inside them can be read. The seven green exercise books that always sit by the Dowager's bed are gone.`,
    },
    {
      id: 'c3-diary',
      act: 3,
      to: 'public',
      pointsTo: ['teddy'],
      text: `The Dowager's engagement diary, open on her desk at Monday 1 November: "11 o'clock. Mr Pryor from Devizes. The will. Tell T. first."`,
    },
    {
      id: 'c3-window',
      act: 3,
      to: 'maud',
      pointsTo: [],
      text: `Your maid has found a smear of green luminous paint on the right shoulder of your satin, glowing faintly in the dark corridor. You know exactly when it got there. At the word "Mother", an elbow knocked that shoulder from behind, at the window end of the room, and the voice came from just above your head, close enough to stir your hair.`,
    },
    {
      id: 'c3-cream',
      act: 3,
      to: 'alfie',
      fallback: 'bobbie',
      pointsTo: [],
      text: `Whatever frightened the footman away from the main switch in the cellar has left a trace. The lever is greasy with cold cream, and so is the handle of the cellar door.`,
    },
    {
      id: 'c3-matron',
      act: 3,
      to: 'nancy',
      fallback: 'teddy',
      pointsTo: ['maud'],
      text: `Under the hairbrush on the Dowager's dressing table: a letter from the Matron of No. 24 General Hospital, Étaples, dated a week last Friday. "We have no record of any Mrs Spratling, or anyone of that name, on our nursing or voluntary staff at any time during the war."`,
    },
  ],

  solution: {
    killer: 'orme',
    how: `When the lights went out, Orme joined his two neighbours' hands so each believed she still held him. He crossed behind Bobbie's chair to the mantelpiece, took Lionel's trench knife from its hooks, struck the Dowager once at the base of the skull as the trumpet said "Mother", wiped the hilt and returned to his place before the lights came back.`,
    why: `The Orme valve that made him rich and was about to make him Sir Neville was Lionel's invention, taken from the green notebooks Lionel left with him in 1914. The Dowager had found Lionel's last letter and staged the séance to name Orme in public. Orme read her script in Madame's trunk three hours before.`,
    reveal: [
      `Professor Neville Orme killed the Dowager. The Orme valve, his fortune and his coming knighthood all came from the green notebooks his best pupil, Lionel Greywether, left in his rooms when he went to war. Lionel's last letter, in the writing case Miss Pell opened, says his tutor at St Botolph's had them; the photograph on the mantel shows Lionel on that college's steps, and Orme is a Fellow there.`,
      `The Dowager found that letter in August and built the séance as a trap. Her plan had "Lionel" say that someone had taken what was his and to ask about the green books, and then she would say the name. Miss Pell steamed it open and thought the green books were hers. Orme, refused permission to search, searched Madame's trunk anyway and folded the script back in thirds: the debunker undone by the oldest tell in the book.`,
      `So Orme knew exactly when the dark would come. When the lights went out he did the trick he has exposed a dozen times. He brought Mrs Spratling's hand and Bobbie's together on the tablecloth, so each of them believed she was holding him. Miss Pell was briefly free early on too, but she had both hands held again well before the word "Mother".`,
      `He slipped behind Bobbie's chair (the sleeve she felt in her hair), lifted Lionel's knife from its hooks, and struck once as the trumpet said "Mother". The Dowager's hands clenched on Teddy's and Bobbie's. He wiped the hilt, missing a flake of the sealing wax he had used on Madame's cords, and took his place again before the lights were due.`,
      `The ring undid him. Orme made every sitter take off their rings and showed his own bare hands, but the one person who refused him was sitting at his left hand. The claw marks in Bobbie's palm are from Mrs Spratling's diamond, not a cufflink. Both women felt their hands let go at the same moment, after "Mother", and come back different, because only then was anyone holding the Professor.`,
      `Madame Lemaire was free in the dark, just as Orme kept saying. But at the word "Mother" she was at the window with the trumpet, close enough to knock Mrs Spratling's shoulder. The Vicar saw her green ring in that window. Teddy let go only of Miss Pell, only for brandy. Miss Pell burned seven exercise books to hide a quite different fraud, and Mrs Spratling never nursed anyone. Everyone at that table had taken something of Lionel's. Only Orme had taken enough to kill for.`,
      `The dark lasted six minutes instead of two because a maid in cold cream frightened a footman out of the cellar, and it was her thumb on the servants' door seal. Nobody has explained the photograph, the clock stopped at twenty to eleven, or the cold hand on Madame's rod and the voice that said "Every page was mine". Orme swears he touched none of them. Madame Lemaire, for the first time in her career, declines to comment.`,
    ],
  },

  detectiveRole: {
    name: 'The Psychical Researcher',
    brief: `You are an investigator from a London society for psychical research, invited to observe the séance from outside the circle. You have no secrets, only a notebook. Ask everyone where their hands were, listen for stories that change between acts, and decide whether this was a ghost, a fraud or a murderer. Probably a murderer.`,
  },
};

export default story;

/*
Changes in round 2
- Orme–Lionel link seeded in act 2: c2-shrine now says the photograph shows Lionel on the steps of St Botolph's (Orme's
  college, per his public bio) and that Orme stared at it; new c2-notebooks gives Teddy Lionel's own green notebooks,
  missing from his trunk. Orme's killerTruth and act 2 direction now admit "a pleasant boy, vaguely remembered".
- Act 3 de-spelled: c3-ring no longer mentions rings being removed; it has a concrete trigger (claw-setting nicks on
  Bobbie's palm) and a hard many-sided object, then nothing hard. Orme has a real counter: his paste-diamond cufflinks
  (now in his costume) and a new act 3 direction. Maud's act 3 direction gives the matching "hand let go once and came
  back different" beat. c3-letter now says "my tutor" (not "Orme") and drops "The Orme valve. Published 1920."
- No more "suddenly remember": c1-passing is Bobbie's assumption; c2-lark is now the Dowager's note to Teddy from her
  evening bag; c3-window is triggered by luminous paint found on Maud's shoulder.
- Sybil: the act 2 narration line "the dead woman wrote it herself" is cut; the script is now a "For the sitting" plan
  with "what I hope he will say", so Sybil can still claim the spirit was meant to speak through her. c1-clench no
  longer points at her. At 6 players Winifred is also briefly free (c1-cheek, new weight-1 secret, Maud's act 1
  direction), and is held again before "Mother".
- Timing unified: lights out 10.39, due back 10.41, back 10.45 (six minutes, four minutes late). Intro, c1-record,
  Sybil, Alfie and killerTruth agree; the stopped clock (twenty to eleven) is the moment of death. c2-letters now says
  the letter came down from the attic in August and she sat up with it again on Thursday.
- Optional roles: Alfie's goal widened and his act 3 direction works without Nancy; his act 2 direction says he has
  already told Bobbie. Tull has a lead (Crabbe's knows: £412 at ten; Crabbe's act 2 direction: £372 at midnight),
  Bobbie's racing friends know his debt, and Tull now saw the trumpet's green ring in the library window at twenty to
  eleven (act 2 direction), which can clear Sybil at a cost. Nancy's thumb pressed the servants' door seal (new knows;
  act 1 narration mentions the flattened seal), giving the servants a sliver of doubt.
- Loose threads: the three-knocks story is in Crabbe's and Winifred's knows; reveal step 7 now covers the photograph,
  the clock, the hand on the rod, "Every page was mine" and the door seal. c3-cream falls back to Bobbie.
- c0-circle split into c0-conditions and c0-circle; Bobbie's act 3 direction restates the seating; act 3 hostNotes
  re-show the circle and conditions.
- Nits: port arithmetic (700 bottles, a bottle a week since the Armistice, eleven left); "At tea this afternoon";
  Maud's invented last words are now "Tell Mother I kept her scarf"; Bobbie's "grey with attic dust" line; reveal
  steps 6 and 7 use the suggested rewrites.
*/

/*
Changes after round 2
- Act 3 directions no longer do the deduction: Bobbie's says "who sat where" (no seating spelled out); Maud's says "If
  anyone asks about your ring" and "If anyone asks about your hands" (the changed-hand memory now has a trigger).
  c3-ring's "claw setting" is now "something small and sharp-cornered".
- orme-case goal is now "Be the first person she shows its contents to"; Winifred's act 2 direction adds "Not yet.
  You'll open it when you're alone." Winifred has "the only other key"; the Dowager's own is on her chatelaine.
- Crabbe's act 2 direction now tells him to report who went near the knife at tea. c2-shrine falls back to Maud.
- Dates: the Dowager booked Sybil in June and brought the plan in September; Alfie was recruited last month. The
  Matron's letter is dated a week last Friday.
- c1-passing: "was there whenever you thought about it". Tull's green ring moved to his act 1 direction.
- Orme's knows and killerTruth: the envelope was steamed before Madame had it. killerTruth adds Quaile's snoring trap.
- Nits: "well before", "sitting closest", Nancy's bio, cufflink fallback, the "oldest tell" line in the reveal, and
  the three line rewrites (act 2 narration, "three hours", "never been held").
*/
