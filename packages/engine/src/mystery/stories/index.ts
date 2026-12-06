// Every murder mystery story. To add one, put it in its own file in this folder and list it here.
import type { Story } from '../story';
import grauhornChalet from './grauhorn-chalet';
import hollowHall from './hollow-hall';
import lighthouseBirthday from './lighthouse-birthday';
import holudNight from './holud-night';
import nightExpress from './night-express';
import premiereNight from './premiere-night';
import riverLaunch from './river-launch';
import seanceGala from './seance-gala';
import theOffsite from './the-offsite';
import zamindarWill from './zamindar-will';

export const STORIES: Story[] = [grauhornChalet, theOffsite, nightExpress, riverLaunch, lighthouseBirthday, holudNight, premiereNight, hollowHall, zamindarWill, seanceGala];
