// Entry for the make.fun bounty "Sum up 27 November's world news in one image"
// (news-image-20261127). Node 22, standard library only.
//
// The entry image is entry.png beside this file: an editorial poster that names
// Friday 27 November 2026 and sums up that day's world news in five vignettes.
// The program copies it to the output directory as entry.png.
//
// In the grader's container the output directory is /output. Locally, set
// MAKEFUN_OUTPUT_DIR to stand in for it:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// The gate takes a whole PNG or JPEG of at most 1 MiB; check the shipped file
// before copying so a bad image fails loudly here instead of at the gate.
const MAX_BYTES = 1024 * 1024;
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

const source = new URL('./entry.png', import.meta.url);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

if (!existsSync(source)) {
  throw new Error('entry.png is missing beside main.ts');
}

const { size } = statSync(source);
if (size > MAX_BYTES) {
  throw new Error(`entry.png is ${size} bytes, over the 1 MiB limit`);
}

const head = readFileSync(source).subarray(0, PNG_MAGIC.length);
const isPng = PNG_MAGIC.every((byte, i) => head[i] === byte);
const isJpeg = head[0] === 0xff && head[1] === 0xd8;
if (!isPng && !isJpeg) {
  throw new Error('entry.png is neither a PNG nor a JPEG');
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, join(outDir, 'entry.png'));
