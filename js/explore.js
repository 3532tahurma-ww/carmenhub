// CarmenHub - explore showcase, scene filters, library hub, reel (small stage player: trailer, shorts, moments), quiz stage
// --- sahne dizini: her videonun yeri / zamanı / havası metinden bir kez çıkarılır, LS scx'te saklanır ---
let scxC = null, scxJob = null;
const scxKey = () => seedOf(JSON.stringify(Object.values(DB.files || {})) + allStories().length);
function scxGet() {
  if (scxC) return scxC;
  const x = LS.get('scx', null);
  return x && x.h === scxKey() ? scxC = x.m : null;
}
const scxReady = () => scxGet() ? Promise.resolve(scxC) : scxJob ??= (async () => {
  await loadTexts();
  const m = {}, all = allStories();
  for (let i = 0; i < all.length; i++) {
    const s = all[i];
    if (i % 25 === 24) await new Promise(r => setTimeout(r)); // arayüz donmasın
    if (s.messages) continue;
    const pl = wtBuild(s).plan, n = {};
    pl.forEach(x => { n[x.place] = (n[x.place] || 0) + 1; });
    m[s.id] = { p: Object.keys(n).sort((a, b) => n[b] - n[a]), n: pl.filter(x => x.night).length * 2 > pl.length ? 1 : 0, f: [...new Set(pl.map(x => x.fx))].filter(x => /rain|snow|candle|steam/.test(x)) };
  }
  LS.set('scx', { h: scxKey(), m });
  return scxC = m;
})().finally(() => { scxJob = null; });
const bgUrl = (pl, night) => { const k = `${pl}-${night ? 'n' : 'd'}`; return DB.bgs?.[k] ? `img/b/${k}.webp?v=${DB.bgs[k]}` : ''; };
const isNight = () => { const h = new Date().getHours(); return h >= 19 || h < 6; };
const bgStyle = (pl, night = isNight()) => { const u = bgUrl(pl, night); return u ? `background-image:url('${u}')` : ''; };
const placeKey = m => scBest(scLow([m.name, m.name, m.desc].join(' , ')), 0) || 'home';

// --- 🙈 bu türden daha az: LS less { kategori: 1 }; öneriler, kısalar ve öne çıkan bunu dikkate alır ---
const less = () => LS.get('less', {});
const lessBtn = (c, short) => `<button class="btn" data-less="${esc(c)}" title="Bu türden daha az öner">${less()[c] ? (short ? '↩' : '🙈 Az gösteriliyor · geri al') : short ? '🙈' : '🙈 Daha az göster'}</button>`;
// --- 🕓 daha sonra izle: LS later [id] ---
const later = () => LS.get('later', []).filter(byId);
const laterBtn = id => { const on = later().includes(id); return `<button class="ibtn${on ? ' on' : ''}" data-later="${esc(id)}" title="Daha sonra izle">🕓</button>`; };
document.addEventListener('click', e => {
  const t = e.target.closest('[data-less],[data-later]');
  if (!t) return;
  e.preventDefault(); e.stopPropagation();
  if (t.dataset.later) {
    const id = t.dataset.later, l = later(), on = !l.includes(id);
    LS.set('later', on ? [id, ...l] : l.filter(x => x !== id)); t.classList.toggle('on', on);
    toast(on ? '🕓 Daha sonra izle listesine eklendi' : 'Daha sonra izle listesinden çıkarıldı');
    return;
  }
  const c = t.dataset.less, L = less(), on = !L[c], sh = t.closest('#shorts');
  on ? L[c] = 1 : delete L[c]; LS.set('less', L);
  toast(on ? `🙈 ${catOf(c).name} türü daha az önerilecek` : `${catOf(c).name} yeniden öneriliyor`);
  document.querySelectorAll('[data-less]').forEach(b => { if (b.dataset.less === c) b.outerHTML = lessBtn(c, !!b.closest('#shorts')); });
  if (on && sh) shSkip(c);
}, true);

