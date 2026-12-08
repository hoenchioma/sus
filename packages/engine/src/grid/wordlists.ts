// Words for the grid game: common, concrete nouns that a clue can point at from several sides. Each language has its
// own list (they aren't translations of each other); a board is dealt from the room's word language. Keep words
// short (10 characters at most) so five of them fit across a phone, and one word each (no spaces). The Bangla list
// holds the words people say in everyday Bangladeshi speech, loanwords included (প্লেন, ম্যাপ, লাইব্রেরি), not the
// bookish ones (বিমান, মানচিত্র, পাঠাগার).

import type { WordLang } from '../words/topics';

const EN = `
cat dog horse cow goat sheep pig lion tiger bear wolf fox rabbit mouse elephant monkey camel zebra giraffe deer
frog snake turtle crocodile shark whale dolphin octopus crab spider bee ant butterfly owl eagle parrot duck chicken
penguin bat snail fish peacock kangaroo squirrel crow pigeon buffalo donkey mosquito
apple banana mango orange lemon grape cherry pineapple coconut carrot potato onion tomato garlic pumpkin rice bread
cheese butter egg honey milk sugar salt pepper cake cookie pizza sandwich noodle soup chocolate candy jam tea coffee
juice popcorn biscuit watermelon corn peanut
chair table bed sofa lamp clock mirror pillow blanket door window carpet curtain shelf drawer bucket broom candle
kettle spoon fork knife plate bowl cup glass bottle jar pan oven fridge fan key lock basket box bag umbrella towel
soap comb brush toothbrush scissors needle thread button ladder hammer nail rope chain bell battery bulb plug sponge
vase frame
shirt hat cap shoe sock glove scarf coat jacket belt dress skirt boot sandal ring necklace watch glasses crown mask
wallet purse tie apron helmet
car bus train truck bicycle boat ship plane rocket tractor taxi ambulance scooter wheel engine anchor sail canoe
house school bridge castle tower temple mosque church market hospital library museum farm garden park zoo beach
island desert forest jungle mountain river lake cave volcano village palace prison factory station airport stadium
kitchen bathroom roof wall chimney fence well tent hut cinema bank shop office
sun moon star cloud rain snow wind storm rainbow lightning tree flower rose leaf grass seed root branch stone sand
mud ice fire smoke water wave shell feather bone horn tail web nest planet comet
hand foot eye ear nose mouth tooth hair heart finger knee elbow shoulder beard tongue brain
book pen pencil paper letter stamp map flag coin card ticket camera phone computer radio guitar drum piano violin
flute trumpet whistle ball kite balloon doll puzzle robot sword shield arrow bow cannon trophy medal magnet compass
telescope microscope dice chess gift envelope calendar statue fountain diamond gold silver pearl crystal bubble net
hook saw axe shovel screw wire pipe sink pyramid globe newspaper poster paint crayon chalk eraser ruler bench swing
slide tire parachute lantern torch
doctor nurse teacher farmer pilot chef king queen pirate soldier judge clown wizard artist singer baby
spring pitch seal crane palm trunk match club mole organ deck bark cell file scale spike staff yard note harp
mint throne court knight prince racket goal pool bishop board jack barn hay passport suitcase spark ash coal chest
bolt drill desk tank
`;

