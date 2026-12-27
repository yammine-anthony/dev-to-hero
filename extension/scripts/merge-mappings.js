#!/usr/bin/env node
// ═══════════════════════════════════════════════════════════════════
//  Dev to Hero — Fusion des mappings
//  Utilisation : node merge-mappings.js
//
//  Stratégie :
//  - mappings-generated.js = base (vrais titres MDN, prérequis auto)
//  - mappings.js = prioritaire (entrées validées manuellement)
//  - Pour chaque page dans les deux : les sections validées écrasent
//    les sections générées, les sections générées inconnues sont ajoutées
//  - Résultat → mappings-final.js
// ═══════════════════════════════════════════════════════════════════

const fs   = require('fs');
const path = require('path');

// ── Normalisation des titres (même logique que dans l'extension) ──
function normalize(s) {
  return (s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// ── Extraction des entrées depuis un fichier mappings ──────────────
// On parse les deux fichiers JS en extrayant le contenu de PAGE_MAPPINGS
function extractMappings(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');

  // Extraire chaque bloc de page : 'path': { sections: { ... } }
  const pages = {};

  // Regex pour trouver les clés de page
  const pageRegex = /^\s+'(\/docs\/[^']+)':\s*\{/gm;
  let match;

  while ((match = pageRegex.exec(content)) !== null) {
    const pageKey  = match[1];
    const startIdx = match.index;

    // Trouver la fin du bloc en comptant les accolades
    let depth    = 0;
    let inString = false;
    let endIdx   = startIdx;

    for (let i = startIdx; i < content.length; i++) {
      const c = content[i];
      if (c === "'" && content[i-1] !== '\\') inString = !inString;
      if (!inString) {
        if (c === '{') depth++;
        if (c === '}') {
          depth--;
          if (depth === 0) { endIdx = i + 1; break; }
        }
      }
    }

    const block = content.slice(startIdx, endIdx);

    // Extraire les sections du bloc
    const sections = {};
    const sectionRegex = /^\s+'([^']+)':\s*\{\s*prereqs:\s*\{([^}]+)\}(?:[^,]*,\s*force:\s*'([^']*)')?/gm;
    let sMatch;

    while ((sMatch = sectionRegex.exec(block)) !== null) {
      const sKey     = sMatch[1].toLowerCase();
      const preqStr  = sMatch[2];
      const force    = sMatch[3] || null;

      // Extraire m: [...] et o: [...]
      const mMatch = preqStr.match(/m:\s*\[([^\]]*)\]/);
      const oMatch = preqStr.match(/o:\s*\[([^\]]*)\]/);

      const parseList = s => s
        ? s.split(',').map(x => x.trim().replace(/'/g, '')).filter(Boolean)
        : [];

      const entry = {
        original: sMatch[1],
        prereqs:  {
          m: parseList(mMatch?.[1] || ''),
          o: parseList(oMatch?.[1] || ''),
        },
      };
      if (force) entry.force = force;
      sections[normalize(sKey)] = entry;
    }

    pages[pageKey.toLowerCase()] = { key: pageKey, sections };
  }

  return pages;
}

// ── Génération d'une entrée fusionnée ─────────────────────────────
function generateEntry(pageKey, sections) {
  const lines = [`  '${pageKey}': {`, `    sections: {`];

  for (const [normKey, data] of Object.entries(sections)) {
    const mStr = data.prereqs.m.map(p => `'${p}'`).join(', ');
    const oStr = data.prereqs.o.map(p => `'${p}'`).join(', ');
    const tag  = data.validated ? ' // ✓ validé' : '';
    const forceStr = data.force ? `, force: '${data.force}'` : '';
    lines.push(`      '${data.original}': { prereqs: { m: [${mStr}], o: [${oStr}] }${forceStr} },${tag}`);
  }

  lines.push(`    },`, `  },`);
  return lines.join('\n');
}

