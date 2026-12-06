// Topics for the hidden-word game. Every word and topic name has English; Bangla is optional, per word: leave it out
// and a room playing in Bangla shows the English instead (see `wordText`).
// Every topic has exactly 12 words (`GRID_WORDS`): they fill the 3×4 grid everyone sees, and a caught impostor guesses
// from it. The grid shows all of a topic's words, so a topic with more or fewer would not fit it.

export type WordLang = 'en' | 'bn';

/** How many words each topic has: the grid is 3 across and 4 down on a phone. */
export const GRID_WORDS = 12;

export interface Word {
  en: string;
  /** Optional: without it, the English is shown in Bangla too. */
  bn?: string;
}

/** A word (or topic name) in the given language, falling back to the English when it has no Bangla. */
export const wordText = (word: Word, lang: WordLang): string => (lang === 'bn' && word.bn?.trim() ? word.bn : word.en);

export interface Topic {
  id: string;
  name: Word;
  words: Word[];
}

const w = (en: string, bn?: string): Word => (bn ? { en, bn } : { en });

export const TOPICS: Topic[] = [
  // Every word shares something with at least two others in its topic ("ocean", "father", "masks", "lake"…), so a
  // vague clue fits several words. That overlap is what lets the impostor bluff and keeps clues hard to give.
  {
    id: 'movies',
    name: w('Movies', 'সিনেমা'),
    words: [
      w('Titanic'), w('Avatar'), w('Inception'), w('Interstellar'), w('The Dark Knight'), w('Avengers: Endgame'),
      w('Harry Potter'), w('The Lord of the Rings'), w('Jurassic Park'), w('Frozen'), w('The Lion King'), w('Finding Nemo'),
    ],
  },
  {
    id: 'tvShows',
    name: w('TV shows', 'টিভি শো'),
    words: [
      w('Friends'), w('The Office'), w('The Big Bang Theory'), w('Mr. Bean'), w('Breaking Bad'), w('Narcos'),
      w('Money Heist'), w('Squid Game'), w('Peaky Blinders'), w('Sherlock'), w('Game of Thrones'), w('Stranger Things'),
    ],
  },
  {
    id: 'cartoons',
    name: w('Childhood cartoons', 'ছোটবেলার কার্টুন'),
    words: [
      w('Meena', 'মীনা'), w('Tom and Jerry'), w('Oggy and the Cockroaches'), w('Doraemon', 'ডোরেমন'), w('Shin-chan', 'শিনচ্যান'), w('Popeye'),
      w('SpongeBob'), w('Ben 10'), w('Pokémon'), w('Scooby-Doo'), w('Powerpuff Girls'), w("Dexter's Laboratory"),
    ],
  },
  {
    id: 'heroes',
    name: w('Superheroes and villains', 'সুপারহিরো ও ভিলেন'),
    words: [
      w('Batman'), w('Spider-Man'), w('Superman'), w('Iron Man'), w('Wonder Woman'), w('Hulk'),
      w('Captain America'), w('Black Panther'), w('Deadpool'), w('Thanos'), w('Joker'), w('Loki'),
    ],
  },
  {
    id: 'dhaka',
    name: w('Dhaka neighbourhoods', 'ঢাকার এলাকা'),
    words: [
      w('Gulshan', 'গুলশান'), w('Banani', 'বনানী'), w('Bashundhara', 'বসুন্ধরা'), w('Dhanmondi', 'ধানমন্ডি'), w('Uttara', 'উত্তরা'), w('Mirpur', 'মিরপুর'),
      w('Mohammadpur', 'মোহাম্মদপুর'), w('Old Dhaka', 'পুরান ঢাকা'), w('Lalbagh', 'লালবাগ'), w('Motijheel', 'মতিঝিল'), w('Farmgate', 'ফার্মগেট'), w('Shahbagh', 'শাহবাগ'),
    ],
  },
  {
    id: 'streetFood',
    name: w('Street food', 'রাস্তার খাবার'),
    words: [
      w('Fuchka', 'ফুচকা'), w('Chotpoti', 'চটপটি'), w('Velpuri', 'ভেলপুরি'), w('Jhalmuri', 'ঝালমুড়ি'), w('Piyaju', 'পিঁয়াজু'), w('Beguni', 'বেগুনি'),
      w('Shingara', 'সিঙ্গারা'), w('Samosa', 'সমুচা'), w('Haleem', 'হালিম'), w('Bhapa pitha', 'ভাপা পিঠা'), w('Chitoi pitha', 'চিতই পিঠা'), w('Kulfi', 'কুলফি'),
    ],
  },
  {
    id: 'fruit',
    name: w('Fruit', 'ফল'),
    words: [
      w('Mango', 'আম'), w('Jackfruit', 'কাঁঠাল'), w('Lychee', 'লিচু'), w('Banana', 'কলা'), w('Guava', 'পেয়ারা'), w('Pineapple', 'আনারস'),
      w('Papaya', 'পেঁপে'), w('Watermelon', 'তরমুজ'), w('Coconut', 'নারকেল'), w('Orange', 'কমলা'), w('Apple', 'আপেল'), w('Grapes', 'আঙুর'),
    ],
  },
  {
    id: 'food',
    name: w('Food', 'খাবার'),
    words: [
      w('Biryani', 'বিরিয়ানি'), w('Khichuri', 'খিচুড়ি'), w('Fuchka', 'ফুচকা'), w('Pitha', 'পিঠা'), w('Hilsa', 'ইলিশ'), w('Paratha', 'পরোটা'),
      w('Haleem', 'হালিম'), w('Rosogolla', 'রসগোল্লা'), w('Mishti doi', 'মিষ্টি দই'), w('Shingara', 'সিঙ্গারা'), w('Jhalmuri', 'ঝালমুড়ি'), w('Pizza', 'পিৎজা'),
    ],
  },
  {
    id: 'animals',
    name: w('Animals', 'প্রাণী'),
    words: [
      w('Tiger', 'বাঘ'), w('Elephant', 'হাতি'), w('Crow', 'কাক'), w('Cow', 'গরু'), w('Cat', 'বিড়াল'), w('Dog', 'কুকুর'),
      w('Crocodile', 'কুমির'), w('Monkey', 'বানর'), w('Snake', 'সাপ'), w('Goat', 'ছাগল'), w('Owl', 'পেঁচা'), w('Fish', 'মাছ'),
    ],
  },
  {
    id: 'places',
    name: w('Places in town', 'শহরের জায়গা'),
    words: [
      w('Hospital', 'হাসপাতাল'), w('School', 'স্কুল'), w('Mosque', 'মসজিদ'), w('Market', 'বাজার'), w('Bank', 'ব্যাংক'), w('Cinema', 'সিনেমা হল'),
      w('Restaurant', 'রেস্তোরাঁ'), w('Park', 'পার্ক'), w('Airport', 'বিমানবন্দর'), w('Railway station', 'রেলস্টেশন'), w('Police station', 'থানা'), w('Library', 'লাইব্রেরি'),
    ],
  },
  {
    id: 'jobs',
    name: w('Jobs', 'পেশা'),
    words: [
      w('Doctor', 'ডাক্তার'), w('Teacher', 'শিক্ষক'), w('Farmer', 'কৃষক'), w('Rickshaw puller', 'রিকশাচালক'), w('Pilot', 'পাইলট'), w('Cook', 'রাঁধুনি'),
      w('Tailor', 'দর্জি'), w('Lawyer', 'উকিল'), w('Engineer', 'প্রকৌশলী'), w('Barber', 'নাপিত'), w('Journalist', 'সাংবাদিক'), w('Fisherman', 'জেলে'),
    ],
  },
  {
    id: 'games',
    name: w('Sports and games', 'খেলাধুলা'),
    words: [
      w('Cricket', 'ক্রিকেট'), w('Football', 'ফুটবল'), w('Kabaddi', 'কাবাডি'), w('Badminton', 'ব্যাডমিন্টন'), w('Chess', 'দাবা'), w('Carrom', 'ক্যারম'),
      w('Swimming', 'সাঁতার'), w('Tennis', 'টেনিস'), w('Ludo', 'লুডু'), w('Kite flying', 'ঘুড়ি ওড়ানো'), w('Boxing', 'বক্সিং'), w('Volleyball', 'ভলিবল'),
    ],
  },
  {
    id: 'home',
    name: w('Things at home', 'ঘরের জিনিস'),
    words: [
      w('Fan', 'পাখা'), w('Bed', 'খাট'), w('Mirror', 'আয়না'), w('Pillow', 'বালিশ'), w('Fridge', 'ফ্রিজ'), w('Television', 'টেলিভিশন'),
      w('Clock', 'ঘড়ি'), w('Umbrella', 'ছাতা'), w('Broom', 'ঝাড়ু'), w('Kettle', 'কেটলি'), w('Mosquito net', 'মশারি'), w('Pressure cooker', 'প্রেশার কুকার'),
    ],
  },
  {
    id: 'transport',
    name: w('Getting around', 'যানবাহন'),
    words: [
      w('Rickshaw', 'রিকশা'), w('CNG auto-rickshaw', 'সিএনজি'), w('Bus', 'বাস'), w('Train', 'ট্রেন'), w('Launch', 'লঞ্চ'), w('Boat', 'নৌকা'),
      w('Airplane', 'উড়োজাহাজ'), w('Bicycle', 'সাইকেল'), w('Motorbike', 'মোটরসাইকেল'), w('Truck', 'ট্রাক'), w('Ambulance', 'অ্যাম্বুলেন্স'), w('Helicopter', 'হেলিকপ্টার'),
    ],
  },
  {
    id: 'nature',
    name: w('Nature and weather', 'প্রকৃতি'),
    words: [
      w('Rain', 'বৃষ্টি'), w('Storm', 'ঝড়'), w('River', 'নদী'), w('Hill', 'পাহাড়'), w('Sea', 'সমুদ্র'), w('Moon', 'চাঁদ'),
      w('Rainbow', 'রংধনু'), w('Fog', 'কুয়াশা'), w('Forest', 'বন'), w('Thunder', 'বজ্রপাত'), w('Flood', 'বন্যা'), w('Sun', 'সূর্য'),
    ],
  },
  {
    id: 'celebrations',
    name: w('Celebrations', 'উৎসব'),
    words: [
      w('Eid', 'ঈদ'), w('Pohela Boishakh', 'পহেলা বৈশাখ'), w('Wedding', 'বিয়ে'), w('Birthday', 'জন্মদিন'), w('Durga Puja', 'দুর্গাপূজা'), w('Christmas', 'বড়দিন'),
      w('Gaye holud', 'গায়ে হলুদ'), w('Graduation', 'সমাবর্তন'), w('Picnic', 'পিকনিক'), w('Victory Day', 'বিজয় দিবস'), w('Iftar', 'ইফতার'), w('New Year’s Eve', 'থার্টি ফার্স্ট নাইট'),
    ],
  },
  {
    id: 'clothes',
    name: w('Clothes', 'পোশাক'),
    words: [
      w('Saree', 'শাড়ি'), w('Lungi', 'লুঙ্গি'), w('Panjabi', 'পাঞ্জাবি'), w('Jeans', 'জিন্স'), w('Shoes', 'জুতা'), w('Orna', 'ওড়না'),
      w('Cap', 'টুপি'), w('Sweater', 'সোয়েটার'), w('Raincoat', 'রেইনকোট'), w('Sandals', 'স্যান্ডেল'), w('Gloves', 'গ্লাভস'), w('Shirt', 'শার্ট'),
    ],
  },
  {
    id: 'school',
    name: w('School', 'পড়াশোনা'),
    words: [
      w('Pen', 'কলম'), w('Exam', 'পরীক্ষা'), w('Blackboard', 'ব্ল্যাকবোর্ড'), w('Homework', 'বাড়ির কাজ'), w('Calculator', 'ক্যালকুলেটর'), w('Map', 'মানচিত্র'),
      w('Dictionary', 'অভিধান'), w('Ruler', 'স্কেল'), w('Uniform', 'ইউনিফর্ম'), w('School bag', 'স্কুলব্যাগ'), w('Eraser', 'রাবার'), w('Report card', 'রিপোর্ট কার্ড'),
    ],
  },
];

export const topicById = (id: string) => TOPICS.find((t) => t.id === id);
