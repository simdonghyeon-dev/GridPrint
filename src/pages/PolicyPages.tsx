import { POLICY_NAV_ITEMS, SITE_CONFIG } from '../config/site';
import { getAllGuides } from '../content/guides';
import { Link } from '../router';

function PolicySubNav() {
  return (
    <nav aria-label="정책 및 안내 페이지 이동" className="rounded-xl border border-slate-200 bg-white p-2 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <ul className="flex flex-wrap gap-1.5">
        {POLICY_NAV_ITEMS.map((item) => (
          <li key={item.path}>
            <Link
              to={item.path}
              exact
              className="inline-flex items-center rounded-lg border border-transparent px-3.5 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 transition hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:text-slate-100 aria-[current=page]:border-blue-600 aria-[current=page]:bg-blue-600 aria-[current=page]:text-white"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PolicySubNav />

      <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
          <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
            서버 파일 저장 없음 · 투명한 쿠키 정책
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-slate-950 dark:text-slate-50 sm:text-3xl">개인정보처리방침</h1>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">시행일 및 최종 개정일: 2026년 12월 14일</p>
        </div>

        <div className="mt-8 space-y-8 text-sm leading-7 text-slate-700 dark:text-slate-300">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">1. 총칙 및 개인정보 보호 원칙</h2>
            <p>
              <strong>{SITE_CONFIG.name}</strong>(이하 &ldquo;본 사이트&rdquo;, 도메인: {SITE_CONFIG.siteUrl})은 이용자의 프라이버시와 문서 보안을 최우선 가치로 삼습니다. 본 사이트는 별도의 회원가입, 로그인, 본인인증 절차를 두지 않으며, 웹툴 이용 과정에서 이용자의 실명, 주민등록번호, 전화번호, 원본 이미지 파일 등을 운영자의 서버 데이터베이스에 수집하거나 보관하지 않습니다.
            </p>
          </section>

          <section className="space-y-2 rounded-lg border border-blue-200 bg-blue-50/60 p-5 dark:border-blue-800 dark:bg-blue-950/40">
            <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">
              2. 이미지 및 서명 데이터의 브라우저 처리(Client-Side Processing)
            </h2>
            <p>
              본 사이트에서 제공하는 <strong>A4 분할 인쇄 도우미</strong>, <strong>로컬 이미지 압축·변환기</strong>, <strong>증명사진·이력서 사진 규격 자르기</strong>, <strong>투명 배경 전자서명·도장 생성기</strong>의 파일 읽기·이미지 자르기·렌더링·PDF 변환·PNG 생성 작업은 이용자 기기의 웹 브라우저(Client-side HTML5 Canvas API, Blob URL 및 JavaScript 엔진)에서 실행되며, 선택한 이미지 파일을 외부 변환 서버에 업로드하지 않습니다. 또한 <strong>불멍·물멍 낚시</strong> 등 휴식·집중 웹툴 역시 브라우저 내부에서 동작하며 별도의 개인정보를 수집하지 않습니다.
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-6 text-slate-700 dark:text-slate-300">
              <li>이용자가 선택하거나 끌어다 놓은 원본 이미지 파일은 외부 원격 서버로 업로드·전송·저장되지 않습니다.</li>
              <li>전자서명 및 도장 도구에 입력한 성명 텍스트와 마우스·터치 필적 좌표는 서버로 전송되지 않으며, 브라우저 탭을 닫거나 새로고침하는 즉시 기기 메모리에서 소멸됩니다.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">3. 자동 생성·수집될 수 있는 비식별 접속 정보</h2>
            <p>
              정적 웹 호스팅 및 콘텐츠 전송 네트워크(Cloudflare 등) 운영 과정에서 디도스(DDoS) 방어, 비정상 트래픽 차단, 서비스 안정성 유지를 위해 접속 IP 주소, 브라우저 종류 및 OS 버전(User-Agent), 접속 일시, 참조 URL 등의 표준 웹 서버 보안 로그가 인프라 수준에서 자동 처리될 수 있으며, 쿠키를 사용하지 않는 비식별 트래픽 통계(Cloudflare Web Analytics)를 통해 페이지별 조회수와 유입 경로 통계만을 집계합니다. 해당 정보는 특정 개인을 식별하는 용도로 사용되지 않습니다.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">
              4. 쿠키(Cookie) 사용 및 Google 애드센스(Google AdSense) 제3자 광고 안내
            </h2>
            <p>
              본 사이트는 무료 웹 유틸리티 및 실무 가이드 콘텐츠의 지속적인 운영을 위해 <strong>Google 애드센스(Google AdSense)</strong>를 포함한 제3자 광고 서비스를 게재합니다. 이와 관련하여 다음과 같은 쿠키 정책이 적용됩니다.
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>제3자 제공업체의 쿠키 사용:</strong> Google을 포함한 제3자 제공업체(Third-party vendors)는 쿠키(DoubleClick DART 쿠키 등 광고 쿠키)를 사용하여 이용자의 본 사이트 및 다른 웹사이트에 대한 이전 방문 기록을 바탕으로 광고를 게재합니다.
              </li>
              <li>
                <strong>맞춤형 광고 제공:</strong> Google은 광고 쿠키를 사용함으로써 이용자가 본 사이트나 인터넷상의 다른 사이트에 방문한 기록을 토대로 Google 및 파트너의 맞춤형 광고를 이용자에게 제공할 수 있습니다.
              </li>
              <li>
                <strong>맞춤형 광고 해제(Opt-out) 방법:</strong> 이용자는 언제든지{' '}
                <a
                  href="https://adssettings.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-blue-700 underline dark:text-blue-400"
                >
                  Google 광고 설정(adssettings.google.com)
                </a>{' '}
                페이지를 방문하여 개인 맞춤형 광고 게재를 해제할 수 있습니다. 또한{' '}
                <a
                  href="https://www.aboutads.info/choices/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-blue-700 underline dark:text-blue-400"
                >
                  www.aboutads.info
                </a>
                에 접속하면 제3자 광고 제공업체의 맞춤형 광고용 쿠키 사용을 일괄 차단할 수 있습니다.
              </li>
              <li>
                <strong>브라우저 쿠키 거부 설정:</strong> 이용자는 사용 중인 웹 브라우저(Chrome, Edge, Safari, Firefox 등)의 [설정 → 개인정보 보호 및 보안 → 쿠키 및 기타 사이트 데이터] 메뉴에서 쿠키 저장을 거부하거나 저장된 쿠키를 삭제할 수 있습니다. 쿠키 저장을 거부하더라도 본 사이트의 모든 웹툴 기능은 정상적으로 이용할 수 있습니다.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">5. 이메일 문의 시 개인정보 처리</h2>
            <p>
              이용자가 오류 제보나 기능 제안을 위해 운영 이메일로 직접 연락을 취하는 경우, 회신 목적으로 발신자의 이메일 주소와 문의 본문이 이메일 수신함에서 확인됩니다. 해당 내역은 문의 응대 완료 후 관련 법령상 보존 의무가 없는 한 지체 없이 파기하거나 외부에 제3자 제공하지 않습니다.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">6. 외부 웹사이트 링크에 대한 책임</h2>
            <p>
              본 사이트의 안내 페이지나 광고 영역에는 외부 웹사이트로 연결되는 링크가 포함될 수 있습니다. 이용자가 외부 링크를 클릭하여 타 사이트로 이동한 경우 해당 사이트의 자체 개인정보처리방침이 적용되므로 방문 사이트의 정책을 확인하시기 바랍니다.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">7. 개인정보 보호 관련 문의 창구 및 개정 안내</h2>
            <p>
              본 개인정보처리방침에 관한 문의, 의견 제출, 권리 행사 요청은 아래 공식 운영 채널로 연락해 주시기 바랍니다. 법령이나 서비스 정책 변경으로 내용이 수정될 경우 본 페이지를 통해 개정 일자와 함께 즉시 공지합니다.
            </p>
            <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/70 text-xs sm:text-sm">
              <p>
                <strong>운영 주체:</strong> {SITE_CONFIG.name} 운영팀
              </p>
              <p className="mt-1">
                <strong>공식 문의 이메일:</strong>{' '}
                <a href={`mailto:${SITE_CONFIG.contactEmail}`} className="font-bold text-blue-700 underline dark:text-blue-400">
                  {SITE_CONFIG.contactEmail}
                </a>
              </p>
            </div>
          </section>
        </div>
      </article>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PolicySubNav />

      <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
          <h1 className="text-2xl font-extrabold text-slate-950 dark:text-slate-50 sm:text-3xl">이용약관</h1>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">시행일: 2026년 12월 14일</p>
        </div>

        <div className="mt-8 space-y-7 text-sm leading-7 text-slate-700 dark:text-slate-300">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">제1조 (목적)</h2>
            <p>
              본 약관은 <strong>{SITE_CONFIG.name}</strong>({SITE_CONFIG.siteUrl}, 이하 &ldquo;본 사이트&rdquo;)이 제공하는 웹 기반 문서·인쇄·이미지 유틸리티 도구 및 실무 가이드 콘텐츠(이하 &ldquo;서비스&rdquo;)의 이용 조건, 권리·의무 및 면책 사항을 규정함을 목적으로 합니다.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">제2조 (서비스의 구성 및 작동 방식)</h2>
            <p>
              본 사이트는 회원가입 없이 웹 브라우저에서 무료로 실행할 수 있는 다음 각 호의 클라이언트 로컬 도구와 관련 설명 가이드를 제공합니다.
            </p>
            <ul className="list-disc space-y-1 pl-6">
              <li>A4 분할 인쇄 다중 페이지 PDF 생성 도구 (`/split-print`)</li>
              <li>브라우저 로컬 이미지 용량 압축 및 포맷(JPEG·PNG·WebP) 변환 도구 (`/image-compress`)</li>
              <li>증명사진·이력서 사진 규격 자르기 도구 (`/id-photo-crop`)</li>
              <li>투명 배경 전자서명·도장 PNG 생성 및 직접 서명 도구 (`/signature-maker`)</li>
              <li>휴식·집중을 위한 브라우저 불멍·물멍 낚시 도구 (`/campfire`, `/fishing`)</li>
              <li>문서·인쇄·이미지 문제 해결 실무 가이드 아티클 (`/guides`)</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">제3조 (이용자의 의무 및 불법·위조 사용 금지)</h2>
            <p>이용자는 서비스를 이용함에 있어 다음 각 호의 행위를 하여서는 안 됩니다.</p>
            <ul className="list-disc space-y-1.5 pl-6">
              <li>타인의 성명, 서명, 법인·기관의 직인 및 공인을 권한 없이 무단 생성·위조·도용하여 사문서 또는 공문서에 사용하는 행위</li>
              <li>저작권법 등 관련 법령을 위반하여 권리자의 허락 없이 타인의 저작물을 무단 복제·배포하는 행위</li>
              <li>본 사이트의 정적 코드, 디자인, 실무 가이드 본문을 무단 크롤링·복제하여 상업적으로 재배포하는 행위</li>
              <li>비정상적인 자동화 트래픽을 발생시켜 사이트 및 호스팅 인프라의 안정적 운영을 방해하는 행위</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">제4조 (전자서명·도장 결과물의 법적 효력에 관한 주의사항)</h2>
            <p>
              전자서명·도장 생성 도구가 출력하는 PNG 이미지는 일반 사내 결재, 견적서, 거래명세서, 당사자 간 합의된 전자문서 작성 편의를 돕기 위한 그래픽 이미지입니다. 부동산 등기, 금융 약정, 법원·관공서 제출 서류 등 대한민국 법령 또는 제출 기관의 규정상 실물 등록 인감날인·인감증명서·본인서명사실확인서 또는 공인된 전자서명 인증이 요구되는 문서에서는 사전에 해당 기관의 유효성 기준을 이용자 본인이 직접 확인하여야 합니다.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">제5조 (결과물의 권리 귀속)</h2>
            <p>
              이용자가 본인의 적법한 원본 이미지나 본인의 성명·자필 필적을 입력하여 도구를 통해 변환·생성한 PDF 및 이미지 결과물에 대한 이용 권한은 이용자 본인에게 귀속됩니다. 단, 본 사이트를 구성하는 소프트웨어 소스코드, UI 구성, 독자 작성된 실무 가이드 칼럼의 저작권은 {SITE_CONFIG.name}에 있습니다.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">제6조 (서비스 변경, 광고 게재 및 면책)</h2>
            <ul className="list-disc space-y-1.5 pl-6">
              <li>본 사이트는 무료 서비스 유지를 위해 페이지 내 일부 영역에 Google 애드센스 등 제3자 광고를 게재할 수 있습니다.</li>
              <li>모든 도구는 이용자의 기기 성능, 브라우저 버전 및 프린터 하드웨어 사양에 영향을 받으므로, 대량 인쇄나 중요 서류 제출 전에는 반드시 1부 테스트 출력 및 미리보기 검수를 진행할 것을 권장합니다.</li>
              <li>본 사이트는 무료로 제공되는 서비스의 이용과 관련하여 이용자의 부주의, 프린터 배율 오설정, 불법적 인장 사용 등으로 발생한 직·간접적 손해에 대하여 관련 법령이 허용하는 범위 내에서 책임을 지지 않습니다.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">제7조 (준거법 및 문의)</h2>
            <p>
              본 약관의 해석 및 적용에는 대한민국 법령이 적용되며, 서비스 이용과 관련한 문의는{' '}
              <Link to="/contact" className="font-bold text-blue-700 underline dark:text-blue-400">
                문의하기 페이지
              </Link>{' '}
              또는 공식 이메일(<a href={`mailto:${SITE_CONFIG.contactEmail}`} className="text-blue-700 underline dark:text-blue-400">{SITE_CONFIG.contactEmail}</a>)로 접수하실 수 있습니다.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}

export function AboutPage() {
  const guideCount = getAllGuides().length;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PolicySubNav />

      <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 pb-6 dark:border-slate-800">
          <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-bold dark:bg-blue-950/70 text-blue-800 dark:text-blue-300">
            Client-Side Document &amp; Image Utility Lab
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-slate-950 dark:text-slate-50 sm:text-3xl">
            서비스 소개 — {SITE_CONFIG.name}
          </h1>
          <p className="mt-3 text-base leading-7 text-slate-600 dark:text-slate-300">
            복잡한 프로그램 설치도, 민감한 파일의 외부 서버 업로드도 필요 없는 안전한 브라우저 로컬 문서·인쇄·이미지 웹 유틸리티 연구소입니다.
          </p>
        </div>

        <div className="mt-8 space-y-8 text-sm leading-7 text-slate-700 dark:text-slate-300">
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-950 dark:text-slate-50">왜 {SITE_CONFIG.name}를 만들었나요?</h2>
            <p>
              사무실과 매장, 학교 현장에서 일하다 보면 &ldquo;A4 프린터밖에 없는데 큰 안내 포스터를 뽑아야 할 때&rdquo;, &ldquo;입사지원서 사진이나 민원 스캔본이 100KB·1MB 용량 제한에 걸려 업로드가 안 될 때&rdquo;, &ldquo;견적서·기안문 결재란에 배경이 투명한 도장 이미지를 깔끔하게 얹어야 할 때&rdquo;처럼 작지만 급한 문서 작업 병목을 자주 마주치게 됩니다.
            </p>
            <p>
              하지만 이런 단순 작업을 위해 무거운 유료 그래픽 툴을 설치하거나, 개인정보와 사내 기밀이 담긴 원본 파일을 정체불명의 외부 변환 서버에 업로드하는 것은 보안상 큰 부담이 됩니다. <strong>{SITE_CONFIG.name}</strong>는 현대 웹 브라우저의 표준 그래픽 기술(HTML5 Canvas, Blob API, 로컬 PDF 엔진)만을 활용하여 <strong>&ldquo;내 파일이 내 기기 밖으로 단 1바이트도 나가지 않는 안전한 실무 웹툴&rdquo;</strong>을 누구나 무료로 쓸 수 있도록 구축되었습니다.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-bold text-slate-950 dark:text-slate-50">핵심 운영 원칙 3가지</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-800/60">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Zero-Upload 보안</h3>
                <p className="mt-2 text-xs leading-6 text-slate-600 dark:text-slate-300">
                  증명사진, 신분증·서류 사본, 성명과 자필 서명은 원격 서버로 절대 전송되지 않고 브라우저 메모리 안에서만 처리됩니다.
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-800/60">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">즉각적인 실무 사용성</h3>
                <p className="mt-2 text-xs leading-6 text-slate-600 dark:text-slate-300">
                  회원가입, 워터마크, 일일 횟수 제한, 실행 파일(.exe) 설치 없이 PC·태블릿·스마트폰 브라우저에서 즉시 작동합니다.
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-800/60">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">검증된 실무 가이드</h3>
                <p className="mt-2 text-xs leading-6 text-slate-600 dark:text-slate-300">
                  도구만 던져 두지 않고 프린터 여백 계산부터 한글·엑셀 삽입 옵션까지 {guideCount}편의 심층 문제 해결 가이드를 함께 제공합니다.
                </p>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-950 dark:text-slate-50">제공 중인 웹툴 및 아카이브 바로가기</h2>
            <ul className="space-y-2.5 rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-800/60">
              <li>
                <Link to="/split-print" className="font-bold text-blue-700 hover:underline dark:text-blue-400">
                  1. A4 분할 인쇄 도우미 (/split-print)
                </Link>{' '}
                — 최대 20×20 다중 페이지 분할, 여백·겹침(mm) 정밀 계산 및 드래그 분할선 조정
              </li>
              <li>
                <Link to="/image-compress" className="font-bold text-blue-700 hover:underline dark:text-blue-400">
                  2. 로컬 이미지 용량 압축·변환기 (/image-compress)
                </Link>{' '}
                — 해상도 유지 화질 최적화, JPEG·PNG·WebP 포맷 변환 및 투명 배경 흰색 자동 보정
              </li>
              <li>
                <Link to="/id-photo-crop" className="font-bold text-blue-700 hover:underline dark:text-blue-400">
                  3. 증명사진·이력서 사진 규격 자르기 (/id-photo-crop)
                </Link>{' '}
                — 반명함판(3×4cm)·여권(3.5×4.5cm)·1:1·직접 입력 픽셀 기준 얼굴 가이드선 맞춤 자르기
              </li>
              <li>
                <Link to="/signature-maker" className="font-bold text-blue-700 hover:underline dark:text-blue-400">
                  4. 투명 배경 전자서명·도장 생성기 (/signature-maker)
                </Link>{' '}
                — 성명 기반 서명·인장 8종 자동 제작 및 마우스·터치 직접 서명 200×200px 투명 PNG 출력
              </li>
              <li>
                <Link to="/campfire" className="font-bold text-blue-700 hover:underline dark:text-blue-400">
                  5. 휴식·집중 웹툴 — 불멍 (/campfire)
                </Link>{' '}
                ·{' '}
                <Link to="/fishing" className="font-bold text-blue-700 hover:underline dark:text-blue-400">
                  물멍 낚시 (/fishing)
                </Link>{' '}
                — 배경 전환과 Web Audio 사운드를 지원하는 브라우저 휴식 공간
              </li>
              <li>
                <Link to="/guides" className="font-bold text-blue-700 hover:underline dark:text-blue-400">
                  6. 문서·인쇄·이미지 실무 활용 가이드 (/guides)
                </Link>{' '}
                — 현장에서 바로 참고하는 {guideCount}편의 단계별 트러블슈팅 칼럼
              </li>
            </ul>
          </section>
        </div>
      </article>
    </div>
  );
}

export function ContactPage() {
  const mailSubjects = [
    {
      label: '기능 개선 및 신규 도구 제안',
      href: `mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent(`[${SITE_CONFIG.name}] 기능 개선 및 제안 문의`)}`,
    },
    {
      label: '브라우저 호환성 / 오류 제보',
      href: `mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent(`[${SITE_CONFIG.name}] 오류 및 호환성 제보`)}`,
    },
    {
      label: '정책 · 광고 · 기타 운영 문의',
      href: `mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent(`[${SITE_CONFIG.name}] 운영 및 정책 문의`)}`,
    },
  ] as const;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PolicySubNav />

      <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
          <h1 className="text-2xl font-extrabold text-slate-950 dark:text-slate-50 sm:text-3xl">문의하기</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {SITE_CONFIG.name} 웹툴 이용 중 불편한 점이나 추가되었으면 하는 실무 기능, 정책 관련 문의 사항을 남겨 주세요.
          </p>
        </div>

        <div className="mt-8 space-y-8 text-sm leading-7 text-slate-700 dark:text-slate-300">
          <section className="rounded-xl border border-blue-200 bg-blue-50/60 p-6 dark:border-blue-800 dark:bg-blue-950/40">
            <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">공식 운영 이메일 채널</h2>
            <p className="mt-2 text-lg font-extrabold text-blue-800 dark:text-blue-300">
              <a href={`mailto:${SITE_CONFIG.contactEmail}`} className="underline hover:text-blue-950">
                {SITE_CONFIG.contactEmail}
              </a>
            </p>
            <p className="mt-2 text-xs leading-6 text-slate-600 dark:text-slate-300">
              접수된 이메일은 영업일 기준 통상 1~3일 이내에 확인 후 회신드립니다. 아래 유형별 바로가기 버튼을 누르면 메일 제목 양식이 자동으로 입력됩니다.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {mailSubjects.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="inline-flex items-center rounded-lg border border-blue-300 bg-white px-3.5 py-2 text-xs font-bold dark:border-blue-700 dark:bg-slate-800 text-blue-800 dark:text-blue-300 transition hover:bg-blue-600 hover:text-white"
                >
                  {item.label} ✉
                </a>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-950 dark:text-slate-50">빠른 오류 확인을 위한 제보 가이드</h2>
            <p>
              본 사이트는 이용자의 파일이나 작업 이력을 서버에 수집하지 않기 때문에, 오류를 제보해 주실 때 아래 항목을 간단히 함께 적어 보내주시면 원인을 정확히 재현하고 해결하는 데 큰 도움이 됩니다.
            </p>
            <ul className="list-disc space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 py-4 pl-9 pr-5 dark:border-slate-700 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300">
              <li>사용하신 도구 이름 (분할 인쇄 / 이미지 압축 / 증명사진 자르기 / 전자서명·도장 / 불멍 / 물멍 낚시 중 선택)</li>
              <li>접속 기기 및 운영체제 (예: Windows 11 PC, macOS, iPhone iOS, Galaxy Android)</li>
              <li>사용 브라우저 종류 (예: Chrome, Edge, Safari, 카카오톡 인앱 브라우저 등)</li>
              <li>원본 이미지 포맷 및 대략적인 용량·해상도 (※ 개인정보 보호를 위해 민감한 원본 서류 파일 자체는 메일에 첨부하지 마세요!)</li>
            </ul>
          </section>

          <section className="space-y-2 border-t border-slate-200 pt-6 dark:border-slate-800">
            <h2 className="text-base font-bold text-slate-950 dark:text-slate-50">문의 전 바로 해결할 수 있는 도움말</h2>
            <p className="text-xs leading-6 text-slate-600 dark:text-slate-300">
              프린터 인쇄 배율 오차, PNG 압축 시 용량이 줄지 않는 현상, 한글·엑셀 투명 도장 줄바꿈 설정 등 자주 발생하는 질문은 각 도구 하단 FAQ와{' '}
              <Link to="/guides" className="font-bold text-blue-700 underline dark:text-blue-400">
                실무 활용 가이드 아카이브
              </Link>
              에서 즉시 해결 방법을 확인하실 수 있습니다.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
