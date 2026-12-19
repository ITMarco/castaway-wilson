// Turtle pose sheet: every phase of the rigged sea turtle (turtle.js), 8 frames each, big. node turtle-sheet.js out.png [day|night]
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 1200 } });
  p.on('pageerror', e => console.log('ERR', e.stack));
  await p.goto(require('url').pathToFileURL(require('path').resolve(__dirname, '../../web/index.html')).href + '?ep=nap&time=' + (process.argv[3] || 'day'));
  await p.waitForTimeout(1200);
  const url = await p.evaluate(() => {
    SPEED = 0;
    const cols = 8, rowsDef = [
      ['crawl', i => ({ walking: true, stride: i / 8 })],
      ['pit', i => ({ pose: 'pit', t: i / 8 / 0.95 })],
      ['chamber', i => ({ pose: 'chamber', t: i / 8 / 0.42 })],
      ['lay', i => ({ pose: 'lay', t: i * 0.9, tear: true })],
      ['cover', i => ({ pose: 'cover', t: i * 0.28 })],
      ['swim', i => ({ water: -6, t: i / 8 / 0.45 })],
    ];
    const cw = 200, ch = 120, cv2 = document.createElement('canvas'); cv2.width = cw * cols; cv2.height = ch * rowsDef.length;
    const c = cv2.getContext('2d'); c.fillStyle = '#d8e8f0'; c.fillRect(0, 0, cv2.width, cv2.height);
    const C = { foam: '#ffffff' };
    rowsDef.forEach(([name, f], r) => {
      for (let i = 0; i < cols; i++) {
        const o = f(i), t0 = W.t; if (o.t != null) W.t = o.t;
        c.save(); c.translate(i * cw + cw / 2, r * ch + ch * 0.72); c.scale(5, 5);
        c.fillStyle = '#ecd8a4'; c.fillRect(-20, 0, 40, 8);
        const a = Object.assign({ visible: true, x: 0, y: 0, dir: 1, seed: 0, water: null, sink: name === 'lay' || name === 'chamber' ? 0.3 : 0 }, o);
        if (name === 'swim') { a.water = -7; a.y = 0; a.clip = false; }
        // view used for clipping in the sea
        const vk = view; window.view = { left: -100, top: -100, vw: 200, vh: 200 };
        drawTurtle(c, C, a); window.view = vk;
        c.restore(); W.t = t0;
        c.fillStyle = '#333'; c.font = '12px sans-serif'; c.fillText(name + ' ' + i, i * cw + 6, r * ch + 14);
      }
    });
    return cv2.toDataURL('image/png');
  });
  require('fs').writeFileSync(process.argv[2], Buffer.from(url.split(',')[1], 'base64')); await b.close();
})();
