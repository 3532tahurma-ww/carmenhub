// CarmenHub - story data, categories, sorting, people, relations, text format, detail panels (gloss)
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
// cross-category themes (stories.json themes): a story belongs to a theme when it has one of its tags
const inTheme = (s, t) => (s.tags || []).some(x => t.tags.includes(x));
const themesOf = s => DB.themes.filter(t => inTheme(s, t));
// theme mastery: watched videos of a theme -> bronze / silver / gold
const THEME_LV = [[3, '🥉', 'Bronz'], [10, '🥈', 'Gümüş'], [25, '🥇', 'Altın']];
const themeRank = (t, p = progress()) => {
  const l = allStories().filter(s => inTheme(s, t)), n = l.filter(s => isRead(p, s.id)).length, k = THEME_LV.filter(([v]) => n >= v).length, next = THEME_LV[k], from = k ? THEME_LV[k - 1][0] : 0;
  return { n, all: l.length, k, medal: THEME_LV[k - 1], next, pct: next ? Math.round((n - from) / (next[0] - from) * 100) : 100,
    text: `${n}/${l.length} izlendi` + (!next ? ' · en üst ustalık' : next[0] > l.length ? ` · ${next[1]} için yeni videolar gerek` : ` · ${next[1]} ${next[2]} için ${next[0] - n} video`) };
};
const countryOf = id => DB.countries.find(c => c.id === id);
const flag = c => `<div class="flag">${(c.colors || []).map(x => `<i style="background:${esc(x)}"></i>`).join('')}</div>`;
const placeOf = id => DB.places.find(m => m.id === id);
const placesOf = s => DB.places.filter(m => (m.stories || []).includes(s.id));
const placeTile = m => `<a class="ex-pl" href="#/m/${encodeURIComponent(m.id)}" style="${bgStyle(placeKey(m))}"><b>${m.icon || '📍'} ${esc(m.name)}</b><small>${(m.stories || []).filter(byId).length} video</small></a>`;
const CAT_COLOR = {
  deephug: '#e07a5f', olay: '#8e7dbe', sohbet: '#4a90d9', romantik: '#9b59b6', parti: '#ff4fa3', surtme: '#ff5722',
  korunma: '#2ecc71', icerde: '#c0392b', onsevisme: '#e84393', masaj: '#16a085', yasak: '#3d9970', hamilelik: '#f39c9c',
  hakimiyet: '#b8860b', fetis: '#6c5b7b', riskli: '#e67e22', gunluk: '#a0785a', saklambac: '#7f8c8d', eskort: '#d4af37',
  fantastik: '#5b3cc4', adim: '#27ae60', oyun: '#2980b9', kizlar: '#fd79a8', sikisma: '#a0522d', pembegaz: '#ff69b4',
  buyume: '#ff8c69', kondomkural: '#00b894', meisove: '#8e2442', tukenmez: '#6c5ce7', gosteri: '#f1c40f', genshin: '#48b0d5', animasyon: '#e8475f', lol: '#c8aa6e', mansion: '#8e5a9b', dizi: '#3d7ea6', sert: '#d7263d', program: '#7c5cff', bilimkurgu: '#00a8c6',
  tedavi: '#1abc9c', selale: '#0984e3', gazino: '#b03a2e', rekabet: '#f9a825', ego: '#e74c3c', rolplay: '#1f3a93', kirmizi: '#d7263d', izleme: '#0e9aa7', boga: '#7b4a2a',
  tayt: '#ff7043', bacak: '#f4511e', dus: '#3fa7d6', kasik: '#d98c6a', ofis: '#c77f1a', ders: '#7a6bc2', dans: '#d6489a', kulup: '#d63bd6', ikili: '#f78fb3', tatil: '#ff9f80', rahibe: '#8a6fa8', karakol: '#27509b', mulakat: '#4a6fa5', islakoyun: '#4f7cac', sut: '#f2b5a0', mitoloji: '#4a58c9', sukkubus: '#7a2ea8', olcu: '#e08a5a', dikis: '#ff7f7f', anlasma: '#2a9d8f', melankoli: '#6b7a99', cogul: '#9a7bd0'
};
const catColor = id => { const c = catOf(id); return c.color || CAT_COLOR[c.id] || `hsl(${hue(String(c.id))} 60% 50%)`; };
const emptyBox = (icon, text) => `<div class="empty"><span class="empty-ic">${icon}</span>${text}</div>`;
const favs = () => LS.get('favs', []);
const progress = () => LS.get('progress', {});
const ratings = () => LS.get('ratings', {});
const isRead = (p, id) => (p[id] || 0) >= 0.98;

