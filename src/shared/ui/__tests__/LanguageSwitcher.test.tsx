import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import i18n from '@/shared/i18n';
import { LanguageSwitcher } from '../LanguageSwitcher';

/**
 * مبدّل اللغة: النقر يبدّل ar ⇄ en، ويحدّث `lang`/`dir` على <html>،
 * ويحفظ الاختيار في localStorage. يعيد اللغة إلى العربية قبل كل اختبار
 * لأن مثيل i18next وحيد (singleton) مشترك بين اختبارات الملف.
 */
describe('LanguageSwitcher', () => {
  beforeEach(async () => {
    window.localStorage.clear();
    await i18n.changeLanguage('ar');
  });

  it('يعرض English بالعربية، والنقر يبدّل إلى الإنجليزية LTR ويحفظ الاختيار', async () => {
    render(<LanguageSwitcher />);
    const button = screen.getByRole('button', { name: 'التبديل إلى الإنجليزية' });
    expect(button).toHaveTextContent('English');

    fireEvent.click(button);

    await waitFor(() => expect(document.documentElement.lang).toBe('en'));
    expect(document.documentElement.dir).toBe('ltr');
    expect(window.localStorage.getItem('mespaha:lang')).toBe('en');
    // التسمية الوصولية نفسها تُترجم مع اللغة الحالية، فتُقرأ بالإنجليزية الآن.
    expect(screen.getByRole('button', { name: 'Switch to Arabic' })).toHaveTextContent('العربية');
  });

  it('النقر مرة ثانية يعيد العربية RTL', async () => {
    render(<LanguageSwitcher />);
    fireEvent.click(screen.getByRole('button', { name: 'التبديل إلى الإنجليزية' }));
    await waitFor(() => expect(document.documentElement.lang).toBe('en'));

    fireEvent.click(screen.getByRole('button', { name: 'Switch to Arabic' }));

    await waitFor(() => expect(document.documentElement.lang).toBe('ar'));
    expect(document.documentElement.dir).toBe('rtl');
    expect(window.localStorage.getItem('mespaha:lang')).toBe('ar');
  });
});
