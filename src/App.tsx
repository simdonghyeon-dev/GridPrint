import { useCallback, useEffect, useState } from 'react';
import type { ImageSelection } from './components/ImageDropzone';
import Layout from './components/Layout';
import CampfirePage from './pages/CampfirePage';
import FishingPage from './pages/FishingPage';
import GuideDetailPage from './pages/GuideDetailPage';
import GuidesListPage from './pages/GuidesListPage';
import HomePage from './pages/HomePage';
import IdPhotoCropPage from './pages/IdPhotoCropPage';
import ImageCompressPage from './pages/ImageCompressPage';
import NotFoundPage from './pages/NotFoundPage';
import { AboutPage, ContactPage, PrivacyPage, TermsPage } from './pages/PolicyPages';
import SignatureMakerPage from './pages/SignatureMakerPage';
import SplitPrintPage from './pages/SplitPrintPage';
import { RouterProvider, usePathname } from './router';
import { applyClientSeo, getRouteSeo } from './seo/routeSeo';

function AppRoutes({
  selection,
  error,
  onSelectFile,
}: {
  selection: ImageSelection | null;
  error: string;
  onSelectFile: (file?: File) => void;
}) {
  const pathname = usePathname();

  useEffect(() => {
    applyClientSeo(getRouteSeo(pathname));
  }, [pathname]);

  if (pathname === '/') {
    return <HomePage />;
  }
  if (pathname === '/split-print') {
    return <SplitPrintPage selection={selection} error={error} onSelectFile={onSelectFile} />;
  }
  if (pathname === '/image-compress') {
    return <ImageCompressPage selection={selection} error={error} onSelectFile={onSelectFile} />;
  }
  if (pathname === '/id-photo-crop') {
    return <IdPhotoCropPage selection={selection} error={error} onSelectFile={onSelectFile} />;
  }
  if (pathname === '/signature-maker') {
    return <SignatureMakerPage />;
  }
  if (pathname === '/campfire') {
    return <CampfirePage />;
  }
  if (pathname === '/fishing') {
    return <FishingPage />;
  }
  if (pathname === '/guides') {
    return <GuidesListPage />;
  }
  if (pathname.startsWith('/guides/')) {
    const slug = pathname.slice('/guides/'.length);
    return <GuideDetailPage slug={slug} />;
  }
  if (pathname === '/privacy') {
    return <PrivacyPage />;
  }
  if (pathname === '/terms') {
    return <TermsPage />;
  }
  if (pathname === '/about') {
    return <AboutPage />;
  }
  if (pathname === '/contact') {
    return <ContactPage />;
  }

  return <NotFoundPage />;
}

export default function App({ initialPath }: { initialPath?: string }) {
  const [selection, setSelection] = useState<ImageSelection | null>(null);
  const [error, setError] = useState('');

  useEffect(
    () => () => {
      if (selection) {
        URL.revokeObjectURL(selection.url);
      }
    },
    [selection],
  );

  const selectFile = useCallback((file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('이미지 파일만 선택할 수 있습니다.');
      return;
    }

    const url = URL.createObjectURL(file);
    setSelection((previous) => ({
      file,
      url,
      id: (previous?.id ?? 0) + 1,
    }));
    setError('');
  }, []);

  return (
    <RouterProvider initialPath={initialPath}>
      <Layout>
        <AppRoutes selection={selection} error={error} onSelectFile={selectFile} />
      </Layout>
    </RouterProvider>
  );
}
