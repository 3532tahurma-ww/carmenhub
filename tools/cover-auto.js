// CarmenHub - picks the cover scene of a story from its Turkish text and draws it with Carmen's figure engine.
// Used by tools/build-covers.ps1 after portrait-auto.js; covers.json (story id -> scene, night, pose, expr, outfit, colors) overrides it.
// Covers are book-jacket style: standing, dressed figures (portrait-auto.js wardrobe), never a bed or bathroom scene.
const COVER = (() => {
  const low = s => String(s || '').toLocaleLowerCase('tr');
  const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; h ^= h >>> 13; return Math.imul(h, 2654435761) >>> 0; };
  const SCENE = Object.fromEntries(Object.entries(SC_PLACES).map(([k, v]) => [k, v[1]])); // js/scenes.js
  const POSE = ['hip', 'three', 'over', 'lean', 'smile', 'shy'];
  // clothes that suit the place; elsewhere the portrait's own outfit stays
  const WEAR = {
    gym: [{ ust: 'tisort', alt: 'tayt' }, { ust: 'tisort', alt: 'esofman' }], kitchen: [{ ust: 'tisort', alt: 'kot' }, { elbise: 'triko' }, { ust: 'kazak', alt: 'kot' }],
    home: [{ ust: 'kazak', alt: 'kot' }, { elbise: 'triko' }, { ust: 'hirka', alt: 'kot' }, { ust: 'bluz', alt: 'kot' }], office: [{ elbise: 'ofistakim' }, { ust: 'satengomlek', alt: 'kalem' }, { ust: 'blazer', alt: 'kumas' }],
    school: [{ ust: 'hirka', alt: 'kot' }, { ust: 'gomlek', alt: 'kalem' }, { ust: 'blazer', alt: 'kumas' }], hospital: [{ ust: 'gomlek', alt: 'kumas' }, { ust: 'blazer', alt: 'kumas' }], farm: [{ ust: 'gomlek', alt: 'kot' }, { elbise: 'yazlik' }],
    park: [{ elbise: 'yazlik' }, { ust: 'hirka', alt: 'kot' }], beach: [{ elbise: 'yazlik' }, { elbise: 'gomlekelbise' }, { ust: 'bluz', alt: 'midi' }], cafe: [{ elbise: 'triko' }, { ust: 'hirka', alt: 'kot' }], car: [{ ust: 'bluz', alt: 'kot' }, { ust: 'hirka', alt: 'kot' }]
  };
  const wear = (scene, id) => { const a = WEAR[scene]; return a ? a[hash(id + scene) % a.length] : null; };
  const BG_TOP = { kitchen: .07 }; // where the visible band of the scene starts (default .26)
  function backdrop(F, g, S, c) {
    if (c.scene !== 'elevator') { F.scene(g, S, c.scene, c.night, null); return; }
    const R = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x * S / 100, y * S / 100, w * S / 100, h * S / 100); };
    const m = g.createLinearGradient(0, 0, S, 0); ['#8d929c', '#c9ced6', '#9aa0ab', '#d5d9e0', '#878c97'].forEach((q, i) => m.addColorStop(i / 4, q));
    R(0, 0, 100, 100, m); R(0, 26, 100, 5, '#3a3f4a'); R(24, 31, .8, 69, '#5a606c'); R(58, 31, .5, 69, '#4a505c'); R(92, 31, .8, 69, '#5a606c');
    R(42, 27, 10, 3, '#14161c'); R(45, 27.7, 1.2, 1.6, '#ff7a3c'); R(47.4, 27.7, 1.2, 1.6, '#ff7a3c');
    R(7, 42, 10, 26, '#6b717d'); for (let y = 0; y < 5; y++) for (let x = 0; x < 2; x++) { g.fillStyle = y === 1 && x ? '#ffc46b' : '#e8ebf0'; g.beginPath(); g.arc((10 + x * 4) * S / 100, (45 + y * 4.8) * S / 100, S * .012, 0, 7); g.fill(); }
    R(0, 76, 100, 1.4, '#5a606c');
  }
  const count = (t, re) => (t.match(re) || []).length;

  function pick(s, text, over) {
    const head = low([s.title, (s.tags || []).join(' , '), s.summary].join(' , ')), body = low(text), seed = hash(s.id);
    let scene = '', best = 2;
    for (const [k, re] of Object.entries(SCENE)) {
      const n = (count(head, re) * 8 + Math.min(12, count(body, re))) * (k === 'home' ? .6 : 1);
      if (n > best) { best = n; scene = k; }
    }
    const opening = head + ' ' + body.slice(0, 2500);
    const night = count(opening, /gece|akşam|karanlık|ay ışığı/g) > count(opening, /sabah|öğle|güneş|pazar günü/g);
    return { scene, night, pose: POSE[seed % POSE.length], ...over };
  }

  // visible window in figure units (a figure is ~100 tall): 16:9, from just above the head to the waist
  const VW = 94, VH = VW * 9 / 16, TOP = -111, SQ = 124;
  const SLOTS = { 1: [[62, 1]], 2: [[77, .95], [49, 1]], 3: [[82, .91], [37, .91], [60, 1]] }; // drawn back to front: [x, scale]

  // cast: [{ L, d }], the main character first; returns a W-wide 16:9 canvas
  function draw(F, cast, c, color, W) {
    const k = W / VW, S = Math.ceil(SQ * k), H = Math.round(W * 9 / 16), x0 = (S - W) / 2, y0 = S * .3;
    const sq = document.createElement('canvas'), fl = document.createElement('canvas');
    sq.width = sq.height = fl.width = fl.height = S;
    const g = sq.getContext('2d'), fg = fl.getContext('2d'), n = Math.min(3, cast.length);
    backdrop(F, g, S, c);
    // the visible window gets the whole width of the scene, slightly out of focus; night and category colour go behind the figures
    const bg = document.createElement('canvas'); bg.width = bg.height = W; backdrop(F, bg.getContext('2d'), W, c);
    g.filter = `blur(${W / 640}px)`; g.drawImage(bg, x0, y0 - W * (BG_TOP[c.scene] ?? .26)); g.filter = 'none';
    g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = c.night ? '#6f6a9e' : '#e6dde0'; g.fillRect(0, 0, S, S); g.restore();
    const tint = g.createLinearGradient(x0, 0, x0 + W * .6, 0); tint.addColorStop(0, color + 'c0'); tint.addColorStop(1, color + '00'); g.fillStyle = tint; g.fillRect(0, 0, S, S);
    cast.slice(0, n).reverse().forEach(({ L, d }, i) => {
      const [x, z] = SLOTS[n][i], lead = i === n - 1;
      const pose = lead ? c.pose : POSE[(POSE.indexOf(c.pose) + i + 1) % POSE.length], e = lead && c.expr || d.expr;
      F.draw(fg, x0 + x * k, y0 - TOP * k * z - (1 - z) * 20 * k, 100 * k * z / L.h, { pose, t: 2, look: L, dir: x > 60 && n > 1 ? -1 : 1, expr: typeof e === 'object' ? F.exprOf(e) : e });
    });
    F.sceneLight(g, fl, S, c.scene, c.night);
    const out = document.createElement('canvas'); out.width = W; out.height = H;
    const o = out.getContext('2d'); o.drawImage(sq, x0, y0, W, H, 0, 0, W, H);
    const foot = o.createLinearGradient(0, H * .5, 0, H); foot.addColorStop(0, 'rgba(15,8,20,0)'); foot.addColorStop(1, 'rgba(15,8,20,.62)'); o.fillStyle = foot; o.fillRect(0, 0, W, H);
    return out;
  }
  // player layers: the empty place, and one person on a transparent canvas (head to hips) with four faces
  function place(F, scene, night, W) {
    const out = document.createElement('canvas'), sq = document.createElement('canvas'), H = W * 9 / 16; out.width = sq.width = sq.height = W; out.height = H;
    backdrop(F, sq.getContext('2d'), W, { scene, night });
    const o = out.getContext('2d'); o.filter = `blur(${W / 1280}px)`; o.drawImage(sq, 0, -W * (BG_TOP[scene] ?? .26)); o.filter = 'none';
    o.globalCompositeOperation = 'multiply'; o.fillStyle = night ? '#8680b4' : '#f2eaec'; o.fillRect(0, 0, W, H);
    return out;
  }
  function cutouts(F, { L, d }, id) {
    const k = 10, W = 54 * k, H = 62 * k, pose = POSE[hash(id) % POSE.length], out = {};
    for (const [x, e] of Object.entries({ c: d.expr, b: { ...F.exprOf(d.expr), lid: 1 }, g: 'laugh', s: 'surprised', y: 'shy' })) {
      const fl = document.createElement('canvas'), sh = document.createElement('canvas'), cv = document.createElement('canvas'); fl.width = sh.width = cv.width = W; fl.height = sh.height = cv.height = H;
      F.draw(fl.getContext('2d'), W / 2, -TOP * k, 100 * k / L.h, { pose, t: 2, look: L, dir: -1, expr: typeof e === 'object' ? F.exprOf(e) : e });
      const s = sh.getContext('2d'), g = cv.getContext('2d'); s.drawImage(fl, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = '#4a2236'; s.fillRect(0, 0, W, H);
      g.globalAlpha = .75; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.drawImage(sh, Math.cos(a) * 1.8, Math.sin(a) * 1.8); } g.globalAlpha = 1; g.drawImage(fl, 0, 0);
      out[x] = cv;
    }
    // blink: only the pixels that differ from the calm face (a small overlay)
    const a = out.c.getContext('2d').getImageData(0, 0, W, H).data, bg = out.b.getContext('2d'), m = bg.getImageData(0, 0, W, H);
    for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - m.data[i]) + Math.abs(a[i + 1] - m.data[i + 1]) + Math.abs(a[i + 2] - m.data[i + 2]) < 8) m.data[i + 3] = 0;
    bg.putImageData(m, 0, 0);
    return out;
  }
  return { pick, wear, draw, place, cutouts };
})();