// --- 🎬 küçük oynatıcı: öğeler { s, plan, key, c (cue), label }; bir sahnede cümle cümle akar ---
function reel(box, items, o = {}) {
  const own = {}; // whose scene sounds these are
  if (items.length && !items[0].fx) { const p = fxPlan(items.map(x => ({ ...x.c, sc: x.key }))); items.forEach((x, k) => { x.fx = p[k]; }); }
  let i = -1, key = null, tm = 0, left = 0, t0 = 0, play = true, vo = null;
  box.innerHTML = `<div class="wt-bg" aria-hidden="true"></div><div class="wt-shade"></div><div class="rl-seg">${items.map(() => '<i></i>').join('')}</div><div class="rl-lb"></div>
    <div class="wt-stage"><div class="wt-who" hidden></div><div class="wt-cue"></div></div><div class="wt-fl" aria-hidden="true">▶</div>`;
  const q = x => box.querySelector(x), bg = q('.wt-bg'), seg = [...box.querySelectorAll('.rl-seg i')];
  const wait = ms => { left = ms; t0 = Date.now(); clearTimeout(tm); tm = setTimeout(next, ms); };
  // sesli: cümle okununca geçer, okunamazsa süreyle
  const say = c => {
    const h = vo = voOn() && !wtBlocked() ? voSay(voParts(c, items[i].s), 1, ok => { if (vo !== h) return; vo = null; if (play) ok ? next() : wait(left); }) : null;
    if (h) clearTimeout(tm);
  };
  const hush = () => { const h = vo; vo = null; h?.stop(); };
  const next = () => {
    if (!box.isConnected) { fxReelStop(own); return; }
    if (document.hidden || wtBlocked()) { if (mxRun?.auto) mxStop(); wait(500); return; }
    if (i + 1 < items.length) show(i + 1); else if (o.loop) show(0); else { fxReelStop(own); o.end?.(); }
  };
  const show = k => {
    hush();
    const it = items[i = k], c = it.c, el = document.createElement('div'), who = q('.wt-who');
    if (it.key !== key) { bg.innerHTML = stHtml(it.s, it.plan, k + 1); if (key !== null) { bg.classList.remove('cut'); void bg.offsetWidth; bg.classList.add('cut'); } key = it.key; }
    el.className = `wt-cue k-text${c.inner ? ' inner' : ''}${c.pk ? ' pk' : ''}`; el.innerHTML = c.html;
    wtKinetic(el, c, box, 1); q('.wt-cue').replaceWith(el); stCue(bg, c, k);
    who.hidden = !c.who; who.innerHTML = c.who ? `<b>${esc(c.who.name)}</b>` : '';
    q('.rl-lb').innerHTML = it.label || '';
    seg.forEach((x, j) => { x.className = j < k ? 'ok' : ''; x.style.animation = j === k ? `rl-seg ${c.d * 1100}ms linear both` : ''; });
    wait(c.d * 1100); say(c); fxReel(own, it.fx); o.on?.(k);
  };
  show(0);
  return {
    stop() { play = false; clearTimeout(tm); hush(); fxReelStop(own); },
    toggle() {
      play = !play; box.classList.toggle('paused', !play); q('.wt-fl').classList.toggle('on', !play);
      if (play) { wait(Math.max(300, left)); say(items[i].c); fxReel(own, items[i].fx); } else { clearTimeout(tm); left -= Date.now() - t0; hush(); fxReelStop(own); }
    }
  };
}
const rlCue = (raw, who, ex = '') => ({ k: 'text', raw, html: sayHtml(raw), who, ex, fx: wtFx(raw, raw), d: 1.1 + WT_WORD * wtWords(raw) });
// 15 saniyelik kanal fragmanı: karakterin kendi sözleri ve profili
const trPlan = (p, s) => { const x = scxGet()?.[s.id], place = x?.p[0] || scBest(scLow([s.title, (s.tags || []).join(' , '), s.summary].join(' , ')), 0) || 'home'; return { place, night: !!x?.n, cast: [p], fx: 'dust', label: SC_PLACES[place][0] }; };
function trItems(p, s) {
  const said = [...String(p.voice || '').matchAll(/"([^"]{3,70})"/g)].map(m => `"${m[1]}"`).slice(0, 4), plan = trPlan(p, s);
  const c = [rlCue(`${p.name}${p.age ? ', ' + p.age : ''}`, null), p.rels[0] && rlCue(cap(p.rels[0]) + '.', null), p.traits?.length && rlCue(p.traits.slice(0, 3).map(cap).join('. ') + '.', null),
    ...said.map((x, i) => rlCue(x, p, ['', 'g', 'y', 's'][i % 4])), rlCue(p.stories.length > 1 ? `${p.stories.length} video.` : 'İlk videosu seni bekliyor.', null)].filter(Boolean);
  return c.map((x, i) => ({ s, plan, key: 't', c: x, fx: fxTrailer(i, c.length) }));
}

