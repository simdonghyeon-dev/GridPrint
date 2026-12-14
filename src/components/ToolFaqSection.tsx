import type { FaqItem } from '../content/toolFaqs';

type ToolFaqSectionProps = {
  idPrefix: string;
  title: string;
  faqs: FaqItem[];
};

export default function ToolFaqSection({ idPrefix, title, faqs }: ToolFaqSectionProps) {
  const headingId = `${idPrefix}-faq-heading`;

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900"
    >
      <h2 id={headingId} className="text-xl font-bold text-slate-950 dark:text-slate-50">
        {title}
      </h2>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        항목을 클릭하면 상세 해결 방법과 설정 기준을 바로 확인할 수 있습니다.
      </p>

      <div className="mt-5 divide-y divide-slate-200 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-700">
        {faqs.map((faq, index) => (
          <details
            key={faq.question}
            open={index === 0}
            className="group bg-white px-5 py-4 open:bg-slate-50/70 dark:bg-slate-900 dark:open:bg-slate-800/60"
          >
            <summary className="cursor-pointer text-sm font-bold leading-6 text-slate-900 marker:text-blue-600 hover:text-blue-700 dark:text-slate-100 dark:marker:text-blue-400 dark:hover:text-blue-400 sm:text-base">
              {faq.question}
            </summary>
            <p className="mt-3 pl-4 text-sm leading-7 text-slate-600 dark:text-slate-300">{faq.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
