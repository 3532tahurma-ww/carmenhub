// CarmenHub - covers, cards, filters, categories, night streak, theme unlocks, home screen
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
// çizim kapak (img/c, tools/build-covers.ps1); yoksa SVG desen
const coverArt = s => DB.covers?.[s.id] ? `<img class="cv-art cv-img" src="img/c/${encodeURIComponent(s.id)}.webp?v=${DB.covers[s.id]}" alt="" loading="lazy" decoding="async">` : coverSvg(s);
function coverText(s, c) {
  const ws = whoOf(s);
  const name = ws.length ? ws.map(w => w.name).join(' · ') : s.title.replace(/^\S+\s/, '');
  const col = ws.length ? `hsl(${hue(ws[0].name)} 80% 88%)` : '#fff';
  const size = name.length > 22 ? ' sm' : name.length > 12 ? ' md' : '';
  return `<span class="cv-mono" aria-hidden="true">${esc(name[0] || '')}</span>
    <div class="cv-text"><b class="cv-name${size}" style="color:${col}">${esc(name)}</b></div>`;
}

function card(s, p, r, w, why) { // w: yeniden izlenen videonun çubuğu; why: kartın neden burada olduğu
  const c = catOf(s.category);
  const pr = w ?? (p[s.id] || 0);
  const style = `--cc:${catColor(s.category)}${s.cover ? `;background-image:url('${esc(s.cover)}')` : ''}`;
  const co = countryOf(s.country);
  return `<a class="card" href="#/s/${encodeURIComponent(s.id)}">
    <div class="cover" style="${style}"><span class="wdur">▶ ${mins(s)} dk</span>${s.cover ? '' : coverArt(s) + coverText(s, c)}${pr >= 0.98 ? '<span class="badge" title="İzlendi">✓</span>' : isNewS(s) ? '<span class="nbadge">🆕 yeni geldi</span>' : ''}</div>
    ${pr && pr < 0.98 ? `<div class="bar"><i style="width:${Math.round(pr * 100)}%"></i></div>` : ''}
    <div class="body">${why ? `<small class="nw-why">${esc(why)}</small>` : ''}
      <h3>${esc(s.title)}</h3>
      <div class="meta">${c.icon} ${esc(c.name)}${r[s.id] ? ' · ★ ' + r[s.id] : ''}${co ? ' · ' + (co.emoji || '🌍') + ' ' + esc(co.name) : ''}</div>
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
    `<button class="chip${unreadOnly ? ' on' : ''}" data-toggle="unread">👁️ İzlenmemiş</button>` +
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
  themesOf(s).forEach(t => { const r = themeRank(t, after); if (r.k > themeRank(t, before).k) msgs.push(`${r.medal[1]} ${t.name}: ${r.medal[2]} ustalık`); });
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
    const go = !done ? `<a class="btn primary" href="#/s/${encodeURIComponent(h.id)}">📌 Kaldığın yerden devam et</a>`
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
  if (q) {
    list = list.filter(s => hayOf(s).includes(q));
    if (!textsReady) loadTexts().then(() => { if (/^(#\/)?$/.test(location.hash) && $('#search').value.trim()) home(); }).catch(() => toast('📡 Metinlerin hepsi yüklenemedi, arama eksik olabilir'));
  }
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
    : filtered ? '🔎 Sonuçlar' : sort === 'new' ? '🔥 Yeni videolar' : '🎬 Videolar';
  view.innerHTML = cloud +
    `<h2 class="sec-title">${title} <small class="meta">(${list.length}${q && !textsReady ? ' · metinler aranıyor…' : ''})</small></h2>` +
    (cat !== 'all' || filtered ? playBtns(cat !== 'all' ? catOf(cat).name : 'Sonuçlar', list.slice(0, 100).map(s => s.id)) : '') +
    (cat !== 'all' ? `<div class="actions">${lessBtn(cat)}</div>` : '') +
    (cat !== 'all' && catOf(cat).desc ? `<p class="cat-desc">${esc(catOf(cat).desc)}</p>` : '') +
    grid(list, filtered ? 'Bu filtreye uyan video yok.' : 'Henüz video yok.', filtered ? '🔍' : '📭');
}

// ana sayfa: öne çıkan + yatay raflar
function hero(s) {
  if (!s) return '';
  const c = catOf(s.category);
  return `<a class="hero" href="#/s/${encodeURIComponent(s.id)}" style="--cc:${catColor(s.category)}${s.cover ? `;background-image:url('${esc(s.cover)}')` : ''}">
    ${s.cover ? '' : coverArt(s)}
    <div class="hero-body"><small>⭐ Öne çıkan · ${c.icon} ${esc(c.name)} · ⏱️ ${mins(s)} dk</small>
      <h2>${esc(s.title)}</h2>${s.summary ? `<p>${esc(s.summary)}</p>` : ''}<span class="btn primary">▶ İzle</span></div></a>`;
}
// son izlenenler, favoriler ve 4+ yıldızların etiket / kişi / türüne en yakın izlenmemişler
function forYou(p, n = 10) {
  const r = ratings(), seeds = [...new Set([...LS.get('history', []).slice(0, 8), ...favs(), ...Object.keys(r).filter(k => r[k] >= 4)])].map(byId).filter(Boolean);
  if (!seeds.length) return [];
  const w = {}, add = (k, v) => { w[k] = (w[k] || 0) + v; };
  seeds.forEach(s => { (s.tags || []).forEach(t => add('#' + t, 1)); (s.characters || []).forEach(c => add('@' + c, 2)); add(s.category, 2); });
  return allStories().filter(s => !(p[s.id] > 0) && !seeds.includes(s))
    .map(s => [((s.tags || []).reduce((a, t) => a + (w['#' + t] || 0), 0) + (s.characters || []).reduce((a, c) => a + (w['@' + c] || 0), 0) + (w[s.category] || 0)) * (0.8 + Math.random() * 0.4) * (less()[s.category] ? 0.2 : 1), s])
    .filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1]);
}
// --- 🆕 yeni eklenenler: ana sayfa bölümü + #/yeni ---
// LS nw { day, base, ids }: base = önceki gecenin bilinen videoları; base'de olmayan, son ziyaretten beri gelmiştir
const NW_DAYS = 7;
const NW_KINDS = { all: '✨ Hepsi', unseen: '👁️ İzlenmemiş', face: '👋 Yeni yüzler', next: '🪝 Devam bölümleri' };
let nwKind = 'all', nwFreshC = null;
function nwFresh() {
  if (nwFreshC) return nwFreshC;
  const all = allStories(), day = nightOf(), w = LS.get('nw', null), base = !w ? null : w.day === day ? w.base : w.ids;
  if (all.length) LS.set('nw', { day, base, ids: all.map(s => s.id) });
  const b = base && new Set(base);
  return nwFreshC = new Set(all.filter(s => b ? !b.has(s.id) : isNewS(s)).map(s => s.id));
}
const nwDay = d => {
  const n = Math.round((new Date(nightOf() + 'T12:00') - new Date(d + 'T12:00')) / 864e5);
  return n <= 0 ? 'Bugün' : n === 1 ? 'Dün' : new Date(d + 'T12:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
};
function nwData(p) {
  const nd = newestDate();
  if (!nd) return { list: [], faces: new Map(), of: {} };
  const since = new Date(new Date(nd + 'T12:00Z') - (NW_DAYS - 1) * 864e5).toISOString().slice(0, 10), at = new Map(allStories().map((s, i) => [s, i]));
  const late = (a, b) => b.date.localeCompare(a.date) || at.get(b) - at.get(a);
  const list = allStories().filter(s => (s.date || '') >= since).sort(late), faces = new Map();
  people().forEach(q => { // yeni yüz: bütün videoları bu aralıkta; ilk videosunda gösterilir
    if (!q.stories.length || q.stories.some(s => (s.date || '') < since)) return;
    const s = [...q.stories].sort(late).pop();
    faces.set(s.id, [...(faces.get(s.id) || []), q]);
  });
  const of = { all: list, unseen: list.filter(s => !isRead(p, s.id)), face: list.filter(s => faces.has(s.id)), next: list.filter(s => s.follows && byId(s.follows) || s.part > 1) };
  return { list, faces, of };
}
function nwWhy(s, D, p) {
  const f = D.faces.get(s.id), prev = s.follows && byId(s.follows);
  return f ? `👋 Yeni yüz: ${f.map(q => q.name).join(', ')}` : prev ? (isRead(p, prev.id) ? '🪝 İzlediğin videonun devamı' : `🪝 Devamı: ${prev.title.split(' · ')[0]}`)
    : s.part > 1 ? `📚 ${s.series} · ${s.part}. bölüm` : `📅 ${nwDay(s.date)}`;
}
const nwChips = D => `<div class="nw-chips">${Object.entries(NW_KINDS).filter(([k]) => k === 'all' || k === nwKind || D.of[k].length).map(([k, t]) => `<button class="chip${k === nwKind ? ' on' : ''}" data-nw="${k}">${t} <small>${D.of[k].length}</small></button>`).join('')}</div>`;
function nwHome(p) {
  const D = nwData(p), l = D.of[nwKind], fresh = nwFresh();
  if (!D.list.length) return '';
  const un = D.list.filter(s => fresh.has(s.id) && !isRead(p, s.id)).length, r = ratings();
  const top = l.find(s => fresh.has(s.id) && !isRead(p, s.id)) || l.find(s => !isRead(p, s.id)) || l[0];
  const c = top && catOf(top.category), href = top && '#/s/' + encodeURIComponent(top.id), newF = [...D.faces.values()].flat();
  return `<section class="nw"><h2 class="sec-title">🆕 Yeni eklenenler${un ? ` <span class="nw-n">${un} yeni</span>` : ''} <a class="btn" href="#/yeni">Tümü (${D.list.length})</a></h2>${nwChips(D)}` +
    (top ? `<div class="nw-top" style="--cc:${catColor(top.category)}"><a class="nw-cv" href="${href}"${top.cover ? ` style="background-image:url('${esc(top.cover)}')"` : ''}>${top.cover ? '' : coverArt(top)}<span class="wdur">▶ ${mins(top)} dk</span></a>
      <div class="nw-tx"><small class="nw-why">${esc(nwWhy(top, D, p))}</small><h3><a href="${href}">${esc(top.title)}</a></h3><div class="meta">${c.icon} ${esc(c.name)}${themesOf(top).slice(0, 2).map(t => ` · ${t.icon} ${esc(t.name)}`).join('')}</div>
        ${top.summary ? `<p>${esc(top.summary)}</p>` : ''}<div class="nw-act"><a class="btn primary" href="${href}">▶ İzle</a>${laterBtn(top.id)}</div></div></div>
      ${l.length > 1 ? `<div class="shelf">${l.filter(s => s !== top).slice(0, 12).map(s => card(s, p, r, undefined, nwWhy(s, D, p))).join('')}</div>` : ''}` : emptyBox('✅', 'Yeni gelenlerin hepsini izledin.')) +
    (newF.length && (nwKind === 'all' || nwKind === 'face') ? `<div class="nw-faces"><small class="meta">👋 Yeni yüzler</small><div class="halos">${newF.slice(0, 14).map(q => halo(q, p)).join('')}</div></div>` : '') + '</section>';
}
function nwView() {
  renderCats(false);
  const p = progress(), D = nwData(p), l = D.of?.[nwKind] || [], r = ratings(), days = [...new Set(l.map(s => s.date))];
  view.innerHTML = `<h2 class="sec-title">🆕 Yeni eklenenler <small class="meta">(son ${NW_DAYS} gün · ${l.length})</small></h2>` + (D.list.length ? nwChips(D) : '') + `<div class="actions">${playBtns('Yeni eklenenler', l.slice(0, 100).map(s => s.id))}</div>` +
    (days.map(d => { const x = l.filter(s => s.date === d); return `<h3 class="nw-day">${nwDay(d)} <small class="meta">${x.length} video</small></h3><div class="grid">${x.map(s => card(s, p, r, undefined, nwWhy(s, D, p))).join('')}</div>`; }).join('') || emptyBox('✅', 'Burada gösterilecek yeni video yok.'));
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-nw]');
  if (!b) return;
  nwKind = b.dataset.nw;
  const sec = b.closest('.nw');
  if (sec) sec.outerHTML = nwHome(progress()); else nwView();
});
function homeShelves(p) {
  const all = allStories(), r = ratings();
  const byNew = sortList([...all], 'new');
  const unread = byNew.filter(s => !(p[s.id] > 0));
  const L = less(), fp = (unread.length ? unread : byNew).filter(s => !L[s.category]), featPool = (fp.length ? fp : byNew).slice(0, 8);
  const wl = watching(p), wids = new Set(wl.map(x => x[0].id)), fy = forYou(p);
  const cont = all.filter(s => p[s.id] > 0 && p[s.id] < 0.98 && !wids.has(s.id));
  const pool = unread.length >= 6 ? unread : all;
  const disc = pool.map(s => [Math.random(), s]).sort((a, b) => a[0] - b[0]).slice(0, 10).map(x => x[1]);
  const row = (title, list, extra = '') => list.length ? `<h2 class="sec-title">${title}${extra}</h2><div class="shelf">${list.map(s => card(s, p, r)).join('')}</div>` : '';
  const cats = DB.categories.map(c => [c, byNew.filter(s => s.category === c.id)]).filter(x => x[1].length);
  const themes = DB.themes.map(t => [t, all.filter(s => inTheme(s, t)).length]).filter(x => x[1]);
  const series = [...new Set(byNew.filter(s => s.series).map(s => s.series))].map(n => {
    const l = all.filter(x => x.series === n).sort((a, b) => (a.part || 0) - (b.part || 0));
    return { n, l, next: l.find(x => !isRead(p, x.id)) || l[0], done: l.filter(x => isRead(p, x.id)).length };
  });
  const scard = ({ n, l, next, done }) => `<a class="card scard" href="#/s/${encodeURIComponent(next.id)}">
    <div class="cover" style="--cc:${catColor(next.category)}">${coverArt(next)}<span class="cv-mono" aria-hidden="true">${esc(n[0])}</span>
      <div class="cv-text"><b class="cv-name sm">${esc(n)}</b></div><span class="badge">${done}/${l.length}</span></div>
    <div class="body"><h3>${esc(n)}</h3><div class="meta">📚 ${l.length} bölüm · sıradaki ${l.indexOf(next) + 1}. bölüm</div></div></a>`;
  const lands = DB.countries.map(c => `<a class="land-banner" href="#/c/${encodeURIComponent(c.id)}" style="--f1:${esc(c.colors?.[0] || '#555')};--f2:${esc(c.colors?.[1] || '#999')};--f3:${esc(c.colors?.[2] || '#333')}">
    ${flag(c)}<b>${c.emoji || '🌍'} ${esc(c.name)}</b><small>${c.capital ? 'Başkent ' + esc(c.capital) + ' · ' : ''}${all.filter(s => s.country === c.id).length} video →</small></a>`).join('');
  const recAsk = `<a class="menu-item rec-cta" href="${LS.get('rec', null) ? '#/rec/sonuc' : '#/rec'}"><span>🔮</span><b>Ne izlesem?</b><small>${LS.get('rec', null) ? 'Önerilerine bak →' : 'Birkaç soru, sana uygun öneriler →'}</small></a>`;
  const shortsAsk = `<a class="menu-item rec-cta" href="#/kisalar"><span>🎞️</span><b>Kısalar</b><small>Kaydır, beğendiğini izle →</small></a>`;
  return nightCards(p) + hero(featPool[Math.floor(Math.random() * featPool.length)]) + `<div class="ctas">${yolCard()}${recAsk}${shortsAsk}</div>` +
    (wl.length + cont.length ? `<h2 class="sec-title">▶ İzlemeye devam et</h2><div class="shelf">${[...wl, ...cont.map(s => [s, p[s.id]])].map(([s, q]) => card(s, p, r, q)).join('')}</div>` : '') +
    nwHome(p) +
    row('🔔 Aboneliklerin', subFeed(p).slice(0, 12)) +
    (fy.length ? `<h2 class="sec-title">✨ Sana önerilen</h2>${grid(fy)}` : '') +
    (series.length ? `<h2 class="sec-title">📚 Seriler</h2><div class="shelf">${series.map(scard).join('')}</div>` : '') +
    (lands ? `<h2 class="sec-title">🌍 Ülkeler</h2><div class="lands">${lands}</div>` : '') +
    row('🎲 Keşfet', disc, ' <button class="btn" id="shuffle">🔀 Karıştır</button>') +
    (themes.length ? `<h2 class="sec-title">🎭 Temalar</h2><div class="catstrip">${themes.map(([t, n]) => `<a class="chip cc-chip" href="#/t/${encodeURIComponent(t.id)}" style="--cc:${esc(t.color)}">${t.icon} ${esc(t.name)} <small>${n}</small></a>`).join('')}</div>` : '') +
    `<h2 class="sec-title">🗂️ Kategoriler</h2><div class="catstrip">${cats.map(([c, l]) => `<button class="chip cc-chip" data-go-cat="${esc(c.id)}" style="--cc:${catColor(c.id)}">${c.icon} ${esc(c.name)} <small>${l.length}</small></button>`).join('')}</div>` +
    `<div class="actions center"><button class="btn primary" id="show-all">🎬 Tüm videoları listele (${all.length})</button></div>`;
}
