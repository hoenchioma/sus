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

// Bangla words with two senses, and the themes they join (all senses people use in everyday spoken Bangla):
//   কল tap / machine / phone call · পাতা leaf / page / eyelid · ডাল lentils / branch · জাল net / fake (money)
//   পাখা fan / wing · ছাতা umbrella / mushroom · তীর arrow / riverbank · মই ladder / harrow · পাল sail / herd
//   নৌকা boat / chess rook · ঘোড়া horse / chess knight · হাতি elephant / chess bishop · মন্ত্রী minister / chess queen
//   সৈন্য soldier / chess pawn · ঘণ্টা bell / hour (school period) · পর্দা curtain / eardrum · মাঠ farm field / playing field
//   চাল rice / roof / a move in a game · কাঁটা thorn / fishbone / fork · হাল plough / rudder · তাল palm / rhythm
//   গোলা granary / cannonball · হাতা sleeve / ladle · কাঠি drumstick / matchstick · পাড় riverbank / sari border
//   গুলি bullet / marble · ফল fruit / exam result · কালি ink / soot · বেত cane plant / teacher's cane
//   ফিতা ribbon / measuring tape / shoelace · পাল্লা pan of a scale / door leaf · শিল grinding stone / hailstone
//   কলম pen / plant cutting · কলা banana / arts (the subject) · মালা garland / necklace · বাসা nest / home
//   কাপ cup / trophy cup · ছক্কা dice / a six in cricket · নোট banknote / class notes · চেক cheque / check pattern
//   বোর্ড blackboard / game board · পেপার newspaper / exam paper · ম্যাচ matchbox / a match (game)
//   লাইন railway line / lines on a page
const BN: Record<GridTheme, string> = {
  water: `নদী পুকুর সমুদ্র ঢেউ নৌকা মাঝি জেলে জাল বড়শি ইলিশ মাছ চিংড়ি ঘাট তীর পাড় চর হাল বৈঠা পাল লঞ্চ জাহাজ নোঙর
    ডলফিন কুমির কাঁকড়া ঝিনুক শাপলা পদ্ম কুয়া টিউবওয়েল কল হাঁস`,
  sky: 'সূর্য চাঁদ তারা মেঘ গ্রহ রকেট বাদুড় পেঁচা দূরবিন রংধনু বিদ্যুৎ বাজ জোনাকি পাখা ঘুড়ি প্লেন ঈগল চিল বেলুন',
  music: 'ঢোল তবলা বাঁশি একতারা গিটার গায়ক শিল্পী ঘণ্টা তাল কাঠি মাইক রেডিও ঢাক সেতার নূপুর',
  kitchen: `চামচ ছুরি প্লেট বাটি কাপ গ্লাস বোতল বয়াম কড়াই হাঁড়ি চুলা ফ্রিজ কেটলি বঁটি বাবুর্চি শিল হাতা কাঁটা ডাল চাল ভাত লবণ
    তেল মরিচ কল কলসি`,
  royalty: 'রাজা রানি মুকুট রাজবাড়ি কেল্লা সিংহাসন হীরা সোনা মুক্তা হার মালা মন্ত্রী তলোয়ার হাতি ঘোড়া',
  sport: 'বল মাঠ ট্রফি মেডেল কাপ হেলমেট গ্লাভস জার্সি জাল ব্যাট ছক্কা গোল ম্যাচ সাইকেল নৌকা ঘুড়ি লাটিম গুলি',
  games: 'দাবা লুডু গুটি ছক্কা তাস বোর্ড রাজা মন্ত্রী নৌকা ঘোড়া হাতি সৈন্য গুলি লাটিম পুতুল ঘুড়ি দোলনা চাল',
  farm: `গরু ছাগল ভেড়া মুরগি হাঁস মহিষ ঘোড়া চাষি খামার লাঙল মই হাল কাস্তে গোলা ধান খড় চাল বীজ পাল দুধ ডিম কুয়া
    টিউবওয়েল বেড়া উঠান কুমড়া মাঠ`,
  travel: `গাড়ি বাস ট্রেন ট্রাক রিকশা সিএনজি ট্যাক্সি বাইক সাইকেল প্লেন জাহাজ লঞ্চ নৌকা স্টেশন এয়ারপোর্ট টিকিট ম্যাপ কম্পাস
    ব্যাগ চাকা ইঞ্জিন টায়ার ব্রিজ ঘাট ভ্যান লাইন`,
  fire: 'আগুন ধোঁয়া মোমবাতি বাতি হারিকেন কুপি টর্চ চুলা ম্যাচ কাঠি কালি ছাই কয়লা সূর্য জোনাকি',
  body: 'হাত পা চোখ কান নাক মুখ দাঁত চুল আঙুল হাঁটু কনুই কাঁধ দাড়ি জিভ মাথা পেট গোঁফ পর্দা পাতা হাড়',
  tools: 'হাতুড়ি পেরেক করাত কুড়াল কোদাল দা মই দড়ি শিকল কাঁচি সুঁই সুতা পাইপ কল চুম্বক ফিতা স্কেল কাস্তে',
  school: `বই কলম পেনসিল কাগজ খাতা চক রাবার স্কেল বোর্ড টিচার বেঞ্চ ঘণ্টা বেত কালি ফল কলা নোট পেপার পাতা লাইন ম্যাপ গ্লোব
    লাইব্রেরি স্কুল`,
  weather: 'বৃষ্টি মেঘ কুয়াশা বাতাস ঝড় রংধনু বিদ্যুৎ বাজ শিল ছাতা বরফ পাখা রোদ সূর্য কাদা',
  war: 'তলোয়ার ঢাল তীর ধনুক কামান বন্দুক গুলি গোলা সৈন্য পুলিশ ডাকাত হেলমেট কেল্লা পতাকা মেডেল',
  money: 'টাকা কয়েন নোট চেক সোনা রুপা হীরা মুক্তা মানিব্যাগ ব্যাংক দোকান বাজার জাল পাল্লা আলমারি তালা ডাকাত',
  garden: 'গাছ ফুল গোলাপ পাতা ঘাস বীজ শিকড় ডাল বাঁশ বেত কলম ছাতা কাঁটা তাল বাগান পদ্ম শাপলা ফল পাপড়ি কলা আম মালা',
  home: `চেয়ার টেবিল খাট বালিশ কাঁথা কম্বল মশারি দরজা জানালা পর্দা আয়না ঘড়ি বাতি পাখা চাবি তালা চাল পাল্লা ছাদ দেয়াল মাদুর
    ঝাড়ু আলমারি টিভি বাসা`,
  clothes: `জামা শার্ট টুপি জুতা মোজা গ্লাভস চাদর শাড়ি লুঙ্গি পাঞ্জাবি কোট বেল্ট জার্সি আংটি মালা চশমা চুড়ি নূপুর ওড়না পাড় ফিতা
    হাতা ঝুমকা হার বোতাম টিপ চেক`,
  wild: 'বাঘ সিংহ ভালুক শিয়াল হাতি বানর হরিণ সাপ কুমির জঙ্গল বন খরগোশ বেজি শিং লেজ বাসা',
  office: 'চিঠি খাম ডাকটিকিট কলম কাগজ ফাইল অফিস মোবাইল কম্পিউটার পেপার কালি ক্যামেরা ঘড়ি কল',
  town: `বাড়ি স্কুল ব্রিজ কেল্লা মিনার মন্দির মসজিদ গির্জা বাজার হাসপাতাল লাইব্রেরি জাদুঘর পার্ক স্টেশন সিনেমা ব্যাংক দোকান অফিস
    রাজবাড়ি জেলখানা কারখানা ঘাট পুলিশ`,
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
