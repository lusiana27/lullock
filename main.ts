// Lullock — hand-in program.
//
// Run from the repository root:
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// It copies the game (game/) and its four judge screenshots (screenshots/)
// into the output directory, then writes dossier.json there — the dossier
// the house library builds from those same files. Outside the grader the
// MAKEFUN_OUTPUT_DIR environment variable stands in for /output; with no
// variable set the output goes to out/ next to this file.
//
// Standard library only, no network, no build step. Node 22 runs this file
// as it is.

import { cp, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { buildDossier } from "./vendor/makefun-game.ts";

// The dossier house caps its source text at 160 KiB. Lullock's sources are
// far under that, so the cap never bites — it is passed along because the
// library asks for it.
const TEXT_CAP_BYTES = 163_840;

// A dossier must stay under 1.5 MiB. Checked after writing, so a surprise
// here fails loudly instead of shipping a dossier the gate would refuse.
const DOSSIER_CAP_BYTES = 1_572_864;

const GAME_DIR = "game";
const SHOTS_DIR = "screenshots";
const DOSSIER_FILE = "dossier.json";

// The repository root is the directory this file lives in.
const repoRoot = dirname(fileURLToPath(import.meta.url));

// Where the artifact goes: the environment's directory, or out/ under the
// working directory when the variable is absent.
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "out");

async function mustBeDirectory(path: string, label: string): Promise<void> {
  const info = await stat(path).catch(() => null);
  if (!info || !info.isDirectory()) {
    throw new Error(`Lullock: ${label} is missing — expected a directory at ${path}`);
  }
}

async function copyTree(source: string, target: string): Promise<void> {
  await cp(source, target, { recursive: true });
}

async function main(): Promise<void> {
  const gameSource = join(repoRoot, GAME_DIR);
  const shotsSource = join(repoRoot, SHOTS_DIR);
  await mustBeDirectory(gameSource, "game/");
  await mustBeDirectory(shotsSource, "screenshots/");

  await mkdir(outputDir, { recursive: true });

  // The judged artifact: the whole game, the screenshots, and the dossier.
  await copyTree(gameSource, join(outputDir, GAME_DIR));
  await copyTree(shotsSource, join(outputDir, SHOTS_DIR));

  // The dossier is built from the repository's own game/ and screenshots/,
  // never from the copies just written, so the source of truth stays the
  // files under version control.
  const dossier = await buildDossier(repoRoot, { text_max_bytes: TEXT_CAP_BYTES });
  const dossierPath = join(outputDir, DOSSIER_FILE);
  await writeFile(dossierPath, dossier);

  const written = await stat(dossierPath);
  if (written.size > DOSSIER_CAP_BYTES) {
    throw new Error(
      `Lullock: dossier.json is ${written.size} bytes, over the ${DOSSIER_CAP_BYTES} byte cap`,
    );
  }

  // Read back what was written and confirm it is the dossier the judge
  // expects: the right schema, three or four screenshots, the first one
  // the cover. A dossier that fails this never leaves the machine quietly.
  const check = JSON.parse(await readFile(dossierPath, "utf8")) as {
    schema?: unknown;
    images?: unknown[];
    cover?: unknown;
  };
  if (check.schema !== "makefun/dossier/v1") {
    throw new Error(`Lullock: dossier.json has unexpected schema ${String(check.schema)}`);
  }
  if (!Array.isArray(check.images) || check.images.length < 3 || check.images.length > 4) {
    throw new Error(
      `Lullock: dossier.json holds ${Array.isArray(check.images) ? check.images.length : "no"} images, expected 3 or 4`,
    );
  }
  if (check.cover !== 0) {
    throw new Error(`Lullock: dossier.json cover is ${String(check.cover)}, expected 0`);
  }

  console.log(
    `Lullock: wrote ${dossierPath} (${written.size} bytes, ${check.images.length} images, cover 0)`,
  );
  console.log(`Lullock: game/ and screenshots/ copied to ${outputDir}`);
}

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
