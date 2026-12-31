import { SITE_CONFIG } from '../config/site';
import { getGuideBySlug } from '../content/guides';
import { CAMPFIRE_FAQS, FISHING_FAQS, ID_PHOTO_CROP_FAQS, IMAGE_COMPRESS_FAQS, SIGNATURE_MAKER_FAQS, SPLIT_PRINT_FAQS } from '../content/toolFaqs';
import type { FaqItem } from '../content/toolFaqs';
import { normalizePath } from '../router';

export type RouteSeoData = {
  title: string;
  description: string;
  canonicalUrl: string;
  ogType: 'website' | 'article';
  robots: 'index, follow' | 'noindex, nofollow';
  jsonLd: Record<string, unknown>[];
};

function buildFaqSchema(faqs: FaqItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

function buildWebAppSchema(params: {
  name: string;
  url: string;
  description: string;
  applicationSubCategory: string;
  featureList: string[];
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: params.name,
    url: params.url,
    description: params.description,
    applicationCategory: 'UtilitiesApplication',
    applicationSubCategory: params.applicationSubCategory,
    operatingSystem: 'All (Web Browser)',
    inLanguage: 'ko',
    isAccessibleForFree: true,
    browserRequirements: 'Requires HTML5 Canvas and JavaScript enabled browser',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'KRW',
    },
    featureList: params.featureList,
    publisher: {
      '@type': 'Organization',
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.siteUrl,
    },
  };
}

