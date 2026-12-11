/** اختبارات خدمة الطقس: رد ناجح، فشل الشبكة، بيانات ناقصة. */
import { describe, expect, it } from 'vitest';
import { fetchWeather } from '../services/weather.service';

describe('fetchWeather', () => {
  it('يعيد درجة الحرارة من رد Open-Meteo سليم', async () => {
    const weather = await fetchWeather(() =>
      Promise.resolve({
        latitude: 30.0444,
        longitude: 31.2357,
        current: { time: '2026-12-08T19:45', temperature_2m: 12.4 },
      }),
    );
    expect(weather).toEqual({ temperatureCelsius: 12.4 });
  });

  it('يرمي خطأً عند فشل الطلب — فيختفي الويدجت بدل undefined', async () => {
    await expect(fetchWeather(() => Promise.reject(new Error('HTTP 503')))).rejects.toThrow(
      'تعذّر الاتصال بخدمة الطقس',
    );
  });

  it('يرمي خطأً عند غياب current أو درجة الحرارة', async () => {
    await expect(fetchWeather(() => Promise.resolve({ current: {} }))).rejects.toThrow('غير صالحة');
    await expect(fetchWeather(() => Promise.resolve({}))).rejects.toThrow('غير صالحة');
  });

  it('يرمي خطأً عند درجة حرارة غير رقمية', async () => {
    await expect(
      fetchWeather(() => Promise.resolve({ current: { temperature_2m: 'دافئ' } })),
    ).rejects.toThrow('غير صالحة');
  });
});
