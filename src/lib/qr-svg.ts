const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);

(() => {
  let value = 1;
  for (let i = 0; i < 255; i += 1) {
    EXP[i] = value;
    LOG[value] = i;
    value <<= 1;
    if (value & 0x100) value ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) EXP[i] = EXP[i - 255];
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return EXP[LOG[a] + LOG[b]];
}

function rsGenerator(degree: number): number[] {
  let poly = [1];
  for (let i = 0; i < degree; i += 1) {
    const next = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], EXP[i]);
    }
    poly = next;
  }
  return poly;
}

function rsEncode(data: number[], ecCount: number): number[] {
  const gen = rsGenerator(ecCount);
  const ecc = new Array(ecCount).fill(0);
  for (const byte of data) {
    const factor = byte ^ ecc[0];
    ecc.shift();
    ecc.push(0);
    if (factor === 0) continue;
    for (let i = 0; i < ecCount; i += 1) {
      ecc[i] ^= gfMul(gen[i + 1], factor);
    }
  }
  return ecc;
}

type VersionSpec = {
  version: number;
  size: number;
  dataCodewords: number;
  ecCodewords: number;
  blocks: number;
  alignment: number[];
};

const VERSIONS_M: VersionSpec[] = [
  { version: 1, size: 21, dataCodewords: 16, ecCodewords: 10, blocks: 1, alignment: [] },
  { version: 2, size: 25, dataCodewords: 28, ecCodewords: 16, blocks: 1, alignment: [6, 18] },
  { version: 3, size: 29, dataCodewords: 44, ecCodewords: 26, blocks: 1, alignment: [6, 22] },
  { version: 4, size: 33, dataCodewords: 64, ecCodewords: 18, blocks: 2, alignment: [6, 26] },
  { version: 5, size: 37, dataCodewords: 86, ecCodewords: 24, blocks: 2, alignment: [6, 30] },
  { version: 6, size: 41, dataCodewords: 108, ecCodewords: 16, blocks: 4, alignment: [6, 34] },
  { version: 7, size: 45, dataCodewords: 124, ecCodewords: 18, blocks: 4, alignment: [6, 22, 38] },
  { version: 8, size: 49, dataCodewords: 154, ecCodewords: 22, blocks: 4, alignment: [6, 24, 42] },
  { version: 9, size: 53, dataCodewords: 182, ecCodewords: 22, blocks: 5, alignment: [6, 26, 46] },
  { version: 10, size: 57, dataCodewords: 216, ecCodewords: 26, blocks: 5, alignment: [6, 28, 50] },
];

function chooseVersion(byteLength: number): VersionSpec {
  for (const spec of VERSIONS_M) {
    const lengthBits = spec.version < 10 ? 8 : 16;
    const needed = 4 + lengthBits + byteLength * 8 + 4;
    if (Math.ceil(needed / 8) <= spec.dataCodewords) return spec;
  }
  throw new Error("QR payload is too long for the local encoder");
}

function encodeData(bytes: number[], spec: VersionSpec): number[] {
  const bits: number[] = [];
  const push = (value: number, length: number) => {
    for (let i = length - 1; i >= 0; i -= 1) bits.push((value >>> i) & 1);
  };
  push(0b0100, 4);
  push(bytes.length, spec.version < 10 ? 8 : 16);
  for (const byte of bytes) push(byte, 8);
  const capacity = spec.dataCodewords * 8;
  const terminator = Math.min(4, capacity - bits.length);
  for (let i = 0; i < terminator; i += 1) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);
  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    data.push(bits.slice(i, i + 8).reduce((sum, bit) => (sum << 1) | bit, 0));
  }
  const pads = [0xec, 0x11];
  let padIndex = 0;
  while (data.length < spec.dataCodewords) {
    data.push(pads[padIndex % 2]);
    padIndex += 1;
  }
  return data;
}

function interleave(data: number[], spec: VersionSpec): number[] {
  const blockData = Math.floor(spec.dataCodewords / spec.blocks);
  const shortBlocks = spec.blocks - (spec.dataCodewords % spec.blocks);
  const dataBlocks: number[][] = [];
  const ecBlocks: number[][] = [];
  let offset = 0;
  for (let i = 0; i < spec.blocks; i += 1) {
    const size = blockData + (i < shortBlocks ? 0 : 1);
    const block = data.slice(offset, offset + size);
    offset += size;
    dataBlocks.push(block);
    ecBlocks.push(rsEncode(block, spec.ecCodewords));
  }
  const result: number[] = [];
  const maxData = Math.max(...dataBlocks.map((block) => block.length));
  for (let i = 0; i < maxData; i += 1) {
    for (const block of dataBlocks) {
      if (i < block.length) result.push(block[i]);
    }
  }
  for (let i = 0; i < spec.ecCodewords; i += 1) {
    for (const block of ecBlocks) result.push(block[i]);
  }
  return result;
}

