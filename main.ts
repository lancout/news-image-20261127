// Entry program for the news-image-20261127 bounty.
//
// The finished poster ships inside this repository as entry.png.
// This program's single job is to place that image where the harness
// expects it: <output-dir>/entry.png. The harness runs the program
// twice and requires identical bytes both times, so the copy must be
// a plain, deterministic file copy with no timestamps, no network
// access, and no randomness involved.

import { copyFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Resolve the repository root from this file's own location so the
// source image is found no matter which working directory the
// harness launches the program from.
const repoRoot = dirname(fileURLToPath(import.meta.url));
const sourceImage = join(repoRoot, "entry.png");

// The harness may point us at a custom output directory through the
// environment; fall back to the conventional /output location. An
// empty or whitespace-only value counts as unset, otherwise the
// destination would silently become a relative path.
const envOutputDir = process.env.MAKEFUN_OUTPUT_DIR?.trim();
const outputDir = envOutputDir ? envOutputDir : "/output";
const destination = join(outputDir, "entry.png");

if (!existsSync(sourceImage)) {
  console.error(
    `cannot write entry image: source poster is missing at ${sourceImage}`,
  );
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(sourceImage, destination);

const written = statSync(destination);
console.log(`wrote ${destination} (${written.size} bytes)`);
