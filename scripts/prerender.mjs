import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const distSsrDir = path.join(rootDir, 'dist-ssr');

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildSitemapXml(siteUrl, entries) {
  const normalizedBase = siteUrl.replace(/\/+$/, '');
  const urls = entries
    .map((entry) => {
      const loc = entry.path === '/' ? `${normalizedBase}/` : `${normalizedBase}${entry.path}`;
      return [
        '  <url>',
        `    <loc>${escapeXml(loc)}</loc>`,
        `    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`,
        `    <changefreq>${escapeXml(entry.changefreq)}</changefreq>`,
        `    <priority>${escapeXml(entry.priority)}</priority>`,
        '  </url>',
      ].join('\n');
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

function verifyAdsenseParity(htmlContent, siteConfig) {
  const adsTxtPath = path.join(distDir, 'ads.txt');
  if (!fs.existsSync(adsTxtPath)) {
    throw new Error('dist/ads.txt is missing!');
  }
  const adsTxt = fs.readFileSync(adsTxtPath, 'utf-8').trim();
  if (!adsTxt.includes(siteConfig.adsensePublisherId)) {
    throw new Error(
      `ads.txt publisher ID mismatch! Expected ${siteConfig.adsensePublisherId}, got: ${adsTxt}`,
    );
  }
  if (!htmlContent.includes(`client=${siteConfig.adsenseClient}`)) {
    throw new Error(
      `HTML AdSense script client ID mismatch! Expected ${siteConfig.adsenseClient} in index.html`,
    );
  }
  const manualSlots = htmlContent.match(/<ins\b[^>]*adsbygoogle/gi);
  if (manualSlots && manualSlots.length > 0) {
    throw new Error('Found manual <ins class="adsbygoogle"> slot during review mode!');
  }
  console.log(
    `[SSG] Verified AdSense ID parity: ${siteConfig.adsenseClient} === ads.txt (${siteConfig.adsensePublisherId})`,
  );
}

async function run() {
  const templatePath = path.join(distDir, 'index.html');
  const template = fs.readFileSync(templatePath, 'utf-8');

  const serverEntryUrl = pathToFileURL(path.join(distSsrDir, 'entry-server.js')).href;
  const { render, getPrerenderRoutes, getSitemapEntries, getSiteConfig } = await import(serverEntryUrl);

  const siteConfig = getSiteConfig();
  verifyAdsenseParity(template, siteConfig);

  const routes = getPrerenderRoutes();

  for (const route of routes) {
    const { html, title, headHtml } = render(route);
    const pageHtml = template
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
      .replace('<!--app-head-->', headHtml || '')
      .replace('<!--app-html-->', html);

    if (route === '/') {
      const outPath = path.join(distDir, 'index.html');
      fs.writeFileSync(outPath, pageHtml, 'utf-8');
      console.log(`[SSG] Prerendered / -> ${path.relative(rootDir, outPath)} (${pageHtml.length} chars)`);
    } else {
      const cleanRoute = route.replace(/^\/+|\/+$/g, '');
      const indexOutPath = path.join(distDir, cleanRoute, 'index.html');
      const flatOutPath = path.join(distDir, `${cleanRoute}.html`);
      fs.mkdirSync(path.dirname(indexOutPath), { recursive: true });
      fs.mkdirSync(path.dirname(flatOutPath), { recursive: true });
      fs.writeFileSync(indexOutPath, pageHtml, 'utf-8');
      fs.writeFileSync(flatOutPath, pageHtml, 'utf-8');
      console.log(
        `[SSG] Prerendered ${route} -> ${path.relative(rootDir, flatOutPath)} & ${path.relative(rootDir, indexOutPath)} (${pageHtml.length} chars)`,
      );
    }
  }

  // Generate static 404.html so Cloudflare Pages serves genuine 404 for unknown routes
  const notFound = render('/404');
  const notFoundHtml = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(notFound.title)}</title>`)
    .replace('<!--app-head-->', notFound.headHtml || '')
    .replace('<!--app-html-->', notFound.html);
  fs.writeFileSync(path.join(distDir, '404.html'), notFoundHtml, 'utf-8');
  console.log('[SSG] Prerendered /404 -> dist/404.html');

  // Generate dist/sitemap.xml from all indexable routes
  const sitemapEntries = getSitemapEntries();
  const sitemapXml = buildSitemapXml(siteConfig.siteUrl, sitemapEntries);
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');
  console.log(`[SSG] Generated dist/sitemap.xml (${sitemapEntries.length} URLs)`);

  // Ensure dist/robots.txt matches configured siteUrl
  const robotsTxt = `User-agent: *\nAllow: /\n\nSitemap: ${siteConfig.siteUrl.replace(/\/+$/, '')}/sitemap.xml\n`;
  fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf-8');
  console.log('[SSG] Verified dist/robots.txt');

  fs.rmSync(distSsrDir, { recursive: true, force: true });
}

run().catch((error) => {
  console.error('[SSG] Prerender failed:', error);
  process.exit(1);
});
