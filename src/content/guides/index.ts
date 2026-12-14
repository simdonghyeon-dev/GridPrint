import { IMAGE_COMPRESS_GUIDES } from './imageCompressGuides';
import { SIGNATURE_AND_DOC_GUIDES } from './signatureAndDocGuides';
import { SPLIT_PRINT_GUIDES } from './splitPrintGuides';
import type { GuideArticle, GuideCategory, GuideSection } from './types';

export type { GuideArticle, GuideCategory, GuideSection };

export const GUIDE_ARTICLES: GuideArticle[] = [
  ...SPLIT_PRINT_GUIDES,
  ...IMAGE_COMPRESS_GUIDES,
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

export function getGuidesByTool(
  toolPath: '/split-print' | '/image-compress' | '/signature-maker',
): GuideArticle[] {
  return GUIDE_ARTICLES.filter((guide) => guide.relatedToolPath === toolPath);
}
