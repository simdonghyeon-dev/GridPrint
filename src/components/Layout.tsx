import { useState, type ReactNode } from 'react';
import { getActiveNavGroup, NAV_GROUPS, type NavGroup } from '../config/site';
import { Link, usePathname } from '../router';
import BrandLogo from './BrandLogo';
import Footer from './Footer';
import ThemeToggle from './ThemeToggle';

function GroupIcon({ id }: { id: string }) {
  if (id === 'home') {
    return (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V20h14V9.5" />
      </svg>
    );
  }
  if (id === 'web-tools') {
    return (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    );
  }
  if (id === 'relax') {
    return (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2c.5 3.5 4 5.5 4 10a4 4 0 1 1-8 0c0-2.5 1.5-4.5 2-6 1 1.5 2 2 2 2s.5-3 0-6z" />
      </svg>
    );
  }
  if (id === 'guides') {
    return (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    );
  }
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
    </svg>
  );
}

function SidebarNav({
  activeGroup,
  onNavigate,
}: {
  activeGroup: NavGroup | undefined;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="대분류 메뉴" className="flex-1 space-y-1 px-3 py-4">
      <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
        카테고리
      </p>
      {NAV_GROUPS.map((group) => {
        const isActive = activeGroup?.id === group.id;
        return (
          <Link
            key={group.id}
            to={group.defaultPath}
            exact={group.exact}
            onClick={onNavigate}
            className={`group flex items-start gap-3 rounded-lg px-3 py-2.5 text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
              isActive
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
            }`}
          >
            <span className="mt-0.5">
              <GroupIcon id={group.id} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold leading-5">{group.label}</span>
              <span
                className={`block truncate text-[11px] leading-4 ${
                  isActive
                    ? 'text-blue-100'
                    : 'text-slate-500 group-hover:text-slate-600 dark:text-slate-400 dark:group-hover:text-slate-300'
                }`}
              >
                {group.description}
              </span>
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

export default function Layout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const activeGroup = getActiveNavGroup(pathname);
  const activeTabs = activeGroup?.tabs ?? [];
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-950 dark:bg-slate-950 dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-blue-700 focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white focus:shadow-lg"
      >
        본문 바로가기
      </a>

      {/* 데스크톱 좌측 대분류 사이드바 */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:sticky lg:top-0 lg:flex lg:h-screen dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <Link
            to="/"
            exact
            className="inline-flex items-center gap-2 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <BrandLogo />
          </Link>
          <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            무설치 로컬 웹툴 허브
          </p>
        </div>

        <SidebarNav activeGroup={activeGroup} />

        <div className="border-t border-slate-200 px-4 py-3 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">화면 테마</span>
            <ThemeToggle />
          </div>
        </div>
      </aside>

      {/* 모바일 사이드바 드로어 */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="메뉴">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
              <Link
                to="/"
                exact
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <BrandLogo />
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                aria-label="메뉴 닫기"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>
            <SidebarNav activeGroup={activeGroup} onNavigate={() => setMobileMenuOpen(false)} />
            <div className="border-t border-slate-200 px-4 py-3 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">화면 테마</span>
                <ThemeToggle />
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* 우측 메인 컬럼 (모바일 헤더 + 상단 세부 탭 + 본문 + 푸터) */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* 모바일 전용 상단 바 */}
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-md border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              aria-label="메뉴 열기"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 6h18" />
                <path d="M3 12h18" />
                <path d="M3 18h18" />
              </svg>
            </button>
            <Link
              to="/"
              exact
              className="inline-flex items-center rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <BrandLogo />
            </Link>
          </div>
          <ThemeToggle />
        </header>

        {/* 선택한 대분류의 상단 세부 탭 바 */}
        {activeTabs.length > 0 && (
          <div className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto flex max-w-[1400px] items-center gap-2 overflow-x-auto px-4 sm:px-8">
              <span className="hidden shrink-0 pr-2 text-xs font-bold text-slate-400 sm:inline dark:text-slate-500">
                {activeGroup?.label}
              </span>
              <nav aria-label={`${activeGroup?.label ?? '카테고리'} 세부 메뉴`} className="flex items-center gap-1">
                {activeTabs.map((tab) => {
                  const isTabActive =
                    pathname === tab.path ||
                    (!tab.exact && tab.path !== '/' && pathname.startsWith(`${tab.path}/`));
                  return (
                    <Link
                      key={tab.path}
                      to={tab.path}
                      exact={tab.exact}
                      className={`whitespace-nowrap border-b-2 px-3.5 py-3 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                        isTabActive
                          ? 'border-blue-600 text-blue-700 dark:border-blue-400 dark:text-blue-300'
                          : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-950 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:text-slate-100'
                      }`}
                    >
                      {tab.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        <main id="main-content" className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {children}
        </main>

        <Footer />
      </div>
    </div>
  );
}