function bit(value: number, index: number): boolean {
  return ((value >>> index) & 1) === 1;
}

function formatBits(mask: number): number {
  const data = (0b00 << 3) | mask;
  let bits = data << 10;
  for (let i = 14; i >= 10; i -= 1) {
    if (bit(bits, i)) bits ^= 0b10100110111 << (i - 10);
  }
  return ((data << 10) | bits) ^ 0b101010000010010;
}

function versionBits(version: number): number {
  let bits = version << 12;
  for (let i = 17; i >= 12; i -= 1) {
    if (bit(bits, i)) bits ^= 0b1111100100101 << (i - 12);
  }
  return (version << 12) | bits;
}

type Matrix = (boolean | null)[][];

function emptyMatrix(size: number): Matrix {
  return Array.from({ length: size }, () => Array<boolean | null>(size).fill(null));
}

function setFinder(matrix: Matrix, row: number, col: number) {
  for (let r = -1; r <= 7; r += 1) {
    for (let c = -1; c <= 7; c += 1) {
      const rr = row + r;
      const cc = col + c;
      if (rr < 0 || cc < 0 || rr >= matrix.length || cc >= matrix.length) continue;
      const on =
        r >= 0 &&
        r <= 6 &&
        c >= 0 &&
        c <= 6 &&
        (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
      matrix[rr][cc] = on;
    }
  }
}

function setAlignment(matrix: Matrix, positions: number[]) {
  for (const row of positions) {
    for (const col of positions) {
      if (matrix[row][col] !== null) continue;
      for (let r = -2; r <= 2; r += 1) {
        for (let c = -2; c <= 2; c += 1) {
          matrix[row + r][col + c] = Math.max(Math.abs(r), Math.abs(c)) !== 1;
        }
      }
    }
  }
}

function reserveFormat(matrix: Matrix) {
  const size = matrix.length;
  for (let i = 0; i < 9; i += 1) {
    if (matrix[8][i] === null) matrix[8][i] = false;
    if (matrix[i][8] === null) matrix[i][8] = false;
  }
  for (let i = 0; i < 8; i += 1) {
    if (matrix[8][size - 1 - i] === null) matrix[8][size - 1 - i] = false;
    if (matrix[size - 1 - i][8] === null) matrix[size - 1 - i][8] = false;
  }
  matrix[size - 8][8] = true;
}

function placeTiming(matrix: Matrix) {
  for (let i = 8; i < matrix.length - 8; i += 1) {
    const on = i % 2 === 0;
    if (matrix[6][i] === null) matrix[6][i] = on;
    if (matrix[i][6] === null) matrix[i][6] = on;
  }
}

function placeVersion(matrix: Matrix, version: number) {
  if (version < 7) return;
  const bits = versionBits(version);
  const size = matrix.length;
  for (let i = 0; i < 18; i += 1) {
    const on = bit(bits, i);
    const a = Math.floor(i / 3);
    const b = (i % 3) + size - 11;
    matrix[a][b] = on;
    matrix[b][a] = on;
  }
}

function maskFn(mask: number, row: number, col: number): boolean {
  switch (mask) {
    case 0:
      return (row + col) % 2 === 0;
    case 1:
      return row % 2 === 0;
    case 2:
      return col % 3 === 0;
    case 3:
      return (row + col) % 3 === 0;
    case 4:
      return (Math.floor(row / 2) + Math.floor(col / 3)) % 2 === 0;
    case 5:
      return ((row * col) % 2) + ((row * col) % 3) === 0;
    case 6:
      return (((row * col) % 2) + ((row * col) % 3)) % 2 === 0;
    case 7:
      return (((row + col) % 2) + ((row * col) % 3)) % 2 === 0;
    default:
      throw new Error(`Unknown QR mask ${mask}`);
  }
}

function placeData(matrix: Matrix, codewords: number[], mask: number) {
  const size = matrix.length;
  const bits: boolean[] = [];
  for (const word of codewords) {
    for (let i = 7; i >= 0; i -= 1) bits.push(bit(word, i));
  }
  let index = 0;
  let upward = true;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col -= 1;
    for (let i = 0; i < size; i += 1) {
      const row = upward ? size - 1 - i : i;
      for (const current of [col, col - 1]) {
        if (matrix[row][current] !== null) continue;
        const value = index < bits.length ? bits[index] : false;
        index += 1;
        matrix[row][current] = maskFn(mask, row, current) ? !value : value;
      }
    }
    upward = !upward;
  }
}

