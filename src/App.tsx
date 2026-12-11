import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ROUTES } from '@/config/routes';
import { appConfig } from '@/config/app';
import { AppLayout } from '@/modules/shell/components/AppLayout';
import { HomePage } from '@/modules/home/pages/HomePage';
import { NotFoundPage } from '@/modules/shell';

/**
 * صفحتا المصحف والأفلام ثقيلتان (صور صفحات + مشغّل) فتُحمَّلان كسولًا
 * حتى لا تكبّرا حزمة الصفحة الرئيسية.
 */
const MoshafPage = lazy(() =>
  import('@/modules/moshaf/pages/MoshafPage').then((m) => ({ default: m.MoshafPage })),
);
const FilmsPage = lazy(() =>
  import('@/modules/films/pages/FilmsPage').then((m) => ({ default: m.FilmsPage })),
);

/**
 * نقطة دخول التطبيق: الراوتر + التخطيط العام فقط.
 * basename يُقرأ من VITE_ROUTER_BASENAME — فارغ محليًا وعلى Vercel،
 * و `/Mespaha-Pro` على GitHub Pages (يضبطه deploy.yml). انظر ADR-0001.
 */
export default function App() {
  return (
    <BrowserRouter basename={appConfig.routerBasename}>
      <AppLayout>
        <Suspense fallback={<p role="status">جارٍ التحميل…</p>}>
          <Routes>
            <Route path={ROUTES.home} element={<HomePage />} />
            <Route path={ROUTES.moshaf} element={<MoshafPage />} />
            <Route path={ROUTES.films} element={<FilmsPage />} />
            <Route path={ROUTES.notFound} element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </AppLayout>
    </BrowserRouter>
  );
}
