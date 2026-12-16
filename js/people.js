// CarmenHub - people, photos, profile, country and place screens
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
