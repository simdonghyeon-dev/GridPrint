const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};

export const SITE_CONFIG = {
  name: 'NeatKitHub',
  koName: '니트킷허브',
  tagline: '선택한 파일을 브라우저에서 처리하는 실무·생활 웹툴 허브',
  siteUrl: (env.VITE_SITE_URL || 'https://neatkithub.com').replace(/\/+$/, ''),
  adsenseClient: 'ca-pub-6886852537595745',
  adsensePublisherId: 'pub-6886852537595745',
  contactEmail: 'idphilip11@gmail.com',
  naverVerification: env.VITE_NAVER_SITE_VERIFICATION || 'd47df4b894aa3e72b48f945e3bd567a38dafa342',
  googleVerification: env.VITE_GOOGLE_SITE_VERIFICATION || 'hxC7ciwGv4xeI-GygO6s338RBzPDy5xDBlssxT_5MBQ',
} as const;

export type NavTabItem = {
  path: string;
  label: string;
  exact?: boolean;
};

export type NavGroup = {
  id: string;
  label: string;
  description: string;
  defaultPath: string;
  exact?: boolean;
  tabs?: NavTabItem[];
};

/**
 * 좌측 대분류 사이드바 + 상단 세부 탭 구조.
 * 향후 '편지·양식', '간단한 게임' 등 새 카테고리를 추가할 때 이 배열에만 항목을 추가하면 됩니다.
 */
export const NAV_GROUPS: NavGroup[] = [
  {
    id: 'home',
    label: '홈',
    description: '전체 허브 요약',
    defaultPath: '/',
    exact: true,
  },
  {
    id: 'web-tools',
    label: '실무·생활 웹툴',
    description: '인쇄·이미지·서명 도구',
    defaultPath: '/split-print',
    tabs: [
      { path: '/split-print', label: 'A4 분할 인쇄' },
      { path: '/image-compress', label: '이미지 압축' },
      { path: '/id-photo-crop', label: '증명사진 자르기' },
      { path: '/signature-maker', label: '전자서명·도장' },
    ],
  },
  {
    id: 'relax',
    label: '휴식 · 집중',
    description: '불멍·낚시 및 휴식 도구',
    defaultPath: '/campfire',
    tabs: [
      { path: '/campfire', label: '불멍' },
      { path: '/fishing', label: '낚시' },
    ],
  },
  {
    id: 'guides',
    label: '실무 가이드',
    description: '활용 팁 및 문제 해결',
    defaultPath: '/guides',
  },
];

export function getActiveNavGroup(pathname: string): NavGroup | undefined {
  return NAV_GROUPS.find((group) => {
    if (group.tabs && group.tabs.length > 0) {
      return group.tabs.some(
        (tab) => pathname === tab.path || (!tab.exact && tab.path !== '/' && pathname.startsWith(`${tab.path}/`)),
      );
    }
    if (group.exact || group.defaultPath === '/') {
      return pathname === group.defaultPath;
    }
    return pathname === group.defaultPath || pathname.startsWith(`${group.defaultPath}/`);
  });
}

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
