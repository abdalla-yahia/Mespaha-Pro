# النشر (Deployment)

_Last updated: 2026-12-08_

> القسم الأصلي (البيئات + آلية GitHub Pages + أصول المصحف + التراجع +
> الفحص) كتبه وكيل التأسيس؛ وكيل التوثيق أكمله بالخطوات من نسخة نظيفة
> وجدول المتغيرات واستكشاف الأخطاء.

## المتطلبات قبل النشر

| المتطلب   | القيمة                                                                                                   |
| --------- | -------------------------------------------------------------------------------------------------------- |
| Node.js   | **24** (نفس إصدار CI في `.github/workflows/*.yml`) — تحقق بـ `node --version` (المقاس محليًا: `v24.22.1`) |
| npm       | المقاس محليًا: `10.9.4` (يأتي مع Node 24)                                                                 |
| Git       | أي إصدار حديث                                                                                            |
| الريبو    | `https://github.com/abdalla-yahia/Mespaha-Pro` (الفرع `main`)                                            |
| `Moshaf/` | **يجب** أن تكون في جذر الريبو وقت البناء (انظر §أصول المصحف) — وإلا نُشر الموقع بلا مصحف                  |

**لا أسرار مطلوبة إطلاقًا.** كل الـ APIs الخارجية مجانية بلا مفاتيح،
وكل متغيرات البيئة عامة (`VITE_*`) ولها افتراضيات آمنة — التطبيق يعمل
بلا ملف `.env`. لا تضع أي مفتاح خاص في `.env` أو في CI.

## البيئات

| البيئة                 | العنوان                                        | كيف تُنشر                                                           |
| ---------------------- | ---------------------------------------------- | ------------------------------------------------------------------ |
| الإنتاج — GitHub Pages | `https://abdalla-yahia.github.io/Mespaha-Pro/` | push إلى `main` → `.github/workflows/deploy.yml`                   |
| الإنتاج — Vercel       | `https://mespaha-pro.vercel.app/`              | ربط ريبو Vercel بالمشروع (يُبنى بـ `npm run build`)                 |
| محلي                   | `http://127.0.0.1:5173`                        | `npm run dev` — معاينة الإنتاج: `npm run build && npm run preview` |

## متغيرات البيئة (كلها اختيارية — لها افتراضيات)

| المتغير                                      | الافتراضي                           | أين يُضبط                                                                                     |
| -------------------------------------------- | ----------------------------------- | -------------------------------------------------------------------------------------------- |
| `VITE_APP_NAME`                              | `المسبحة`                           | `.env`                                                                                       |
| `VITE_ROUTER_BASENAME`                       | `` (فارغ)                           | يضبطه `deploy.yml` تلقائيًا إلى `/Mespaha-Pro` على GitHub Pages؛ يُترك فارغًا محليًا وعلى Vercel |
| `VITE_DEFAULT_CITY` / `VITE_DEFAULT_COUNTRY` | `Cairo` / `Egypt`                   | `.env`                                                                                       |
| `VITE_PRAYER_METHOD`                         | `5` (الهيئة المصرية العامة للمساحة) | `.env`                                                                                       |
| `VITE_ALADHAN_BASE_URL`                      | `https://api.aladhan.com/v1`        | `.env`                                                                                       |
| `VITE_OPEN_METEO_BASE_URL`                   | `https://api.open-meteo.com/v1`     | `.env`                                                                                       |
| `VITE_MP3QURAN_BASE_URL`                     | `https://mp3quran.net/api/v3`       | `.env`                                                                                       |
| `VITE_ARCHIVE_BASE_URL`                      | `https://archive.org`               | `.env`                                                                                       |
| `VITE_MOSHAF_BASE_PATH`                      | `moshaf`                            | `.env`                                                                                       |
| `MOSHAF_SRC`                                 | (بلا — يُكتشف تلقائيًا)               | بيئة البناء فقط؛ مسار مصدر أصول المصحف                                                       |

أي قيمة غير صالحة تُسقط التشغيل فورًا (Zod في `src/config/env.ts`)
بدل أن تنكسر الميزة بصمت.

## النشر على GitHub Pages — خطوة بخطوة من نسخة نظيفة

