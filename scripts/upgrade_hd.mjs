import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { WIKI_MAP } from './fetch_assets.mjs';

const execFileAsync = promisify(execFile);
const OUT_CARS = path.resolve('assets/cars');
const UA = 'BabyCarCards100/1.0 (https://example.org; toddler-education)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function curlJson(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const { stdout } = await execFileAsync('curl', ['-sL', '-A', UA, '--max-time', '15', url]);
    if (stdout.startsWith('{')) return JSON.parse(stdout);
    await sleep(1500 * (attempt + 1));
  }
  throw new Error(`Rate limited for ${url}`);
}

async function curlDownload(url, outPath) {
  await execFileAsync('curl', ['-sL', '-f', '-A', UA, '--max-time', '25', '-o', outPath, url]);
  const stat = fs.statSync(outPath);
  if (stat.size < 25000) {
    throw new Error(`Too small (${stat.size}b)`);
  }
}

async function upgradePhoto(id, wikiTitle) {
  const existing = fs.readdirSync(OUT_CARS).find((f) => f.startsWith(`${id}.`));
  if (existing) {
    const stat = fs.statSync(path.join(OUT_CARS, existing));
    if (stat.size >= 60000) return `./assets/cars/${existing}`;
  }

  const summary = await curlJson(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${wikiTitle}`
  );
  const thumb = summary.thumbnail?.source;
  const orig = summary.originalimage?.source;
  if (!thumb && !orig) throw new Error(`No image for ${wikiTitle}`);

  const baseUrl = thumb || orig;
  const extMatch = baseUrl.split('?')[0].match(/\.(jpg|jpeg|png|webp)$/i);
  const ext = extMatch ? extMatch[1].toLowerCase() : 'jpg';
  const fileName = `${id}.${ext}`;
  const outPath = path.join(OUT_CARS, fileName);

  const candidates = [];
  if (thumb && /\/\d+px-/.test(thumb)) {
    candidates.push(thumb.replace(/\/\d+px-/, '/1280px-'));
    candidates.push(thumb.replace(/\/\d+px-/, '/960px-'));
  }
  if (orig) candidates.push(orig);
  if (thumb) candidates.push(thumb);

  for (const url of candidates) {
    try {
      await curlDownload(url, outPath);
      return `./assets/cars/${fileName}`;
    } catch {
      // try next candidate
    }
  }
  throw new Error(`All HD candidates failed for ${wikiTitle}`);
}

async function main() {
  const carPhotos = {};
  const failed = [];

  for (const [id, title] of Object.entries(WIKI_MAP)) {
    const existing = fs.readdirSync(OUT_CARS).find((f) => f.startsWith(`${id}.`));
    const alreadyHd = existing && fs.statSync(path.join(OUT_CARS, existing)).size >= 60000;
    try {
      carPhotos[id] = await upgradePhoto(id, title);
      process.stdout.write('.');
    } catch (err) {
      failed.push({ id, title, error: err.message });
      if (existing) carPhotos[id] = `./assets/cars/${existing}`;
      process.stdout.write('x');
    }
    if (!alreadyHd) await sleep(320);
  }
  console.log(`\nHD Upgrade -> Total: ${Object.keys(carPhotos).length}, Fallback: ${failed.length}`);
  if (failed.length) console.log('Fallback items:', JSON.stringify(failed));

  // Keep existing BRAND_LOGOS from js/carAssets.js
  const assetsFile = fs.readFileSync(path.resolve('js/carAssets.js'), 'utf8');
  const logoPart = assetsFile.slice(assetsFile.indexOf('export const BRAND_LOGOS'));
  fs.writeFileSync(
    path.resolve('js/carAssets.js'),
    `export const CAR_PHOTOS = ${JSON.stringify(carPhotos, null, 2)};\n\n${logoPart}`
  );
}

main();