function placeFormat(matrix: Matrix, mask: number) {
  const bits = formatBits(mask);
  const size = matrix.length;
  const positionsA: Array<[number, number]> = [
    [8, 0],
    [8, 1],
    [8, 2],
    [8, 3],
    [8, 4],
    [8, 5],
    [8, 7],
    [8, 8],
    [7, 8],
    [5, 8],
    [4, 8],
    [3, 8],
    [2, 8],
    [1, 8],
    [0, 8],
  ];
  const positionsB: Array<[number, number]> = [
    [size - 1, 8],
    [size - 2, 8],
    [size - 3, 8],
    [size - 4, 8],
    [size - 5, 8],
    [size - 6, 8],
    [size - 7, 8],
    [8, size - 8],
    [8, size - 7],
    [8, size - 6],
    [8, size - 5],
    [8, size - 4],
    [8, size - 3],
    [8, size - 2],
    [8, size - 1],
  ];
  for (let i = 0; i < 15; i += 1) {
    const on = bit(bits, 14 - i);
    matrix[positionsA[i][0]][positionsA[i][1]] = on;
    matrix[positionsB[i][0]][positionsB[i][1]] = on;
  }
}

function penalty(matrix: boolean[][]): number {
  const size = matrix.length;
  let score = 0;
  const runScore = (line: boolean[]) => {
    let run = 1;
    for (let i = 1; i < line.length; i += 1) {
      if (line[i] === line[i - 1]) run += 1;
      else {
        if (run >= 5) score += run - 2;
        run = 1;
      }
    }
    if (run >= 5) score += run - 2;
  };
  for (let i = 0; i < size; i += 1) {
    runScore(matrix[i]);
    runScore(matrix.map((row) => row[i]));
  }
  for (let r = 0; r < size - 1; r += 1) {
    for (let c = 0; c < size - 1; c += 1) {
      const value = matrix[r][c];
      if (value === matrix[r][c + 1] && value === matrix[r + 1][c] && value === matrix[r + 1][c + 1]) score += 3;
    }
  }
  const finder = [true, false, true, true, true, false, true, false, false, false, false];
  const finderRev = [...finder].reverse();
  const hasPattern = (line: boolean[], pattern: boolean[], start: number) =>
    pattern.every((value, index) => line[start + index] === value);
  for (let i = 0; i < size; i += 1) {
    for (let j = 0; j <= size - 11; j += 1) {
      if (hasPattern(matrix[i], finder, j) || hasPattern(matrix[i], finderRev, j)) score += 40;
      const column = matrix.map((row) => row[i]);
      if (hasPattern(column, finder, j) || hasPattern(column, finderRev, j)) score += 40;
    }
  }
  const dark = matrix.flat().filter(Boolean).length;
  score += Math.floor(Math.abs((dark * 100) / (size * size) - 50) / 5) * 10;
  return score;
}

function buildMatrix(text: string, mask: number): boolean[][] {
  const bytes = Array.from(new TextEncoder().encode(text));
  const spec = chooseVersion(bytes.length);
  const data = encodeData(bytes, spec);
  const codewords = interleave(data, spec);
  const reserved = emptyMatrix(spec.size);
  setFinder(reserved, 0, 0);
  setFinder(reserved, 0, spec.size - 7);
  setFinder(reserved, spec.size - 7, 0);
  setAlignment(reserved, spec.alignment);
  placeTiming(reserved);
  reserveFormat(reserved);
  placeVersion(reserved, spec.version);
  const matrix = reserved.map((row) => row.slice());
  placeData(matrix, codewords, mask);
  placeFormat(matrix, mask);
  return matrix.map((row) => row.map((cell) => Boolean(cell)));
}

export function qrMatrix(text: string): boolean[][] {
  let best = buildMatrix(text, 0);
  let bestScore = penalty(best);
  for (let mask = 1; mask < 8; mask += 1) {
    const candidate = buildMatrix(text, mask);
    const score = penalty(candidate);
    if (score < bestScore) {
      best = candidate;
      bestScore = score;
    }
  }
  return best;
}

export function qrSvg(text: string, options?: { moduleSize?: number; quietZone?: number; title?: string }): string {
  const matrix = qrMatrix(text);
  const moduleSize = options?.moduleSize ?? 8;
  const quiet = options?.quietZone ?? 4;
  const dim = (matrix.length + quiet * 2) * moduleSize;
  const title = options?.title ?? "QR code";
  const rects: string[] = [];
  for (let row = 0; row < matrix.length; row += 1) {
    for (let col = 0; col < matrix.length; col += 1) {
      if (!matrix[row][col]) continue;
      const x = (col + quiet) * moduleSize;
      const y = (row + quiet) * moduleSize;
      rects.push(`<rect x="${x}" y="${y}" width="${moduleSize}" height="${moduleSize}"/>`);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" role="img" aria-label="${title}" shape-rendering="crispEdges"><rect width="${dim}" height="${dim}" fill="#fff"/><g fill="#12211c">${rects.join("")}</g></svg>`;
}
