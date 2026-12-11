import { existsSync, copyFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteStaticCopy } from 'vite-plugin-static-copy';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));

/**
 * أصول المصحف الكبيرة (~104MB بعد التضييق) لا تُضمَّن في الأرشيف المسلَّم
 * ولا في الريبو هنا، بل تُنسخ وقت البناء من جذر ريبو المستخدم حيث توجد أصلًا.
 * ترتيب البحث عن مصدر Moshaf/ (الأول الموجود يُستخدم):
 *  1. متغير البيئة MOSHAF_SRC (مسار نسبي من جذر المشروع، أو مطلق)
 *  2. ./Moshaf            (الريبو هو جذر التطبيق — الحالة المتوقعة عند المستخدم)
 *  3. ../Moshaf           (التطبيق في مجلد فرعي من الريبو)
 *  4. ../mespaha-review/Moshaf (بيئة التطوير المحلية في مساحة العمل)
 * إن لم يوجد أي مصدر، يُبنى المشروع بدون أصول المصحف مع تحذير واضح،
 * وتُظهر صفحة المصحف رسالة ودّية بدل أن ينكسر البناء.
 *
 * تُنسخ فقط الملفات التي يستخدمها قارئ المصحف فعلًا (انظر
 * `src/modules/moshaf/constants/assets.ts` للجدول الكامل) — لا كل `Moshaf/`
 * (~520MB: طبعات Hafs1/3/4/5 وملفات الروايات و`Quran.json` لا يحتاجها
 * القارئ). المجموع المنسوخ ~104MB بدل ~520MB.
 */
function resolveMoshafSource(): string | null {
  const candidates = [
    process.env.MOSHAF_SRC,
    './Moshaf',
    '../Moshaf',
    '../mespaha-review/Moshaf',
  ].filter((c): c is string => Boolean(c));
  for (const candidate of candidates) {
    const abs = resolve(projectRoot, candidate);
    if (existsSync(join(abs, 'index.html')) || existsSync(abs)) {
      return relative(projectRoot, abs) || '.';
    }
  }
  return null;
}

const moshafSource = resolveMoshafSource();
if (moshafSource) {
  // eslint-disable-next-line no-console -- intentional build-time log: confirms which Moshaf source was picked.
  console.info(
    `[vite] Moshaf assets source: ${moshafSource} -> dist/moshaf/ (subset only, see below)`,
  );
} else {
  console.warn(
    '[vite] WARNING: Moshaf/ assets not found (checked MOSHAF_SRC, ./Moshaf, ../Moshaf). ' +
      'Build continues without moshaf assets; see docs/DEPLOYMENT.md.',
  );
}

/**
 * GitHub Pages لا يدعم fallback الخادم لـ SPA، فيُنسخ dist/index.html
 * إلى dist/404.html بعد كل بناء فيعيد توجيه أي مسار غير معروف إلى التطبيق.
 */
function spaFallbackPlugin(): Plugin {
  return {
    name: 'mespaha-spa-fallback',
    writeBundle(options) {
      const outDir = options.dir ?? join(projectRoot, 'dist');
      const indexPath = join(outDir, 'index.html');
      if (existsSync(indexPath)) {
        copyFileSync(indexPath, join(outDir, '404.html'));
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  loadEnv(mode, projectRoot, '');
  return {
    // مسارات نسبية للأصول: يعمل الموقع كما هو على GitHub Pages كـ project site
    // (/Mespaha-Pro/) وعلى Vercel كـ root site، دون إعادة بناء لكل مضيف.
    // انظر docs/adr/0001-base-path.md.
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      ...(moshafSource
        ? [
            viteStaticCopy({
              // قارئ المصحف فقط: صور Hafs2 (604 صفحة، 1:1 مع رقم الصفحة)
              // + فهرس الآيات + التفسير + صوتا البسملة والتقليب.
              // dest 'moshaf' يجب أن يطابق VITE_MOSHAF_BASE_PATH الافتراضي ('moshaf').
              // `rename: { stripBase: true }` ضروري: البلجن يحفظ بنية المسار
              // كاملة افتراضيًا، فمصدر خارج جذر المشروع (`../mespaha-review/...`)
              // كان سيُنسخ إلى `dist/moshaf/mespaha-review/Moshaf/...` بدل المسار
              // المقصود — مع التسطيح يصل كل ملف إلى وجهته مباشرة.
              targets: [
                {
                  src: `${moshafSource}/Quran-Reade-Only/Quran/Hafs2/**`,
                  dest: 'moshaf/pages/Hafs2',
                  rename: { stripBase: true },
                },
                {
                  src: `${moshafSource}/Api/Quran-hafs.json`,
                  dest: 'moshaf/api',
                  rename: { stripBase: true },
                },
                {
                  src: `${moshafSource}/Api/tafseer.json`,
                  dest: 'moshaf/api',
                  rename: { stripBase: true },
                },
                {
                  src: `${moshafSource}/audio/basmalla.mp3`,
                  dest: 'moshaf/audio',
                  rename: { stripBase: true },
                },
                {
                  src: `${moshafSource}/Quran-Reade-Only/Audio/Page-Flip.wav`,
                  dest: 'moshaf/audio',
                  rename: { stripBase: true },
                },
              ],
            }),
          ]
        : []),
      spaFallbackPlugin(),
    ],
    resolve: {
      alias: {
        '@': resolve(projectRoot, 'src'),
      },
    },
    server: {
      // 127.0.0.1 صراحةً: localhost قد يُحلّ إلى ::1 في بعض البيئات فيفشل
      // فحص جاهزية الخادم في Playwright (الذي يطلب 127.0.0.1).
      host: '127.0.0.1',
      port: 5173,
      strictPort: true,
    },
    preview: {
      host: '127.0.0.1',
      port: 4173,
      strictPort: true,
    },
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      sourcemap: false,
      chunkSizeWarningLimit: 600,
    },
  };
});