export function getRouteSeo(rawPath: string): RouteSeoData {
  const path = normalizePath(rawPath);
  const canonicalUrl = path === '/' ? `${SITE_CONFIG.siteUrl}/` : `${SITE_CONFIG.siteUrl}${path}`;

  switch (path) {
    case '/': {
      const title = `${SITE_CONFIG.name} | 무료 A4 분할 인쇄 · 로컬 이미지 압축 · 투명 전자서명 웹툴`;
      const description =
        '서버 업로드 없이 브라우저에서 바로 처리하는 안전한 무료 문서·이미지 웹툴 포털. A4 대형 포스터 분할 인쇄 PDF 생성, 증명사진·서류 이미지 용량 압축, 한글·엑셀용 투명 전자서명·도장 PNG 만들기를 제공합니다.';
      return {
        title,
        description,
        canonicalUrl,
        ogType: 'website',
        robots: 'index, follow',
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: SITE_CONFIG.name,
            alternateName: SITE_CONFIG.koName,
            url: `${SITE_CONFIG.siteUrl}/`,
            description,
            inLanguage: 'ko',
          },
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: `${SITE_CONFIG.name} 핵심 웹툴 목록`,
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'A4 분할 인쇄 도우미',
                url: `${SITE_CONFIG.siteUrl}/split-print`,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: '브라우저 로컬 이미지 압축·변환기',
                url: `${SITE_CONFIG.siteUrl}/image-compress`,
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: '증명사진·이력서 사진 규격 자르기',
                url: `${SITE_CONFIG.siteUrl}/id-photo-crop`,
              },
              {
                '@type': 'ListItem',
                position: 4,
                name: '투명 배경 전자서명·도장 PNG 생성기',
                url: `${SITE_CONFIG.siteUrl}/signature-maker`,
              },
            ],
          },
        ],
      };
    }

    case '/split-print': {
      const title = `A4 분할 인쇄 도우미 — 대형 포스터·도면 여러 장 출력 PDF 변환 | ${SITE_CONFIG.name}`;
      const description =
        '큰 포스터, 벽보, 안내문, 도면 이미지를 일반 A4 프린터 여러 장으로 정밀하게 분할 인쇄하세요. 여백·겹침 영역(mm) 설정과 분할선 드래그 조정 기능을 서버 전송 없이 무료로 제공합니다.';
      return {
        title,
        description,
        canonicalUrl,
        ogType: 'website',
        robots: 'index, follow',
        jsonLd: [
          buildWebAppSchema({
            name: 'A4 분할 인쇄 도우미',
            url: canonicalUrl,
            description,
            applicationSubCategory: 'Print & PDF Utility',
            featureList: [
              '가로·세로 최대 20×20 A4 다중 페이지 분할 PDF 생성',
              '프린터 비인쇄 영역 보완용 여백(0~15mm) 및 겹침 영역(0~15mm) 지정',
              '미리보기 파란 분할선 드래그 비균등 위치 조정',
              '선택한 이미지를 외부 변환 서버에 업로드하지 않는 브라우저 처리',
            ],
          }),
          buildFaqSchema(SPLIT_PRINT_FAQS),
        ],
      };
    }

    case '/image-compress': {
      const title = `로컬 이미지 용량 압축·포맷 변환기 (JPG·PNG·WebP) | ${SITE_CONFIG.name}`;
      const description =
        '입사지원서 증명사진, 관공서 제출 서류, 블로그 이미지의 원본 해상도를 유지하면서 화질(Quality)과 포맷(JPEG·PNG·WebP)을 조절해 용량을 줄이세요. 파일이 서버로 전송되지 않아 개인정보가 안전합니다.';
      return {
        title,
        description,
        canonicalUrl,
        ogType: 'website',
        robots: 'index, follow',
        jsonLd: [
          buildWebAppSchema({
            name: '브라우저 로컬 이미지 용량 압축·포맷 변환기',
            url: canonicalUrl,
            description,
            applicationSubCategory: 'Image Compression & Format Converter',
            featureList: [
              '0.1~1.0 단계별 이미지 압축 화질 설정',
              'JPEG, PNG, WebP 포맷 상호 변환 및 투명 배경 흰색 자동 보정',
              '압축 전후 파일 용량 및 감소율(%) 실시간 비교',
              '클라이언트 Canvas 기반 브라우저 인코딩',
            ],
          }),
          buildFaqSchema(IMAGE_COMPRESS_FAQS),
        ],
      };
    }

    case '/id-photo-crop': {
      const title = `증명사진·이력서 사진 규격 자르기 (3×4cm·여권 3.5×4.5cm·px) | ${SITE_CONFIG.name}`;
      const description =
        '반명함판(3×4cm), 여권·운전면허(3.5×4.5cm), 정사각형 프로필(1:1) 또는 직접 입력한 픽셀 크기에 맞춰 얼굴 가이드선으로 정확하게 자르세요. 서버 업로드 없이 브라우저에서 즉시 저장됩니다.';
      return {
        title,
        description,
        canonicalUrl,
        ogType: 'website',
        robots: 'index, follow',
        jsonLd: [
          buildWebAppSchema({
            name: '증명사진·이력서 사진 규격 자르기',
            url: canonicalUrl,
            description,
            applicationSubCategory: 'Image Crop & ID Photo Utility',
            featureList: [
              '반명함판(3×4cm), 여권·운전면허(3.5×4.5cm), 프로필(1:1), 직접 px 입력 지원',
              '300 DPI / 150 DPI 기준 출력 픽셀 자동 계산',
              '머리끝·눈높이·턱선 얼굴 위치 가이드선 및 드래그·확대·회전 조작',
              'JPG·PNG 포맷 저장 및 예상 파일 용량 실시간 확인',
            ],
          }),
          buildFaqSchema(ID_PHOTO_CROP_FAQS),
        ],
      };
    }

    case '/signature-maker': {
      const title = `투명 전자서명·도장 PNG 만들기 (한글·엑셀·워드 전자결재용) | ${SITE_CONFIG.name}`;
      const description =
        '이름 입력만으로 사각·원형·타원 인감 도장과 필기체 서명을 자동 생성하거나 마우스·터치로 직접 서명하여 200×200px 투명 배경 PNG로 즉시 다운로드하세요. 회원가입과 서버 저장이 없습니다.';
      return {
        title,
        description,
        canonicalUrl,
        ogType: 'website',
        robots: 'index, follow',
        jsonLd: [
          buildWebAppSchema({
            name: '투명 배경 전자서명·도장 PNG 생성기',
            url: canonicalUrl,
            description,
            applicationSubCategory: 'Electronic Signature & Stamp Generator',
            featureList: [
              '이름 기반 서명 스타일 4종 및 인감·막도장 스타일 4종 자동 생성',
              '마우스 및 모바일·태블릿 터치펜 직접 서명 그리기',
              '한글(HWP)·엑셀·워드에 바로 얹는 200×200px 알파 투명 PNG 저장',
              '이름·서명 데이터를 외부 변환 서버에 업로드하지 않는 브라우저 생성',
            ],
          }),
          buildFaqSchema(SIGNATURE_MAKER_FAQS),
        ],
      };
    }

    case '/campfire': {
      const title = `캠핑장 불멍 — 장작 넣기 · 장작 소리 ON/OFF | ${SITE_CONFIG.name}`;
      const description =
        '화면을 터치하거나 스페이스바를 눌러 장작을 직접 던져 넣는 온라인 캠핑장 불멍 페이지입니다. 좌우 슬라이드로 숲속 밤·바닷가·겨울 눈·노을 배경을 전환하고 타닥타닥 장작 소리와 함께 휴식하세요.';
      return {
        title,
        description,
        canonicalUrl,
        ogType: 'website',
        robots: 'index, follow',
        jsonLd: [
          buildWebAppSchema({
            name: '캠핑장 불멍 (장작 넣기 · 장작 소리)',
            url: canonicalUrl,
            description,
            applicationSubCategory: 'Relaxation & Focus Utility',
            featureList: [
              '화면 터치/클릭 및 스페이스바로 장작 무제한 투척 애니메이션',
              '좌우 슬라이드 및 방향키로 4종 캠핑장 배경 크로스페이드 전환',
              'Web Audio API 실시간 장작 타는 소리(타닥타닥) ON/OFF',
              '전체 화면 모드 및 오늘 넣은 장작 개수 기록',
            ],
          }),
          buildFaqSchema(CAMPFIRE_FAQS),
        ],
      };
    }

    case '/fishing': {
      const title = `물멍 낚시 — 찌 던지기 · 물소리 ON/OFF | ${SITE_CONFIG.name}`;
      const description =
        '화면을 터치하거나 스페이스바를 눌러 찌를 던지고 입질이 오면 물고기를 낚는 온라인 물멍 낚시 페이지입니다. 좌우 슬라이드로 새벽 호수·계곡·방파제·밤바다 배경을 전환하고 잔잔한 물소리와 함께 휴식하세요.';
      return {
        title,
        description,
        canonicalUrl,
        ogType: 'website',
        robots: 'index, follow',
        jsonLd: [
          buildWebAppSchema({
            name: '물멍 낚시 (찌 던지기 · 물소리)',
            url: canonicalUrl,
            description,
            applicationSubCategory: 'Relaxation & Focus Utility',
            featureList: [
              '화면 터치/클릭 및 스페이스바로 찌 던지기 및 입질 낚시',
              '좌우 슬라이드 및 방향키로 4종 물가 배경 크로스페이드 전환',
              'Web Audio API 실시간 잔잔한 물소리 및 첨벙 효과음 ON/OFF',
              '전체 화면 모드 및 오늘 잡은 물고기 마리 수 기록',
            ],
          }),
          buildFaqSchema(FISHING_FAQS),
        ],
      };
    }

    case '/guides': {
      const title = `문서·인쇄·이미지 실무 활용 가이드 모음 | ${SITE_CONFIG.name}`;
      const description =
        '가정용 A4 프린터 대형 포스터 분할 출력 노하우, 증명사진·첨부파일 용량 제한 해결법, 한글·엑셀·워드에 투명 전자도장 자연스럽게 넣는 법 등 현장에서 바로 쓰는 문서 실무 가이드를 확인하세요.';
      return {
        title,
        description,
        canonicalUrl,
        ogType: 'website',
        robots: 'index, follow',
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: title,
            url: canonicalUrl,
            description,
            inLanguage: 'ko',
            isPartOf: {
              '@type': 'WebSite',
              name: SITE_CONFIG.name,
              url: `${SITE_CONFIG.siteUrl}/`,
            },
          },
        ],
      };
    }

    case '/privacy': {
      const title = `개인정보처리방침 | ${SITE_CONFIG.name}`;
      const description = `${SITE_CONFIG.name}의 브라우저 로컬 파일 처리 보안 원칙, 쿠키(DoubleClick DART 쿠키) 및 Google 애드센스 맞춤형 광고 설정 안내를 확인하세요.`;
      return {
        title,
        description,
        canonicalUrl,
        ogType: 'website',
        robots: 'index, follow',
        jsonLd: [],
      };
    }

    case '/terms': {
      const title = `이용약관 | ${SITE_CONFIG.name}`;
      const description = `${SITE_CONFIG.name} 무료 웹툴 및 실무 가이드 콘텐츠의 이용 조건, 저작권, 면책 사항 및 이용자 책임 규정을 안내합니다.`;
      return {
        title,
        description,
        canonicalUrl,
        ogType: 'website',
        robots: 'index, follow',
        jsonLd: [],
      };
    }

    case '/about': {
      const title = `서비스 소개 | ${SITE_CONFIG.name}`;
      const description = `${SITE_CONFIG.name}는 선택한 이미지 파일을 외부 변환 서버에 업로드하지 않고 브라우저에서 처리하는 A4 분할 인쇄, 이미지 용량 압축, 투명 전자서명·도장 도구를 제공하는 웹 유틸리티 허브입니다.`;
      return {
        title,
        description,
        canonicalUrl,
        ogType: 'website',
        robots: 'index, follow',
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'AboutPage',
            name: title,
            url: canonicalUrl,
            description,
            inLanguage: 'ko',
          },
        ],
      };
    }

    case '/contact': {
      const title = `문의하기 | ${SITE_CONFIG.name}`;
      const description = `${SITE_CONFIG.name} 웹툴 기능 제안, 브라우저 호환성 오류 제보 및 운영·정책 관련 이메일 문의 안내 페이지입니다.`;
      return {
        title,
        description,
        canonicalUrl,
        ogType: 'website',
        robots: 'index, follow',
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'ContactPage',
            name: title,
            url: canonicalUrl,
            description,
            inLanguage: 'ko',
          },
        ],
      };
    }

    default: {
      if (path.startsWith('/guides/')) {
        const slug = path.slice('/guides/'.length);
        const guide = getGuideBySlug(slug);
        if (guide) {
          const title = `${guide.title} | ${SITE_CONFIG.name}`;
          return {
            title,
            description: guide.summary,
            canonicalUrl,
            ogType: 'article',
            robots: 'index, follow',
            jsonLd: [
              {
                '@context': 'https://schema.org',
                '@type': 'Article',
                headline: guide.title,
                description: guide.summary,
                articleSection: guide.category,
                inLanguage: 'ko',
                datePublished: guide.publishedAt,
                dateModified: guide.updatedAt,
                mainEntityOfPage: {
                  '@type': 'WebPage',
                  '@id': canonicalUrl,
                },
                author: {
                  '@type': 'Organization',
                  name: SITE_CONFIG.name,
                  url: SITE_CONFIG.siteUrl,
                },
                publisher: {
                  '@type': 'Organization',
                  name: SITE_CONFIG.name,
                  url: SITE_CONFIG.siteUrl,
                },
              },
              {
                '@context': 'https://schema.org',
                '@type': 'BreadcrumbList',
                itemListElement: [
                  {
                    '@type': 'ListItem',
                    position: 1,
                    name: '홈',
                    item: `${SITE_CONFIG.siteUrl}/`,
                  },
                  {
                    '@type': 'ListItem',
                    position: 2,
                    name: '실무 가이드',
                    item: `${SITE_CONFIG.siteUrl}/guides`,
                  },
                  {
                    '@type': 'ListItem',
                    position: 3,
                    name: guide.title,
                    item: canonicalUrl,
                  },
                ],
              },
            ],
          };
        }
      }

      return {
        title: `페이지를 찾을 수 없습니다 | ${SITE_CONFIG.name}`,
        description: '요청하신 페이지를 찾을 수 없습니다. 메인 홈에서 필요한 문서·이미지 웹툴을 선택해 주세요.',
        canonicalUrl: `${SITE_CONFIG.siteUrl}/`,
        ogType: 'website',
        robots: 'noindex, nofollow',
        jsonLd: [],
      };
    }
  }
}

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function renderHeadHtml(seo: RouteSeoData): string {
  const tags: string[] = [
    `<meta name="naver-site-verification" content="${escapeAttr(SITE_CONFIG.naverVerification)}" />`,
    `<meta name="google-site-verification" content="${escapeAttr(SITE_CONFIG.googleVerification)}" />`,
    `<meta name="description" content="${escapeAttr(seo.description)}" />`,
    `<meta name="robots" content="${escapeAttr(seo.robots)}" />`,
    `<link rel="canonical" href="${escapeAttr(seo.canonicalUrl)}" />`,
    `<meta property="og:type" content="${escapeAttr(seo.ogType)}" />`,
    `<meta property="og:site_name" content="${escapeAttr(SITE_CONFIG.name)}" />`,
    `<meta property="og:locale" content="ko_KR" />`,
    `<meta property="og:title" content="${escapeAttr(seo.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(seo.description)}" />`,
    `<meta property="og:url" content="${escapeAttr(seo.canonicalUrl)}" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${escapeAttr(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(seo.description)}" />`,
  ];

  for (const schema of seo.jsonLd) {
    tags.push(`<script type="application/ld+json" data-seo-jsonld="true">${serializeJsonLd(schema)}</script>`);
  }

  return tags.join('\n    ');
}

