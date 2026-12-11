import { useRef, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import ar from '../i18n/ar.json';
import en from '../i18n/en.json';
import { useRadioPlayer } from '../hooks/useRadioPlayer';
import { useRadioStations } from '../hooks/useRadioStations';
import { createTranslator, type Locale } from '../utils/translate';
import { Button } from '@/shared/ui';
import { useLocale } from '@/shared/i18n';

export type RadioSectionProps = {
  locale?: Locale;
  /**
   * وضع مضغوط لصف الأعمدة الثلاثة في الرئيسية: قائمة أقصر (~4 صفوف)
   * بدل 480px، فلا يهيمن القسم على الصف. التشغيل والبحث والمفضلة
   * بلا أي تغيير.
   */
  compact?: boolean | undefined;
};

/**
 * Public component of the radio module: the Quran radio station list.
 * Cairo's station is always first; favourites sort to the top. One
 * `<audio>` element, play/pause, volume (persisted under `volume_audio`),
 * mute, and a visible message on any failure — list failure or playback
 * failure — never silence. All user-facing strings come from i18n files.
 *
 * The list is virtualized (`@tanstack/react-virtual`, rule 03 §9: lists
 * over ~100 rows): 177 stations render only the visible window inside a
 * fixed-height scroller, with real row heights measured per row so long
 * station names never overlap. Cairo (first row) is always rendered, so
 * the E2E "Cairo first" assertions are unaffected.
 *
 * Rows are real list cards (surface background, border, padding — not
 * bare text lines), every control is a real `Button` (44px touch
 * target), and a small name search filters the list without changing
 * playback behaviour.
 */
export function RadioSection({ locale, compact = false }: RadioSectionProps) {
  const globalLocale = useLocale();
  const effectiveLocale = locale ?? globalLocale;
  const t = createTranslator(effectiveLocale === 'en' ? en : ar);
  const list = useRadioStations();
  const stations = list.status === 'loading' ? [] : list.stations;
  const {
    audioRef,
    station,
    player,
    volume,
    muted,
    favorites,
    orderedStations,
    selectStation,
    togglePlay,
    changeVolume,
    toggleMute,
    toggleStationFavorite,
  } = useRadioPlayer(stations);
  const [query, setQuery] = useState('');
  const needle = query.trim().toLowerCase();
  const visibleStations =
    needle === ''
      ? orderedStations
      : orderedStations.filter((item) => item.name.toLowerCase().includes(needle));

  const listRef = useRef<HTMLDivElement | null>(null);
  // react-hooks/incompatible-library معطَّلة هنا بمبرر موثّق: القاعدة
  // تخصّ React Compiler (تخطّي الـ memoization)، والمشروع لا يفعّل
  // الـ Compiler أصلًا (لا إضافة له في vite.config.ts)؛ ومثيل
  // الـ virtualizer يُستخدم داخل هذا المكوّن فقط ولا يُمرَّر لأي مكوّن
  // أو خطاف memoised.
  // eslint-disable-next-line react-hooks/incompatible-library
  const virtualizer = useVirtualizer({
    count: visibleStations.length,
    getScrollElement: () => listRef.current,
    estimateSize: () => 56,
    overscan: 5,
  });

  const statusText =
    list.status === 'loading'
      ? t('radio.status.loadingList')
      : player.status === 'playing'
        ? t('radio.status.playing')
        : player.status === 'paused'
          ? t('radio.status.paused')
          : player.status === 'loading'
            ? t('radio.status.loadingStation')
            : player.status === 'failed'
              ? t('radio.messages.playFailed')
              : t('radio.status.idle');

  return (
    <section aria-labelledby="radio-section-title">
      <h2 id="radio-section-title">{t('radio.title')}</h2>
      <p>{t('radio.subtitle')}</p>

      {list.status === 'failed' && (
        <div role="alert">
          <p>{t('radio.messages.listFailed')}</p>
        </div>
      )}

      {list.status === 'loading' && <p role="status">{t('radio.status.loadingList')}</p>}

      {/*
        عنصر `<audio>` بلا مصدر يعرض في Chromium رسالة "Unable to play
        media" في مشغّله الأصلي قبل أي اختيار — مظهر خطأ بلا خطأ فعلي.
        لذلك تُخفى أدوات التحكم الأصلية ما لم تُختر إذاعة (العنصر نفسه
        يبقى مركّبًا بلا `controls` فلا يرسم شيئًا ولا يطلق خطأ)، وتظهر
        فقط بعد اختيار إذاعة؛ ونص "اختر إذاعة للاستماع" المحايد هو ما
        يراه المستخدم قبل الاختيار. منطق التشغيل بلا أي مساس.
      */}
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <audio ref={audioRef} controls={station !== null} preload="none" style={{ width: '100%' }} />

      {station && (
        <div>
          <p role="status" aria-live="polite">
            {statusText} — {station.name}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="secondary" onClick={togglePlay}>
              {player.status === 'playing' ? t('radio.actions.pause') : t('radio.actions.play')}
            </Button>
            <label className="inline-flex min-h-11 items-center gap-2">
              {t('radio.actions.volume')}
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(volume * 100)}
                onChange={(event) => changeVolume(Number(event.target.value) / 100)}
                style={{ height: 44, accentColor: 'var(--color-primary)' }}
              />
            </label>
            <Button type="button" variant="secondary" onClick={toggleMute}>
              {muted ? t('radio.actions.unmute') : t('radio.actions.mute')}
            </Button>
            {player.status === 'failed' && (
              <Button type="button" variant="primary" onClick={() => selectStation(station)}>
                {t('radio.actions.retry')}
              </Button>
            )}
          </div>
        </div>
      )}

      {!station && list.status !== 'loading' && <p>{t('radio.messages.selectPrompt')}</p>}

      <div className="mt-2">
        <label htmlFor="radio-search" className="mb-1 block font-bold">
          {t('radio.search.label')}
        </label>
        <input
          id="radio-search"
          type="search"
          value={query}
          placeholder={t('radio.search.placeholder')}
          onChange={(event) => setQuery(event.target.value)}
          style={{
            display: 'block',
            width: '100%',
            minHeight: 44,
            padding: '0.5rem 0.75rem',
            color: 'var(--color-text)',
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border-strong)',
            borderRadius: 10,
            fontSize: '1rem',
          }}
        />
      </div>

      {visibleStations.length === 0 && list.status !== 'loading' && (
        <p role="status">{t('radio.messages.noResults')}</p>
      )}

      {/*
        قائمة افتراضية: يُرسم الصف المرئي فقط (القاهرة أولًا دائمًا).
        role=list/listitem تحفظ دلالة القائمة بعد استبدال <ul>/<li> بحاوية
        تمرير ثابتة الارتفاع (الصفوف المطلقة الموضع تحتاجها).
        كل صف بطاقة واضحة (خلفية سطح + حدود + حشوة) بدل سطر نصي عارٍ،
        وزر النجمة 44×44 بدل 14×27.
      */}
      <div
        ref={listRef}
        role="list"
        aria-label={t('radio.title')}
        style={{ height: compact ? 264 : 480, overflowY: 'auto' }}
      >
        <div style={{ height: `${virtualizer.getTotalSize()}px`, position: 'relative' }}>
          {virtualizer.getVirtualItems().map((virtualRow) => {
            const item = visibleStations[virtualRow.index];
            if (!item) return null;
            const isFavorite = favorites.has(item.url);
            const isCurrent = station?.url === item.url;
            /*
              الصف الأول مميز كما في الموك-أب ("إذاعة القرآن الكريم
              من القاهرة" أولًا دائمًا) حتى قبل أي اختيار: زمردي
              غامق بنص أبيض. بعد اختيار إذاعة ينتقل التمييز إلى
              الصف المختار نفسه.
            */
            const isFeatured = station === null && needle === '' && virtualRow.index === 0;
            const highlighted = isCurrent || isFeatured;
            return (
              <div
                key={item.url}
                role="listitem"
                ref={virtualizer.measureElement}
                data-index={virtualRow.index}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  transform: `translateY(${virtualRow.start}px)`,
                  paddingBottom: 6,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    minHeight: 52,
                    padding: '0.25rem 0.5rem',
                    /*
                      الصف المختار زمردي غامق بنص أبيض كما في الموك-أب
                      (تباين أبيض على primary-deep 12.47:1 فاتح؛
                      والنجمة الذهبية الفاتحة عليه للتمييز).
                    */
                    color: highlighted ? 'var(--color-primary-on)' : 'var(--color-text)',
                    backgroundColor: highlighted
                      ? 'var(--color-primary-deep)'
                      : 'var(--color-surface)',
                    border: highlighted
                      ? '1px solid var(--color-primary-deep)'
                      : '1px solid var(--color-border)',
                    borderRadius: 10,
                  }}
                >
                  <button
                    type="button"
                    aria-pressed={isCurrent}
                    aria-current={isCurrent}
                    onClick={() => selectStation(item)}
                    style={{
                      flex: 1,
                      minWidth: 0,
                      minHeight: 44,
                      padding: '0.25rem 0.5rem',
                      textAlign: 'start',
                      fontWeight: highlighted ? 700 : 400,
                      color: highlighted ? 'var(--color-primary-on)' : 'var(--color-text)',
                      background: 'transparent',
                      border: 0,
                      cursor: 'pointer',
                      fontSize: '1rem',
                    }}
                  >
                    {item.name}
                  </button>
                  <button
                    type="button"
                    aria-pressed={isFavorite}
                    aria-label={
                      isFavorite ? t('radio.actions.unfavorite') : t('radio.actions.favorite')
                    }
                    onClick={() => toggleStationFavorite(item.url)}
                    style={{
                      flex: 'none',
                      width: 44,
                      height: 44,
                      minWidth: 44,
                      minHeight: 44,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.25rem',
                      lineHeight: 1,
                      color: isFavorite
                        ? highlighted
                          ? 'var(--color-gold-light)'
                          : 'var(--color-gold-deep)'
                        : highlighted
                          ? 'var(--color-primary-on)'
                          : 'var(--color-text-muted)',
                      background: 'transparent',
                      border: highlighted
                        ? '1px solid rgba(255, 255, 255, 0.45)'
                        : '1px solid var(--color-border)',
                      borderRadius: 10,
                      cursor: 'pointer',
                    }}
                  >
                    {isFavorite ? '★' : '☆'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
