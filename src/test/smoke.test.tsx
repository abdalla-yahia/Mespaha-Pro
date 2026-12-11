import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '@/App';
import { ThemeProvider } from '@/shared/theme';
import { ToastProvider } from '@/shared/ui';

/**
 * Smoke test للتأسيس: التطبيق يُركَّب والصفحة الرئيسية تفتح بلا أخطاء،
 * مع روابط التنقل الرئيسية. لا يفترض هذا الاختبار شيئًا عن محتوى الأقسام —
 * كل قسم مملوك لوكيل موديوله وله اختباراته الخاصة.
 * ملاحظة: App لا يملك الـ providers (هي في main.tsx)، فيغلّفها الاختبار بنفس
 * ترتيب main.tsx: ThemeProvider ← ToastProvider ← QueryClientProvider.
 * عميل الاختبار بلا إعادة محاولة حتى لا تخرج طلبات شبكة حقيقية.
 */
function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, staleTime: Number.POSITIVE_INFINITY, gcTime: 0 },
    },
  });
}

describe('App smoke test', () => {
  it('renders the home page with main navigation', () => {
    render(
      <ThemeProvider>
        <ToastProvider>
          <QueryClientProvider client={createTestQueryClient()}>
            <App />
          </QueryClientProvider>
        </ToastProvider>
      </ThemeProvider>,
    );

    // <main> واحد فقط في الصفحة: <main id="main-content"> الخاص بالتخطيط
    // (أُزيلت <main> المكررة من HomePage/FilmsPage/MoshafReader/ErrorPageLayout
    // في جولة الدمج النهائية).
    expect(document.querySelector('main#main-content')).toBeInTheDocument();
    expect(document.querySelectorAll('main')).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'المصحف' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'الأفلام' })).toBeInTheDocument();
  });
});