const BN = `
বিড়াল কুকুর ঘোড়া গরু ছাগল ভেড়া বাঘ সিংহ ভালুক শিয়াল খরগোশ ইঁদুর হাতি বানর উট জিরাফ হরিণ ব্যাঙ সাপ কচ্ছপ কুমির
হাঙর তিমি ডলফিন অক্টোপাস কাঁকড়া মাকড়সা মৌমাছি পিঁপড়া প্রজাপতি পেঁচা ঈগল টিয়া হাঁস মুরগি বাদুড় শামুক মাছ ময়ূর
কাক কবুতর মহিষ গাধা চিল বক শালিক দোয়েল ইলিশ চিংড়ি কেঁচো মশা মাছি টিকটিকি বেজি কাঠবিড়ালি
আম কলা কমলা লেবু আঙুর আনারস নারকেল তরমুজ কাঁঠাল লিচু পেঁপে পেয়ারা জাম আপেল গাজর আলু পেঁয়াজ টমেটো রসুন কুমড়া
বেগুন মরিচ শসা ভাত রুটি ডাল ডিম মধু দুধ চিনি লবণ দই রসগোল্লা পিঠা খিচুড়ি বিরিয়ানি চা শরবত মুড়ি চানাচুর জিলাপি
সন্দেশ পায়েস তেল ঘি পনির কেক বিস্কুট চকলেট আইসক্রিম সিঙারা ফুচকা মাংস
চেয়ার টেবিল খাট বালিশ কাঁথা কম্বল মশারি দরজা জানালা পর্দা আয়না ঘড়ি বাতি পাখা চাবি তালা বালতি ঝাড়ু মোমবাতি কেটলি
চামচ ছুরি প্লেট বাটি কাপ গ্লাস বোতল বয়াম কড়াই হাঁড়ি চুলা ফ্রিজ ঝুড়ি বাক্স ব্যাগ ছাতা তোয়ালে সাবান চিরুনি টুথব্রাশ
কাঁচি সুঁই সুতা বোতাম মই হাতুড়ি পেরেক দড়ি শিকল ঘণ্টা ব্যাটারি বাল্ব মাদুর হারিকেন কলসি দা বঁটি আলমারি টিভি
জামা শার্ট টুপি জুতা মোজা গ্লাভস চাদর শাড়ি লুঙ্গি পাঞ্জাবি কোট বেল্ট স্যান্ডেল আংটি মালা চশমা মুকুট মুখোশ
মানিব্যাগ গামছা চুড়ি নূপুর ওড়না হেলমেট জার্সি
গাড়ি বাস ট্রেন ট্রাক সাইকেল নৌকা জাহাজ প্লেন রকেট রিকশা ট্যাক্সি বাইক সিএনজি চাকা ইঞ্জিন নোঙর পাল লঞ্চ ভ্যান বেলুন
বাড়ি স্কুল ব্রিজ কেল্লা মিনার মন্দির মসজিদ গির্জা বাজার হাসপাতাল লাইব্রেরি জাদুঘর খামার বাগান পার্ক সমুদ্র দ্বীপ মরুভূমি
বন জঙ্গল পাহাড় নদী পুকুর গুহা গ্রাম রাজবাড়ি জেলখানা কারখানা স্টেশন এয়ারপোর্ট মাঠ রান্নাঘর ছাদ দেয়াল বেড়া কুয়া
টিউবওয়েল তাঁবু সিনেমা ব্যাংক দোকান অফিস উঠান ঘাট
সূর্য চাঁদ তারা মেঘ বৃষ্টি কুয়াশা বাতাস ঝড় রংধনু বিদ্যুৎ গাছ ফুল গোলাপ পাতা ঘাস বীজ শিকড় পাথর বালি কাদা বরফ আগুন
ধোঁয়া পানি ঢেউ ঝিনুক পালক হাড় শিং লেজ বাসা গ্রহ শাপলা পদ্ম বাঁশ
হাত পা চোখ কান নাক মুখ দাঁত চুল আঙুল হাঁটু কনুই কাঁধ দাড়ি জিভ মাথা পেট গোঁফ
বই কলম পেনসিল কাগজ চিঠি ডাকটিকিট ম্যাপ পতাকা কয়েন টিকিট ক্যামেরা মোবাইল কম্পিউটার রেডিও মাইক গিটার ঢোল তবলা
বাঁশি একতারা বল ঘুড়ি লাটিম পুতুল রোবট তলোয়ার ঢাল তীর ধনুক কামান বন্দুক ট্রফি মেডেল চুম্বক কম্পাস দূরবিন লুডু দাবা
তাস গিফট খাম মূর্তি ফোয়ারা হীরা সোনা রুপা মুক্তা বুদবুদ জাল বড়শি করাত কুড়াল কোদাল পাইপ কল পিরামিড গ্লোব পেপার
ফাইল রং চক রাবার স্কেল বেঞ্চ দোলনা টায়ার কুপি টর্চ
ডাক্তার নার্স টিচার চাষি পাইলট বাবুর্চি রাজা রানি ডাকাত সৈন্য পুলিশ জজ জাদুকর শিল্পী গায়ক বাচ্চা মাঝি জেলে
বাজ চাল কাঁটা হাল বৈঠা তাল গোলা হাতা কাঠি পাড় গুলি ফল কালি চর বেত মন্ত্রী ফিতা পাল্লা গুটি ঝুমকা হার শিল জোনাকি
ঢাক সেতার সিংহাসন লাঙল কাস্তে ধান খড় ছাই কয়লা খাতা রোদ টাকা পাপড়ি টিপ ছক্কা ব্যাট লাইন নোট চেক বোর্ড গোল ম্যাচ
`;

const listOf = (text: string) => text.split(/\s+/).filter(Boolean);

/** Every word a board can be dealt from, per language. */
export const GRID_WORD_LISTS: Record<WordLang, string[]> = { en: listOf(EN), bn: listOf(BN) };
