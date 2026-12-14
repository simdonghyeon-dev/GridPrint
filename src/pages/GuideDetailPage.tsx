import ResponsiveDataTable from '../components/ResponsiveDataTable';
import { getAllGuides, getGuideBySlug } from '../content/guides';
import { Link } from '../router';
import NotFoundPage from './NotFoundPage';

export default function GuideDetailPage({ slug }: { slug: string }) {
  const guide = getGuideBySlug(slug);
  if (!guide) {
    return <NotFoundPage />;
  }

  const allGuides = getAllGuides();
  const sameCategory = allGuides.filter(
    (item) => item.slug !== guide.slug && item.relatedToolPath === guide.relatedToolPath,
  );
  const crossCategory = allGuides.filter(
    (item) => item.slug !== guide.slug && item.relatedToolPath !== guide.relatedToolPath,
  );
  const relatedGuides = [...sameCategory.slice(0, 4), ...crossCategory.slice(0, 2)];

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <nav aria-label="현재 위치" className="text-xs text-slate-500 dark:text-slate-400">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link to="/" className="hover:text-blue-700 hover:underline dark:hover:text-blue-400">
              홈
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link to="/guides" className="hover:text-blue-700 hover:underline dark:hover:text-blue-400">
              실무 가이드
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-semibold text-slate-800 dark:text-slate-200">
            {guide.title}
          </li>
        </ol>
      </nav>

      <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 pb-6 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="rounded-full bg-blue-50 px-3 py-1 font-bold text-blue-800 dark:bg-blue-950/70 dark:text-blue-300">
              {guide.category}
            </span>
            <time dateTime={guide.updatedAt}>최종 업데이트: {guide.updatedAt}</time>
            <span>읽는 시간 약 {guide.readingMinutes}분</span>
          </div>
          <h1 className="mt-4 text-2xl font-extrabold leading-tight text-slate-950 sm:text-3xl dark:text-slate-50">
            {guide.title}
          </h1>
          <p className="mt-3 text-base leading-7 text-slate-600 dark:text-slate-300">{guide.summary}</p>
        </div>

        <div className="mt-8 space-y-9">
          {guide.sections.map((section) => (
            <section key={section.heading} className="space-y-4">
              <h2 className="text-xl font-bold text-slate-950 dark:text-slate-50">{section.heading}</h2>
              {section.paragraphs.map((paragraph, index) => (
                <p key={index} className="text-sm leading-7 text-slate-700 sm:text-base dark:text-slate-300">
                  {paragraph}
                </p>
              ))}

              {section.table && (
                <div className="pt-2">
                  <ResponsiveDataTable
                    caption={section.table.caption}
                    headers={section.table.headers}
                    rows={section.table.rows}
                  />
                </div>
              )}

              {section.orderedSteps && section.orderedSteps.length > 0 && (
                <ol className="list-decimal space-y-2 rounded-lg border border-slate-200 bg-slate-50 py-4 pl-9 pr-5 text-sm leading-7 text-slate-800 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200">
                  {section.orderedSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              )}

              {section.bullets && section.bullets.length > 0 && (
                <ul className="list-disc space-y-2 rounded-lg bg-slate-50 py-4 pl-9 pr-5 text-sm leading-7 text-slate-700 dark:bg-slate-800/60 dark:text-slate-200">
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              )}

              {section.tip && (
                <div className="rounded-lg border-l-4 border-blue-600 bg-blue-50/70 px-4 py-3 text-sm leading-6 text-slate-800 dark:border-blue-400 dark:bg-blue-950/50 dark:text-slate-200">
                  <strong className="font-bold text-blue-900 dark:text-blue-300">실무 팁: </strong>
                  {section.tip}
                </div>
              )}
            </section>
          ))}
        </div>

        <div className="mt-10 rounded-xl border border-blue-200 bg-blue-50/70 p-6 dark:border-blue-800 dark:bg-blue-950/40">
          <h2 className="text-base font-bold text-slate-950 dark:text-slate-100">이 가이드의 무료 웹툴 바로 사용하기</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            별도 프로그램 설치나 회원가입 없이 브라우저에서 실행됩니다. 선택한 이미지 파일은 외부 변환 서버에 업로드하지 않습니다.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              to={guide.relatedToolPath}
              className="inline-flex items-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              {guide.relatedToolLabel} →
            </Link>
            <Link
              to="/guides"
              className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              전체 실무 가이드 목록
            </Link>
          </div>
        </div>
      </article>

      {relatedGuides.length > 0 && (
        <section aria-labelledby="related-guides-heading" className="space-y-4">
          <h2 id="related-guides-heading" className="text-lg font-bold text-slate-950 dark:text-slate-50">
            함께 읽으면 도움 되는 실무 가이드
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {relatedGuides.map((item) => (
              <article
                key={item.slug}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500"
              >
                <span className="text-xs font-bold text-blue-700 dark:text-blue-400">{item.category}</span>
                <h3 className="mt-1.5 text-sm font-bold leading-snug text-slate-950 dark:text-slate-100">
                  <Link to={`/guides/${item.slug}`} className="hover:text-blue-700 dark:hover:text-blue-400">
                    {item.title}
                  </Link>
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-slate-600 dark:text-slate-400">{item.summary}</p>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