const fullText = s => s.text || (s.messages || []).map(m => m.text).join(' ');
// data/index.json: "lite" hikâyede yalnızca başlık + tanıtım + 📷 satırları var; kalanı data/text/<kategori>.json'dan gelir
const getJson = u => fetch(u).then(r => { if (!r.ok) throw new Error(r.status + ' ' + u); return r.json(); });
const catJobs = {};
const loadCat = c => catJobs[c] ??= getJson(`data/text/${c}.json?v=${DB.files[c]}`)
  .then(d => DB.stories.forEach(s => { if (s.lite && d[s.id]) { Object.assign(s, d[s.id]); delete s.lite; } }))
  .catch(e => { delete catJobs[c]; throw e; });
let textsReady = false;
const loadTexts = () => Promise.all(Object.keys(DB.files || {}).map(loadCat)).then(() => { textsReady = true; });

const wc = new WeakMap(), hay = new WeakMap();
function words(s) {
  if (s.wc) return s.wc;
  if (!wc.has(s)) wc.set(s, fullText(s).split(/\s+/).filter(Boolean).length);
  return wc.get(s);
}
const mins = s => Math.max(1, Math.round(words(s) / 162)); // izleme süresi (watch.js WT_WORD + WT_BASE)
function hayOf(s) {
  if (hay.has(s)) return hay.get(s);
  const h = [s.title, s.summary, s.series, ...(s.tags || []), ...(s.characters || []), fullText(s)].join(' ').toLocaleLowerCase('tr');
  if (!s.lite) hay.set(s, h);
  return h;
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
  const list = [...head.matchAll(/(\p{Lu}\p{Ll}+(?:['-]\p{L}+)?(?: \p{Lu}\p{Ll}+)*), (\d+)/gu)].map(m => ({ name: m[1], age: +m[2] }));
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
    return `<path d="M${f(x1)} ${f(y1)} Q${C} ${C} ${f(x2)} ${f(y2)}"${e.types.length ? ' class="typed"' : ''} style="stroke-width:${Math.min(6, 1 + e.shared)}"><title>${esc(P[e.a].name)} – ${esc(P[e.b].name)}: ${esc([...e.types, e.shared ? e.shared + ' ortak video' : ''].filter(Boolean).join(', '))}</title></path>`;
  }).join('');
  const nodes = order.map(id => {
    const [x, y, a] = pos[id], p = P[id], r = 5 + Math.min(8, p.stories.length), right = Math.cos(a) >= -1e-9, deg = a * 180 / Math.PI + (right ? 0 : 180);
    return `<a href="#/p/${encodeURIComponent(id)}"><circle cx="${f(x)}" cy="${f(y)}" r="${r}" style="fill:hsl(${hue(p.name)} 55% 55%)"/>
      <text x="${f(x + (right ? r + 5 : -r - 5))}" y="${f(y + 5)}" text-anchor="${right ? 'start' : 'end'}" transform="rotate(${f(deg)} ${f(x)} ${f(y)})">${esc(p.name)}${p.age ? ' ' + p.age : ''}</text></a>`;
  }).join('');
  return `<svg viewBox="-80 -80 1160 1160" role="img" aria-label="İlişki haritası">${lines}${nodes}</svg>`;
}
const hue = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
// çizim portre (img/p, tools/build-portraits.ps1); yoksa baş harf
const portraitOf = (p, half) => DB.portraits?.[p.id] ? `img/p/${p.id}${half ? '-h' : ''}.webp?v=${DB.portraits[p.id]}` : '';
const avatar = (p, cls = '') => `<span class="ava${cls}${portraitOf(p) ? ' pic' : ''}" style="--h:${hue(p.name)}">${portraitOf(p) ? `<img src="${portraitOf(p)}" alt="" loading="lazy">` : esc(p.name[0])}</span>`;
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
