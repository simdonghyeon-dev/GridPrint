import ResponsiveDataTable from '../components/ResponsiveDataTable';
import ToolFaqSection from '../components/ToolFaqSection';
import { getGuidesByTool } from '../content/guides';
import { SIGNATURE_MAKER_FAQS } from '../content/toolFaqs';
import { Link } from '../router';
import SignatureTool from '../SignatureTool';

export default function SignatureMakerPage() {
  const relatedGuides = getGuidesByTool('/signature-maker');

  return (
    <div className="space-y-8">
      <div className="rounded-xl border border-slate-200 bg-white px-5 py-5 shadow-sm sm:px-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-950 dark:text-slate-50">투명 배경 전자서명·도장 PNG 생성기</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              이름을 입력해 서명·인감 도장 이미지를 자동 생성하거나 직접 서명을 그려 200×200px 투명 PNG로 다운로드하세요.
            </p>
          </div>
          <Link
            to="/guides/transparent-signature-stamp-for-office-docs"
            className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:border-blue-400 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-blue-400 dark:hover:text-blue-300"
          >
            한글·엑셀·워드에 도장 깔끔하게 넣는 법 →
          </Link>
        </div>
      </div>

      <SignatureTool />

      <article className="space-y-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 dark:border-slate-800 dark:bg-slate-900">
        <section className="space-y-3">
          <h2 className="text-2xl font-extrabold text-slate-950 dark:text-slate-50">
            투명 전자서명·도장 생성기의 작동 원리와 문서 날인 품질
          </h2>
          <p className="text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base">
            비대면 전자결재와 이메일 견적·계약 업무가 일상화되면서 한글(HWP), 엑셀(Excel), 워드(Word), PDF 문서의 서명란에 전자도장이나 자필 사인 이미지를 삽입해야 할 일이 매우 많아졌습니다. 그러나 종이에 실물 도장을 찍어 스마트폰으로 촬영한 사진은 배경에 회색빛 그림자가 남아 있어, 문서에 올리는 순간 결재란의 표 테두리와 &ldquo;(인)&rdquo; 글자를 하얗거나 어둡게 가려 버리는 문제가 발생합니다.
          </p>
          <p className="text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base">
            NeatKitHub 전자서명·도장 생성기는 처음부터 배경 픽셀의 알파값이 완전히 비어 있는(RGBA 투명도 100%) 가상 캔버스 위에 글자 획과 인주 테두리만 정밀하게 렌더링하여 PNG 파일로 추출합니다. 이름 기반 자동 생성 모드는 200 × 200px 정사각 규격 안에 흘림체·명조체·고딕체·필기체 서명 4종과 사각·정사각·타원·원형 붉은 인장(#D20B26) 4종을 즉시 그려 주며, 직접 서명 모드는 기기의 고해상도 픽셀 밀도(`window.devicePixelRatio`)를 반영한 포인터 좌표 보간으로 마우스는 물론 스마트폰·태블릿 스타일러스 펜에서도 매끄러운 곡선 필적을 구현합니다.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-950 dark:text-slate-50">
            성명과 자필 서명 데이터를 서버에 남기지 않는 철저한 로컬 보안
          </h2>
          <p className="text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base">
            개인의 실명과 자필 서명 필적, 직인 이미지는 위조·도용을 막기 위해 각별한 보안이 요구되는 정보입니다. 회원가입을 요구하거나 서버에서 도장 이미지를 합성해 내려주는 외부 서비스와 달리, 본 도구는 입력한 텍스트와 마우스·터치 스트로크 좌표를 외부 네트워크로 일절 전송하지 않습니다. 모든 이미지 합성과 PNG 변환은 사용자 기기의 웹 브라우저 내부에서만 이루어지며, 브라우저 탭을 닫거나 새로고침하는 즉시 메모리에서 완전히 소멸됩니다.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-950 dark:text-slate-50">
            3가지 생성 모드별 단계별 사용 가이드
          </h2>
          <ol className="list-decimal space-y-2.5 rounded-lg border border-slate-200 bg-slate-50 py-5 pl-9 pr-5 text-sm leading-7 text-slate-800 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200">
            <li>
              <strong>제작 방식 탭 선택:</strong> 텍스트 입력만으로 필기 서명을 만들려면 <strong>서명 만들기</strong>, 전통 붉은 인장 이미지를 만들려면 <strong>도장 만들기</strong>, 손글씨 사인을 그리려면 <strong>직접 서명</strong> 탭을 누릅니다.
            </li>
            <li>
              <strong>이름 입력 및 4종 스타일 비교 (자동 모드):</strong> 이름(최대 14자)을 입력하고 &ldquo;만들기&rdquo;를 누르면 4가지 서체 또는 테두리 디자인이 즉시 생성됩니다. 도장 모드에서는 한국 인장 관례에 따라 성명 뒤에 자동으로 &ldquo;인&rdquo; 자를 보완해 안정적인 2줄(또는 정사각 1열) 구도로 배치합니다. (
              <Link
                to="/guides/korean-seal-two-row-layout-etiquette"
                className="font-semibold text-blue-700 underline hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
              >
                인(印) 자 2줄 배치 관례와 도장 테두리별 용도 보기
              </Link>
              )
            </li>
            <li>
              <strong>펜 색상·굵기 조절 후 필기 (직접 서명 모드):</strong> 기본 차콜 블랙이나 영문 계약서용 네이비 블루 등 원하는 펜 색상과 굵기(3~5px 권장)를 고른 뒤 캔버스에 마우스나 손가락·터치펜으로 사인을 그립니다. 마음에 들지 않으면 &ldquo;전체 지우기&rdquo;로 언제든 다시 그릴 수 있습니다.
            </li>
            <li>
              <strong>투명 PNG 다운로드 및 문서 배치:</strong> &ldquo;PNG 다운로드&rdquo;를 눌러 저장한 뒤 한글·워드에서는 이미지 배치 속성을 &ldquo;글 앞으로(텍스트 앞)&rdquo;로 지정해 성명이나 &ldquo;(인)&rdquo; 글자 위에 자연스럽게 포개어 얹습니다.
            </li>
          </ol>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-950 dark:text-slate-50">
            문서 편집 프로그램별 표 밀림 없는 투명 도장·서명 삽입 기준표
          </h2>
          <ResponsiveDataTable
            caption="주요 오피스 및 PDF 프로그램별 투명 PNG 삽입 위치와 필수 줄바꿈 옵션"
            headers={['대상 프로그램', '삽입 경로', '필수 레이아웃 옵션', '권장 크기 조정', '최종 배포 권장 형식']}
            rows={[
              ['한컴오피스 한글 (HWP)', '입력 → 그림 (Ctrl+N, I)', '글자처럼 취급 해제 + "글 앞으로"', '14 × 14 mm ~ 18 × 18 mm', 'PDF로 저장하기 배포'],
              ['Microsoft Excel', '삽입 → 그림 → 셀 위에 배치', '개체 속성: "위치만 변함" 체크', '1.5 × 1.5 cm ~ 1.8 × 1.8 cm', '다른 이름으로 저장 → PDF'],
              ['Microsoft Word', '삽입 → 그림 → 이 디바이스', '텍스트 줄 바꿈: "텍스트 앞"', '1.6 × 1.6 cm ~ 2.2 × 2.2 cm', '내보내기 → PDF/XPS 문서'],
              ['Adobe Acrobat Reader', '채우기 및 서명(Fill & Sign)', '서명 추가 → 이미지 불러오기', '서명란 밑줄 높이에 맞춤', '서명된 사본 PDF 저장'],
            ]}
          />
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-950 dark:text-slate-50">업무 현장별 활용 사례</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/60">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">1. 엑셀 견적서·거래명세서·영수증 즉시 발행</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                매번 문서를 종이로 뽑아 도장을 찍고 다시 스캔할 필요 없이, 엑셀 양식의 공급자 성명 옆에 원형·사각 투명 도장을 고정해 두고 10초 만에 깔끔한 PDF 견적서를 발송할 수 있습니다.
              </p>
              <Link
                to="/guides/excel-estimate-invoice-stamp-placement"
                className="mt-3 inline-block text-xs font-bold text-blue-700 hover:underline dark:text-blue-400"
              >
                엑셀 견적서·거래명세서 (인) 칸 투명 도장 고정법 →
              </Link>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/60">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">2. 사내 기안문·품의서·업무일지 전자결재</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                한글(HWP)이나 그룹웨어 결재란에 타원형 막도장 또는 깔끔한 필기체 서명 PNG를 등록해 두면 재택·외근 중에도 막힘없이 결재 서류를 처리할 수 있습니다.
              </p>
              <Link
                to="/guides/hwp-approval-box-stamp-behind-text"
                className="mt-3 inline-block text-xs font-bold text-blue-700 hover:underline dark:text-blue-400"
              >
                한글(HWP) 결재란 표 밀림 없는 전자직인 설정법 →
              </Link>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/60">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">3. 해외 거래처 영문 계약서(NDA) 및 동의서 서명</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                스마트폰이나 태블릿에서 &ldquo;직접 서명&rdquo; 탭을 열어 네이비·블랙 펜으로 자필 영문 사인을 그려 넣으면 글로벌 비즈니스 표준에 부합하는 자연스러운 전자서명이 완성됩니다.
              </p>
              <Link
                to="/guides/word-pdf-contract-handwritten-signature"
                className="mt-3 inline-block text-xs font-bold text-blue-700 hover:underline dark:text-blue-400"
              >
                MS 워드·PDF 영문 계약서 자필 전자서명 삽입 가이드 →
              </Link>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/60">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">4. 동호회·학원·소규모 모임 수료증 및 확인서</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                상장, 교육 이수 확인증, 회비 정산 보고서 하단에 사각 도장 스타일을 배치하여 문서의 공식성과 시각적 신뢰도를 손쉽게 높일 수 있습니다.
              </p>
              <Link
                to="/guides/transparent-signature-stamp-for-office-docs"
                className="mt-3 inline-block text-xs font-bold text-blue-700 hover:underline dark:text-blue-400"
              >
                한글·엑셀·워드 투명 서명·도장 표준 삽입 절차 →
              </Link>
            </div>
          </div>
        </section>

        <section aria-labelledby="signature-related-guides" className="space-y-4 border-t border-slate-200 pt-6 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="signature-related-guides" className="text-xl font-bold text-slate-950 dark:text-slate-50">
              전자서명·도장 심층 실무 가이드 ({relatedGuides.length}편)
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
        idPrefix="signature-maker"
        title="투명 전자서명·도장 생성 자주 묻는 질문 (FAQ)"
        faqs={SIGNATURE_MAKER_FAQS}
      />
    </div>
  );
}
