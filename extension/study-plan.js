// Export du « plan d'étude » de la page (bouton du résumé, MDN et javascript.info) :
// un fichier HTML autonome qui liste les sections par niveau, avec leurs
// prérequis et ce que l'utilisateur a déjà lu ou maîtrisé.
// Tout texte venant de la page passe par escapeHtml (utils.js) : un titre
// piégé ne doit pas pouvoir s'exécuter à l'ouverture du fichier.

const STUDY_PLAN_STYLE = `
  body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; background: #f4f5ff; margin: 0; padding: 24px; color: #333; }
  .card { background: white; border-radius: 16px; padding: 28px 32px; max-width: 780px; margin: 0 auto; box-shadow: 0 4px 24px rgba(0,0,0,.08); }
  h1 { margin: 0; font-size: 22px; color: #3a40a0; }
  h2 { margin: 4px 0 20px; font-size: 17px; font-weight: 400; color: #555; }
  .stats { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 20px; padding: 16px; background: #f8f9ff; border-radius: 10px; border: 1px solid #e0e4ff; }
  .stat { padding: 4px 12px; border-radius: 12px; font-size: 13px; font-weight: 600; background: #e8eaf6; color: #3a40a0; }
  .bar { height: 8px; background: #e8eaf6; border-radius: 4px; overflow: hidden; }
  .bar div { height: 100%; background: linear-gradient(90deg, #28a745, #3a40a0); border-radius: 4px; }
  .percent { font-size: 12px; color: #888; margin: 4px 0 20px; text-align: right; }
  .level { display: inline-block; padding: 6px 16px; border-radius: 20px; border: 1px solid; font-weight: 700; font-size: 14px; margin: 16px 0 12px; }
  .item { background: white; border-radius: 8px; padding: 12px 16px; margin-bottom: 8px; border-left: 4px solid; box-shadow: 0 1px 4px rgba(0,0,0,.07); }
  .item-title { font-weight: 600; color: #1a1a2e; font-size: 14px; }
  .prereqs { margin-top: 6px; font-size: 12px; color: #666; }
  .chip { display: inline-block; margin: 2px 4px 2px 0; padding: 2px 8px; border-radius: 10px; font-size: 11px; border: 1px solid; }
  .chip.required { background: #fff3cd; color: #7a5c00; border-color: #ffc107; }
  .chip.optional { background: #f0f0f0; color: #555; border-color: #ddd; }
  .chip.approached { background: #ff8c00; color: white; border-color: #e07800; font-weight: bold; }
  .chip.mastered { background: #d4edda; color: #155724; border-color: #28a745; text-decoration: line-through; }
  .level.beginner, .stat.beginner { background: #d4edda; color: #155724; border-color: #28a745; }
  .level.intermediate, .stat.intermediate { background: #fff3cd; color: #7a5c00; border-color: #ffc107; }
  .level.advanced, .stat.advanced { background: #f8d7da; color: #721c24; border-color: #dc3545; }
  .item.beginner { border-left-color: #28a745; }
  .item.intermediate { border-left-color: #ffc107; }
  .item.advanced { border-left-color: #dc3545; }
  footer { margin-top: 24px; padding-top: 16px; border-top: 1px solid #eee; font-size: 11px; color: #bbb; text-align: center; }
`;

// Une pastille de prérequis : ★ obligatoire, ○ facultatif ; couleur selon l'état.
function studyPlanChip(name, required, mastered) {
  const state = readPrereqState(mastered, name);
  const stateClass = ['', 'approached', 'mastered'][state];
  const suffix = ['', ' 👁', ' ✓'][state];
  const symbol = required ? '★' : '○';
  const kind = required ? 'required' : 'optional';
  return `<span class="chip ${kind} ${stateClass}">${symbol} ${escapeHtml(name)}${suffix}</span>`;
}

function studyPlanItem(item, readSections, mastered, S) {
  const icon = readSections[item.key] ? '✅' : '⬜';
  const chips = [
    ...item.prerequisite.mandatory.map((name) => studyPlanChip(name, true, mastered)),
    ...item.prerequisite.optional.map((name) => studyPlanChip(name, false, mastered)),
  ];
  const prereqs = chips.length > 0 ? `<div class="prereqs">📌 ${S.prerequisites} : ${chips.join('')}</div>` : '';
  return `
    <div class="item ${item.level}">
      <span style="font-size:18px">${icon}</span>
      <span class="item-title">${escapeHtml(item.title)}</span>
      ${prereqs}
    </div>`;
}

async function exportStudyPlan(page, S) {
  // Relu au moment du clic : l'utilisateur a pu cocher des choses depuis l'affichage.
  const stored = await chrome.storage.local.get(['masteredPrereqs', 'readSections']);
  const mastered = stored.masteredPrereqs || {};
  const readSections = stored.readSections || {};

  const { counts } = page;
  const pageTitle = document.title.replace(' | MDN', '').trim();
  const total = counts.beginner + counts.intermediate + counts.advanced;
  const read = page.studyItems.filter((item) => readSections[item.key]).length;
  const percent = total > 0 ? Math.round((read / total) * 100) : 0;

  let sections = '';
  for (const level of LEVELS) {
    const items = page.studyItems.filter((item) => item.level === level);
    if (items.length === 0) continue;
    sections += `<div class="level ${level}">${levelLabel(level, S).text}</div>`;
    sections += items.map((item) => studyPlanItem(item, readSections, mastered, S)).join('');
  }

  const html = `<!DOCTYPE html>
<html lang="${S.dateLocale.slice(0, 2)}">
<head>
<meta charset="UTF-8">
<title>${S.studyPlan} — ${escapeHtml(pageTitle)}</title>
<style>${STUDY_PLAN_STYLE}</style>
</head>
<body>
<div class="card">
  <h1>📋 ${S.studyPlan}</h1>
  <h2>${escapeHtml(pageTitle)}</h2>
  <div class="stats">
    <span class="stat beginner">${S.beginner} : ${counts.beginner}</span>
    <span class="stat intermediate">${S.intermediate} : ${counts.intermediate}</span>
    <span class="stat advanced">${S.advanced} : ${counts.advanced}</span>
    <span class="stat">⏱ ${page.readingMinutes} min</span>
    <span class="stat">📖 ${read}/${total} (${percent}%)</span>
  </div>
  <div class="bar"><div style="width:${percent}%"></div></div>
  <div class="percent">${S.progress} : ${percent}%</div>
  ${sections}
  <footer>${S.generatedBy} <strong>Dev to Hero</strong> · devtohero.com · ${new Date().toLocaleDateString(S.dateLocale)}</footer>
</div>
</body>
</html>`;

  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
  link.download = `plan-etude-${pageTitle.replace(/\s+/g, '-').toLowerCase()}.html`;
  link.click();
  URL.revokeObjectURL(link.href);
}
