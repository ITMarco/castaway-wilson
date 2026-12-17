'use strict';
// The episode lint, headless: plays every episode flat out and lists what breaks the illusion
// (see web/js/qa.js for the checks). Writes out/lint.md and out/lint.json.
//   node lint.js                  every episode once
//   node lint.js --ep fishing     one episode
//   node lint.js --runs 3         each episode three times (stories pick variants at random)
//   node lint.js --strict         fail on warnings too, not only on errors
const fs = require('fs'), path = require('path');
const { page, arg, flag, outDir, browser } = require('./common');

(async () => {
  const b = await browser(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const pageErrors = [];
  // a script that doesn't even load (a syntax error) would leave the page waiting forever: stop at once
  p.on('pageerror', e => { pageErrors.push(e.message); if (/SyntaxError|is not defined/.test(e.message)) { console.error('Page error: ' + e.message); process.exit(1); } });
  const q = new URLSearchParams({ qa: 'lint', state: 'fresh', date: arg('date', '2026-12-20'), runs: arg('runs', '1') });
  if (arg('ep')) q.set('ep', arg('ep'));
  await p.goto(page(q.toString()));
  await p.waitForSelector('body[data-ready="1"]', { timeout: 15 * 60 * 1000 });
  const r = await p.evaluate(() => window.QA_RESULT);
  await b.close();

  const lines = [`# Episode lint`, '', `${r.episodes.length} episodes, ${r.runs} run(s) each. ` +
    (Object.entries(r.totals).map(([k, n]) => `${k}: ${n}`).join(', ') || 'Nothing found.'), ''];
  for (const e of r.episodes) {
    lines.push(`## ${e.title} (${e.id}, ${e.t} s)`, '');
    if (!e.findings.length) { lines.push('clean', ''); continue; }
    for (const f of e.findings) lines.push(`- **${f.kind}** at ${f.t} s: ${f.msg}` + (f.step ? ` (\`${f.step}\`)` : '') + (f.note ? `, ${f.note}` : ''));
    lines.push('');
  }
  if (pageErrors.length) lines.push('## Page errors', '', ...pageErrors.map(m => '- ' + m), '');
  const dir = outDir();
  fs.writeFileSync(path.join(dir, 'lint.md'), lines.join('\n'));
  fs.writeFileSync(path.join(dir, 'lint.json'), JSON.stringify(r, null, 2));
  console.log(lines.join('\n'));

  const errors = (r.totals.error || 0) + pageErrors.length;
  const warnings = Object.entries(r.totals).filter(([k]) => k !== 'error' && k !== 'pop' && k !== 'leftover').reduce((n, [, v]) => n + v, 0);
  console.log(`\n${errors} error(s), ${warnings} warning(s). Report: ${path.join(dir, 'lint.md')}`);
  process.exit(errors || (flag('strict') && warnings) ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
