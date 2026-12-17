'use strict';
// Contact sheets, to see the finesse at a glance and to compare before and after a change.
//   out/poses/   the QA pose sheet (props in hand, hands marked) frozen at a few moments, both ways
//   out/episodes/<id>.jpg   one sheet per episode: a frame each time Wilson changes what he does
//   node snap.js                 everything
//   node snap.js --poses         only the pose sheets
//   node snap.js --ep fishing    one episode (several: --ep fishing,timber)
//   node snap.js --skin pixel    the pixel look (default fresh), --time night
//   node snap.js --wide          whole-scene frames instead of close-ups around Wilson
const fs = require('fs'), path = require('path');
const { page, arg, flag, outDir, browser } = require('./common');

const save = (file, dataUrl) => fs.writeFileSync(file, Buffer.from(dataUrl.split(',')[1], 'base64'));

async function poseSheets(b) {
  const dir = outDir('poses');
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  for (const mode of ['props', '1']) for (const dir1 of ['-1', '1']) for (const at of (mode === 'props' ? ['0.4', '1.1', '1.8', '2.5'] : ['1.1'])) {
    await p.goto(page(new URLSearchParams({ qa: mode, at, dir: dir1, time: arg('time', 'day') }).toString()));
    await p.waitForSelector('body[data-ready="1"]');
    await p.waitForTimeout(150);
    const file = path.join(dir, `${mode === '1' ? 'all' : 'props'}-${dir1 === '1' ? 'right' : 'left'}-${at}.png`);
    await p.screenshot({ path: file });
    console.log(file);
  }
  await p.close();
}

async function episodeSheet(b, id) {
  const p = await b.newPage({ viewport: { width: 960, height: 540 } });
  await p.goto(page(new URLSearchParams({ ep: id, zoom: '1.2', state: 'fresh', skin: arg('skin', 'fresh'), time: arg('time', 'day'), date: arg('date', '2026-12-20') }).toString()));
  await p.waitForTimeout(600);
  const url = await p.evaluate(wide => {
    SPEED = 0;   // the page's own loop stops moving the story; we step it here
    document.querySelectorAll('.ui, .card, #card').forEach(e => { e.style.display = 'none'; });
    const ep = current, shots = [], MAX = 24, TW = 400, TH = 225;
    let t = 0, lastAnim = null, lastShot = -9, lastGear = null;
    const grab = why => {
      render();
      const c = document.createElement('canvas'); c.width = TW; c.height = TH;
      if (wide) c.getContext('2d').drawImage(cv, 0, 0, TW, TH);
      else {
        // a close-up 64 world units tall round Wilson, where the finesse is
        const k = view.s * view.px, h = 64 * k, w = h * TW / TH, g = W.wilson;
        const sx = clamp((g.x - view.left) * k - w / 2, 0, cv.width - w), sy = clamp((GROUND - 24 - view.top) * k - h / 2, 0, cv.height - h);
        c.getContext('2d').drawImage(cv, sx, sy, w, h, 0, 0, TW, TH);
      }
      shots.push({ c, label: `${t.toFixed(1)} s  ${why}` }); lastShot = t;
    };
    while (current === ep && t < 420) {
      updateWorld(0.05); t += 0.05;
      if (current !== ep) break;
      const g = W.wilson, gear = g.pose && g.pose.gear;
      if ((g.anim !== lastAnim && t - lastShot > 1.2) || (gear && gear !== lastGear)) { lastAnim = g.anim; grab(g.anim + (gear ? ' + ' + gear : '')); }
      lastGear = gear || null;
    }
    // too many: keep an even spread
    const keep = shots.length <= MAX ? shots : Array.from({ length: MAX }, (_, i) => shots[Math.round(i * (shots.length - 1) / (MAX - 1))]);
    const cols = 4, rows = Math.ceil(keep.length / cols), pad = 6, lab = 18;
    const sheet = document.createElement('canvas'); sheet.width = cols * (TW + pad) + pad; sheet.height = rows * (TH + lab + pad) + pad + 26;
    const x = sheet.getContext('2d');
    x.fillStyle = '#f6efe0'; x.fillRect(0, 0, sheet.width, sheet.height);
    x.fillStyle = '#203040'; x.font = 'bold 16px sans-serif'; x.fillText(`${ep.title || ep.id} (${ep.id})`, pad, 19);
    x.font = '12px sans-serif';
    keep.forEach((s, i) => {
      const cx = pad + (i % cols) * (TW + pad), cy = 26 + pad + Math.floor(i / cols) * (TH + lab + pad);
      x.drawImage(s.c, cx, cy); x.fillText(s.label, cx + 2, cy + TH + 13);
    });
    return sheet.toDataURL('image/jpeg', 0.85);
  }, flag('wide'));
  const file = path.join(outDir('episodes'), id + '.jpg');
  save(file, url); console.log(file);
  await p.close();
}

(async () => {
  const b = await browser();
  const onlyPoses = flag('poses'), ep = arg('ep');
  if (!ep) await poseSheets(b);
  if (!onlyPoses) {
    let ids = ep ? ep.split(',') : null;
    if (!ids) { const p = await b.newPage(); await p.goto(page('qa=none')); ids = await p.evaluate(() => EPISODES.map(e => e.id)); await p.close(); }
    for (const id of ids) await episodeSheet(b, id);
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(2); });
