# نظام تصميم مسبحة — دليل الاستخدام

الاتجاه المقفول: **زمردي / ذهبي / كريمي**. ورق `#F7F3E8`، حبر `#1C2420`
(14.32:1)، زمردي `#0B5D3F` (أبيض عليه 7.92:1)، ذهبي `#C9A35A`.
Almarai للواجهة، Amiri للعناوين، Amiri Quran لنص القرآن.

## القاعدة الذهبية

**لا hex خام، لا اسم خط خام، لا spacing عشوائي، لا نص مكتوب في JSX،
لا أيقونة emoji، لا مكوّن متصفح أصلي — في أي ملف خارج `src/shared/tokens/`.**
كل قيمة بصرية تأتي من التوكنز؛ كل نص من i18n؛ كل أيقونة من `@/shared/icons`.

## التوكنز (`src/shared/tokens/`)

| الملف            | ماذا فيه                                                   |
| ---------------- | ---------------------------------------------------------- |
| `color.ts`       | أدوار دلالية light + dark (النص الكامل للقيم)              |
| `typography.ts`  | Almarai/Amiri/Amiri Quran + المقاس + الارتفاعات            |
| `space.ts`       | مقاس 4px (Tailwind يولّد أدواته ديناميكيًا من قاعدة 0.25rem) |
| `radius.ts`      | متدرج بالهرمية: زر 10، بطاقة 14، لوحة 16                   |
| `shadow.ts`      | ارتفاع + ظلال أدوات impeccable (cap/track/led)             |
| `motion.ts`      | المدد (120/200/320/500ms) والتسريعات                       |
| `z-index.ts`     | منسدلة 1000 ← تلميح 1700                                   |
| `breakpoints.ts` | sm 640، md 768، lg 1024، xl 1280، 2xl 1536                 |
| `tokens.css`     | **القيم الحية** — تُستورد من `src/index.css`                |

القيم الحية في `tokens.css` (`:root` و`[data-theme="dark"]`)؛ ملفات `.ts`
مرجع مكتوب لنفس القيم. **غيّر الاثنين معًا.**

### أدوات Tailwind الدلالية (v4، CSS-first عبر `@theme inline`)

```
bg-bg bg-surface bg-surface-raised bg-surface-sunken
text-text text-soft text-muted
border-border border-strong
bg-primary text-primary-on bg-primary-hover bg-primary-soft text-primary-ink
text-gold-deep bg-gold-soft text-gold-light (على الزمردي العميق)
bg-danger text-danger-on bg-danger-soft text-danger-ink
bg-info-soft text-info-ink / bg-success-soft text-success-ink / bg-rose-soft text-rose-ink
rounded-button rounded-card rounded-sheet rounded-pill
shadow-sm shadow-md shadow-lg shadow-cap-lift shadow-cap-press shadow-track-recess shadow-led
font-ui font-display font-quran font-mono
duration-(--duration-base) ease-(--ease-standard)
z-dropdown z-sticky z-modal z-toast z-tooltip
```

### الذهب — مجوهرات فقط (impeccable)

لا نص ذهبي على ورق أبدًا. النص الذهبي الآمن الوحيد هو `gold-deep`
(فاتح 5.47:1، داكن 10.96:1). الذهب يظهر كحدّ، نقطة مضيئة، شارة —
لا يملأ لوحة ولا يحمل نصًا على ورق.

### أدوار التعبئة مقابل أدوار النص

كل لون دلالي له دوران منفصلان: التعبئة (`primary`، `danger`، `gold`)
والنص (`primaryInk`، `dangerInk`، `goldDeep`). في الداكن لا يوجد
لون أحمر واحد يصلح نصًا على الخلفية وزرًا بنص أبيض معًا (مستحيل
حسابيًا)، فـ `danger` الداكن `#A52A2A` تعبئة فقط (أبيض عليها 7.08:1)
ونص الخطأ هو `dangerInk` دائمًا (`#F08080`، 6.82:1 على الخلفية).
القاعدة: **نص أو أيقونة أو حدّ خطأ ← `*-ink`؛ خلفية زر ← اللون نفسه.**
حدّ التركيز يستخدم توكن `focus` لا `primary` (داكن `#7ED0A8`).

### الوضع الداكن

