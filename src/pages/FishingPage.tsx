import FishingTool from '../FishingTool';
import ToolFaqSection from '../components/ToolFaqSection';
import { FISHING_FAQS } from '../content/toolFaqs';

export default function FishingPage() {
  return (
    <div className="space-y-8">
      <section>
        <p className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-sky-800 dark:border-sky-900 dark:bg-sky-950/70 dark:text-sky-300">
          휴식 · 집중 웹툴
        </p>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl dark:text-slate-50">
          물멍 낚시 (찌 던지기 · 물소리)
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
          화면을 터치하거나 스페이스바를 눌러 찌를 던지고, 잔잔한 물결을 바라보다 입질이 오면 당겨 보세요. 좌우로 슬라이드(또는 방향키)하면 새벽 안개 호수, 맑은 계곡 물가, 노을 지는 방파제, 별빛 밤바다 배경으로 부드럽게 전환됩니다.
        </p>
      </section>

      <FishingTool />

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">
          물멍 낚시 조작 방법 및 활용 팁
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700 dark:text-slate-300">
          <li>
            <strong>찌 던지기 &amp; 챔질:</strong> 물가 화면을 클릭·터치하거나 <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800">Space</kbd>를 눌러 찌를 던지고, 찌가 흔들리며 입질 신호가 올 때 다시 눌러 채 올릴 수 있습니다.
          </li>
          <li>
            <strong>배경 시간대 전환:</strong> 좌우 화살표 버튼, 키보드 방향키(← / →), 또는 스와이프로 새벽 안개 호수·맑은 계곡 물가·노을 지는 방파제·별빛 밤바다로 장면을 바꿀 수 있습니다.
          </li>
          <li>
            <strong>백색소음 활용:</strong> 잔잔한 물결 소리는 브라우저에서 직접 생성되며 별도 로그인이나 데이터 저장 없이 가볍게 즐길 수 있습니다.
          </li>
        </ul>
      </section>

      <ToolFaqSection
        idPrefix="fishing"
        title="물멍 낚시 자주 묻는 질문"
        faqs={FISHING_FAQS}
      />
    </div>
  );
}
