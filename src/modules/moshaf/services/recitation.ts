/**
 * بناء روابط صوت التلاوة من archive.org — نفس أنماط النسخة القديمة
 * (`Moshaf/js/app.js`: `QaryeaAudio`) بعد إزالة التكرار والفروع الميتة.
 * النمط العام: `<archive>/download/<item>/<sura3>.zip/<sura3><ayah3>.mp3`،
 * و`zipName` يتجاوز اسم الـ zip للقارئين اللذين يختلف عندهما.
 * كل الأرقام تُصفَّر إلى 3 خانات (`001`، `002001`).
 */
import { API_BASE_URLS } from '@/shared/api/endpoints';
import type { Reciter } from '../types/moshaf.types';

/** يصفّر رقمًا إلى 3 خانات: 1 ← `001`، 114 ← `114`. */
export function pad3(value: number): string {
  return String(value).padStart(3, '0');
}

/**
 * رابط ملف آية واحدة لقارئ معيّن.
 * @complexity O(1)
 */
export function buildAyahAudioUrl(reciter: Reciter, sura: number, ayah: number): string {
  const suraPart = pad3(sura);
  const file = `${suraPart}${pad3(ayah)}.mp3`;
  const zip = reciter.zipName ?? `${suraPart}.zip`;
  return (
    `${API_BASE_URLS.archive}/download/${encodeURIComponent(reciter.archiveItem)}` +
    `/${encodeURIComponent(zip)}/${file}`
  );
}

/**
 * هل تُقرأ البسملة قبل الآية الأولى من سورة؟ نعم لكل السور إلا
 * التوبة (9) — فهي بلا بسملة أصلًا.
 */
export function needsBasmalla(sura: number): boolean {
  return sura !== 9;
}
