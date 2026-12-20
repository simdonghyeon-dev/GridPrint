import ImageDropzone from '../components/ImageDropzone';
import type { ImageSelection } from '../components/ImageDropzone';
import ResponsiveDataTable from '../components/ResponsiveDataTable';
import ToolFaqSection from '../components/ToolFaqSection';
import { getGuidesByTool } from '../content/guides';
import { SPLIT_PRINT_FAQS } from '../content/toolFaqs';
import PrintTool from '../PrintTool';
import { Link } from '../router';

type SplitPrintPageProps = {
  selection: ImageSelection | null;
  error: string;
  onSelectFile: (file?: File) => void;
};

export default function SplitPrintPage({ selection, error, onSelectFile }: SplitPrintPageProps) {
  const relatedGuides = getGuidesByTool('/split-print');

  return (
    <div className="space-y-8">
      <div className="rounded-xl border border-slate-200 bg-white px-5 py-5 shadow-sm sm:px-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-950 dark:text-slate-50">A4 분할 인쇄 도우미</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              큰 포스터·도면·안내문 이미지를 A4 여러 장으로 정밀하게 나누어 인쇄용 PDF로 다운로드하세요.
            </p>
          </div>
          <Link
            to="/image-compress"
            className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:border-blue-400 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-blue-400 dark:hover:text-blue-300"
          >
            원본 용량이 너무 크다면? 이미지 압축 도구 →
          </Link>
        </div>
      </div>

      <ImageDropzone selection={selection} error={error} onSelectFile={onSelectFile} />

      <PrintTool imageUrl={selection?.url ?? null} imageName={selection?.file.name ?? ''} />

      <article className="space-y-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 dark:border-slate-800 dark:bg-slate-900">
        <section className="space-y-3">
          <h2 className="text-2xl font-extrabold text-slate-950 dark:text-slate-50">
            A4 분할 인쇄 도우미 작동 원리와 정밀 출력 가이드
          </h2>
          <p className="text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base">
            가정이나 일반 사무실에 비치된 복합기는 대부분 국제 표준 A4(210 × 297mm) 규격까지만 급지를 지원합니다. 하지만 매장 오픈 홍보물, 학교·학원 게시판 벽보, 세미나 안내 포스터, 건축·인테리어 평면도처럼 멀리서도 한눈에 들어와야 하는 자료는 A3, A2, A1 이상의 대형 면적이 필요합니다. NeatKitHub A4 분할 인쇄 도우미는 고가의 대형 플로터나 외부 인쇄소 발주 없이도 보유 중인 일반 프린터만으로 대형 출력물을 오차 없이 제작할 수 있도록 설계된 웹 기반 타일링(Tiling) PDF 생성 도구입니다.
          </p>
          <p className="text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base">
            단순히 이미지를 바둑판처럼 잘라 주는 구형 프로그램과 달리, 실제 프린터 롤러가 종이를 잡기 위해 남겨 두는 물리적 비인쇄 여백(Margin), 조립 순서를 헷갈리지 않게 해 주는 하단 페이지 번호 영역(10mm), 그리고 풀이나 양면테이프로 종이를 포개어 붙일 때 흰 틈이 벌어지지 않도록 경계 이미지를 양쪽 페이지에 중복 인쇄하는 겹침 영역(Overlap)을 밀리미터(mm) 단위로 동시에 계산합니다.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-950 dark:text-slate-50">
            원본 이미지를 외부 변환 서버에 업로드하지 않는 브라우저 처리
          </h2>
          <p className="text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base">
            사내 조직도, 미공개 신제품 행사 시안, 설계 도면, 학급 원아 사진이 담긴 포스터는 외부 무료 PDF 변환 서버에 업로드하기 전에 보안 규정을 확인해야 합니다. 본 도구는 사용자가 선택한 원본 이미지를 외부 변환 서버에 업로드하지 않고, 현재 실행 중인 웹 브라우저의 HTML5 Canvas와 jsPDF를 이용해 분할 PDF를 생성합니다. 브라우저가 필요한 파일과 스크립트를 정상적으로 불러온 뒤에도 실제 환경에 따라 동작이 달라질 수 있으므로 중요한 문서는 결과를 확인한 후 사용해 주세요.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-950 dark:text-slate-50">
            초보자도 한 번에 성공하는 5단계 분할 출력 및 조립 순서
          </h2>
          <ol className="list-decimal space-y-2.5 rounded-lg border border-slate-200 bg-slate-50 py-5 pl-9 pr-5 text-sm leading-7 text-slate-800 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200">
            <li>
              <strong>고해상도 원본 이미지 불러오기:</strong> 상단 파일 선택 상자를 클릭하거나 JPG·PNG·WebP 이미지를 끌어다 놓습니다. 2×2(4장) 이상 출력 시 가로·세로 1,800px 이상의 선명한 원본을 권장합니다.
            </li>
            <li>
              <strong>분할 매수 및 용지 방향 결정:</strong> 완성하려는 포스터 비례에 맞춰 가로·세로 분할 수(각 1~20)와 A4 세로 또는 가로 방향을 선택합니다. 미리보기 프레임이 실제 완성 포스터의 종횡비에 맞춰 즉시 변형됩니다.
            </li>
            <li>
              <strong>여백과 겹침 영역(Overlap) 지정:</strong> 일반 프린터의 가장자리 잘림을 막기 위해 여백은 5mm(또는 10mm), 이어 붙일 풀칠 여유분인 겹침 영역은 5mm~10mm로 설정하는 것이 가장 실패가 적습니다.
            </li>
            <li>
              <strong>파란 분할선 드래그로 경계 미세 조정:</strong> 인물 사진의 눈·코·입이나 핵심 제목 글자, QR코드 한가운데를 절단선이 가로지른다면 미리보기 화면의 파란 분할선 핸들을 마우스나 터치로 드래그해 안전한 여백 구간으로 옮겨 줍니다. (
              <Link
                to="/guides/prevent-face-text-cut-split-line"
                className="font-semibold text-blue-700 underline hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
              >
                비균등 분할선 조정 노하우 보기
              </Link>
              )
            </li>
            <li>
              <strong>100% 실제 크기로 인쇄 후 조립:</strong> 생성된 다중 페이지 PDF를 다운로드한 뒤 인쇄 창에서 배율을 반드시 &ldquo;실제 크기(100%)&rdquo;로 맞춰 출력하고, 페이지 하단 번호(1/4, 2/4...) 순서대로 배열해 한쪽 흰 여백만 재단하여 겹침 그림 위에 맞춰 부착합니다. (
              <Link
                to="/guides/pdf-print-actual-size-vs-fit-page"
                className="font-semibold text-blue-700 underline hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
              >
                크롬·엣지·아크로뱃 100% 실제 크기 설정법
              </Link>
              )
            </li>
          </ol>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-950 dark:text-slate-50">
            목적별 추천 분할 매수 및 예상 완성 크기 기준표
          </h2>
          <p className="text-sm leading-7 text-slate-700 dark:text-slate-300">
            A4 세로 방향, 여백 5mm, 겹침 5mm 설정(페이지당 유효 이미지 200 × 277mm)을 기준으로 자주 쓰이는 분할 구성과 실제 완성 치수는 아래와 같습니다.
          </p>
          <ResponsiveDataTable
            caption="분할 구성별 총 출력 장수, 예상 완성 규격 및 권장 활용처"
            headers={['분할 구성', '출력 장수', '예상 완성 크기', '대응 규격', '대표 실무 활용 사례']}
            rows={[
              ['가로 2 × 세로 1 (A4 가로)', '2장', '약 569 × 190 mm', '와이드 배너', '진열대 가격표, 출입문 영업시간 안내'],
              ['가로 1 × 세로 2 (A4 세로)', '2장', '약 200 × 549 mm', '세로 하프 배너', '기둥 부착 안내문, 세로형 메뉴 보드'],
              ['가로 2 × 세로 2', '4장', '약 395 × 549 mm', 'A2 포스터 급', '사내 공지 게시판, 학원·매장 이벤트 포스터'],
              ['가로 3 × 세로 2', '6장', '약 590 × 549 mm', '중대형 상황판', '회의실 프로젝트 일정표, 현장 평면도'],
              ['가로 3 × 세로 3', '9장', '약 590 × 821 mm', 'A1 포스터 급', '행사장 환영 보드, 교실 환경미화 대형 벽보'],
              ['가로 4 × 세로 4', '16장', '약 785 × 1,093 mm', 'B0 초대형 벽보', '박람회 부스 백월, 대형 안전 수칙 현수막'],
            ]}
          />
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-950 dark:text-slate-50">현장별 실무 활용 시나리오</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/60">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">1. 카페·음식점·소매점 당일 POP 제작</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                신메뉴 출시나 임시 휴무 안내가 필요할 때 인쇄소 배송을 기다릴 필요 없이 미리캔버스·캔바 이미지를 2×2로 분할 출력하고 A4 코팅기로 코팅해 당일 매장에 게시할 수 있습니다.
              </p>
              <Link
                to="/guides/store-pop-menu-banner-diy-coating"
                className="mt-3 inline-block text-xs font-bold text-blue-700 hover:underline dark:text-blue-400"
              >
                매장 POP·현수막 배너 분할 출력 및 코팅 제작법 →
              </Link>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/60">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">2. 학교·유치원·학원 게시판 및 행사 보드</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                학급 규칙표, 발표회 배경 타이틀, 진로 안내 포스터를 3×2 또는 3×3으로 출력한 뒤 우드락 보드 위에 부착하면 비용 부담 없이 깔끔한 대형 교구를 완성할 수 있습니다.
              </p>
              <Link
                to="/guides/a4-poster-split-printing-basics"
                className="mt-3 inline-block text-xs font-bold text-blue-700 hover:underline dark:text-blue-400"
              >
                여백 오차 없는 대형 포스터 분할 인쇄 기초 가이드 →
              </Link>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/60">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">3. 인테리어·건설 현장 도면 및 배선도 검토</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                A4 1장에 축소하면 치수 숫자가 보이지 않는 정밀 평면도와 시스템 아키텍처 다이어그램을 4~6장으로 분할 출력하여 현장 미팅에서 선명하게 검토할 수 있습니다.
              </p>
              <Link
                to="/guides/blueprint-cad-floorplan-a4-tiling"
                className="mt-3 inline-block text-xs font-bold text-blue-700 hover:underline dark:text-blue-400"
              >
                대형 도면·평면도 A4 타일 번호 맞춤 출력 팁 →
              </Link>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/60">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">4. 목공·재봉·공예 실물 크기(1:1) 도안 본뜨기</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                가죽 공예, 의류 패턴, 목공 타공 위치 도안 이미지를 원하는 실측 밀리미터 비율에 맞춰 분할 인쇄한 뒤 이어 붙이면 정확한 실물 본뜨기 작업지로 활용할 수 있습니다.
              </p>
              <Link
                to="/guides/a4-to-a3-a2-a1-size-calculation"
                className="mt-3 inline-block text-xs font-bold text-blue-700 hover:underline dark:text-blue-400"
              >
                A4 분할 매수별 실제 완성 치수(mm) 계산표 →
              </Link>
            </div>
          </div>
        </section>

        <section aria-labelledby="split-related-guides" className="space-y-4 border-t border-slate-200 pt-6 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="split-related-guides" className="text-xl font-bold text-slate-950 dark:text-slate-50">
              분할 인쇄 심층 실무 가이드 ({relatedGuides.length}편)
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
        idPrefix="split-print"
        title="A4 분할 인쇄 자주 묻는 질문 (FAQ)"
        faqs={SPLIT_PRINT_FAQS}
      />
    </div>
  );
}
