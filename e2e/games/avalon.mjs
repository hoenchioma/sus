import { playQuest } from './quest.mjs';

// No preset tapped: a new room starts on Full, with Full's team sizes for 10 players.
export const play = (browser, base, artifacts) => playQuest(browser, base, artifacts, { skin: 'avalon', players: 10, teams: [3, 4, 4, 5, 5] });
