import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import { SITE_CONFIG } from './config/site';
import { getAllGuides } from './content/guides';
import { getRouteSeo, renderHeadHtml } from './seo/routeSeo';

export type SitemapEntry = {
  path: string;
  lastmod: string;
  changefreq: 'weekly' | 'monthly';
  priority: string;
};

export function getSiteConfig() {
  return SITE_CONFIG;
}

export function getSitemapEntries(): SitemapEntry[] {
  const today = '2026-12-31';
  const staticEntries: SitemapEntry[] = [
    { path: '/', lastmod: today, changefreq: 'weekly', priority: '1.0' },
    { path: '/split-print', lastmod: '2026-12-21', changefreq: 'weekly', priority: '0.9' },
    { path: '/image-compress', lastmod: '2026-12-21', changefreq: 'weekly', priority: '0.9' },
    { path: '/id-photo-crop', lastmod: today, changefreq: 'weekly', priority: '0.9' },
    { path: '/signature-maker', lastmod: '2026-12-21', changefreq: 'weekly', priority: '0.9' },
    { path: '/campfire', lastmod: today, changefreq: 'weekly', priority: '0.8' },
    { path: '/fishing', lastmod: today, changefreq: 'weekly', priority: '0.8' },
    { path: '/guides', lastmod: today, changefreq: 'weekly', priority: '0.8' },
  ];

  const guideEntries: SitemapEntry[] = getAllGuides().map((guide) => ({
    path: `/guides/${guide.slug}`,
    lastmod: guide.updatedAt,
    changefreq: 'monthly',
    priority: '0.7',
  }));

  const policyEntries: SitemapEntry[] = [
    { path: '/about', lastmod: today, changefreq: 'monthly', priority: '0.5' },
    { path: '/privacy', lastmod: today, changefreq: 'monthly', priority: '0.5' },
    { path: '/terms', lastmod: today, changefreq: 'monthly', priority: '0.5' },
    { path: '/contact', lastmod: today, changefreq: 'monthly', priority: '0.5' },
  ];

  return [...staticEntries, ...guideEntries, ...policyEntries];
}

export function getPrerenderRoutes(): string[] {
  return getSitemapEntries().map((entry) => entry.path);
}

export function render(url: string): { html: string; title: string; headHtml: string } {
  const html = renderToString(
    <React.StrictMode>
      <App initialPath={url} />
    </React.StrictMode>,
  );
  const seo = getRouteSeo(url);
  return {
    html,
    title: seo.title,
    headHtml: renderHeadHtml(seo),
  };
}
