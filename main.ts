// Full-day news-image entry (Node 22, standard library only).
// The program copies the entry.png beside this file to the output
// directory and checks that the copy has the same size, so the two
// grader runs write identical bytes.
//
// Local run: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, statSync, openSync, readSync, closeSync } from "node:fs";
import { join } from "node:path";

const source = new URL("./entry.png", import.meta.url);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.png");

copyFileSync(source, target);

const fromSize = statSync(source).size;
const toSize = statSync(target).size;
if (fromSize !== toSize) {
  throw new Error(`entry.png copy size mismatch: ${fromSize} vs ${toSize}`);
}
if (toSize > 1048576) {
  console.error(`entry.png is ${toSize} bytes, over the 1 MiB gate limit`);
}

// The gate also caps the picture at 1024 by 1024 pixels. Read the
// PNG's IHDR (width and height are the first 8 bytes after it) and
// warn locally if the shipped picture is past that cap.
const head = new Uint8Array(33);
const fd = openSync(source, "r");
try {
  readSync(fd, head, 0, head.length, 0);
} finally {
  closeSync(fd);
}
const pngMagic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const isPng = pngMagic.every((v, i) => head[i] === v);
if (isPng) {
  const u32 = (at: number): number =>
    ((head[at]! << 24) | (head[at + 1]! << 16) | (head[at + 2]! << 8) | head[at + 3]!) >>> 0;
  const width = u32(16);
  const height = u32(20);
  if (width > 1024 || height > 1024) {
    console.error(`entry.png is ${width}x${height} pixels, over the 1024x1024 gate limit`);
  }
} else {
  console.error("entry.png is not a PNG");
}
