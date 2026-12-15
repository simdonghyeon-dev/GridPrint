import { POLICY_NAV_ITEMS, PRIMARY_NAV_ITEMS, SITE_CONFIG } from '../config/site';
import { Link } from '../router';
import BrandLogo from './BrandLogo';

const FEATURED_GUIDE_LINKS = [
  { path: '/guides/a4-poster-split-printing-basics', label: 'A4 대형 포스터 여백·겹침 인쇄법' },
  { path: '/guides/resume-photo-size-limit-compression', label: '증명사진 100KB·300KB 용량 맞추기' },
  { path: '/guides/transparent-signature-stamp-for-office-docs', label: '한글·엑셀·워드 투명 도장 삽입법' },
  { path: '/guides/client-side-local-processing-privacy-guide', label: '로컬 처리(Zero-Upload) 보안 원리' },
] as const;

export default function Footer() {
  return (
    <footer className="mt-14 border-t border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
      <div className="mx-auto max-w-[1600px] px-4 py-10 sm:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link
              to="/"
              exact
              className="inline-block rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <BrandLogo />
            </Link>
            <p className="text-xs leading-6 text-slate-500 dark:text-slate-400">
              {SITE_CONFIG.tagline}. 선택한 이미지 파일의 분할·압축·전자서명 작업은 사용자 브라우저에서 처리되며, 이미지 파일 자체를 외부 변환 서버에 업로드하지 않습니다. 방문 통계 등 사이트 운영에 필요한 별도 기술은 개인정보처리방침에 안내합니다.
            </p>
            <p className="inline-flex items-center rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 dark:border-emerald-800/80 dark:bg-emerald-950/60 dark:text-emerald-300">
              이미지 파일 업로드 없음 · 무설치 무료 웹 유틸리티
            </p>
          </div>

          <nav aria-label="핵심 웹툴 메뉴">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">제공 웹툴</div>
            <ul className="mt-3 space-y-2.5 text-sm">
              {PRIMARY_NAV_ITEMS.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    exact={item.path === '/'}
                    className="text-slate-600 hover:text-blue-700 hover:underline dark:text-slate-300 dark:hover:text-blue-400"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="추천 실무 가이드 메뉴">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">주요 실무 가이드</div>
            <ul className="mt-3 space-y-2.5 text-sm">
              {FEATURED_GUIDE_LINKS.map((guide) => (
                <li key={guide.path}>
                  <Link
                    to={guide.path}
                    className="text-slate-600 hover:text-blue-700 hover:underline dark:text-slate-300 dark:hover:text-blue-400"
                  >
                    {guide.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="약관 및 정책 메뉴">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">정책 및 고객지원</div>
            <ul className="mt-3 space-y-2.5 text-sm">
              {POLICY_NAV_ITEMS.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="text-slate-600 hover:text-blue-700 hover:underline dark:text-slate-300 dark:hover:text-blue-400"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
              운영 문의:{' '}
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="font-semibold text-slate-700 underline hover:text-blue-700 dark:text-slate-200 dark:hover:text-blue-400"
              >
                {SITE_CONFIG.contactEmail}
              </a>
            </p>
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-slate-200 pt-6 text-xs text-slate-400 dark:border-slate-800 dark:text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {SITE_CONFIG.name}. All rights reserved.</p>
          <p>
            전자서명·도장 생성 결과물은 일반 사무·편의용 이미지이며 법령상 실물 등록 인감이 요구되는 문서를 대체하지 않습니다.
          </p>
        </div>
      </div>
    </footer>
  );
}
