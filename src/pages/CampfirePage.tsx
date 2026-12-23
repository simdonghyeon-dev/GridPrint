import CampfireTool from '../CampfireTool';
import ToolFaqSection from '../components/ToolFaqSection';
import { CAMPFIRE_FAQS } from '../content/toolFaqs';

export default function CampfirePage() {
  return (
    <div className="space-y-8">
      <section>
        <p className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 dark:border-amber-900 dark:bg-amber-950/70 dark:text-amber-300">
          휴식 · 집중 웹툴
        </p>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl dark:text-slate-50">
          캠핑장 불멍 (장작 넣기 · 장작 소리)
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
          화면을 터치하거나 스페이스바를 눌러 장작을 직접 던져 넣을 수 있는 브라우저 모닥불 휴식 공간입니다. 좌우로 슬라이드(또는 방향키)하면 숲속 밤, 바닷가 밤, 눈 내리는 겨울 캠핑, 노을 지는 저녁 배경으로 부드럽게 전환됩니다.
        </p>
      </section>

      <CampfireTool />

      <ToolFaqSection
        idPrefix="campfire"
        title="불멍 자주 묻는 질문"
        faqs={CAMPFIRE_FAQS}
      />
    </div>
  );
}
