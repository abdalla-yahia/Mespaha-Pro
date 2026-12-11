# المسبحة — Mespaha-Pro

> تطبيق ويب إسلامي: مواقيت الصلاة، مسبحة إلكترونية، المصحف، إذاعات
> القرآن الكريم، تلاوات نادرة، وأفلام.
> تحويل النسخة الستاتيك القديمة (HTML/CSS/JS) إلى **React + Vite +
> TypeScript** — نفس الميزات والسلوك المُصلح، ببنية قابلة للاختبار
> والنشر الآلي.

<div align="center">

**لمن هذا؟** لمستخدم عربي يريد أداة ذكر وصلاة ومصحف يومية — عربي RTL
افتراضيًا، بلا حسابات وبلا باك-إند.

**الحالة:** 🚧 قيد الإنجاز — البناء والاختبارات لم يخضرّا بعد بالكامل
(انظر [§الحالة وما لم يُنجز](#الحالة-وما-لم-ينجز)).

</div>

---

## التشغيل السريع (Quick Start)

يعمل نسخًا ولصقًا على جهاز نظيف (Node 24 + npm + Git):

```bash
git clone https://github.com/abdalla-yahia/Mespaha-Pro.git
cd Mespaha-Pro
npm ci
cp .env.example .env   # اختياري — كل القيم لها افتراضيات آمنة
npm run dev            # http://127.0.0.1:5173
```

| الأمر                                        | ماذا يفعل                                                         |
| -------------------------------------------- | ----------------------------------------------------------------- |
| `npm run dev`                                | خادم التطوير على `http://127.0.0.1:5173`                          |
| `npm run build`                              | typecheck + بناء الإنتاج إلى `dist/`                              |
| `npm run preview`                            | معاينة حزمة الإنتاج على `http://127.0.0.1:4173`                   |
| `npm run lint`                               | ESLint                                                            |
| `npm run format:check`                       | Prettier (فحص فقط)                                                |
| `npm run typecheck`                          | `tsc --noEmit`                                                    |
| `npm run test`                               | اختبارات Vitest                                                   |
| `npm run test:e2e`                           | اختبارات Playwright (Chromium — 4 مشاريع: desktop/mobile × ar/en) |
| `npm run check:bundle`                       | فحص ميزانية الحزمة (≤500KB gzip JS)                               |
| `node scripts/verify-moshaf-assets.mjs dist` | فحص أصول المصحف بعد البناء (604 صفحة + JSON + صوت)                |

> **ملاحظة عن أصول المصحف:** صور صفحات المصحف (~527MB) **ليست** في
> هذا الريبو — تُنسخ **وقت البناء** من `Moshaf/` في جذر الريبو إلى
> `dist/moshaf/`. بلا `Moshaf/` ينجح البناء مع تحذير وتُظهر صفحة
> المصحف رسالة ودّية. التفاصيل في [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

## الميزات

| الميزة                           | المصدر                                                        | ملاحظات                                                                  |
| -------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------ |
| **مواقيت الصلاة**                | Aladhan `calendarByCity` (القاهرة، طريقة 5)                   | طلب واحد شهريًا بدل 17؛ بلا NaN أبدًا — عند الفشل شرطات "—" + رسالة واضحة  |
| **التاريخ الهجري**               | Aladhan                                                       | بلا off-by-one (اليوم 28 لا 29)                                          |
| **العد التنازلي للصلاة القادمة** | محسوب من التقويم                                              | تحذير عند 1–9 دقائق؛ يُخفى عند 0 و10+                                     |
| **الأذان**                       | `public/audio/azan12.mp3` + طبقة 3.36 دقيقة                   | يُشغَّل عند دقيقة الصلاة                                                    |
| **الساعة الحية**                 | محلية                                                         | تتحدث كل ثانية                                                           |
| **الطقس**                        | Open-Meteo (القاهرة، بلا مفتاح)                               | يُخفى الويدجت كاملًا عند الفشل — لا `undefined`                            |
| **شريط الأحاديث**                | 200 حديث محلي                                                 | يعرض الحديث كاملًا بلا قصّ                                                 |
| **عدّاد التسبيح**                 | Zustand + `localStorage`                                      | 9 عبارات؛ حفظ/استرجاع/ذكر جديد/تصفير (يمسح الذكر فقط)؛ الدائرة تبدأ من 0 |
| **التلاوات النادرة**             | archive.org (عبدالباسط 268، الطبلاوي 860، المنشاوي حسب البلد) | إعادة محاولة بميزانية جلسة (5 كحد أقصى) — بلا حلقة ~158 خطأ/ثانية        |
| **إذاعات القرآن**                | mp3quran + لقطة احتياطية (177 إذاعة، 2026-12-08)              | إذاعة القاهرة أولًا؛ مفضلات + مستوى صوت محفوظان                           |
| **المصحف**                       | صور صفحات Hafs2 (604 صفحات) + بحث نصي + تفسير + تلاوة         | يُنسخ وقت البناء؛ بحث ≥3 أحرف؛ آخر صفحة محفوظة                            |
| **الأفلام**                      | 44 قصة من archive.org                                         | رسالة خطأ واضحة عند فشل الفيديو                                          |
| **درج المواقع**                  | 7 مواقع مدمجة + مواقع المستخدم (`localStorage`)               | نقرة واحدة للفتح/الإغلاق؛ إضافة موقع بتطبيع الرابط وإضافة `https://`     |
| **بحث Google + روابط اجتماعية**  | Google CSE + روابط                                            | في التخطيط العام                                                         |
| **السمات**                       | فاتح/داكن/نظام                                                | `data-theme` على `<html>`؛ كل أزواج النص تجتاز WCAG AA                   |
| **i18n**                         | عربي (افتراضي، RTL) + إنجليزي                                 | كل نص من i18n — صفر نصوص مكتوبة يدويًا في JSX                             |

## الستاك (الإصدارات محلولة من الريجستري في 2026-12-08)

| الطبقة          | التقنية                                                            | الإصدار                       |
| --------------- | ------------------------------------------------------------------ | ----------------------------- |
| اللغة           | TypeScript                                                         | 5.9.3                         |
| الواجهة         | React + React DOM                                                  | 19.3.1                        |
| البناء          | Vite + `@vitejs/plugin-react`                                      | 8.4.2 / 6.3.1                 |
| الراوتر         | react-router-dom (`BrowserRouter` + basename من env)               | 7.18.7                        |
| بيانات الخادم   | TanStack Query                                                     | 5.108.7                       |
| حالة العميل     | Zustand                                                            | 5.1.0                         |
| HTTP            | axios (عميل واحد + interceptors)                                   | 1.22.0                        |
| التحقق          | Zod (env + مخططات الموديولات)                                      | 4.6.7                         |
| النماذج         | react-hook-form + `@hookform/resolvers`                            | 7.93.0 / 7.0.12               |
| i18n            | i18next + react-i18next                                            | 27.2.11 / 18.0.3              |
| الأنماط         | Tailwind CSS v4 (`@tailwindcss/vite`)                              | 4.3.5                         |
| بدائيات الواجهة | Radix Primitives + lucide-react + motion                           | انظر `THIRD-PARTY-NOTICES.md` |
| الاختبار        | Vitest + Testing Library + MSW (وحدة)؛ Playwright + axe-core (E2E) | 5.1.2 / 1.65.2                |
| الجودة          | ESLint 9.39.5 + Prettier 3.10.2 + Husky + lint-staged              | —                             |
| نسخ أصول المصحف | vite-plugin-static-copy                                            | 4.1.1                         |

الإصدارات الكاملة (بما فيها devDependencies) في
[`docs/PROJECT-DECISIONS.md`](docs/PROJECT-DECISIONS.md).
قرارا التثبيت المقصودان: TypeScript ‏5.9.3 بدل 7.0.2 (دعم الأدوات
غير ناضج)، وESLint ‏9.39.5 بدل 10.16.0 (`jsx-a11y` يرفض 10).

## بنية المجلدات

```mermaid
flowchart TB
    App["App.tsx — الراوتر فقط"]
    App --> Shell["modules/shell — التخطيط + حدود الأخطاء"]
    App --> Home["modules/home — تجميع الرئيسية"]
    Home --> Prayer["modules/prayer — المواقيت"]
    Home --> Weather["modules/weather — الطقس"]
    Home --> Tasbih["modules/tasbih — التسبيح (Zustand)"]
    Home --> Audio["modules/audio — التلاوات النادرة"]
    Home --> Radio["modules/radio — الإذاعات"]
    Home --> Sites["modules/sites — درج المواقع"]
    App --> Moshaf["modules/moshaf — المصحف (lazy)"]
    App --> Films["modules/films — الأفلام (lazy)"]
    Prayer & Weather & Tasbih & Audio & Radio & Moshaf & Films & Sites & Shell & Home --> Shared["shared/ — api · errors · i18n · theme · tokens · ui"]
    Shared --> Config["config/ — env · app · routes"]
```

```
src/
├── main.tsx            # الدخول: ThemeProvider → ToastProvider → QueryClientProvider → <App/>
├── App.tsx             # الراوتر (lazy للمصحف والأفلام)
├── index.css           # tailwind + توكنز التصميم
├── config/             # env (Zod) · app · routes — المصادر الوحيدة
├── shared/
│   ├── api/            # عميل axios + endpoints + queryKeys
│   ├── errors/         # AppError + رموز الأخطاء
│   ├── i18n/           # ar (افتراضي) + en
│   ├── theme/          # light/dark/system عبر data-theme
│   ├── tokens/         # tokens.css + توكنز TS
│   └── ui/             # بدائيات: Button · Card · Dialog · Input · Select · Slider · Tabs · Toast · Tooltip
└── modules/            # home · prayer · weather · tasbih · audio · radio · moshaf · films · sites · shell
    └── <module>/
        ├── components/ pages/ hooks/ services/ schemas/ types/
        ├── constants/ utils/ data/ i18n/ __tests__/ index.ts
```

القاعدة: الموديولات لا تستورد من بعضها إلا عبر `index.ts` العام؛
`shared/` لا يستورد من `modules/`؛ `import.meta.env` لا يُقرأ إلا في
`config/env.ts`. التفصيل في [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## الحالة وما لم يُنجز

**لقطة تحقق مقاسة في 2026-12-08 (~23:00 EET، أثناء استمرار العمل):**

| الفحص                                        | النتيجة                                                                                                                                                                                                                                                    |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run typecheck` (`tsc --noEmit`)         | ✅ **0 أخطاء** (كان 8 أخطاء قبل ساعات — أُصلحت أثناء العمل)                                                                                                                                                                                                 |
| `npm run build`                              | ✅ **ينجح** (5.41 ثانية، 3162 وحدة، مقاس 22:30) — لكن انظر عيب نسخ أصول المصحف أدناه                                                                                                                                                                       |
| ميزانية الحزمة                               | ✅ **303.9KB gzip JS إجمالي** (الميزانية 500KB) — أكبر حزمة `index` ‏876KB ‏(277KB gzip) مع تحذير Vite لتجاوز 600KB بعد الضغط                                                                                                                              |
| `npm run lint` (ESLint)                      | ❌ **30 خطأً، 0 تحذيرات** — 19 منها خطأ تحليل واحد متكرر: ملفات `tests/e2e/` و`harness.config.ts` غير مشمولة في `tsconfig.json`؛ والباقي: 4× `jsx-a11y/media-has-caption`، 3× `require-await`، 2× `set-state-in-effect`، 2× `no-unnecessary-type-assertion` |
| `npm run test` (Vitest)                      | ⚠️ **194/195 ناجحة** (ملف واحد فاشل: `src/test/smoke.test.tsx` — يبحث عن عنوان `h1` «المسبحة» بينما التخطيط الجديد يعرض الاسم كرابط لا عنوان؛ انجراف اختبار عن التطبيق)                                                                                    |
| `node scripts/verify-moshaf-assets.mjs dist` | ❌ **يفشل (خروج 1، 6 أعطال)** — نسخ أصول المصحف يضع الملفات في مسار متداخل خاطئ (انظر أدناه)                                                                                                                                                               |
| E2E (Playwright)                             | ⏳ **غير مقاس بعد** — الحزمة جاهزة (4 مشاريع: desktop/mobile × ar/en، APIs محاكاة) ولم تُشغَّل في هذا التقرير                                                                                                                                                 |
| خادم التطوير                                 | ✅ `npm run dev` يخدم `/` بـ 200، `lang="ar" dir="rtl"`، عنوان «المسبحة» (مقاس)                                                                                                                                                                            |

### عيب حرج مقاس: نسخ أصول المصحف يضعها في مسار خاطئ

البناء ينسخ 608 عنصرًا (106MB) لكن كل ملف يهبط **مستوى أعمق مما
يتوقعه القارئ**:

| المتوقع (ما يبنيه القارئ) | الفعلي في `dist/moshaf/`                                   |
| ------------------------- | ---------------------------------------------------------- |
| `pages/Hafs2/0001.jpg`    | `pages/Hafs2/Moshaf/Quran-Reade-Only/Quran/Hafs2/0001.jpg` |
| `api/Quran-hafs.json`     | `api/Moshaf/Api/Quran-hafs.json`                           |
| `api/tafseer.json`        | `api/Moshaf/Api/tafseer.json`                              |
| `audio/basmalla.mp3`      | `audio/Moshaf/audio/basmalla.mp3`                          |
| `audio/Page-Flip.wav`     | `audio/Moshaf/Quran-Reade-Only/Audio/Page-Flip.wav`        |

تأكد العيب بمصدرين (`../mespaha-review/Moshaf` و`./Moshaf` عبر
`MOSHAF_SRC`) — في الحالتين نفس التداخل. نتيجة ذلك أن صور صفحات
المصحف وفهرس الآيات والتفسير والصوت **سترد 404 في الموقع المبني**
حتى يُصلح النسخ (على الأرجح بخيار `flatten` أو إعادة صياغة أهداف
`vite-plugin-static-copy` في `vite.config.ts`). **لا يُنشر المصحف
حتى يمرّ `node scripts/verify-moshaf-assets.mjs dist` بخروج 0.**

### ما لم يُنجز بعد (بصراحة)

- **البوابات الحمراء أعلاه**: lint ‏30 خطأً، واختبار وحدة واحد فاشل
  (`smoke.test.tsx`)، وE2E غير مقاسة بعد — **لا يُنشر هذا الإصدار
  حتى تخضرّ**.
- **عيب نسخ أصول المصحف (حرج)**: الملفات تُنسخ في مسار متداخل خاطئ
  و`verify-moshaf-assets.mjs` يفشل — المصحف لن يعرض صفحاته في الموقع
  المبني حتى يُصلح النسخ (انظر الجدول أعلاه).
- **لا مبدّل لغة في الواجهة**: `changeLanguage` معرَّفة ولا يستدعيها
  أحد؛ لا `?lang=` ولا مفتاح لغة في `localStorage` يُقرأ عند البدء —
  حزمة E2E الإنجليزية تفشل في تأكيدات `dir`/`lang` حتى يُنفَّذ
  (انظر `tests/e2e/TESTING-CONTRACT.md` §Locale — BLOCKER).
- **لا `data-testid` hooks بعد** — محددات E2E تعتمد على الأدوار
  والأسماء الميسّرة (مطلوبة في `TESTING-CONTRACT.md`).
- **لا Service Worker ولا أوفلاين** — التطبيق أونلاين فقط.
- **لا ملف `LICENSE`** — رخصة المشروع نفسه غير محددة بعد.
- **لا باك-إند ولا DB ولا auth** — عميل فقط، وكل الـ APIs الخارجية
  مجانية بلا مفاتيح (مقصود، لا نقص).
- **لا زر إعادة محاولة عند تعطل Aladhan** — الرسالة تطلب إعادة تحميل
  الصفحة (مقصود وبسيط)؛ زر "حاول مجددًا" يعيد `query.refetch()` حيث وُجد.
- صفحة القراءة فقط للمصحف (`Moshaf/Quran-Reade-Only/`) القديمة
  تُنسخ مع الأصول كما هي؛ واجهة المصحف الجديدة في React لا تعيد
  استخدام كودها القديم.

## النشر

- **GitHub Pages:** push إلى `main` → `deploy.yml` يبني
  (مع `VITE_ROUTER_BASENAME=/Mespaha-Pro`) وينشر `dist/` —
  العنوان `https://abdalla-yahia.github.io/Mespaha-Pro/`.
- **Vercel:** `https://mespaha-pro.vercel.app` —
  `VITE_ROUTER_BASENAME` فارغ.
- **التراجع:** `git revert <commit> && git push origin main`
  (أو Re-run لآخر نشر ناجح من تبويب Actions).
- الخطوات الكاملة من نسخة نظيفة حتى الرابط الحي، وجدول المتغيرات،
  وأصول المصحف، والفحص بعد النشر: [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

## التوثيق

| الملف                                                    | ماذا فيه                                                   |
| -------------------------------------------------------- | ---------------------------------------------------------- |
| [`docs/PROJECT-DECISIONS.md`](docs/PROJECT-DECISIONS.md) | القرارات والستاك بالإصدارات والافتراضات (ملك وكيل التأسيس) |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)           | لماذا هذه البنية + خريطة الموديولات + الحالة + i18n/RTL    |
| [`docs/adr/`](docs/adr/)                                 | سجلات القرارات المعمارية (0001 base-path … 0006 axios)     |
| [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)               | البيئات + النشر خطوة بخطوة + التراجع + أصول المصحف         |
| [`docs/CACHING.md`](docs/CACHING.md)                     | ما يُخزَّن وأين ومدة TTL وكيف يُبطل                            |
| [`CHANGELOG.md`](CHANGELOG.md)                           | سجل الإصدارات (1.0.0 — التحويل الكامل)                     |
| [`CONTRIBUTING.md`](CONTRIBUTING.md)                     | كيف تقترح تغييرًا (فروع/كوميتات/PR)                         |
| [`SECURITY.md`](SECURITY.md)                             | كيف تُبلَّغ عن ثغرة والالتزام بالرد                           |
| [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md)       | رخص كل الاعتماديات المباشرة + الخطوط                       |

## المساهمة والأمان

- المساهمة: [`CONTRIBUTING.md`](CONTRIBUTING.md) — سلسلة الفحص قبل
  أي PR: `npm run lint && npm run format:check && npm run typecheck && npm run build && npm run test`.
- الثغرات الأمنية: **لا تفتح issue عامًا** — بلّغ عبر
  GitHub Private vulnerability report أو `abdallayahia75@gmail.com`
  — انظر [`SECURITY.md`](SECURITY.md).
