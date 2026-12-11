import { useState } from 'react';
import ar from '../i18n/ar.json';
import en from '../i18n/en.json';
import { useTasbih } from '../hooks/useTasbih';
import { createTranslator, type Locale } from '../utils/translate';
import { Button, ConfirmDialog } from '@/shared/ui';
import { useLocale } from '@/shared/i18n';

export type TasbihActionsProps = {
  locale?: Locale;
};

/**
 * The four legacy buttons, in legacy order: حفظ، استرجاع، الذكر،
 * تصفير العداد. "تصفير العداد" opens the confirmation dialog instead of
 * the legacy `confirm()`-style inline bubble — nothing is cleared until
 * the user answers "نعم".
 *
 * Colours are the mockup's: emerald primary buttons, and "الذكر" in
 * gold with dark text. "تصفير العداد" is emerald too (not danger red)
 * because the confirmation dialog — not the colour — is what guards
 * the destructive action.
 */
export function TasbihActions({ locale }: TasbihActionsProps) {
  const globalLocale = useLocale();
  const effectiveLocale = locale ?? globalLocale;
  const t = createTranslator(effectiveLocale === 'en' ? en : ar);
  const { save, restore, startNewDhikr, confirmReset } = useTasbih(effectiveLocale);
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <div
      role="group"
      aria-label={t('tasbih.actions.groupLabel')}
      className="flex flex-wrap items-center justify-center gap-2"
    >
      {/*
        أزرار حقيقية من مكوّن `Button` الجاهز (خلفية/حدود/حشوة،
        وحالات تحويم وتركيز، وهدف لمس 44px) بألوان الموك-أب
        (زمردي، و"الذكر" ذهبي بنص داكن) بدل الكريمية والحمراء.
      */}
      <Button type="button" variant="primary" onClick={save}>
        {t('tasbih.actions.save')}
      </Button>
      <Button type="button" variant="primary" onClick={restore}>
        {t('tasbih.actions.restore')}
      </Button>
      <Button
        type="button"
        variant="secondary"
        className="border-gold bg-gold text-gold-on hover:bg-gold-light active:bg-gold-light"
        onClick={startNewDhikr}
      >
        {t('tasbih.actions.newDhikr')}
      </Button>
      <Button type="button" variant="primary" onClick={() => setConfirmOpen(true)}>
        {t('tasbih.actions.reset')}
      </Button>
      {/*
        حوار التأكيد الموحّد (Radix عبر shared/ui) بدل <dialog> الأصلي:
        نفس الأزرار والتسميات، مع وصف ما سيحدث وزر إغلاق مسمّى.
      */}
      <ConfirmDialog
        open={confirmOpen}
        title={t('tasbih.resetDialog.title')}
        description={t('tasbih.resetDialog.description')}
        confirmLabel={t('tasbih.resetDialog.confirm')}
        cancelLabel={t('tasbih.resetDialog.cancel')}
        closeLabel={t('tasbih.resetDialog.close')}
        tone="danger"
        onConfirm={() => {
          setConfirmOpen(false);
          confirmReset();
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
