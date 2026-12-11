# البنية (Architecture)

_Last updated: 2026-12-08_

## لماذا هذه البنية

الموقع القديم كان ملف JS واحدًا (~913 سطرًا) يخلط كل شيء: أي خطأ في
أي موديول كان يقتل الصفحة كلها (ثبت ذلك حيًا مع `await Radios()` بلا
`try/catch`)، ولا يمكن اختبار جزء دون الصفحة كلها. البنية الجديدة
تعزل كل ميزة في **موديول** له حدود واضحة، فعطل الراديو لا يمسّ المواقيت،
واختبار التسبيح لا يحتاج متصفحًا ولا شبكة.

القرارات الكبرى موثقة كـ ADRs في `docs/adr/`:

| القرار                                     | الملف                    |
| ------------------------------------------ | ------------------------ |
| `base: './'` + basename من env للاستضافتين | `0001-base-path.md`      |
| React + Vite SPA                           | `0002-react-vite.md`     |
| TanStack Query لبيانات الخادم              | `0003-tanstack-query.md` |
| Zustand لحالة العميل                       | `0004-zustand.md`        |
| أصول المصحف تُنسخ وقت البناء                | `0005-moshaf-assets.md`  |
| axios كعميل HTTP الوحيد                    | `0006-axios.md`          |

## خريطة الموديولات

```
src/
├── main.tsx            # الدخول: ThemeProvider → ToastProvider → QueryClientProvider → <App/>
├── App.tsx             # الراوتر فقط (lazy للمصحف والأفلام)
├── index.css           # tailwind + توكنز التصميم
├── config/             # env (Zod) · app · routes — المصادر الوحيدة
│   ├── env.ts          # كل متغيرات VITE_* تُتحقق بـ Zod عند البدء
│   ├── app.ts          # appConfig: الاسم، المدينة، الطريقة، basename
│   └── routes.ts       # ROUTES + NAV_ROUTES — لا string literal لمسار في أي مكون
├── shared/             # مشترك بين كل الموديولات، بلا حالة منتج
│   ├── api/            # عميل axios + endpoints + queryKeys
│   ├── errors/         # AppError + رموز الأخطاء + toAppError
│   ├── i18n/           # ar (افتراضي) + en + تبديل lang/dir على <html>
│   ├── theme/          # ThemeProvider: light/dark/system عبر data-theme
│   ├── tokens/         # tokens.css + توكنز TS (الألوان/المسافات/الخطوط)
│   └── ui/             # بدائيات: Button · Card · Dialog · Input · Select ·
│                       #   Slider · Tabs · Accordion · Toast · Tooltip · Skeleton
└── modules/            # 10 موديولات، كل واحد مستقل
    ├── home/           # الصفحة الرئيسية: تجميع الأقسام + الأحاديث + الساعة
    ├── prayer/         # المواقيت (Aladhan) + الهجري + العد التنازلي + الأذان
    ├── weather/        # الطقس (Open-Meteo)
    ├── tasbih/         # عدّاد التسبيح (Zustand + localStorage)
    ├── audio/          # التلاوات النادرة (archive.org) + إعادة المحاولة
    ├── radio/          # إذاعات القرآن (mp3quran + لقطة احتياطية 177 إذاعة)
    ├── moshaf/         # قارئ المصحف (604 صفحات) + بحث + تفسير + تلاوة
    ├── films/          # قصص القرآن (44 فيلمًا من archive.org)
    ├── sites/          # درج المواقع + إضافة موقع (localStorage)
    └── shell/          # التخطيط العام: Header/Nav/Footer + بحث Google +
                        #   ErrorBoundary + صفحات 404/أوفلاين/خطأ
```

كل موديول له نفس الهيكل الداخلي (فارغ `__tests__` أو `pages` يُحفظ
بـ `.gitkeep` حتى يُملأ):

