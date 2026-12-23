import { SITE_CONFIG } from '../config/site';
import { getFeaturedHomeGuides } from '../content/guides';
import { Link } from '../router';

const TOOL_CARDS = [
  {
    path: '/split-print',
    badge: '인쇄 · PDF',
    title: 'A4 분할 인쇄 도우미',
    description:
      '대형 포스터·안내문·도면 이미지를 일반 가정용·사무용 A4 프린터 여러 장으로 정밀하게 나누어 PDF로 저장합니다.',
    highlights: ['가로·세로 최대 20×20 분할', '재단·풀칠용 여백 및 겹침(mm) 설정', '분할선 마우스 드래그 미세 조정'],
    cta: '분할 인쇄 시작하기',
  },
  {
    path: '/image-compress',
    badge: '용량 · 포맷 변환',
    title: '로컬 이미지 압축·변환기',
    description:
      '입사지원서 사진, 관공서 제출 서류, 블로그 업로드용 이미지의 해상도는 유지하면서 용량과 포맷(JPG·PNG·WebP)을 최적화합니다.',
    highlights: ['0.1~1.0 단계별 화질 조절', 'JPEG · PNG · WebP 즉시 변환', '압축 전후 용량 및 감소율 실시간 비교'],
    cta: '이미지 압축 시작하기',
  },
  {
    path: '/id-photo-crop',
    badge: '증명사진 · 규격',
    title: '증명사진 규격 자르기',
    description:
      '반명함판(3×4cm), 여권·운전면허(3.5×4.5cm), 정사각형 프로필(1:1) 또는 직접 입력한 픽셀 크기에 맞춰 얼굴 위치와 비율을 자릅니다.',
    highlights: ['300/150 DPI 출력 픽셀 자동 계산', '머리끝·눈높이·턱선 얼굴 가이드선', '드래그 이동 · 확대 · 90° 회전'],
    cta: '증명사진 자르기',
  },
  {
    path: '/signature-maker',
    badge: '전자결재 · 계약서',
    title: '투명 전자서명·도장 만들기',
    description:
      '이름 입력만으로 4종 서명·인감 도장 스타일을 자동 생성하거나 마우스·터치로 직접 서명해 배경이 투명한 PNG로 저장합니다.',
    highlights: ['200×200px 알파 채널 투명 PNG', '사각·원형·타원 인감 도장 자동 배치', '마우스·모바일 터치 직접 서명 지원'],
    cta: '서명·도장 만들기',
  },
] as const;

export default function HomePage() {
  const guides = getFeaturedHomeGuides();

  return (
    <div className="space-y-10">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 dark:border-slate-800 dark:bg-slate-900">
        <p className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold text-blue-800 dark:border-blue-800 dark:bg-blue-950/70 dark:text-blue-300">
          브라우저에서 처리하는 무설치 무료 웹툴
        </p>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-4xl dark:text-slate-50">
          서버 업로드 없이 브라우저에서 바로 쓰는 문서·인쇄·이미지 도구함
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 sm:text-base dark:text-slate-300">
          {SITE_CONFIG.name}는 직장인·자영업자·학생이 자주 겪는 A4 대형 포스터 분할 인쇄, 첨부파일 이미지 용량 초과 해결, 한글·엑셀·워드용 투명 전자도장 생성을 돕는 실무 웹 유틸리티 포털입니다. 선택한 파일의 변환 작업은 사용자의 브라우저에서 처리되며, 이미지 파일 자체를 외부 서버에 업로드하지 않습니다.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/split-print"
            className="inline-flex items-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
          >
            A4 분할 인쇄 바로가기
          </Link>
          <Link
            to="/image-compress"
            className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            이미지 용량 줄이기
          </Link>
          <Link
            to="/signature-maker"
            className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            투명 전자서명·도장 만들기
          </Link>
        </div>
      </section>

      <section aria-labelledby="tools-heading" className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 id="tools-heading" className="text-xl font-bold text-slate-950 sm:text-2xl dark:text-slate-50">
              핵심 실무 웹툴 4종
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              프로그램 설치나 회원가입 없이 필요한 도구를 선택해 즉시 작업하세요.
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {TOOL_CARDS.map((card) => (
            <article
              key={card.path}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500"
            >
              <div>
                <span className="inline-block rounded-md bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {card.badge}
                </span>
                <h3 className="mt-3 text-lg font-bold text-slate-950 dark:text-slate-50">
                  <Link to={card.path} className="hover:text-blue-700 dark:hover:text-blue-400">
                    {card.title}
                  </Link>
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{card.description}</p>
                <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
                  {card.highlights.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6">
                <Link
                  to={card.path}
                  className="inline-flex w-full items-center justify-center rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  {card.cta}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="security-heading" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <h2 id="security-heading" className="text-xl font-bold text-slate-950 dark:text-slate-50">
          민감한 업무 문서도 안심하고 처리하는 클라이언트 로컬 아키텍처
        </h2>
        <div className="mt-5 grid gap-6 md:grid-cols-3">
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/60">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">1. 이미지 파일은 브라우저에서 처리</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              HTML5 Canvas API와 브라우저용 PDF 생성 기능을 사용하여 선택한 증명사진, 공고문, 서명·직인 이미지 파일을 외부 변환 서버에 업로드하지 않고 처리합니다.
            </p>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/60">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">2. 설치·가입·워터마크 없음</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              관공서나 사내 PC처럼 외부 실행 파일(.exe) 설치가 제한된 환경에서도 웹 브라우저만 있으면 워터마크 없이 즉시 결과물을 다운로드할 수 있습니다.
            </p>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/60">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">3. 모바일·태블릿·PC에서 사용</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              데스크톱 마우스 드래그와 모바일 터치 입력을 지원합니다. 브라우저와 기기에 따라 일부 동작이나 표시가 달라질 수 있습니다.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="guides-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="guides-heading" className="text-xl font-bold text-slate-950 sm:text-2xl dark:text-slate-50">
              문서·인쇄·이미지 실무 활용 가이드
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              현장에서 바로 써먹는 출력 노하우와 문서 작업 문제 해결 가이드를 확인해 보세요.
            </p>
          </div>
          <Link to="/guides" className="text-sm font-bold text-blue-700 hover:underline dark:text-blue-400">
            전체 가이드 보기 →
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {guides.map((guide) => (
            <article
              key={guide.slug}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500"
            >
              <div>
                <span className="inline-block rounded bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-800 dark:bg-blue-950/70 dark:text-blue-300">
                  {guide.category}
                </span>
                <h3 className="mt-2.5 text-base font-bold leading-snug text-slate-950 dark:text-slate-100">
                  <Link to={`/guides/${guide.slug}`} className="hover:text-blue-700 dark:hover:text-blue-400">
                    {guide.title}
                  </Link>
                </h3>
                <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-400">{guide.summary}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <span>읽는 시간 약 {guide.readingMinutes}분</span>
                <Link
                  to={`/guides/${guide.slug}`}
                  aria-label={`자세히 읽기: ${guide.title}`}
                  className="font-bold text-blue-700 hover:underline dark:text-blue-400"
                >
                  자세히 읽기
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
