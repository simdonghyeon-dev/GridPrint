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

      <ToolFaqSection
        idPrefix="fishing"
        title="물멍 낚시 자주 묻는 질문"
        faqs={FISHING_FAQS}
      />
    </div>
  );
}
