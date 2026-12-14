import { Link } from '../router';

export default function NotFoundPage() {
  return (
    <section className="mx-auto max-w-2xl rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12 dark:border-slate-800 dark:bg-slate-900">
      <p className="text-sm font-bold text-blue-700 dark:text-blue-400">404 Not Found</p>
      <h1 className="mt-2 text-2xl font-extrabold text-slate-950 dark:text-slate-50">요청하신 페이지를 찾을 수 없습니다</h1>
      <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
        주소가 변경되었거나 잘못 입력되었습니다. 아래 메뉴를 통해 필요한 웹툴이나 실무 가이드로 이동해 주세요.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
        >
          메인 홈으로 이동
        </Link>
        <Link
          to="/split-print"
          className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          A4 분할 인쇄
        </Link>
        <Link
          to="/guides"
          className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          실무 가이드 목록
        </Link>
      </div>
    </section>
  );
}
