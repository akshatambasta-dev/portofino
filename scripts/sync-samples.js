import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const sampleSitesRoot = path.resolve(rootDir, '..', 'sample-sites');

const SAMPLES = [
  'osteria-nocturne',
  'kissa-roastery',
  'cloud-cafe',
  'atelier-objects',
  'elena-vance',
  'signal-weekly',
  'form-studio',
  'apex-detailing',
];

function copyDirSync(src, dest) {
  if (!fs.existsSync(src)) return false;
  fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
  return true;
}

const publicExplore = path.join(rootDir, 'public', 'explore');
fs.mkdirSync(publicExplore, { recursive: true });

let syncedCount = 0;
for (const slug of SAMPLES) {
  const sampleDist = path.join(sampleSitesRoot, slug, 'dist');
  const targetPublic = path.join(publicExplore, slug);
  if (copyDirSync(sampleDist, targetPublic)) {
    syncedCount++;
    console.log(`[sync-samples] Synced ${slug} -> public/explore/${slug}/`);
  } else {
    console.warn(`[sync-samples] Skipped ${slug} (dist not found at ${sampleDist})`);
  }
}

console.log(`[sync-samples] Complete (${syncedCount}/${SAMPLES.length} live sample sites synced).`);
