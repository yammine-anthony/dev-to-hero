#!/usr/bin/env node
// ═══════════════════════════════════════════════════════════════════
//  Dev to Hero — Comparateur de couverture JS MDN
//  Utilisation : node check-coverage.js
//  Liste toutes les pages JS MDN disponibles et identifie les manquantes
// ═══════════════════════════════════════════════════════════════════

const fs   = require('fs');
const path = require('path');

const MDN_JS_ROOT   = path.join(__dirname, 'content', 'files', 'en-us', 'web', 'javascript');
const PAGE_DATA_PATH = path.join(__dirname, 'dev-to-hero', 'page-data.js');

// ── Lire toutes les pages JS disponibles dans le clone MDN ────────
function getAllMdnPages(dir, base = '') {
  const pages = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const rel  = base ? base + '/' + entry.name : entry.name;
    const full = path.join(dir, entry.name);
    if (fs.existsSync(path.join(full, 'index.md'))) {
      pages.push(rel);
    }
    pages.push(...getAllMdnPages(full, rel));
  }
  return pages;
}

// ── Lire les pages déjà couvertes dans page-data.js ──────────────
function getCoveredPages() {
  const content = fs.readFileSync(PAGE_DATA_PATH, 'utf8');
  const covered = new Set();
  const regex   = /^\s+'(\/docs\/[^']+)':\s*\{/gm;
  let match;
  while ((match = regex.exec(content)) !== null) {
    covered.add(match[1].toLowerCase());
  }
  return covered;
}

// ── Main ──────────────────────────────────────────────────────────
function main() {
  console.log('🔍 Scan des pages JS MDN disponibles...\n');

  const allPages = getAllMdnPages(MDN_JS_ROOT);
  const covered  = getCoveredPages();

  const missing = [];
  const ok      = [];

  for (const page of allPages) {
    // Construire le chemin MDN équivalent
    const mdnPath = '/docs/web/javascript/' + page.toLowerCase();
    const isCovered = [...covered].some(c => c.includes(page.toLowerCase().replace(/\//g, '/')));
    if (isCovered) {
      ok.push(page);
    } else {
      missing.push(page);
    }
  }

  console.log(`✅ Pages couvertes    : ${ok.length}`);
  console.log(`❌ Pages manquantes   : ${missing.length}`);
  console.log(`📄 Total disponibles  : ${allPages.length}\n`);

  console.log('═══ PAGES MANQUANTES ═══');
  missing.forEach(p => console.log('  -', p));

  // Écrire la liste dans un fichier pour faciliter l'ajout
  const outputLines = missing.map(p => `  'web/javascript/${p}',`);
  const output = `// Pages JS MDN non encore couvertes — à ajouter dans generate-mappings.js\nconst MISSING_PAGES = [\n${outputLines.join('\n')}\n];\n`;
  fs.writeFileSync(path.join(__dirname, 'missing-pages.js'), output, 'utf8');
  console.log('\n📄 Liste écrite dans missing-pages.js');
}

main();
