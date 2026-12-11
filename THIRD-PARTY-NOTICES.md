# إشعارات الطرف الثالث (Third-Party Notices)

_Last updated: 2026-12-08 — الإصدارات المثبتة فعلًا في `node_modules`
وقت الكتابة. عند إضافة/ترقية اعتمادية، حدّث هذا الملف في نفس التغيير
(القاعدة 12 §1)._

هذا المشروع نفسه بلا رخصة معلنة بعد (لا ملف `LICENSE` في الريبو —
انظر "ما لم يُنجز" في `README.md`). كل ما أدناه رخص المكونات
التي يعتمد عليها، لا رخصة المشروع.

## الاعتماديات المباشرة (runtime)

| الحزمة                    | الإصدار المثبت | الرخصة | المصدر                                    |
| ------------------------- | -------------- | ------ | ----------------------------------------- |
| react                     | 19.3.1         | MIT    | https://react.dev/                        |
| react-dom                 | 19.3.1         | MIT    | https://react.dev/                        |
| react-router-dom          | 7.18.7         | MIT    | https://github.com/remix-run/react-router |
| @tanstack/react-query     | 5.108.7        | MIT    | https://tanstack.com/query                |
| zustand                   | 5.1.0          | MIT    | https://github.com/pmndrs/zustand         |
| axios                     | 1.22.0         | MIT    | https://axios-http.com                    |
| zod                       | 4.6.7          | MIT    | https://zod.dev                           |
| i18next                   | 27.2.11        | MIT    | https://www.i18next.com                   |
| react-i18next             | 18.0.3         | MIT    | https://github.com/i18next/react-i18next  |
| react-hook-form           | 7.93.0         | MIT    | https://react-hook-form.com               |
| @hookform/resolvers       | 7.0.12         | MIT    | https://react-hook-form.com               |
| @radix-ui/react-accordion | 1.3.4          | MIT    | https://radix-ui.com/primitives           |
| @radix-ui/react-dialog    | 1.3.4          | MIT    | https://radix-ui.com/primitives           |
| @radix-ui/react-progress  | 1.2.4          | MIT    | https://radix-ui.com/primitives           |
| @radix-ui/react-select    | 2.4.4          | MIT    | https://radix-ui.com/primitives           |
| @radix-ui/react-slider    | 1.6.4          | MIT    | https://radix-ui.com/primitives           |
| @radix-ui/react-tabs      | 1.2.4          | MIT    | https://radix-ui.com/primitives           |
| @radix-ui/react-tooltip   | 1.4.4          | MIT    | https://radix-ui.com/primitives           |
| lucide-react              | 1.89.0         | ISC    | https://lucide.dev                        |
| motion                    | 15.0.2         | MIT    | https://motion.dev                        |
| clsx                      | 2.1.1          | MIT    | https://github.com/lukeed/clsx            |
| tailwind-merge            | 3.7.3          | MIT    | https://github.com/dcastil/tailwind-merge |

> مكونات Radix مستخدمة فعلًا في `src/shared/ui/` (Dialog، Tooltip،
> Select، Slider، Accordion، Progress، Tabs) — ليست اعتماديات زائدة.
> `clsx` + `tailwind-merge` مستخدمان في `src/shared/ui/cn.ts` فقط.

## الاعتماديات المباشرة (تطوير وبناء واختبار)

