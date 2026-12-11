import { useCallback, useEffect, useState } from 'react';
import { PanelLeft, PanelRight, Plus } from 'lucide-react';
import { Button, ConfirmDialog, useToast } from '@/shared/ui';
import ar from '../i18n/ar.json';
import en from '../i18n/en.json';
import { BUILT_IN_SITES } from '../data/builtInSites';
import { useUserSites } from '../hooks/useUserSites';
import { AddSiteForm } from './AddSiteForm';
import { SiteLink } from './SiteLink';
import { createTranslator } from '../utils/translate';
import type { SiteFormOutput } from '../schemas/site.schema';
import type { SitesDrawerProps, UserSite } from '../types/sites.types';
import { useLocale } from '@/shared/i18n';

/**
 * Public component of the sites module: the favourite-sites drawer.
 *
 * Legacy fix (review §9.6): the old bar opened on hover only, so touch
 * needed two taps and the first tap moved the `+` button. This drawer
 * opens with **one tap** on a real, always-visible toggle button, and the
 * panel slides over the page with a transform — the add button never
 * moves. `Esc` closes; the button is keyboard-focusable with
 * `aria-expanded`. Deletion confirms via the shared `ConfirmDialog`
 * (never `confirm()`); feedback goes through the shared toast.
 */
export function SitesDrawer({ locale }: SitesDrawerProps) {
  const globalLocale = useLocale();
  const effectiveLocale = locale ?? globalLocale;
  const t = createTranslator(effectiveLocale === 'en' ? en : ar);
  const { toast } = useToast();
  const { sites, addSite, removeSite } = useUserSites();
  const [open, setOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<UserSite | null>(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const handleAdded = useCallback(
    (values: SiteFormOutput) => {
      const result = addSite(values);
      setFormOpen(false);
      toast({
        description:
          result === 'added'
            ? t('sites.messages.added')
            : result === 'duplicate'
              ? t('sites.messages.duplicate')
              : t('sites.messages.full'),
        tone: result === 'added' ? 'success' : 'info',
      });
    },
    [addSite, t, toast],
  );

  const confirmDelete = useCallback(() => {
    if (deleteTarget) {
      removeSite(deleteTarget.id);
      toast({ description: t('sites.messages.removed'), tone: 'neutral' });
    }
    setDeleteTarget(null);
  }, [deleteTarget, removeSite, t, toast]);

  return (
    <>
      {/*
        زر الدرج — وضعان بلا زر ثانٍ (زر واحد = `aria-label` واحد، فلا
        تتكسر اختبارات `getByRole` ولا محددات E2E):
        - الواسع (≥1340px): لسان عائم ثابت على حافة بداية السطر
          (`inset-inline-start` — اليمين في RTL، اليسار في LTR)،
          متمركز عموديًا (`translateY(-50%)`). نقطة الكسر محسوبة لا
          تخمينية: عمود المحتوى 1120px، فعند 1340 يبقى هامش
          (1340-1120)/2 = 110px لكل جهة، واللسان عرضه 104px فيتسع
          فيه دون أن يلمس أي محتوى؛ تحتها لا يوجد هامش أصلًا.
        - الضيق (<1340px): الزر نفسه يصبح شريطًا داخل الصفحة
          (`position: static`، عرض كامل) تحت عنوان الصفحة مباشرة —
          موضعه في DOM هو موضع التركيب في `HomePage` — فلا يغطّي
          شيئًا أبدًا لأنه في التدفق الطبيعي، ويبقى ظاهرًا وقابلًا
          للنقر. الدرج نفسه لم يتغير: يفتح من جهة بداية السطر.
        الأيقونة تعكس جهة اللوحة حسب اللغة.
      */}
      <button
        type="button"
        aria-expanded={open}
        aria-controls="sites-drawer"
        aria-label={open ? t('sites.drawer.close') : t('sites.drawer.open')}
        onClick={() => setOpen(!open)}
        className={`${open?'hidden':''} mb-5 flex h-12 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border-0 bg-[#0B5D3F] px-3 font-bold text-white min-[1340px]:fixed min-[1340px]:top-1/2 min-[1340px]:start-0 min-[1340px]:z-[60] min-[1340px]:mb-0 min-[1340px]:w-auto min-[1340px]:min-w-12 min-[1340px]:-translate-y-1/2 min-[1340px]:rounded-s-none min-[1340px]:rounded-e-xl`}
      >
        {effectiveLocale === 'ar' ? (
          <PanelRight size={24} aria-hidden="true" />
        ) : (
          <PanelLeft size={24} aria-hidden="true" />
        )}
        <span>{t('sites.title')}</span>
      </button>

      <aside
        id="sites-drawer"
        aria-label={t('sites.title')}
        aria-hidden={!open}
        style={{
          position: 'fixed',
          top: 0,
          bottom: 0,
          insetInlineStart: 0,
          zIndex: 55,
          width: 'min(320px, 86vw)',
          background: 'var(--color-surface)',
          color: 'var(--color-text)',
          borderInlineEnd: '1px solid var(--color-gold)',
          boxShadow: '0 0 24px rgba(28, 36, 32, 0.2)',
          transform: open
            ? 'translateX(0)'
            : `translateX(${effectiveLocale === 'ar' ? '' : '-'}105%)`,
          transition: 'transform 200ms ease',
          overflowY: 'auto',
          padding: '1rem',
        }}
      >
        <h2 style={{ margin: '0 0 1rem' }}>{t('sites.title')}</h2>

        <h3 style={{ margin: '0 0 0.5rem', fontSize: '1rem' }}>{t('sites.builtIn')}</h3>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '0.5rem' }}>
          {BUILT_IN_SITES.map((site) => (
            <SiteLink
              key={site.id}
              site={site}
              openLabel={t('sites.openSite', { name: site.name })}
            />
          ))}
        </ul>

        <h3 style={{ margin: '1.25rem 0 0.5rem', fontSize: '1rem' }}>{t('sites.userSites')}</h3>
        {sites.length === 0 ? (
          <p>{t('sites.messages.noSites')}</p>
        ) : (
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '0.5rem' }}>
            {sites.map((site) => (
              <SiteLink
                key={site.id}
                site={site}
                openLabel={t('sites.openSite', { name: site.name })}
                deleteLabel={t('sites.remove')}
                onDelete={() => setDeleteTarget(site)}
              />
            ))}
          </ul>
        )}

        <div style={{ marginTop: '1.25rem' }}>
          <Button
            variant="primary"
            type="button"
            onClick={() => setFormOpen(true)}
            startIcon={<Plus size={22} aria-hidden="true" />}
          >
            {t('sites.addSite')}
          </Button>
        </div>
      </aside>

      <AddSiteForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onAdded={handleAdded}
        title={t('sites.form.title')}
        closeLabel={t('sites.form.close')}
        nameLabel={t('sites.form.nameLabel')}
        namePlaceholder={t('sites.form.namePlaceholder')}
        urlLabel={t('sites.form.urlLabel')}
        urlPlaceholder={t('sites.form.urlPlaceholder')}
        submitLabel={t('sites.form.submit')}
        cancelLabel={t('sites.form.cancel')}
        errorMessage={(code) => t(`sites.form.errors.${code}`)}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title={t('sites.delete.title')}
        description={t('sites.delete.message', { name: deleteTarget?.name ?? '' })}
        confirmLabel={t('sites.delete.confirm')}
        cancelLabel={t('sites.form.cancel')}
        closeLabel={t('sites.form.close')}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
