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

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">
          불멍 조작 방법 및 활용 팁
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700 dark:text-slate-300">
          <li>
            <strong>장작 넣기:</strong> 모닥불 화면을 클릭·터치하거나 키보드 <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800">Space</kbd>를 누르면 새 장작이 들어가며 불꽃이 살아납니다.
          </li>
          <li>
            <strong>배경 테마 전환:</strong> 좌우 화살표 버튼, 키보드 방향키(← / →), 또는 모바일 스와이프로 숲속 밤·바닷가 밤·눈 내리는 겨울 캠핑·노을 지는 저녁 배경을 전환할 수 있습니다.
          </li>
          <li>
            <strong>사운드 &amp; 집중 활용:</strong> 장작 타는 소리는 브라우저의 Web Audio API로 실시간 합성되므로 별도의 대용량 음원 다운로드 없이 가볍게 동작합니다. 업무 중 백색소음이나 짧은 휴식 타이머와 함께 활용해 보세요.
          </li>
        </ul>
      </section>

      <ToolFaqSection
        idPrefix="campfire"
        title="불멍 자주 묻는 질문"
        faqs={CAMPFIRE_FAQS}
      />
    </div>
  );
}
