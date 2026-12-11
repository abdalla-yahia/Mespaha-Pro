import { Link } from 'react-router-dom';
import { ROUTES } from '@/config/routes';
import { LanguageSwitcher, ThemeToggle } from '@/shared/ui';
import { THEME } from '../constants/theme';
// import { GoogleSearch } from './GoogleSearch';
import { Nav } from './Nav';

export type HeaderProps = {
  appName: string;
  navLabel: string;
  navLabels: Record<string, string>;
  searchLabel: string;
  /** تسميتا زر تبديل السمة (إلى الداكن / إلى الفاتح). */
  themeLabels: { toDark: string; toLight: string };
};

/**
 * Site header: brand, main nav, Google search, theme toggle, language.
 *
 * Mobile layout (defect 9): the old `flex-wrap` with a 320px search
 * basis and roomy gaps stacked to 3 rows / 204px at 360px — a quarter
 * of the screen. Now the gaps/padding shrink on small screens and the
 * search basis drops to 140px, so 360px fits in 2 rows (brand + nav,
 * then search + theme + language ≈ 112px) and 768px in 2 rows as well;
 * 1440px stays one row. Everything stays visible and usable.
 */
export function Header({ appName, navLabel, navLabels, themeLabels }: HeaderProps) {
  return (
    <header
      className="flex flex-wrap items-center gap-x-2 gap-y-2 px-2 py-2 sm:gap-x-3 sm:px-3 md:gap-x-4 md:px-4 md:py-3"
      style={{
        // زمردي #0B5D3F كما في الموك-أب (لا الأغمق #083D29).
        background: THEME.emerald,
        color: '#FFFFFF',
      }}
    >
      <Link
        to={ROUTES.home}
        className="inline-flex min-h-11 items-center text-2xl font-extrabold text-gold no-underline md:text-3xl"
      >
        {appName}
      </Link>
      <Nav label={navLabel} labels={navLabels} />
      {/*
        صندوق البحث: قبلها `minWidth: min(320px, 100%)` بلا حدّ أقصى ولا
        أساس مرن، فتمدّد تضمين CSE (جداول بعرض المحتوى) حتى ~702px
        مقاسًا حيًا عند 1440 وغطّى الترويسة. الآن أساس 320px قابل
        للانكماش بحدّ أقصى 320px — لا يتمدد أبدًا فوقه؛ وعلى الجوال
        أساس 140px حتى يشارك الصف مع زرّي السمة واللغة.
      */}
      {/* <div className="ms-auto min-w-0 max-w-[min(320px,100%)] flex-[1_1_140px] sm:flex-[0_1_320px]">
        <GoogleSearch label={searchLabel} />
      </div> */}
      {/*
        مبدّل اللغة وزر تبديل السمة في الطرف — نص أبيض على زمردي
        الترويسة الداكن (يتجاوز لون نص ghost الافتراضي المخصص
        للخلفيات الفاتحة). زر السمة كان موجودًا كمكوّن جاهز لكنه لم
        يُستخدم في أي مكان، فكان التطبيق يفتح داكنًا على أجهزة داكنة
        النظام بلا أي زر للعودة للفاتح؛ الآن ظاهر وشغال (يقلب
        `data-theme` ويحفظ الاختيار)، والفاتح هو الافتراضي.
      */}
      <ThemeToggle
        labelToDark={themeLabels.toDark}
        labelToLight={themeLabels.toLight}
        className="text-primary-on hover:bg-white/10 active:bg-white/10"
      />
      <LanguageSwitcher className="text-primary-on hover:bg-white/10 active:bg-white/10" />
    </header>
  );
}
