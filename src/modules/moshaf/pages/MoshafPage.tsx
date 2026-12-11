/**
 * صفحة المصحف العامة — نقطة دخول الراوتر (`/moshaf`، تُحمَّل كسولًا).
 * تربط خطافي القارئ والتلاوة، وتحمّل فهرس الآيات والتفسير كسولًا عبر
 * TanStack Query، وتحمّل الصفحة المجاورة مسبقًا بعد عرض الحالية.
 * التخطيط هنا فقط: عمود القراءة (`MoshafReader` + تنقّل سفلي) بجانب
 * الشريط الجانبي "الفهرس" (سور وأجزاء) — درج منزلق على الضيق.
 * لا نصوص hard-coded هنا — كلها من `i18n/ar.json` و`en.json`.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Bookmark, ChevronLeft, ChevronRight, List, X } from 'lucide-react';
import { buildPageImageUrl } from '../constants/assets';
import type { AssetUrlOptions } from '../constants/assets';
import { LAST_PAGE, TOTAL_PAGES } from '../constants/moshaf';
import { MoshafReader } from '../components/MoshafReader';
import '../components/moshaf.css';
import { JUZ_INDEX } from '../data/juz';
import { SURA_INDEX } from '../data/suras';
import { useMoshafReader } from '../hooks/useMoshafReader';
import { useRecitation } from '../hooks/useRecitation';
import ar from '../i18n/ar.json';
import en from '../i18n/en.json';
import { buildAyahPageMap, fetchHafsIndex, fetchTafseer } from '../services/moshafAssets';
import type { AyahRef, QuranSearchResult } from '../types/moshaf.types';
import { createTranslator, type Locale } from '../utils/translate';
import { useLocale } from '@/shared/i18n';

export type MoshafPageProps = {
  locale?: Locale;
  /** يُحقن في الاختبارات لتفادي تحميل صورة حقيقية. */
  probeAssets?: (options?: AssetUrlOptions) => Promise<void>;
};

type MoshafIndexProps = {
  currentSuraId: number;
  currentJuz: number;
  locale: Locale;
  t: (key: string, vars?: Record<string, string | number>) => string;
  open: boolean;
  onClose: () => void;
  onGoToSura: (suraId: number) => void;
  onGoToJuz: (juzNumber: number) => void;
};

/**
 * الشريط الجانبي "الفهرس": قائمة السور الـ 114 (الحالية مميزة
 * بإشارة مرجعية) وقائمة الأجزاء الثلاثين (الحالي مميز بالذهبي).
 * على الشاشات الضيقة يتحول لدرج منزلق يُغلق عند اختيار وجهة.
 */
