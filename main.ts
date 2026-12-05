// news-image-20261205 entry: copy the built front page to the output path.
// Runs on Node 22 with the standard library only and no network access.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, 'entry.png');
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const target = join(outDir, 'entry.png');

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);
if (statSync(source).size !== statSync(target).size) {
  throw new Error('entry.png copy is incomplete: output size differs from source');
}

// Local pre-submit sanity check: the gate refuses a picture past 1 MiB or
// 1024x1024, or one that is not a whole PNG/JPEG. This only names a problem;
// the gate itself decides.
const bytes = readFileSync(target);
const size = statSync(target).size;
if (size > 1048576) console.error(`picture cap: entry.png is ${size} bytes (max 1048576)`);
const pngMagic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const isPng = pngMagic.every((v, i) => bytes[i] === v);
if (!isPng) {
  console.error('picture: entry.png is not a PNG');
} else {
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width > 1024 || height > 1024) {
    console.error(`picture cap: entry.png is ${width}x${height} pixels (max 1024x1024)`);
  }
}
