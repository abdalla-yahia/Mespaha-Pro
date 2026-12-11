import type { ReactNode } from 'react';
import { Button } from './Button';
import { Dialog } from './Dialog';

type ConfirmDialogProps = {
  /** مفتوح أم لا. */
  open: boolean;
  /** العنوان (سؤال التأكيد). */
  title: string;
  /** وصف ما سيحدث — نص بشري: ماذا حدث وماذا بعد. */
  description: ReactNode;
  /** نص زر التأكيد من i18n. */
  confirmLabel: string;
  /** نص زر الإلغاء من i18n. */
  cancelLabel: string;
  /** يُستدعى عند التأكيد. */
  onConfirm: () => void;
  /** يُستدعى عند الإلغاء أو الإغلاق. */
  onCancel: () => void;
  /** نغمة زر التأكيد — `danger` لأفعال الحذف/التصفير. */
  tone?: 'danger' | 'primary' | undefined;
  /** حالة تحميل زر التأكيد (يمنع النقر المزدوج). */
  isConfirming?: boolean | undefined;
  /** تسمية زر الإغلاق من i18n. */
  closeLabel: string;
};

/**
 * حوار تأكيد — بديل `confirm()` الأصلي. يُستخدم لكل فعل مدمِّر
 * (تصفير العدّاد، حذف موقع). زر التأكيد خطر افتراضيًا.
 *
 * @example
 * ```tsx
 * <ConfirmDialog
 *   open={confirmOpen}
 *   title={t('tasbih.resetDialog.title')}
 *   description={t('tasbih.resetDialog.description')}
 *   confirmLabel={t('tasbih.resetDialog.confirm')}
 *   cancelLabel={t('common.cancel')}
 *   closeLabel={t('common.close')}
 *   onConfirm={reset}
 *   onCancel={() => setConfirmOpen(false)}
 * />
 * ```
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  tone = 'danger',
  isConfirming = false,
  closeLabel,
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onClose={onCancel} title={title} closeLabel={closeLabel} size="sm">
      <div className="text-base text-text-soft">{description}</div>
      <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
        <Button variant="ghost" onClick={onCancel} disabled={isConfirming}>
          {cancelLabel}
        </Button>
        <Button variant={tone} onClick={onConfirm} isLoading={isConfirming}>
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}
