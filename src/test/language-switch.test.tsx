import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import i18n from '@/shared/i18n';
import { LanguageSwitcher } from '@/shared/ui';
import { TasbihCounter } from '@/modules/tasbih/components/TasbihCounter';
import { useTasbihStore } from '@/modules/tasbih/store/tasbihStore';

/**
 * تكامل مبدّل اللغة مع المترجمين المحليين: الموديولات لا تستخدم
 * `useTranslation` العام بل مترجمين محليين يأخذون `locale` خاصية؛ هذا
 * الاختبار يثبت أن النقر على المبدّل يعيد رسمها فعلًا بالإنجليزية
 * (عبر `useLocale()` المتتبّع لحدث `languageChanged`)، لا أنه يغيّر
 * `lang`/`dir` فقط بينما تبقى النصوص عربية.
 */
describe('language switch re-renders module-local translators', () => {
  beforeEach(async () => {
    window.localStorage.clear();
    useTasbihStore.setState({
      count: 0,
      currentDhikr: 'الذكر',
      saved: {},
      labelValue: 0,
      accent: null,
      restoreFailed: false,
    });
    await i18n.changeLanguage('ar');
  });

  it('switching to English re-renders the tasbih module in English', async () => {
    render(
      <>
        <LanguageSwitcher />
        <TasbihCounter />
      </>,
    );
    expect(screen.getByRole('heading', { name: 'عدّاد الذكر' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'التبديل إلى الإنجليزية' }));

    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Dhikr counter' })).toBeInTheDocument(),
    );
    expect(
      screen.getByRole('button', { name: 'Dhikr counter, press to increment' }),
    ).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('en');
    expect(document.documentElement.dir).toBe('ltr');
  });
});
