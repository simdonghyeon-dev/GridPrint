import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { preview } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

async function verify() {
  const sitemapPath = path.join(distDir, 'sitemap.xml');
  assert.ok(fs.existsSync(sitemapPath), 'dist/sitemap.xml must exist');
  const sitemapContent = fs.readFileSync(sitemapPath, 'utf-8');
  const locMatches = [...sitemapContent.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.ok(locMatches.length >= 26, `Expected at least 26 URLs in sitemap.xml, got ${locMatches.length}`);

  const server = await preview({
    root: rootDir,
    preview: {
      port: 0,
      host: '127.0.0.1',
    },
  });

  try {
    const address = server.httpServer.address();
    assert.ok(address && typeof address === 'object', 'Failed to bind preview server');
    const baseUrl = `http://127.0.0.1:${address.port}`;
    console.log(`[Verify] Vite preview server started at ${baseUrl}`);

    // 1. Check /ads.txt
    const adsRes = await fetch(`${baseUrl}/ads.txt`);
    assert.equal(adsRes.status, 200, '/ads.txt must return HTTP 200');
    const adsType = adsRes.headers.get('content-type') || '';
    assert.ok(adsType.includes('text/plain'), `/ads.txt Content-Type must be text/plain, got ${adsType}`);
    const adsBody = (await adsRes.text()).trim();
    assert.equal(adsBody, 'google.com, pub-6886852537595745, DIRECT, f08c47fec0942fa0');
    console.log(`[Verify] OK /ads.txt -> 200 (${adsType})`);

    // 2. Check /robots.txt
    const robotsRes = await fetch(`${baseUrl}/robots.txt`);
    assert.equal(robotsRes.status, 200, '/robots.txt must return HTTP 200');
    const robotsType = robotsRes.headers.get('content-type') || '';
    assert.ok(robotsType.includes('text/plain'), `/robots.txt Content-Type must be text/plain, got ${robotsType}`);
    const robotsBody = await robotsRes.text();
    assert.ok(robotsBody.includes('Sitemap: https://handykitlab.com/sitemap.xml'), 'robots.txt must contain Sitemap');
    assert.ok(!robotsBody.toLowerCase().includes('<!doctype html'), 'robots.txt must NOT return HTML fallback');
    console.log(`[Verify] OK /robots.txt -> 200 (${robotsType})`);

    // 3. Check /sitemap.xml
    const sitemapRes = await fetch(`${baseUrl}/sitemap.xml`);
    assert.equal(sitemapRes.status, 200, '/sitemap.xml must return HTTP 200');
    const sitemapType = sitemapRes.headers.get('content-type') || '';
    assert.ok(
      sitemapType.includes('xml'),
      `/sitemap.xml Content-Type must be XML (application/xml or text/xml), got ${sitemapType}`,
    );
    const sitemapBody = await sitemapRes.text();
    assert.ok(sitemapBody.startsWith('<?xml version="1.0"'), 'sitemap.xml must start with XML declaration');
    console.log(`[Verify] OK /sitemap.xml -> 200 (${sitemapType}, ${locMatches.length} URLs)`);

    // 4. Check every route listed in sitemap.xml
    const seenTitles = new Set();
    const seenDescriptions = new Set();

    for (const loc of locMatches) {
      const routePath = new URL(loc).pathname;
      const res = await fetch(`${baseUrl}${routePath}`);
      assert.equal(res.status, 200, `Route ${routePath} must return HTTP 200`);
      const contentType = res.headers.get('content-type') || '';
      assert.ok(contentType.includes('text/html'), `Route ${routePath} must return text/html`);

      const html = await res.text();
      const titleMatch = html.match(/<title>([^<]+)<\/title>/);
      const descMatch = html.match(/<meta name="description" content="([^"]+)"/);
      const canonMatch = html.match(/<link rel="canonical" href="([^"]+)"/);

      assert.ok(titleMatch && titleMatch[1], `Missing <title> on ${routePath}`);
      assert.ok(descMatch && descMatch[1], `Missing <meta description> on ${routePath}`);
      assert.ok(canonMatch && canonMatch[1] === loc, `Canonical mismatch on ${routePath}: ${canonMatch?.[1]} !== ${loc}`);
      assert.ok(html.includes('<footer'), `Missing <footer> on ${routePath}`);
      assert.ok(html.includes('ca-pub-6886852537595745'), `Missing unified AdSense ID on ${routePath}`);

      assert.ok(!seenTitles.has(titleMatch[1]), `Duplicate <title> detected on ${routePath}: ${titleMatch[1]}`);
      assert.ok(!seenDescriptions.has(descMatch[1]), `Duplicate <meta description> detected on ${routePath}`);
      seenTitles.add(titleMatch[1]);
      seenDescriptions.add(descMatch[1]);
    }

    console.log(
      `[Verify] SUCCESS: All ${locMatches.length} prerendered HTML routes returned HTTP 200 with unique titles, unique descriptions, exact canonical URLs, common footer, and unified AdSense ID!`,
    );

    // 5. Check unknown route returns HTTP 404 instead of SPA 200 fallback
    const missingRes = await fetch(`${baseUrl}/non-existent-test-route`);
    assert.equal(missingRes.status, 404, 'Unknown route must return HTTP 404');
    assert.ok(fs.existsSync(path.join(distDir, '404.html')), 'dist/404.html must exist for Cloudflare Pages');
    const static404 = fs.readFileSync(path.join(distDir, '404.html'), 'utf-8');
    assert.ok(static404.includes('noindex, nofollow'), 'dist/404.html must include noindex, nofollow');
    console.log('[Verify] OK /non-existent-test-route -> HTTP 404 & dist/404.html verified (noindex, nofollow)');
  } finally {
    await new Promise((resolve) => server.httpServer.close(resolve));
  }
}

verify().catch((error) => {
  console.error('[Verify] FAILED:', error);
  process.exit(1);
});