- مجموعة توكنز كاملة مصمَّمة (أخضر ليلي `#0F1B15`)، لا opacity فوق الفاتح.
- التبديل بسمة `data-theme` على `<html>`؛ الافتراضي `system`، والتجاوز
  يُحفظ في `localStorage` (`mespaha-theme`).
- سكربت مضمّن في `<head>` (`index.html`) يضبط السمة قبل أول رسم —
  لا تغيّره دون تغيير `themeInitScript` في `src/shared/theme/theme.ts`.
- `useTheme()` من `@/shared/theme` للقراءة والتبديل؛ `ThemeToggle` زر جاهز.

### الخطوط

Google Fonts مع `font-display: swap` وpreconnect (في `index.html`):
Almarai 300/400/700/800، Amiri 400/700، Amiri Quran.
**لا ملفات WOFF2 محلية في المشروع القديم** — القرار: إبقاء التحميل
عن بُعد كما كان، بدل نسخ خطوط غير موجودة.

## المكونات (`src/shared/ui/`)

كلها تصدير مسمّى، props مكتوبة، كل الحالات، RTL + dark، JSDoc بمثال.

| المكوّن               | الأساس         | ملاحظة                                                |
| -------------------- | -------------- | ----------------------------------------------------- |
| `Button`             | أصلي           | primary/secondary/ghost/danger، sm/md/lg، `isLoading` |
| `Input`              | أصلي           | تسمية + خطأ + مساعد مربوطة وصوليًا                     |
| `Card` + أقسامه      | أصلي           | default/raised/flat                                   |
| `Dialog`             | Radix          | حبس تركيز + Esc + استعادة تركيز                       |
| `ConfirmDialog`      | Dialog         | بديل `confirm()` — خطر افتراضيًا                       |
| `Toast` + `useToast` | motion         | مزوّد في `main.tsx`، `role="status"`                   |
| `Tooltip`            | Radix          | بديل `title=` الوحيد                                  |
| `Select`             | Radix          | بحث اختياري + لوحة مفاتيح                             |
| `Slider`             | Radix          | يقرأ الاتجاه من `document.dir`                        |
| `Accordion`          | Radix          | حركة شفافية فقط عند الفتح                             |
| `Progress`           | Radix          | `role="progressbar"`                                  |
| `Skeleton`           | أصلي           | هياكل لا دوّارات لعرض البيانات                         |
| `Spinner`            | Lucide         | للعمليات القصيرة داخل زر                              |
| `Badge`              | أصلي           | 7 نغمات دلالية                                        |
| `Tabs`               | Radix          | تركيبة Root/List/Trigger/Content                      |
| `ThemeToggle`        | Button + theme | فاتح ⇄ داكن                                           |

## الأيقونات (`src/shared/icons/`)

استيراد واحد من Lucide في هذا الملف فقط. الأيقونات الاتجاهية
(أسهم، شيفرون، تراجع، إرسال) تنعكس في RTL بصنف `iconFlipClass`؛
أيقونات الوسائط لا تنعكس. أيقونة بلا نص لها `aria-label` من i18n.

## الحركة

`motion/react` فقط؛ المدد والتسريعات من `tokens/motion.ts`؛
transform/opacity فقط؛ الحركة تجيب على فعل المستخدم (فتح/إغلاق/
ظهور تنبيه) لا fade-and-slide عام. `prefers-reduced-motion` محترم
عبر CSS العام في `tokens.css` وعبر `useReducedMotion` في Dialog/
Toast/Tooltip/Accordion.

## ملاحظات معروفة

- Radix يقرأ الاتجاه من `dir` يمرَّر صراحةً؛ مكونات Slider/Progress/
  Tabs تقرأ `document.documentElement.dir` وقت الرسم. لغة التطبيق
  تضبط `dir` عبر `src/shared/i18n` — أي تبديل لغة يعيد الرسم فيُحدَّث.
- `ResetConfirmDialog` في وحدة tasbih استُبدل بـ `ConfirmDialog` المشترك
  (Radix) في جولة الدمج النهائية 2026-12-08؛ لا `<dialog>` أصلي باقٍ.
- Tailwind v4: لا `tailwind.config` — التكامل CSS-first عبر `@theme inline`
  في `tokens.css` و`@custom-variant dark` على سمة `data-theme`.
