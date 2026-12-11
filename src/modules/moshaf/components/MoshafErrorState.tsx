/**
 * حالة غياب الأصول — رسالة عربية واضحة مع سبب المشكلة وما يجب فعله،
 * وزر إعادة محاولة يعيد الفحص فعلًا. لا صفحة بيضاء أبدًا.
 */
export type MoshafErrorStateProps = {
  detail: string;
  t: (key: string) => string;
  onRetry: () => void;
};

export function MoshafErrorState({ detail, t, onRetry }: MoshafErrorStateProps) {
  return (
    <div className="moshaf-error-box" role="alert">
      <h2>{t('moshaf.states.assetsMissingTitle')}</h2>
      <p>{t('moshaf.states.assetsMissing')}</p>
      {detail !== '' && <p>{detail}</p>}
      <button type="button" onClick={onRetry}>
        {t('moshaf.states.retry')}
      </button>
    </div>
  );
}
