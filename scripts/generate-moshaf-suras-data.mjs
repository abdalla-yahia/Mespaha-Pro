/**
 * يولّد `src/modules/moshaf/data/suras.ts` (فهرس السور المضمّن في الحزمة)
 * من ملفات الريبو القديم — يُشغَّل مرة واحدة عند الحاجة لإعادة التوليد:
 *
 *   node scripts/generate-moshaf-suras-data.mjs [path/to/Moshaf]
 *
 * المصادر (تُقرأ فقط، لا تُنسخ):
 * - `<Moshaf>/Api/Quran.json` — أسماء السور وعدد الآيات والكلمات والحروف ونوعها.
 * - `<Moshaf>/Api/Quran-hafs.json` — صفحة بداية كل سورة (أصغر `page` لآياتها).
 *
 * التحققات قبل الكتابة (يفشل السكربت بصوت عالٍ عند أي اختلاف):
 * 1. عدد السور 114 في المصدرين، وبنفس الترتيب.
 * 2. عدد آيات كل سورة في Quran.json يساوي عدد صفوفها في Quran-hafs.json.
 * 3. صفحة بداية كل سورة من hafs تساوي `605 - page` من
 *    `Quran-Reade-Only/Api/Soras_Name.json` (مصدر مستقل ثانٍ).
 * 4. كل صفحات البداية ضمن 1..604 ومتزايدة (غير متناقصة).
 *
 * لماذا فهرس مضمّن بدل تحميل JSON وقت التشغيل؟ الفهرس 114 سطرًا (~15KB)
 * ويحتاجه شريط التنقّل فور فتح الصفحة؛ أما الملفات الكبيرة
 * (Quran-hafs.json للبحث والتزامن، tafseer.json للتفسير) فتُحمَّل كسولًا
 * من الأصول المنسوخة وقت البناء (انظر `src/modules/moshaf/constants/assets.ts`).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(fileURLToPath(new URL('.', import.meta.url)), '..');
const moshafRoot = resolve(projectRoot, process.argv[2] ?? '../mespaha-review/Moshaf');

function readJson(relPath) {
  const text = readFileSync(join(moshafRoot, relPath), 'utf-8');
  // Quran.json يبدأ بـ BOM — يزيله JSON.parse العادي؟ لا، فيُزال يدويًا.
  return JSON.parse(text.replace(/^\uFEFF/, ''));
}

const quran = readJson('Api/Quran.json');
const hafs = readJson('Api/Quran-hafs.json');
const sorasNames = readJson('Quran-Reade-Only/Api/Soras_Name.json');

if (quran.length !== 114 || hafs.length !== 6236 || sorasNames.length !== 114) {
  throw new Error(
    `Unexpected counts: quran=${quran.length} hafs=${hafs.length} sorasNames=${sorasNames.length}`,
  );
}

const hafsBySura = new Map();
for (const row of hafs) {
  const sura = Number(row.sura_no);
  const page = Number(row.page);
  const entry = hafsBySura.get(sura) ?? { count: 0, startPage: 604 };
  entry.count += 1;
  entry.startPage = Math.min(entry.startPage, page);
  hafsBySura.set(sura, entry);
}

const suras = quran.map((sura, index) => {
  const id = Number(sura.id);
  if (id !== index + 1) throw new Error(`Sura order mismatch at index ${index}: id=${id}`);
  const hafsEntry = hafsBySura.get(id);
  if (hafsEntry === undefined) throw new Error(`Sura ${id} missing from Quran-hafs.json`);
  if (hafsEntry.count !== sura.array.length) {
    throw new Error(
      `Sura ${id}: Quran.json has ${sura.array.length} ayahs, hafs has ${hafsEntry.count}`,
    );
  }
  // مصدر مستقل ثانٍ: Soras_Name.json يخزّن فهرس التقليب (معكوس)، والتحويل صفحة = 605 - فهرس.
  const flipPage = Number(sorasNames[index].page);
  const startPageFromNames = 605 - flipPage;
  if (startPageFromNames !== hafsEntry.startPage) {
    throw new Error(
      `Sura ${id}: hafs start page ${hafsEntry.startPage} != Soras_Name conversion ${startPageFromNames}`,
    );
  }
  return {
    id,
    nameAr: sura.name,
    nameEn: sura.name_en,
    nameTranslation: sura.name_translation,
    startPage: hafsEntry.startPage,
    ayahCount: sura.array.length,
    words: Number(sura.words),
    letters: Number(sura.letters),
    type: sura.type,
    typeEn: sura.type_en,
  };
});

for (let i = 1; i < suras.length; i += 1) {
  if (suras[i].startPage < suras[i - 1].startPage) {
    throw new Error(`Sura start pages decrease at sura ${suras[i].id}`);
  }
  if (suras[i].startPage < 1 || suras[i].startPage > 604) {
    throw new Error(`Sura ${suras[i].id} start page out of range: ${suras[i].startPage}`);
  }
}

const header = `/**
 * فهرس السور — مولّد آليًا، لا يُعدَّل باليد.
 * المصدر: \`Api/Quran.json\` + \`Api/Quran-hafs.json\` من ريبو Mespaha-Pro القديم.
 * التوليد: \`node scripts/generate-moshaf-suras-data.mjs [path/to/Moshaf]\`
 * التحقق وقت التوليد: 114 سورة، 6236 آية، صفحات البداية مطابقة لتحويل
 * \`Quran-Reade-Only/Api/Soras_Name.json\` (صفحة = 605 - فهرس التقليب) بلا أي اختلاف.
 * آخر توليد: 2026-12-08.
 */`;

const body = `import type { SuraInfo } from '../types/moshaf.types';\n\nexport const SURA_INDEX: readonly SuraInfo[] = ${JSON.stringify(suras, null, 2)};\n`;

writeFileSync(join(projectRoot, 'src/modules/moshaf/data/suras.ts'), `${header}\n\n${body}`);
console.info(`Wrote src/modules/moshaf/data/suras.ts (${suras.length} suras)`);
