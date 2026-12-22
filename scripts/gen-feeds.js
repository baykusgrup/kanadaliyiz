#!/usr/bin/env node
/*
 * Derleme sonrası (out/) statik dizinine ek çıktı üretir:
 *   - sitemap.xml
 *   - rss.xml
 *   - /news/ → / yönlenmesi (eski ana sayfa adresi)
 */
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'out');
const DATA = path.join(__dirname, '..', 'src', 'data');
const SITE_URL = 'https://kanadaliyiz.com';

if (!fs.existsSync(OUT)) {
  console.error('out/ bulunamadı — önce "next build" çalıştırın.');
  process.exit(1);
}

const items = JSON.parse(fs.readFileSync(path.join(DATA, 'items.json'), 'utf8'));
const categories = JSON.parse(fs.readFileSync(path.join(DATA, 'categories.json'), 'utf8'));
const tags = JSON.parse(fs.readFileSync(path.join(DATA, 'tags.json'), 'utf8'));

const esc = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&apos;');

const posts = items.filter((i) => i.type === 'post');
const pages = items.filter((i) => i.type === 'page');

// ── sitemap.xml ─────────────────────────────────────────────
const urls = [
  { loc: '/', pri: '1.0', lastmod: posts[0] ? posts[0].date : '' },
  ...posts.map((p) => ({ loc: `/${p.slug}/`, pri: '0.8', lastmod: p.date })),
  ...pages.map((p) => ({ loc: `/${p.slug}/`, pri: '0.5', lastmod: p.date })),
  ...categories.map((c) => ({ loc: `/kategori/${c.slug}/`, pri: '0.6', lastmod: '' })),
  ...tags.map((t) => ({ loc: `/etiket/${t.slug}/`, pri: '0.3', lastmod: '' })),
  { loc: '/ara/', pri: '0.3', lastmod: '' },
];
const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls
    .map(
      (u) =>
        '  <url><loc>' + SITE_URL + u.loc + '</loc>' +
        (u.lastmod ? `<lastmod>${u.lastmod.slice(0, 10)}</lastmod>` : '') +
        `<priority>${u.pri}</priority></url>`
    )
    .join('\n') +
  '\n</urlset>\n';
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), sitemap);

// ── rss.xml ─────────────────────────────────────────────────
const strip = (h) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const rssItems = posts.slice(0, 25)
  .map(
    (p) => `  <item>
    <title>${esc(p.title)}</title>
    <link>${SITE_URL}/${p.slug}/</link>
    <guid>${SITE_URL}/${p.slug}/</guid>
    <pubDate>${new Date(p.date).toUTCString()}</pubDate>
    ${p.categories.map((c) => `<category>${esc(c.name)}</category>`).join('')}
    <description>${esc(strip(p.excerpt))}</description>
  </item>`
  )
  .join('\n');
const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>KANADALIYIZ</title>
  <link>${SITE_URL}/</link>
  <description>KANADA'DAKİ ADRESİNİZ — arşiv beslemesi</description>
  <language>tr</language>
  <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml"/>
${rssItems}
</channel>
</rss>
`;
fs.writeFileSync(path.join(OUT, 'rss.xml'), rss);

// ── /news/ → / (eski "Anasayfa" sayfası artık ana sayfa) ────
const newsDir = path.join(OUT, 'news');
fs.mkdirSync(newsDir, { recursive: true });
fs.writeFileSync(
  path.join(newsDir, 'index.html'),
  `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8">
<meta http-equiv="refresh" content="0;url=/">
<link rel="canonical" href="${SITE_URL}/">
<script>location.replace('/');</script></head>
<body>Ana sayfaya yönlendiriliyorsunuz… <a href="/">KANADALIYIZ</a></body></html>`
);

console.log(`gen-feeds: ${urls.length} URL sitemap.xml, ${posts.slice(0, 25).length} madde rss.xml, /news/ yönlendirmesi → out/`);
