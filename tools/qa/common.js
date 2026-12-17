'use strict';
// Shared by lint.js and snap.js: where the page is, and where results go.
const path = require('path'), fs = require('fs'), { pathToFileURL } = require('url');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(__dirname, 'out');
const page = query => pathToFileURL(path.join(ROOT, 'web', 'index.html')).href + '?' + query;
const arg = (name, def) => { const i = process.argv.indexOf('--' + name); return i > 0 ? process.argv[i + 1] : def; };
const flag = name => process.argv.includes('--' + name);
function outDir(sub = '') { const d = path.join(OUT, sub); fs.mkdirSync(d, { recursive: true }); return d; }
async function browser() {
  const { chromium } = require('playwright');
  return chromium.launch();
}
module.exports = { ROOT, OUT, page, arg, flag, outDir, browser };
