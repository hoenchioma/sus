// Every murder mystery story. To add one, put it in its own file in this folder and list it here.
import type { Story } from '../story';
import grauhornChalet from './grauhorn-chalet';
import hollowHall from './hollow-hall';
import theOffsite from './the-offsite';

export const STORIES: Story[] = [grauhornChalet, theOffsite, hollowHall];
