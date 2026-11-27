// DealHunt — Black Friday deal finder hand-in (Node 22, standard library only).
//
// What this program does: it takes the finished site (the static files in
// app/ and the browser screenshots in screenshots/) and lays them out in the
// output directory the grader reads, then writes dossier.json there with the
// vendored make.fun library, so the judge can see the screenshots, the
// first-load size and the site's source. Outside the grader, set
// MAKEFUN_OUTPUT_DIR to a folder of your own, for example:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The two folders it copies must already exist next to this file; the vendor
// copy of makefun-frontend.ts is left exactly as the kit shipped it. The
// output folder itself is never deleted — in the grader it is a mounted
// volume, so only its contents are cleared before each hand-in.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// The repository root is the folder this file lives in.
const repoRoot = dirname(fileURLToPath(import.meta.url));

// The grader hands us /output; locally MAKEFUN_OUTPUT_DIR stands in for it.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const siteDir = join(repoRoot, "app");
const shotsDir = join(repoRoot, "screenshots");

// Make the output folder ready for a fresh hand-in without ever touching
// the folder itself: create it when it is missing, then delete only what
// sits inside it, entry by entry. The folder must survive because the
// grader mounts it as a volume — deleting the mount point itself fails —
// while anything left over from an earlier run would be handed in too, so
// each child (file or folder) is removed on its own before we copy in.
function emptyOutput(path) {
  mkdirSync(path, { recursive: true });
  for (const child of readdirSync(path)) {
    rmSync(join(path, child), { recursive: true, force: true });
  }
}

// Copy the site, then the screenshots, into an emptied output folder. The
// dossier is built from the copied files, never from the repository, so the
// bytes the judge reads are exactly the bytes that were handed in.
emptyOutput(outputDir);
cpSync(siteDir, join(outputDir, "app"), { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outputDir, "screenshots"), { recursive: true });
}

// Caps from the scorer: at most 4 screenshots of 256 KiB each, app/ at most
// 993 entries and 16 MiB, and the dossier text at most 160 KiB.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);