```bash
# 1. نسخة نظيفة
git clone https://github.com/abdalla-yahia/Mespaha-Pro.git
cd Mespaha-Pro

# 2. تأكد أن Moshaf/ موجودة في جذر الريبو (وإلا نُشر الموقع بلا مصحف)
ls Moshaf/index.html

# 3. ثبّت الاعتماديات (تثبيت نظيف من القفل)
npm ci

# 4. تحقق محليًا قبل الدفع: lint + typecheck + اختبارات + بناء
npm run lint && npm run format:check && npm run typecheck && npm run test && npm run build

# 5. تحقق أن البناء نسخ أصول المصحف (ابحث في سجل البناء عن السطر):
#    [vite] Moshaf assets source: ./Moshaf -> dist/moshaf/
#    وتأكد من وجود 604 صورة صفحة:
ls dist/moshaf/Quran-Reade-Only/Images | wc -l   # يجب أن يكون 604
node scripts/verify-moshaf-assets.mjs dist       # فحص كامل (اختياري لكن موصى به)

# 6. عاين حزمة الإنتاج محليًا
npm run preview   # http://127.0.0.1:4173 — افتح / و/moshaf و/films

# 7. ادفع إلى main — النشر تلقائي
git add -A && git commit -m "feat: ..." && git push origin main
```

ما يحدث بعد الدفع (`.github/workflows/deploy.yml`):

1. وظيفة `build`: `checkout` → Node 24 → `npm ci` → `npm run build`
   مع `VITE_ROUTER_BASENAME=/Mespaha-Pro` → رفع `dist/` عبر
   `actions/upload-pages-artifact`.
2. وظيفة `deploy`: `actions/deploy-pages` على بيئة `github-pages`.
3. مهلة كل وظيفة: build ‏20 دقيقة، deploy ‏10 دقائق.

**النشر يستغرق عادة 1–3 دقائق** بعد انتهاء الـ workflow. لا حاجة لأي
إعداد يدوي في Pages: المصدر هو GitHub Actions (وليس فرع `gh-pages`).
إن كانت هذه أول مرة: Settings → Pages → Build and deployment →
Source: **GitHub Actions**.

### كيف يعمل (ملخص تقني)

- `base: './'` في `vite.config.ts` — كل روابط الأصول نسبية، فتعمل تحت
  `/Mespaha-Pro/` وعلى Vercel كـ root site دون بناء مختلف (ADR-0001).
- الراوتر `BrowserRouter` مع `basename` من `VITE_ROUTER_BASENAME`.
- الـ SPA fallback: `dist/index.html` يُنسخ تلقائيًا إلى `dist/404.html`
  بعد البناء، فأي مسار مباشر مثل `/Mespaha-Pro/moshaf` يعيد التطبيق
  بدل صفحة 404 من GitHub.

## النشر على Vercel

1. في لوحة Vercel: Add New → Project → استورد ريبو `Mespaha-Pro`.
2. Framework Preset: **Vite**؛ Build Command: `npm run build`؛
   Output Directory: `dist`؛ Install Command: `npm ci`.
3. **لا تضبط `VITE_ROUTER_BASENAME`** — اتركه فارغًا (الموقع root site).
4. أصول المصحف: إن أردت المصحف على Vercel أيضًا، يجب أن تكون `Moshaf/`
   موجودة في الريبو المربوط بـ Vercel وقت البناء (نفس آلية النسخ تعمل هناك).
5. Deploy. كل push إلى `main` يعيد النشر تلقائيًا (Preview Deployments
   للـ PRs).

## أصول المصحف الكبيرة (~527M) — مهم جدًا

أصول المصحف **ليست** في الأرشيف المسلَّم ولا في `public/` — حجمها ~527M
ولا تصلح للتضمين في الحزمة.

### المسارات بالضبط (المقصودة — المجموعة الفرعية فقط)

القارئ الجديد لا ينسخ كل `Moshaf/` (~520MB) بل فقط ما يستخدمه
(~104MB) — انظر `src/modules/moshaf/constants/assets.ts`:

| الشيء                  | المصدر في الريبو القديم                                   | المسار المقصود بعد البناء                             |
| ---------------------- | --------------------------------------------------------- | ----------------------------------------------------- |
| صور صفحات المصحف (604) | `Moshaf/Quran-Reade-Only/Quran/Hafs2/0001.jpg`…`0604.jpg` | `dist/moshaf/pages/Hafs2/0001.jpg`…`0604.jpg` (~98MB) |
| فهرس الآيات والصفحات   | `Moshaf/Api/Quran-hafs.json`                              | `dist/moshaf/api/Quran-hafs.json` (3.6MB)             |
| التفسير                | `Moshaf/Api/tafseer.json`                                 | `dist/moshaf/api/tafseer.json` (2.9MB)                |
| صوت البسملة            | `Moshaf/audio/basmalla.mp3`                               | `dist/moshaf/audio/basmalla.mp3` (0.3MB)              |
| صوت تقليب الصفحة       | `Moshaf/Quran-Reade-Only/Audio/Page-Flip.wav`             | `dist/moshaf/audio/Page-Flip.wav` (0.1MB)             |