function upsertMeta(selector: string, attributes: Record<string, string>) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    document.head.appendChild(element);
  }
  for (const [key, value] of Object.entries(attributes)) {
    element.setAttribute(key, value);
  }
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function applyClientSeo(seo: RouteSeoData): void {
  if (typeof document === 'undefined') return;

  document.title = seo.title;
  upsertMeta('meta[name="naver-site-verification"]', {
    name: 'naver-site-verification',
    content: SITE_CONFIG.naverVerification,
  });
  upsertMeta('meta[name="google-site-verification"]', {
    name: 'google-site-verification',
    content: SITE_CONFIG.googleVerification,
  });
  upsertMeta('meta[name="description"]', { name: 'description', content: seo.description });
  upsertMeta('meta[name="robots"]', { name: 'robots', content: seo.robots });
  upsertCanonical(seo.canonicalUrl);
  upsertMeta('meta[property="og:type"]', { property: 'og:type', content: seo.ogType });
  upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name', content: SITE_CONFIG.name });
  upsertMeta('meta[property="og:locale"]', { property: 'og:locale', content: 'ko_KR' });
  upsertMeta('meta[property="og:title"]', { property: 'og:title', content: seo.title });
  upsertMeta('meta[property="og:description"]', { property: 'og:description', content: seo.description });
  upsertMeta('meta[property="og:url"]', { property: 'og:url', content: seo.canonicalUrl });
  upsertMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary' });
  upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: seo.title });
  upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: seo.description });

  document.head.querySelectorAll('script[data-seo-jsonld="true"]').forEach((node) => node.remove());
  for (const schema of seo.jsonLd) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-seo-jsonld', 'true');
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);
  }
}