// --- 🧭 Keşfet ---
const EX_F = {
  len: { '5': ['⏱ 5 dk altı', s => mins(s) < 5], '10': ['⏱ 5–10 dk', s => mins(s) >= 5 && mins(s) <= 10], 'x': ['⏱ 10 dk üstü', s => mins(s) > 10] },
  time: { d: ['☀️ Gündüz', (s, x) => x && !x.n], n: ['🌙 Gece', (s, x) => x && x.n] },
  fx: { rain: ['🌧️ Yağmurlu', (s, x) => x?.f.includes('rain')], snow: ['❄️ Karlı', (s, x) => x?.f.includes('snow')], candle: ['🕯️ Mum ışığı', (s, x) => x?.f.includes('candle')], steam: ['♨️ Buharlı', (s, x) => x?.f.includes('steam')] },
  seen: { u: ['👁️ İzlenmemiş', s => !isRead(progress(), s.id)] }
};
let exF = {};
function catsView() {
  renderCats(false);
  const all = allStories(), p = progress(), on = Object.entries(exF), ix = scxGet(), L = less();
  const need = on.some(([g]) => g === 'time' || g === 'fx' || g === 'place');
  const bar = `<div class="ex-bar">${Object.entries(EX_F).map(([g, o]) => Object.entries(o).map(([k, [lb]]) => `<button class="chip${exF[g] === k ? ' on' : ''}" data-ex="${g}:${k}" aria-pressed="${exF[g] === k}">${lb}</button>`).join('')).join('<i></i>')}
    <select class="chip" id="ex-place" aria-label="Yer"><option value="">📍 Yer: hepsi</option>${Object.entries(SC_PLACES).map(([k, [lb]]) => `<option value="${k}"${exF.place === k ? ' selected' : ''}>${lb}</option>`).join('')}</select>${on.length ? '<button class="chip" data-ex="clear">✕ Temizle</button>' : ''}</div>`;
  let body;
  if (on.length && need && !ix) {
    body = '<div class="empty"><span class="empty-ic">🎬</span>Sahneler taranıyor… (yalnızca ilk seferde)</div>';
    scxReady().then(() => { if (location.hash === '#/cats') catsView(); }).catch(() => { if (location.hash === '#/cats') $('#ex-body').innerHTML = emptyBox('📡', 'Metinler yüklenemedi. Bağlantını kontrol et.'); });
  } else if (on.length) {
    const l = sortList(all.filter(s => on.every(([g, k]) => g === 'place' ? ix[s.id]?.p.includes(k) : EX_F[g][k][1](s, ix?.[s.id]))), 'new');
    body = `<h2 class="sec-title">🔎 Sonuçlar <small class="meta">(${l.length})</small></h2>${playBtns('Keşfet seçimi', l.slice(0, 100).map(s => s.id))}${grid(l, 'Bu süzgeçlere uyan video yok. Birini kaldırmayı dene.', '🔍')}`;
  } else {
    const places = Object.entries(SC_PLACES).map(([k, [lb]]) => [k, lb, ix ? all.filter(s => ix[s.id]?.p.includes(k)).length : -1]).filter(x => x[2]).sort((a, b) => b[2] - a[2]);
    const tiles = DB.categories.map(c => {
      const l = sortList(all.filter(s => s.category === c.id), 'new'), s = l.find(x => !isRead(p, x.id)) || l[0];
      return s ? `<a class="ex-cat" href="#/" data-pick="${esc(c.id)}" data-pv="${esc(s.id)}" style="--cc:${catColor(c.id)}"><div class="cover">${coverArt(s)}</div><span><b>${c.icon} ${esc(c.name)}</b><small>${l.length} video${L[c.id] ? ' · 🙈' : ''}</small></span></a>` : '';
    }).join('');
    const themes = DB.themes.map(t => {
      const r = themeRank(t, p), l = sortList(all.filter(s => inTheme(s, t)), 'new'), s = l.find(x => !isRead(p, x.id)) || l[0];
      return s ? `<a class="ex-cat" href="#/t/${encodeURIComponent(t.id)}" data-pv="${esc(s.id)}" style="--cc:${esc(t.color)}"><div class="cover">${coverArt(s)}</div><span><b>${t.icon} ${esc(t.name)}</b><small>${r.medal ? r.medal[1] + ' ' : ''}${r.n ? `${r.n}/${l.length} izlendi` : `${l.length} video`}</small></span></a>` : '';
    }).join('');
    const lands = DB.countries.map(c => `<a class="cat-tile land" href="#/c/${encodeURIComponent(c.id)}" style="--cc:${esc((c.colors || [])[0] || 'var(--c)')}">${flag(c)}<b>${c.emoji || '🌍'} ${esc(c.name)}</b><small>${all.filter(s => s.country === c.id).length} video</small></a>`).join('');
    body = `<a class="menu-item rec-cta" href="#/people"><span>👩</span><b>Kişiler</b><small>${people().length} karakter, kanallar ve ilişki haritası →</small></a>
      <a class="menu-item rec-cta" href="#/sesler"><span>🔊</span><b>Sahne sesleri</b><small>Kısa ses klipleri →</small></a>
      <h2 class="sec-title">🎬 Nerede geçsin?</h2><div class="shelf ex-places">${places.map(([k, lb, n]) => `<a class="ex-pl" href="#/y/${k}" style="${bgStyle(k)}"><b>${lb}</b>${n > 0 ? `<small>${n} video</small>` : ''}</a>`).join('')}</div>
      ${themes ? `<h2 class="sec-title">🎭 Temalar</h2><div class="ex-cats">${themes}</div>` : ''}
      <h2 class="sec-title">🗂️ Kategoriler <a class="btn" href="#/" data-pick="all">Tümü (${all.length})</a></h2><div class="ex-cats">${tiles}</div>
      ${DB.places.length ? `<h2 class="sec-title">📍 Bilinen mekânlar</h2><div class="ex-cats sm">${DB.places.map(placeTile).join('')}</div>` : ''}
      ${lands ? `<h2 class="sec-title">🌍 Ülkeler</h2><div class="cat-grid">${lands}</div>` : ''}`;
  }
  view.innerHTML = bar + `<div id="ex-body">${body}</div>`;
  const set = (g, k) => { if (g === 'clear') exF = {}; else if (!k || exF[g] === k) delete exF[g]; else exF[g] = k; const b = view.querySelector('.ex-bar'), x = b.scrollLeft; catsView(); view.querySelector('.ex-bar').scrollLeft = x; };
  view.querySelector('.ex-bar').onclick = e => { const b = e.target.closest('[data-ex]'); if (b) set(...b.dataset.ex.split(':')); };
  $('#ex-place').onchange = e => { delete exF.place; set('place', e.target.value); };
  view.querySelectorAll('[data-pick]').forEach(a => a.onclick = () => { cat = a.dataset.pick; showAll = true; });
}
// kategorileri aşan tema sayfası: #/t/<tema>
function themeView(id) {
  renderCats(false);
  const t = DB.themes.find(x => x.id === id);
  if (!t) { view.innerHTML = emptyBox('🎭', 'Tema bulunamadı.'); return; }
  const l = sortList(allStories().filter(s => inTheme(s, t)), 'new'), rank = themeRank(t);
  const byCat = DB.categories.map(c => [c, l.filter(s => s.category === c.id)]).filter(x => x[1].length).sort((a, b) => b[1].length - a[1].length);
  const draw = c => {
    const at = view.querySelector('.catstrip.one')?.scrollLeft || 0, m = c ? l.filter(s => s.category === c) : l;
    view.innerHTML = `<h2 class="sec-title"><span class="cdot" style="--cc:${esc(t.color)}"></span>${t.icon} ${esc(t.name)} <small class="meta">(${m.length})</small></h2>
      ${playBtns(t.name, m.slice(0, 100).map(s => s.id))}${t.desc ? `<p class="cat-desc">${esc(t.desc)}</p>` : ''}
      <div class="tm-line"><span>${rank.medal ? `${rank.medal[1]} ${rank.medal[2]}` : '🎭 Tema ustalığı'}</span><div class="yh-bar"><i style="width:${rank.pct}%"></i></div><small class="meta">${rank.text}</small></div>
      ${byCat.length > 1 ? `<div class="catstrip one">${byCat.map(([k, x]) => `<button class="chip cc-chip${k.id === c ? ' on' : ''}" data-tc="${esc(k.id)}" aria-pressed="${k.id === c}" style="--cc:${catColor(k.id)}">${k.icon} ${esc(k.name)} <small>${x.length}</small></button>`).join('')}</div>` : ''}${grid(m, 'Bu temada henüz video yok.', '🎭')}`;
    const strip = view.querySelector('.catstrip.one'); if (strip) strip.scrollLeft = at;
    view.querySelectorAll('[data-tc]').forEach(b => b.onclick = () => draw(b.dataset.tc === c ? '' : b.dataset.tc));
  };
  draw('');
  scrollTo(0, 0);
}
// bir yerde geçen bütün sahneler: #/y/<yer>
function sceneView(k) {
  renderCats(false);
  if (!SC_PLACES[k]) { view.innerHTML = emptyBox('📍', 'Yer bulunamadı.'); return; }
  const ix = scxGet(), lb = SC_PLACES[k][0], head = extra => `<section class="ex-hero" style="${bgStyle(k)}"><div><small>Bu yerde geçenler</small><h1>${lb}</h1>${extra}</div></section>`;
  if (!ix) {
    view.innerHTML = head('<p>Sahneler taranıyor… (yalnızca ilk seferde)</p>');
    const at = location.hash;
    scxReady().then(() => { if (location.hash === at) sceneView(k); }).catch(() => { if (location.hash === at) view.innerHTML = head('<p>📡 Metinler yüklenemedi. Bağlantını kontrol et.</p>'); });
    return;
  }
  const l = allStories().filter(s => ix[s.id]?.p.includes(k)), main = sortList(l.filter(s => ix[s.id].p[0] === k), 'new'), rest = sortList(l.filter(s => ix[s.id].p[0] !== k), 'new');
  const who = tally(l.flatMap(s => peopleOf(s).map(q => q.id))).slice(0, 12).map(([id]) => people().find(q => q.id === id));
  view.innerHTML = head(`<p>${l.length} video · ${l.filter(s => ix[s.id].n).length} gece, ${l.filter(s => !ix[s.id].n).length} gündüz</p>${playBtns(lb, [...main, ...rest].slice(0, 100).map(s => s.id))}`) +
    (who.length > 2 ? `<h2 class="sec-title">👩 Burada en çok görülenler</h2><div class="halos">${who.map(q => halo(q, progress())).join('')}</div>` : '') +
    (main.length ? `<h2 class="sec-title">🎬 Çoğu burada geçen <small class="meta">(${main.length})</small></h2>${grid(main)}` : '') +
    (rest.length ? `<h2 class="sec-title">🚪 Yolu buradan geçen <small class="meta">(${rest.length})</small></h2>${grid(rest)}` : '');
  scrollTo(0, 0);
}

