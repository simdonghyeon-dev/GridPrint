import CompressTool from '../CompressTool';
import ImageDropzone from '../components/ImageDropzone';
import type { ImageSelection } from '../components/ImageDropzone';
import ResponsiveDataTable from '../components/ResponsiveDataTable';
import ToolFaqSection from '../components/ToolFaqSection';
import { getGuidesByTool } from '../content/guides';
import { IMAGE_COMPRESS_FAQS } from '../content/toolFaqs';
import { Link } from '../router';

type ImageCompressPageProps = {
  selection: ImageSelection | null;
  error: string;
  onSelectFile: (file?: File) => void;
};

export default function ImageCompressPage({ selection, error, onSelectFile }: ImageCompressPageProps) {
  const relatedGuides = getGuidesByTool('/image-compress');

  return (
    <div className="space-y-8">
      <div className="rounded-xl border border-slate-200 bg-white px-5 py-5 shadow-sm sm:px-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-950 dark:text-slate-50">브라우저 로컬 이미지 용량 압축·포맷 변환기</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              원본 해상도를 유지한 채 화질(Quality)과 출력 포맷(JPEG·PNG·WebP)을 선택하여 안전하게 용량을 줄이세요.
            </p>
          </div>
          <Link
            to="/split-print"
            className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:border-blue-400 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-blue-400 dark:hover:text-blue-300"
          >
            선택한 이미지로 대형 출력하기: 분할 인쇄 도구 →
          </Link>
        </div>
      </div>

      <ImageDropzone selection={selection} error={error} onSelectFile={onSelectFile} />

      <CompressTool key={selection?.id ?? 0} file={selection?.file ?? null} imageUrl={selection?.url ?? null} />

      <article className="space-y-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 dark:border-slate-800 dark:bg-slate-900">
        <section className="space-y-3">
          <h2 className="text-2xl font-extrabold text-slate-950 dark:text-slate-50">
            로컬 이미지 압축·포맷 변환기의 작동 원리와 화질 최적화 기준
          </h2>
          <p className="text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base">
            최신 스마트폰 카메라와 고해상도 스캐너, 온라인 디자인 툴(미리캔버스, 캔바, 피그마 등)에서 저장한 이미지 파일은 한 장당 용량이 3MB~15MB에 달하는 경우가 흔합니다. 그러나 기업 채용 사이트의 증명사진 업로드 창, 정부24·홈택스 같은 전자민원 첨부 시스템, 사내 그룹웨어 게시판은 여전히 100KB~1MB 수준의 엄격한 파일 크기 제한을 두고 있어 업로드 오류가 빈번하게 발생합니다.
          </p>
          <p className="text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base">
            NeatKitHub 로컬 이미지 압축기는 이미지의 가로·세로 픽셀 해상도(naturalWidth × naturalHeight)를 기본적으로 유지한 상태에서 브라우저의 HTML5 Canvas 인코더(`canvas.toBlob`)를 이용해 화질(Quality 0.1~1.0)과 출력 포맷(JPEG, PNG, WebP)을 조절합니다. 특히 투명 배경이 포함된 PNG 이미지를 JPEG로 변환할 때 순백색(#FFFFFF) 배경을 합성하는 방식으로 인코딩합니다.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-950 dark:text-slate-50">
            증명사진·신분증·계약서 사본도 안심할 수 있는 서버 미전송(Zero-Upload) 처리
          </h2>
          <p className="text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base">
            입사지원서에 넣을 정면 증명사진, 연말정산·민원 신청용 가족관계증명서, 사업자등록증, 통장·신분증 스캔본은 민감한 개인정보가 포함될 수 있습니다. 일반적인 무료 온라인 이미지 압축 사이트는 파일을 원격 서버로 업로드해 처리할 수 있지만, 본 도구는 선택한 이미지 파일을 외부 변환 서버에 업로드하지 않고 브라우저에서 읽기·재인코딩·용량 비교·다운로드를 처리하도록 구성했습니다. 제출 전에는 압축 결과의 품질과 이용 중인 기기의 보안 상태를 확인해 주세요.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-950 dark:text-slate-50">
            목표 용량을 정확히 맞추는 4단계 사용 방법
          </h2>
          <ol className="list-decimal space-y-2.5 rounded-lg border border-slate-200 bg-slate-50 py-5 pl-9 pr-5 text-sm leading-7 text-slate-800 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200">
            <li>
              <strong>원본 이미지 선택:</strong> 파일 선택 영역을 클릭하거나 용량을 줄일 JPG, PNG, WebP 파일을 마우스로 끌어다 놓습니다.
            </li>
            <li>
              <strong>출력 포맷 지정:</strong> 채용 사이트·관공서 제출용이라면 호환성이 가장 높은 <strong>JPEG</strong>를, 웹사이트·블로그 로딩 속도 개선이나 투명 배경 유지 압축이 목적이라면 <strong>WebP</strong>를 선택합니다.
            </li>
            <li>
              <strong>화질(Quality) 슬라이더 조절:</strong> 기본값인 <strong>0.8</strong>을 기준으로 결과 파일의 용량과 선명도를 확인합니다. 원본 이미지의 내용과 포맷에 따라 결과가 달라질 수 있으므로 100KB 이하가 필요하면 0.6~0.7 등으로 조정해 직접 확인합니다.
            </li>
            <li>
              <strong>전후 용량 비교 및 다운로드:</strong> &ldquo;압축 시작&rdquo; 버튼을 눌러 원본 용량 대비 결과 용량과 감소율(%)을 실시간으로 확인한 뒤 원하는 파일명 옵션(원본 파일명 유지 또는 `-compressed` 추가)으로 즉시 저장합니다.
            </li>
          </ol>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-950 dark:text-slate-50">
            제출처 및 실무 목적별 추천 포맷·화질 세팅표
          </h2>
          <ResponsiveDataTable
            caption="실무 용도별 최적 출력 포맷, 화질(Quality) 및 기대 용량 변화"
            headers={['실무 활용 목적', '권장 출력 포맷', '권장 화질', '일반적인 용량 변화', '핵심 체크 포인트']}
            rows={[
              ['취업 포털·자격증 증명사진', 'JPEG', '0.6 ~ 0.8', '3MB → 80 ~ 220KB', '대부분 JPG 확장자만 허용'],
              ['정부24·홈택스 민원 스캔 서류', 'JPEG', '0.7 ~ 0.8', '6MB → 450 ~ 800KB', '작은 숫자 가독성을 위해 0.6 이상 유지'],
              ['PPT·워드·엑셀 보고서 첨부 사진', 'JPEG', '0.7 ~ 0.8', '8MB → 500 ~ 900KB', '문서 전체 용량 폭증 및 멈춤 방지'],
              ['블로그·쇼핑몰 상세페이지', 'WebP', '0.8', '4MB → 120 ~ 300KB', '모바일 페이지 로딩 속도(LCP) 대폭 개선'],
              ['투명 배경 로고·아이콘 경량화', 'WebP', '0.8 ~ 0.9', '1MB → 40 ~ 110KB', '알파 투명 채널을 유지한 채 고효율 압축'],
            ]}
          />
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-950 dark:text-slate-50">대표적인 문제 해결 사례</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/60">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">1. 사진관 고해상도 증명사진 100KB 제한 통과</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                어학시험·국가자격증 접수 마감 직전 4MB짜리 사진관 원본이 업로드되지 않을 때, JPEG + 화질 0.6~0.7 설정만으로 얼굴 깨짐 없이 90KB대 파일을 5초 만에 만들 수 있습니다.
              </p>
              <Link
                to="/guides/resume-photo-size-limit-compression"
                className="mt-3 inline-block text-xs font-bold text-blue-700 hover:underline dark:text-blue-400"
              >
                증명사진 100KB·300KB 용량 제한 맞춤 가이드 →
              </Link>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/60">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">2. PNG 디자인 시안·캡처본의 비대한 용량 다이어트</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                화면 캡처나 웹 디자인 툴에서 무손실 PNG로 저장된 5MB짜리 발표 자료 이미지를 JPEG 또는 WebP 0.8로 변환해 사내 메신저와 이메일 첨부 제한을 가볍게 해결합니다.
              </p>
              <Link
                to="/guides/why-png-size-increases-and-alpha-white-fill"
                className="mt-3 inline-block text-xs font-bold text-blue-700 hover:underline dark:text-blue-400"
              >
                PNG 용량 증가 원인과 투명 배경 흰색 보정 원리 →
              </Link>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/60">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">3. 현장 점검 사진 수십 장이 들어가는 엑셀·PPT 최적화</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                스마트폰 1,200만 화소 원본 사진을 보고서에 넣기 전 일괄 500KB 이하로 줄여 두면 보고서 열기·저장 속도와 이메일 발송 성공률이 비약적으로 향상됩니다.
              </p>
              <Link
                to="/guides/smartphone-heic-high-res-photo-diet"
                className="mt-3 inline-block text-xs font-bold text-blue-700 hover:underline dark:text-blue-400"
              >
                보고서용 고화소 사진 500KB 이하 경량화 기준 →
              </Link>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/60">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">4. 보험 청구·행정 민원 모바일 촬영 서류 제출</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                스마트폰으로 촬영한 영수증·진단서·사업자등록증을 외부 서버 유출 걱정 없이 기기 안에서 즉시 1MB 미만 JPG로 압축해 모바일 민원 창구에 바로 제출할 수 있습니다.
              </p>
              <Link
                to="/guides/government-portal-scan-image-size-fix"
                className="mt-3 inline-block text-xs font-bold text-blue-700 hover:underline dark:text-blue-400"
              >
                정부24·홈택스 민원 스캔 서류 용량 압축 가이드 →
              </Link>
            </div>
          </div>
        </section>

        <section aria-labelledby="compress-related-guides" className="space-y-4 border-t border-slate-200 pt-6 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="compress-related-guides" className="text-xl font-bold text-slate-950 dark:text-slate-50">
              이미지 압축·포맷 변환 심층 실무 가이드 ({relatedGuides.length}편)
            </h2>
            <Link to="/guides" className="text-xs font-bold text-blue-700 hover:underline dark:text-blue-400">
              전체 가이드 보기 →
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {relatedGuides.map((guide) => (
              <Link
                key={guide.slug}
                to={`/guides/${guide.slug}`}
                className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 transition hover:border-blue-400 hover:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-blue-400 dark:hover:bg-slate-800"
              >
                <span className="block text-sm font-bold text-slate-900 dark:text-slate-100">{guide.title}</span>
                <span className="mt-1 block line-clamp-2 text-xs leading-5 text-slate-600 dark:text-slate-300">{guide.summary}</span>
              </Link>
            ))}
          </div>
        </section>
      </article>

      <ToolFaqSection
        idPrefix="image-compress"
        title="로컬 이미지 압축·변환 자주 묻는 질문 (FAQ)"
        faqs={IMAGE_COMPRESS_FAQS}
      />
    </div>
  );
}
