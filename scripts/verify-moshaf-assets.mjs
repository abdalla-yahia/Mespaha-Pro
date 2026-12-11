/**
 * يتحقق من أصول المصحف بعد البناء — يُشغَّل محليًا وفي CI:
 *
 *   npm run build
 *   node scripts/verify-moshaf-assets.mjs [dist]
 *
 * الفحوصات (أي فشل يخرج بكود 1):
 * 1. `moshaf/pages/Hafs2/0001.jpg` … `0604.jpg`: 604 ملفًا بالضبط، بلا فجوات.
 * 2. `moshaf/api/Quran-hafs.json`: JSON صالح، 6236 صفًا، صفحات 1..604 كلها موجودة.
 * 3. `moshaf/api/tafseer.json`: JSON صالح، 6236 مدخلًا.
 * 4. `moshaf/audio/basmalla.mp3` و`moshaf/audio/Page-Flip.wav` موجودان وغير فارغين.
 * يطبع جدولًا بالأحجام. غياب `moshaf/` كله يعني أن البناء تم بلا مصدر
 * `Moshaf/` — راجع سجل البناء للسطر `[vite] Moshaf assets source: ...`.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const distDir = resolve(process.argv[2] ?? 'dist');
const moshafDir = join(distDir, 'moshaf');
const failures = [];
const rows = [];

function fail(message) {
  failures.push(message);
}

function sizeOf(relPath) {
  const full = join(moshafDir, relPath);
  if (!existsSync(full)) {
    fail(`missing: moshaf/${relPath}`);
    return null;
  }
  return statSync(full).size;
}

function human(bytes) {
  if (bytes === null) return '—';
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  return `${bytes}B`;
}

// 1. صور الصفحات: 604 بالضبط، 0001..0604 بلا فجوات.
const pagesDir = join(moshafDir, 'pages', 'Hafs2');
let pageFiles = [];
if (!existsSync(pagesDir)) {
  fail('missing: moshaf/pages/Hafs2/ (no page images copied)');
} else {
  pageFiles = readdirSync(pagesDir)
    .filter((name) => /^\d{4}\.jpg$/.test(name))
    .sort();
  if (pageFiles.length !== 604) fail(`page images: expected 604, found ${pageFiles.length}`);
  for (let page = 1; page <= 604; page += 1) {
    const expected = `${String(page).padStart(4, '0')}.jpg`;
    if (pageFiles[page - 1] !== expected) {
      fail(`page images: gap or misname at ${expected} (found ${pageFiles[page - 1] ?? 'none'})`);
      break;
    }
  }
}
let pagesBytes = 0;
for (const file of pageFiles) pagesBytes += statSync(join(pagesDir, file)).size;
rows.push(['pages/Hafs2 (604 jpg)', `${pageFiles.length} files`, human(pagesBytes)]);

// 2. فهرس الآيات.
const hafsPath = join(moshafDir, 'api', 'Quran-hafs.json');
if (!existsSync(hafsPath)) {
  fail('missing: moshaf/api/Quran-hafs.json');
} else {
  const hafs = JSON.parse(readFileSync(hafsPath, 'utf-8').replace(/^\uFEFF/, ''));
  if (!Array.isArray(hafs) || hafs.length !== 6236) {
    fail(
      `Quran-hafs.json: expected 6236 rows, found ${Array.isArray(hafs) ? hafs.length : 'not-an-array'}`,
    );
  } else {
    const pages = new Set(hafs.map((row) => Number(row.page)));
    if (pages.size !== 604 || Math.min(...pages) !== 1 || Math.max(...pages) !== 604) {
      fail(`Quran-hafs.json: pages cover ${pages.size} distinct values, expected all 604`);
    }
  }
  rows.push(['api/Quran-hafs.json', '6236 rows', human(statSync(hafsPath).size)]);
}

// 3. التفسير.
const tafseerPath = join(moshafDir, 'api', 'tafseer.json');
if (!existsSync(tafseerPath)) {
  fail('missing: moshaf/api/tafseer.json');
} else {
  const tafseer = JSON.parse(readFileSync(tafseerPath, 'utf-8').replace(/^\uFEFF/, ''));
  if (!Array.isArray(tafseer) || tafseer.length !== 6236) {
    fail(
      `tafseer.json: expected 6236 entries, found ${Array.isArray(tafseer) ? tafseer.length : 'not-an-array'}`,
    );
  }
  rows.push(['api/tafseer.json', '6236 entries', human(statSync(tafseerPath).size)]);
}

// 4. الصوتيات.
for (const audio of ['audio/basmalla.mp3', 'audio/Page-Flip.wav']) {
  const size = sizeOf(audio);
  if (size === 0) fail(`empty: moshaf/${audio}`);
  rows.push([audio, '1 file', human(size)]);
}

console.info(`Moshaf assets in ${moshafDir}:`);
for (const [name, count, size] of rows) {
  console.info(`  ${name.padEnd(28)} ${count.padEnd(12)} ${size}`);
}
if (failures.length > 0) {
  console.error('\nFAILED:');
  for (const message of failures) console.error(`  - ${message}`);
  process.exit(1);
}
console.info('\nOK: all moshaf asset checks passed.');
