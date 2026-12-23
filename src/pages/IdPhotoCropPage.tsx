import type { ImageSelection } from '../components/ImageDropzone';
import ToolFaqSection from '../components/ToolFaqSection';
import { ID_PHOTO_CROP_FAQS } from '../content/toolFaqs';
import IdPhotoCropTool from '../IdPhotoCropTool';
import { Link } from '../router';

export default function IdPhotoCropPage({
  selection,
  error,
  onSelectFile,
}: {
  selection: ImageSelection | null;
  error: string;
  onSelectFile: (file?: File) => void;
}) {
  return (
    <div className="space-y-8">
      <section>
        <p className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold text-blue-800 dark:border-blue-800 dark:bg-blue-950/70 dark:text-blue-300">
          서버 업로드 없는 브라우저 이미지 도구
        </p>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl dark:text-slate-50">
          증명사진·이력서 사진 규격 자르기
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
          반명함판(3×4cm), 여권·운전면허(3.5×4.5cm), 정사각형 프로필(1:1) 또는 원하는 픽셀(px) 규격에 맞춰 얼굴 위치와 비율을 손쉽게 자르세요. 모든 작업은 사용자의 브라우저 내부에서만 처리되어 사진 파일이 외부 서버로 전송되지 않습니다.
        </p>
      </section>

      <IdPhotoCropTool selection={selection} error={error} onSelectFile={onSelectFile} />

      <section className="flex flex-col justify-between gap-4 rounded-xl border border-blue-200 bg-blue-50/70 p-5 sm:flex-row sm:items-center dark:border-blue-900 dark:bg-blue-950/40">
        <div>
          <h2 className="text-sm font-bold text-blue-950 dark:text-blue-100">
            자른 사진의 용량이 제출 제한(예: 100KB 이하)을 넘나요?
          </h2>
          <p className="mt-1 text-xs text-blue-900/80 dark:text-blue-200/80">
            로컬 이미지 압축·변환기에서 해상도를 유지한 채 화질과 포맷(JPG·WebP)만 조절해 용량을 더 줄일 수 있습니다.
          </p>
        </div>
        <Link
          to="/image-compress"
          className="inline-flex shrink-0 items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-700"
        >
          이미지 압축기로 이동
        </Link>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">
          자주 쓰는 증명사진 규격 비교표 (300 DPI 기준)
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                <th className="px-4 py-2.5">용도</th>
                <th className="px-4 py-2.5">실제 크기 (cm)</th>
                <th className="px-4 py-2.5">권장 픽셀 (300 DPI)</th>
                <th className="px-4 py-2.5">비율</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-800 dark:text-slate-300">
              <tr>
                <td className="px-4 py-2.5 font-medium">반명함판 / 이력서</td>
                <td className="px-4 py-2.5">3.0 × 4.0 cm</td>
                <td className="px-4 py-2.5">354 × 472 px</td>
                <td className="px-4 py-2.5">3 : 4</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium">여권 / 운전면허 / 주민등록증</td>
                <td className="px-4 py-2.5">3.5 × 4.5 cm</td>
                <td className="px-4 py-2.5">413 × 531 px</td>
                <td className="px-4 py-2.5">7 : 9</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium">프로필 / SNS</td>
                <td className="px-4 py-2.5">정사각형</td>
                <td className="px-4 py-2.5">600 × 600 px</td>
                <td className="px-4 py-2.5">1 : 1</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <ToolFaqSection
        idPrefix="id-photo-crop"
        title="증명사진 규격 자르기 자주 묻는 질문"
        faqs={ID_PHOTO_CROP_FAQS}
      />
    </div>
  );
}