```
modules/<feature>/
├── index.ts            # barrel — النقطة العامة الوحيدة للموديول
├── components/ pages/  # الواجهة
├── hooks/              # خطافات الموديول (use* — كائن مسمّى لا tuple)
├── services/           # منطق الشبكة/التخزين (بلا JSX)
├── schemas/            # مخططات Zod للاستجابات والنماذج
├── types/ constants/ utils/ data/
├── i18n/               # ar.json + en.json (يتغيران معًا دائمًا)
└── __tests__/          # اختبارات Vitest للموديول
```

## اتجاه الاعتماديات (طريق واحد، بلا دورات)

```mermaid
flowchart TB
    App["App.tsx\n(الراوتر فقط)"] --> Shell["modules/shell\nالتخطيط + حدود الأخطاء"]
    App --> Home["modules/home\nتجميع الصفحة الرئيسية"]
    Home --> Prayer["modules/prayer"]
    Home --> Weather["modules/weather"]
    Home --> Tasbih["modules/tasbih"]
    Home --> Audio["modules/audio"]
    Home --> Radio["modules/radio"]
    Home --> Sites["modules/sites"]
    App --> Moshaf["modules/moshaf\n(lazy)"]
    App --> Films["modules/films\n(lazy)"]
    Prayer & Weather & Radio & Audio & Moshaf & Films & Sites & Tasbih & Shell & Home --> Shared["shared/\napi · errors · i18n · theme · tokens · ui"]
    Shared --> Config["config/\nenv · app · routes"]
```

القواعد:

- **الموديولات لا تستورد من بعضها إلا عبر `index.ts`** العام.
  لا وصول إلى ملف داخلي لموديول آخر.
- **`shared/` لا يستورد من `modules/`** أبدًا — الاتجاه واحد.
- **`config/` لا يستورد من أحد** — إنه القاع: `import.meta.env` لا
  يُقرأ إلا في `config/env.ts`.
- **الصفحات لا تملك منطقًا**: `HomePage` تستورد الأقسام فقط وترتبها.

## طبقات الواجهة

| الطبقة                     | ماذا فيها                                 | مثال                                            |
| -------------------------- | ----------------------------------------- | ----------------------------------------------- |
| **الصفحات** `pages/`       | تجميع أقسام + راوتر فقط                   | `HomePage`، `MoshafPage`، `FilmsPage`           |
| **المكوّنات** `components/` | عرض + تفاعل محلي فقط                      | `PrayerTimesCard`، `TasbihCounter`              |
| **الخطافات** `hooks/`      | منطق الموديول + حالات loading/error/empty | `usePrayerTimes`، `useTasbih`، `useRadioPlayer` |
| **الخدمات** `services/`    | الشبكة والتخزين والتحقق                   | `prayer.service.ts`، `tasbihStorage.ts`         |
| **المخططات** `schemas/`    | Zod — عقود الاستجابات والنماذج            | `prayer.schema.ts`، `site.schema.ts`            |
| **البدائيات** `shared/ui/` | مكوّنات بلا منطق منتج                      | `Button`، `Dialog` (فوق Radix)                  |

قواعد الصفحات الثقيلة: `MoshafPage` و`FilmsPage` تُحمَّلان كسولًا
(`React.lazy` + `Suspense`) حتى لا تكبّرا حزمة الرئيسية؛
حدّ الحزمة الكلي 500KB gzip (انظر `scripts/check-bundle-size.mjs`).

## إدارة الحالة — فصل صارم بين نوعين

| نوع الحالة      | الأداة                    | أين تعيش                     | مثال                            |
| --------------- | ------------------------- | ---------------------------- | ------------------------------- |
| **حالة الخادم** | TanStack Query            | كاش `QueryClient` في الذاكرة | تقويم المواقيت، الطقس، الإذاعات |
| **حالة العميل** | Zustand                   | متجر لكل موديول              | عدّاد التسبيح، السمة             |
| **حالة محلية**  | `useState` / `useReducer` | داخل المكوّن                  | فتح/إغلاق درج أو حوار           |
| **حالة URL**    | `react-router-dom`        | المسار                       | الصفحة الحالية (`/moshaf`)      |

- **ممنوع خلطهما**: بيانات الخادم لا تُنسخ إلى `useState` ولا إلى
  Zustand — نسخة ثانية تتعفّن بصمت. (ADR-0003).