// --- 🔔 abonelik halkaları: izlenmemiş videosu olanın halkası renkli, dokununca o video açılır ---
const haloNew = (q, p) => sortList(q.stories.filter(s => !(p[s.id] > 0)), 'new')[0];
function halo(q, p, play) {
  const n = haloNew(q, p);
  return `<a class="halo${n ? ' new' : ''}" href="${play && n ? '#/s/' + encodeURIComponent(n.id) : '#/p/' + encodeURIComponent(q.id)}"><span>${avatar(q)}</span><small>${esc(q.name)}</small></a>`;
}
const subPeople = p => people().filter(q => subs()[q.id]).sort((a, b) => !!haloNew(b, p) - !!haloNew(a, p) || a.name.localeCompare(b.name, 'tr'));
const haloRow = p => { const l = subPeople(p); return l.length ? `<div class="halos">${l.map(q => halo(q, p, true)).join('')}</div>` : ''; };

// --- 📚 Kitaplık ---
function libView() {
  renderCats(false);
  const p = progress(), r = ratings(), wl = watching(p), ids = new Set(wl.map(x => x[0].id));
  const cont = [...wl, ...allStories().filter(s => p[s.id] > 0 && p[s.id] < 0.98 && !ids.has(s.id)).map(s => [s, p[s.id]])];
  const row = (t, l, href) => l.length ? `<h2 class="sec-title">${t}${href ? ` <a class="btn" href="#/${href}">Tümü</a>` : ''}</h2><div class="shelf">${l.slice(0, 12).map(([s, q]) => card(s, p, r, q)).join('')}</div>` : '';
  const w = l => l.map(s => [s]), L = LS.get('lists', []), M = moments();
  const html = haloRow(p) + row('▶ İzlemeye devam et', cont) + row('🕓 Daha sonra izle', w(later().map(byId)), 'later') + row('🔔 Aboneliklerinden', w(subFeed(p)), 'subs') +
    (M.length ? `<h2 class="sec-title">🔖 Son anların <a class="btn" href="#/moments">Tümü (${M.length})</a></h2><div class="moms">${M.slice(0, 3).map(momRow).join('')}</div>` : '') +
    row('🧡 Favoriler', w(favs().map(byId).filter(Boolean)), 'favs') +
    (L.length ? `<h2 class="sec-title">📚 Listelerim <a class="btn" href="#/lists">Tümü</a></h2><div class="menu">${L.slice(0, 4).map(l => `<a class="menu-item" href="#/l/${encodeURIComponent(l.id)}"><span>📚</span><b>${esc(l.name)}</b><small>${l.ids.length} video</small></a>`).join('')}</div>` : '') +
    row('🕘 Son izlediklerin', w(LS.get('history', []).map(byId).filter(Boolean)), 'history');
  view.innerHTML = libTabs('lib') + (html || emptyBox('📚', 'Kitaplığın henüz boş. Video izledikçe, beğendikçe ve 🕓 dedikçe burası dolar.'));
}
function laterView() {
  renderCats(false);
  const l = later().map(byId), p = progress(), done = l.filter(s => isRead(p, s.id));
  view.innerHTML = libTabs('later') + `<h2 class="sec-title">🕓 Daha sonra izle <small class="meta">(${l.length})</small></h2>` +
    `<div class="actions">${playBtns('Daha sonra izle', l.map(s => s.id))}${done.length ? `<button class="btn" id="later-cl">✓ İzlenenleri çıkar (${done.length})</button>` : ''}</div>` + grid(l, 'Video sayfasındaki 🕓 düğmesine dokun; burada birikir.', '🕓');
  if (done.length) $('#later-cl').onclick = () => { LS.set('later', later().filter(x => !isRead(progress(), x))); laterView(); };
}
function subsView() {
  renderCats(false);
  const p = progress(), l = subFeed(p);
  view.innerHTML = libTabs('subs') + (subPeople(p).length ? haloRow(p) + `<h2 class="sec-title">🔔 İzlemediğin videolar <small class="meta">(${l.length})</small></h2>${playBtns('Abonelikler', l.map(s => s.id))}${grid(l, 'Hepsini izledin. Yeni video gelince burada görünür.', '✅')}`
    : emptyBox('🔔', 'Henüz abonelik yok. Bir karakterin sayfasında ya da videosunun altında “Abone ol”a dokun.'));
}
// kaydedilen anlar arka arkaya: her an, devamındaki iki cümleyle
async function momentsPlay(box) {
  box.hidden = false; box.innerHTML = '<div class="wt-wait">🎬 Hazırlanıyor…</div>';
  const M = moments().filter(m => byId(m.id)), items = [];
  for (const m of M) {
    const s = byId(m.id);
    if (s.lite) await loadCat(s.category).catch(() => {});
    if (s.lite) continue;
    const cs = wtBuild(s), i = cs.findIndex(c => c.raw === m.raw), fp = fxPlan(cs);
    if (i < 0) continue;
    cs.slice(i, i + 6).filter(c => c.k === 'text').slice(0, 3).forEach(c => items.push({ s, plan: cs.plan[c.sc], key: s.id + c.sc, c, fx: fp[cs.indexOf(c)], label: `<a href="#/s/${encodeURIComponent(s.id)}~${m.k}">🔖 ${esc(s.title)} →</a>` }));
  }
  if (!box.isConnected) return;
  if (!items.length) { box.innerHTML = '<div class="wt-wait">📡 Anlar yüklenemedi.</div>'; return; }
  const r = reel(box, items, { end: () => { box.hidden = true; box.innerHTML = ''; } });
  box.onclick = e => { if (!e.target.closest('a')) r.toggle(); };
  box.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// --- ❓ bölüm sonu sınavı: sahnede siluet, kendi sözleri; doğru yanıtta ışık açılır ---
function yolAsk(box, after) {
  const Y = yolGet(), c = Y.cur, Q = yolQuiz(c, yolState(Y).met);
  if (!Q.length) { yolPass(); after(); return; }
  let k = 0, ok = 0;
  const ask = () => {
    const q = Q[k], per = people().find(x => x.id === q.id), fig = figUrl(q.id);
    box.innerHTML = `<div class="wt-bg yq-bg">${fig ? stHtml(per.stories[0], { place: 'cinema', night: true, cast: [per], fx: 'bokeh' }, k + 1) : ''}</div><div class="wt-shade"></div>
      <div class="yq-box"><small>❓ Bölüm sonu · Kim bu? ${k + 1}/${Q.length}</small><p>${esc(q.clue)}</p><div class="wt-acts">${q.opts.map(o => `<button class="btn" data-a="${esc(o)}">${esc(o)}</button>`).join('')}</div></div>`;
    box.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
      const good = b.dataset.a === q.name;
      if (good) ok++;
      box.querySelectorAll('[data-a]').forEach(x => { x.disabled = true; if (x.dataset.a === q.name) x.classList.add('good'); else if (x === b) x.classList.add('bad'); });
      box.querySelector('.yq-bg').classList.add('show');
      const im = box.querySelector('.st-p img'); if (im) im.src = figUrl(q.id, good ? 'g' : 's');
      setTimeout(() => { if (box.isConnected && !box.hidden) { k++; k < Q.length ? ask() : end(); } }, 1700);
    });
  };
  const end = () => {
    const good = ok >= 2;
    box.innerHTML = `<div class="yq-box"><small>Bölüm ${c.n} · ${esc(c.title)}</small><p>${good ? `✓ ${ok}/${Q.length} doğru, bölüm kapandı!` : `${ok}/${Q.length} doğru. En az 2 gerekli.`}</p><div class="wt-acts"><button class="btn primary">${good ? '🚪 Sıradaki bölümü seç' : '↺ Yeniden dene'}</button></div></div>`;
    box.querySelector('button').onclick = () => { if (good) { yolPass(); after(); } else yolAsk(box, after); };
  };
  ask();
}
