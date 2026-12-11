/**
 * شريط أدوات المصحف — السابق/التالي، قفز مباشر برقم الصفحة، اختيار السورة
 * والجزء، فتح البحث، ملء الشاشة، وصوت التقليب. كل الأزرار عناصر `<button>`
 * حقيقية بأهداف لمس ≥ 44px؛ وفي RTL زر "التالي" يشير لليسار (اتجاه القراءة).
 */
import { useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize,
  Minimize,
  Search,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { JUZ_INDEX } from '../data/juz';
import { SURA_INDEX } from '../data/suras';
import type { PageJumpError } from '../utils/pageNavigation';
import type { Locale } from '../utils/translate';

/** مفتاح i18n لرسالة كل خطأ قفزة — يُعرض في الشريط بدل القصّ الصامت. */
const JUMP_ERROR_KEYS: Record<PageJumpError, string> = {
  empty: 'jumpInvalidEmpty',
  'not-a-number': 'jumpInvalidNotANumber',
  'out-of-range': 'jumpInvalidOutOfRange',
};

export type MoshafToolbarProps = {
  page: number;
  /** تعطيل زرّي التنقّل حسب الانتشار (على الواسعة "السابق" معطّل
      داخل [1، 2] و"التالي" معطّل داخل [603، 604]). */
  canNext: boolean;
  canPrev: boolean;
  currentSuraId: number;
  currentJuz: number;
  searchOpen: boolean;
  flipSoundOn: boolean;
  isFullscreen: boolean;
  locale: Locale;
  t: (key: string, vars?: Record<string, string | number>) => string;
  onPrev: () => void;
  onNext: () => void;
  /** قفزة متحقق منها بنص خام — الرفض يضبط `jumpError` بدل القصّ الصامت. */
  onJump: (raw: string) => void;
  jumpError: PageJumpError | null;
  onClearJumpError: () => void;
  onGoToSura: (suraId: number) => void;
  onGoToJuz: (juzNumber: number) => void;
  onToggleSearch: () => void;
  onToggleFlipSound: () => void;
  onToggleFullscreen: () => void;
};

export function MoshafToolbar(props: MoshafToolbarProps) {
  const { page, t, locale } = props;
  // غير متحكَّم فيه + `key={page}`: يُعاد ضبط الحقل على الصفحة الحالية عند
  // كل تنقّل خارجي، دون مزامنة state داخل effect.
  const jumpInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="moshaf-toolbar" role="toolbar" aria-label={t('moshaf.title')}>
      {/*
        كل تسمية مع أداتها داخل `moshaf-toolbar-group` واحد لا يتفكك:
        الالتفاف يحدث بين المجموعات فقط، فلا تنفصل "السورة" عن قائمتها
        ولا "اذهب إلى صفحة" عن حقلها عند 360px.
      */}
      <span className="moshaf-toolbar-group">
        <button
          type="button"
          onClick={props.onPrev}
          disabled={!props.canPrev}
          aria-label={t('moshaf.toolbar.prevPage')}
        >
          <ChevronRight aria-hidden="true" />
          {t('moshaf.toolbar.prev')}
        </button>
        <button
          type="button"
          onClick={props.onNext}
          disabled={!props.canNext}
          aria-label={t('moshaf.toolbar.nextPage')}
        >
          {t('moshaf.toolbar.next')}
          <ChevronLeft aria-hidden="true" />
        </button>
      </span>

      <form
        className="moshaf-toolbar-group"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          props.onJump(jumpInputRef.current?.value ?? '');
        }}
      >
        <label htmlFor="moshaf-jump">{t('moshaf.toolbar.jumpLabel')}</label>
        {/*
          `type="text"` لا `number` + `noValidate` على النموذج: تحقق
          المتصفح الأصلي (`min`/`max`) كان يمنع الإرسال قبل وصوله
          لكود التطبيق فلا تظهر رسالة «رقم الصفحة بين 1 و 604» أبدًا
          (برسالة إنجليزية بدلها)، وحقل `number` يرفض كتابة `abc`
          أصلًا فلا تصل إلى `parsePageJump`. `inputMode="numeric"`
          يُبقي لوحة الأرقام على الجوال، والتحقق كله في التطبيق.
        */}
        <input
          id="moshaf-jump"
          ref={jumpInputRef}
          key={page}
          type="text"
          inputMode="numeric"
          defaultValue={String(page)}
          placeholder={t('moshaf.toolbar.jumpPlaceholder')}
          onChange={props.onClearJumpError}
          aria-invalid={props.jumpError !== null}
        />
        <button type="submit">{t('moshaf.toolbar.jumpGo')}</button>
        {props.jumpError !== null && (
          <span className="moshaf-jump-error" role="alert">
            {t(`moshaf.toolbar.${JUMP_ERROR_KEYS[props.jumpError]}`)}
          </span>
        )}
      </form>

      <span className="moshaf-toolbar-group">
        <label htmlFor="moshaf-sura">{t('moshaf.toolbar.suraLabel')}</label>
        <select
          id="moshaf-sura"
          value={props.currentSuraId}
          onChange={(event) => props.onGoToSura(Number(event.target.value))}
        >
          <option value="" disabled>
            {t('moshaf.toolbar.suraPlaceholder')}
          </option>
          {SURA_INDEX.map((sura) => (
            <option key={sura.id} value={sura.id}>
              {sura.id} — {locale === 'en' ? sura.nameEn : sura.nameAr}
            </option>
          ))}
        </select>
      </span>

      <span className="moshaf-toolbar-group">
        <label htmlFor="moshaf-juz">{t('moshaf.toolbar.juzLabel')}</label>
        <select
          id="moshaf-juz"
          value={props.currentJuz}
          onChange={(event) => props.onGoToJuz(Number(event.target.value))}
        >
          <option value="" disabled>
            {t('moshaf.toolbar.juzPlaceholder')}
          </option>
          {JUZ_INDEX.map((juz) => (
            <option key={juz.number} value={juz.number}>
              {t('moshaf.reader.juzOnPage', { juz: juz.nameAr })}
            </option>
          ))}
        </select>
      </span>

      <span className="moshaf-toolbar-group">
        <button
          type="button"
          className="moshaf-toolbar-search"
          onClick={props.onToggleSearch}
          aria-expanded={props.searchOpen}
          aria-label={t('moshaf.toolbar.searchOpen')}
        >
          <Search aria-hidden="true" />
          {t('moshaf.toolbar.searchOpen')}
        </button>
        <button
          type="button"
          onClick={props.onToggleFlipSound}
          aria-pressed={props.flipSoundOn}
          aria-label={props.flipSoundOn ? t('moshaf.toolbar.soundOn') : t('moshaf.toolbar.soundOff')}
        >
          {props.flipSoundOn ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
        </button>
        <button
          type="button"
          onClick={props.onToggleFullscreen}
          aria-label={
            props.isFullscreen ? t('moshaf.toolbar.exitFullscreen') : t('moshaf.toolbar.fullscreen')
          }
        >
          {props.isFullscreen ? <Minimize aria-hidden="true" /> : <Maximize aria-hidden="true" />}
        </button>
      </span>
    </div>
  );
}
