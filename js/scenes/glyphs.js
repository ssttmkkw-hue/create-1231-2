// Pixel lettering for the closing pictures of the two alternative second levels: 2027 and 新年快乐, one domino per pixel.
// Both pictures are px[row from the top][column from the left].
const DIG = {
  2: ['.####.', '######', '##..##', '....##', '....##', '...##.', '..##..', '.##...', '##....', '######', '######'],
  0: ['.####.', '######', '##..##', '##..##', '##..##', '##..##', '##..##', '##..##', '##..##', '######', '.####.'],
  7: ['######', '######', '....##', '....##', '...##.', '...##.', '..##..', '..##..', '..##..', '.##...', '.##...'],
};
const HAN = {
  新: ['...#......##.', '...#....##...', '#######.#....', '.#...#..#....', '..#.#...#####', '#######.#..#.', '...#....#..#.', '...#....#..#.', '#######.#..#.', '...#....#..#.', '.#.#.#..#..#.', '#..#..#.#..#.', '..##...#...#.'],
  年: ['...#.........', '...#.........', '..##########.', '..#...#......', '.#....#......', '#.....#......', '..#########..', '..#...#......', '..#...#......', '..#...#......', '#############', '......#......', '......#......'],
  快: ['..#....#.....', '..#....#.....', '..#....#.....', '..#.#######..', '#.##...#..#..', '#.#.#..#..#..', '#.#....#..#..', '..#.#########', '..#....#.....', '..#...#.#....', '..#...#.#....', '..#..#...#...', '..#.#.....##.'],
  乐: ['.........##..', '...######....', '..#..........', '..#...#......', '..#...#......', '.#....#......', '.###########.', '......#......', '...#..#..#...', '..#...#...#..', '.#....#....#.', '#...#.#.....#', '.....##......'],
};
const hash = (r, c) => { const s = Math.sin(r * 127.1 + c * 311.7) * 43758.5453; return s - Math.floor(s); };
const stamp = (rows, r0, c0, fn) => rows.forEach((row, j) => [...row].forEach((v, i) => { if (v === '#') fn(r0 + j, c0 + i, j / (rows.length - 1)); }));

// Plan A: a red paper scroll. 新年 over a cream band with 2027 over 快乐, a gold line round the edge.
export function scrollPicture(T) {
  const W = 31, H = 47, C = h => new T.Color(h), mix = (a, b, t) => a.clone().lerp(b, t), px = [];
  const gold = C('#e8ab35'), red0 = C('#c81f2a'), red1 = C('#a81522'), cream = C('#fff3d6'), ink = C('#b3121f');
  for (let r = 0; r < H; r++) {
    px.push([]);
    for (let c = 0; c < W; c++) {
      const edge = r === 0 || r === H - 1 || c === 0 || c === W - 1, band = r >= 17 && r <= 29;
      px[r].push(edge ? gold.clone() : r === 16 || r === 30 ? gold.clone() : band ? cream.clone().offsetHSL(0, 0, (hash(r, c) - 0.5) * 0.02) : mix(red0, red1, 0.5 * r / H + 0.3 * hash(r, c)));
    }
  }
  const letter = (r, c, v) => { px[r][c] = mix(C('#fff6cf'), C('#ffcf52'), v); };
  stamp(HAN.新, 2, 2, letter); stamp(HAN.年, 2, 16, letter); stamp(HAN.快, 32, 2, letter); stamp(HAN.乐, 32, 16, letter);
  [2, 0, 2, 7].forEach((d, i) => stamp(DIG[d], 18, 2 + i * 7, (r, c) => { px[r][c] = ink.clone(); }));
  return { px, W, H };
}

// Plan B: a wall of small lamps, all dark until the switch closes. Each lamp has the colour it burns with and the group it
// belongs to: 0-3 are the digits, 4-7 the characters, 8 the stars and lit windows, -1 stays dark.
export function lampPicture(T) {
  const W = 29, H = 47, C = h => new T.Color(h), mix = (a, b, t) => a.clone().lerp(b, t), px = [];
  for (let r = 0; r < H; r++) { px.push([]); for (let c = 0; c < W; c++) px[r].push({ on: mix(C('#0b1238'), C('#26306e'), r / H), g: -1 }); }
  const roofs = [2, 2, 3, 3, 1, 1, 3, 3, 3, 2, 2, 4, 4, 1, 1, 2, 2, 3, 3, 3, 1, 1, 4, 4, 2, 2, 3, 3, 1];
  roofs.forEach((h, c) => { for (let j = 0; j < h; j++) { const lit = hash(j + 3, c) > 0.5; px[H - 1 - j][c] = { on: C(lit ? '#ffc25a' : '#070b22'), g: lit ? 8 : -1 }; } });
  for (const [r, c] of [[0, 4], [0, 17], [0, 26], [0, 11]]) px[r][c] = { on: C('#cfe0ff'), g: 8 };
  [2, 0, 2, 7].forEach((d, i) => stamp(DIG[d], 2, 1 + i * 7, (r, c, v) => { px[r][c] = { on: mix(C('#ffe07a'), C('#ff9d2e'), v), g: i }; }));
  [['新', 15, 1], ['年', 15, 15], ['快', 29, 1], ['乐', 29, 15]].forEach(([ch, r0, c0], i) => stamp(HAN[ch], r0, c0, (r, c, v) => { px[r][c] = { on: mix(C('#fff4d2'), C('#ffdf9a'), v), g: 4 + i }; }));
  return { px, W, H };
}
