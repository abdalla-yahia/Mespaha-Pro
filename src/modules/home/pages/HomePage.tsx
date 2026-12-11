import { ClockCard } from '@/modules/home/components/ClockCard';
import { HadithTicker } from '@/modules/home/components/HadithTicker';
import { HijriHeroCard, NextPrayerHeroCard, PrayerTimesCard } from '@/modules/prayer';
import { WeatherWidget } from '@/modules/weather/components/WeatherWidget';
import { TasbihCounter } from '@/modules/tasbih/components/TasbihCounter';
import { AudioSection } from '@/modules/audio/components/AudioSection';
import { RadioSection } from '@/modules/radio/components/RadioSection';
import { SitesDrawer } from '@/modules/sites/components/SitesDrawer';
import { Card } from '@/shared/ui';

/**
 * الصفحة الرئيسية — تخطيط الموك-أب المعتمَد (من فوق لتحت):
 *
 * 1. صف علوي من 3 بطاقات (ترتيب RTL: الساعة، الهجري، الصلاة القادمة
 *    الزمردي بالعدّ التنازلي الحي)؛
 * 2. شبكة مواقيت الصلاة: 6 بطاقات في صف واحد، والتالية مميزة
 *    بالزمردي مع شارة "التالي"؛
 * 3. صف من 3 أعمدة (ترتيب RTL: عدّاد التسبيح، الإذاعات، حديث اليوم
 *    مع سطر الطقس تحته) — يتحول إلى عمود واحد تحت `xl`، لأن دائرة
 *    العدّاد بمقاسها المؤكد 350px لا تتسع لعمود أضيق؛
 * 4. تلاوات نادرة تحت الصف.
 *
 * بلا H1 ولا سطر وصف تحت الترويسة — لا وجود لهما في الموك-أب
 * (اسم الموقع في الترويسة نفسها). الترويسة والفوتر ملك التخطيط
 * العام (AppLayout) وموجودان أصلًا.
 * هذه الصفحة تجمّع أقسام الموديولات فقط ولا تملك منطقها — كل قسم
 * يحافظ على ربطه الحي وسلوكه كما هو؛ التغيير تخطيط وتصميم فقط.
 */
export function HomePage() {
  // بلا <main> هنا: التخطيط العام (AppLayout) يملك <main id="main-content">
  // الوحيد، و<main> ثانية كانت تخلق landmark مكررًا (axe: landmark-unique).
  return (
    <>
      {/*
        تركيب الدرج هنا لا آخر الصفحة: زر "مواقعي" في الوضع الضيق
        (<1340px) شريط داخل الصفحة في التدفق الطبيعي، فيظهر مباشرة
        تحت الترويسة بدل أسفل الصفحة؛ وفي الوضع الواسع الزر `fixed`
        فلا يؤثر موضع التركيب فيه. الدرج نفسه `fixed` في كل الأحوال.
      */}
      <SitesDrawer />
      <div className="flex flex-col gap-5">
        {/* (1) الصف العلوي: الساعة، الهجري، الصلاة القادمة. */}
        <div className="grid gap-5 lg:grid-cols-3">
          <ClockCard />
          <HijriHeroCard />
          <NextPrayerHeroCard />
        </div>

        {/* (2) مواقيت الصلاة: 6 بطاقات. */}
        <PrayerTimesCard />

        {/* (3) صف الأعمدة الثلاثة: التسبيح، الإذاعات، الحديث + الطقس. */}
        <div className="grid gap-5 xl:grid-cols-3">
          <TasbihCounter />
          <Card className="min-w-0 p-6">
            <RadioSection compact />
          </Card>
          <Card className="min-w-0 p-6">
            <HadithTicker />
            {/*
              الطقس سطر تحت الحديث لا بطاقة منفصلة؛ الويدجت نفسه
              يملك فاصلَه، ويرجع null عند فشل API فلا يبقى أي
              صندوق فارغ هنا.
            */}
            <WeatherWidget />
          </Card>
        </div>

        {/* (4) تلاوات نادرة — ليست في الموك-أب لكنها تبقى تحت الصف. */}
        <Card className="p-6">
          <AudioSection />
        </Card>
      </div>
    </>
  );
}
