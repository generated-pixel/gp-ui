const fs = require('node:fs');
const path = require('node:path');
const { execSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');

const CODE_EXTS = new Set(['.ts', '.html', '.scss', '.css', '.js', '.mjs']);
const SKIP_DIRS = new Set(['node_modules', 'dist', '.angular', 'coverage', '.git', '.firebase']);
const SKIP_FILES = new Set(['gp-css.generated.css', 'package-lock.json']);

function walkFiles(dir, extFilter) {
  const results = [];
  if (!fs.existsSync(dir)) {
    return results;
  }
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, extFilter));
    } else if (entry.isFile()) {
      if (SKIP_FILES.has(entry.name)) {
        continue;
      }
      const ext = path.extname(entry.name).toLowerCase();
      if (!extFilter || extFilter.has(ext)) {
        results.push(full);
      }
    }
  }

  return results;
}

function countLines(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  if (!content) {
    return 0;
  }

  return content.split(/\r?\n/).length;
}

function analyzeGroup(name, dirPath, kind) {
  const files = walkFiles(dirPath, CODE_EXTS);
  let total = 0;
  let tsJs = 0;
  let html = 0;
  let cssScss = 0;
  let tests = 0;
  let testFiles = 0;
  let unitTests = 0;

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    const lines = content ? content.split(/\r?\n/).length : 0;
    total += lines;
    const base = path.basename(file);
    const ext = path.extname(file).toLowerCase();
    const isTestFile = /\.(spec|test)\.(ts|js|mjs)$/.test(base) || name === 'tests';
    if (isTestFile) {
      tests += lines;
      testFiles++;
      const itMatches = content.match(/^\s*(?:it|test)\s*\(/gm);
      if (itMatches && itMatches.length > 0) {
        unitTests += itMatches.length;
      } else {
        // Node assert-style suite (e.g. gp-css compiler.test.ts with numbered // Test N: blocks)
        const blockMatches = content.match(/^\s*\/\/\s*Test\s+\d+\s*:/gm);
        if (blockMatches && blockMatches.length > 0) {
          unitTests += blockMatches.length;
        }
      }
    } else if (ext === '.ts' || ext === '.js' || ext === '.mjs') {
      tsJs += lines;
    } else if (ext === '.html') {
      html += lines;
    } else {
      cssScss += lines;
    }
  }

  return {
    project: name,
    kind,
    files: files.length,
    total,
    tsJs,
    html,
    cssScss,
    tests,
    testFiles,
    unitTests
  };
}

function getPkgVersion(pkgJson, depName) {
  const raw = pkgJson.dependencies?.[depName] || pkgJson.devDependencies?.[depName] || '';

  return raw.replace(/^[^0-9]*/, '') || 'unknown';
}

