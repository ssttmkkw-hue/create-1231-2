// What can be played: the flower first, then one of four second levels. Plan C (the newest) is the default; the current
// one and plans A and B are kept to compare with it (see README).
import { LEVELS as BASE } from './scenes/newyear.js';
import { dinner } from './scenes/dinner.js';
import { lights } from './scenes/lights.js';
import { planc } from './scenes/planc.js';

export const LEVELS = [...BASE, dinner, lights, planc];
export const SECOND = 1;           // index of the first of the second levels
export const SECOND_DEFAULT = 4;   // the one that follows the flower: 1 current, 2 plan A, 3 plan B, 4 plan C
// ?level=1, 2, a, b or a level id
export function levelIndex(want) {
  const w = String(want).toLowerCase(), named = { a: 'dinner', b: 'lights', c: 'planc', '2a': 'dinner', '2b': 'lights', '2c': 'planc' }[w] || w, i = LEVELS.findIndex(l => l.id === named);
  return i >= 0 ? i : Math.max(0, Math.min(SECOND, (+w || 1) - 1));
}
