import { useState } from 'react';
import { getAllGuides, GUIDE_CATEGORIES } from '../content/guides';
import type { GuideCategory } from '../content/guides';
import { Link } from '../router';

export default function GuidesListPage() {
  const allGuides = getAllGuides();
  const [selectedCategory, setSelectedCategory] = useState<'전체' | GuideCategory>('전체');

  const visibleGuides =
    selectedCategory === '전체'
      ? allGuides
      : allGuides.filter((guide) => guide.category === selectedCategory);

  return (
    <div className="space-y-8">
      <div className="rounded-xl border border-slate-200 bg-white px-6 py-7 shadow-sm sm:px-8 dark:border-slate-800 dark:bg-slate-900">
        <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-800 dark:bg-blue-950/70 dark:text-blue-300">
          실무 문제 해결 아카이브 · 총 {allGuides.length}편
        </span>
        <h1 className="mt-3 text-2xl font-extrabold text-slate-950 sm:text-3xl dark:text-slate-50">
          문서·인쇄·이미지 실무 활용 가이드
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
          가정용·사무용 A4 프린터 대형 포스터 분할 출력 노하우부터 입사지원서·관공서 첨부파일 용량 최적화, 한글(HWP)·엑셀·워드 전자결재용 투명 도장 삽입법까지 현장에서 즉시 적용할 수 있는 심층 가이드를 모았습니다.
        </p>

        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="가이드 주제별 필터">
          {(['전체', ...GUIDE_CATEGORIES] as const).map((category) => {
            const count =
              category === '전체'
                ? allGuides.length
                : allGuides.filter((item) => item.category === category).length;
            const active = selectedCategory === category;

            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-lg border px-3.5 py-2 text-xs font-bold transition ${
                  active
                    ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                    : 'border-slate-300 bg-slate-50 text-slate-700 hover:border-blue-400 hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-blue-400 dark:hover:bg-slate-700'
                }`}
              >
                {category} ({count})
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visibleGuides.map((guide) => (
          <article
            key={guide.slug}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="rounded bg-blue-50 px-2.5 py-0.5 font-bold text-blue-800 dark:bg-blue-950/70 dark:text-blue-300">
                  {guide.category}
                </span>
                <time dateTime={guide.updatedAt}>{guide.updatedAt}</time>
              </div>
              <h2 className="mt-3 text-lg font-bold leading-snug text-slate-950 dark:text-slate-100">
                <Link to={`/guides/${guide.slug}`} className="hover:text-blue-700 dark:hover:text-blue-400">
                  {guide.title}
                </Link>
              </h2>
              <p className="mt-2.5 text-sm leading-6 text-slate-600 dark:text-slate-300">{guide.summary}</p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">읽는 시간 약 {guide.readingMinutes}분</span>
              <Link
                to={`/guides/${guide.slug}`}
                aria-label={`가이드 읽기 → ${guide.title}`}
                className="font-bold text-blue-700 hover:underline dark:text-blue-400"
              >
                가이드 읽기 →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
