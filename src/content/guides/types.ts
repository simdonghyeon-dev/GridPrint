import type { DataTableSpec } from '../../components/ResponsiveDataTable';

export type GuideCategory = '분할 인쇄' | '이미지 압축' | '전자서명·도장' | '문서 보안·실무';

export type GuideSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  orderedSteps?: string[];
  table?: DataTableSpec;
  tip?: string;
};

export type GuideArticle = {
  slug: string;
  title: string;
  summary: string;
  category: GuideCategory;
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  relatedToolPath: '/split-print' | '/image-compress' | '/id-photo-crop' | '/signature-maker';
  relatedToolLabel: string;
  sections: GuideSection[];
};
