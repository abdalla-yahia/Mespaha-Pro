/**
 * هيكل عظمي لصفحة المصحف أثناء فحص الأصول — بمقاس الصفحة الحقيقي
 * (نسبة 550/765) حتى لا يقفز التخطيط عند وصول الصورة.
 */
export function MoshafSkeleton({ t }: { t: (key: string) => string }) {
  return (
    <div role="status" aria-label={t('moshaf.states.probing')}>
      <div className="moshaf-toolbar" aria-hidden="true">
        <div style={{ width: 120, height: 44 }} />
        <div style={{ width: 120, height: 44 }} />
        <div style={{ width: 200, height: 44 }} />
      </div>
      <div className="moshaf-spread" style={{ marginTop: '1rem' }}>
        <div className="moshaf-frame" style={{ padding: 0 }}>
          <div className="moshaf-page-skeleton" style={{ inset: 0 }} />
        </div>
      </div>
    </div>
  );
}
