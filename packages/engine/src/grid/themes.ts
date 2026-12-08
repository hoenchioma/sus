// Themes for the grid game's word lists: which words a clue could link. A board's hardness (see `online.ts`) draws a
// few themes and deals several of each one's words, so a clue that fits one team's words also pulls towards the
// other team's, a bystander or the assassin. Every themed word must be in that language's list in `wordlists.ts`.
//
// A word in two or more themes is what makes a board tricky: either it really has several meanings (bat, bank,
// spring) or it sits between two ideas (sun: sky and fire). Hard boards lean on these. The two languages share the
// theme names, but their words are written for each language on its own, never translated: the Bangla words with two
// senses are Bangla double meanings (glossed below for readers who don't read Bangla).

import type { WordLang } from '../words/topics';

export type GridTheme =
  | 'water' | 'sky' | 'music' | 'kitchen' | 'royalty' | 'sport' | 'games' | 'farm' | 'travel' | 'fire' | 'body'
  | 'tools' | 'school' | 'weather' | 'war' | 'money' | 'garden' | 'home' | 'clothes' | 'wild' | 'office' | 'town';

const EN: Record<GridTheme, string> = {
  water: `river lake whale dolphin octopus crab shark fish shell wave anchor sail ship boat canoe beach island pearl net
    hook seal bank deck crane well fountain spring bridge pool turtle frog duck`,
  sky: 'sun moon star cloud planet comet rocket telescope rainbow lightning owl bat plane kite balloon parachute eagle',
  music: 'guitar drum piano violin flute trumpet whistle singer horn organ pitch scale key bow note harp radio bell staff pipe jam',
  kitchen: 'spoon fork knife plate bowl cup glass bottle jar pan oven fridge kettle sink apron chef jam bread butter salt pepper sugar honey mint scale',
  royalty: 'king queen crown castle palace tower throne diamond gold pearl ring sword seal ruler court knight prince staff',
  sport: 'ball bat stadium trophy medal helmet glove net club pitch match swing racket goal court boot fan spike tie ring pool',
  games: 'chess dice puzzle card deck club king queen knight bishop castle board jack bridge doll robot',
  farm: 'cow goat sheep pig horse chicken duck tractor farmer barn fence seed corn rice pumpkin well pen horn hay donkey buffalo egg milk',
  travel: 'car bus train truck plane taxi ticket map station airport bag compass bridge trunk boot park jam wheel engine tire passport suitcase scooter',
  fire: 'fire smoke candle lamp sun volcano match chimney oven torch lantern spark ash coal',
  body: 'hand foot eye ear nose mouth tooth hair heart finger knee elbow shoulder beard tongue brain palm nail organ cell mole bone chest temple',
  tools: 'hammer nail saw axe shovel screw wire rope ladder file ruler pipe scissors needle crane spike jack bolt drill chain magnet',
  school: 'book pen pencil paper chalk eraser crayon ruler teacher library globe map letter file note bell desk board',
  weather: 'rain snow wind storm cloud rainbow lightning umbrella ice fan wave bolt spring sun',
  war: 'sword shield arrow bow cannon soldier helmet tank castle flag medal spike shell club plate knight rocket',
  money: 'coin bank gold silver wallet purse diamond card ticket note mint chest scale stamp pearl',
  garden: 'tree flower rose leaf grass seed root branch garden palm trunk bark spring mole park yard fence shovel snail',
  home: 'chair table bed sofa lamp clock mirror pillow blanket door window carpet curtain shelf drawer key lock fan glass yard roof wall',
  clothes: 'shirt hat cap shoe sock glove scarf coat jacket belt dress skirt boot sandal tie ring necklace watch bow button',
  wild: 'lion tiger bear wolf fox monkey elephant zebra giraffe crocodile snake jungle trunk horn bat seal crane deer',
  office: 'letter stamp envelope seal file pen paper calendar computer phone card cell mouse staff desk clock',
  town: `house school bridge castle tower temple church market hospital library museum park zoo station bank shop office
    cinema palace prison factory stadium`,
};