ما لا يُنسخ عمدًا: طبعات Hafs1/3/4/5 (~380MB)، و`Api/Quran.json`
وملفات الروايات (ورش/قالون/شعبة/السوسي/الدوري)، وصور الغلافين.

> ⚠️ **عيب مقاس (2026-12-08): النسخ يضع الملفات في مسار متداخل
> خاطئ.** البناء ينسخ 608 عناصر (106MB) لكن كل ملف يهبط مستوى أعمق
> مما يتوقعه القارئ — مثلًا `dist/moshaf/pages/Hafs2/Moshaf/
Quran-Reade-Only/Quran/Hafs2/0001.jpg` بدل
> `dist/moshaf/pages/Hafs2/0001.jpg`، و`dist/moshaf/api/Moshaf/Api/
Quran-hafs.json` بدل `dist/moshaf/api/Quran-hafs.json`. تأكد العيب
> بمصدرين (`../mespaha-review/Moshaf` و`./Moshaf` عبر `MOSHAF_SRC`).
> و`node scripts/verify-moshaf-assets.mjs dist` يفشل (خروج 1، 6 أعطال).
> **لا تنشر المصحف حتى يُصلح النسخ** (على الأرجح بخيار `flatten` أو
> إعادة صياغة أهداف `vite-plugin-static-copy`) **وحتى يمرّ سكربت
> الفحص بخروج 0.**

### كيف تُنسخ وقت البناء

`vite.config.ts` يستخدم `vite-plugin-static-copy` مع 5 أهداف
(المجموعة الفرعية فقط — انظر الجدول أعلاه):

```ts
{ src: '<moshaf-source>/Quran-Reade-Only/Quran/Hafs2/**', dest: 'moshaf/pages/Hafs2' },
{ src: '<moshaf-source>/Api/Quran-hafs.json',             dest: 'moshaf/api' },
{ src: '<moshaf-source>/Api/tafseer.json',                dest: 'moshaf/api' },
{ src: '<moshaf-source>/audio/basmalla.mp3',              dest: 'moshaf/audio' },
{ src: '<moshaf-source>/Quran-Reade-Only/Audio/Page-Flip.wav', dest: 'moshaf/audio' },
```

ومصدر `<moshaf-source>` يُحلّ بالترتيب التالي (الأول الموجود يُستخدم):

1. متغير البيئة `MOSHAF_SRC` (مسار نسبي من جذر المشروع أو مطلق).
2. `./Moshaf` — **الحالة المتوقعة عند المستخدم**: الريبو هو جذر التطبيق،
   و`Moshaf/` موجودة أصلًا فيه بجانب ملفات React.
3. `../Moshaf` — التطبيق في مجلد فرعي من الريبو.
4. `../mespaha-review/Moshaf` — بيئة التطوير المحلية في مساحة العمل فقط.

إن لم يوجد أي مصدر، **ينجح البناء مع تحذير واضح** في السجل، وتُظهر صفحة
المصحف رسالة ودّية بدل أن ينكسر الموقع كله. تحقق من وجود الأصول في سجل
البناء: `[vite] Moshaf assets source: ... -> dist/moshaf/`.

**فحص الأصول بعد البناء** (أي فشل يخرج بكود 1):

```bash
node scripts/verify-moshaf-assets.mjs dist
```

يفحص: 604 صورة صفحة (`Hafs2/0001.jpg` … `0604.jpg`) بلا فجوات؛
`moshaf/api/Quran-hafs.json` صالح بـ 6236 صفًا على صفحات 1..604؛
`moshaf/api/tafseer.json` بـ 6236 مدخلًا؛ و`moshaf/audio/basmalla.mp3`
و`moshaf/audio/Page-Flip.wav` موجودان وغير فارغين. غياب `moshaf/`
كله يعني أن البناء تم بلا مصدر `Moshaf/`.

### الأصول الصغيرة — مضمّنة في الأرشيف

| الأصل                 | المصدر القديم | في المشروع       | الحجم |
| --------------------- | ------------- | ---------------- | ----- |
| أصوات الأذان والنغمات | `Audio/`      | `public/audio/`  | 5.2M  |
| صور الواجهة           | `Images/`     | `public/images/` | 2.5M  |

تُخدَم من `public/` مباشرة وتُنسخ إلى `dist/` تلقائيًا مع كل بناء.

## التراجع (Rollback)

**أمر التراجع — GitHub Pages** (لا يوجد زر تراجع في Pages؛ التراجع
إعادة نشر للنسخة السابقة):

```bash
# الطريقة الموصى بها: اعكس الكوميت الذي كسر النشر ثم ادفع —
# deploy.yml يعيد البناء والنشر تلقائيًا (~دقيقتان)
git revert <commit-المكسور>
git push origin main
```

