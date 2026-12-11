/** المدخل العام الوحيد لموديول الطقس (قاعدة 02 §2). */
export { WeatherWidget } from './components/WeatherWidget';
export { useWeather } from './hooks/useWeather';
export { fetchWeather } from './services/weather.service';
export type { WeatherNow, WeatherRequestState } from './types/weather.types';
