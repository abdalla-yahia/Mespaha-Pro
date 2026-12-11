# ADR-0006 — axios كعميل HTTP الوحيد

**Status:** accepted
**Date:** 2026-12-08
**Deciders:** فريق التحويل (منسّق المشروع + وكيل التأسيس)

## Context

التطبيق يتحدث إلى 4 خدمات خارجية (Aladhan، Open-Meteo، mp3quran،
archive.org). النسخة القديمة كانت تستخدم `fetch` مباشرًا في كل موضع،
بلا مهلة (timeout) موحّدة، وبلا تحويل أخطاء موحّد — فكان رد 503 يُقرأ
كأنه نجاح ويتحول إلى `NaN`. نحتاج عميلًا واحدًا يضيف لكل طلب:
مهلة، ومعرّف طلب، ولغة `Accept-Language`، وتحويل أي فشل إلى `AppError`
برمز خطأ معروف (انظر `src/shared/errors/`).

## Options

| Option                       | Pros                                                             | Cons                                                   |
| ---------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------ |
| **`axios@1.22.0` (المختار)** | interceptors جاهزة؛ timeout مدمج؛ تحويل أخطاء موحّد؛ الفريق يعرفه | حزمة أكبر من `fetch` الأصلي بقليل                      |
| `fetch` الأصلي + غلاف يدوي   | بلا اعتمادية                                                     | إعادة اختراع interceptors/timeout؛ كل خدمة تغلّف بنفسها |
| `ky` / `ofetch`              | أخف وأحدث                                                        | نضج أقل في بيئة الفريق؛ لا حاجة لميزاته الإضافية       |

## Decision

**`axios@1.22.0`**، عميل واحد لكل خدمة في `src/shared/api/client.ts`:

- `apiClient` (الافتراضي — قاعدته Aladhan، أكثر API استخدامًا) و
  `aladhanClient` و`openMeteoClient` و`mp3quranClient` و`archiveClient`
  — كلها من `createApiClient(baseURL)` نفسه.
- مهلة موحّدة `API_TIMEOUT_MS = 30_000` (30 ثانية).
- interceptor طلب يضيف `X-Request-Id` فريد (`crypto.randomUUID()`)
  و`Accept-Language` من لغة الواجهة الحالية.
- interceptor استجابة يحوّل أي فشل إلى `AppError` عبر
  `toAppError(error)` — لا `fetch` خام ولا `response.ok` يدوي في أي موديول.
- قواعد الـ APIs في `src/shared/api/endpoints.ts` فقط؛ لا URL مبعثر في
  المكوّنات. كل القواعد خدمات مجانية بلا مفاتيح، وتُقرأ من env
  (`VITE_ALADHAN_BASE_URL` …) بقيم افتراضية آمنة.

## Consequences

- **أسهل:** خطأ الشبكة له شكل واحد في كل مكان (رمز + رسالة + `status`)؛
  إضافة خدمة خامسة = سطر في `endpoints.ts` + عميل من نفس المصنع.
- **أصعب:** اختبار الخدمات يحتاج محاكاة axios (MSW مستخدم في الاختبارات).
- **التزام:** لا `fetch` مباشر في `src/` لبيانات الخادم؛
  لا مفاتيح API في العميل إطلاقًا (لا يوجد أي سر في هذا المشروع —
  القاعدة 08؛ CI يفحص الأسرار بـ gitleaks).
- **إعادة النظر:** إن أُضيف باك-إند خاص مع مصادقة، تُراجَع الـ
  interceptors (توكن/تحديث) — ولا يُخزَّن أي توكن في `localStorage`
  أبدًا (القاعدة 03 §11: httpOnly cookies فقط).
