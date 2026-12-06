// Every murder mystery story. To add one, put it in its own file in this folder and list it here.
import type { Story } from '../story';
import grauhornChalet from './grauhorn-chalet';
import hollowHall from './hollow-hall';
import holudNight from './holud-night';
import theOffsite from './the-offsite';
import zamindarWill from './zamindar-will';

export const STORIES: Story[] = [grauhornChalet, theOffsite, holudNight, hollowHall, zamindarWill];
