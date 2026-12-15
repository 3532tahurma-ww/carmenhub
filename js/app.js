/*
 * CarmenHub - hikâye okuyucu
 * Hikâyeler stories.json'dan + İçe aktar ekranından (localStorage) gelir.
 */
(() => {
  const $ = s => document.querySelector(s);
  const view = $('#view');
  const LS = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem('ch.' + k)) ?? d; } catch { return d; } },
    set: (k, v) => localStorage.setItem('ch.' + k, JSON.stringify(v))
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let DB = { categories: [], profiles: [], stories: [], countries: [], places: [] };
  let cat = 'all';
  let tagSel = [];
  let tagsOpen = false;
  let unreadOnly = false;
  let showAll = false;

  const toast = msg => {
    let t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.append(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 1800);
  };
  const download = (name, obj) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' }));
    a.download = name; a.click();
  };

  // --- yaş girişi ---
  if (!LS.get('adult', false)) {
    $('#gate').hidden = false;
    $('#gate-yes').onclick = () => { LS.set('adult', true); $('#gate').hidden = true; };
  }

  // --- PIN kilidi + arka planda bulanıklaştırma ---
  async function hashPin(pin) {
    const b = new TextEncoder().encode('carmenhub:' + pin);
    if (crypto.subtle) return [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('');
    return String([...b].reduce((h, c) => (h * 31 + c) >>> 0, 7));
  }
  const lock = () => {
    if (!LS.get('pin', '')) return;
    $('#lock').hidden = false; $('#lock-pin').value = ''; $('#lock-err').textContent = '';
    setTimeout(() => $('#lock-pin').focus(), 50);
  };
  const tryUnlock = async () => {
    if (await hashPin($('#lock-pin').value) === LS.get('pin', '')) $('#lock').hidden = true;
    else { $('#lock-err').textContent = 'Yanlış PIN'; $('#lock-pin').value = ''; }
  };
  $('#lock-go').onclick = tryUnlock;
  $('#lock-pin').onkeydown = e => { if (e.key === 'Enter') tryUnlock(); };
  lock();
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      hiddenAt = Date.now();
      if (LS.get('blur', true)) document.body.classList.add('blurred');
    } else {
      document.body.classList.remove('blurred');
      if (Date.now() - hiddenAt >= LS.get('lockAfter', 30) * 1000) lock();
    }
  });

  // --- tema + okuma ayarları ---
  // [ikon, ad, açılma koşulu (yoksa baştan açık), önizleme]
  const THEMES = {
    dark: ['🌙', 'Koyu', '', 'linear-gradient(135deg,#0e0c0d 55%,#d4577a 55%)'],
    light: ['☀️', 'Açık', '', 'linear-gradient(135deg,#f6f3f1 55%,#d4577a 55%)'],
    sepia: ['📜', 'Sepya', '', 'linear-gradient(135deg,#efe6d0 55%,#7d6c55 55%)'],
    kitap: ['📖', 'Eski Kitap', '', 'repeating-linear-gradient(0deg,#e9dfc7 0 6px,#e3d7bb 6px 7px),#e9dfc7'],
    ege: ['🌊', 'Ege Yazı', '', 'linear-gradient(180deg,#f7fbfd 50%,#1f7fbf 50% 80%,#ffc93c 80%)'],
    gece: ['🕯️', 'Gece Lambası', '7 gecelik seri', 'radial-gradient(circle at 50% 30%,#e8a24a 0 12%,#3a2414 40%,#120d0a 70%)'],
    kirmizi: ['🏮', 'Kırmızı Işık', 'Kırmızı Işık türünden 3 hikâye oku', 'linear-gradient(135deg,#14060a 50%,#ff3d7f 50% 60%,#220c12 60%)'],
    edina: ['🎓', 'Edina', 'Edina\'da geçen 3 hikâye oku', 'linear-gradient(90deg,#5b3fa8 33%,#fff 33% 66%,#2c5aa0 66%)'],
    saten: ['🖤', 'Saten', 'Zevk Okuması\'nda ilk 🏅 madalya', 'linear-gradient(160deg,#1b1916 45%,#e6c98a 50%,#a8823d 55%,#0f0e0d 60%)'],
    telefon: ['📱', 'Telefon', 'Hikâyelerden 5 fotoğraf gelsin', 'linear-gradient(180deg,#2a9d8f 0 22%,#eef1f5 22%),#eef1f5']
  };
  const TH_OWN = ['kitap', 'ege', 'gece', 'kirmizi', 'edina', 'saten', 'telefon']; // kendi vurgu rengi olanlar
  let curMood = '';
  const thIsOpen = k => !!THEMES[k] && (!THEMES[k][2] || LS.get('thOpen', []).includes(k));
  const thAuto = () => { const h = new Date().getHours(); return h >= 7 && h < 18 ? 'light' : h >= 18 && h < 23 ? 'sepia' : thIsOpen('gece') ? 'gece' : 'dark'; };
  const applyTheme = t => {
    if (LS.get('themeAuto', false)) t = thAuto();
    if (!THEMES[t]) t = 'dark';
    document.documentElement.dataset.theme = t; $('#theme').textContent = THEMES[t][0];
  };
  applyTheme(LS.get('theme', 'dark'));
  setInterval(() => { if (LS.get('themeAuto', false)) applyTheme(''); }, 6e5);
  $('#theme').onclick = () => {
    const ks = Object.keys(THEMES).filter(thIsOpen), t = ks[(ks.indexOf(document.documentElement.dataset.theme) + 1) % ks.length];
    LS.set('themeAuto', false); LS.set('theme', t); applyTheme(t); toast(`${THEMES[t][0]} ${THEMES[t][1]}`);
  };
  const applyCards = () => { document.documentElement.dataset.cards = LS.get('cards', 'kapak'); };
  applyCards();

  const ACCENTS = { rose: ['#d4577a', '#fff'], wine: ['#a8324a', '#fff'], orange: ['#ff9000', '#000'], purple: ['#9b6bff', '#fff'], teal: ['#1abc9c', '#000'] };
  if (LS.get('uiv', 1) < 2) { const r0 = LS.get('reader', null); if (r0 && (r0.accent === 'orange' || r0.accent === 'pink' || r0.accent === 'red')) { r0.accent = 'rose'; LS.set('reader', r0); } LS.set('uiv', 2); }
  if (LS.get('uiv', 1) < 3) { const r0 = LS.get('reader', null); if (r0 && r0.font === 'sans') { r0.font = 'serif'; LS.set('reader', r0); } LS.set('uiv', 3); }
  const rset = () => ({ size: 17, lh: 1.75, font: 'serif', book: false, accent: 'rose', say: true, focus: true, gloss: true, mood: true, ...LS.get('reader', {}) });
  let RS = rset();
  const applyReader = () => {
    const r = RS = rset(), st = document.documentElement.style, a = ACCENTS[r.accent] || ACCENTS.rose;
    st.setProperty('--rs', r.size + 'px');
    st.setProperty('--rlh', r.lh);
    st.setProperty('--rf', r.font === 'serif' ? 'var(--serif)' : 'inherit');
    document.documentElement.classList.toggle('book', !!r.book);
    st.setProperty('--c', a[0]);
    st.setProperty('--on-c', a[1]);
    document.documentElement.classList.toggle('no-say', !r.say);
    document.documentElement.classList.toggle('no-gl', !r.gloss);
    if (!r.focus) document.body.classList.remove('hide-bars');
  };
  applyReader();

  function readerPanel(el) {
    const r = rset(), th = document.documentElement.dataset.theme, auto = LS.get('themeAuto', false);
    const b = (attrs, label, on) => `<button class="btn${on ? ' on' : ''}" ${attrs}>${label}</button>`;
    el.innerHTML = `<div class="panel rs">
      <div><span>Yazı boyutu</span>${b('data-k="size" data-d="-1"', 'A−')}<b>${r.size}px</b>${b('data-k="size" data-d="1"', 'A+')}</div>
      <div><span>Satır aralığı</span>${[1.5, 1.75, 2].map(v => b(`data-k="lh" data-v="${v}"`, v, r.lh === v)).join('')}</div>
      <div><span>Yazı tipi</span>${b('data-k="font" data-v="sans"', 'Sans', r.font === 'sans')}${b('data-k="font" data-v="serif"', '<span style="font-family:var(--serif)">Serif</span>', r.font === 'serif')}</div>
      <div><span>Düzen</span>${b('data-k="book" data-v=""', '¶ Paragraf', !r.book)}${b('data-k="book" data-v="1"', '📖 Kitap', r.book)}</div>
      <div><span>Tema</span>${Object.entries(THEMES).map(([k, [ic, n, req]]) => thIsOpen(k) ? b(`data-th="${k}"`, `${ic} ${n}`, th === k && !auto) : `<button class="btn lk" data-th="${k}" title="${esc(req)}">🔒 ${n}</button>`).join('')}${b('data-auto="1"', '🕐 Saate göre', auto)}</div>
      <div><span>Vurgu rengi</span>${Object.entries(ACCENTS).map(([k, [c]]) => `<button class="swatch${r.accent === k ? ' on' : ''}" data-k="accent" data-v="${k}" style="--sw:${c}" title="${k}"></button>`).join('')}${TH_OWN.includes(th) ? '<small class="meta">Bu temanın kendi rengi var</small>' : ''}</div>
      <div><span>Kartlar</span>${[['kapak', '📕 Kapak'], ['polaroid', '📸 Polaroid'], ['mektup', '💌 Mektup']].map(([k, n]) => b(`data-cards="${k}"`, n, LS.get('cards', 'kapak') === k)).join('')}</div>
      <div><span>Okuma</span>${b('data-k="say"', '💬 Konuşmaları vurgula', r.say)}${b('data-k="focus"', '🧘 Odak modu', r.focus)}${b('data-k="rhythm"', '🎵 Ritim modu', r.rhythm)}${b('data-k="gloss"', '🔎 Ayrıntı panelleri', r.gloss)}${b('data-k="mood"', '🎭 Hikâyenin havası', r.mood)}</div>
    </div>`;
    el.onchange = null;
    el.onclick = e => {
      const x = e.target.closest('button');
      if (!x) return;
      if (x.dataset.th) {
        if (!thIsOpen(x.dataset.th)) return toast(`🔒 ${THEMES[x.dataset.th][1]}: ${THEMES[x.dataset.th][2]}`);
        LS.set('themeAuto', false); LS.set('theme', x.dataset.th); applyTheme(x.dataset.th);
      } else if (x.dataset.auto) { LS.set('themeAuto', !LS.get('themeAuto', false)); applyTheme(LS.get('theme', 'dark')); }
      else if (x.dataset.cards) { LS.set('cards', x.dataset.cards); applyCards(); }
      else {
        const r = rset(), k = x.dataset.k;
        r[k] = k === 'size' ? Math.min(26, Math.max(13, r.size + +x.dataset.d)) : k === 'lh' ? +x.dataset.v : k === 'say' || k === 'focus' || k === 'rhythm' || k === 'gloss' || k === 'mood' ? !r[k] : k === 'book' ? !!x.dataset.v : x.dataset.v;
        LS.set('reader', r); applyReader();
        if (k === 'mood') document.documentElement.dataset.mood = r.mood ? curMood : '';
      }
      readerPanel(el);
    };
  }

  // --- veri ---
  let impC = null, allC = null, peopleC = null, relC = null, newestC = null;
  const invalidate = () => { impC = allC = peopleC = relC = newestC = null; };
  const newestDate = () => newestC ??= allStories().reduce((m, s) => (s.date || '') > m ? s.date : m, '');
  const isNewS = s => !!s.date && s.date === newestDate();
  const imported = () => impC ??= LS.get('imported', []);
  const setImported = v => { LS.set('imported', v); invalidate(); };
  const allStories = () => allC ??= [...imported(), ...DB.stories];
  const byId = id => allStories().find(s => s.id === id);
  const catOf = id => DB.categories.find(c => c.id === id) || { id, name: id, icon: '📖' };
  const countryOf = id => DB.countries.find(c => c.id === id);
  const flag = c => `<div class="flag">${(c.colors || []).map(x => `<i style="background:${esc(x)}"></i>`).join('')}</div>`;
  const placeOf = id => DB.places.find(m => m.id === id);
  const placesOf = s => DB.places.filter(m => (m.stories || []).includes(s.id));
  const placeTile = m => `<a class="cat-tile" href="#/m/${encodeURIComponent(m.id)}"><span>${m.icon || '📍'}</span><b>${esc(m.name)}</b><small>${(m.stories || []).filter(byId).length} hikâye</small></a>`;
  const CAT_COLOR = {
    deephug: '#e07a5f', olay: '#8e7dbe', sohbet: '#4a90d9', romantik: '#9b59b6', parti: '#ff4fa3', surtme: '#ff5722',
    korunma: '#2ecc71', icerde: '#c0392b', onsevisme: '#e84393', masaj: '#16a085', yasak: '#3d9970', hamilelik: '#f39c9c',
    hakimiyet: '#b8860b', fetis: '#6c5b7b', riskli: '#e67e22', gunluk: '#a0785a', saklambac: '#7f8c8d', eskort: '#d4af37',
    fantastik: '#5b3cc4', adim: '#27ae60', oyun: '#2980b9', kizlar: '#fd79a8', sikisma: '#a0522d', pembegaz: '#ff69b4',
    buyume: '#ff8c69', kondomkural: '#00b894', meisove: '#8e2442', tukenmez: '#6c5ce7', gosteri: '#f1c40f', genshin: '#48b0d5',
    tedavi: '#1abc9c', selale: '#0984e3', gazino: '#b03a2e', rekabet: '#f9a825', ego: '#e74c3c', rolplay: '#1f3a93', kirmizi: '#d7263d', izleme: '#0e9aa7', boga: '#7b4a2a'
  };
  const catColor = id => { const c = catOf(id); return c.color || CAT_COLOR[c.id] || `hsl(${hue(String(c.id))} 60% 50%)`; };
  const emptyBox = (icon, text) => `<div class="empty"><span class="empty-ic">${icon}</span>${text}</div>`;
  const favs = () => LS.get('favs', []);
  const progress = () => LS.get('progress', {});
  const ratings = () => LS.get('ratings', {});
  const isRead = (p, id) => (p[id] || 0) >= 0.98;

  const fullText = s => s.text || (s.messages || []).map(m => m.text).join(' ');
  const wc = new WeakMap(), hay = new WeakMap();
  function words(s) {
    if (!wc.has(s)) wc.set(s, fullText(s).split(/\s+/).filter(Boolean).length);
    return wc.get(s);
  }
  const mins = s => Math.max(1, Math.round(words(s) / 200));
  function hayOf(s) {
    if (!hay.has(s)) hay.set(s, [s.title, s.summary, s.series, ...(s.tags || []), ...(s.characters || []), fullText(s)].join(' ').toLocaleLowerCase('tr'));
    return hay.get(s);
  }

  const SORTS = { new: 'En yeni', old: 'En eski', long: 'En uzun', short: 'En kısa', rating: 'En yüksek puan', title: 'A → Z' };
  function sortList(list, by, r = ratings()) {
    const d = s => String(s.date || '');
    const byNew = (a, b) => d(b).localeCompare(d(a));
    const f = {
      new: byNew,
      old: (a, b) => d(a).localeCompare(d(b)),
      long: (a, b) => words(b) - words(a),
      short: (a, b) => words(a) - words(b),
      rating: (a, b) => (r[b.id] || 0) - (r[a.id] || 0) || byNew(a, b),
      title: (a, b) => a.title.localeCompare(b.title, 'tr')
    }[by] || byNew;
    return list.sort(f);
  }

  // --- kişiler: hikâye başlığındaki "👩 Ad, yaş · ilişki" satırından + stories.json profiles ---
  const slug = s => s.toLocaleLowerCase('tr').replace(/[çğıöşüâ]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a' }[c])).replace(/[^a-z0-9]+/g, '-');
  function whoOf(s) {
    const t = s.text || '';
    const nl = t.indexOf('\n');
    const head = t.startsWith('👩') && nl > 0 ? t.slice(0, nl) : '';
    const rel = head.includes(' · ') ? head.slice(head.indexOf(' · ') + 3).trim() : '';
    const sep = t.indexOf('\n\n— — —\n\n');
    const intro = head && sep > nl ? t.slice(nl + 1, sep).trim() : '';
    const list = [...head.matchAll(/(\p{Lu}\p{Ll}+), (\d+)/gu)].map(m => ({ name: m[1], age: +m[2] }));
    if (!list.length) (s.characters || []).forEach(n => list.push({ name: n, age: 0 }));
    return list.map(x => ({ ...x, rel, intro }));
  }
  function people() {
    if (peopleC) return peopleC;
    const map = new Map();
    allStories().forEach(s => whoOf(s).forEach((w, _, all) => {
      const prof = DB.profiles.find(p => p.name === w.name && (!w.age || p.age === w.age)) || {};
      const id = prof.id || slug(w.name) + (w.age ? '-' + w.age : '');
      if (!map.has(id)) map.set(id, { traits: [], ...prof, id, name: w.name, age: w.age || prof.age, rels: [], intro: '', stories: [] });
      const p = map.get(id);
      p.stories.push(s);
      if (w.rel && !p.rels.includes(w.rel)) p.rels.push(w.rel);
      const key = (all.length === 1 ? '1' : '0') + String(s.date || '');
      if (w.intro && key >= (p.introKey || '')) { p.intro = w.intro; p.introKey = key; }
    }));
    return peopleC = [...map.values()];
  }
  const peopleOf = s => people().filter(p => p.stories.some(x => x.id === s.id));
  // ilişkiler: profillerdeki "rel" + aynı hikâyede birlikte geçmek
  function relEdges() {
    if (relC) return relC;
    const ps = people(), ids = new Set(ps.map(p => p.id)), E = new Map(), bySt = {};
    const add = (a, b, type) => {
      if (a === b || !ids.has(a) || !ids.has(b)) return;
      const [x, y] = a < b ? [a, b] : [b, a], k = x + '|' + y;
      const e = E.get(k) || { a: x, b: y, types: [], shared: 0 };
      if (type) { if (!e.types.includes(type)) e.types.push(type); } else e.shared++;
      E.set(k, e);
    };
    DB.profiles.forEach(p => (p.rel || []).forEach(r => add(p.id, r.to, r.type)));
    ps.forEach(p => p.stories.forEach(s => (bySt[s.id] ??= []).push(p.id)));
    Object.values(bySt).forEach(l => l.forEach((x, i) => l.slice(i + 1).forEach(y => add(x, y, ''))));
    return relC = [...E.values()];
  }
  const relsOf = p => relEdges().filter(e => e.a === p.id || e.b === p.id).map(e => ({ ...e, other: e.a === p.id ? e.b : e.a }));
  function relMap(E) {
    const adj = {};
    E.forEach(e => { (adj[e.a] ??= []).push(e.b); (adj[e.b] ??= []).push(e.a); });
    const P = Object.fromEntries(people().map(p => [p.id, p])), order = [], seen = new Set();
    Object.keys(adj).sort((a, b) => adj[b].length - adj[a].length).forEach(st => {
      if (seen.has(st)) return;
      const q = [st]; seen.add(st);
      while (q.length) { const x = q.shift(); order.push(x); adj[x].forEach(y => { if (!seen.has(y)) { seen.add(y); q.push(y); } }); }
    });
    if (order.length < 2) return '';
    const n = order.length, C = 500, R = 340, pos = {}, f = x => x.toFixed(1);
    order.forEach((id, i) => { const a = i / n * 2 * Math.PI - Math.PI / 2; pos[id] = [C + R * Math.cos(a), C + R * Math.sin(a), a]; });
    const lines = E.map(e => {
      const [x1, y1] = pos[e.a], [x2, y2] = pos[e.b];
      return `<path d="M${f(x1)} ${f(y1)} Q${C} ${C} ${f(x2)} ${f(y2)}"${e.types.length ? ' class="typed"' : ''} style="stroke-width:${Math.min(6, 1 + e.shared)}"><title>${esc(P[e.a].name)} – ${esc(P[e.b].name)}: ${esc([...e.types, e.shared ? e.shared + ' ortak hikâye' : ''].filter(Boolean).join(', '))}</title></path>`;
    }).join('');
    const nodes = order.map(id => {
      const [x, y, a] = pos[id], p = P[id], r = 5 + Math.min(8, p.stories.length), right = Math.cos(a) >= -1e-9, deg = a * 180 / Math.PI + (right ? 0 : 180);
      return `<a href="#/p/${encodeURIComponent(id)}"><circle cx="${f(x)}" cy="${f(y)}" r="${r}" style="fill:hsl(${hue(p.name)} 55% 55%)"/>
        <text x="${f(x + (right ? r + 5 : -r - 5))}" y="${f(y + 5)}" text-anchor="${right ? 'start' : 'end'}" transform="rotate(${f(deg)} ${f(x)} ${f(y)})">${esc(p.name)}${p.age ? ' ' + p.age : ''}</text></a>`;
    }).join('');
    return `<svg viewBox="-80 -80 1160 1160" role="img" aria-label="İlişki haritası">${lines}${nodes}</svg>`;
  }
  const hue = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
  const avatar = (p, cls = '') => `<span class="ava${cls}" style="--h:${hue(p.name)}">${esc(p.name[0])}</span>`;
  const traitChips = p => p.traits?.length ? `<div class="tags">${p.traits.map(t => `<span class="tag trait">${esc(t)}</span>`).join('')}</div>` : '';
  function tagChips(s, max = 99) {
    const t = s.tags || [];
    if (!t.length) return '';
    const o = [...t.filter(x => tagSel.includes(x)), ...t.filter(x => !tagSel.includes(x))];
    return `<div class="tags">${o.slice(0, max).map(x => `<span class="tag${tagSel.includes(x) ? ' on' : ''}" data-tag="${esc(x)}">#${esc(x)}</span>`).join('')}${o.length > max ? `<span class="tag more">+${o.length - max}</span>` : ''}</div>`;
  }

  // metin: "— — —" ayracı + konuşma vurgusu
  // kitap düzeni: boş satırlar <p>, "— — —" süslü ayraç, düz tırnak → “ ” / ‘ ’, "İç ses:" ayrı, ilk paragraf büyük harfle
  const typo = s => s.replace(/(^|[\s(“"—-])'/g, '$1‘').replace(/'/g, '’');
  const sayHtml = s => typo(s).split(/"([^"\n]*)"/).map((x, i) => i % 2 ? `<span class="say">“${esc(x)}”</span>` : esc(x)).join('');
  function fmtBook(t, opts = {}) {
    const blocks = String(t || '').replace(/\r/g, '').split(/\n\s*\n+/).map(b => b.trim()).filter(Boolean);
    let first = !!opts.drop, scene = false;
    return blocks.map(b => {
      if (/^—\s*—\s*—$/.test(b)) { scene = true; return '<div class="sep orn"><span>❦</span></div>'; }
      const ph = b.match(PH_RE);
      if (ph) return `<div class="phm" data-raw="${esc(ph[1])}"></div>`;
      const cls = [];
      if (first) { cls.push('first'); first = false; }
      else if (scene) cls.push('scene-start');
      scene = false;
      if (/^İç ses:/.test(b)) cls.push('inner');
      return `<p${cls.length ? ` class="${cls.join(' ')}"` : ''}>${b.split('\n').map(sayHtml).join('<br>')}</p>`;
    }).join('');
  }
  function fmt(t, icon = '✦') {
    return esc(t).replace(/\n*^— — —$\n*/gm, `<div class="sep"><span>${icon}</span></div>`)
      .replace(/&quot;[^\n]*?&quot;|“[^\n”]*”/g, m => `<span class="say">${m}</span>`);
  }
  // --- ayrıntı panelleri: metindeki kıyafet/mekân/nesne/kişi ilk geçtiği yerde işaretlenir, dokununca alttan panel ---
  const GL_KIND = { giyim: ['👗', 'Kıyafet'], mekan: ['🏠', 'Sahne'], nesne: ['🧴', 'Nesne'], yemek: ['🍲', 'Yiyecek'], kisi: ['👩', 'Kişi'] };
  const glNorm = x => String(x).toLocaleLowerCase('tr').replace(/[‘’]/g, "'");
  function glossOf(s) {
    const out = new Map(), add = (term, e) => { const k = glNorm(term); if (k.length > 2 && !out.has(k)) out.set(k, { term, ...e }); };
    Object.entries(s.gloss || {}).forEach(([t, e]) => { add(t, e); (e.alias || []).forEach(a => add(a, { ...e, t: e.t || t })); });
    Object.entries(DB.glossary || {}).forEach(([t, e]) => {
      if (e.in && !e.in.some(x => x === s.id || x === s.category)) return;
      add(t, e); (e.alias || []).forEach(a => add(a, { ...e, t: e.t || t }));
    });
    placesOf(s).forEach(m => add(m.name, { k: 'mekan', t: m.name, icon: m.icon, d: m.desc, href: '#/m/' + encodeURIComponent(m.id) }));
    peopleOf(s).forEach(p => p.look && add(p.name, { k: 'kisi', t: p.name + (p.age ? ', ' + p.age : ''), d: p.look, s: p.voice, href: '#/p/' + encodeURIComponent(p.id), cs: true }));
    return [...out.values()].sort((a, b) => b.term.length - a.term.length);
  }
  function glossify(box, s) {
    if (!box) return;
    const list = glossOf(s);
    if (!list.length) return;
    const isL = ch => !!ch && /[\p{L}\p{N}]/u.test(ch);
    list.forEach((e, i) => {
      const key = glNorm(e.term), w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('.gl, .other-h, .step-h, .phm') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
      for (let n; (n = w.nextNode());) {
        const raw = n.textContent, low = e.cs ? raw.replace(/[‘’]/g, "'") : glNorm(raw), k = e.cs ? e.term : key;
        let at = -1;
        for (let j = low.indexOf(k); j >= 0; j = low.indexOf(k, j + 1)) if (!isL(low[j - 1]) && (k.length >= 6 || !isL(low[j + k.length]))) { at = j; break; }
        if (at < 0) continue;
        const tail = low.slice(at + k.length).match(/^['’]?[\p{L}\p{N}]*/u)[0];
        const mid = n.splitText(at); mid.splitText(k.length + (/[\p{L}\p{N}]/u.test(tail) ? tail.length : 0));
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'gl gl-' + (e.k || 'nesne'); b.dataset.gl = i;
        b.textContent = mid.textContent; mid.replaceWith(b);
        break;
      }
    });
    box.onclick = ev => { const b = ev.target.closest('.gl'); if (b && RS.gloss) { ev.stopPropagation(); glSheet(list[+b.dataset.gl]); } };
  }
  function glSheet(e) {
    if (!e) return;
    document.querySelector('.gl-sheet')?.remove();
    const [ic, kn] = GL_KIND[e.k] || GL_KIND.nesne, w = document.createElement('div');
    w.className = 'gl-sheet';
    w.innerHTML = `<div class="gl-bg"></div><div class="gl-card" role="dialog" aria-label="${esc(e.t || e.term)}">
      <div class="gl-top"><span class="gl-kind">${e.icon || ic} ${kn}</span><button class="ibtn gl-x" title="Kapat">✕</button></div>
      <h3>${e.c ? `<i class="gl-sw" style="background:${esc(e.c)}"></i>` : ''}${esc(e.t || e.term[0].toLocaleUpperCase('tr') + e.term.slice(1))}</h3>
      <p>${esc(e.d || '')}</p>
      ${e.s ? `<p class="gl-scene">${e.k === 'kisi' ? '🗣️ ' : '🎬 Bu sahnede: '}${esc(e.s)}</p>` : ''}
      ${e.href ? `<a class="btn" href="${e.href}">${e.k === 'kisi' ? '👩 Profili aç' : '📍 Mekâna git'}</a>` : ''}
    </div>`;
    const close = () => { w.classList.remove('on'); setTimeout(() => w.remove(), 200); removeEventListener('keydown', esc_); };
    const esc_ = ev => ev.key === 'Escape' && close();
    w.querySelector('.gl-bg').onclick = w.querySelector('.gl-x').onclick = close;
    w.querySelector('a')?.addEventListener('click', close);
    addEventListener('keydown', esc_);
    document.body.append(w);
    requestAnimationFrame(() => w.classList.add('on'));
  }

  function splitHead(s) {
    const t = s.text || '', SEP = '\n\n— — —\n\n';
    if (!t.startsWith('👩')) return null;
    const nl = t.indexOf('\n'), sep = t.indexOf(SEP);
    if (nl < 0 || sep < nl) return null;
    const head = t.slice(0, nl);
    return { rel: head.includes(' · ') ? head.slice(head.indexOf(' · ') + 3).trim() : '', intro: t.slice(nl + 1, sep).trim(), rest: t.slice(sep + SEP.length) };
  }

  function personCard(p) {
    return `<a class="card person" href="#/p/${encodeURIComponent(p.id)}">
      ${avatar(p)}
      <div class="body">
        <h3>${esc(p.name)}${p.age ? ', ' + p.age : ''}</h3>
        <div class="meta">${esc(p.rels[0] || '')} · 📖 ${p.stories.length}</div>
        ${traitChips(p)}
      </div></a>`;
  }

  // --- kitap kapağı: id'den üretilen SVG desen + kadının adı ---
  function seedOf(str) {
    let h = 2166136261;
    for (const ch of String(str)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    return () => {
      seed = (seed + 0x6D2B79F5) >>> 0;
      let t = Math.imul(seed ^ seed >>> 15, seed | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function coverSvg(s) {
    const seed = seedOf(s.id || s.title), R = rng(seed), n = (a, b) => a + R() * (b - a), f = x => x.toFixed(1);
    const C = 'fill:var(--cc)', W = 'fill:#fff';
    let g = '';
    switch (Math.floor(R() * 4)) {
      case 0: // dalgalar
        for (let i = 0; i < 4; i++) {
          const y = n(20, 80), a = n(-25, 25);
          g += `<path d="M0 ${f(y)} C50 ${f(y + a)} 110 ${f(y - a)} 160 ${f(y + n(-10, 10))} L160 90 L0 90Z" style="${i % 2 ? W : C};opacity:${f(n(.08, .3))}"/>`;
        }
        break;
      case 1: { // iç içe daireler
        const x = n(20, 140), y = n(10, 80);
        for (let r = n(8, 16); r < 190; r += n(10, 20)) g += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" style="fill:none;stroke:#fff;stroke-width:${f(n(.4, 1.6))};opacity:${f(n(.08, .22))}"/>`;
        g += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(n(6, 14))}" style="${C};opacity:.7"/>`;
        break;
      }
      case 2: { // çapraz çizgiler
        let x = -100, k = 0;
        while (x < 260) { const w = n(3, 14); g += `<rect x="${f(x)}" y="-100" width="${f(w)}" height="300" style="${k++ % 3 ? W : C};opacity:${f(n(.06, .25))}"/>`; x += w + n(4, 18); }
        g = `<g transform="rotate(${f(n(-60, 60))} 80 45)">${g}</g>`;
        break;
      }
      default: { // renk lekeleri
        const id = 'cv' + seed.toString(36);
        g = `<defs><radialGradient id="${id}w"><stop offset="0" style="stop-color:#fff;stop-opacity:.35"/><stop offset="1" style="stop-color:#fff;stop-opacity:0"/></radialGradient>
          <radialGradient id="${id}c"><stop offset="0" style="stop-color:var(--cc);stop-opacity:.9"/><stop offset="1" style="stop-color:var(--cc);stop-opacity:0"/></radialGradient></defs>`;
        for (let i = 0; i < 5; i++) g += `<circle cx="${f(n(0, 160))}" cy="${f(n(0, 90))}" r="${f(n(25, 60))}" fill="url(#${id}${i % 2 ? 'w' : 'c'})"/>`;
      }
    }
    return `<svg class="cv-art" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${g}</svg>`;
  }
  function coverText(s, c) {
    const ws = whoOf(s);
    const name = ws.length ? ws.map(w => w.name).join(' · ') : s.title.replace(/^\S+\s/, '');
    const col = ws.length ? `hsl(${hue(ws[0].name)} 80% 88%)` : '#fff';
    const size = name.length > 22 ? ' sm' : name.length > 12 ? ' md' : '';
    return `<span class="cv-mono" aria-hidden="true">${esc(name[0] || '')}</span>
      <div class="cv-text"><b class="cv-name${size}" style="color:${col}">${esc(name)}</b></div>`;
  }

  function card(s, p, r) {
    const c = catOf(s.category);
    const pr = p[s.id] || 0;
    const style = `--cc:${catColor(s.category)}${s.cover ? `;background-image:url('${esc(s.cover)}')` : ''}`;
    const co = countryOf(s.country);
    return `<a class="card" href="#/s/${encodeURIComponent(s.id)}">
      <div class="cover" style="${style}">${s.cover ? '' : coverSvg(s) + coverText(s, c)}${pr >= 0.98 ? '<span class="badge" title="Okundu">✓</span>' : isNewS(s) ? '<span class="nbadge">🆕 yeni geldi</span>' : ''}</div>
      ${pr && pr < 0.98 ? `<div class="bar"><i style="width:${Math.round(pr * 100)}%"></i></div>` : ''}
      <div class="body">
        <h3>${esc(s.title)}</h3>
        <div class="meta">${c.icon} ${esc(c.name)} · ${mins(s)} dk${r[s.id] ? ' · ★ ' + r[s.id] : ''}${co ? ' · ' + (co.emoji || '🌍') + ' ' + esc(co.name) : ''}</div>
        ${s.series ? `<div class="meta ser">📚 ${esc(s.series)}${s.part ? ' · ' + esc(s.part) + '. bölüm' : ''}</div>` : ''}
        ${s.summary ? `<div class="meta sum">${esc(s.summary)}</div>` : ''}
      </div></a>`;
  }

  function grid(list, empty, icon = '📭') {
    if (!list.length) return emptyBox(icon, empty);
    const p = progress(), r = ratings();
    return `<div class="grid${LS.get('layout', 'grid') === 'list' ? ' list' : ''}">${list.map(s => card(s, p, r)).join('')}</div>`;
  }

  // --- üst çubuk: kategori, etiketler, okunmamış, sıralama ---
  function renderCats(show) {
    const el = $('#cats');
    el.hidden = !show;
    if (!show) return;
    const c = catOf(cat), sort = LS.get('sort', 'new'), layout = LS.get('layout', 'grid');
    el.innerHTML = `<a class="chip" href="#/cats">🗂️ Kategoriler</a>` +
      (cat === 'all' ? '' : `<button class="chip on cc" data-cat="all" style="--cc:${catColor(cat)}">${c.icon} ${esc(c.name)} ✕</button>`) +
      tagSel.map(t => `<button class="chip on" data-untag="${esc(t)}">#${esc(t)} ✕</button>`).join('') +
      `<button class="chip${tagsOpen ? ' on' : ''}" data-toggle="tags">🏷️ Etiketler</button>` +
      `<button class="chip${unreadOnly ? ' on' : ''}" data-toggle="unread">👁️ Okunmamış</button>` +
      `<select class="chip" id="sort">${Object.entries(SORTS).map(([k, v]) => `<option value="${k}"${k === sort ? ' selected' : ''}>↕️ ${v}</option>`).join('')}</select>` +
      `<button class="chip" data-toggle="layout">${layout === 'list' ? '▦ Izgara' : '☰ Liste'}</button>`;
    $('#sort').onchange = e => { LS.set('sort', e.target.value); showAll = true; home(); };
  }
  $('#cats').onclick = e => {
    const b = e.target.closest('[data-cat],[data-untag],[data-toggle]');
    if (!b) return;
    if (b.dataset.cat) cat = b.dataset.cat;
    else if (b.dataset.untag) tagSel = tagSel.filter(t => t !== b.dataset.untag);
    else if (b.dataset.toggle === 'tags') tagsOpen = !tagsOpen;
    else if (b.dataset.toggle === 'layout') { LS.set('layout', LS.get('layout', 'grid') === 'list' ? 'grid' : 'list'); showAll = true; }
    else unreadOnly = !unreadOnly;
    home();
  };

  // etikete dokununca filtre (kartın bağlantısını açmadan)
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-tag]');
    if (!t) return;
    e.preventDefault(); e.stopPropagation();
    const v = t.dataset.tag;
    tagSel = tagSel.includes(v) ? tagSel.filter(x => x !== v) : [...tagSel, v];
    if (location.hash === '' || location.hash === '#/') home(); else location.hash = '#/';
    scrollTo(0, 0);
  }, true);

  function catsView() {
    renderCats(false);
    const all = allStories();
    const tiles = [{ id: 'all', name: 'Tümü', icon: '✨', desc: 'Bütün kategorilerdeki hikâyeler, en yeniden eskiye.' }, ...DB.categories].map(c => {
      const n = c.id === 'all' ? all.length : all.filter(s => s.category === c.id).length;
      return `<button class="cat-tile${c.id === cat ? ' on' : ''}" data-pick="${esc(c.id)}" style="--cc:${c.id === 'all' ? 'var(--c)' : catColor(c.id)}"><span>${c.icon}</span><b>${esc(c.name)}</b><small>${n} hikâye</small></button>`;
    }).join('');
    const lands = DB.countries.map(c => `<a class="cat-tile land" href="#/c/${encodeURIComponent(c.id)}" style="--cc:${esc((c.colors || [])[0] || 'var(--c)')}">${flag(c)}<b>${c.emoji || '🌍'} ${esc(c.name)}</b>${c.capital ? `<small>Başkent: ${esc(c.capital)}</small>` : ''}<small>${all.filter(s => s.country === c.id).length} hikâye</small></a>`).join('');
    view.innerHTML = (lands ? `<h2 class="sec-title">🌍 Ülkeler</h2><div class="cat-grid">${lands}</div>` : '') +
      (DB.places.length ? `<h2 class="sec-title">📍 Mekânlar</h2><div class="cat-grid">${DB.places.map(placeTile).join('')}</div>` : '') +
      `<h2 class="sec-title">🗂️ Kategoriler</h2><div class="cat-grid">${tiles}</div>`;
    view.querySelector('.cat-grid:last-of-type').onclick = e => {
      const b = e.target.closest('[data-pick]');
      if (b) { cat = b.dataset.pick; location.hash = '#/'; }
    };
    scrollTo(0, 0);
  }

  // --- 🔥 gece serisi: gün 05:00'te döner; her 7 gecede bir 🌙 izin gecesi (en çok 3), 7/21/30. gecede 🔑 anahtar ---
  const nightOf = (t = Date.now()) => { const d = new Date(t - 5 * 36e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const dayGap = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
  const streak = () => ({ n: 0, best: 0, last: '', free: 0, ...LS.get('streak', {}) });
  function streakNow() {
    const S = streak();
    if (!S.last) return { ...S, state: 'none' };
    const g = dayGap(S.last, nightOf());
    return g <= 0 ? { ...S, state: 'done' } : g - 1 <= S.free ? { ...S, state: 'risk', miss: g - 1 } : { ...S, n: 0, state: 'broken' };
  }
  function streakHit() {
    const S = streak(), today = nightOf(), msg = [];
    if (S.last === today) return '';
    const g = S.last ? dayGap(S.last, today) : 99;
    if (g === 1) S.n++;
    else if (g > 1 && g - 1 <= S.free) { S.free -= g - 1; S.n++; msg.push(`🌙 ${g - 1} izin gecesi kullanıldı`); }
    else S.n = 1;
    S.last = today; S.best = Math.max(S.best, S.n);
    if (S.n % 7 === 0 && S.free < 3) { S.free++; msg.push('🌙 izin gecesi kazandın'); }
    if ([7, 21, 30].includes(S.n) || (S.n > 30 && S.n % 30 === 0)) { const K = phKeys(); K.n++; LS.set('phk', K); msg.push('🔑 anahtar kazandın: kilitli bir kareyi aç'); }
    LS.set('streak', S);
    return `🔥 ${S.n}. gece` + (msg.length ? ' · ' + msg.join(' · ') : '');
  }
  // 🎨 açılabilir temalar: koşul bir kez sağlanınca kalıcı (LS thOpen)
  const TH_REQ = {
    gece: () => streak().best >= 7,
    kirmizi: p => allStories().filter(s => s.category === 'kirmizi' && isRead(p, s.id)).length >= 3,
    edina: p => allStories().filter(s => s.country === 'edina' && isRead(p, s.id)).length >= 3,
    saten: () => yolGet().done.some(d => d.medal),
    telefon: p => allStories().filter(s => isRead(p, s.id)).reduce((a, s) => a + storyPhotos(s).length, 0) >= 5
  };
  function thCheck(p = progress()) {
    const was = LS.get('thOpen', []), now = Object.keys(TH_REQ).filter(k => was.includes(k) || TH_REQ[k](p));
    if (now.length !== was.length) LS.set('thOpen', now);
    return now.filter(k => !was.includes(k));
  }
  const moodOf = s => s.category === 'kirmizi' ? 'kirmizi' : DB.places.some(q => q.id === 'kilise' && (q.stories || []).includes(s.id)) ? 'kilise'
    : s.country === 'edina' ? 'edina' : (s.tags || []).some(t => /^(Havuz|Plaj|Tekne|Mayo)$/.test(t)) ? 'ege' : '';
  function onRead(id, before) {
    const s = byId(id);
    if (!s) return;
    const after = progress(), open = (q, pr) => albumOf(q, pr).filter(a => !a.lock).length, msgs = [];
    peopleOf(s).forEach(q => { const n = open(q, after) - open(q, before); if (n > 0) msgs.push(`📸 ${q.name}: ${n} yeni kare`); });
    const L = LS.get('rlog', {}), nk = nightOf();
    L[nk] = (L[nk] || 0) + mins(s);
    LS.set('rlog', Object.fromEntries(Object.entries(L).sort().slice(-60)));
    const g = streakHit();
    if (g) msgs.unshift(g);
    thCheck(after).forEach(k => msgs.push(`🎨 Yeni tema açıldı: ${THEMES[k][0]} ${THEMES[k][1]}`));
    if (msgs.length) toast(msgs.join(' · '));
  }
  const lastSeen = LS.get('seenDay', '');
  let recapOn = !!lastSeen && lastSeen !== nightOf();
  LS.set('seenDay', nightOf());
  function nightShort(p) {
    const u = allStories().filter(s => !s.messages && !isRead(p, s.id));
    const hk = u.filter(s => s.follows && isRead(p, s.follows));
    const l = [...(hk.length ? hk : u)].sort((a, b) => mins(a) - mins(b)).filter((s, i, a) => mins(s) <= 10 || i < 5).slice(0, 6);
    return l.length ? l[seedOf(nightOf()) % l.length] : null;
  }
  function nightCards(p) {
    const S = streakNow(), keys = phKeys().n, out = [];
    const h = recapOn && byId(LS.get('history', [])[0]);
    if (h) {
      const done = isRead(p, h.id), hk = hookOf(h), nx = followersOf(h).find(x => !isRead(p, x.id)), ph = done && storyPhotos(h).slice(-1)[0];
      const go = !done ? `<a class="btn primary" href="#/s/${encodeURIComponent(h.id)}">📌 Kaldığın paragraftan devam et</a>`
        : nx ? `<a class="btn primary" href="#/s/${encodeURIComponent(nx.id)}">▶ Kancanın devamı: ${esc(nx.title)}</a>` : '';
      out.push(`<div class="night-recap" style="--cc:${catColor(h.category)}"><button class="ibtn nr-x" id="nr-x" title="Kapat">✕</button>
        <small>🌙 Önceki gece…</small><b>${esc(h.title)}</b>${h.summary ? `<p>${esc(h.summary)}</p>` : ''}
        ${ph ? `<div class="nr-ph">${phPanel(ph.p, ph.x, 0, true)}</div>` : ''}
        ${done && hk ? `<p class="nr-hook">🪝 “${esc(hk.text)}”</p>` : ''}${go ? `<div class="actions">${go}</div>` : ''}</div>`);
    }
    if (S.n || S.best || keys) out.push(`<div class="night-strip"><span>🔥 <b>${S.n}</b> gece${S.state === 'done' ? ' ✓' : ''}</span>${S.free ? `<span>🌙 ${S.free} izin</span>` : ''}${keys ? `<span>🔑 ${keys} anahtar</span>` : ''}${S.best > S.n ? `<span class="meta">en iyi ${S.best}</span>` : ''}</div>`);
    const sh = S.state === 'risk' && nightShort(p);
    if (sh) out.push(`<a class="menu-item rec-cta night-short" href="#/s/${encodeURIComponent(sh.id)}" style="--cc:${catColor(sh.category)}"><span>🌙</span><b>Bu gece kısa: ${esc(sh.title)}</b>
      <small>⏱ ${mins(sh)} dk${sh.follows && isRead(p, sh.follows) ? ' · 🪝 yarım kalan bir kancanın devamı' : ''} · 🔥 ${S.n} gecelik seri bozulmasın${S.miss ? ` (🌙 ${S.miss} izin gecesi harcanacak)` : S.free ? ` · 🌙 ${S.free} izin gecen var` : ''}</small></a>`);
    return out.join('');
  }

  // --- ekranlar ---
  function home() {
    renderCats(true);
    const q = $('#search').value.trim().toLocaleLowerCase('tr');
    const p = progress();
    let list = allStories().filter(s => cat === 'all' || s.category === cat);
    if (tagSel.length) list = list.filter(s => tagSel.every(t => (s.tags || []).includes(t)));
    if (unreadOnly) list = list.filter(s => !isRead(p, s.id));
    if (q) list = list.filter(s => hayOf(s).includes(q));
    const sort = LS.get('sort', 'new');
    sortList(list, sort);
    const filtered = q || tagSel.length || unreadOnly;

    let cloud = '';
    if (tagsOpen) {
      const tc = {};
      list.forEach(s => (s.tags || []).forEach(t => tc[t] = (tc[t] || 0) + 1));
      tagSel.forEach(t => tc[t] ??= 0);
      cloud = `<div class="tagcloud">${Object.entries(tc).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'tr'))
        .map(([t, n]) => `<span class="tag${tagSel.includes(t) ? ' on' : ''}" data-tag="${esc(t)}">#${esc(t)} <small>${n}</small></span>`).join('')}</div>`;
    }

    if (!filtered && cat === 'all' && !showAll) {
      view.innerHTML = cloud + homeShelves(p);
      const sh = $('#shuffle');
      if (sh) sh.onclick = home;
      $('#show-all').onclick = () => { showAll = true; home(); scrollTo(0, 0); };
      view.querySelectorAll('[data-go-cat]').forEach(b => b.onclick = () => { cat = b.dataset.goCat; home(); scrollTo(0, 0); });
      const nx = $('#nr-x');
      if (nx) nx.onclick = () => { recapOn = false; nx.closest('.night-recap').remove(); };
      const nph = view.querySelector('.nr-ph .ph'), h0 = nph && byId(LS.get('history', [])[0]), r0 = h0 && storyPhotos(h0).slice(-1)[0];
      if (r0) nph.onclick = () => phOpen([r0], 0);
      return;
    }

    const title = cat !== 'all' ? `<span class="cdot" style="--cc:${catColor(cat)}"></span>` + catOf(cat).icon + ' ' + esc(catOf(cat).name)
      : filtered ? '🔎 Sonuçlar' : sort === 'new' ? '🔥 Yeni hikâyeler' : '📚 Hikâyeler';
    view.innerHTML = cloud +
      `<h2 class="sec-title">${title} <small class="meta">(${list.length})</small></h2>` +
      (cat !== 'all' && catOf(cat).desc ? `<p class="cat-desc">${esc(catOf(cat).desc)}</p>` : '') +
      grid(list, filtered ? 'Bu filtreye uyan hikâye yok.' : 'Henüz hikâye yok.', filtered ? '🔍' : '📭');
  }

  // ana sayfa: öne çıkan + yatay raflar
  function hero(s) {
    if (!s) return '';
    const c = catOf(s.category);
    return `<a class="hero" href="#/s/${encodeURIComponent(s.id)}" style="--cc:${catColor(s.category)}${s.cover ? `;background-image:url('${esc(s.cover)}')` : ''}">
      ${s.cover ? '' : coverSvg(s)}
      <div class="hero-body"><small>⭐ Öne çıkan · ${c.icon} ${esc(c.name)} · ⏱️ ${mins(s)} dk</small>
        <h2>${esc(s.title)}</h2>${s.summary ? `<p>${esc(s.summary)}</p>` : ''}<span class="btn primary">📖 Oku</span></div></a>`;
  }
  function homeShelves(p) {
    const all = allStories(), r = ratings();
    const byNew = sortList([...all], 'new');
    const unread = byNew.filter(s => !(p[s.id] > 0));
    const featPool = (unread.length ? unread : byNew).slice(0, 8);
    const cont = all.filter(s => p[s.id] > 0 && p[s.id] < 0.98);
    const since = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);
    let week = byNew.filter(s => String(s.date || '') >= since), weekTitle = '🆕 Bu hafta';
    if (week.length < 4) { week = byNew; weekTitle = '🆕 En yeniler'; }
    const pool = unread.length >= 6 ? unread : all;
    const disc = pool.map(s => [Math.random(), s]).sort((a, b) => a[0] - b[0]).slice(0, 10).map(x => x[1]);
    const row = (title, list, extra = '') => list.length ? `<h2 class="sec-title">${title}${extra}</h2><div class="shelf">${list.map(s => card(s, p, r)).join('')}</div>` : '';
    const cats = DB.categories.map(c => [c, byNew.filter(s => s.category === c.id)]).filter(x => x[1].length);
    const series = [...new Set(byNew.filter(s => s.series).map(s => s.series))].map(n => {
      const l = all.filter(x => x.series === n).sort((a, b) => (a.part || 0) - (b.part || 0));
      return { n, l, next: l.find(x => !isRead(p, x.id)) || l[0], done: l.filter(x => isRead(p, x.id)).length };
    });
    const scard = ({ n, l, next, done }) => `<a class="card scard" href="#/s/${encodeURIComponent(next.id)}">
      <div class="cover" style="--cc:${catColor(next.category)}">${coverSvg(next)}<span class="cv-mono" aria-hidden="true">${esc(n[0])}</span>
        <div class="cv-text"><b class="cv-name sm">${esc(n)}</b></div><span class="badge">${done}/${l.length}</span></div>
      <div class="body"><h3>${esc(n)}</h3><div class="meta">📚 ${l.length} bölüm · sıradaki ${l.indexOf(next) + 1}. bölüm</div></div></a>`;
    const lands = DB.countries.map(c => `<a class="land-banner" href="#/c/${encodeURIComponent(c.id)}" style="--f1:${esc(c.colors?.[0] || '#555')};--f2:${esc(c.colors?.[1] || '#999')};--f3:${esc(c.colors?.[2] || '#333')}">
      ${flag(c)}<b>${c.emoji || '🌍'} ${esc(c.name)}</b><small>${c.capital ? 'Başkent ' + esc(c.capital) + ' · ' : ''}${all.filter(s => s.country === c.id).length} hikâye →</small></a>`).join('');
    const recAsk = `<a class="menu-item rec-cta" href="${LS.get('rec', null) ? '#/rec/sonuc' : '#/rec'}"><span>🔮</span><b>Ne okusam?</b><small>${LS.get('rec', null) ? 'Önerilerine bak →' : 'Birkaç soru, sana uygun öneriler →'}</small></a>`;
    return nightCards(p) + hero(featPool[Math.floor(Math.random() * featPool.length)]) + yolCard() + recAsk +
      row('📌 Devam et', cont) +
      row(weekTitle, week.slice(0, 12)) +
      (series.length ? `<h2 class="sec-title">📚 Seriler</h2><div class="shelf">${series.map(scard).join('')}</div>` : '') +
      (lands ? `<h2 class="sec-title">🌍 Ülkeler</h2><div class="lands">${lands}</div>` : '') +
      row('🎲 Keşfet', disc, ' <button class="btn" id="shuffle">🔀 Karıştır</button>') +
      `<h2 class="sec-title">🗂️ Kategoriler</h2><div class="catstrip">${cats.map(([c, l]) => `<button class="chip cc-chip" data-go-cat="${esc(c.id)}" style="--cc:${catColor(c.id)}">${c.icon} ${esc(c.name)} <small>${l.length}</small></button>`).join('')}</div>` +
      `<div class="actions center"><button class="btn primary" id="show-all">📚 Tüm hikâyeleri listele (${all.length})</button></div>`;
  }

  // --- Adım Adım: "1. Adım · Ad 🟩⬜⬜⬜" satırlarıyla bölünür ---
  const STEP_RE = /^.{1,80}?\s[🟩⬜]{2,}$/u;
  function stepsOf(s) {
    if (!s.text) return null;
    const lines = s.text.split('\n');
    const idx = lines.map((l, i) => STEP_RE.test(l.trim()) ? i : -1).filter(i => i >= 0);
    if (idx.length < 2) return null;
    return [{ head: '', body: lines.slice(0, idx[0]).join('\n') },
      ...idx.map((st, k) => ({ head: lines[st].trim(), body: lines.slice(st + 1, idx[k + 1] ?? lines.length).join('\n') }))];
  }
  function stepsHtml(parts, open, icon) {
    const n = parts.length - 1, intro = parts[0].body.trim();
    return `<div class="steps-bar">🪜 ${open}/${n} adım açık · ${parts.slice(1).map((_, i) => i < open ? '🟩' : '⬜').join('')}</div>` +
      (intro ? `<div class="text">${fmtBook(intro, { drop: true })}</div>` : '') +
      parts.slice(1, open + 1).map(p => `<h3 class="step-h">${esc(p.head)}</h3><div class="text">${fmtBook(p.body.trim())}</div>`).join('') +
      (open < n ? `<div class="step-lock"><p>🔒 ${n - open} adım kilitli. Bu adım bitince sonrakini aç.</p>
        <div class="actions"><button class="btn primary" id="step-next">🔓 ${open + 1}. adımı aç</button><button class="btn" id="step-all">Hepsini aç</button></div></div>` : '');
  }

  // --- seriler (isteğe bağlı "series" + "part" alanları) ---
  const seriesOf = s => s.series ? allStories().filter(x => x.series === s.series)
    .sort((a, b) => (a.part || 0) - (b.part || 0) || String(a.date || '').localeCompare(String(b.date || ''))) : [];
  function seriesBox(s) {
    if (!s.series) return '';
    const l = seriesOf(s), i = l.findIndex(x => x.id === s.id);
    return `<div class="series">📚 <b>${esc(s.series)}</b> · Bölüm ${i + 1}/${l.length}
      ${l.length > 1 ? `<div class="parts">${l.map((x, k) => `<a class="chip${x.id === s.id ? ' on' : ''}" href="#/s/${encodeURIComponent(x.id)}" title="${esc(x.title)}">${k + 1}</a>`).join('')}</div>` : ''}</div>`;
  }

  function navBox(s) {
    const link = (x, label, cls = 'btn') => x ? `<a class="${cls}" href="#/s/${encodeURIComponent(x.id)}">${label}<small>${esc(x.title)}</small></a>` : '';
    const ser = seriesOf(s), si = ser.findIndex(x => x.id === s.id);
    const same = sortList(allStories().filter(x => x.category === s.category), 'new'), ci = same.findIndex(x => x.id === s.id);
    const per = peopleOf(s).find(p => p.stories.length > 1);
    let pn = null;
    if (per) { const ps = sortList([...per.stories], 'old'); pn = ps[(ps.findIndex(x => x.id === s.id) + 1) % ps.length]; }
    const c = catOf(s.category);
    return `<div class="nav-next">
      ${link(same[ci - 1], `← Önceki · ${c.icon}`)}${link(same[ci + 1], `Sonraki → · ${c.icon}`)}
      ${pn && !(si >= 0 && ser[si + 1]) ? '' : pn ? link(pn, `👩 ${esc(per.name)} ile başka bir hikâye`, 'btn wide') : ''}
    </div>`;
  }

  // --- 🪝 kancalar: "hook" = sonunda açılan kanca, "follows" = kancasını kapattığı hikâyenin id'si ---
  const followersOf = s => allStories().filter(x => x.follows === s.id);
  function hookOf(s) {
    if (s.hook) {
      const ps = peopleOf(s), key = s.id.split('-').slice(1, -1).join('-');
      return { text: s.hook, per: ps.find(p => slug(p.name) === key) || ps.find(p => s.hook.includes(p.name)) || ps[0] };
    }
    const newest = p => p.stories.reduce((a, b) => String(b.date || '') >= String(a.date || '') ? b : a);
    const per = peopleOf(s).find(p => p.ledger?.sonraki && newest(p) === s);
    return per ? { text: per.ledger.sonraki, per, led: true } : null;
  }
  const hookPre = (s, h) => ({ p1: h?.per?.id || peopleOf(s)[0]?.id || '', cat: s.category, ser: s.series || '', co: s.country || '', hook: h?.text || '', follows: s.id });
  const hookWrite = (s, h, label = '💡 Devamını yazdır') => `<a class="btn" href="#/idea" data-hook-pre="${esc(JSON.stringify(hookPre(s, h)))}">${label}</a>`;
  const bindHookPre = el => el.querySelectorAll('[data-hook-pre]').forEach(a => a.onclick = () => LS.set('ideaPre', JSON.parse(a.dataset.hookPre)));
  function hookPrev(s) {
    const pv = s.follows && byId(s.follows);
    if (!pv) return '';
    const h = hookOf(pv);
    return `<a class="hook-prev" href="#/s/${encodeURIComponent(pv.id)}">↩ 🪝 <b>${esc(pv.title)}</b> hikâyesindeki kancanın devamı${h ? `<small>“${esc(h.text)}”</small>` : ''}</a>`;
  }
  function hookBox(s) {
    const h = hookOf(s), nx = followersOf(s);
    if (!h && !nx.length) return '';
    return `<div class="hookbox"><small>🪝 Kanca${h?.led ? ` · ${esc(h.per.name)} defterinden` : ''}</small>${h ? `<p>${esc(h.text)}</p>` : ''}
      ${nx.length ? nx.map(x => `<a class="hook-next" href="#/s/${encodeURIComponent(x.id)}">▶ Devamı: <b>${esc(x.title)}</b></a>`).join('')
        : `<div class="actions"><span class="meta">Devamı henüz yazılmadı.</span>${hookWrite(s, h)}</div>`}</div>`;
  }
  function hooksView() {
    renderCats(false);
    const all = sortList([...allStories()], 'new');
    const open = all.map(s => [s, hookOf(s)]).filter(([s, h]) => h && !followersOf(s).length).sort((a, b) => !!a[1].led - !!b[1].led);
    const closed = all.filter(s => s.follows && byId(s.follows));
    const row = (s, h) => `<li><a href="#/s/${encodeURIComponent(s.id)}"><b>${esc(s.title)}</b></a><div class="meta">${catOf(s.category).icon} ${esc(s.date || '')}${h.led ? ' · profil defterinden' : ''}</div><p>🪝 ${esc(h.text)}</p>${hookWrite(s, h, '💡 Yazdır')}</li>`;
    view.innerHTML = `<h2 class="sec-title">🪝 Kancalar</h2>
      <p class="meta">Hikâyelerin sonunda açık kalan kancalar ve onları kapatan devam hikâyeleri. Hikâyede <code>hook</code> yoksa kişinin profil defterindeki "sonraki" satırı en yeni hikâyesinin kancası sayılır.</p>
      <h2 class="sec-title">⏳ Açık (${open.length})</h2>
      ${open.length ? `<ul class="hooks hooklist">${open.map(([s, h]) => row(s, h)).join('')}</ul>` : emptyBox('🪝', 'Açık kanca yok.')}
      <h2 class="sec-title">✅ Kapananlar (${closed.length})</h2>
      ${closed.length ? `<ul class="hooks hooklist">${closed.map(s => { const pv = byId(s.follows), h = hookOf(pv); return `<li><a href="#/s/${encodeURIComponent(pv.id)}">${esc(pv.title)}</a> → <a href="#/s/${encodeURIComponent(s.id)}"><b>${esc(s.title)}</b></a>${h ? `<p class="meta">🪝 ${esc(h.text)}</p>` : ''}</li>`; }).join('')}</ul>` : emptyBox('🔗', 'Henüz "follows" alanıyla bağlanmış hikâye yok.')}`;
    bindHookPre(view);
    scrollTo(0, 0);
  }

  // hikâyenin sonunda tek büyük "Sıradaki" kartı: seri → kancanın devamı → aynı kadın → benzer
  function upNext(s, sim) {
    const ser = seriesOf(s), si = ser.findIndex(x => x.id === s.id), p = progress();
    let x = si >= 0 ? ser[si + 1] : null, why = 'Serinin sonraki bölümü';
    if (!x) { x = followersOf(s)[0]; why = '🪝 Kancanın devamı'; }
    if (!x) {
      const per = peopleOf(s).find(q => q.stories.some(y => y.id !== s.id && !isRead(p, y.id)));
      if (per) { x = sortList(per.stories.filter(y => y.id !== s.id && !isRead(p, y.id)), 'new')[0]; why = `${per.name} ile başka bir hikâye`; }
    }
    if (!x && sim.length) { x = sim[0]; why = 'Benzer bir hikâye'; }
    if (!x) return '';
    return `<a class="upnext" href="#/s/${encodeURIComponent(x.id)}" style="--cc:${catColor(x.category)}">
      <div class="up-art">${coverSvg(x)}</div>
      <div class="up-body"><small>▶ Sıradaki · ${esc(why)}</small><b>${esc(x.title)}</b>${x.summary ? `<span>${esc(x.summary)}</span>` : ''}</div></a>`;
  }

  function similar(s, n = 4) {
    const tg = new Set(s.tags || []);
    const per = new Set(peopleOf(s).flatMap(p => p.stories.map(x => x.id)));
    const p = progress();
    return allStories().filter(x => x.id !== s.id)
      .map(x => [(x.tags || []).filter(t => tg.has(t)).length * 2 + (x.category === s.category ? 1 : 0) + (per.has(x.id) ? 3 : 0) + (isRead(p, x.id) ? 0 : 1) + Math.random() * 0.5, x])
      .filter(a => a[0] >= 3).sort((a, b) => b[0] - a[0]).slice(0, n).map(a => a[1]);
  }

  function listPanel(s) {
    const el = $('#panel'), L = LS.get('lists', []);
    el.innerHTML = `<div class="panel"><b>📚 Listeye ekle</b>
      ${L.map(l => `<label><input type="checkbox" data-list="${esc(l.id)}"${l.ids.includes(s.id) ? ' checked' : ''}> ${esc(l.name)} <small class="meta">(${l.ids.length})</small></label>`).join('') || '<p class="meta">Henüz liste yok, aşağıdan oluştur.</p>'}
      <div class="row2"><input id="newlist" placeholder="Yeni liste adı"><button class="btn" id="mklist">＋ Oluştur ve ekle</button></div></div>`;
    el.onchange = e => {
      const id = e.target.dataset.list;
      if (!id) return;
      const L = LS.get('lists', []), l = L.find(x => x.id === id);
      if (!l) return;
      l.ids = e.target.checked ? [...new Set([...l.ids, s.id])] : l.ids.filter(x => x !== s.id);
      LS.set('lists', L); listPanel(s);
    };
    el.onclick = e => {
      if (e.target.id !== 'mklist') return;
      const n = $('#newlist').value.trim();
      if (!n) return;
      const L = LS.get('lists', []);
      L.push({ id: 'l' + Date.now().toString(36), name: n, ids: [s.id] });
      LS.set('lists', L); toast(`“${n}” listesine eklendi`); listPanel(s);
    };
  }

  // --- 🎵 ritim modu: metin paragraf paragraf, son sahne cümle cümle açılır ---
  let rhNext = null;
  const rhBar = document.createElement('div');
  rhBar.id = 'rh-bar'; rhBar.hidden = true; document.body.append(rhBar);
  const rhOff = () => { rhNext = null; rhBar.hidden = true; view.classList.remove('rh-on'); };
  function rhSplit(p) {
    const groups = [[]];
    [...p.childNodes].forEach(n => {
      if (n.nodeType !== 3) { groups[groups.length - 1].push(n); return; }
      const parts = n.textContent.split(/(?<=[.!?…])\s+/);
      parts.forEach((x, i) => { if (i) groups.push([]); if (x) groups[groups.length - 1].push(document.createTextNode(x + (i < parts.length - 1 ? ' ' : ''))); });
    });
    p.textContent = '';
    return groups.filter(g => g.length).map(g => { const sp = document.createElement('span'); sp.className = 'rh-s'; sp.append(...g); p.append(sp, ' '); return sp; });
  }
  function rhInit(s, art) {
    const box = $('#rbody');
    let units = [...box.querySelectorAll('.text > p, .text > .sep, .text > .phm, .msg')];
    if (units.length < 4) return false;
    const seps = [...box.querySelectorAll('.text > .sep.orn')], ps = units.filter(u => u.tagName === 'P');
    const lastScene = seps.length ? ps.filter(p => seps[seps.length - 1].compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING) : ps;
    const climax = lastScene.slice(-Math.min(8, Math.ceil(lastScene.length * 0.4)));
    // doruk: son sahnede kısa, kesik cümlelerden oluşan paragraflar → hızlı gelir, ardından bir nefeslik ara
    const avgW = p => { const t = p.textContent, n = t.split(/(?<=[.!?…])\s+/).filter(Boolean).length; return n >= 3 ? t.split(/\s+/).length / n : 99; };
    const peak = new Set(climax.filter(p => !p.classList.contains('inner') && !p.querySelector('.say') && avgW(p) <= 6));
    units = units.flatMap(u => climax.includes(u) || peak.has(u) ? rhSplit(u).map(x => { if (peak.has(u)) x.classList.add('rh-pk'); return x; }) : [u]);
    const lastPk = units.map(u => u.classList.contains('rh-pk')).lastIndexOf(true);
    if (lastPk >= 0 && units[lastPk + 1]) units[lastPk + 1].dataset.breath = '1';
    let waitT = 0;
    const n = units.length, R = LS.get('rh', {});
    let k = isRead(progress(), s.id) ? n - 1 : Math.min(n - 1, R[s.id] || 1);
    const hide = (u, on) => { u.classList.toggle('rh-hide', on); if (u.classList.contains('rh-s')) { const p = u.parentElement; p.classList.toggle('rh-hide', ![...p.children].some(x => !x.classList.contains('rh-hide'))); } };
    units.forEach((u, i) => hide(u, i > k));
    const done = () => k >= n - 1;
    const bar = () => {
      art.classList.toggle('rh-on', !done()); view.classList.toggle('rh-on', !done());
      rhBar.hidden = done();
      rhBar.innerHTML = `<button class="btn primary" id="rh-go">▼ Devam <small>${k + 1}/${n}</small></button><button class="btn" id="rh-all" title="Hepsini aç">⏭</button>`;
      $('#rh-go').onclick = () => rhNext();
      $('#rh-all').onclick = () => { while (!done()) step(false); bar(); };
    };
    const step = (anim = true) => {
      if (done()) return;
      k++;
      const u = units[k];
      hide(u, false);
      if (anim) {
        const cls = u.classList.contains('rh-pk') ? 'rh-fast' : u.dataset.breath ? 'rh-breath' : 'rh-in';
        u.classList.remove('rh-in', 'rh-fast', 'rh-breath'); void u.offsetWidth; u.classList.add(cls);
        if (cls === 'rh-breath') waitT = Date.now() + 1400;
      }
      const R2 = LS.get('rh', {}); R2[s.id] = k; LS.set('rh', R2);
      const r = u.getBoundingClientRect();
      if (anim && r.bottom > innerHeight * 0.7) scrollBy({ top: r.bottom - innerHeight * 0.55, behavior: 'smooth' });
    };
    rhNext = () => { if (Date.now() < waitT) return; step(); bar(); };
    box.onclick = e => { if (!done() && getSelection().isCollapsed && !e.target.closest('a,button')) rhNext(); };
    bar();
    if (k > 1 && !done()) setTimeout(() => units[k].scrollIntoView({ block: 'center' }), 0);
    return !done();
  }
  addEventListener('keydown', e => {
    if (!rhNext || rhBar.hidden || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown') { e.preventDefault(); rhNext(); }
  });

  let panelMode = '', flipId = '';
  function story(id, keep) {
    renderCats(false);
    const s = byId(id);
    if (!s) { view.innerHTML = emptyBox('🤷', 'Hikâye bulunamadı.'); return; }
    curMood = moodOf(s); document.documentElement.dataset.mood = RS.mood ? curMood : '';
    if (!keep) flipId = '';
    const flipped = !!s.other && flipId === s.id;
    const c = catOf(s.category);
    const isFav = favs().includes(s.id);
    const r = ratings()[s.id] || 0;
    const sp = s.messages ? null : splitHead(s);
    const text = sp ? sp.rest : s.text;
    const steps = s.messages ? null : stepsOf({ text });
    const open = steps ? Math.min(steps.length - 1, Math.max(1, LS.get('steps', {})[s.id] || 1)) : 0;
    const body = s.messages
      ? s.messages.map(m => `<div class="msg${m.me ? ' me' : ''}"><b>${esc(m.from)}</b>${esc(m.text)}</div>`).join('')
      : steps ? stepsHtml(steps, open, c.icon) : `<div class="text">${fmtBook(text, { drop: true })}</div>`;
    const note = LS.get('notes', {})[s.id] || '';
    const sim = similar(s);
    panelMode = '';
    const co = countryOf(s.country), city = co && s.city ? (co.cities || []).find(x => x.id === s.city)?.name || s.city : '';
    view.innerHTML = `<article class="reader" style="--cc:${catColor(s.category)}">
      <div class="r-kicker"><a href="#/" data-go-cat="${esc(s.category)}">${c.icon} ${esc(c.name)}</a>${co ? ` · <a href="#/c/${encodeURIComponent(co.id)}">${co.emoji || '🌍'} ${esc(co.name)}${city ? ' · ' + esc(city) : ''}</a>` : ''}${placesOf(s).map(m => ` · <a href="#/m/${encodeURIComponent(m.id)}">${m.icon || '📍'} ${esc(m.name)}</a>`).join('')}</div>
      <h1>${esc(s.title)}</h1>
      <div class="meta">⏱ ${mins(s)} dk · ${words(s).toLocaleString('tr')} kelime${s.date ? ' · ' + esc(s.date) : ''}</div>
      ${seriesBox(s)}
      ${hookPrev(s)}
      ${yolBadge(s)}
      <div class="r-actions">
        <button class="ibtn" id="fav" title="Favori">${isFav ? '🧡' : '🤍'}</button>
        <button class="ibtn" id="addlist" title="Listeye ekle">📚</button>
        <button class="ibtn" id="rset" title="Okuma ayarları">Aa</button>
        ${steps ? '' : `<button class="ibtn${RS.rhythm ? ' on' : ''}" id="rhy" title="Ritim modu: paragraf paragraf aç">🎵</button>`}
        ${s.imported ? '<button class="ibtn" id="del" title="Sil">🗑️</button>' : ''}
        ${s.other ? `<button class="btn flip${flipped ? ' on' : ''}" id="flip" title="Aynı sahne kadının gözünden">${flipped ? '↩ Asıl hikâye' : '🔄 Öbür taraf'}</button>` : ''}
        <div class="stars" id="stars">${[1, 2, 3, 4, 5].map(i => `<button data-star="${i}"${i <= r ? ' class="on"' : ''} title="${i} yıldız">★</button>`).join('')}</div>
      </div>
      <div id="panel"></div>
      ${whoBox(s, sp)}
      <div id="rbody">${flipped ? `<div class="other-h">🔄 Öbür taraf · ${esc(s.other.who || '')} gözünden${s.other.title ? ` — <b>${esc(s.other.title)}</b>` : ''}</div><div class="text">${fmtBook(s.other.text, { drop: true })}</div>` : body}</div>
      ${s.other ? `<button class="other-cta" id="flip2">${flipped ? '↩ Asıl hikâyeye dön' : `🔄 Aynı sahneyi ${esc(s.other.who || 'onun')} gözünden oku${s.other.title ? ' · ' + esc(s.other.title) : ''}`}</button>` : ''}
      ${hookBox(s)}
      ${yolBack(s)}
      ${upNext(s, sim)}
      ${(s.tags || []).length ? `<div class="r-tags"><div class="meta">🏷️ Etiketler</div>${tagChips(s)}</div>` : ''}
      <details class="note"${note ? ' open' : ''}><summary>📝 Notum</summary><textarea id="note" placeholder="Bu hikâye hakkında notun…">${esc(note)}</textarea></details>
      ${navBox(s)}
    </article>
    ${sim.length ? `<h2 class="sec-title">✨ Benzer hikâyeler</h2>${grid(sim)}` : ''}`;

    $('#fav').onclick = () => {
      const f = favs(), i = f.indexOf(s.id);
      i < 0 ? f.push(s.id) : f.splice(i, 1);
      LS.set('favs', f);
      $('#fav').textContent = i < 0 ? '🧡' : '🤍';
      toast(i < 0 ? '🧡 Favorilere eklendi' : 'Favorilerden çıkarıldı');
    };
    view.querySelector('.r-kicker [data-go-cat]').onclick = () => { cat = s.category; showAll = true; };
    bindHookPre(view);
    $('#stars').onclick = e => {
      const b = e.target.closest('[data-star]');
      if (!b) return;
      const R = ratings(), v = +b.dataset.star;
      R[s.id] === v ? delete R[s.id] : (R[s.id] = v);
      LS.set('ratings', R);
      b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
      $('#stars').querySelectorAll('button').forEach(x => x.classList.toggle('on', +x.dataset.star <= (R[s.id] || 0)));
    };
    const togglePanel = (mode, fn) => {
      if (panelMode === mode) { $('#panel').innerHTML = ''; panelMode = ''; }
      else { panelMode = mode; fn(); }
    };
    $('#rset').onclick = () => togglePanel('rs', () => readerPanel($('#panel')));
    $('#addlist').onclick = () => togglePanel('list', () => listPanel(s));
    if ($('#rhy')) $('#rhy').onclick = () => { const r = rset(); r.rhythm = !r.rhythm; LS.set('reader', r); applyReader(); toast(r.rhythm ? '🎵 Ritim modu açık' : 'Ritim modu kapalı'); story(id, 'rhy'); };
    rhOff();
    phFill($('#rbody'), s);
    glossify($('#rbody'), s);
    const rh = RS.rhythm && !steps && !flipped && rhInit(s, view.querySelector('.reader'));
    if (s.imported) $('#del').onclick = () => {
      if (!confirm('Bu hikâye silinsin mi?')) return;
      setImported(imported().filter(x => x.id !== s.id));
      location.hash = '#/';
    };
    const noteEl = $('#note');
    let noteT;
    noteEl.oninput = () => {
      clearTimeout(noteT);
      noteT = setTimeout(() => {
        const N = LS.get('notes', {}), v = noteEl.value.trim();
        v ? (N[s.id] = v) : delete N[s.id];
        LS.set('notes', N);
      }, 300);
    };
    if (steps) {
      const setOpen = k => { const st = LS.get('steps', {}); st[s.id] = k; LS.set('steps', st); story(id, true); };
      const nx = $('#step-next'), all = $('#step-all');
      if (nx) nx.onclick = () => setOpen(open + 1);
      if (all) all.onclick = () => setOpen(steps.length - 1);
    }

    if (s.other) $('#flip').onclick = $('#flip2').onclick = () => { flipId = flipped ? '' : s.id; story(id, 'flip'); };
    if (keep === 'rhy') return;
    if (keep === 'flip') {
      scrollTo(0, $('#rbody').getBoundingClientRect().top + scrollY - 70);
      return;
    }
    if (keep) {
      const hs = view.querySelectorAll('.step-h');
      hs[hs.length - 1]?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const h = LS.get('history', []).filter(x => x !== s.id);
    h.unshift(s.id); LS.set('history', h.slice(0, 50));

    const saved = progress()[s.id];
    if (rh) { if (!((LS.get('rh', {})[s.id] || 0) > 1)) scrollTo(0, 0); }
    else if (saved > 0 && saved < 0.98) setTimeout(() => {
      const pi = LS.get('para', {})[s.id], el = pi > 0 && view.querySelectorAll('#rbody .text > p')[pi];
      if (!el) { scrollTo(0, saved * (document.body.scrollHeight - innerHeight)); return; }
      scrollTo(0, el.getBoundingClientRect().top + scrollY - 90);
      el.classList.add('resume'); setTimeout(() => el.classList.remove('resume'), 2400);
    }, 0);
    else scrollTo(0, 0);
  }

  // --- alıntı: okurken metin seçilince ---
  const qbtn = document.createElement('button');
  qbtn.className = 'btn primary qbtn'; qbtn.textContent = '💬 Alıntıla'; qbtn.hidden = true;
  document.body.append(qbtn);
  let qText = '', qId = '';
  document.addEventListener('selectionchange', () => {
    const sel = getSelection(), txt = sel.toString().trim();
    const m = location.hash.match(/^#\/s\/(.+)/);
    const inText = sel.rangeCount && sel.anchorNode?.parentElement?.closest('.reader .text, .reader .msg, .reader .intro-p');
    if (!m || txt.length < 3 || !inText) { qbtn.hidden = true; return; }
    const rect = sel.getRangeAt(0).getBoundingClientRect();
    qText = txt; qId = decodeURIComponent(m[1]);
    qbtn.style.top = (rect.bottom + scrollY + 10) + 'px';
    qbtn.style.left = Math.min(innerWidth - 140, Math.max(8, rect.left)) + 'px';
    qbtn.hidden = false;
  });
  qbtn.onpointerdown = e => e.preventDefault();
  qbtn.onclick = () => {
    const Q = LS.get('quotes', []);
    Q.unshift({ id: qId, text: qText, date: new Date().toISOString().slice(0, 10) });
    LS.set('quotes', Q);
    getSelection().removeAllRanges(); qbtn.hidden = true;
    toast('💬 Alıntı kaydedildi');
  };

  function whoBox(s, sp) {
    const ps = peopleOf(s);
    if (!ps.length && !sp) return '';
    return `<div class="who-card">
      ${sp?.rel ? `<div class="who-rel">💞 ${esc(sp.rel)}</div>` : ''}
      ${ps.map(p => `<a class="who" href="#/p/${encodeURIComponent(p.id)}">
      ${avatar(p)}
      <div><b>${esc(p.name)}${p.age ? ', ' + p.age : ''}</b> <span class="meta">· profil →</span>
        ${traitChips(p)}
        ${p.voice ? `<div class="meta">🗣️ ${esc(p.voice)}</div>` : ''}
      </div></a>`).join('')}
      ${sp?.intro ? `<details class="intro-d"><summary>👩 Tanıtım</summary><div class="intro-p">${fmtBook(sp.intro)}</div></details>` : ''}
    </div>`;
  }

  function peopleView() {
    renderCats(false);
    const q = $('#search').value.trim().toLocaleLowerCase('tr');
    let list = people();
    if (q) list = list.filter(p => [p.name, p.rels.join(' '), (p.traits || []).join(' '), p.look, p.likes].join(' ').toLocaleLowerCase('tr').includes(q));
    list = [...list].sort((a, b) => b.stories.length - a.stories.length || a.name.localeCompare(b.name, 'tr'));
    const map = q ? '' : relMap(relEdges());
    view.innerHTML = `<h2 class="sec-title">👩 Kişiler (${list.length})</h2>` +
      (map ? `<details class="relmap"><summary>🕸️ İlişki haritası <small class="meta">· renkli çizgi: tanımlı ilişki, gri: aynı hikâyede</small></summary>${map}</details>` : '') +
      (list.length ? `<div class="grid people">${list.map(personCard).join('')}</div>` : emptyBox('🔍', 'Kimse bulunamadı.'));
  }

  // --- 📸 metinli fotoğraflar: profil "photos" [{t, d, yer, lv}] → renkli panel ---
  const phBg = (p, i) => { const h = (hue(p.name) + i * 47) % 360; return `linear-gradient(150deg, hsl(${h} 55% 34%), hsl(${(h + 40) % 360} 60% 18%))`; };
  const phPanel = (p, x, i, small, n = 0, lock = '') => `<button class="ph${small ? '' : ' big'}${lock ? ' locked' : ''}" data-ph="${i}" style="background:${phBg(p, i)}">
      <span class="ph-top"><span>📍 ${esc(x.yer || '')}</span><span title="Cesaret">${'🔥'.repeat(x.lv || 1)}</span></span>
      <span class="ph-cap">“${esc(x.t)}”</span>
      ${small ? '<span class="ph-hint">Dokun, bak</span>' : `<span class="ph-d">${esc(x.d)}</span>`}
      <span class="ph-who">${esc(p.name)}${n ? ` · ${i + 1}/${n}` : ''}</span>${lock ? `<span class="ph-lk">${esc(lock)}</span>` : ''}</button>`;
  // hikâye içi fotoğraf: metinde tek başına bir paragraf
  //   📷{sanem-23#7}                      → profildeki 7. kare
  //   📷{Yer | Altyazı | Açıklama | lv}    → yeni kare (gönderen: id'deki ad, yoksa ilk kişi; "@profil-id " ile seçilir)
  const PH_RE = /^📷\{([^}]+)\}$/u;
  const phC = new WeakMap();
  function phParse(s, raw) {
    let m = raw.match(/^([a-z0-9-]+)#(\d+)$/);
    if (m) { const p = people().find(q => q.id === m[1]), x = p?.photos?.[+m[2] - 1]; return x ? { p, x, ref: m[1] + '#' + m[2] } : null; }
    m = raw.match(/^@([a-z0-9-]+)\s+([\s\S]*)$/);
    const ps = peopleOf(s), key = s.id.split('-').slice(1, -1).join('-');
    const p = (m && people().find(q => q.id === m[1])) || ps.find(q => slug(q.name) === key) || ps[0];
    const [yer, t, d, lv] = (m ? m[2] : raw).split('|').map(x => x.trim());
    return p && t ? { p, x: { yer, t, d: d || '', lv: Math.min(3, Math.max(1, +lv || 2)) } } : null;
  }
  const storyPhotos = s => {
    if (!phC.has(s)) phC.set(s, String(s.text || '').replace(/\r/g, '').split(/\n\s*\n+/).map(b => b.trim().match(PH_RE)).filter(Boolean).map(m => phParse(s, m[1])).filter(Boolean));
    return phC.get(s);
  };
  function phFill(box, s) {
    box?.querySelectorAll('.phm').forEach((el, k) => {
      const r = phParse(s, el.dataset.raw);
      if (!r) { el.remove(); return; }
      const hh = 20 + seedOf(s.id + k) % 5, mm = seedOf(s.id + 'm' + k) % 60;
      el.innerHTML = `<div class="phm-head">${avatar(r.p)}<span><b>${esc(r.p.name)}</b> bir fotoğraf gönderdi</span><small>${String(hh % 24).padStart(2, '0')}:${String(mm).padStart(2, '0')}</small></div>${phPanel(r.p, r.x, k, true)}`;
      el.querySelector('.ph').onclick = e => { e.stopPropagation(); e.currentTarget.classList.add('seen'); phOpen([{ p: r.p, x: r.x }], 0); };
    });
  }
  // albüm: profil kareleri okudukça açılır (lv1: 1 hikâye, lv2: 2, lv3: 3), hikâyede gelenler o hikâye okununca
  const phKeys = () => ({ n: 0, open: [], ...LS.get('phk', {}) });
  function albumOf(p, pr = progress()) {
    const K = phKeys(), rd = p.stories.filter(s => isRead(pr, s.id));
    const refs = new Set(rd.flatMap(s => storyPhotos(s).filter(r => r.ref).map(r => r.ref)));
    const own = (p.photos || []).map((x, i) => {
      const key = p.id + '#' + (i + 1), need = (x.lv || 1) - rd.length;
      return { p, x, key, lock: need > 0 && !refs.has(key) && !K.open.includes(key) ? `🔒 ${p.name} · ${need} hikâye daha` : '' };
    });
    const got = sortList([...p.stories], 'old').flatMap(s => storyPhotos(s).filter(r => !r.ref && r.p.id === p.id).map((r, j) => {
      const key = s.id + '@' + j;
      return { p, x: r.x, key, sid: s.id, lock: isRead(pr, s.id) || K.open.includes(key) ? '' : `🔒 “${s.title}” hikâyesinde` };
    }));
    return [...own, ...got];
  }
  function phOpen(list, i) {
    let box = $('#ph-box');
    if (!box) { box = document.createElement('div'); box.id = 'ph-box'; document.body.append(box); }
    const n = list.length, show = k => {
      i = (k + n) % n;
      box.innerHTML = `<div class="ph-wrap">${phPanel(list[i].p, list[i].x, i, false, n > 1 ? n : 0)}
        <div class="ph-nav">${n > 1 ? '<button class="btn" data-d="-1">←</button>' : ''}<button class="btn" data-x>✕ Kapat</button>${n > 1 ? '<button class="btn" data-d="1">→</button>' : ''}</div></div>`;
    };
    box.onclick = e => { const b = e.target.closest('[data-d]'); if (b) show(i + +b.dataset.d); else if (e.target === box || e.target.closest('[data-x]')) phClose(); };
    box.hidden = false; document.body.classList.add('ph-lock'); show(i);
    phKey = e => { if (e.key === 'Escape') phClose(); if (e.key === 'ArrowRight') show(i + 1); if (e.key === 'ArrowLeft') show(i - 1); };
  }
  let phKey = null;
  const phClose = () => { const b = $('#ph-box'); if (b) b.hidden = true; document.body.classList.remove('ph-lock'); phKey = null; };
  addEventListener('keydown', e => phKey && phKey(e));

  function profile(id) {
    renderCats(false);
    const p = people().find(x => x.id === id);
    if (!p) { view.innerHTML = emptyBox('🤷', 'Kişi bulunamadı.'); return; }
    const list = sortList([...p.stories], 'new');
    const cats = [...new Set(list.map(s => s.category))].map(catOf);
    const pr = progress();
    const L = p.ledger || {}, first = list[list.length - 1], last = list[0];
    const lrow = (ic, label, v) => v ? `<div class="row"><span>${ic} ${label}</span><div>${v}</div></div>` : '';
    const slink = s => `<a href="#/s/${encodeURIComponent(s.id)}">${esc(s.title)}</a> <span class="meta">${esc(s.date || '')}</span>`;
    const rels = relsOf(p).map(r => [r, people().find(x => x.id === r.other)]).filter(x => x[1])
      .sort((a, b) => b[0].types.length - a[0].types.length || b[0].shared - a[0].shared);
    const ids = new Set(list.map(s => s.id)), pls = DB.places.filter(m => (m.stories || []).some(x => ids.has(x)));
    const tl = [...list].reverse().map(s => `<li><a href="#/s/${encodeURIComponent(s.id)}"><span class="tl-date">${esc(s.date || '—')}</span><span>${catOf(s.category).icon}</span><b>${esc(s.title)}</b>${isRead(pr, s.id) ? ' <span class="meta">✓</span>' : ''}</a></li>`).join('');
    const parts = v => String(v || '').split(/;\s*/).map(x => x.trim()).filter(Boolean);
    const bullets = v => `<ul class="pp-list">${parts(v).map(x => `<li>${esc(x[0].toLocaleUpperCase('tr') + x.slice(1))}</li>`).join('')}</ul>`;
    const quotes = v => {
      const q = [...String(v || '').matchAll(/"([^"]+)"/g)].map(m => m[1]), lead = String(v || '').replace(/"[^"]+"/g, '').replace(/[\s:;,.]+$/, '').trim();
      return (lead ? `<p class="pp-lead">${esc(lead)}</p>` : '') + (q.length ? `<div class="pp-say">${q.map(x => `<div class="bub">“${esc(x)}”</div>`).join('')}</div>` : '');
    };
    const co = countryOf(p.country);
    const read = list.filter(s => isRead(pr, s.id)).length;
    const alb = albumOf(p, pr);
    const S = [
      p.look && ['look', '👁️', 'Görünüş', '', bullets(p.look)],
      p.voice && ['voice', '🗣️', 'Konuşması', '', quotes(p.voice)],
      p.likes && ['likes', '💗', 'Sevdikleri', '', `<div class="tags pp-chips">${parts(p.likes).map(x => `<span class="tag trait">${esc(x)}</span>`).join('')}</div>`],
      p.intro && ['intro', '📝', 'Tanıtım', '', `<div class="text">${fmtBook(p.intro)}</div>`],
      alb.length && ['photos', '📸', 'Fotoğrafları', `${alb.filter(a => !a.lock).length}/${alb.length}`, (() => {
        const sec = (l, h) => l.length ? `${h}<div class="ph-grid">${l.map(a => phPanel(p, a.x, alb.indexOf(a), true, 0, a.lock)).join('')}</div>` : '';
        const keys = phKeys().n;
        return `<p class="meta">Kareler okudukça açılır: 🔥 1 hikâye, 🔥🔥 2, 🔥🔥🔥 3.${keys ? ` · 🔑 ${keys} anahtarın var: kilitli bir kareye dokun.` : ''}</p>`
          + sec(alb.filter(a => !a.sid), '') + sec(alb.filter(a => a.sid), '<h4 class="pp-sub">📱 Ondan gelenler</h4>');
      })()],
      ['ledger', '📒', 'Durum defteri', '', `<div class="rows ledger">
        ${lrow('1️⃣', 'İlk hikâye', first && slink(first))}
        ${list.length > 1 ? lrow('🕘', 'Son hikâye', slink(last)) : ''}
        ${lrow('🎈', 'Kondom', esc(L.kondom || ''))}
        ${lrow('🛑', 'Güvenli kelime', esc(L.kelime || ''))}
        ${lrow('🚧', 'Sınırlar', esc(L.sinir || ''))}
        ${lrow('🪝', 'Sıradaki', esc(L.sonraki || ''))}
      </div><div class="actions"><a class="btn" href="#/idea/${encodeURIComponent(p.id)}">💡 Bu kişiyle yeni hikâye fikri</a></div>`],
      ['world', '🗺️', 'Dünyası', '', `<div class="rows">
        ${co ? `<div class="row"><span>🌍 Ülke</span><div><a href="#/c/${encodeURIComponent(p.country)}">${co.emoji || ''} ${esc(co.name)}</a></div></div>` : ''}
        ${lrow('🗂️', 'Kategoriler', `<div class="tags">${cats.map(c => `<span class="tag">${c.icon} ${esc(c.name)}</span>`).join('')}</div>`)}
        ${lrow('📍', 'Mekânlar', pls.map(m => `<a href="#/m/${encodeURIComponent(m.id)}">${m.icon || '📍'} ${esc(m.name)}</a>`).join(', '))}
      </div>`],
      rels.length && ['rels', '🕸️', 'İlişkileri', rels.length, `<div class="rel-list">${rels.map(([r, q]) => `<a class="rel" href="#/p/${encodeURIComponent(q.id)}">${avatar(q)}<div><b>${esc(q.name)}${q.age ? ', ' + q.age : ''}</b>
        <small>${esc(r.types.join(' · ') || 'aynı hikâyede')}${r.shared ? ` · ${r.shared} ortak hikâye` : ''}</small></div></a>`).join('')}</div>`],
      ['tl', '🕰️', 'Zaman çizelgesi', '', `<ol class="timeline">${tl}</ol>`],
      ['stories', '📖', 'Hikâyeleri', list.length, grid(list)]
    ].filter(Boolean);
    if (!S.some(x => x[0] === profTab)) profTab = S[0][0];
    view.innerHTML = `<article class="reader profile">
      <div class="phead">${avatar(p, ' big')}<div>
        <h1>${esc(p.name)}${p.age ? ', ' + p.age : ''}</h1>
        <div class="meta">${p.rels.map(esc).join(' · ')}</div>
        ${traitChips(p)}
        <div class="meta pp-stat">📖 ${list.length} hikâye · ✓ ${read} okundu${co ? ` · ${co.emoji || '🌍'} ${esc(co.name)}` : ''}</div>
      </div></div>
      <div class="ptabs" role="tablist">${S.map(([k, ic, lb, n]) => `<button class="ptab${k === profTab ? ' on' : ''}" data-pt="${k}" role="tab"><span class="pt-ic">${ic}</span><b>${lb}</b>${n ? `<small>${n}</small>` : ''}</button>`).join('')}</div>
      <section class="ppanel" id="ppanel"></section>
    </article>`;
    const show = k => {
      profTab = k;
      const sec = S.find(x => x[0] === k);
      view.querySelectorAll('.ptab').forEach(b => b.classList.toggle('on', b.dataset.pt === k));
      const pn = $('#ppanel');
      pn.innerHTML = `<h3 class="pp-h">${sec[1]} ${sec[2]}${sec[3] ? ` <small class="meta">${sec[3]}</small>` : ''}</h3>${sec[4]}`;
      pn.classList.remove('pp-in'); void pn.offsetWidth; pn.classList.add('pp-in');
      pn.querySelectorAll('.ph-grid [data-ph]').forEach(b => b.onclick = () => {
        const a = alb[+b.dataset.ph];
        if (a.lock) {
          const K = phKeys();
          if (!K.n) { toast(a.lock); return; }
          if (!confirm(`🔑 Bir anahtar harcayıp bu kareyi açayım mı? (${K.n} anahtarın var)`)) return;
          K.n--; K.open.push(a.key); LS.set('phk', K); toast('🔑 Kare açıldı'); profile(id); return;
        }
        const open = alb.filter(x => !x.lock);
        phOpen(open, open.indexOf(a));
      });
    };
    view.querySelector('.ptabs').onclick = e => { const b = e.target.closest('[data-pt]'); if (b) show(b.dataset.pt); };
    show(profTab);
    scrollTo(0, 0);
  }
  let profTab = '';

  const MAT_LABEL = { dil: '🗣️ Dil', icecek: '🍷 İçecek', gelenek: '🎐 Gelenek', beden: '🍑 Beden', giyim: '🎀 Giyim', mekan: '🏛️ Mekân' };
  function countryView(id, cityId) {
    renderCats(false);
    const c = countryOf(id);
    if (!c) { view.innerHTML = emptyBox('🌍', 'Ülke bulunamadı.'); return; }
    const inC = sortList(allStories().filter(s => s.country === id), 'new');
    const city = (c.cities || []).find(x => x.id === cityId);
    const list = city ? inC.filter(s => s.city === city.id) : inC;
    const women = people().filter(p => p.country === id);
    const col = c.colors || [];
    const cities = (c.cities || []).map(x => `<a class="city${city?.id === x.id ? ' on' : ''}" href="#/c/${encodeURIComponent(id)}${city?.id === x.id ? '' : '/' + encodeURIComponent(x.id)}">
      <b>📍 ${esc(x.name)}</b><small>${inC.filter(s => s.city === x.id).length} hikâye</small><p>${esc(x.desc || '')}</p></a>`).join('');
    const mats = Object.entries(c.materials || {}).map(([k, v]) => `<details class="mat"><summary>${MAT_LABEL[k] || esc(k)} <small class="meta">${v.length}</small></summary><div class="tags">${v.map(x => `<span class="tag trait">${esc(x)}</span>`).join('')}</div></details>`).join('');
    const byCat = DB.categories.map(k => [k, list.filter(s => s.category === k.id)]).filter(x => x[1].length);
    view.innerHTML = `<section class="land-hero" style="--f1:${esc(col[0] || '#555')};--f2:${esc(col[1] || '#999')};--f3:${esc(col[2] || '#333')}">
      <div class="lh-body">${flag(c)}<small>${c.capital ? 'Başkent ' + esc(c.capital) : ''}${c.language ? ' · ' + esc(c.language) : ''}</small>
        <h1>${c.emoji || '🌍'} ${esc(c.name)}</h1>${c.desc ? `<p>${esc(c.desc)}</p>` : ''}</div></section>
    ${cities ? `<h2 class="sec-title">🗺️ Şehirler</h2><div class="cities">${cities}</div>` : ''}
    ${DB.places.some(m => m.country === id) ? `<h2 class="sec-title">📍 Mekânlar</h2><div class="cat-grid">${DB.places.filter(m => m.country === id).map(placeTile).join('')}</div>` : ''}
    ${mats ? `<h2 class="sec-title">🧺 Malzemeler</h2><div class="mats">${mats}</div>` : ''}
    ${women.length ? `<h2 class="sec-title">👩 ${esc(c.name)}lı kadınlar (${women.length})</h2><div class="shelf people-shelf">${women.map(personCard).join('')}</div>` : ''}
    <h2 class="sec-title">📖 ${city ? esc(city.name) + "'de geçenler" : 'Hikâyeler'} <small class="meta">(${list.length})</small>${city ? ` <a class="btn" href="#/c/${encodeURIComponent(id)}">Tümü</a>` : ''}</h2>` +
      (byCat.length ? `<div class="catstrip sm">${byCat.map(([k, l]) => `<span class="chip cc-chip" style="--cc:${catColor(k.id)}">${k.icon} ${esc(k.name)} <small>${l.length}</small></span>`).join('')}</div>` + grid(list)
        : emptyBox('📭', city ? 'Bu şehirde geçen hikâye henüz yok.' : 'Bu ülkede geçen hikâye henüz yok.'));
    scrollTo(0, 0);
  }

  function placeView(id) {
    renderCats(false);
    const m = placeOf(id);
    if (!m) { view.innerHTML = emptyBox('📍', 'Mekân bulunamadı.'); return; }
    const ids = new Set(m.stories || []);
    const list = sortList(allStories().filter(s => ids.has(s.id)), 'new');
    const co = countryOf(m.country), city = co && m.city ? (co.cities || []).find(x => x.id === m.city)?.name || m.city : '';
    const women = people().filter(p => p.stories.some(s => ids.has(s.id))).sort((a, b) => b.stories.length - a.stories.length);
    view.innerHTML = `<section class="place-hero"><span>${m.icon || '📍'}</span><div><h1>${esc(m.name)}</h1>
      ${co ? `<div class="meta"><a href="#/c/${encodeURIComponent(co.id)}${m.city ? '/' + encodeURIComponent(m.city) : ''}">${co.emoji || '🌍'} ${esc(co.name)}${city ? ' · ' + esc(city) : ''}</a></div>` : ''}
      ${m.desc ? `<p>${esc(m.desc)}</p>` : ''}</div></section>
      ${women.length ? `<h2 class="sec-title">👩 Burada görülenler (${women.length})</h2><div class="shelf people-shelf">${women.map(personCard).join('')}</div>` : ''}
      <h2 class="sec-title">📖 Burada geçen ya da anılan hikâyeler <small class="meta">(${list.length})</small></h2>${grid(list, 'Bu mekânda henüz hikâye yok.', '📍')}`;
    scrollTo(0, 0);
  }

  // --- 💡 fikir kutusu: seçimlerden YAZIM-KURALLARI'na uygun istem metni ---
  function ideaView(pid) {
    renderCats(false);
    const pre = LS.get('ideaPre', null);
    localStorage.removeItem('ch.ideaPre');
    if (pre?.p1) pid = pre.p1;
    const ps = [...people()].sort((a, b) => a.name.localeCompare(b.name, 'tr') || (a.age || 0) - (b.age || 0));
    const opt = (v, l, sel) => `<option value="${esc(v)}"${sel ? ' selected' : ''}>${esc(l)}</option>`;
    const pOpts = sel => opt('', '— seç / yeni karakter —') + ps.map(p => opt(p.id, `${p.name}${p.age ? ', ' + p.age : ''} (${p.stories.length})`, p.id === sel)).join('');
    view.innerHTML = `<h2 class="sec-title">💡 Fikir kutusu</h2>
      <p class="meta">Seç ve doldur; aşağıda YAZIM-KURALLARI'na uygun bir istem metni oluşur. Kopyalayıp Claude'a yapıştır.</p>
      <div class="panel idea">
        <label><span>👩 Karakter</span><select id="i-p1">${pOpts(pid)}</select></label>
        <label><span>👯 İkinci karakter</span><select id="i-p2">${pOpts('')}</select></label>
        <label><span>🗂️ Kategori</span><select id="i-cat">${DB.categories.map(c => opt(c.id, c.icon + ' ' + c.name)).join('')}</select></label>
        <label><span>🌍 Ülke</span><select id="i-co">${opt('', '—')}${DB.countries.map(c => opt(c.id, (c.emoji || '🌍') + ' ' + c.name)).join('')}</select></label>
        <label><span>📍 Mekân</span><select id="i-pl">${opt('', '—')}${DB.places.map(m => opt(m.id, (m.icon || '📍') + ' ' + m.name)).join('')}</select></label>
        <label><span>📚 Seri</span><input id="i-ser" placeholder="Seri adı (isteğe bağlı)"></label>
        <label><span>📏 Uzunluk</span><select id="i-len">${opt('k', 'Kısa (~1500 kelime)')}${opt('o', 'Orta (~3000 kelime)', true)}${opt('u', 'Uzun (~5000 kelime)')}</select></label>
        <label><span>🏷️ Etiketler</span><input id="i-tags" placeholder="virgülle: Sıkı sarılma, Ofis"></label>
        <label><span>🪝 Kanca / fikir</span><textarea id="i-hook" placeholder="Ne olsun? Açık bir kanca, yeni bir fantezi…"></textarea></label>
      </div>
      <h2 class="sec-title">📝 İstem <button class="btn primary" id="i-copy">📋 Kopyala</button></h2>
      <textarea id="i-out" class="idea-out" readonly></textarea>`;
    const g = k => $('#i-' + k).value.trim();
    const pick = id => ps.find(p => p.id === id);
    const nameOf = id => { const q = pick(id); return q ? q.name : id; };
    let autoHook = '';
    const fill = () => {
      const P = pick(g('p1'));
      if (!P) return;
      const h = $('#i-hook'), last = sortList([...P.stories], 'new')[0];
      if (!h.value.trim() || h.value === autoHook) h.value = autoHook = P.ledger?.sonraki || '';
      if (last) { $('#i-cat').value = last.category; $('#i-ser').value = last.series || ''; $('#i-co').value = last.country || ''; }
    };
    const pLine = q => {
      const L = q.ledger || {}, prev = sortList([...q.stories], 'new').slice(0, 3);
      const rel = relsOf(q).filter(r => r.types.length).map(r => `${nameOf(r.other)} (${r.types.join(', ')})`);
      const led = [L.kondom && 'kondom: ' + L.kondom, L.kelime && 'güvenli kelimeler: ' + L.kelime, L.sinir && 'sınırlar: ' + L.sinir, L.sonraki && 'sıradaki: ' + L.sonraki].filter(Boolean);
      return [`- ${q.name}${q.age ? ', ' + q.age : ''} (profil: ${q.id})`,
        q.traits?.length && `  Özellikler: ${q.traits.join(', ')}`,
        q.look && `  Görünüş: ${q.look}`,
        q.voice && `  Konuşması: ${q.voice}`,
        q.likes && `  Sevdikleri: ${q.likes}`,
        q.rels.length && `  Anlatıcıyla ilişkisi: ${q.rels.join(' / ')}`,
        rel.length && `  Diğer kadınlarla: ${rel.join(', ')}`,
        led.length && `  Durum defteri: ${led.join(' | ')}`,
        `  Önceki hikâyeleri (${q.stories.length}, son ${prev.length}): ` + prev.map(s => `${s.title} [${s.id}, ${s.date || '—'}]: ${s.summary || ''}`).join(' · ')
      ].filter(x => typeof x === 'string').join('\n');
    };
    const build = () => {
      const P = pick(g('p1')), P2 = pick(g('p2')), c = catOf(g('cat')), co = countryOf(g('co')), m = placeOf(g('pl'));
      const who = [P, P2].filter(Boolean);
      const nm = P ? P.id.replace(/-\d+$/, '') : '<ad>';
      const re = new RegExp('^' + c.id + '-' + nm + '-(\\d+)$');
      const fw = pre?.follows && byId(pre.follows);
      const nx = Math.max(0, ...allStories().map(s => +((s.id.match(re) || [])[1] || 0))) + 1;
      $('#i-out').value = [
        "CarmenHub için yeni bir hikâye yaz ve Desktop\\CarmenHub\\stories.json'a ekle.",
        "Desktop\\CarmenHub\\YAZIM-KURALLARI.md'deki bütün kurallara uy (Biçim, Eşik, Anlatım kalitesi, Tahrik teknikleri, etiket sözlüğü, kategori notu).",
        '',
        `Kategori: ${c.icon} ${c.name} (${c.id})${c.desc ? ' — ' + c.desc : ''}`,
        `Önerilen id: ${c.id}-${nm}-${String(nx).padStart(2, '0')} · tarih: ${new Date().toISOString().slice(0, 10)}`,
        '',
        who.length ? (who.length > 1 ? 'Karakterler:\n' : 'Karakter:\n') + who.map(pLine).join('\n') : 'Karakter: yeni bir kadın; profiles satırını da ekle.',
        !!co && `Ülke: ${co.emoji || ''} ${co.name}${co.desc ? ' — ' + co.desc : ''} ("country": "${co.id}"; Ülkeler kurallarına uy)`,
        !!m && `Mekân: ${m.icon || ''} ${m.name} — ${m.desc || ''} (bitince places içindeki "${m.id}" listesine id'yi ekle)`,
        !!g('ser') && `Seri: ${g('ser')} (series + part alanları; serinin önceki bölümlerini oku)`,
        !!fw && `Devam: bu hikâye "${fw.title}" [${fw.id}] hikâyesinin sonundaki kancayı kapatıyor; önce onun sonunu oku ve "follows": "${fw.id}" alanını ekle.`,
        !!g('hook') && `Kanca / fikir: ${g('hook')}`,
        !!g('tags') && `İstenen etiketler: ${g('tags')}`,
        `Uzunluk: ${$('#i-len').selectedOptions[0].text}`,
        '',
        'Hikâye yeni bir kancayla bitiyorsa onu tek cümleyle "hook" alanına yaz; daha önceki bir kancayı kapatıyorsa "follows" alanına o hikâyenin id\'sini yaz.',
        'Bitince: tools\\kalip-kontrol.ps1 <id> çalıştır; kişinin profilindeki "ledger" (kondom / kelime / sinir / sonraki) ve gerekirse "rel" alanlarını güncelle; stories.json → stories/carmenhub-hepsi.json kopyala; Carmen build-hub.ps1; iki sw sürümünü artır.'
      ].filter(x => typeof x === 'string').join('\n');
    };
    view.querySelector('.idea').oninput = e => { if (e.target.id === 'i-p1') fill(); build(); };
    $('#i-copy').onclick = async () => {
      const t = $('#i-out');
      try { await navigator.clipboard.writeText(t.value); } catch { t.select(); document.execCommand('copy'); }
      toast('📋 İstem kopyalandı');
    };
    fill();
    if (pre) {
      ['p2', 'cat', 'co', 'ser', 'len', 'tags', 'hook'].forEach(k => { if (pre[k]) $('#i-' + k).value = pre[k]; });
      if (pre.follows || pre.rec) view.querySelector('.sec-title').insertAdjacentHTML('afterend', `<p class="meta pre-note">${pre.follows ? `🪝 <b>${esc(byId(pre.follows)?.title || pre.follows)}</b> kancasının devamı için dolduruldu.` : '🔮 "Ne okusam?" cevaplarından dolduruldu.'}</p>`);
    }
    build();
    scrollTo(0, 0);
  }

  // --- 🗺️ zevk okuması: karışık bölümler (devam / yeni tür / yeni yüz / tanıdık / sürpriz) ---
  const YOL_T = { devam: ['🪝', 'Devam'], tur: ['🆕', 'Yeni tür'], yuz: ['👩', 'Yeni yüz'], tanidik: ['💞', 'Tanıdık'], surpriz: ['🎲', 'Sürpriz'], cevap: ['📱', 'Cevap'], yeni: ['🆕', 'Yeni geldi'] };
  const YOL_LV = [[0, 'Okur'], [60, 'Meraklı'], [180, 'Müdavim'], [480, 'Tutkun'], [1000, 'Sırdaş'], [2000, 'Efsane']];
  const yolGet = () => ({ seed: 0, done: [], cur: null, acks: [], ...LS.get('yol', {}) });
  const yolSet = Y => LS.set('yol', Y);
  function yolState(Y) {
    const chs = [...Y.done, ...(Y.cur ? [Y.cur] : [])], used = new Set(), met = new Set(), cats = new Set();
    chs.forEach(c => c.tasks.forEach(t => { used.add(t.id); (t.meet || []).forEach(x => met.add(x)); if (t.unlock) cats.add(t.unlock); }));
    return { chs, used, met, cats };
  }
  const yolDone = (c, t, i, p = progress()) => isRead(p, t.id) || c.skip === i;
  const yolReady = (used, p) => {
    const known = id => used.has(id) || isRead(p, id);
    return s => (!s.follows || !byId(s.follows) || known(s.follows)) && seriesOf(s).filter(x => (x.part || 0) < (s.part || 0)).every(x => known(x.id));
  };
  function yolMake(Y) {
    const { used, met, cats } = yolState(Y), p = progress(), n = Y.done.length + 1;
    const R = rng(Y.seed + n * 7919), pick = l => l[Math.floor(R() * l.length)];
    const known = id => used.has(id) || isRead(p, id);
    const ready = yolReady(used, p);
    const pool = () => allStories().filter(s => !used.has(s.id) && ready(s));
    const newest = newestDate();
    const prefer = l => { const u = l.filter(s => !isRead(p, s.id)); if (!u.length) return l; const nw = u.filter(s => newest && s.date === newest); return nw.length ? nw : u; };
    const pidsOf = s => peopleOf(s).map(q => q.id);
    const tasks = [], cc = {};
    const catOk = s => (cc[s.category] || 0) < 2;
    const add = (type, s) => {
      const meet = pidsOf(s).filter(x => !met.has(x)), unlock = cats.has(s.category) ? '' : s.category;
      meet.forEach(x => met.add(x)); if (unlock) cats.add(unlock);
      used.add(s.id); cc[s.category] = (cc[s.category] || 0) + 1;
      tasks.push({ type, id: s.id, ...(meet.length ? { meet } : {}), ...(unlock ? { unlock } : {}) });
    };
    const prev = Y.done[Y.done.length - 1], dr = prev?.door, want = dr?.id && byId(dr.id);
    let lead = false;
    if (want && !used.has(want.id) && ready(want)) { add(dr.k === 'hook' ? 'devam' : dr.k === 'reply' ? 'cevap' : 'yuz', want); lead = true; }
    const fol = pool().filter(s => s.follows && known(s.follows));
    if (fol.length && dr?.k !== 'new' && !(lead && dr.k === 'hook')) add('devam', fol.find(s => s.follows === prev?.teaser?.from) || pick(prefer(fol)));
    for (let k = n === 1 ? 2 : 1; k > 0; k--) {
      const locked = DB.categories.filter(c => !cats.has(c.id) && pool().some(s => s.category === c.id));
      if (locked.length) { const c = pick(locked); add('tur', pick(prefer(pool().filter(s => s.category === c.id)))); }
    }
    const open = s => cats.has(s.category) && catOk(s);
    const fresh = pool().filter(s => open(s) && pidsOf(s).some(x => !met.has(x)));
    if (fresh.length) add('yuz', pick(prefer(fresh)));
    for (let k = 0; k < 2; k++) { const l = pool().filter(s => open(s) && pidsOf(s).length && pidsOf(s).every(x => met.has(x))); if (l.length) add('tanidik', pick(prefer(l))); }
    let l = pool().filter(open);
    if (l.length) add('surpriz', pick(prefer(l)));
    while (tasks.length < 6) {
      l = pool().filter(open);
      if (!l.length) {
        const locked = DB.categories.filter(c => !cats.has(c.id) && pool().some(s => s.category === c.id));
        if (locked.length) { const c = pick(locked); add('tur', pick(prefer(pool().filter(s => s.category === c.id)))); continue; }
      }
      if (!l.length) l = pool().filter(s => cats.has(s.category));
      if (!l.length) l = pool();
      if (!l.length) break;
      const s = pick(prefer(l));
      add(pidsOf(s).every(x => met.has(x)) ? 'tanidik' : 'yuz', s);
    }
    if (!tasks.length) return null;
    const head = lead || tasks[0].type === 'devam' ? [tasks.shift()] : [];
    let best = tasks;
    for (let k = 0; k < 30; k++) {
      const t = [...tasks].sort(() => R() - 0.5), seq = [...head, ...t];
      best = t;
      if (seq.every((x, i) => !i || byId(x.id).category !== byId(seq[i - 1].id).category)) break;
    }
    return yolDress({ n, tasks: [...head, ...best] }, Y);
  }
  // her bölümün adı, misyon brifingi ve ek hedefi
  const YOL_NAMES = {
    deephug: ['Aramızda Hiç Boşluk Yok', 'Kilitli Kollar', '{ad} Sımsıkı'], olay: ['Zincirin Halkaları', 'Bir Şey Oldu', 'Olaylar Silsilesi'],
    sohbet: ['Yazıyor…', 'Son Görülme', 'Ekranda Başlayan'], romantik: ['Yavaş Yanan', 'Önce Kalp', '{ad} ile Uzun Bir Gece'],
    parti: ['Müzik Durunca', 'Kalabalıkta İkimiz', 'Son Şarkı'], surtme: ['Kumaşın Öbür Yanı', 'İnce Bir Tayt Kadar', 'İçeri Girmeden'],
    korunma: ['Lastik Meselesi', 'Son Paket', '{ad} Kural Koyuyor'], icerde: ['Taşan Bardak', 'En Dipte', 'Hiçbir Damla Dışarıda'],
    onsevisme: ['Henüz Değil', 'Beklemenin Tadı', 'Dudak Payı'], masaj: ['Yağlı Eller', 'Bakım Saati', 'Krem Kokusu'],
    yasak: ['Başkasının Yüzüğü', 'Kapı Kilitli', 'Kimse Bilmeyecek'], hamilelik: ['Süt Beyazı', 'Dolgun Aylar', '{ad} Bekliyor'],
    hakimiyet: ['Kural Onda', 'İzin İste', 'Bekle Dediğinde'], fetis: ['Lateks ve Dantel', 'Jartiyer Kopçası', 'Eldivenli El'],
    riskli: ['Asansör Durmadan', 'Yakalanmadan Önce', 'Kilerde Sessizlik'], gunluk: ['Sıradan Bir Salı', 'Sabah Kahvesi', 'Komşu Kapısı'],
    saklambac: ['Dolabın İçi', 'Nefesini Tut', 'Perde Arkası'], eskort: ['Saat İşliyor', 'Paketin Dışında', 'Saati {ad} Tutar'],
    fantastik: ['Mitlerin Kıyısı', 'Tek Bir Kural', 'Büyü Bozulmadan'], adim: ['Basamak Basamak', 'Bir Sonraki Kilit', 'Merdivenin Başı'],
    oyun: ['Başka Bir Dünya', 'Yolcu', 'Yeni Oyun'], kizlar: ['Kızlar Anlaştı', 'Sıra Kimde', 'Güvenli Kelime'],
    sikisma: ['Kıpırdayacak Yer Yok', 'Dar Alan', 'Sıkışınca'], pembegaz: ['Pembe Buhar', 'Sis Dağılmadan', 'Nefes Nefese'],
    buyume: ['Doldukça', 'Dar Gelen Elbise', '{ad} Taşarken'], kondomkural: ['Takılıysa Serbest', 'Anlaşma Maddesi', 'Lastik Herkes İçin'],
    meisove: ['Bal ve Şarap', 'Jöle Ten', 'Meisove Vitrini'], tukenmez: ['Bitmeyen Tur', 'Say Bakalım', 'Hâlâ Sert'],
    gosteri: ['Seyirci Var', 'Bakanlar İçin', 'Sahne Işığı'], genshin: ['Teyvat Yolcusu', 'Element Gücü', 'Liman Işıkları'],
    tedavi: ['Şifa Saati', 'Reçete', 'Şefkatli Eller'], selale: ['Şelalenin Altında', 'Dışarıda Değil', 'Akıntı'],
    gazino: ['Masada Kural', 'Rulet Döner', 'Tavşan Kulakları'], rekabet: ['Kim Kazanır', 'Yarış Başladı', 'Silahını Seç'],
    ego: ['Beni Kimse Yoramadı', 'Meydan Okuma', 'Gurur Meselesi'], rolplay: ['Senaryo Hazır', 'Kostüm ve Kelepçe', 'Rolden Çıkma'],
    kirmizi: ['Fenerin Işığı', 'Kırmızı Kapı', 'Ev Kuralları'], izleme: ['Arkasından', 'On Beş Adım', 'İzlenmek İstiyor'], boga: ['Köşedeki Koltuk', '{ad} ve Onun İzni', 'Gözü Üstümüzde']
  };
  const YOL_OPEN = ['Bu gece şehir senin.', 'Yeni bir bölüm, yeni kurallar.', 'Kapılar birer birer açılıyor.', 'Bu bölümde kimse acele etmiyor.',
    'Yolculuk hızlanıyor.', 'Bazı sözler tutulmak için verilir.', 'Tanıdık sesler, yeni kokular.', 'Bu sefer kuralı başkası koyuyor.', 'Hava ağır, gece uzun.'];
  const YOL_BONUS = {
    noskip: ['⏭', 'Atlama hakkını kullanmadan bitir', c => c.skip == null],
    rate: ['★', 'Bölümdeki bütün hikâyeleri puanla', c => { const r = ratings(); return c.tasks.every(t => r[t.id]); }],
    fav: ['🧡', 'Bölümden en az bir hikâyeyi favorilere ekle', c => c.tasks.some(t => favs().includes(t.id))],
    quote: ['💬', 'Bölümdeki bir hikâyeden alıntı kaydet', c => LS.get('quotes', []).some(q => c.tasks.some(t => t.id === q.id))],
    note: ['📝', 'Bölümdeki bir hikâyeye not yaz', c => { const N = LS.get('notes', {}); return c.tasks.some(t => N[t.id]); }]
  };
  function yolDress(c, Y) {
    const R = rng(Y.seed + c.n * 131), pick = l => l[Math.floor(R() * l.length)];
    const pp = people(), nameOf = id => (pp.find(q => q.id === id) || {}).name;
    const st = c.tasks.map(t => ({ t, s: byId(t.id) })).filter(x => x.s);
    const lead = st.find(x => x.t.type === 'tur') || st.find(x => x.t.type === 'devam') || st.find(x => x.t.type === 'yuz') || st[0];
    const ad = nameOf(st.find(x => x.t.meet)?.t.meet[0]) || (lead ? peopleOf(lead.s)[0]?.name : '');
    const taken = new Set(Y.done.map(d => d.nameKey || d.title));
    const opts = cat => (YOL_NAMES[cat] || []).filter(x => (ad || !x.includes('{ad}')) && !taken.has(x));
    let names = lead ? opts(lead.s.category) : [];
    if (!names.length) names = [...new Set(st.map(x => x.s.category))].flatMap(opts);
    if (!names.length) names = Object.values(YOL_NAMES).flat().filter(x => !x.includes('{ad}') && !taken.has(x));
    c.nameKey = names.length ? pick(names) : '';
    c.title = c.nameKey ? c.nameKey.replace('{ad}', ad) : (lead ? catOf(lead.s.category).name : 'Yol') + ' · ' + c.n;
    const lines = [];
    st.forEach(({ t, s }) => {
      if (t.type === 'devam') { const pv = byId(s.follows), h = pv && hookOf(pv); lines.push(`🪝 ${h?.per ? h.per.name + ' ile yarım kalan söz' : 'Yarım kalan bir söz'}${h ? `: “${h.text}”` : ''} Sözü tut.`); }
      if (t.type === 'cevap') { const q = peopleOf(s)[0]; lines.push(`📱 ${q ? q.name : 'O'} fotoğrafına cevap bekliyor. Cevabın bu hikâye.`); }
      if (t.type === 'tur') { const k = catOf(t.unlock || s.category), d = (k.desc || '').split(/[:;.]/)[0].trim(); lines.push(`🆕 ${k.icon} ${k.name} kapısını arala${d ? ' — ' + d + '.' : '.'}`); }
      if (t.type === 'yuz') {
        const ws = (t.meet || []).map(id => pp.find(q => q.id === id)).filter(Boolean);
        if (ws.length) lines.push(`👩 ${ws.map(q => q.name + (q.rels[0] ? ` (${q.rels[0]})` : '')).join(', ')} ile tanış.`);
      }
    });
    const fam = [...new Set(st.filter(x => x.t.type === 'tanidik').flatMap(x => peopleOf(x.s).map(q => q.name)))];
    if (fam.length) lines.push(`💞 ${fam.slice(0, 3).join(', ')}${fam.length > 3 ? ' ve diğerleri' : ''} seni yeniden bekliyor.`);
    if (st.some(x => x.t.type === 'surpriz')) lines.push('🎲 Bir kapının ardında da kimsenin söylemediği bir sürpriz var.');
    c.mission = { open: pick(YOL_OPEN), lines };
    c.bonus = pick(Object.keys(YOL_BONUS));
    return c;
  }
  function yolTeaser(c, used) {
    const st = c.tasks.map(t => byId(t.id)).filter(Boolean);
    const withNext = st.find(s => hookOf(s) && followersOf(s).some(f => !used.has(f.id)));
    if (withNext) return { from: withNext.id, text: hookOf(withNext).text, who: hookOf(withNext).per?.name || '' };
    const openH = st.find(s => hookOf(s) && !followersOf(s).length);
    return openH ? { from: openH.id, text: hookOf(openH).text, who: hookOf(openH).per?.name || '', none: true } : null;
  }
  const yolMins = Y => { const p = progress(); return [...yolState(Y).used].map(byId).filter(s => s && isRead(p, s.id)).reduce((a, s) => a + mins(s), 0); };
  const yolLevel = m => { let i = 0; YOL_LV.forEach(([v], k) => { if (m >= v) i = k; }); return { name: YOL_LV[i][1], next: YOL_LV[i + 1] }; };
  function yolBadge(s) {
    const Y = yolGet(), c = Y.cur, i = c ? c.tasks.findIndex(t => t.id === s.id) : -1;
    if (i < 0) return '';
    const [ic, lb] = YOL_T[c.tasks[i].type];
    return `<a class="yol-badge" href="#/yol">🗺️ Bölüm ${c.n} · ${esc(c.title || '')} · Görev ${i + 1}/${c.tasks.length} · ${ic} ${lb}</a>`;
  }
  function yolBack(s) {
    const Y = yolGet(), c = Y.cur;
    if (!c || !c.tasks.some(t => t.id === s.id)) return '';
    const p = progress(), d = c.tasks.filter((t, i) => yolDone(c, t, i, p) || t.id === s.id).length;
    return `<a class="btn primary yol-back" href="#/yol">🗺️ Yolculuğa dön · ${d}/${c.tasks.length} görev</a>`;
  }
  function yolCard() {
    const Y = yolGet(), c = Y.cur;
    if (!c) return `<a class="menu-item rec-cta yol-cta" href="#/yol"><span>🗺️</span><b>Zevk Okuması</b><small>${Y.done.length ? 'Yolculuk tamamlandı ✓' : 'Bölüm bölüm yolculuğa başla →'}</small></a>`;
    const p = progress(), k = c.tasks.findIndex((t, i) => !yolDone(c, t, i, p)), t = c.tasks[k], s = t && byId(t.id);
    const nx = !t ? 'Bölüm sonu: sınav seni bekliyor' : `Sıradaki: ${YOL_T[t.type][0]} ${t.type === 'surpriz' && !Y.acks.includes('s:' + t.id) ? '❓❓❓' : esc(s?.title || '')}`;
    return `<a class="menu-item rec-cta yol-cta" href="#/yol"><span>🗺️</span><b>Bölüm ${c.n} · ${esc(c.title || '')}</b><small>${c.tasks.filter((x, i) => yolDone(c, x, i, p)).length}/${c.tasks.length} · ${nx}</small></a>`;
  }
  function yolQuiz(c, met) {
    const pp = people(), byPid = id => pp.find(q => q.id === id);
    const clue = q => q.look || (q.traits?.length ? q.traits.join(', ') : '') || q.voice || '';
    const ok = q => q && clue(q);
    const own = c.tasks.flatMap(t => t.meet || []).map(byPid).filter(ok);
    const rest = [...met].map(byPid).filter(q => ok(q) && !own.includes(q));
    const R = Math.random, sh = l => [...l].sort(() => R() - 0.5);
    const asked = [...sh(own), ...sh(rest)].filter((q, i, a) => a.findIndex(x => x.name === q.name) === i).slice(0, 3);
    const names = [...new Set(pp.map(q => q.name))];
    if (asked.length < 3 || names.length < 3) return [];
    return asked.map(q => {
      const re = new RegExp(q.name, 'g'), tx = clue(q).replace(re, '…');
      return { name: q.name, clue: tx.length > 220 ? tx.slice(0, 220) + '…' : tx, opts: sh([q.name, ...sh(names.filter(x => x !== q.name)).slice(0, 2)]) };
    });
  }
  // bölüm sonu kapıları: 🪝 kancanın devamı · 🎲 tanışılmamış bir yüz · 🔑 (bölümde fotoğraf geldiyse) gönderenin yeni hikâyesi
  function yolDoors(Y, c) {
    const st = yolState(Y), p = progress(), ready = yolReady(st.used, p), free = s => s && !st.used.has(s.id) && ready(s);
    const R = rng(Y.seed + c.n * 313), D = {};
    const from = c.teaser && byId(c.teaser.from), fw = from && followersOf(from).find(free);
    if (fw) D.hook = { id: fw.id, q: hookOf(from)?.per || peopleOf(fw)[0] };
    const nw = allStories().filter(s => free(s) && !s.messages && peopleOf(s).length && peopleOf(s).every(q => !st.met.has(q.id)));
    const nn = nw.filter(isNewS), nl = nn.length ? nn : nw;
    if (nl.length) { const s = nl[Math.floor(R() * nl.length)]; D.new = { id: s.id, q: peopleOf(s)[0] }; }
    const senders = [...new Set(c.tasks.map(t => byId(t.id)).filter(Boolean).flatMap(s => storyPhotos(s).map(r => r.p)))];
    for (const q of senders) {
      const l = sortList(q.stories.filter(s => free(s) && !isRead(p, s.id) && s.id !== D.hook?.id), 'new');
      if (l.length) { D.reply = { id: l[0].id, q }; break; }
    }
    return D;
  }
  function yolView(msg) {
    renderCats(false);
    const Y = yolGet();
    if (!Y.seed) { Y.seed = Math.floor(Math.random() * 1e9) + 1; Y.cur = yolMake(Y); yolSet(Y); }
    if (Y.cur && !Y.cur.mission) { yolDress(Y.cur, Y); yolSet(Y); }
    // sonradan eklenen hikâyeler: açık bölüme 🆕 görevi olarak girer (bölüm başına en çok 3; hazır olmayan sonra)
    if (Y.cur && !Y.cur.quizOk) {
      const seen = new Set(Y.seen || allStories().filter(s => !isNewS(s)).map(s => s.id));
      const s0 = yolState(Y), rd = yolReady(s0.used, progress()), room = Math.max(0, 3 - Y.cur.tasks.filter(t => t.type === 'yeni' || t.inj).length);
      const fresh = allStories().filter(s => !seen.has(s.id) && !s0.used.has(s.id)).reverse();
      const add = [], pr0 = progress(), pre = new Set();
      fresh.forEach(s => {
        if (add.length >= room || add.includes(s)) return;
        const pv = !rd(s) && s.follows && byId(s.follows);
        const chain = rd(s) ? [s] : pv && !s0.used.has(pv.id) && !isRead(pr0, pv.id) && rd(pv) && room - add.length >= 2 ? [pv, s] : [];
        chain.forEach(x => { add.push(x); s0.used.add(x.id); });
        if (chain.length > 1) pre.add(pv.id);
      });
      const nNew = add.filter(s => !pre.has(s.id)).length;
      add.forEach(s => {
        const meet = peopleOf(s).map(q => q.id).filter(x => !s0.met.has(x)), unlock = s0.cats.has(s.category) ? '' : s.category;
        meet.forEach(x => s0.met.add(x)); if (unlock) s0.cats.add(unlock);
        Y.cur.tasks.push({ type: pre.has(s.id) ? 'devam' : 'yeni', ...(pre.has(s.id) ? { inj: 1 } : {}), id: s.id, ...(meet.length ? { meet } : {}), ...(unlock ? { unlock } : {}) });
      });
      if (add.length) {
        Y.cur.mission.lines.push(`🆕 Yeni gelenler bölüme katıldı: ${add.filter(s => !pre.has(s.id)).map(s => s.title.replace(/ · .*$/, '')).join(', ')}.`);
        msg = msg || `🆕 ${nNew} yeni hikâye bu bölüme eklendi${pre.size ? ' (önce okunması gereken ' + pre.size + ' hikâyeyle birlikte)' : ''}.`;
      }
      const wait = new Set(fresh.filter(s => !add.includes(s)).map(s => s.id));
      Y.seen = allStories().map(s => s.id).filter(id => !wait.has(id));
      yolSet(Y);
    }
    const c = Y.cur, p = progress(), st = yolState(Y), m = yolMins(Y), lv = yolLevel(m), medals = Y.done.filter(d => d.medal).length;
    const pp = people(), byPid = id => pp.find(q => q.id === id);
    const map = `<div class="yol-map">${Y.done.map(d => `<span class="yol-pill done" title="${esc(d.title)}">${d.medal ? '🏅' : '✓'} ${d.n} · ${esc(d.title)}</span>`).join('')}${c ? `<span class="yol-pill on">${c.n} · ${esc(c.title)}</span>` : ''}${c ? [1, 2, 3].map(k => `<span class="yol-pill">🔒 ${c.n + k}</span>`).join('') : ''}</div>`;
    thCheck(p).forEach(k => toast(`🎨 Yeni tema açıldı: ${THEMES[k][0]} ${THEMES[k][1]}`));
    const S = streakNow(), keys = phKeys().n, lvBase = (YOL_LV.find(x => x[1] === lv.name) || [0])[0];
    const pct = lv.next ? Math.min(100, Math.round((m - lvBase) / (lv.next[0] - lvBase) * 100)) : 100;
    if (msg) LS.set('yolTab', 'bolum');
    const tab = c ? LS.get('yolTab', 'bolum') : 'kol';
    const head = `<h2 class="sec-title">🗺️ Zevk Okuması</h2>
      <div class="yol-hero"><div class="yh-top"><div><small>Seviye</small><b>${lv.name}</b></div>${lv.next ? `<small class="meta">sıradaki: ${lv.next[1]}</small>` : '<small class="meta">👑 en üst seviye</small>'}</div>
        <div class="yh-bar"><i style="width:${pct}%"></i></div>
        <small class="meta">${m} dk okundu${lv.next ? ` · ${lv.next[1]} için ${lv.next[0] - m} dk kaldı` : ''}</small>
        <div class="yh-chips"><span class="${S.state === 'done' ? 'ok' : S.state === 'risk' ? 'risk' : ''}">🔥 ${S.n} gece${S.state === 'done' ? ' ✓' : ''}</span>${S.free ? `<span>🌙 ${S.free} izin</span>` : ''}<span>🔑 ${keys}</span><span>🏅 ${medals}</span><span>👩 ${st.met.size}</span><span>🗂️ ${st.cats.size}/${DB.categories.length}</span></div></div>
      ${c ? `<div class="ptabs yol-tabs" role="tablist">${[['bolum', '🗺️', 'Bölüm', c.n], ['kol', '🎒', 'Koleksiyon', ''], ['gid', '📈', 'Gidişat', '']].map(([k, ic, lb, n]) => `<button class="ptab${k === tab ? ' on' : ''}" data-yt="${k}" role="tab"><span class="pt-ic">${ic}</span><b>${lb}</b>${n ? `<small>${n}</small>` : ''}</button>`).join('')}</div>` : ''}`;
    // 🎒 koleksiyon: gelen fotoğraflar + rozetler + albüm
    const got = [...new Set([...LS.get('history', []), ...allStories().map(s => s.id)])].map(byId).filter(s => s && isRead(p, s.id)).flatMap(s => storyPhotos(s).map(r => ({ p: r.p, x: r.x, s })));
    const frames = [...st.met].map(byPid).filter(q => q?.photos?.length).reduce((a, q) => { const al = albumOf(q, p); a[0] += al.filter(x => !x.lock).length; a[1] += al.length; return a; }, [0, 0]);
    const DN = Y.doorsN || {}, dTop = Object.entries(DN).sort((a, b) => b[1] - a[1])[0];
    const BADGES = [['🔥', '7 gece', S.best >= 7], ['🌕', '30 gece', S.best >= 30], ['🏅', 'İlk madalya', medals >= 1], ['🎖️', '5 madalya', medals >= 5], ['📖', '5 bölüm', Y.done.length >= 5], ['📚', '15 bölüm', Y.done.length >= 15],
      ['👩', '25 tanışma', st.met.size >= 25], ['💃', '60 tanışma', st.met.size >= 60], ['🗂️', 'Bütün türler', st.cats.size >= DB.categories.length], ['📸', 'İlk fotoğraf', got.length >= 1], ['📱', '5 fotoğraf', got.length >= 5],
      ['🚪', 'Kapı karakteri', !!dTop && dTop[1] >= 3], ...YOL_LV.slice(1).map(([v, n]) => ['⭐', n, m >= v])];
    const kol = () => `<h2 class="sec-title">📱 Gelen fotoğraflar <small class="meta">${got.length}${frames[1] ? ` · albümlerde ${frames[0]}/${frames[1]} kare açık` : ''}</small></h2>
      ${got.length ? `<div class="yol-photos">${got.map((r, k) => `<div class="yp" data-ph="${k}">${phPanel(r.p, r.x, k, true)}<small>${esc(r.p.name)}</small></div>`).join('')}</div>` : '<p class="meta">Hikâyelerde sana gönderilen fotoğraflar burada birikir. 📱 işaretli görevleri oku.</p>'}
      <h2 class="sec-title">🎨 Temalar <small class="meta">${Object.keys(THEMES).filter(thIsOpen).length}/${Object.keys(THEMES).length}</small></h2>
      <div class="yol-themes">${Object.entries(THEMES).map(([k, [ic, n, req, pv]]) => { const op = thIsOpen(k), on = document.documentElement.dataset.theme === k;
        return `<button class="yth${op ? '' : ' lk'}${on ? ' on' : ''}" data-yth="${k}" style="--pv:${pv}"><i></i><b>${op ? ic : '🔒'} ${esc(n)}</b>${op ? (on ? '<small>✓ kullanılıyor</small>' : '<small>dokun, giy</small>') : `<small>${esc(req)}</small>`}</button>`; }).join('')}</div>
      <h2 class="sec-title">🏆 Rozetler <small class="meta">${BADGES.filter(b => b[2]).length}/${BADGES.length}</small></h2>
      <div class="yol-badges">${BADGES.map(([ic, n, ok]) => `<span class="yb${ok ? ' ok' : ''}"><i>${ok ? ic : '🔒'}</i><small>${esc(n)}</small></span>`).join('')}</div>
      ${yolAlbum(st)}`;
    // 📈 gidişat: son 7 gece, toplamlar, harita
    const RL = LS.get('rlog', {}), DAY = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
    const nights = k => nightOf(Date.now() - k * 864e5), wk = [6, 5, 4, 3, 2, 1, 0].map(k => ({ k: nights(k), v: RL[nights(k)] || 0 }));
    const sumW = wk.reduce((a, d) => a + d.v, 0), sumP = [13, 12, 11, 10, 9, 8, 7].reduce((a, k) => a + (RL[nights(k)] || 0), 0), mx = Math.max(10, ...wk.map(d => d.v));
    const yRead = [...st.used].filter(id => isRead(p, id)).length;
    const gid = () => `<h2 class="sec-title">📈 Son 7 gece <small class="meta">bu hafta ${sumW} dk${sumP ? ` · geçen hafta ${sumP} dk ${sumW >= sumP ? '↑' : '↓'}` : ''}</small></h2>
      <div class="yol-week">${wk.map((d, i) => `<div class="yw${i === 6 ? ' now' : ''}"><small>${d.v || ''}</small><i style="height:${Math.round(d.v / mx * 100)}%"></i><b>${i === 6 ? 'Bu gece' : DAY[new Date(d.k + 'T12:00').getDay()]}</b></div>`).join('')}</div>
      <div class="yol-stats"><div><b>${yRead}</b><small>okunan hikâye</small></div><div><b>${Y.done.length}</b><small>biten bölüm</small></div><div><b>${S.best}</b><small>en iyi seri</small></div><div><b>${got.length}</b><small>gelen foto</small></div></div>
      ${Object.keys(DN).length ? `<div class="night-strip"><span class="meta">Kapı tercihlerin:</span>${DN.hook ? `<span>🪝 ${DN.hook}</span>` : ''}${DN.new ? `<span>🎲 ${DN.new}</span>` : ''}${DN.reply ? `<span>🔑 ${DN.reply}</span>` : ''}</div>` : ''}
      <h2 class="sec-title">🧭 Yolculuk haritası</h2>${map}`;
    const bindYol = () => {
      view.querySelectorAll('[data-yt]').forEach(b => b.onclick = () => { LS.set('yolTab', b.dataset.yt); yolView(); });
      view.querySelectorAll('[data-ph]').forEach(el => el.onclick = () => phOpen(got.map(r => ({ p: r.p, x: r.x })), +el.dataset.ph));
      view.querySelectorAll('[data-yth]').forEach(el => el.onclick = () => {
        const k = el.dataset.yth;
        if (!thIsOpen(k)) return toast(`🔒 ${THEMES[k][1]}: ${THEMES[k][2]}`);
        LS.set('themeAuto', false); LS.set('theme', k); applyTheme(k); toast(`${THEMES[k][0]} ${THEMES[k][1]} giyildi`); yolView();
      });
    };
    if (!c) { view.innerHTML = head + emptyBox('🏁', 'Yolculuk tamamlandı: bütün hikâyeler bölümlere girdi. Yeni hikâye eklenince yeni bölümler açılır.') + kol(); bindYol(); if (allStories().some(s => !st.used.has(s.id))) { Y.cur = yolMake(Y); yolSet(Y); yolView(); } return; }
    if (tab !== 'bolum') { view.innerHTML = head + (tab === 'kol' ? kol() : gid()); bindHookPre(view); bindYol(); scrollTo(0, 0); return; }
    const tasks = c.tasks.map((t, i) => ({ t, i, s: byId(t.id) })).filter(x => x.s);
    const allDone = tasks.every(({ t, i }) => yolDone(c, t, i, p));
    const intro = t => {
      const cards = [];
      if (t.unlock && !Y.acks.includes('c:' + t.unlock)) { const k = catOf(t.unlock); cards.push(`<div class="yol-intro" style="--cc:${catColor(k.id)}"><small>🆕 Yeni tür açıldı</small><b>${k.icon} ${esc(k.name)}</b>${k.desc ? `<p>${esc(k.desc)}</p>` : ''}</div>`); }
      (t.meet || []).filter(x => !Y.acks.includes('p:' + x)).map(byPid).filter(Boolean).forEach(q => cards.push(`<div class="yol-intro">${avatar(q)}<small>👩 Tanışma</small><b>${esc(q.name)}${q.age ? ', ' + q.age : ''}</b>${q.rels[0] ? `<div class="meta">${esc(q.rels[0])}</div>` : ''}${traitChips(q)}${q.look ? `<p>👁️ ${esc(q.look)}</p>` : ''}${q.voice ? `<p>🗣️ ${esc(q.voice)}</p>` : ''}</div>`));
      return cards.join('');
    };
    const row = ({ t, i, s }) => {
      const dn = yolDone(c, t, i, p), [ic, lb] = YOL_T[t.type], hid = t.type === 'surpriz' && !dn && !Y.acks.includes('s:' + t.id);
      const pr = p[s.id] || 0, cc = catOf(s.category);
      return `<div class="yol-task${dn ? ' done' : ''}" style="--cc:${catColor(s.category)}" data-i="${i}">
        <div class="yt-head"><span class="yt-type">${ic} ${lb}</span>${dn ? `<span class="yt-ok">${c.skip === i ? '⏭ atlandı' : isRead(p, s.id) ? '✓ okundu' : ''}</span>` : pr ? `<span class="yt-ok">%${Math.round(pr * 100)}</span>` : ''}</div>
        <b class="yt-title">${hid ? '❓❓❓' : esc(s.title)}</b>
        <div class="meta">${hid ? 'Açınca belli olacak' : `${cc.icon} ${esc(cc.name)} · ${mins(s)} dk${storyPhotos(s).length ? ' · 📱 fotoğraf var' : ''}${isNewS(s) && !dn ? ' · <span class="nb">🆕 yeni geldi</span>' : ''}`}</div>
        ${dn ? '' : `<div class="actions"><button class="btn primary" data-go="${i}">${intro(t) ? '👋 Tanış ve oku' : pr ? '📖 Devam et' : '📖 Oku'}</button>${c.skip == null ? `<button class="btn ghost" data-skip="${i}">⏭ Atla</button>` : ''}</div>`}
        <div class="yt-intro"></div></div>`;
    };
    const D = c.quizOk ? yolDoors(Y, c) : null;
    const door = (k, inner, ok = true, cls = '') => `<button class="door${cls}" data-door="${k}"${ok ? '' : ' disabled'}>${inner}</button>`;
    const ended = c.quizOk ? `<div class="hookbox yol-end"><small>🎬 Bölüm ${c.n} bitti · ${esc(c.title)}</small>
        <p>${c.medal ? '🏅 Ek hedefi tamamladın: madalya kazandın!' : 'Ek hedef bu sefer kaçtı; madalya yok.'}</p>
        <p><b>Bölüm ${c.n + 1} nereden başlasın?</b></p>
        <div class="yol-doors">
          ${door('hook', `<small>🪝 Kancayı takip et</small>${D.hook ? `${avatar(D.hook.q || { name: '?' })}<b>${esc(D.hook.q?.name || byId(D.hook.id).title)}</b>` : `<b>${c.teaser ? esc(c.teaser.who || 'Kanca') : 'Açık kanca yok'}</b>`}${c.teaser ? `<p>“${esc(c.teaser.text)}”</p>` : ''}${!D.hook && c.teaser ? `<span class="meta">${c.teaser.none ? 'Devamı henüz yazılmadı' : 'Devamı zaten yolda'}</span>` : ''}`, !!D.hook)}
          ${door('new', `<small>🎲 Yeni bir yüz</small>${D.new ? `<span class="ava door-blur" style="--h:${hue(D.new.q.name)}">?</span><b>${catOf(byId(D.new.id).category).icon} ${esc(catOf(byId(D.new.id).category).name)}</b><p>${esc(D.new.q.rels[0] || 'Henüz tanışmadın')}</p>${isNewS(byId(D.new.id)) ? '<span class="nb">🆕 yeni geldi</span>' : ''}` : '<b>Tanışmadığın kimse kalmadı</b>'}`, !!D.new)}
          ${D.reply ? door('reply', `<small>🔑 Ona cevap yaz</small>${avatar(D.reply.q)}<b>${esc(D.reply.q.name)}</b><p>📱 Sana bir fotoğraf gönderdi. Cevabın bekleniyor.</p>`, true, ' secret') : ''}
        </div>
        ${c.teaser?.none ? `<div class="actions"><span class="meta">🪝 “${esc(c.teaser.text)}” kancasının devamı henüz yazılmadı.</span>${hookWrite(byId(c.teaser.from), hookOf(byId(c.teaser.from)), '💡 Yazdır')}</div>` : ''}
        <div class="actions"><button class="btn ghost" id="yol-next">▶ Fark etmez, Bölüm ${c.n + 1}'e geç</button></div></div>` : '';
    const dNote = dTop && dTop[1] >= 3 && Object.values(DN).filter(v => v === dTop[1]).length === 1
      ? { hook: `Sen hep kancayı takip ediyorsun 🪝 ×${dTop[1]}`, new: `Sen hep yeni yüzlere açılıyorsun 🎲 ×${dTop[1]}`, reply: `Hiçbir mesajı cevapsız bırakmıyorsun 🔑 ×${dTop[1]}` }[dTop[0]] : '';
    const B = YOL_BONUS[c.bonus], bOk = B && B[2](c) && (c.bonus !== 'noskip' || allDone);
    const nx0 = tasks.find(({ t, i }) => !yolDone(c, t, i, p)), nxHid = nx0 && nx0.t.type === 'surpriz' && !Y.acks.includes('s:' + nx0.t.id);
    const seg = `<div class="yol-seg">${tasks.map(({ t, i, s }) => `<i class="${yolDone(c, t, i, p) ? 'ok' : nx0?.i === i ? 'now' : ''}" style="--cc:${catColor(s.category)}" title="${esc(YOL_T[t.type][1])}"></i>`).join('')}</div>`;
    const nextBox = nx0 ? `<div class="yol-next" style="--cc:${catColor(nx0.s.category)}"><div class="cover">${nxHid ? '' : coverSvg(nx0.s)}</div>
        <div class="yn-txt"><small>▶ Sıradaki görev · ${YOL_T[nx0.t.type].join(' ')}</small><b>${nxHid ? '❓❓❓' : esc(nx0.s.title)}</b><span class="meta">⏱ ${mins(nx0.s)} dk${p[nx0.s.id] ? ` · %${Math.round(p[nx0.s.id] * 100)} okundu` : ''}${storyPhotos(nx0.s).length && !nxHid ? ' · 📱' : ''}</span></div>
        <button class="btn primary" data-jump="${nx0.i}">${p[nx0.s.id] ? '📖 Devam' : '📖 Oku'}</button></div>` : '';
    view.innerHTML = head + seg + nextBox + `<div class="yol-chap">
        <small>Bölüm ${c.n} · ${tasks.filter(({ t, i }) => yolDone(c, t, i, p)).length}/${tasks.length} görev</small>
        <h2>${esc(c.title)}</h2>
        ${msg ? `<p class="meta pre-note">${msg}</p>` : ''}
        ${dNote ? `<p class="meta yol-trait">${esc(dNote)}</p>` : ''}
        <div class="yol-mission"><b>🎯 Misyon</b><p class="ym-open">${esc(c.mission.open)}</p><ul>${c.mission.lines.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
        ${B ? `<div class="yol-bonus${bOk ? ' ok' : ''}">🏅 Ek hedef: ${B[0]} ${esc(B[1])} <b>${bOk ? '✓' : '…'}</b></div>` : ''}
      </div>
      <div class="yol-tasks">${tasks.map(row).join('')}</div>
      ${allDone && !c.quizOk ? '<div id="yol-quiz"></div>' : ended}`;
    bindHookPre(view); bindYol();
    view.querySelectorAll('[data-jump]').forEach(b => b.onclick = () => {
      const r = view.querySelector(`.yol-task[data-i="${b.dataset.jump}"]`), g = r?.querySelector('[data-go]');
      if (g) { g.click(); r.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    });
    view.querySelectorAll('[data-go]').forEach(b => b.onclick = () => {
      const { t, s } = tasks.find(x => x.i === +b.dataset.go), box = b.closest('.yol-task').querySelector('.yt-intro'), h = intro(t);
      const go = () => {
        const Z = yolGet();
        Z.acks = [...new Set([...Z.acks, ...(t.unlock ? ['c:' + t.unlock] : []), ...(t.meet || []).map(x => 'p:' + x), 's:' + t.id])];
        yolSet(Z); location.hash = '#/s/' + encodeURIComponent(s.id);
      };
      if (!h) return go();
      box.innerHTML = h + '<div class="actions"><button class="btn primary">✓ Tanıştım, hikâyeye geç →</button></div>';
      box.querySelector('button').onclick = go;
      b.closest('.actions').remove();
    });
    view.querySelectorAll('[data-skip]').forEach(b => b.onclick = () => {
      if (!confirm('Bu görev atlansın mı? Her bölümde yalnızca bir atlama hakkın var.')) return;
      const Z = yolGet(); Z.cur.skip = +b.dataset.skip; yolSet(Z); yolView();
    });
    const nx = $('#yol-next');
    const nextCh = k => {
      const Z = yolGet();
      if (k && D?.[k]) { Z.cur.door = { k, id: D[k].id }; Z.doorsN = { ...(Z.doorsN || {}), [k]: ((Z.doorsN || {})[k] || 0) + 1 }; }
      Z.done.push(Z.cur); Z.cur = yolMake(Z); yolSet(Z);
      yolView(Z.cur ? `Bölüm ${Z.cur.n} açıldı.${k ? ' ' + { hook: '🪝 Kancanın peşindesin.', new: '🎲 Yeni bir yüz seni bekliyor.', reply: '🔑 Cevabın ilk görevde.' }[k] : ''}` : ''); scrollTo(0, 0);
    };
    if (nx) nx.onclick = () => nextCh('');
    view.querySelectorAll('[data-door]').forEach(b => b.onclick = () => nextCh(b.dataset.door));
    if (allDone && !c.quizOk) {
      const Q = yolQuiz(c, st.met), el = $('#yol-quiz'), ans = [];
      const pass = () => { const Z = yolGet(); Z.cur.quizOk = true; Z.cur.medal = !!YOL_BONUS[Z.cur.bonus]?.[2](Z.cur); Z.cur.teaser = yolTeaser(Z.cur, yolState(Z).used); yolSet(Z); yolView(); };
      if (!Q.length) { pass(); return; }
      el.innerHTML = `<div class="hookbox yol-quiz"><small>❓ Bölüm sonu · Kim bu?</small><p>Tarife bakıp doğru kişiyi seç. En az 2 doğru gerekli.</p>
        ${Q.map((q, k) => `<div class="yq" data-q="${k}"><p class="yq-clue">“${esc(q.clue)}”</p><div class="catstrip">${q.opts.map(o => `<button class="chip" data-a="${esc(o)}">${esc(o)}</button>`).join('')}</div></div>`).join('')}
        <div class="actions" id="yq-res"></div></div>`;
      el.querySelectorAll('.yq').forEach(d => d.onclick = e => {
        const b = e.target.closest('[data-a]'), k = +d.dataset.q;
        if (!b || ans[k] != null) return;
        ans[k] = b.dataset.a === Q[k].name;
        d.querySelectorAll('[data-a]').forEach(x => { x.disabled = true; if (x.dataset.a === Q[k].name) x.classList.add('on'); else if (x === b) x.classList.add('bad'); });
        if (ans.filter(x => x != null).length < Q.length) return;
        const ok = ans.filter(Boolean).length, res = $('#yq-res');
        res.innerHTML = ok >= 2 ? `<span class="meta">✓ ${ok}/${Q.length} doğru!</span><button class="btn primary">🏅 Bölümü kapat</button>` : `<span class="meta">${ok}/${Q.length} doğru.</span><button class="btn">↺ Yeniden dene</button>`;
        res.querySelector('button').onclick = ok >= 2 ? pass : () => yolView();
      });
    }
    if (!msg) scrollTo(0, 0);
  }
  function yolAlbum(st) {
    const p = progress(), pp = [...people()].filter(q => q.stories.length).sort((a, b) => st.met.has(b.id) - st.met.has(a.id) || b.stories.length - a.stories.length);
    const lvl = q => { const r = q.stories.filter(s => isRead(p, s.id)).length; return r === q.stories.length && r ? '💎 sırdaş' : r >= 3 ? '💗 yakın' : '🤝 tanıştın'; };
    return `<h2 class="sec-title">👩 Karakter albümü <small class="meta">${st.met.size}/${pp.length}</small></h2>
      <div class="yol-album">${pp.filter(q => st.met.has(q.id)).map(q => `<a class="ya" href="#/p/${encodeURIComponent(q.id)}">${avatar(q)}<b>${esc(q.name)}</b><small>${lvl(q)}</small></a>`).join('')}
        ${pp.length > st.met.size ? `<span class="ya sil"><span class="ava">?</span><b>+${pp.length - st.met.size}</b><small>🔒 tanışılmadı</small></span>` : ''}</div>
      <h2 class="sec-title">🗂️ Tür koleksiyonu <small class="meta">${st.cats.size}/${DB.categories.length}</small></h2>
      <div class="catstrip">${DB.categories.map(k => st.cats.has(k.id) ? `<span class="chip on cc" style="--cc:${catColor(k.id)}">${k.icon} ${esc(k.name)}</span>` : '<span class="chip yl">🔒 ???</span>').join('')}</div>`;
  }

  // --- 🔮 ne okusam? soru sor, cevaplara göre öner ---
  const REC_LEN = { k: ['⚡ Kısa', '≤ 8 dk', m => m <= 8], o: ['☕ Orta', '8–20 dk', m => m > 8 && m <= 20], u: ['🌙 Uzun', '20 dk +', m => m > 20] };
  const REC_READ = { new: ['🆕 Hiç okumadıklarım'], half: ['📌 Yarım kalanlar'], again: ['❤️ Sevdiklerimi tekrar'], all: ['📚 Fark etmez'] };
  const REC_SER = { one: ['📄 Tek hikâye'], ser: ['📚 Seri olsun'], any: ['🤷 Fark etmez'] };
  let recStep = 0;
  function recView(showRes) {
    renderCats(false);
    const A = { len: [], cats: [], want: [], skip: [], who: [], read: 'new', ser: 'any', ...LS.get('rec', {}) };
    const save = () => LS.set('rec', A);
    const all = allStories(), p = progress(), r = ratings();
    const tc = {};
    all.forEach(s => (s.tags || []).forEach(t => tc[t] = (tc[t] || 0) + 1));
    const tags = Object.entries(tc).sort((a, b) => b[1] - a[1]).slice(0, 40).map(x => x[0]);
    const ps = [...people()].filter(q => q.stories.length > 1).sort((a, b) => b.stories.length - a.stories.length).slice(0, 36);
    const multi = (k, items) => `<div class="catstrip rec-opts">${items.map(([v, l, n]) => `<button class="chip${A[k].includes(v) ? ' on' : ''}" data-k="${k}" data-v="${esc(v)}">${l}${n ? ` <small>${n}</small>` : ''}</button>`).join('')}</div>`;
    const single = (k, map) => `<div class="catstrip rec-opts">${Object.entries(map).map(([v, [l, sub]]) => `<button class="chip${A[k] === v ? ' on' : ''}" data-one="${k}" data-v="${v}">${l}${sub ? ` <small>${sub}</small>` : ''}</button>`).join('')}</div>`;
    const STEPS = [
      ['⏱️ Ne kadar vaktin var?', 'Birden çok seçebilirsin; boş bırakırsan fark etmez.', () => multi('len', Object.entries(REC_LEN).map(([v, [l, sub]]) => [v, l, sub]))],
      ['🗂️ Hangi türlerden olsun?', 'Seçersen yalnızca bu türlerden önerilir.', () => multi('cats', DB.categories.map(c => [c.id, c.icon + ' ' + esc(c.name), all.filter(s => s.category === c.id).length]).filter(x => x[2]))],
      ['🏷️ Neler olsun?', 'Seçtiğin her etiket hikâyeyi öne çıkarır.', () => multi('want', tags.map(t => [t, '#' + esc(t), tc[t]]))],
      ['🚫 Neler olmasın?', 'Bu etiketlerden biri olan hikâyeler hiç önerilmez.', () => multi('skip', tags.map(t => [t, '#' + esc(t), tc[t]]))],
      ['👩 Kimi okumak istersin?', 'Seçtiğin kadınların hikâyeleri öne çıkar.', () => multi('who', ps.map(q => [q.id, esc(q.name) + (q.age ? ', ' + q.age : ''), q.stories.length]))],
      ['📖 Nasıl bir okuma?', '', () => single('read', REC_READ) + '<h3 class="rec-sub">Seri</h3>' + single('ser', REC_SER)]
    ];
    const taste = {};
    all.filter(s => (r[s.id] || 0) >= 4 || favs().includes(s.id)).forEach(s => (s.tags || []).forEach(t => taste[t] = (taste[t] || 0) + 1));
    const results = () => {
      const who = new Set(A.who), skip = new Set(A.skip);
      return all.map(s => {
        const st = s.tags || [], m = mins(s), pr = p[s.id] || 0, why = [];
        if (A.cats.length && !A.cats.includes(s.category)) return null;
        if (st.some(t => skip.has(t))) return null;
        if (A.read === 'new' && pr > 0) return null;
        if (A.read === 'half' && !(pr > 0 && pr < 0.98)) return null;
        if (A.read === 'again' && !((r[s.id] || 0) >= 4 || favs().includes(s.id))) return null;
        let sc = Math.random() * 0.6;
        const hit = st.filter(t => A.want.includes(t));
        if (hit.length) { sc += hit.length * 3; why.push(hit.map(t => '#' + t).join(' ')); }
        const ws = peopleOf(s).filter(q => who.has(q.id));
        if (ws.length) { sc += ws.length * 4; why.push('👩 ' + ws.map(q => q.name).join(', ')); }
        const lenOk = !A.len.length || A.len.some(k => REC_LEN[k][2](m));
        if (A.len.length) { if (lenOk) { sc += 2; why.push('⏱️ ' + m + ' dk'); } else sc -= 1.5; }
        const full = (!A.want.length || hit.length > 0) && (!A.who.length || ws.length > 0) && lenOk && (A.ser !== 'ser' || !!s.series);
        if (A.ser === 'ser') { if (s.series) { sc += 1.5; why.push('📚 ' + s.series); } else sc -= 1; }
        if (A.ser === 'one' && s.series) sc -= 1;
        const tt = st.reduce((n, t) => n + (taste[t] ? 1 : 0), 0);
        if (tt) { sc += Math.min(2, tt * 0.5); if (tt >= 2) why.push('💗 zevkine yakın'); }
        if (r[s.id]) sc += r[s.id] * 0.3;
        return { s, sc, why, full };
      }).filter(Boolean).sort((a, b) => b.sc - a.sc);
    };
    const summary = () => [
      A.len.map(k => REC_LEN[k][0]).join(' / '),
      A.cats.map(id => catOf(id).icon + ' ' + catOf(id).name).join(', '),
      A.want.length && A.want.map(t => '#' + t).join(' '),
      A.skip.length && '🚫 ' + A.skip.map(t => '#' + t).join(' '),
      A.who.length && '👩 ' + A.who.map(id => (people().find(q => q.id === id) || { name: id }).name).join(', '),
      REC_READ[A.read][0], A.ser !== 'any' && REC_SER[A.ser][0]
    ].filter(Boolean).map(x => `<span class="tag">${esc(x)}</span>`).join('');

    const draw = () => {
      if (showRes) {
        const list = results(), top = list.slice(0, 12), good = list.filter(x => x.full).length;
        const cards = top.map(({ s, why }) => card(s, p, r).replace('<div class="body">', `<div class="body">${why.length ? `<div class="meta why">✨ ${esc(why.join(' · '))}</div>` : ''}`)).join('');
        view.innerHTML = `<h2 class="sec-title">🔮 Sana önerilenler <small class="meta">(${list.length} uygun)</small></h2>
          <div class="tags rec-sum">${summary()}</div>
          <div class="actions"><button class="btn" id="rec-edit">✏️ Cevapları değiştir</button><button class="btn" id="rec-more">🔀 Başka öneriler</button>${top.length ? '<button class="btn primary" id="rec-luck">🎲 Şansıma biri</button>' : ''}<button class="btn ghost" id="rec-reset">↺ Baştan</button></div>
          ${good < 4 ? `<div class="hookbox rec-gap"><small>💡 Aradığın tam olarak yok</small><p>${good ? `Cevaplarına tam uyan yalnızca ${good} hikâye var.` : 'Cevaplarına tam uyan hikâye yok.'} Bu isteği yeni bir hikâyeye çevir.</p><div class="actions"><a class="btn primary" href="#/idea" id="rec-write">💡 Bunu yazdır</a></div></div>` : ''}
          ${top.length ? `<div class="grid${LS.get('layout', 'grid') === 'list' ? ' list' : ''}">${cards}</div>` : emptyBox('🔍', 'Bu cevaplara uyan hikâye yok. Türleri ya da "Nasıl bir okuma?" seçimini gevşet.')}
          ${good >= 4 ? '<div class="actions center"><a class="btn" href="#/idea" id="rec-write">💡 Bu isteği yeni hikâye olarak yazdır</a></div>' : ''}`;
        $('#rec-write').onclick = () => {
          const wish = [A.want.length && A.want.map(t => '#' + t).join(' '), A.who.length && A.who.map(id => (people().find(q => q.id === id) || { name: id }).name).join(', ') + ' ile'].filter(Boolean).join(', ');
          LS.set('ideaPre', { rec: true, p1: A.who[0] || '', p2: A.who[1] || '', cat: A.cats[0] || '', len: A.len[0] || '', tags: A.want.join(', '),
            hook: [wish && 'Okumak istediğim: ' + wish, A.cats.length > 1 && 'Türler: ' + A.cats.map(id => catOf(id).name).join(' / '), A.skip.length && 'Olmasın: ' + A.skip.map(t => '#' + t).join(' ')].filter(Boolean).join('. ') });
        };
        $('#rec-edit').onclick = () => { showRes = false; recStep = 0; draw(); };
        $('#rec-more').onclick = draw;
        if (top.length) $('#rec-luck').onclick = () => { location.hash = '#/s/' + encodeURIComponent(top[Math.floor(Math.random() * Math.min(5, top.length))].s.id); };
        $('#rec-reset').onclick = () => { localStorage.removeItem('ch.rec'); recStep = 0; recView(false); };
        return;
      }
      const [q, hint, body] = STEPS[recStep], last = recStep === STEPS.length - 1;
      view.innerHTML = `<h2 class="sec-title">🔮 Ne okusam?</h2>
        <div class="rec-dots">${STEPS.map((_, i) => `<i class="${i === recStep ? 'on' : i < recStep ? 'done' : ''}"></i>`).join('')}</div>
        <div class="panel rec-q"><h3>${q}</h3>${hint ? `<p class="meta">${hint}</p>` : ''}${body()}</div>
        <div class="actions">${recStep ? '<button class="btn" id="rec-back">← Geri</button>' : ''}
          ${last ? '' : '<button class="btn ghost" id="rec-skip">Atla</button>'}
          <button class="btn primary" id="rec-next">${last ? '🔮 Önerileri göster' : 'İleri →'}</button>
          <small class="meta">${recStep + 1}/${STEPS.length} · şu an ${results().length} uygun hikâye</small></div>`;
      view.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
        const k = b.dataset.k, v = b.dataset.v, i = A[k].indexOf(v);
        i < 0 ? A[k].push(v) : A[k].splice(i, 1);
        if (k === 'want') A.skip = A.skip.filter(t => t !== v);
        if (k === 'skip') A.want = A.want.filter(t => t !== v);
        save(); draw();
      });
      view.querySelectorAll('[data-one]').forEach(b => b.onclick = () => { A[b.dataset.one] = b.dataset.v; save(); draw(); });
      if (recStep) $('#rec-back').onclick = () => { recStep--; draw(); };
      if (!last) $('#rec-skip').onclick = () => { const k = ['len', 'cats', 'want', 'skip', 'who'][recStep]; A[k] = []; save(); recStep++; draw(); };
      $('#rec-next').onclick = () => { if (last) { showRes = true; recStep = 0; } else recStep++; draw(); scrollTo(0, 0); };
    };
    draw();
    scrollTo(0, 0);
  }

  // --- 🩺 sağlık raporu: neyi yazmalıyım? ---
  let tagDict = null;
  const parseDict = md => {
    const sec = (md.split('## Etiket sözlüğü')[1] || '').split('\n## ')[0], set = new Set();
    sec.split('\n').filter(l => l.startsWith('**')).forEach(l => l.replace(/\*\*[^*]+\*\*/g, '|').replace(/\([^)]*\)/g, '').split(/[|,·]/)
      .forEach(x => { x = x.replace(/\.\s.*$/, '').replace(/^[^:]*:/, '').trim(); if (x && x.length < 30) set.add(x); }));
    return set;
  };
  function healthView() {
    renderCats(false);
    if (tagDict === null) {
      tagDict = undefined;
      fetch('YAZIM-KURALLARI.md').then(r => r.ok ? r.text() : '').then(md => { tagDict = parseDict(md); }).catch(() => { tagDict = new Set(); })
        .finally(() => { if (location.hash.startsWith('#/health')) healthView(); });
    }
    const all = allStories(), ps = people(), now = Date.now();
    const cnt = {}, last = {}, tags = {};
    all.forEach(s => {
      cnt[s.category] = (cnt[s.category] || 0) + 1;
      if (String(s.date || '') > (last[s.category] || '')) last[s.category] = String(s.date || '');
      (s.tags || []).forEach(t => { const o = tags[t] ??= { n: 0, cats: new Set() }; o.n++; o.cats.add(s.category); });
    });
    const ago = d => d ? Math.max(0, Math.round((now - Date.parse(d)) / 864e5)) + ' gün önce' : 'hiç';
    const hb = (label, n, max) => `<div class="hbar"><span>${label}</span><div><i style="width:${n / Math.max(1, max) * 100}%"></i></div><b>${n}</b></div>`;
    const tile = (v, l) => `<div class="stat"><b>${v}</b><small>${l}</small></div>`;
    const plink = p => `<a class="tag trait" href="#/p/${encodeURIComponent(p.id)}">${esc(p.name)}${p.age ? ', ' + p.age : ''}</a>`;
    const catLink = c => `<a href="#/" data-go-cat="${esc(c.id)}">${c.icon} ${esc(c.name)}</a>`;
    const maxC = Math.max(1, ...Object.values(cnt));
    const catsAsc = DB.categories.map(c => [c, cnt[c.id] || 0]).sort((a, b) => a[1] - b[1]);
    const stale = DB.categories.map(c => [c, last[c.id] || '']).sort((a, b) => a[1].localeCompare(b[1])).slice(0, 8);
    const one = ps.filter(p => p.stories.length === 1).sort((a, b) => String(b.stories[0].date || '').localeCompare(String(a.stories[0].date || '')));
    const noProf = ps.filter(p => !DB.profiles.some(q => q.id === p.id));
    const noStory = DB.profiles.filter(q => !ps.some(p => p.id === q.id));
    const hooks = ps.filter(p => p.ledger?.sonraki);
    const lands = DB.countries.map(c => {
      const inC = all.filter(s => s.country === c.id);
      return hb(`<a href="#/c/${encodeURIComponent(c.id)}">${c.emoji || '🌍'} ${esc(c.name)}</a>`, inC.length, maxC) +
        (c.cities || []).map(x => hb(`&nbsp;&nbsp;📍 ${esc(x.name)}`, inC.filter(s => s.city === x.id).length, maxC)).join('');
    }).join('');
    const placeIds = new Set(all.map(s => s.id));
    const places = DB.places.map(m => [m, (m.stories || []).filter(x => placeIds.has(x)).length]).sort((a, b) => a[1] - b[1])
      .map(([m, n]) => hb(`<a href="#/m/${encodeURIComponent(m.id)}">${m.icon || '📍'} ${esc(m.name)}</a>`, n, maxC)).join('');
    const onceT = Object.keys(tags).filter(t => tags[t].n === 1).sort((a, b) => a.localeCompare(b, 'tr'));
    const dict = tagDict instanceof Set && tagDict.size ? tagDict : null;
    const unused = dict ? [...dict].filter(t => !tags[t]).sort((a, b) => a.localeCompare(b, 'tr')) : [];
    const offDict = dict ? Object.keys(tags).filter(t => !dict.has(t) && ![...tags[t].cats].every(c => c === 'deephug')).sort((a, b) => tags[b].n - tags[a].n) : [];
    const chips = (list, click) => list.length ? `<div class="tags">${list.map(t => `<span class="tag"${click ? ` data-tag="${esc(t)}"` : ''}>#${esc(t)}${tags[t] ? ` <small>${tags[t].n}</small>` : ''}</span>`).join('')}</div>` : '<p class="meta">Yok.</p>';
    view.innerHTML = `<div class="health"><h2 class="sec-title">🩺 Sağlık raporu</h2>
      <p class="meta">Neyi yazmalıyım? Az hikâyesi olan, uzun süredir dokunulmamış ya da yarım kalmış yerler.</p>
      <div class="stat-tiles">
        ${tile(all.length, 'hikâye')}${tile(DB.categories.length, 'kategori')}${tile(ps.length, 'kişi')}
        ${tile(one.length, 'tek hikâyeli kişi')}${tile(hooks.length, 'açık kanca')}${tile(dict ? unused.length : '…', 'kullanılmamış etiket')}
      </div>
      <h2 class="sec-title">🪝 Açık kancalar (${hooks.length})</h2>
      ${hooks.length ? `<ul class="hooks">${hooks.map(p => `<li>${plink(p)} ${esc(p.ledger.sonraki)} <a class="btn" href="#/idea/${encodeURIComponent(p.id)}">💡</a></li>`).join('')}</ul>` : emptyBox('🪝', 'Profillerde "ledger.sonraki" yok.')}
      <h2 class="sec-title">🗂️ Kategoriler · en azdan çoğa</h2>${catsAsc.map(([c, n]) => hb(catLink(c), n, maxC)).join('')}
      <h2 class="sec-title">⏳ En uzun süredir yazılmayanlar</h2>
      <div class="rows">${stale.map(([c, d]) => `<div class="row"><span>${catLink(c)}</span><div>${d ? esc(d) + ' · ' + ago(d) : 'hiç'} · ${cnt[c.id] || 0} hikâye</div></div>`).join('')}</div>
      ${lands ? `<h2 class="sec-title">🌍 Ülkeler ve şehirler</h2>${lands}` : ''}
      ${places ? `<h2 class="sec-title">📍 Mekânlar</h2>${places}` : ''}
      <h2 class="sec-title">👩 Tek hikâyesi olan kişiler (${one.length})</h2>
      ${one.length ? `<div class="tags">${one.map(plink).join('')}</div>` : '<p class="meta">Yok.</p>'}
      <h2 class="sec-title">🪪 Profili olmayan kişiler (${noProf.length})</h2>
      ${noProf.length ? `<div class="tags">${noProf.map(plink).join('')}</div>` : '<p class="meta">Herkesin profili var.</p>'}
      ${noStory.length ? `<h2 class="sec-title">📭 Profili var, hikâyesi yok (${noStory.length})</h2><div class="tags">${noStory.map(q => `<span class="tag trait">${esc(q.name)}${q.age ? ', ' + q.age : ''}</span>`).join('')}</div>` : ''}
      <h2 class="sec-title">🏷️ Hiç kullanılmamış etiketler (${dict ? unused.length : '…'})</h2>
      ${dict ? chips(unused) : `<p class="meta">${tagDict === undefined ? 'Etiket sözlüğü yükleniyor…' : 'YAZIM-KURALLARI.md okunamadı.'}</p>`}
      <h2 class="sec-title">1️⃣ Bir kez kullanılan etiketler (${onceT.length})</h2>${chips(onceT, true)}
      ${offDict.length ? `<h2 class="sec-title">❓ Sözlükte olmayan etiketler (${offDict.length})</h2><p class="meta">DeepHugging'in İngilizce sarılma adları hariç.</p>${chips(offDict, true)}` : ''}
    </div>`;
    view.querySelectorAll('[data-go-cat]').forEach(a => a.onclick = () => { cat = a.dataset.goCat; showAll = true; });
  }

  function listView(ids, title, empty, icon) {
    renderCats(false);
    const list = ids.map(byId).filter(Boolean);
    view.innerHTML = `<h2 class="sec-title">${title}</h2>${grid(list, empty, icon)}`;
  }

  // Kitaplığım: favoriler, geçmiş, listeler, alıntılar tek sekmede
  const libTabs = on => `<div class="catstrip libtabs">${[['favs', '🧡 Favoriler'], ['history', '🕘 Geçmiş'], ['lists', '📚 Listelerim'], ['quotes', '💬 Alıntılar']]
    .map(([k, n]) => `<a class="chip${k === on ? ' on' : ''}" href="#/${k}">${n}</a>`).join('')}</div>`;
  function favsView() {
    renderCats(false);
    const R = ratings();
    const list = favs().map(byId).filter(Boolean);
    const top = sortList(allStories().filter(s => R[s.id]), 'rating', R);
    view.innerHTML = libTabs('favs') + `<h2 class="sec-title">🧡 Favoriler</h2>${grid(list, 'Favori hikâyen yok. Bir hikâyede “🤍 Favorilere ekle”ye dokun.', '🧡')}` +
      `<h2 class="sec-title">⭐ En sevdiklerim</h2>${grid(top, 'Bir hikâyeye yıldız verince burada sıralanır.', '⭐')}`;
  }

  function listsView() {
    renderCats(false);
    const L = LS.get('lists', []);
    view.innerHTML = libTabs('lists') + `<h2 class="sec-title">📚 Listelerim</h2>
      <div class="row2"><input id="newlist" placeholder="Yeni liste adı (ör. Bu hafta)"><button class="btn primary" id="mklist">＋ Oluştur</button></div>
      ${L.length ? `<div class="menu">${L.map(l => `<a class="menu-item" href="#/l/${encodeURIComponent(l.id)}"><span>📚</span><b>${esc(l.name)}</b><small>${l.ids.length} hikâye</small></a>`).join('')}</div>` : emptyBox('📚', 'Henüz liste yok. Yukarıdan bir tane oluştur.')}`;
    $('#mklist').onclick = () => {
      const n = $('#newlist').value.trim();
      if (!n) return;
      L.push({ id: 'l' + Date.now().toString(36), name: n, ids: [] });
      LS.set('lists', L); listsView();
    };
  }

  function listDetail(id) {
    renderCats(false);
    const L = LS.get('lists', []), l = L.find(x => x.id === id);
    if (!l) { view.innerHTML = emptyBox('🤷', 'Liste bulunamadı.'); return; }
    view.innerHTML = `<h2 class="sec-title">📚 ${esc(l.name)} <small class="meta">(${l.ids.length})</small>
      <button class="btn" id="ldel">🗑️ Sil</button><button class="btn" id="lren">✏️ Ad</button></h2>
      ${grid(l.ids.map(byId).filter(Boolean), 'Bu liste boş. Bir hikâyede “📚 Listeye ekle”ye dokun.', '📚')}`;
    $('#lren').onclick = () => {
      const n = prompt('Listenin yeni adı:', l.name);
      if (!n?.trim()) return;
      l.name = n.trim(); LS.set('lists', L); listDetail(id);
    };
    $('#ldel').onclick = () => {
      if (!confirm(`“${l.name}” listesi silinsin mi? (Hikâyeler silinmez.)`)) return;
      LS.set('lists', L.filter(x => x.id !== id));
      location.hash = '#/lists';
    };
  }

  function quotesView() {
    renderCats(false);
    const Q = LS.get('quotes', []), N = LS.get('notes', {});
    const link = id => `<a href="#/s/${encodeURIComponent(id)}">${esc(byId(id)?.title || id)}</a>`;
    const notes = Object.entries(N);
    view.innerHTML = libTabs('quotes') + `<h2 class="sec-title">💬 Alıntılarım (${Q.length})</h2>` +
      (Q.length ? Q.map((q, i) => `<blockquote class="quote">${esc(q.text)}<footer>— ${link(q.id)} · ${esc(q.date)}<button class="icon-btn" data-delq="${i}" title="Sil">✕</button></footer></blockquote>`).join('')
        : emptyBox('💬', 'Okurken bir parçayı seç, “💬 Alıntıla”ya dokun.')) +
      `<h2 class="sec-title">📝 Notlarım (${notes.length})</h2>` +
      (notes.length ? notes.map(([id, t]) => `<blockquote class="quote note-q">${esc(t)}<footer>— ${link(id)}</footer></blockquote>`).join('')
        : emptyBox('📝', 'Hikâyelerin altındaki “📝 Notum” alanına yazdıkların burada görünür.'));
    view.querySelectorAll('[data-delq]').forEach(b => b.onclick = () => {
      const Q = LS.get('quotes', []);
      Q.splice(+b.dataset.delq, 1); LS.set('quotes', Q); quotesView();
    });
  }

  function statsView() {
    renderCats(false);
    const p = progress(), R = ratings(), all = allStories();
    const started = all.filter(s => p[s.id] > 0), read = started.filter(s => isRead(p, s.id));
    const wr = Math.round(started.reduce((a, s) => a + words(s) * Math.min(1, p[s.id]), 0));
    const rv = Object.values(R);
    const tile = (v, l) => `<div class="stat"><b>${v}</b><small>${l}</small></div>`;
    const bars = pairs => {
      const max = Math.max(1, ...pairs.map(x => x[1]));
      return pairs.map(([l, n]) => `<div class="hbar"><span>${l}</span><div><i style="width:${n / max * 100}%"></i></div><b>${n}</b></div>`).join('') || emptyBox('📊', 'Okudukça burası dolacak.');
    };
    const top = obj => Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, 10);
    const cc = {}, tc = {};
    started.forEach(s => { cc[s.category] = (cc[s.category] || 0) + 1; (s.tags || []).forEach(t => tc[t] = (tc[t] || 0) + 1); });
    const ids = new Set(started.map(s => s.id));
    const per = people().map(x => [x, x.stories.filter(s => ids.has(s.id)).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 10)
      .map(([x, n]) => [`<a href="#/p/${encodeURIComponent(x.id)}">${esc(x.name)}${x.age ? ', ' + x.age : ''}</a>`, n]);
    view.innerHTML = `<h2 class="sec-title">📊 İstatistikler</h2>
      <div class="stat-tiles">
        ${tile(`${read.length}/${all.length}`, 'okunan hikâye')}
        ${tile(started.length - read.length, 'yarım kalan')}
        ${tile(wr.toLocaleString('tr'), 'okunan kelime')}
        ${tile('~' + (Math.round(wr / 200 / 6) / 10).toLocaleString('tr') + ' sa', 'okuma süresi')}
        ${tile('%' + Math.round(read.length / Math.max(1, all.length) * 100), 'kütüphane bitti')}
        ${tile(favs().length, 'favori')}
        ${tile(rv.length ? (rv.reduce((a, b) => a + b, 0) / rv.length).toFixed(1) + ' ⭐' : '—', rv.length + ' puan')}
        ${tile(LS.get('quotes', []).length, 'alıntı')}
      </div>
      <h2 class="sec-title">🗂️ En çok okuduğun kategoriler</h2>${bars(top(cc).map(([c, n]) => [catOf(c).icon + ' ' + esc(catOf(c).name), n]))}
      <h2 class="sec-title">👩 En çok okuduğun kişiler</h2>${bars(per)}
      <h2 class="sec-title">🏷️ En çok okuduğun etiketler</h2>${bars(top(tc).map(([t, n]) => ['#' + esc(t), n]))}`;
  }

  // --- yedek: tüm ch.* verisi (PIN hariç) ---
  function backupOut() {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k.startsWith('ch.') || k === 'ch.pin' || k === 'ch.adult') continue;
      try { data[k.slice(3)] = JSON.parse(localStorage.getItem(k)); } catch { }
    }
    download(`carmenhub-yedek-${new Date().toISOString().slice(0, 10)}.json`, { app: 'carmenhub', version: 1, date: new Date().toISOString(), data });
  }
  async function backupIn(file) {
    let d;
    try { d = JSON.parse(await file.text()); } catch (e) { alert('Dosya okunamadı: ' + e.message); return; }
    if (d?.app !== 'carmenhub' || !d.data) { alert('Bu bir CarmenHub yedeği değil.'); return; }
    const n = (d.data.imported || []).length;
    if (!confirm(`${String(d.date).slice(0, 10)} tarihli yedek geri yüklensin mi?\n${n} içe aktarılmış hikâye, favoriler, ilerleme, puanlar, notlar ve listeler şimdikilerin yerine geçer.`)) return;
    Object.entries(d.data).forEach(([k, v]) => { if (k !== 'pin' && k !== 'adult') LS.set(k, v); });
    invalidate(); applyTheme(LS.get('theme', 'dark')); applyReader();
    toast('💾 Yedek geri yüklendi');
    route();
  }

  function moreView() {
    renderCats(false);
    const pin = LS.get('pin', ''), after = LS.get('lockAfter', 30);
    const item = (href, ic, name, sub) => `<a class="menu-item" href="${href}"><span>${ic}</span><b>${name}</b><small>${sub}</small></a>`;
    view.innerHTML = `<h2 class="sec-title">☰ Daha fazla</h2>
      <div class="menu">
        ${item('#/yol', '🗺️', 'Zevk Okuması', 'Bölüm bölüm görevler, karakter albümü')}
        ${item('#/rec', '🔮', 'Ne okusam?', 'Birkaç soru, sana uygun öneriler')}
        ${item('#/stats', '📊', 'İstatistikler', 'Okuma özetin')}
        ${item('#/idea', '💡', 'Fikir kutusu', 'Yeni hikâye için istem hazırla')}
        ${item('#/hooks', '🪝', 'Kancalar', 'Açık kalanlar ve devamları')}
        ${item('#/health', '🩺', 'Sağlık raporu', 'Neyi yazmalıyım?')}
        ${item('#/import', '📥', 'İçe aktar', 'JSON ile hikâye ekle')}
      </div>
      <h2 class="sec-title">Aa Okuma ayarları</h2><div id="rs-box"></div>
      <h2 class="sec-title">🔒 Gizlilik</h2>
      <div class="panel">
        ${pin ? `<p>PIN kilidi açık.</p><div class="actions"><button class="btn" id="pin-set">🔑 PIN'i değiştir</button><button class="btn" id="pin-off">Kilidi kaldır</button></div>`
        : `<p class="meta">PIN koyarsan açılışta ve uygulamaya geri dönünce sorulur.</p><div class="actions"><button class="btn primary" id="pin-set">🔑 PIN koy</button></div>`}
        <label>Geri dönünce kilitle: <select id="lock-after">${[[0, 'hemen'], [30, '30 sn sonra'], [300, '5 dk sonra']].map(([v, t]) => `<option value="${v}"${after === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
        <label><input type="checkbox" id="blur"${LS.get('blur', true) ? ' checked' : ''}> Arka plana geçince ekranı bulanıklaştır</label>
      </div>
      <h2 class="sec-title">💾 Yedek</h2>
      <div class="panel"><p class="meta">Favoriler, okuma ilerlemesi, puanlar, notlar, alıntılar, listeler, ayarlar ve içe aktarılan hikâyeler tek dosyada. Telefonla bilgisayar arasında taşımak için.</p>
        <div class="actions"><button class="btn primary" id="bk-out">📤 Yedeği indir</button><label class="btn">📥 Yedeği geri yükle<input type="file" id="bk-in" accept=".json,application/json" hidden></label></div></div>`;
    readerPanel($('#rs-box'));
    $('#pin-set').onclick = async () => {
      const a = prompt('Yeni PIN (4–8 rakam):');
      if (a === null) return;
      if (!/^\d{4,8}$/.test(a)) { alert('PIN 4–8 rakam olmalı.'); return; }
      if (prompt('PIN\'i tekrar gir:') !== a) { alert('PIN\'ler aynı değil.'); return; }
      LS.set('pin', await hashPin(a)); toast('🔑 PIN kaydedildi'); moreView();
    };
    if (pin) $('#pin-off').onclick = async () => {
      const a = prompt('Mevcut PIN:');
      if (a === null) return;
      if (await hashPin(a) !== pin) { alert('Yanlış PIN.'); return; }
      localStorage.removeItem('ch.pin'); toast('Kilit kaldırıldı'); moreView();
    };
    $('#lock-after').onchange = e => LS.set('lockAfter', +e.target.value);
    $('#blur').onchange = e => LS.set('blur', e.target.checked);
    $('#bk-out').onclick = backupOut;
    $('#bk-in').onchange = e => { const f = e.target.files[0]; if (f) backupIn(f); e.target.value = ''; };
  }

  function importView() {
    renderCats(false);
    view.innerHTML = `<h2 class="sec-title">📥 Hikâye içe aktar</h2>
      <p class="meta">Bir JSON dosyası seç ya da aşağıya yapıştır. Tek hikâye, hikâye dizisi ya da <code>{"stories":[…]}</code> olabilir. Önce önizleme gösterilir.</p>
      <div class="actions"><input type="file" id="file" accept=".json,application/json"></div>
      <textarea id="json" placeholder='[{"title":"…","category":"deephug","characters":["Vesper Laine"],"text":"…"}]'></textarea>
      <div class="actions">
        <button class="btn primary" id="go">🔍 Kontrol et</button>
        <button class="btn" id="export">📤 İçe aktarılanları dışa aktar</button>
      </div>
      <div id="preview"></div>
      <h2 class="sec-title">Biçim</h2>
      <pre class="help">{
  "id": "benzersiz-id",          // boşsa otomatik
  "title": "Başlık",
  "category": "${esc(DB.categories.map(c => c.id).join(' | '))}",
  "characters": ["Maëlys Virelle"],
  "tags": ["etiket"],
  "summary": "Kısa özet",
  "cover": "kapak.jpg",           // isteğe bağlı
  "series": "Seri adı",           // isteğe bağlı, aynı adı taşıyanlar bir seri
  "part": 1,                      // isteğe bağlı, serideki bölüm sırası
  "hook": "Cumartesi Kadıköy…",   // isteğe bağlı, sonunda açık kalan kanca
  "follows": "baska-hikaye-id",   // isteğe bağlı, kancasını kapattığı hikâye
  "date": "2026-12-10",
  "text": "Düz metin hikâye…"
  // ya da sohbet biçimi:
  // "messages": [{"from":"Vesper","text":"…"}, {"from":"Ben","me":true,"text":"…"}]
}</pre>`;

    $('#file').onchange = async e => { const f = e.target.files[0]; if (f) $('#json').value = await f.text(); };
    $('#go').onclick = () => {
      let data;
      try { data = JSON.parse($('#json').value); } catch (err) { alert('JSON okunamadı: ' + err.message); return; }
      const arr = Array.isArray(data) ? data : data.stories || [data];
      const known = new Set(DB.categories.map(c => c.id)), names = new Set(DB.profiles.map(p => p.name));
      const builtin = new Set(DB.stories.map(s => s.id)), imp = new Set(imported().map(s => s.id)), seen = new Set();
      const rows = arr.map(s => {
        if (!s || !s.title || !(s.text || Array.isArray(s.messages))) return { s, ok: false, w: ['❌ title ve text/messages gerekli, atlanacak'] };
        const w = [];
        if (!known.has(s.category)) w.push(`⚠️ Bilinmeyen kategori: “${s.category ?? '—'}”`);
        const miss = [...new Set(whoOf(s).map(x => x.name))].filter(n => !names.has(n));
        if (miss.length) w.push('⚠️ Profili yok: ' + miss.join(', '));
        if (s.id && seen.has(s.id)) w.push('⚠️ Dosyada aynı id iki kez var');
        if (s.id) seen.add(s.id);
        if (s.id && builtin.has(s.id)) w.push('⚠️ Yerleşik bir hikâyeyle aynı id (onun yerine görünür)');
        else if (s.id && imp.has(s.id)) w.push('ℹ️ Daha önce içe aktarılanın üzerine yazılacak');
        if (s.date && !/^\d{4}-\d{2}-\d{2}$/.test(s.date)) w.push('⚠️ Tarih YYYY-AA-GG biçiminde değil');
        return { s, ok: true, w };
      });
      const valid = rows.filter(r => r.ok).map(r => r.s);
      $('#preview').innerHTML = `<h2 class="sec-title">🔍 Önizleme · ${valid.length}/${arr.length} geçerli</h2>
        <table class="pv">${rows.map(r => `<tr><td>${!r.ok ? '❌' : r.w.length ? '⚠️' : '✅'}</td><td><b>${esc(r.s?.title || '(başlıksız)')}</b>
          <div class="meta">${esc(r.s?.id || 'id otomatik')} · ${esc(r.s?.category || '—')}</div>
          ${r.w.map(x => `<div class="${r.ok ? 'warn' : 'err'}">${esc(x)}</div>`).join('')}</td></tr>`).join('')}</table>
        ${valid.length ? `<div class="actions"><button class="btn primary" id="confirm">✅ ${valid.length} hikâyeyi içe aktar</button></div>` : ''}`;
      if (valid.length) $('#confirm').onclick = () => {
        const cur = [...imported()];
        valid.forEach(s => {
          s.id = s.id || 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
          s.imported = true;
          s.date = s.date || new Date().toISOString().slice(0, 10);
          const i = cur.findIndex(x => x.id === s.id);
          i < 0 ? cur.unshift(s) : (cur[i] = s);
        });
        setImported(cur);
        alert(valid.length + ' hikâye eklendi.');
        location.hash = '#/';
      };
    };
    $('#export').onclick = () => download('carmenhub-hikayeler.json', { stories: imported() });
  }

  // --- yönlendirme ---
  function route() {
    const h = location.hash.slice(1) || '/';
    const nav = /^\/(favs|history|lists|l\/|quotes)/.test(h) ? 'favs' : h.startsWith('/cats') || h.startsWith('/c/') || h.startsWith('/m/') ? 'cats'
      : /^\/(more|import|stats|idea|health|hooks)/.test(h) ? 'more' : h.startsWith('/yol') ? 'yol' : h.startsWith('/people') || h.startsWith('/p/') ? 'people' : 'home';
    document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === nav));
    if (!h.startsWith('/s/')) { curMood = ''; document.documentElement.dataset.mood = ''; }
    const yb = $('[data-nav="yol"]');
    if (yb) { const c = yolGet().cur, pr = progress(); yb.dataset.n = c ? c.tasks.filter((t, i) => !yolDone(c, t, i, pr)).length || '' : ''; }
    $('#rprog i').style.width = '0';
    $('#rprog').querySelectorAll('b').forEach(x => x.remove()); scKey = ''; scY = []; phY = [];
    rleft.classList.remove('show');
    qbtn.hidden = true;
    rhOff(); phClose();
    if (h.startsWith('/s/')) story(decodeURIComponent(h.slice(3)));
    else if (h.startsWith('/p/')) profile(decodeURIComponent(h.slice(3)));
    else if (h.startsWith('/c/')) countryView(...h.slice(3).split('/').map(decodeURIComponent));
    else if (h.startsWith('/l/')) listDetail(decodeURIComponent(h.slice(3)));
    else if (h.startsWith('/m/')) placeView(decodeURIComponent(h.slice(3)));
    else if (h.startsWith('/idea')) ideaView(decodeURIComponent(h.slice(6)));
    else if (h.startsWith('/health')) healthView();
    else if (h.startsWith('/hooks')) hooksView();
    else if (h.startsWith('/yol')) yolView();
    else if (h.startsWith('/rec')) { recStep = 0; recView(h === '/rec/sonuc'); }
    else if (nav === 'people') peopleView();
    else if (h.startsWith('/favs')) favsView();
    else if (nav === 'cats') catsView();
    else if (h.startsWith('/history')) { listView(LS.get('history', []), '🕘 Okuma geçmişi', 'Henüz bir şey okumadın.', '🕘'); view.insertAdjacentHTML('afterbegin', libTabs('history')); }
    else if (h.startsWith('/import')) importView();
    else if (h.startsWith('/lists')) listsView();
    else if (h.startsWith('/quotes')) quotesView();
    else if (h.startsWith('/stats')) statsView();
    else if (nav === 'more') moreView();
    else home();
    document.body.classList.remove('hide-bars');
    view.classList.remove('fade'); void view.offsetWidth; view.classList.add('fade');
  }

  $('.logo').onclick = e => {
    cat = 'all'; tagSel = []; unreadOnly = false; showAll = false; $('#search').value = '';
    if (location.hash === '' || location.hash === '#/') { e.preventDefault(); home(); scrollTo(0, 0); }
  };

  const rleft = document.createElement('div');
  rleft.id = 'rleft'; document.body.append(rleft);
  let saveT, lastY = 0, scKey = '', scY = [], phY = [];
  const sceneMarks = () => {
    const max = document.body.scrollHeight - innerHeight, key = location.hash + '|' + max + '|' + innerWidth;
    if (key === scKey) return;
    scKey = key;
    const bar = $('#rprog');
    bar.querySelectorAll('b').forEach(x => x.remove());
    scY = [...document.querySelectorAll('.reader .sep.orn')].map(x => x.getBoundingClientRect().top + scrollY);
    phY = [...document.querySelectorAll('.reader .phm')].filter(x => x.offsetParent).map(x => x.getBoundingClientRect().top + scrollY);
    const mark = (y, cls) => { const t = document.createElement('b'); if (cls) t.className = cls; t.style.left = Math.min(100, Math.max(0, (y - innerHeight / 2) / max * 100)) + '%'; bar.append(t); };
    if (max > 0) { scY.forEach(y => mark(y)); phY.forEach(y => mark(y, 'pm')); }
  };
  addEventListener('resize', () => { scKey = ''; });
  addEventListener('scroll', () => {
    const m = location.hash.match(/^#\/s\/(.+)/);
    const y = scrollY;
    if (m && RS.focus && y > 120 && y > lastY + 6) document.body.classList.add('hide-bars');
    else if (!m || y < lastY - 6 || y <= 120) document.body.classList.remove('hide-bars');
    lastY = y;
    if (!m) return;
    const max = document.body.scrollHeight - innerHeight;
    const f = max > 0 ? Math.min(1, scrollY / max) : 1;
    $('#rprog i').style.width = (f * 100) + '%';
    const cur = byId(decodeURIComponent(m[1])), left = cur && !cur.messages ? Math.ceil(mins(cur) * (1 - f)) : 0;
    sceneMarks();
    const mid = scrollY + innerHeight / 2, k = scY.filter(y => y < mid).length + 1;
    const phN = phY.find(y => y > mid), phDk = phN != null && cur ? Math.max(1, Math.round((phN - mid) / Math.max(1, document.body.scrollHeight) * mins(cur))) : 0;
    rleft.textContent = left > 0 ? (scY.length ? `Sahne ${k}/${scY.length + 1} · ≈ ${left} dk` : `≈ ${left} dk kaldı`) + (phDk ? ` · 📱 fotoğrafa ≈ ${phDk} dk` : '') : '';
    rleft.classList.toggle('show', f > 0.03 && f < 0.97 && left > 0 && !document.body.classList.contains('hide-bars'));
    clearTimeout(saveT);
    saveT = setTimeout(() => {
      if (max <= 0) return;
      const id = decodeURIComponent(m[1]), p = progress();
      const v = $('.step-lock') || $('#rbody .rh-hide') ? Math.min(f, 0.9) : f;
      if (!isRead(p, id)) {
        const before = { ...p };
        p[id] = v; LS.set('progress', p);
        const pi = [...document.querySelectorAll('#rbody .text > p')].findIndex(x => x.getBoundingClientRect().bottom > 80);
        if (pi >= 0) { const P = LS.get('para', {}); P[id] = pi; LS.set('para', P); }
        if (isRead(p, id)) onRead(id, before);
      }
    }, 250);
  }, { passive: true });

  let qT;
  $('#search').oninput = () => {
    clearTimeout(qT);
    qT = setTimeout(() => { if (location.hash === '#/people') peopleView(); else if (location.hash.length > 2) location.hash = '#/'; else home(); }, 200);
  };
  addEventListener('hashchange', route);

  view.innerHTML = `<div class="sk-hero"></div><div class="grid">${'<div class="card sk"><div class="cover"></div><div class="body"><i></i><i></i><i></i></div></div>'.repeat(6)}</div>`;
  fetch('stories/carmenhub-hepsi.json')
    .then(r => r.json())
    .then(d => { DB = { categories: d.categories || [], profiles: d.profiles || [], stories: d.stories || [], countries: d.countries || [], places: d.places || [], glossary: d.glossary || {} }; })
    .catch(() => {})
    .finally(() => { invalidate(); thCheck(); route(); });
})();
