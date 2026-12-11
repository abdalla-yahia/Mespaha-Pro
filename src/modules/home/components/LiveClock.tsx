/** ساعة حية بتوقيت القاهرة — تتحدث كل ثانية. */
import { useHomeI18n } from '../hooks/useI18n';
import { useNow } from '../hooks/useNow';
import { formatClock, formatClock24 } from '../utils/clock';

export type LiveClockProps = {
  /** `true` (افتراضي): 12 ساعة مع AM/PM. `false`: 24 ساعة كما في الموك-أب. */
  hour12?: boolean | undefined;
};

export function LiveClock({ hour12 = true }: LiveClockProps) {
  const { t } = useHomeI18n();
  const now = useNow();
  if (!hour12) {
    const parts = formatClock24(now);
    return (
      <p role="timer" aria-label={t('clockLabel')}>
        <time dateTime={now.toISOString()} dir="ltr" className="tnum">
          {parts.hour24}:{parts.minute}:{parts.second}
        </time>
      </p>
    );
  }
  const parts = formatClock(now);
  return (
    <p role="timer" aria-label={t('clockLabel')}>
      {/*
        عزل LTR: الساعة "AM 08:45:46" بأرقام لاتينية داخل فقرة عربية
        RTL كانت تقلب ترتيب الأجزاء بصريًا؛ `dir="ltr"` على `<time>`
        يثبّت اتجاهها، و`tnum` يثبّت عرض الأرقام.
      */}
      <time dateTime={now.toISOString()} dir="ltr" className="tnum">
        {parts.hour12}:{parts.minute}:{parts.second} {parts.period}
      </time>
    </p>
  );
}
