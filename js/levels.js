// What can be played: the flower first, then one of three second levels. The current one is the default; plans A and B are
// alternatives to compare with it (see README).
import { LEVELS as BASE } from './scenes/newyear.js';
import { dinner } from './scenes/dinner.js';
import { lights } from './scenes/lights.js';

export const LEVELS = [...BASE, dinner, lights];
export const SECOND = 1;           // index of the first of the second levels
export const SECOND_DEFAULT = 1;   // the one that follows the flower: 1 current, 2 plan A, 3 plan B
// ?level=1, 2, a, b or a level id
export function levelIndex(want) {
  const w = String(want).toLowerCase(), named = { a: 'dinner', b: 'lights', '2a': 'dinner', '2b': 'lights' }[w] || w, i = LEVELS.findIndex(l => l.id === named);
  return i >= 0 ? i : Math.max(0, Math.min(SECOND, (+w || 1) - 1));
}
