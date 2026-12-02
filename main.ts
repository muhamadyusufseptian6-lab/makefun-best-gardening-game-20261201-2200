// main.ts — Mira's Emberleaf Garden, hand-in program.
//
// What it does, in order:
//   1. works out where this repository lives (from this file, never cwd)
//   2. empties the output directory's contents without deleting the dir
//   3. copies game/ and screenshots/ into it, file by file, in sorted order
//   4. writes /output/dossier.json with buildDossier from vendor/makefun-game.ts
//
// Node 22, standard library only. Deterministic: the same repository
// always produces the same bytes, so the grader's two runs agree.

import { buildDossier } from './vendor/makefun-game.ts';
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// The dossier caps this bounty binds: text 160 KiB, at most 4 screenshots
// of 256 KiB each, game/ at most 993 entries and 48 MiB, paths at most
// 1,000 bytes — the numbers competition.yaml and RULES.txt state.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function entryRoot(): string {
  // import.meta.url is this file; its directory is the repository root.
  return dirname(fileURLToPath(import.meta.url));
}

function outputDir(): string {
  // Outside the grader MAKEFUN_OUTPUT_DIR stands in for /output.
  return process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
}

function emptyDirectory(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir).sort()) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

function copyTree(sourceDir: string, targetDir: string): void {
  mkdirSync(targetDir, { recursive: true });
  for (const name of readdirSync(sourceDir).sort()) {
    const from = join(sourceDir, name);
    const to = join(targetDir, name);
    const info = statSync(from);
    if (info.isDirectory()) {
      copyTree(from, to);
    } else if (info.isFile()) {
      copyFileSync(from, to);
    }
    // Anything else (symlinks included) is skipped: the gate only
    // accepts plain files and directories under game/.
  }
}

function main(): void {
  const root = entryRoot();
  const out = outputDir();
  // Preflight: a missing game/index.html means the entry is broken, and
  // failing here with a plain message beats a confusing dossier error.
  const indexHtml = join(root, 'game', 'index.html');
  if (!existsSync(indexHtml)) {
    throw new Error('main.ts: game/index.html is missing under ' + root);
  }
  emptyDirectory(out);
  copyTree(join(root, 'game'), join(out, 'game'));
  copyTree(join(root, 'screenshots'), join(out, 'screenshots'));
  const dossier = buildDossier(out, DOSSIER_CAPS);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(
    'wrote ' + out + '/dossier.json (' + dossier.length + ' bytes) from ' +
    readdirSync(join(out, 'game')).length + ' game entries and ' +
    readdirSync(join(out, 'screenshots')).length + ' screenshots'
  );
}

main();
