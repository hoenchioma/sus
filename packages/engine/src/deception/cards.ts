// Original, short card and scene lists for a phone game. No artwork or card text from the boxed game is used.
export const CLUES = [
  'bus ticket', 'paper crane', 'broken button', 'key ring', 'coffee cup', 'silk ribbon', 'postcard', 'coin',
  'paintbrush', 'raincoat', 'notebook', 'chess piece', 'flower pot', 'wristwatch', 'glove', 'shopping bag',
  'battery', 'eyeglasses', 'earring', 'screwdriver', 'candle', 'shoelace', 'book', 'train map',
  'tissue', 'photograph', 'pencil', 'scarf', 'umbrella', 'water bottle', 'hair clip', 'matchbox',
  'phone case', 'receipt', 'wallet', 'toy car', 'seashell', 'lunch box', 'comb', 'envelope',
  'badge', 'flashlight', 'soap', 'spoon', 'ring', 'handkerchief', 'flower', 'playing card',
  'sunglasses', 'newspaper', 'lip balm', 'lanyard', 'earphones', 'tape measure', 'pen', 'belt',
] as const;

export const MEANS = [
  'kitchen knife', 'rope', 'heavy vase', 'poisoned drink', 'pillow', 'car', 'electrical wire', 'hammer',
  'glass shard', 'medication', 'brick', 'fire', 'scissors', 'water', 'metal pipe', 'plastic bag',
  'garden tool', 'staircase', 'gas leak', 'baseball bat', 'broken bottle', 'fishing line',
  'allergic food', 'construction equipment', 'chair', 'acid', 'heavy book', 'crossbow',
  'chainsaw', 'frying pan', 'stone', 'pesticide', 'frozen object', 'syringe', 'power drill',
  'wooden plank', 'boiling water', 'metal chain', 'car exhaust', 'sharp fence', 'fallen shelf',
  'animal trap', 'window', 'razor', 'weight', 'nail gun', 'chemical cleaner', 'cable',
  'loose railing', 'falling sign', 'broken ladder', 'heavy lamp', 'open manhole', 'heater',
  'loose tile', 'forklift', 'crumbling wall', 'faulty appliance', 'collapsing scaffold', 'hot oil',
] as const;

export interface SceneTile { id: string; title: string; options: readonly string[]; }
export const CAUSE: SceneTile = {
  id: 'cause', title: 'Cause of death',
  options: ['Bleeding', 'Blunt trauma', 'Suffocation', 'Poisoning', 'Burns', 'Accident'],
};
export const LOCATIONS: SceneTile[] = [
  { id: 'location-home', title: 'Location', options: ['Kitchen', 'Bedroom', 'Bathroom', 'Garden', 'Hallway', 'Garage'] },
  { id: 'location-city', title: 'Location', options: ['Station', 'Cafe', 'Street', 'Park', 'Office', 'Shop'] },
  { id: 'location-work', title: 'Location', options: ['Warehouse', 'Lab', 'School', 'Hospital', 'Hotel', 'Construction site'] },
  { id: 'location-outdoors', title: 'Location', options: ['Beach', 'Forest', 'Bridge', 'Farm', 'Riverbank', 'Playground'] },
];
export const SCENES: SceneTile[] = [
  { id: 'weather', title: 'Weather', options: ['Clear', 'Rain', 'Wind', 'Heat', 'Cold', 'Fog'] },
  { id: 'time', title: 'Time', options: ['Dawn', 'Morning', 'Noon', 'Afternoon', 'Evening', 'Night'] },
  { id: 'motive', title: 'Motive', options: ['Money', 'Revenge', 'Fear', 'Jealousy', 'Mistake', 'Unknown'] },
  { id: 'trace', title: 'Trace left behind', options: ['Footprint', 'Fiber', 'Smell', 'Scratch', 'Stain', 'Nothing'] },
  { id: 'victim', title: 'Victim', options: ['Child', 'Student', 'Worker', 'Traveler', 'Elder', 'Unknown'] },
  { id: 'object', title: 'Object material', options: ['Metal', 'Glass', 'Paper', 'Fabric', 'Plastic', 'Wood'] },
  { id: 'noise', title: 'Sound', options: ['Shout', 'Crash', 'Engine', 'Music', 'Silence', 'Water'] },
  { id: 'condition', title: 'Scene condition', options: ['Tidy', 'Messy', 'Wet', 'Burned', 'Broken', 'Cleaned'] },
  { id: 'relationship', title: 'Relationship', options: ['Family', 'Friend', 'Colleague', 'Stranger', 'Rival', 'Neighbor'] },
  { id: 'movement', title: 'Movement', options: ['Walked', 'Drove', 'Ran', 'Climbed', 'Fell', 'Stayed'] },
  { id: 'clothing', title: 'Clothing', options: ['Formal', 'Casual', 'Uniform', 'Sportswear', 'Coat', 'Disguise'] },
  { id: 'duration', title: 'Duration', options: ['Instant', 'Minutes', 'Hours', 'Days', 'Unclear', 'Repeated'] },
];

