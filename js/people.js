// CarmenHub - people, photos, profile, country and place screens
function peopleView() {
  renderCats(false);
  const q = $('#search').value.trim().toLocaleLowerCase('tr');
  let list = people();
  if (q) list = list.filter(p => [p.name, p.rels.join(' '), (p.traits || []).join(' '), p.look, p.likes].join(' ').toLocaleLowerCase('tr').includes(q));
  const pr = progress(), F = PEOPLE_F[pplF] ? pplF : 'all', count = k => list.filter(p => PEOPLE_F[k][1](p, pr)).length;
  const chips = Object.entries(PEOPLE_F).map(([k, [lb]]) => [k, lb, count(k)]).filter(([k, , n]) => n || k === F || k === 'all');
  list = list.filter(p => PEOPLE_F[F][1](p, pr)).sort((a, b) => b.stories.length - a.stories.length || a.name.localeCompare(b.name, 'tr'));
  const map = q || F !== 'all' ? '' : relMap(relEdges());
  view.innerHTML = (q ? '' : haloRow(pr)) + `<h2 class="sec-title">👩 Kanallar <small class="meta">(${list.length})</small></h2>` +
    (map ? `<details class="relmap"><summary>🕸️ İlişki haritası <small class="meta">· renkli çizgi: tanımlı ilişki, gri: aynı videoda</small></summary>${map}</details>` : '') +
    `<div class="pgal-f">${chips.map(([k, lb, n]) => `<button class="chip${k === F ? ' on' : ''}" data-pf="${k}" aria-pressed="${k === F}">${lb} <small>${n}</small></button>`).join('')}</div>` +
    (list.length ? `<div class="pgal">${list.map(p => galCard(p, pr)).join('')}</div>` : emptyBox('🔍', 'Kimse bulunamadı.'));
  view.querySelector('.pgal-f').onclick = e => { const b = e.target.closest('[data-pf]'); if (!b) return; const x = b.parentNode.scrollLeft; pplF = b.dataset.pf; peopleView(); view.querySelector('.pgal-f').scrollLeft = x; };
}
// galeri: portre kartı + süzgeçler (saç rengi ve beden, yazılı görünüşten)
let pplF = 'all';
const hairTxt = p => String(p.look || '').toLocaleLowerCase('tr').split(/[;,.(]/).filter(c => /saç|topuz|örgü|bukle|kuyruğ|atkuy|sarışın/.test(c)).join(',');
const PEOPLE_F = {
  all: ['👩 Hepsi', () => true],
  met: ['💞 Tanıştıklarım', (p, pr) => p.stories.some(s => isRead(pr, s.id))],
  subs: ['🔔 Aboneliklerim', p => !!subs()[p.id]],
  hook: ['🪝 Seni bekleyenler', (p, pr) => !!p.ledger?.sonraki && p.stories.some(s => isRead(pr, s.id))],
  fresh: ['🆕 Yeni', p => p.stories.some(isNewS)],
  blonde: ['Sarışın', p => /sarı(?!l)|platin|bal (sarısı|köpüğü|rengi)/.test(hairTxt(p))],
  brown: ['Kumral', p => /kumral|kestane|kahve/.test(hairTxt(p))],
  black: ['Siyah saçlı', p => /siyah|kuzgun/.test(hairTxt(p))],
  red: ['Kızıl', p => /kızıl|bakır|kınalı/.test(hairTxt(p))],
  plump: ['Balık etli', p => /balık etli|tombul/i.test(p.look || '')],
  mature: ['40 yaş üstü', p => p.age >= 40]
};
const galCard = (p, pr) => {
  const read = p.stories.filter(s => isRead(pr, s.id)).length, say = (String(p.voice || '').match(/"([^"]{7,48})"/) || [])[1];
  return `<a class="pcard" href="#/p/${encodeURIComponent(p.id)}" style="--h:${hue(p.name)}">
    ${portraitOf(p, true) ? `<img src="${portraitOf(p, true)}" alt="" loading="lazy">` : `<span class="pc-l">${esc(p.name[0])}</span>`}
    <span class="pc-n">${subs()[p.id] ? '🔔 ' : ''}🎬 ${read ? read + '/' : ''}${p.stories.length}</span>
    <span class="pc-b"><b>${esc(p.name)}${p.age ? ', ' + p.age : ''}</b><small>${esc(p.rels[0] || '')}</small>${say ? `<i>“${esc(say)}”</i>` : ''}</span></a>`;
};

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
    return { p, x, key, lock: need > 0 && !refs.has(key) && !K.open.includes(key) ? `🔒 ${p.name} · ${need} video daha` : '' };
  });
  const got = sortList([...p.stories], 'old').flatMap(s => storyPhotos(s).filter(r => !r.ref && r.p.id === p.id).map((r, j) => {
    const key = s.id + '@' + j;
    return { p, x: r.x, key, sid: s.id, lock: isRead(pr, s.id) || K.open.includes(key) ? '' : `🔒 “${s.title}” videosunda` };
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

// görünüş cümleleri gruplara ayrılır; saç ve göz rengine örnek nokta konur
const LOOK_G = [
  ['scent', '🌸', 'Koku', /koku(su|lu)|^(terebentin|kakule)$/],
  ['hair', '💇‍♀️', 'Saç', /saç|topuz|örgü|bukle|kuyruğ|atkuy|sarışın|k[aâ]h?kül/],
  ['face', '👁️', 'Yüz', /^(?!.*(göğüs|göğs|meme|uyluk|kalça)).*(göz|yüz(?!ücü|me|ük)|yanak|yanağ|dudak|dudağ|kaş|burun|burn|çil(?!e)|gamze|kirpik|(^|\s)(açık|geniş)? ?alın|çene|gülüş|dişler)/],
  ['style', '👗', 'Stil', /elbise|payet|dantel|korse|jartiyer|papyon|blazer|atlet(?!ik)|bluz|gömlek|ceket|etek|kazak|tişört|pijama|önlük|takım|topuklu|çorap|ruj|küpe|kolye|yüzük|halka|dövme|hızma|inci|eldiven|kumaş|saten|kadife|ipek|giyin|giyer|forma|tulum|kimono|şapka|fular/],
  ['body', '✨', 'Beden', /./]
];
const SWATCH = [[/turkuaz/, '#3fb9c0'], [/platin|beyaz sarı/, '#f1ead8'], [/kızıl/, '#b8431f'], [/bakır/, '#c8622c'], [/mavi|lacivert/, '#6fa8dc'], [/yeşil/, '#4f9d69'], [/(^|\s)ela(\s|$)/, '#9a7b3c'], [/bal |kehribar/, '#d99a35'], [/sarı(?!l)/, '#f2cc5c'], [/kumral/, '#9c7046'], [/kestane/, '#7a4226'], [/kahve/, '#6d4329'], [/pembe/, '#f3a3bd'], [/gri|gümüş/, '#a9adba'], [/siyah|kuzgun|kara /, '#1d1b22']];
const cap = x => x[0].toLocaleUpperCase('tr') + x.slice(1);
const lookGroups = v => {
  const out = new Map(LOOK_G.map(g => [g[0], []]));
  for (const c of (String(v || '').match(/(?:\([^)]*\)|"[^"]*"|[^;,("]|[("])+/g) || []).map(x => x.trim()).filter(Boolean)) out.get(LOOK_G.find(g => g[3].test(c.toLocaleLowerCase('tr')))[0]).push(c);
  return LOOK_G.filter(g => out.get(g[0]).length).sort((a, b) => ['hair', 'face', 'body', 'style', 'scent'].indexOf(a[0]) - ['hair', 'face', 'body', 'style', 'scent'].indexOf(b[0])).map(g => [...g.slice(0, 3), out.get(g[0])]);
};
const swatch = c => { const l = c.toLocaleLowerCase('tr'), m = /saç|topuz|örgü|bukle|kuyruğ|göz(?!lük)/.test(l) && SWATCH.find(([re]) => re.test(l)); return m ? `<i class="pf-sw" style="background:${m[1]}"></i>` : ''; };
const tally = a => [...a.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1]);

function profile(id) {  renderCats(false);
  const p = people().find(x => x.id === id);
  if (!p) { view.innerHTML = emptyBox('🤷', 'Kişi bulunamadı.'); return; }
  const list = sortList([...p.stories], 'new');
  const pr = progress();
  const L = p.ledger || {}, first = list[list.length - 1], last = list[0];
  const lrow = (ic, label, v) => v ? `<div class="row"><span>${ic} ${label}</span><div>${v}</div></div>` : '';
  const slink = s => `<a href="#/s/${encodeURIComponent(s.id)}">${esc(s.title)}</a> <span class="meta">${esc(s.date || '')}</span>`;
  const rels = relsOf(p).map(r => [r, people().find(x => x.id === r.other)]).filter(x => x[1])
    .sort((a, b) => b[0].types.length - a[0].types.length || b[0].shared - a[0].shared);
  const ids = new Set(list.map(s => s.id)), pls = DB.places.filter(m => (m.stories || []).some(x => ids.has(x)));
  const tl = [...list].reverse().map(s => `<li><a href="#/s/${encodeURIComponent(s.id)}"><span class="tl-date">${esc(s.date || '—')}</span><span>${catOf(s.category).icon}</span><b>${esc(s.title)}</b>${isRead(pr, s.id) ? ' <span class="meta">✓</span>' : ''}</a></li>`).join('');
  const parts = v => String(v || '').split(/;\s*/).map(x => x.trim()).filter(Boolean);
  const quotes = v => {
    const q = [...String(v || '').matchAll(/"([^"]+)"/g)].map(m => m[1]), lead = String(v || '').replace(/"[^"]+"/g, '').replace(/[\s:;,.]+$/, '').trim();
    return (lead ? `<p class="pp-lead">${esc(lead)}</p>` : '') + (q.length ? `<div class="pp-say">${q.map(x => `<div class="bub">“${esc(x)}”</div>`).join('')}</div>` : '');
  };
  const co = countryOf(p.country);
  const read = list.filter(s => isRead(pr, s.id)).length;
  const alb = albumOf(p, pr);
  const old = [...list].reverse(), next = old.find(s => pr[s.id] > 0 && !isRead(pr, s.id)) || old.find(s => !isRead(pr, s.id));
  const say = (String(p.voice || '').match(/"([^"]{7,70})"/) || [])[1];
  const catN = tally(list.map(s => s.category)).map(([k, n]) => [catOf(k), n]), tagN = tally(list.flatMap(s => s.tags || [])).slice(0, 8);
  const bars = l => `<div class="pf-bars">${l.map(([c, n]) => `<div><span>${c.icon} ${esc(c.name)}</span><i><b style="width:${Math.round(n / l[0][1] * 100)}%"></b></i><small>${n}</small></div>`).join('')}</div>`;
  const LG = lookGroups(p.look), tile = (ic, lb, v) => v ? `<div class="pf-tile"><small>${ic} ${lb}</small><div>${v}</div></div>` : '';
  const brief = k => { const g = LG.find(x => x[2] === k); const v = g && (g[3].find(x => /göz(?!lük)/i.test(x)) || g[3][0]); return v ? swatch(v) + esc(cap(v)) : ''; };
  const sum = `<div class="pf-tiles">${LG.slice(0, 3).map(g => tile(g[1], g[2], brief(g[2]))).join('')}${tile('💗', 'En sevdiği', p.likes ? esc(cap(parts(p.likes)[0])) : '')}</div>
    ${rels.length ? `<h4 class="pp-sub">🕸️ Yakın çevresi</h4><div class="pf-circle">${rels.slice(0, 6).map(([r, q]) => `<a href="#/p/${encodeURIComponent(q.id)}">${avatar(q)}<b>${esc(q.name)}</b><small>${esc(r.types[0] || 'aynı videoda')}</small></a>`).join('')}</div>` : ''}
    <h4 class="pp-sub">🗂️ Birlikte en çok</h4>${bars(catN.slice(0, 4))}
    ${tagN.length ? `<h4 class="pp-sub">🏷️ Sık geçen etiketler</h4><div class="tags pp-chips">${tagN.map(([k, n]) => `<span class="tag">${esc(k)}${n > 1 ? ` <small>×${n}</small>` : ''}</span>`).join('')}</div>` : ''}`;
  const S = [
    ['stories', '🎬', 'Videoları', list.length, playBtns(p.name, old.map(s => s.id)) + grid(list)],
    ['sum', '🪪', 'Özet', '', sum],
    p.look && ['look', '👁️', 'Görünüş', '', `<div class="pf-look">${LG.map(([, ic, lb, v]) => `<div><h4>${ic} ${lb}</h4><ul>${v.map(x => `<li>${swatch(x)}${esc(cap(x))}</li>`).join('')}</ul></div>`).join('')}</div>`],
    p.voice && ['voice', '🗣️', 'Konuşması', '', quotes(p.voice)],
    p.likes && ['likes', '💗', 'Sevdikleri', '', `<ul class="pp-list">${parts(p.likes).map(x => `<li>${esc(cap(x))}</li>`).join('')}</ul>`],
    p.intro && ['intro', '📝', 'Tanıtım', '', `<div class="text">${fmtBook(p.intro)}</div>`],
    alb.length && ['photos', '📸', 'Fotoğrafları', `${alb.filter(a => !a.lock).length}/${alb.length}`, (() => {
      const sec = (l, h) => l.length ? `${h}<div class="ph-grid">${l.map(a => phPanel(p, a.x, alb.indexOf(a), true, 0, a.lock)).join('')}</div>` : '';
      const keys = phKeys().n;
      return `<p class="meta">Kareler izledikçe açılır: 🔥 1 video, 🔥🔥 2, 🔥🔥🔥 3.${keys ? ` · 🔑 ${keys} anahtarın var: kilitli bir kareye dokun.` : ''}</p>`
        + sec(alb.filter(a => !a.sid), '') + sec(alb.filter(a => a.sid), '<h4 class="pp-sub">📱 Ondan gelenler</h4>');
    })()],
    ['ledger', '📒', 'Durum defteri', '', `<div class="rows ledger">
      ${lrow('1️⃣', 'İlk video', first && slink(first))}
      ${list.length > 1 ? lrow('🕘', 'Son video', slink(last)) : ''}
      ${lrow('🎈', 'Kondom', esc(L.kondom || ''))}
      ${lrow('🛑', 'Güvenli kelime', esc(L.kelime || ''))}
      ${lrow('🚧', 'Sınırlar', esc(L.sinir || ''))}
      ${lrow('🪝', 'Sıradaki', esc(L.sonraki || ''))}
    </div><div class="actions"><a class="btn" href="#/idea/${encodeURIComponent(p.id)}">💡 Bu kişiyle yeni video fikri</a></div>`],
    ['world', '🗺️', 'Dünyası', '', `<div class="rows">
      ${co ? `<div class="row"><span>🌍 Ülke</span><div><a href="#/c/${encodeURIComponent(p.country)}">${co.emoji || ''} ${esc(co.name)}</a></div></div>` : ''}
      ${lrow('🗂️', 'Kategoriler', bars(catN))}
      ${lrow('📍', 'Mekânlar', pls.map(m => `<a href="#/m/${encodeURIComponent(m.id)}">${m.icon || '📍'} ${esc(m.name)}</a>`).join(', '))}
    </div>`],
    rels.length && ['rels', '🕸️', 'İlişkileri', rels.length, `<div class="rel-list">${rels.map(([r, q]) => `<a class="rel" href="#/p/${encodeURIComponent(q.id)}">${avatar(q)}<div><b>${esc(q.name)}${q.age ? ', ' + q.age : ''}</b>
      <small>${esc(r.types.join(' · ') || 'aynı videoda')}${r.shared ? ` · ${r.shared} ortak video` : ''}</small></div></a>`).join('')}</div>`],
    ['tl', '🕰️', 'Zaman çizelgesi', '', `<ol class="timeline">${tl}</ol>`]
  ].filter(Boolean);
  // dört sekme: Videolar · Hakkında · Fotoğraflar · İlişkiler
  const sec1 = k => S.find(x => x[0] === k), about = ['sum', 'look', 'voice', 'likes', 'intro', 'ledger', 'world', 'tl'].map(sec1).filter(Boolean);
  const S4 = [sec1('stories'), ['about', 'ℹ️', 'Hakkında', '', about.map(([, ic, lb, , h], i) => `<details class="ab"${i < 3 ? ' open' : ''}><summary>${ic} ${lb}</summary>${h}</details>`).join('')], sec1('photos'), sec1('rels')].filter(Boolean);
  if (!S4.some(x => x[0] === profTab)) profTab = 'stories';
  view.innerHTML = `<article class="reader profile">
    <div class="ch-ban" style="--cc:hsl(${hue(p.name)} 45% 40%)"><div class="rl" id="chban"><div class="wt-bg">${stHtml(last, trPlan(p, last), 1)}</div></div><button class="btn primary" id="chplay">▶ Fragman</button>${voBtn('wt-b ch-vo')}${fxBtn('wt-b ch-vo ch-fx', 'data-fx')}</div>
    <div class="ch-id">${avatar(p, ' big')}<div><h1>${esc(p.name)}${p.age ? ', ' + p.age : ''}</h1>
        <div class="pf-rel">${esc(p.rels[0] || '')}${co ? ` · ${co.emoji || '🌍'} ${esc(co.name)}` : ''}</div><small class="meta">🎬 ${list.length} video${subs()[p.id] ? ` · 🔔 ${esc(subs()[p.id])}` : ''}</small></div>${subBtn(p.id)}</div>
    ${say ? `<q class="ch-say">${esc(say)}</q>` : ''}${traitChips(p)}
    <div class="pf-prog"><span>🎬 ${read}/${list.length} video izlendi</span><i><b style="width:${list.length ? Math.round(read / list.length * 100) : 0}%"></b></i></div>
    ${L.sonraki && read ? `<div class="pf-hook"><b>🪝 Seni bekliyor</b>${esc(L.sonraki)}</div>` : ''}
    <div class="pf-cta">${next ? `<a class="btn primary" href="#/s/${encodeURIComponent(next.id)}">${pr[next.id] > 0 ? '▶ Devam et' : read ? '▶ Sıradaki video' : '▶ Tanış'}<small>${esc(next.title)}</small></a>` : `<a class="btn primary" href="#/idea/${encodeURIComponent(p.id)}">💡 Hepsini izledin<small>Yeni video fikri üret</small></a>`}</div>
    <div class="ptabs ch-tabs" role="tablist">${S4.map(([k, ic, lb, n]) => `<button class="ptab${k === profTab ? ' on' : ''}" data-pt="${k}" role="tab"><span class="pt-ic">${ic}</span><b>${lb}</b>${n ? `<small>${n}</small>` : ''}</button>`).join('')}</div>
    <section class="ppanel" id="ppanel"></section>
  </article>`;
  const show = k => {
    profTab = k;
    const sec = S4.find(x => x[0] === k);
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
  let tr = null;
  const ban = $('#chban'), still = () => { tr?.stop(); tr = null; ban.classList.remove('paused'); ban.innerHTML = `<div class="wt-bg">${stHtml(last, trPlan(p, last), 1)}</div>`; $('#chplay').hidden = false; };
  $('#chplay').onclick = () => { $('#chplay').hidden = true; tr = reel(ban, trItems(p, last), { end: still }); };
  ban.onclick = () => tr?.toggle();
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
    <b>📍 ${esc(x.name)}</b><small>${inC.filter(s => s.city === x.id).length} video</small><p>${esc(x.desc || '')}</p></a>`).join('');
  const mats = Object.entries(c.materials || {}).map(([k, v]) => `<details class="mat"><summary>${MAT_LABEL[k] || esc(k)} <small class="meta">${v.length}</small></summary><div class="tags">${v.map(x => `<span class="tag trait">${esc(x)}</span>`).join('')}</div></details>`).join('');
  const byCat = DB.categories.map(k => [k, list.filter(s => s.category === k.id)]).filter(x => x[1].length);
  view.innerHTML = `<section class="land-hero" style="--f1:${esc(col[0] || '#555')};--f2:${esc(col[1] || '#999')};--f3:${esc(col[2] || '#333')}">
    <div class="lh-body">${flag(c)}<small>${c.capital ? 'Başkent ' + esc(c.capital) : ''}${c.language ? ' · ' + esc(c.language) : ''}</small>
      <h1>${c.emoji || '🌍'} ${esc(c.name)}</h1>${c.desc ? `<p>${esc(c.desc)}</p>` : ''}</div></section>
  ${cities ? `<h2 class="sec-title">🗺️ Şehirler</h2><div class="cities">${cities}</div>` : ''}
  ${DB.places.some(m => m.country === id) ? `<h2 class="sec-title">📍 Mekânlar</h2><div class="cat-grid">${DB.places.filter(m => m.country === id).map(placeTile).join('')}</div>` : ''}
  ${mats ? `<h2 class="sec-title">🧺 Malzemeler</h2><div class="mats">${mats}</div>` : ''}
  ${women.length ? `<h2 class="sec-title">👩 ${esc(c.name)}lı kadınlar (${women.length})</h2><div class="shelf people-shelf">${women.map(personCard).join('')}</div>` : ''}
  <h2 class="sec-title">📖 ${city ? esc(city.name) + "'de geçenler" : 'Videolar'} <small class="meta">(${list.length})</small>${city ? ` <a class="btn" href="#/c/${encodeURIComponent(id)}">Tümü</a>` : ''}</h2>` +
    (byCat.length ? `<div class="catstrip sm">${byCat.map(([k, l]) => `<span class="chip cc-chip" style="--cc:${catColor(k.id)}">${k.icon} ${esc(k.name)} <small>${l.length}</small></span>`).join('')}</div>` + grid(list)
      : emptyBox('📭', city ? 'Bu şehirde geçen video henüz yok.' : 'Bu ülkede geçen video henüz yok.'));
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
  view.innerHTML = `<section class="ex-hero" style="${bgStyle(placeKey(m))}"><div><h1>${m.icon || '📍'} ${esc(m.name)}</h1>
    ${co ? `<div class="meta"><a href="#/c/${encodeURIComponent(co.id)}${m.city ? '/' + encodeURIComponent(m.city) : ''}">${co.emoji || '🌍'} ${esc(co.name)}${city ? ' · ' + esc(city) : ''}</a></div>` : ''}
    ${m.desc ? `<p>${esc(m.desc)}</p>` : ''}${playBtns(m.name, list.map(s => s.id))}</div></section>
    ${women.length ? `<h2 class="sec-title">👩 Burada görülenler (${women.length})</h2><div class="shelf people-shelf">${women.map(personCard).join('')}</div>` : ''}
    <h2 class="sec-title">🎬 Burada geçen ya da anılan videolar <small class="meta">(${list.length})</small></h2>${grid(list, 'Bu mekânda henüz video yok.', '📍')}`;
  scrollTo(0, 0);
}
