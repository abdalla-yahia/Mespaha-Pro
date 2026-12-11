/**
 * ويدجت الطقس — يختفي تمامًا عند الفشل بدل عرض undefined (السلوك المُصلح
 * في app.js). أثناء التحميل يعرض هيكلًا صغيرًا بمقاسه الحقيقي.
 * الويدجت يملك فاصلَه العلوي نفسه: عند الفشل يرجع null فلا يبقى
 * أي صندوق فارغ (لا بطاقة خاوية ولا خط فاصل) تحت الحديث.
 */
import { useWeatherI18n } from '../hooks/useI18n';
import { useWeather } from '../hooks/useWeather';

export function WeatherWidget() {
  const { t } = useWeatherI18n();
  const state = useWeather();
  if (state.status === 'error') return null;
  if (state.status === 'loading') {
    return (
      <div className="mt-4 border-t border-border pt-4">
        <p aria-busy="true" aria-label={t('loading')}>
          {t('loading')}
        </p>
      </div>
    );
  }
  return (
    <div className="mt-4 border-t border-border pt-4">
      <p role="status" aria-label={t('label')}>
        {t('label')}: {Math.round(state.weather.temperatureCelsius)}°
      </p>
    </div>
  );
}