function MoshafIndex(props: MoshafIndexProps) {
  const { locale, t } = props;
  return (
    <aside
      id="moshaf-index"
      className={`moshaf-index${props.open ? ' moshaf-index--open' : ''}`}
      aria-label={t('moshaf.index.title')}
    >
      <div className="moshaf-index-head">
        <h2>{t('moshaf.index.title')}</h2>
        <button
          type="button"
          className="moshaf-index-close"
          onClick={props.onClose}
          aria-label={t('moshaf.index.close')}
        >
          <X aria-hidden="true" />
        </button>
      </div>

      <section aria-labelledby="moshaf-index-suras">
        <h3 id="moshaf-index-suras">{t('moshaf.index.suras')}</h3>
        <ul className="moshaf-index-list">
          {SURA_INDEX.map((sura) => {
            const current = sura.id === props.currentSuraId;
            const name = locale === 'en' ? sura.nameEn : sura.nameAr;
            return (
              <li key={sura.id}>
                <button
                  type="button"
                  className="moshaf-index-sura"
                  aria-current={current ? true : undefined}
                  aria-label={t('moshaf.index.goToSura', { sura: name })}
                  onClick={() => {
                    props.onGoToSura(sura.id);
                    props.onClose();
                  }}
                >
                  <span className="moshaf-index-sura-id" dir="ltr">
                    {sura.id}
                  </span>
                  <span className="moshaf-index-sura-name">{name}</span>
                  {current && <Bookmark aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="moshaf-index-juz">
        <h3 id="moshaf-index-juz">{t('moshaf.index.juz')}</h3>
        <ul className="moshaf-index-juz-list">
          {JUZ_INDEX.map((juz) => {
            const current = juz.number === props.currentJuz;
            const label = t('moshaf.reader.juzOnPage', { juz: juz.nameAr });
            return (
              <li key={juz.number}>
                <button
                  type="button"
                  className="moshaf-index-juz"
                  aria-current={current ? true : undefined}
                  aria-label={t('moshaf.index.goToJuz', { juz: label })}
                  onClick={() => {
                    props.onGoToJuz(juz.number);
                    props.onClose();
                  }}
                >
                  {label}
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </aside>
  );
}

export function MoshafPage({ locale, probeAssets }: MoshafPageProps) {
  const globalLocale = useLocale();
  const effectiveLocale = locale ?? globalLocale;
  const t = createTranslator(effectiveLocale === 'en' ? en : ar);
  const [tafsirAyah, setTafsirAyah] = useState<AyahRef | null>(null);
  const [tafsirOpen, setTafsirOpen] = useState(false);
  const [indexOpen, setIndexOpen] = useState(false);

  const togglePlayRef = useRef<() => void>(() => undefined);
  const reader = useMoshafReader({
    ...(probeAssets !== undefined ? { probeAssets } : {}),
    onTogglePlay: () => togglePlayRef.current(),
  });
  const goToPage = reader.goToPage;

  const hafsQuery = useQuery({
    queryKey: ['moshaf', 'hafs-index'],
    queryFn: () => fetchHafsIndex(),
    enabled: reader.state.status === 'ready',
    staleTime: Number.POSITIVE_INFINITY,
  });

  const ayahPageMap = useMemo(
    () => (hafsQuery.data === undefined ? null : buildAyahPageMap(hafsQuery.data)),
    [hafsQuery.data],
  );

  const pageFirstAyah = useMemo(() => {
    if (hafsQuery.data === undefined) return null;
    const map = new Map<number, AyahRef>();
    for (const row of hafsQuery.data) {
      if (!map.has(row.page)) map.set(row.page, { sura: row.sura_no, ayah: row.aya_no });
    }
    return map;
  }, [hafsQuery.data]);

  const recitation = useRecitation({
    ayahPageMap,
    pageFirstAyah,
    currentPage: reader.page,
    onAyahPage: useCallback((page: number) => goToPage(page, 'audio'), [goToPage]),
    onAyahChange: setTafsirAyah,
  });

  useEffect(() => {
    togglePlayRef.current = recitation.togglePlay;
  });

  const tafseerQuery = useQuery({
    queryKey: ['moshaf', 'tafseer'],
    queryFn: () => fetchTafseer(),
    enabled: tafsirOpen || recitation.status !== 'idle',
    staleTime: Number.POSITIVE_INFINITY,
  });

  // تحميل الصفحة التالية مسبقًا (صورة واحدة فقط) بعد عرض الحالية.
  useEffect(() => {
    if (reader.state.status !== 'ready') return;
    const target = reader.page < LAST_PAGE ? reader.page + 1 : reader.page - 1;
    const timer = window.setTimeout(() => {
      const img = new Image();
      img.src = buildPageImageUrl(target);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [reader.page, reader.state.status]);

  const onSelectSearchResult = useCallback(
    (result: QuranSearchResult) => {
      reader.closeSearch();
      goToPage(result.page, 'user');
      recitation.playFromAyah({ sura: result.sura, ayah: result.ayah });
    },
    [goToPage, reader, recitation],
  );

  const ready = reader.state.status === 'ready';

  return (
    <div className="moshaf-root">
      <div className="moshaf-layout">
        <div className={`moshaf-main${ready ? ' moshaf-main--ready' : ''}`}>
          <button
            type="button"
            className="moshaf-index-toggle"
            onClick={() => setIndexOpen((open) => !open)}
            aria-expanded={indexOpen}
            aria-controls="moshaf-index"
          >
            <List aria-hidden="true" />
            {t('moshaf.index.title')}
          </button>

          <MoshafReader
            locale={effectiveLocale}
            t={t}
            reader={reader}
            recitation={recitation}
            hafsRows={hafsQuery.data ?? null}
            hafsLoading={hafsQuery.isLoading}
            hafsError={hafsQuery.isError}
            tafseerEntries={tafseerQuery.data ?? null}
            tafseerLoading={tafseerQuery.isLoading}
            tafseerFailed={tafseerQuery.isError}
            tafsirAyah={tafsirAyah}
            tafsirOpen={tafsirOpen}
            onToggleTafsir={() => setTafsirOpen((open) => !open)}
            onSelectSearchResult={onSelectSearchResult}
          />

          <nav className="moshaf-bottom-nav" aria-label={t('moshaf.index.pageNav')}>
            <button
              type="button"
              onClick={reader.prev}
              disabled={!reader.canPrev}
              aria-label={t('moshaf.toolbar.prevPage')}
            >
              <ChevronRight aria-hidden="true" />
              {t('moshaf.toolbar.prev')}
            </button>
            <span>{t('moshaf.reader.pageOf', { page: reader.page, total: TOTAL_PAGES })}</span>
            <button
              type="button"
              onClick={reader.next}
              disabled={!reader.canNext}
              aria-label={t('moshaf.toolbar.nextPage')}
            >
              {t('moshaf.toolbar.next')}
              <ChevronLeft aria-hidden="true" />
            </button>
          </nav>
        </div>

        <MoshafIndex
          currentSuraId={reader.currentSura.id}
          currentJuz={reader.currentJuz}
          locale={effectiveLocale}
          t={t}
          open={indexOpen}
          onClose={() => setIndexOpen(false)}
          onGoToSura={reader.goToSura}
          onGoToJuz={reader.goToJuz}
        />

        {indexOpen && (
          <div
            className="moshaf-index-backdrop"
            onClick={() => setIndexOpen(false)}
            aria-hidden="true"
          />
        )}
      </div>
    </div>
  );
}
