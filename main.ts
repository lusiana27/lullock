import { buildDossier } from "./vendor/makefun-game.ts";
import { cp, mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "out");

function isImageName(name: string): boolean {
  if (name.startsWith(".")) {
    return false;
  }
  const lower = name.toLowerCase();
  return lower.endsWith(".jpg") || lower.endsWith(".jpeg") || lower.endsWith(".png");
}

async function main(): Promise<void> {
  const gameDir = join(repoRoot, "game");
  const screenshotsDir = join(repoRoot, "screenshots");

  let gameStat;
  try {
    gameStat = await stat(gameDir);
  } catch {
    throw new Error(`pre-flight: game/ is missing in ${repoRoot}`);
  }
  if (!gameStat.isDirectory()) {
    throw new Error(`pre-flight: ${gameDir} is not a directory`);
  }
  let indexStat;
  try {
    indexStat = await stat(join(gameDir, "index.html"));
  } catch {
    throw new Error(`pre-flight: game/index.html is missing in ${gameDir}`);
  }
  if (!indexStat.isFile()) {
    throw new Error(`pre-flight: game/index.html in ${gameDir} is not a file`);
  }

  let entries: string[];
  try {
    entries = await readdir(screenshotsDir);
  } catch {
    throw new Error(`pre-flight: screenshots/ is missing in ${repoRoot}`);
  }
  const imageNames = entries.filter(isImageName).sort();
  if (imageNames.length < 3) {
    throw new Error(
      `pre-flight: ${screenshotsDir} holds only ${imageNames.length} image(s)` +
        `${imageNames.length > 0 ? ` (${imageNames.join(", ")})` : " (none found)"}; ` +
        `this entry needs 3-4 renders (JPG/PNG) in screenshots/ before it can be built`,
    );
  }

  await mkdir(outputDir, { recursive: true });
  await cp(gameDir, join(outputDir, "game"), { recursive: true });
  await cp(screenshotsDir, join(outputDir, "screenshots"), { recursive: true });

  const dossier = buildDossier(repoRoot, { text_max_bytes: 163840 });
  if (dossier.length > 1572864) {
    throw new Error(`dossier too large: ${dossier.length} bytes exceeds 1572864 bytes`);
  }
  const dossierPath = join(outputDir, "dossier.json");
  await writeFile(dossierPath, dossier);

  const copiedNames = (await readdir(join(outputDir, "screenshots")))
    .filter(isImageName)
    .sort();
  const copiesMatch =
    copiedNames.length === imageNames.length &&
    copiedNames.every((name, index) => name === imageNames[index]);
  if (!copiesMatch) {
    throw new Error(
      `copy check failed: screenshots in ${join(outputDir, "screenshots")} ` +
        `do not match the ${imageNames.length} image(s) in ${screenshotsDir}`,
    );
  }

  const raw = await readFile(dossierPath, "utf8");
  const parsed: { schema?: unknown; images?: unknown; cover?: unknown } = JSON.parse(raw);
  if (parsed.schema !== "makefun/dossier/v1") {
    throw new Error(`dossier check failed: schema is not "makefun/dossier/v1"`);
  }
  if (!Array.isArray(parsed.images) || parsed.images.length < 3 || parsed.images.length > 4) {
    throw new Error(
      `dossier check failed: images must hold 3-4 items, got ${Array.isArray(parsed.images) ? parsed.images.length : "not an array"}`,
    );
  }
  if (parsed.cover !== 0) {
    throw new Error(`dossier check failed: cover must be 0, got ${String(parsed.cover)}`);
  }

  console.log(
    `dossier: ${dossierPath} (${dossier.length} bytes), ${parsed.images.length} images, cover 0`,
  );
  console.log(`copied game/ and screenshots/ to ${outputDir}`);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
});
