/**
 * لوحة التفسير — قابلة للطي تحت القارئ (لا شريطًا ثابتًا يغطي المحتوى كما
 * في النسخة القديمة). تعرض تفسير الآية الجارية في التلاوة؛ وتُحمَّل بيانات
 * التفسير كسولًا عند فتح اللوحة أو بدء التلاوة.
 */
import type { AyahRef, TafsirEntry } from '../types/moshaf.types';

export type TafsirPanelProps = {
  ayah: AyahRef | null;
  entries: readonly TafsirEntry[] | null;
  loading: boolean;
  failed: boolean;
  open: boolean;
  t: (key: string, vars?: Record<string, string | number>) => string;
  onToggle: () => void;
};

export function TafsirPanel({
  ayah,
  entries,
  loading,
  failed,
  open,
  t,
  onToggle,
}: TafsirPanelProps) {
  const entry =
    ayah === null || entries === null
      ? null
      : (entries.find((item) => item.number === ayah.sura && item.aya === ayah.ayah) ?? null);
  return (
    <section className="moshaf-search-panel" aria-label={t('moshaf.tafsir.title')}>
      <button type="button" onClick={onToggle} aria-expanded={open}>
        {open ? t('moshaf.tafsir.close') : t('moshaf.tafsir.open')}
      </button>
      {open && (
        <div aria-live="polite">
          {loading && <p role="status">{t('moshaf.tafsir.loading')}</p>}
          {failed && <p role="alert">{t('moshaf.tafsir.failed')}</p>}
          {!loading && !failed && entry === null && <p>{t('moshaf.tafsir.empty')}</p>}
          {!loading && !failed && entry !== null && ayah !== null && (
            <>
              <h3>{t('moshaf.tafsir.ayahLabel', { sura: entry.number, ayah: entry.aya })}</h3>
              <p className="font-quran" style={{ fontSize: '1.25rem', lineHeight: 2 }}>
                {entry.text}
              </p>
            </>
          )}
        </div>
      )}
    </section>
  );
}
