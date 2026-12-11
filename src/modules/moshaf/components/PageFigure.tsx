/**
 * صفحة واحدة داخل الإطار الفخم — صورة + هيكل عظمي بمقاسها + خطأ وإعادة محاولة.
 * الصورة تُحمَّل كسولًا؛ وعند فشلها تظهر رسالة واضحة (لا فراغ أبيض) مع زر
 * إعادة محاولة يكسر التخزين المؤقت بمعامل استعلام.
 */
import { useState, type Ref } from 'react';
import { buildPageImageUrl } from '../constants/assets';
import { juzForPage, suraForPage } from '../utils/pageNavigation';
import type { Locale } from '../utils/translate';

export type PageFigureProps = {
  page: number;
  locale: Locale;
  t: (key: string, vars?: Record<string, string | number>) => string;
  /**
   * يُمرَّر من `react-pageflip` (يستنسخ كل طفل مع `ref` ليعرف عقدة
   * الصفحة) — يُحوَّل إلى عنصر `figure`؛ بدونه يبقى `childRef`
   * فارغًا فلا يتهيّأ الكتاب أبدًا وتبقى الصفحات الـ 604 مكدّسة.
   */
  ref?: Ref<HTMLElement>;
};

export function PageFigure({ page, locale, t, ref }: PageFigureProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [retryNonce, setRetryNonce] = useState(0);
  const sura = suraForPage(page);
  const juz = juzForPage(page);
  const src =
    retryNonce === 0 ? buildPageImageUrl(page) : `${buildPageImageUrl(page)}?r=${retryNonce}`;
  return (
    <figure ref={ref} className="moshaf-page" style={{ width: '100%', maxWidth: 520, margin: 0 }}>
      <div className="moshaf-frame">
        {!loaded && !failed && (
          <div
            className="moshaf-page-skeleton"
            role="status"
            aria-label={t('moshaf.reader.loadingPage')}
          />
        )}
        {failed ? (
          <div className="moshaf-page-error" role="alert">
            <p>{t('moshaf.reader.imageFailed', { page })}</p>
            <button
              type="button"
              onClick={() => {
                setFailed(false);
                setRetryNonce((nonce) => nonce + 1);
              }}
            >
              {t('moshaf.states.retry')}
            </button>
          </div>
        ) : (
          <img
            src={src}
            alt={t('moshaf.reader.imageAlt', { page })}
            loading="lazy"
            decoding="async"
            className={loaded ? 'is-loaded' : undefined}
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
          />
        )}
      </div>
      <span className="moshaf-page-medallion" dir="ltr" aria-hidden="true">
        {page}
      </span>
      <figcaption className="moshaf-page-caption">
        {t('moshaf.reader.suraOnPage', {
          sura: locale === 'en' ? sura.nameEn : sura.nameAr,
        })}
        {' — '}
        {t('moshaf.reader.juzOnPage', { juz })}
      </figcaption>
    </figure>
  );
}