للطوارئ (بلا كوميت جديد): من تبويب **Actions** في GitHub، افتح آخر
تشغيل ناجح لـ `Deploy to GitHub Pages` → **Re-run jobs** → يعيد نشر
نفس الـ `dist` الناجح.

**Vercel:** من لوحة Vercel → Deployments → اختر آخر نشر ناجح →
**Promote to Production**.

> ملاحظة صريحة: هذا التراجع يعيد نشر **كود** النسخة السابقة؛ بيانات
> المستخدم المحلية (`localStorage`: التسبيح والمواقع والمفضلات) لا
> تُمسّ بالنشر أصلًا، ولا يُسترجع منها شيء — هي على جهاز كل مستخدم.

## فحص ما بعد النشر (Smoke)

بعد كل نشر، افتح بالترتيب وتأكد:

1. `/` — تفتح بلا أخطاء كونسول؛ مواقيت الصلاة تظهر (تحتاج إنترنت
   لـ Aladhan)؛ العدّاد يعمل؛ الطقس يظهر أو يُخفى بهدوء عند الفشل.
2. `/moshaf` — تفتح بلا أخطاء؛ صورة الصفحة تظهر؛ التنقل بين الصفحات
   يعمل (1..604)؛ البحث يجد نتائج.
3. `/films` — تفتح؛ قائمة الـ 44 قصة تظهر؛ اختيار قصة يشغّل الفيديو
   أو يُظهر رسالة خطأ واضحة عند فشل التحميل.
4. أعد تحميل `/moshaf` مباشرة (رابط عميق) — يجب أن يفتح التطبيق
   لا صفحة 404 من GitHub (اختبار الـ SPA fallback).
5. على الجوال (عرض 360px): بلا تمرير أفقي؛ أهداف اللمس كلها قابلة
   للنقر.

إن ظهرت صفحة بيضاء: افتح DevTools → Console أولًا — غالبًا `basename`
خاطئ أو أصول مفقودة (انظر §استكشاف الأخطاء).

## استكشاف الأخطاء

| العرض                          | السبب المحتمل                              | الحل                                                                                                                        |
| ------------------------------ | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| صفحة بيضاء على GitHub Pages    | `VITE_ROUTER_BASENAME` غير مضبوط في البناء | تحقق من `deploy.yml` — يجب أن يمرّر `/Mespaha-Pro`؛ وأعد النشر                                                               |
| الأصول (CSS/JS) 404            | `base` مطلق بدل نسبي                       | `base` يجب أن يبقى `'./'` في `vite.config.ts` (ADR-0001)                                                                    |
| `/moshaf` مباشرة يعطي 404      | `dist/404.html` مفقود                      | تحقق أن البناء نسخ `index.html` إلى `404.html` (بلجن `spaFallbackPlugin`)                                                   |
| صفحة المصحف فارغة برسالة ودّية  | `Moshaf/` غائبة وقت البناء                 | راجع سجل البناء للسطر `[vite] Moshaf assets source:`؛ إن ظهر تحذير `not found` فالأصول ليست في الريبو                       |
| المواقيت شرطات "—" + رسالة خطأ | Aladhan لا يرد (شبكة/503)                  | هذا سلوك مقصود (لا NaN أبدًا)؛ تحقق من الاتصال وأعد التحميل؛ لا زر إعادة محاولة بعد — زر "حاول مجددًا" يعيد `query.refetch()` |
| الطقس مختفٍ تمامًا               | Open-Meteo فشل                             | مقصود: الويدجت يُخفى عند الفشل بدل `undefined`                                                                               |
| البناء يفشل في CI فقط          | إصدار Node مختلف                           | CI يستخدم Node 24؛ طابق إصدارك المحلي (`node --version`)                                                                    |

## CI — ماذا يفحص قبل أن يُسمح بالدمج

`main` محمي: كل PR يحتاج موافقة + كل هذه الوظائف خضراء
(`.github/workflows/ci.yml`):

| الوظيفة                     | الأمر                                                              |
| --------------------------- | ------------------------------------------------------------------ |
| lint                        | `npm run lint` + `npm run format:check`                            |
| typecheck                   | `npm run typecheck`                                                |
| unit tests                  | `npm run test` (Vitest)                                            |
| build + bundle budget       | `npm run build` ثم `npm run check:bundle` (≤500KB gzip JS)         |
| e2e (chromium)              | `npm run test:e2e` (Playwright — 4 مشاريع: desktop/mobile × ar/en) |
| security (أسبوعي + كل push) | `npm audit --audit-level=high` + gitleaks + CodeQL                 |

النشر (`deploy.yml`) يعمل فقط على push إلى `main` (أو تشغيل يدوي).
