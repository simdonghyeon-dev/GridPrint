import { ID_PHOTO_CROP_GUIDES } from './idPhotoCropGuides';
import { IMAGE_COMPRESS_GUIDES } from './imageCompressGuides';
import { SIGNATURE_AND_DOC_GUIDES } from './signatureAndDocGuides';
import { SPLIT_PRINT_GUIDES } from './splitPrintGuides';
import type { GuideArticle, GuideCategory, GuideSection } from './types';

export type { GuideArticle, GuideCategory, GuideSection };

export const GUIDE_ARTICLES: GuideArticle[] = [
  ...SPLIT_PRINT_GUIDES,
  ...IMAGE_COMPRESS_GUIDES,
  ...ID_PHOTO_CROP_GUIDES,
  ...SIGNATURE_AND_DOC_GUIDES,
];

export const GUIDE_CATEGORIES: GuideCategory[] = [
  '분할 인쇄',
  '이미지 압축',
  '전자서명·도장',
  '문서 보안·실무',
];

export function getAllGuides(): GuideArticle[] {
  return GUIDE_ARTICLES;
}

export function getGuideBySlug(slug: string): GuideArticle | undefined {
  return GUIDE_ARTICLES.find((guide) => guide.slug === slug);
}

const ALL_TOOL_PATHS = ['/split-print', '/image-compress', '/id-photo-crop', '/signature-maker'] as const;

export function getGuidesByTool(
  toolPath: '/split-print' | '/image-compress' | '/id-photo-crop' | '/signature-maker',
): GuideArticle[] {
  return GUIDE_ARTICLES.filter((guide) => guide.relatedToolPath === toolPath);
}

export function getFeaturedHomeGuides(): GuideArticle[] {
  return [
    SPLIT_PRINT_GUIDES[0],
    SPLIT_PRINT_GUIDES[3],
    IMAGE_COMPRESS_GUIDES[0],
    IMAGE_COMPRESS_GUIDES[1],
    SIGNATURE_AND_DOC_GUIDES[0],
    SIGNATURE_AND_DOC_GUIDES[1],
  ].filter((guide): guide is GuideArticle => Boolean(guide));
}

export function getRelatedGuidesForSlug(slug: string): GuideArticle[] {
  const currentIndex = GUIDE_ARTICLES.findIndex((item) => item.slug === slug);
  if (currentIndex === -1) return [];
  const current = GUIDE_ARTICLES[currentIndex];

  const sameGroup = GUIDE_ARTICLES.filter((item) => item.relatedToolPath === current.relatedToolPath);
  const posInGroup = sameGroup.findIndex((item) => item.slug === slug);
  const rotatedSame: GuideArticle[] = [];
  for (let offset = 1; offset < sameGroup.length && rotatedSame.length < 4; offset += 1) {
    rotatedSame.push(sameGroup[(posInGroup + offset) % sameGroup.length]);
  }

  const otherToolPaths = ALL_TOOL_PATHS.filter((toolPath) => toolPath !== current.relatedToolPath);
  const rotatedCross: GuideArticle[] = [];
  for (const toolPath of otherToolPaths) {
    const group = GUIDE_ARTICLES.filter((item) => item.relatedToolPath === toolPath);
    if (group.length > 0) {
      rotatedCross.push(group[currentIndex % group.length]);
    }
  }

  return [...rotatedSame, ...rotatedCross];
}
