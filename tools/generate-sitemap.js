const fs = require('fs');
const path = require('path');

const SITE_URL = 'https://ui.generatedpixel.dev';
const ROOT = path.resolve(__dirname, '..');
const ROUTES_FILE = path.join(ROOT, 'apps', 'gp-ui-demo', 'src', 'app', 'app.routes.ts');
const DOCS_DATA_FILE = path.join(ROOT, 'apps', 'gp-ui-demo', 'src', 'app', 'pages', 'component-docs', 'component-docs.data.ts');
const OUTPUT_FILE = path.join(ROOT, 'apps', 'gp-ui-demo', 'public', 'sitemap.xml');

const ALIAS_ROUTES = new Set(['component/grid', 'component/a11y-widget']);

const PRIORITY_BY_ROUTE = {
  '': '1.0',
  'getting-started': '1.0',
  'whats-coming': '0.9',
  'whats-new-1-3': '0.8',
  'whats-new-1-2': '0.7',
  'analytics': '0.9',
  'accessibility': '0.9',
  'grid': '0.9',
  'rules': '0.9',
  'theming': '0.9',
  'gp-css': '0.8',
  'i18n': '0.8',
  'cicd': '0.7',
  'stats-for-nerds': '0.6'
};

function extractStaticRoutes(source) {
  const routes = [];
  const lineBlocks = source.split(/\r?\n\s*\{/);

  for (const chunk of lineBlocks) {
    const pathMatch = chunk.match(/path:\s*'([^']+)'/);
    if (!pathMatch) {
      continue;
    }
    const routePath = pathMatch[1];

    if (chunk.includes('redirectTo')) {
      continue;
    }
    if (routePath === '**' || routePath.includes(':')) {
      continue;
    }
    if (ALIAS_ROUTES.has(routePath)) {
      continue;
    }
    routes.push(routePath);
  }

  return Array.from(new Set(routes));
}

function extractComponentSlugs(source) {
  const slugs = [];
  const slugRegex = /^\s+slug:\s*'([^']+)'/gm;
  let match;

  while ((match = slugRegex.exec(source)) !== null) {
    slugs.push(match[1]);
  }

  return Array.from(new Set(slugs)).sort();
}

function buildSitemapXml(entries, lastmod) {
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"',
    '        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9',
    '        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">'
  ];

  for (const entry of entries) {
    const loc = entry.path ? `${SITE_URL}/${entry.path}` : `${SITE_URL}/`;
    lines.push('  <url>');
    lines.push(`    <loc>${loc}</loc>`);
    lines.push(`    <lastmod>${lastmod}</lastmod>`);
    lines.push(`    <changefreq>${entry.changefreq}</changefreq>`);
    lines.push(`    <priority>${entry.priority}</priority>`);
    lines.push('  </url>');
  }

  lines.push('</urlset>', '');

  return lines.join('\n');
}

function main() {
  const routesSource = fs.readFileSync(ROUTES_FILE, 'utf8');
  const docsSource = fs.readFileSync(DOCS_DATA_FILE, 'utf8');

  const staticRoutes = extractStaticRoutes(routesSource);
  const componentSlugs = extractComponentSlugs(docsSource);
  const today = new Date().toISOString().slice(0, 10);

  const entries = [
    { path: '', changefreq: 'weekly', priority: '1.0' },
    ...staticRoutes.map((routePath) => ({
      path: routePath,
      changefreq: 'weekly',
      priority: PRIORITY_BY_ROUTE[routePath] || '0.8'
    })),
    ...componentSlugs.map((slug) => ({
      path: `component/${slug}`,
      changefreq: 'weekly',
      priority: '0.7'
    }))
  ];

  const xml = buildSitemapXml(entries, today);
  fs.writeFileSync(OUTPUT_FILE, xml, 'utf8');

  console.log(
    `Generated sitemap.xml with ${entries.length} canonical URLs (1 root + ${staticRoutes.length} pages + ${componentSlugs.length} components).`
  );
}

main();
