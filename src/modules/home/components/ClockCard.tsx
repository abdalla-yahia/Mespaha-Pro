/**
 * بطاقة "الوقت الآن — القاهرة" في الصف العلوي للرئيسية (الموك-أب):
 * أيقونة ساعة، والساعة الحية كبيرة، وتحتها التاريخ الميلادي بتوقيت
 * القاهرة. الساعة نفسها هي `LiveClock` الحية بلا أي تغيير.
 */
import { Clock } from 'lucide-react';
import { useHomeI18n } from '../hooks/useI18n';
import { useNow } from '../hooks/useNow';
import { formatCairoDate } from '../utils/clock';
import { LiveClock } from './LiveClock';
import { Card } from '@/shared/ui';

export function ClockCard() {
  const { t, locale } = useHomeI18n();
  const now = useNow();
  return (
    <section aria-label={t('clockLabel')} className="h-full">
      <Card className="flex h-full min-h-44 flex-col items-center justify-center gap-1 p-6 text-center">
        <p className="flex min-h-11 items-center gap-2 text-sm font-bold text-text-muted">
          <Clock className="size-5 text-gold-deep" aria-hidden="true" />
          {t('clockLabel')}
        </p>
        <div className="text-[2.5rem] leading-tight font-black text-text">
          <LiveClock hour12={false} />
        </div>
        <p className="text-text-muted">{formatCairoDate(now, locale)}</p>
      </Card>
    </section>
  );
}
