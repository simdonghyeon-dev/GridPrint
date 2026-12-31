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
            로컬 이미지 압축·변환기에서 해상도를 유지한 채 화질과 포맷(JPG·WebP)만 조절해 용량을 더 줄일 수 있습니다.{' '}
            <Link to="/guides/id-photo-size-dpi-crop-guide" className="font-bold underline hover:text-blue-950 dark:hover:text-white">
              증명사진 규격·DPI 가이드 보기
            </Link>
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

      <article className="space-y-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 dark:border-slate-800 dark:bg-slate-900">
        <section className="space-y-3">
          <h2 className="text-2xl font-extrabold text-slate-950 dark:text-slate-50">
            비율 왜곡 없는 증명사진 자르기 원리와 브라우저 로컬 처리
          </h2>
          <p className="text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base">
            스마트폰 카메라로 찍은 사진(4:3 또는 16:9)을 별도의 비율 고정 없이 크기만 줄이면 얼굴이 옆으로 넓어지거나 길어져 보이고, 반대로 접수 사이트가 중앙을 임의로 자르면 정수리나 어깨가 잘릴 수 있습니다. 본 도구는 선택한 규격(반명함 3:4, 여권 7:9, 정사각형 1:1 또는 직접 입력 픽셀)의 종횡비를 유지한 채, 사용자가 직접 드래그·확대·90° 회전으로 얼굴 위치를 맞춘 뒤 HTML5 Canvas로 정확하게 잘라 저장합니다.
          </p>
          <p className="text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base">
            정면 얼굴 사진은 민감한 개인정보에 해당합니다. 선택한 사진 파일은 외부 변환 서버로 업로드되지 않고 현재 사용 중인 브라우저 메모리 안에서만 자르기 및 PNG·JPG 저장이 이루어집니다.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-950 dark:text-slate-50">
            온라인 접수 반려를 줄이는 4단계 규격 맞춤 순서
          </h2>
          <ol className="list-decimal space-y-2.5 rounded-lg border border-slate-200 bg-slate-50 py-5 pl-9 pr-5 text-sm leading-7 text-slate-800 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200">
            <li>
              <strong>용도에 맞는 규격 선택:</strong> 입사지원서·이력서는 반명함판(3×4cm), 여권·운전면허·주민등록증은 3.5×4.5cm, 사내 메신저나 SNS는 1:1 정사각형을 선택합니다. 특정 사이트가 픽셀(예: 120×160px)을 지정하면 직접 입력 모드를 사용하세요.
            </li>
            <li>
              <strong>출력 해상도(DPI) 결정:</strong> 인화·출력 목적이라면 300 DPI(354×472px / 413×531px), 웹 업로드 전용으로 가벼운 파일이 필요하다면 150 DPI를 선택할 수 있습니다.
            </li>
            <li>
              <strong>얼굴 가이드선 정렬:</strong> 미리보기에 표시되는 머리끝·눈높이·턱선 기준선에 맞춰 사진을 드래그하고 확대/축소 슬라이더로 여백을 조절합니다. 정수리 위쪽 여백을 약간 남겨 두어야 자동 안면 인식 통과율이 높습니다.
            </li>
            <li>
              <strong>저장 및 필요 시 용량 압축:</strong> 대부분 채용·공공기관 포털은 JPG 형식을 권장합니다. 저장한 파일이 사이트의 용량 제한(예: 100KB·300KB 이하)을 넘는다면{' '}
              <Link to="/image-compress" className="font-semibold text-blue-700 underline dark:text-blue-400">
                로컬 이미지 압축기
              </Link>
              에서 화질만 조절해 바로 제출 규격에 맞출 수 있습니다.
            </li>
          </ol>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-950 dark:text-slate-50">
            제출 전 체크리스트 (여권·자격증·입사지원서 공통)
          </h2>
          <ul className="list-disc space-y-2 rounded-lg bg-slate-50 py-4 pl-9 pr-5 text-sm leading-7 text-slate-700 dark:bg-slate-800/60 dark:text-slate-200">
            <li>양쪽 귀와 눈썹이 머리카락이나 안경테에 가려지지 않았는지 확인하세요.</li>
            <li>배경은 가급적 단색(흰색 또는 밝은 회색)이며, 얼굴 한쪽에 짙은 그림자가 지지 않아야 합니다.</li>
            <li>
              규격별 픽셀 계산과 흔한 반려 사유가 궁금하다면{' '}
              <Link to="/guides/id-photo-size-dpi-crop-guide" className="font-semibold text-blue-700 underline dark:text-blue-400">
                반명함·여권 증명사진 규격 및 DPI 계산 가이드
              </Link>
              를 함께 참고하세요.
            </li>
          </ul>
        </section>
      </article>

      <ToolFaqSection
        idPrefix="id-photo-crop"
        title="증명사진 규격 자르기 자주 묻는 질문"
        faqs={ID_PHOTO_CROP_FAQS}
      />
    </div>
  );
}