| الحزمة                    | الإصدار المثبت | الرخصة     | المصدر                                                   |
| ------------------------- | -------------- | ---------- | -------------------------------------------------------- |
| vite                      | 8.4.2          | MIT        | https://vite.dev                                         |
| @vitejs/plugin-react      | 6.3.1          | MIT        | https://github.com/vitejs/vite-plugin-react              |
| tailwindcss               | 4.3.5          | MIT        | https://tailwindcss.com                                  |
| @tailwindcss/vite         | 4.3.5          | MIT        | https://tailwindcss.com                                  |
| vite-plugin-static-copy   | 4.1.1          | MIT        | https://github.com/sapphi-red/vite-plugin-static-copy    |
| typescript                | 5.9.3          | Apache-2.0 | https://www.typescriptlang.org/                          |
| eslint                    | 9.39.5         | MIT        | https://eslint.org                                       |
| typescript-eslint         | 8.75.0         | MIT        | https://typescript-eslint.io                             |
| eslint-plugin-jsx-a11y    | 6.10.2         | MIT        | https://github.com/jsx-eslint/eslint-plugin-jsx-a11y     |
| eslint-plugin-react-hooks | 7.1.1          | MIT        | https://react.dev/                                       |
| prettier                  | 3.10.2         | MIT        | https://prettier.io                                      |
| husky                     | 9.1.7          | MIT        | https://github.com/typicode/husky                        |
| lint-staged               | 17.7.0         | MIT        | https://github.com/lint-staged/lint-staged               |
| vitest                    | 5.1.2          | MIT        | https://vitest.dev                                       |
| jsdom                     | 31.0.1         | MIT        | https://github.com/jsdom/jsdom                           |
| @testing-library/react    | 16.3.3         | MIT        | https://github.com/testing-library/react-testing-library |
| @testing-library/jest-dom | 8.0.0          | MIT        | https://github.com/testing-library/jest-dom              |
| msw                       | 3.0.10         | MIT        | https://mswjs.io                                         |
| playwright                | 1.65.2         | Apache-2.0 | https://playwright.dev                                   |
| @playwright/test          | 1.65.2         | Apache-2.0 | https://playwright.dev                                   |
| @axe-core/playwright      | 4.14.1         | MPL-2.0    | https://github.com/dequelabs/axe-core-npm                |
| @types/node               | 26.6.11        | MIT        | DefinitelyTyped                                          |
| @types/react              | 19.3.3         | MIT        | DefinitelyTyped                                          |
| @types/react-dom          | 19.3.0         | MIT        | DefinitelyTyped                                          |

## الخطوط

تُحمَّل من Google Fonts وقت التشغيل (لا تُضمَّن في الريبو):

| الخط                          | الاستخدام              | الرخصة                    |
| ----------------------------- | ---------------------- | ------------------------- |
| **Almarai** (300/400/700/800) | واجهة المستخدم والنصوص | SIL Open Font License 1.1 |
| **Amiri** (400/700)           | العناوين ونص القرآن    | SIL Open Font License 1.1 |
| **Amiri Quran**               | نص القرآن في المصحف    | SIL Open Font License 1.1 |

## مكونات من 21st.dev

**لا يوجد.** لم يُستخدم أي مكون من 21st.dev أو أي مكتبة مكونات جاهزة
أخرى؛ بدائيات الواجهة (`src/shared/ui/`) مبنية في المشروع فوق
Radix Primitives + Tailwind.

## البيانات والمحتوى الخارجي (ليست كودًا — تُذكر للتوضيح)

| المصدر                                              | الاستخدام                                           | الرخصة/الشروط                                                                    |
| --------------------------------------------------- | --------------------------------------------------- | -------------------------------------------------------------------------------- |
| Aladhan API (`api.aladhan.com`)                     | مواقيت الصلاة والتاريخ الهجري                       | خدمة مجانية مفتوحة، بلا مفتاح                                                    |
| Open-Meteo (`api.open-meteo.com`)                   | الطقس الحالي (القاهرة)                              | خدمة مجانية مفتوحة، بلا مفتاح                                                    |
| mp3quran.net API                                    | قائمة إذاعات القرآن                                 | خدمة مجانية مفتوحة، بلا مفتاح                                                    |
| archive.org                                         | التلاوات النادرة والأفلام (بث مباشر)                | حسب ترخيص كل عنصر على archive.org                                                |
| radiojar (`stream.radiojar.com`)                    | بث إذاعة القرآن الكريم من القاهرة                   | بث عام                                                                           |
| Google Fonts                                        | الخطوط أعلاه                                        | OFL 1.1                                                                          |
| بيانات المصحف (`Moshaf/Api/Quran-hafs.json` وغيرها) | نص وبحث المصحف — تُنسخ وقت البناء ولا تُضمَّن في الريبو | نص قرآني (ملك عام)؛ تحقق من ترخيص ملفات البيانات عند إعادة النشر                 |
| صور صفحات المصحف (Hafs1–Hafs5)                      | عرض صفحات المصحف — تُنسخ وقت البناء                  | مصحف المدينة المنورة (مجمع الملك فهد)؛ تحقق من شروط الاستخدام قبل أي توزيع تجاري |

## نصوص الرخص

- MIT وISC وApache-2.0 وMPL-2.0 وOFL-1.1 نصوصها الكاملة في مستودعات
  الحزم المذكورة أعلاه وفي `node_modules/<pkg>/LICENSE` بعد التثبيت.
- الاعتماديات غير المباشرة (transitive) رخصها في
  `node_modules/<pkg>/package.json` (`license`) وفي `package-lock.json`.
