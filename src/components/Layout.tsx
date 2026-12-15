import type { ReactNode } from 'react';
import { PRIMARY_NAV_ITEMS } from '../config/site';
import { Link } from '../router';
import BrandLogo from './BrandLogo';
import Footer from './Footer';
import ThemeToggle from './ThemeToggle';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-100 text-slate-950 dark:bg-slate-950 dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-blue-700 focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white focus:shadow-lg"
      >
        본문 바로가기
      </a>

      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-3 px-4 py-3.5 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center justify-between gap-3">
            <Link
              to="/"
              exact
              className="inline-flex items-center gap-2.5 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <BrandLogo />
              <span className="hidden whitespace-nowrap text-xs font-medium text-slate-600 dark:text-slate-400 sm:inline">
                무설치 로컬 웹툴 허브
              </span>
            </Link>
            <div className="lg:hidden">
              <ThemeToggle />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav aria-label="주요 메뉴">
              <ul className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {PRIMARY_NAV_ITEMS.map((item) => (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      exact={item.path === '/'}
                      className="inline-flex items-center rounded-md border border-transparent px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 aria-[current=page]:border-blue-300 aria-[current=page]:bg-blue-600 aria-[current=page]:text-white aria-[current=page]:shadow-sm data-[section-active=true]:border-blue-400/80 data-[section-active=true]:bg-blue-50 data-[section-active=true]:text-blue-800 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white dark:data-[section-active=true]:bg-slate-800 dark:data-[section-active=true]:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="hidden lg:block">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-8 sm:py-8">
        {children}
      </main>

      <Footer />
    </div>
  );
}