// Bangla words with two senses, and the themes they join:
//   কল tap / machine · পাতা leaf / page / eyelid · ডাল lentils / branch · জাল net / forged (money) · পাখা fan / wing
//   ছাতা umbrella / mushroom · তীর arrow / riverbank · মুদ্রা coin / a dancer's hand pose · মই ladder / harrow
//   পাল sail / herd · নৌকা boat / chess rook · ঘোড়া horse / chess knight · হাতি elephant / chess bishop
//   ঘণ্টা bell / school period · পর্দা curtain / eardrum · মাঠ farm field / playing field · হারিকেন lantern / storm
//   ঝিনুক oyster / feeding spoon · বাজ thunderbolt / hawk · চাল rice / thatched roof / a move in a game
//   কাঁটা thorn / fishbone / fork · হাল plough / rudder · দাঁড় oar / bird's perch · তাল palm / rhythm
//   কড়ি cowrie / old money / game piece · গোলা granary / cannonball · হাতা sleeve / ladle · কাঠি drumstick / matchstick
//   পাড় riverbank / sari border · খোল drum / shell · শাখা branch / conch bangle · শঙ্খ conch (sea / blown)
//   গুলি bullet / marble · ফল fruit / exam result · কালি ink / soot · চর river island / spy · কোষ cell / sword sheath
//   তোড়া bouquet / wad of money · বেত cane plant / teacher's cane · মন্ত্রী minister / chess queen
//   গজ elephant / yard (measure) · ফিতা ribbon / measuring tape · পাল্লা pan of a scale / door leaf
//   ঘুঁটি game piece / dung-cake fuel · ঝুমকা earring / flower · হার necklace / defeat · মোহর gold coin / seal
//   শিল grinding stone / hailstone · কলম pen / plant cutting · কলা banana / phase of the moon · মালা garland / necklace
const BN: Record<GridTheme, string> = {
  water: `নদী পুকুর ঢেউ নৌকা মাঝি জেলে জাল বড়শি ইলিশ মাছ চিংড়ি ঘাট তীর পাড় চর হাল দাঁড় পাল লঞ্চ জাহাজ নোঙর শুশুক কুমির
    ঝিনুক শঙ্খ কড়ি শাপলা পদ্ম কুয়া হাঁস`,
  sky: 'সূর্য চাঁদ তারা মেঘ গ্রহ ধূমকেতু রকেট বাদুড় পেঁচা দূরবিন রংধনু বিদ্যুৎ বাজ জোনাকি কলা পাখা ঘুড়ি বিমান ঈগল',
  music: 'ঢোল তবলা বাঁশি একতারা গিটার গায়ক ঘণ্টা তাল খোল কাঠি শঙ্খ মুদ্রা রেডিও ঢাক বীণা সেতার নূপুর',
  kitchen: 'চামচ ছুরি থালা বাটি কাপ গ্লাস বোতল বয়াম কড়াই হাঁড়ি চুলা ফ্রিজ কেটলি বঁটি রাঁধুনি শিল হাতা কাঁটা ডাল চাল ভাত লবণ তেল মরিচ ঝিনুক কল কলসি',
  royalty: 'রাজা রানি মুকুট প্রাসাদ দুর্গ সিংহাসন হীরা সোনা মুক্তা মোহর কোষ মন্ত্রী তলোয়ার হাতি ঘোড়া মালা',
  sport: 'বল মাঠ ট্রফি পদক হেলমেট জাল হার দল ব্যাট সাইকেল নৌকা ঘুড়ি লাটিম গুলি',
  games: 'দাবা লুডু ঘুঁটি কড়ি পাশা রাজা মন্ত্রী নৌকা ঘোড়া হাতি গুলি লাটিম পুতুল ঘুড়ি দোলনা চাল',
  farm: 'গরু ছাগল ভেড়া মুরগি হাঁস মহিষ ঘোড়া কৃষক খামার লাঙল মই হাল কাস্তে গোলা ধান খড় চাল বীজ পাল দুধ ডিম কুয়া বেড়া উঠান কুমড়া ঘুঁটি মাঠ',
  travel: 'গাড়ি বাস ট্রেন ট্রাক রিকশা ট্যাক্সি স্কুটার সাইকেল বিমান জাহাজ লঞ্চ স্টেশন টিকিট মানচিত্র কম্পাস ব্যাগ চাকা ইঞ্জিন সেতু ঘাট ভ্যান টায়ার নৌকা',
  fire: 'আগুন ধোঁয়া মোমবাতি বাতি হারিকেন লণ্ঠন টর্চ চুলা কালি ছাই কয়লা সূর্য জোনাকি ঘুঁটি কাঠি',
  body: 'হাত পা চোখ কান নাক মুখ দাঁত চুল আঙুল হাঁটু কনুই কাঁধ দাড়ি জিভ মাথা পেট গোঁফ কোষ পর্দা পাতা হাড় মুদ্রা',
  tools: 'হাতুড়ি পেরেক করাত কুড়াল কোদাল দা মই দড়ি শিকল কাঁচি সুঁই সুতা পাইপ কল নল চুম্বক গজ ফিতা স্কেল কাস্তে',
  school: 'বই কলম পেনসিল কাগজ চক রাবার স্কেল খাতা শিক্ষক বেঞ্চ ঘণ্টা বেত কালি ফল পাতা মানচিত্র গ্লোব পাঠাগার স্কুল',
  weather: 'বৃষ্টি মেঘ কুয়াশা বাতাস ঝড় রংধনু বিদ্যুৎ বাজ শিল ছাতা বরফ পাখা হারিকেন রোদ',
  war: 'তলোয়ার ঢাল তীর ধনুক কামান সৈনিক হেলমেট দুর্গ পতাকা গোলা গুলি কোষ চর বর্শা পদক',
  money: 'মুদ্রা টাকা সোনা রুপা হীরা মুক্তা মানিব্যাগ ব্যাংক দোকান বাজার কড়ি মোহর তোড়া জাল পাল্লা সিন্দুক তালা',
  garden: 'গাছ ফুল গোলাপ পাতা ঘাস বীজ শিকড় ডাল শাখা বাঁশ বেত কলম ছাতা ঝুমকা কাঁটা তাল বাগান পদ্ম শাপলা নল ফল পাপড়ি কলা আম',
  home: 'চেয়ার টেবিল খাট বালিশ কাঁথা কম্বল মশারি দরজা জানালা পর্দা আয়না ঘড়ি বাতি পাখা চাবি তালা চাল পাল্লা ছাদ দেয়াল মাদুর ঝাড়ু',
  clothes: 'জামা শার্ট টুপি জুতা মোজা চাদর শাড়ি লুঙ্গি পাঞ্জাবি কোট বেল্ট আংটি মালা চশমা চুড়ি নূপুর ওড়না পাড় ফিতা হাতা শাখা ঝুমকা হার বোতাম টিপ',
  wild: 'বাঘ সিংহ ভালুক শিয়াল হাতি বানর হরিণ সাপ কুমির জঙ্গল বন গজ খরগোশ শিং লেজ বাজ',
  office: 'চিঠি খাম ডাকটিকিট মোহর কলম কাগজ অফিস মোবাইল কম্পিউটার পত্রিকা কালি ক্যামেরা ঘড়ি',
  town: `বাড়ি স্কুল সেতু দুর্গ মিনার মন্দির মসজিদ গির্জা বাজার হাসপাতাল পাঠাগার জাদুঘর পার্ক স্টেশন সিনেমা ব্যাংক দোকান অফিস
    প্রাসাদ জেলখানা কারখানা ঘাট`,
};

const wordsOf = (themes: Record<GridTheme, string>) =>
  Object.fromEntries(Object.entries(themes).map(([theme, text]) => [theme, [...new Set(text.split(/\s+/).filter(Boolean))]])) as Record<GridTheme, string[]>;

/** Each theme's words, per language. */
export const GRID_THEMES: Record<WordLang, Record<GridTheme, string[]>> = { en: wordsOf(EN), bn: wordsOf(BN) };

function indexOf(themes: Record<GridTheme, string[]>) {
  const index = new Map<string, GridTheme[]>();
  for (const [theme, words] of Object.entries(themes) as [GridTheme, string[]][]) {
    for (const word of words) index.set(word, [...(index.get(word) ?? []), theme]);
  }
  return index;
}

const INDEX: Record<WordLang, Map<string, GridTheme[]>> = { en: indexOf(GRID_THEMES.en), bn: indexOf(GRID_THEMES.bn) };

/** The themes a word belongs to (none for most words on the lists). */
export const themesOfWord = (lang: WordLang, word: string): GridTheme[] => INDEX[lang].get(word) ?? [];

/** A word in two or more themes: a double meaning, or a word between two ideas. */
export const isLinkWord = (lang: WordLang, word: string) => themesOfWord(lang, word).length >= 2;
