import { describe, expect, it, vi } from 'vitest';
import type { ReactElement } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { GoogleSearch } from '../components/GoogleSearch';
import { RouteErrorBoundary } from '../components/RouteErrorBoundary';
import { ThemeProvider } from '@/shared/theme';
import NotFoundPage from '../pages/NotFoundPage';
import OfflinePage from '../pages/OfflinePage';
import ServerErrorPage from '../pages/ServerErrorPage';

function Thrower(): ReactElement {
  throw new Error('boom');
}

function renderWithRouter(ui: ReactElement, initialPath = '/') {
  return render(<MemoryRouter initialEntries={[initialPath]}>{ui}</MemoryRouter>);
}

describe('ErrorBoundary', () => {
  it('renders the designed fallback instead of a blank page on a crash', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    renderWithRouter(
      <ErrorBoundary fallback={<ServerErrorPage />}>
        <Thrower />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('حدث خطأ ما');
    expect(screen.getByText('500')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'إعادة المحاولة' })).toBeInTheDocument();
    vi.restoreAllMocks();
  });

  it('renders children when nothing crashes', () => {
    renderWithRouter(
      <ErrorBoundary fallback={<p>failed</p>}>
        <p>fine</p>
      </ErrorBoundary>,
    );
    expect(screen.getByText('fine')).toBeInTheDocument();
  });
});

describe('RouteErrorBoundary', () => {
  it('resets when the route changes, so a crash does not stick', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    function GoGood() {
      const navigate = useNavigate();
      return (
        <button type="button" onClick={() => void navigate('/good')}>
          go good
        </button>
      );
    }
    render(
      <MemoryRouter initialEntries={['/bad']}>
        <Routes>
          <Route
            path="/bad"
            element={
              <RouteErrorBoundary fallback={<p>route failed</p>}>
                <Thrower />
              </RouteErrorBoundary>
            }
          />
          <Route path="/good" element={<p>good page</p>} />
        </Routes>
        <GoGood />
      </MemoryRouter>,
    );
    expect(screen.getByText('route failed')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'go good' }));
    expect(screen.getByText('good page')).toBeInTheDocument();
    expect(screen.queryByText('route failed')).toBeNull();
    vi.restoreAllMocks();
  });
});

describe('error pages', () => {
  it('404 page links back home', () => {
    renderWithRouter(<NotFoundPage />);
    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('الصفحة غير موجودة');
    expect(screen.getByRole('link', { name: 'العودة للرئيسية' })).toHaveAttribute('href', '/');
  });

  it('offline page explains the state and offers a retry', () => {
    renderWithRouter(<OfflinePage />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('أنت غير متصل بالإنترنت');
    expect(screen.getByRole('button', { name: 'إعادة المحاولة' })).toBeInTheDocument();
  });

  it('500 page renders in English when locale is en', () => {
    renderWithRouter(<ServerErrorPage locale="en" />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Something went wrong');
  });
});

describe('GoogleSearch (CSE external embed)', () => {
  it('renders the gcse container and injects the CSE script once', () => {
    document.body.querySelectorAll('#google-cse-script').forEach((el) => el.remove());
    render(<GoogleSearch label="بحث جوجل" />);
    expect(document.querySelector('.gcse-search')).toBeInTheDocument();
    const scripts = document.querySelectorAll('#google-cse-script');
    expect(scripts).toHaveLength(1);
    expect(scripts[0]?.getAttribute('src')).toContain('cx=f129e23f8c268438e');
  });
});

describe('AppLayout', () => {
  it('renders header nav, skip link, footer socials and children in main', () => {
    renderWithRouter(
      <ThemeProvider>
        <AppLayout>
          <p>page body</p>
        </AppLayout>
      </ThemeProvider>,
    );
    expect(screen.getByRole('link', { name: 'تخطَّ إلى المحتوى' })).toHaveAttribute(
      'href',
      '#main-content',
    );
    expect(screen.getByRole('navigation', { name: 'التنقل الرئيسي' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'الأفلام' })).toHaveAttribute('href', '/films');
    expect(screen.getByRole('link', { name: 'المصحف' })).toHaveAttribute('href', '/moshaf');
    expect(screen.getByText('page body')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /YouTube/ })).toHaveAttribute(
      'href',
      'https://www.youtube.com',
    );
    expect(screen.getByRole('link', { name: /GitHub/ })).toHaveAttribute(
      'href',
      'https://github.com/',
    );
    expect(document.querySelector('.gcse-search')).toBeInTheDocument();
  });

  it('shows an offline banner when the browser goes offline', () => {
    renderWithRouter(
      <ThemeProvider>
        <AppLayout>
          <p>page body</p>
        </AppLayout>
      </ThemeProvider>,
    );
    expect(screen.queryByRole('alert')).toBeNull();
    fireEvent(window, new Event('offline'));
    expect(screen.getByRole('alert')).toHaveTextContent('أنت غير متصل بالإنترنت');
    fireEvent(window, new Event('online'));
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
