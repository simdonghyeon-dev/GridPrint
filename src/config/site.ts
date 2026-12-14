const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};

export const SITE_CONFIG = {
  name: 'HandyKitLab',
  koName: '핸디킷랩',
  tagline: '서버 업로드 없는 100% 브라우저 로컬 실무·생활 웹툴 실험실',
  siteUrl: (env.VITE_SITE_URL || 'https://handykitlab.com').replace(/\/+$/, ''),
  adsenseClient: 'ca-pub-6886852537595745',
  adsensePublisherId: 'pub-6886852537595745',
  contactEmail: 'iphilip11@gmail.com',
  naverVerification: env.VITE_NAVER_SITE_VERIFICATION || 'c0c2a2d43a8ad41cc890f30eef4a4e0c527ac05c',
  googleVerification: env.VITE_GOOGLE_SITE_VERIFICATION || 'hxC7ciwGv4xeI-GygO6s338RBzPDy5xDBlssxT_5MBQ',
} as const;

export const PRIMARY_NAV_ITEMS = [
  { path: '/', label: '홈' },
  { path: '/split-print', label: '분할 인쇄' },
  { path: '/image-compress', label: '이미지 압축' },
  { path: '/signature-maker', label: '전자서명·도장' },
  { path: '/guides', label: '실무 가이드' },
] as const;

export const POLICY_NAV_ITEMS = [
  { path: '/about', label: '서비스 소개' },
  { path: '/privacy', label: '개인정보처리방침' },
  { path: '/terms', label: '이용약관' },
  { path: '/contact', label: '문의하기' },
] as const;