function safeGit(cmd, fallback = '') {
  try {
    return execSync(cmd, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return fallback;
  }
}

const rootPkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

const projects = [];
for (const parent of ['packages', 'apps']) {
  const parentDir = path.join(ROOT, parent);
  if (!fs.existsSync(parentDir)) {
    continue;
  }
  for (const entry of fs.readdirSync(parentDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) {
      continue;
    }
    const kind = parent === 'packages' ? 'library' : 'app';
    projects.push(analyzeGroup(`${parent}/${entry.name}`, path.join(parentDir, entry.name), kind));
  }
}

for (const extra of ['tools', 'tests']) {
  const extraDir = path.join(ROOT, extra);
  if (fs.existsSync(extraDir)) {
    projects.push(analyzeGroup(extra, extraDir, 'tooling'));
  }
}

projects.sort((a, b) => b.total - a.total);

const totals = projects.reduce(
  (acc, p) => {
    acc.files += p.files;
    acc.total += p.total;
    acc.tsJs += p.tsJs;
    acc.html += p.html;
    acc.cssScss += p.cssScss;
    acc.tests += p.tests;
    acc.testFiles += p.testFiles;
    acc.unitTests += p.unitTests;

    return acc;
  },
  { files: 0, total: 0, tsJs: 0, html: 0, cssScss: 0, tests: 0, testFiles: 0, unitTests: 0 }
);

const libraryTotals = projects
  .filter((p) => p.kind === 'library')
  .reduce(
    (acc, p) => {
      acc.files += p.files;
      acc.total += p.total;
      acc.tests += p.tests;

      return acc;
    },
    { files: 0, total: 0, tests: 0 }
  );

// Count Markdown docs
const mdFiles = walkFiles(path.join(ROOT, 'docs'), new Set(['.md']));
const docsLines = mdFiles.reduce((sum, f) => sum + countLines(f), 0);

// Count icons in gp-ui-icons
let iconCount = 0;
const iconsDataPath = path.join(ROOT, 'packages', 'gp-ui-icons', 'src', 'icons.data.ts');
if (fs.existsSync(iconsDataPath)) {
  const iconsSrc = fs.readFileSync(iconsDataPath, 'utf8');
  const matches = iconsSrc.match(/^\s*['"]?[a-z0-9-]+['"]?\s*:\s*['"`]</gm);
  iconCount = matches ? matches.length : 0;
}

// Count built-in theme stylesheets
const themesDir = path.join(ROOT, 'packages', 'gp-ui-theme', 'src', 'themes');
const themeFiles = fs.existsSync(themesDir)
  ? fs.readdirSync(themesDir).filter((f) => f.endsWith('.css') && f !== 'all.css' && f !== 'core.css')
  : [];

// Count Angular components in packages/gp-ui/src/lib/components
let componentCount = 0;
const compRoot = path.join(ROOT, 'packages', 'gp-ui', 'src', 'lib', 'components');
if (fs.existsSync(compRoot)) {
  for (const cat of fs.readdirSync(compRoot, { withFileTypes: true })) {
    if (!cat.isDirectory()) {
      continue;
    }
    const catPath = path.join(compRoot, cat.name);
    for (const comp of fs.readdirSync(catPath, { withFileTypes: true })) {
      if (comp.isDirectory()) {
        componentCount++;
      }
    }
  }
}

const gitCommits = Number.parseInt(safeGit('git rev-list --count HEAD', '0'), 10) || 0;
const gitSha = safeGit('git rev-parse --short HEAD', 'dev');
const gitBranch = safeGit('git rev-parse --abbrev-ref HEAD', 'main');

const payload = {
  generatedAt: new Date().toISOString().slice(0, 10),
  gitBranch,
  gitSha,
  gitCommits,
  angularVersion: getPkgVersion(rootPkg, '@angular/core'),
  typescriptVersion: getPkgVersion(rootPkg, 'typescript'),
  vitestVersion: getPkgVersion(rootPkg, 'vitest'),
  packageCount: projects.filter((p) => p.kind === 'library').length,
  componentCount,
  iconCount,
  themeCount: themeFiles.length,
  docsFiles: mdFiles.length,
  docsLines,
  totals,
  libraryTotals,
  projects: projects.map((p) => ({
    ...p,
    sharePct: totals.total > 0 ? Number(((p.total / totals.total) * 100).toFixed(1)) : 0
  }))
};

const outPath = path.join(
  ROOT,
  'apps',
  'gp-ui-demo',
  'src',
  'app',
  'pages',
  'stats-for-nerds',
  'stats-for-nerds.data.ts'
);
fs.mkdirSync(path.dirname(outPath), { recursive: true });

const tsOutput = `/* eslint-disable quotes */
// AUTO-GENERATED by tools/generate-stats.js — run \`npm run generate:stats\` to refresh.

export type ProjectKind = 'library' | 'app' | 'tooling';

export interface ProjectLocRow {
  project: string;
  kind: ProjectKind;
  files: number;
  total: number;
  tsJs: number;
  html: number;
  cssScss: number;
  tests: number;
  testFiles: number;
  unitTests: number;
  sharePct: number;
}

export interface RepoStatsSnapshot {
  generatedAt: string;
  gitBranch: string;
  gitSha: string;
  gitCommits: number;
  angularVersion: string;
  typescriptVersion: string;
  vitestVersion: string;
  packageCount: number;
  componentCount: number;
  iconCount: number;
  themeCount: number;
  docsFiles: number;
  docsLines: number;
  totals: {
    files: number;
    total: number;
    tsJs: number;
    html: number;
    cssScss: number;
    tests: number;
    testFiles: number;
    unitTests: number;
  };
  libraryTotals: {
    files: number;
    total: number;
    tests: number;
  };
  projects: ProjectLocRow[];
}

export const REPO_STATS: RepoStatsSnapshot = ${JSON.stringify(payload, null, 2)};
`;

fs.writeFileSync(outPath, tsOutput, 'utf8');
console.log(
  `✓ Generated stats-for-nerds.data.ts (${totals.total.toLocaleString()} LOC across ${totals.files} files in ${projects.length} projects)`
);