// ── Main ───────────────────────────────────────────────────────────
function main() {
  const generatedPath = path.join(__dirname, 'mappings-generated.js');
  const validatedPath = path.join(__dirname, 'dev-to-hero', 'mappings.js');
  const outputPath    = path.join(__dirname, 'dev-to-hero', 'page-data.js');

  if (!fs.existsSync(generatedPath)) {
    console.error('✗ mappings-generated.js introuvable — lance d\'abord generate-mappings.js');
    process.exit(1);
  }
  if (!fs.existsSync(validatedPath)) {
    console.error('✗ dev-to-hero/mappings.js introuvable');
    process.exit(1);
  }

  console.log('📖 Lecture de mappings-generated.js...');
  const generated = extractMappings(generatedPath);

  console.log('📖 Lecture de mappings.js (validé)...');
  const validated = extractMappings(validatedPath);

  console.log(`\n📊 Pages générées  : ${Object.keys(generated).length}`);
  console.log(`📊 Pages validées  : ${Object.keys(validated).length}`);

  // ── Fusion ──
  const merged  = {};
  let statNew   = 0;
  let statMerge = 0;
  let statKeep  = 0;

  // 1. Partir de la base générée
  for (const [normKey, data] of Object.entries(generated)) {
    merged[normKey] = {
      key:      data.key,
      sections: {},
    };

    // Chercher une version validée correspondante
    const validPage = validated[normKey];

    for (const [normSection, sData] of Object.entries(data.sections)) {
      if (validPage && validPage.sections[normSection]) {
        // Section validée → prioritaire
        merged[normKey].sections[normSection] = {
          ...validPage.sections[normSection],
          validated: true,
        };
        statMerge++;
      } else {
        // Section générée uniquement
        merged[normKey].sections[normSection] = { ...sData, validated: false };
        statNew++;
      }
    }

    // Ajouter les sections validées qui n'existent pas dans le généré
    if (validPage) {
      for (const [normSection, sData] of Object.entries(validPage.sections)) {
        if (!merged[normKey].sections[normSection]) {
          merged[normKey].sections[normSection] = { ...sData, validated: true };
          statKeep++;
        }
      }
    }
  }

  // 2. Ajouter les pages validées qui ne sont pas dans le généré
  for (const [normKey, data] of Object.entries(validated)) {
    if (!merged[normKey]) {
      merged[normKey] = {
        key:      data.key,
        sections: {},
      };
      for (const [normSection, sData] of Object.entries(data.sections)) {
        merged[normKey].sections[normSection] = { ...sData, validated: true };
      }
      statKeep += Object.keys(data.sections).length;
      console.log(`  + Page validée ajoutée : ${data.key}`);
    }
  }

  console.log(`\n✅ Fusion terminée :`);
  console.log(`   ${statMerge} sections validées conservées`);
  console.log(`   ${statNew} sections générées (à valider)`);
  console.log(`   ${statKeep} sections validées sans équivalent généré`);

  // ── Écriture ──
  const entries = Object.values(merged).map(p => generateEntry(p.key, p.sections));

  const header = [
    '// ═══════════════════════════════════════════════════════════════════',
    '//  Dev to Hero — Données des mappings (généré automatiquement)',
    '//  Généré le : ' + new Date().toISOString(),
    '//  Pages couvertes : ' + Object.keys(merged).length,
    '//  NE PAS MODIFIER — utiliser merge-mappings.js pour régénérer',
    '//  Les fonctions sont dans mappings.js',
    '// ═══════════════════════════════════════════════════════════════════',
    '',
    'const PAGE_MAPPINGS = {',
    '',
  ].join('\n');

  const footer = '\n};\n';
  const output = header + entries.join('\n\n') + footer;

  fs.writeFileSync(outputPath, output, 'utf8');
  console.log(`\n📄 Fichier généré : dev-to-hero/page-data.js`);
  console.log('✅ page-data.js mis à jour directement dans dev-to-hero/ — recharge l\'extension !');
}

main();