- **Zustand بلا middleware ‏`persist`**: الحفظ صريح عبر خدمة تخزين
  (العدّ الحي لا ينجو من إعادة التحميل؛ التصفير يمسح بيانات الذكر فقط).
  (ADR-0004).
- مفاتيح الاستعلام من مصنع مركزي (`shared/api/queryKeys.ts`)؛
  وقيم `staleTime`/`gcTime`/`retry` لكل استعلام في `docs/CACHING.md`.

## الأخطاء

- `AppError` موحّد (`shared/errors/`): رمز (`ErrorCode`) + رسالة +
  `status` HTTP اختياري + السبب. كل فشل شبكة يتحول إليه في interceptor
  axios (`toAppError`) — لا `response.ok` يدوي في أي موديول.
- `ErrorBoundary` في `AppLayout` يغلّف كل الصفحات (fallback:
  `ServerErrorPage`)؛ و`RouteErrorBoundary` للمسارات.
- كل عرض بيانات له **4 حالات**: تحميل (skeleton) / فارغ / خطأ
  (مع زر إعادة محاولة يستدعي `query.refetch()`) / محتوى.

## i18n وRTL

- **العربية هي الافتراضية** (`lng: 'ar'`، `fallbackLng: 'en'`)؛
  `src/shared/i18n/index.ts` يضبط `lang` و`dir` على `<html>`
  عند كل تغيير لغة (`ar` → `rtl`، `en` → `ltr`).
- كل موديول له `i18n/ar.json` و`i18n/en.json` — يتغيران معًا دائمًا؛
  مفتاح جديد في واحد وغائب في الآخر عيب.
- **صفر نصوص مكتوبة يدويًا في JSX** — كل نص ظاهر (حتى `aria-label`
  وعناوين الصفحات) يأتي من i18n بمفاتيح مسماة بالميزة
  (`prayer.nextPrayer` …).
- الأرقام والتواريخ والساعات عبر `Intl` من منسّقات مركزية؛
  الأرقام اللاتينية في المواقيت تُعرض LTR معزولة داخل النص العربي.
- CSS بالخصائص المنطقية (`margin-inline-start` …)؛ الأيقونات الاتجاهية
  (أسهم/رجوع) تنعكس في RTL، أما الساعات وأزرار الوسائط فلا.
- **قيود موثقة (2026-12-08):** لا يوجد بعد مبدّل لغة في الواجهة —
  `changeLanguage` معرَّفة ولا يستدعيها أحد، ولا `?lang=` ولا مفتاح
  لغة في `localStorage` يُقرأ عند البدء. نتيجة ذلك أن حزمة E2E
  الإنجليزية تفشل في تأكيدات `dir`/`lang` (انظر
  `tests/e2e/TESTING-CONTRACT.md` §Locale — BLOCKER). كما لا توجد
  `data-testid` hooks بعد — المحددات تعتمد على الأدوار والأسماء الميسّرة.

## التصميم (الملخص — الملك لوكيل التصميم)

- الاتجاه المقفول: **زمردي/ذهبي/كريمي** — ورق `#F7F3E8`، حبر
  `#1C2420`، زمردي `#0B5D3F`، ذهبي `#C9A35A`؛ Almarai للواجهة وAmiri
  للقرآن. كل أزواج النص تجتاز WCAG AA (≥4.5:1).
- التوكنز مصدر واحد: `src/shared/tokens/tokens.css` (فاتح في `:root`،
  داكن في `[data-theme="dark"]`) + Tailwind v4 CSS-first
  (`@theme inline`) — ولا hex خام في أي مكوّن.
- السمة `light/dark/system` تُحفَظ في `localStorage` وتُطبَّق عبر
  سمة `data-theme` على `<html>` (مع سكربت بدء مضمّن يمنع وميض السمة).
- الاستجابة mobile-first؛ نقاط الكسر `sm 640` / `md 768` /
  `lg 1024` / `xl 1280` / `2xl 1536`؛ أهداف اللمس ≥44px؛
  بلا تمرير أفقي عند أي عرض ≥320px.
