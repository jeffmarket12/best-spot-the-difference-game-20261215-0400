import { buildDossier } from './vendor/makefun-game.ts';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const outputDir = '/output';

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Clean only entries INSIDE output dir, never delete output dir itself
for (const entry of fs.readdirSync(outputDir)) {
  const fullPath = path.join(outputDir, entry);
  fs.rmSync(fullPath, { recursive: true, force: true });
}

function copyRecursive(src: string, dest: string) {
  if (!fs.existsSync(src)) return;
  if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
  for (const item of fs.readdirSync(src)) {
    const sPath = path.join(src, item);
    const dPath = path.join(dest, item);
    if (fs.lstatSync(sPath).isDirectory()) {
      copyRecursive(sPath, dPath);
    } else {
      fs.copyFileSync(sPath, dPath);
    }
  }
}

// Copy game/ and screenshots/ if present
copyRecursive(path.join(__dirname, 'game'), path.join(outputDir, 'game'));
copyRecursive(path.join(__dirname, 'screenshots'), path.join(outputDir, 'screenshots'));

const dossier = buildDossier({
  slug: 'best-spot-the-difference-game-20261215-0400',
  title: 'Twin Lantern Cove',
  description: 'Spot the difference game set in a procedurally generated dusk harbor.',
  tags: ['game', 'spot-the-difference', 'canvas', 'procedural']
});

fs.writeFileSync(path.join(outputDir, 'dossier.json'), dossier);
console.log('Build dossier & output sync completed.');
