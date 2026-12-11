/** أنواع موديول الطقس. */
export type WeatherNow = {
  /** درجة الحرارة المئوية الحالية في القاهرة. */
  readonly temperatureCelsius: number;
};

export type WeatherRequestState =
  | { readonly status: 'loading' }
  | { readonly status: 'error' }
  | { readonly status: 'success'; readonly weather: WeatherNow };
