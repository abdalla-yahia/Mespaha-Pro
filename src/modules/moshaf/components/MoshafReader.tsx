/**
 * مكوّن عرض قارئ المصحف — تجميع تقديمي فقط، بلا منطق.
 * الحالات الأربع: فحص (هيكل عظمي)، أصول مفقودة (رسالة + إعادة محاولة)،
 * محتوى (شريط + بحث في التدفق + انتشار + تلاوة + تفسير)، وفراغ
 * (لا نتائج — داخل لوحة البحث نفسها).
 */
import type { MoshafReaderController } from '../hooks/useMoshafReader';
import type { RecitationController } from '../types/moshaf.types';
import type { AyahRef, HafsAyahRow, QuranSearchResult, TafsirEntry } from '../types/moshaf.types';
import type { Locale } from '../utils/translate';
import { MoshafErrorState } from './MoshafErrorState';
import { MoshafSkeleton } from './MoshafSkeleton';
import { MoshafToolbar } from './MoshafToolbar';
import { PageSpread } from './PageSpread';
import { RecitationBar } from './RecitationBar';
import { SearchPanel } from './SearchPanel';
import { TafsirPanel } from './TafsirPanel';

export type MoshafReaderProps = {
  locale: Locale;
  t: (key: string, vars?: Record<string, string | number>) => string;
  reader: MoshafReaderController;
  recitation: RecitationController;
  hafsRows: readonly HafsAyahRow[] | null;
  hafsLoading: boolean;
  hafsError: boolean;
  tafseerEntries: readonly TafsirEntry[] | null;
  tafseerLoading: boolean;
  tafseerFailed: boolean;
  tafsirAyah: AyahRef | null;
  tafsirOpen: boolean;
  onToggleTafsir: () => void;
  onSelectSearchResult: (result: QuranSearchResult) => void;
};

export function MoshafReader(props: MoshafReaderProps) {
  const { t, locale, reader, recitation } = props;
  if (reader.state.status === 'probing') {
    return <MoshafSkeleton t={t} />;
  }
  if (reader.state.status === 'assets-missing') {
    return <MoshafErrorState detail={reader.state.detail} t={t} onRetry={reader.retryProbe} />;
  }

  const sura = reader.currentSura;
  return (
    <div>
      <header>
        <h1>{t('moshaf.title')}</h1>
        <p>{t('moshaf.subtitle')}</p>
        <p>
          {locale === 'en' ? sura.nameEn : sura.nameAr}
          {' — '}
          {t('moshaf.sura.ayahs', { count: sura.ayahCount })}
          {' — '}
          {t('moshaf.sura.words', { count: sura.words })}
          {' — '}
          {t('moshaf.sura.letters', { count: sura.letters })}
          {' — '}
          {t('moshaf.sura.type', { type: sura.type })}
        </p>
      </header>

      <MoshafToolbar
        page={reader.page}
        canNext={reader.canNext}
        canPrev={reader.canPrev}
        currentSuraId={sura.id}
        currentJuz={reader.currentJuz}
        searchOpen={reader.searchOpen}
        flipSoundOn={reader.flipSoundOn}
        isFullscreen={reader.isFullscreen}
        locale={locale}
        t={t}
        onPrev={reader.prev}
        onNext={reader.next}
        onJump={(raw) => reader.jumpToPage(raw)}
        jumpError={reader.jumpError}
        onClearJumpError={reader.clearJumpError}
        onGoToSura={reader.goToSura}
        onGoToJuz={reader.goToJuz}
        onToggleSearch={reader.toggleSearch}
        onToggleFlipSound={reader.toggleFlipSound}
        onToggleFullscreen={reader.toggleFullscreen}
      />

      {reader.searchOpen && (
        <SearchPanel
          hafsRows={props.hafsRows}
          hafsLoading={props.hafsLoading}
          hafsError={props.hafsError}
          t={t}
          onSelectResult={props.onSelectSearchResult}
          onClose={reader.closeSearch}
        />
      )}

      {/* بلا <main> هنا: <main id="main-content"> الوحيد يملكه AppLayout. */}
      <div>
        <PageSpread
          pages={reader.spread}
          flipDirection={reader.flipDirection}
          flipKey={reader.flipKey}
          locale={locale}
          t={t}
          onNext={reader.next}
          onPrev={reader.prev}
          onFlipToPage={(page) => reader.goToPage(page)}
        />
      </div>

      <RecitationBar recitation={recitation} indexLoading={props.hafsLoading} t={t} />

      <TafsirPanel
        ayah={props.tafsirAyah}
        entries={props.tafseerEntries}
        loading={props.tafseerLoading}
        failed={props.tafseerFailed}
        open={props.tafsirOpen}
        t={t}
        onToggle={props.onToggleTafsir}
      />
    </div>
  );
}
