// Galleon sheet: the rigged pirate galleon (galleon.js) at four moments each under sail, hove to
// and cursed, cropped from the real scene so you see her bob, pitch, belly and flog her sails and
// fly her flags. node galleon-sheet.js out.png [day|night] [fresh|pixel]
const { chromium } = require('playwright');
const { page } = require('./common');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('ERR', e.stack));
  await p.goto(page(`ep=nap&state=fresh&time=${process.argv[3] || 'day'}&skin=${process.argv[4] || 'fresh'}`));
  await p.waitForTimeout(1000);
  const url = await p.evaluate(() => {
    SPEED = 0;
    const rows = [['under sail', { vx: 7, ghost: 0 }], ['hove to', { vx: 0, ghost: 0 }], ['cursed', { vx: 0, ghost: 1, gloom: 0 }]];
    const cols = 4, cw = 420, ch = 280, out = document.createElement('canvas'); out.width = cw * cols; out.height = ch * rows.length;
    const c = out.getContext('2d'), g = W.props.galleon;
    W.bubbles = {}; W.wilson.away = true;
    rows.forEach(([name, o], r) => {
      for (let i = 0; i < cols; i++) {
        Object.assign(g, { state: 'rest', x: 0, dir: 1, k: 1.45, speed: 0, wake: [], flash: 0, fade: 0, lit: 0 }, o);
        g.lx = null; W.t = 10 + i * 0.85;
        if (o.vx) for (let j = 0; j < 40; j++) g.wake.push({ x: -19.8 * 1.45 - j * 1.05, age: j * 0.15, v: 1 });
        render();
        const k = view.s * view.px, w = 110 * k, h = w * ch / cw;
        c.drawImage(cv, (g.x - 52 - view.left) * k, (HORIZON - 70 - view.top) * k, w, h, i * cw, r * ch, cw, ch);
        c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(i * cw, r * ch, 150, 20);
        c.fillStyle = '#fff'; c.font = '13px sans-serif'; c.fillText(`${name}  t+${(i * 0.85).toFixed(2)}s`, i * cw + 6, r * ch + 14);
      }
    });
    return out.toDataURL('image/png');
  });
  require('fs').writeFileSync(process.argv[2], Buffer.from(url.split(',')[1], 'base64')); await b.close();
})();
