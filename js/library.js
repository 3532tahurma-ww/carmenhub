// CarmenHub - health report, favourites, lists, quotes, stats, backup, more, import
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
    fetch('kurallar/etiketler.md').then(r => r.ok ? r.text() : '').then(md => { tagDict = parseDict(md); }).catch(() => { tagDict = new Set(); })
      .finally(() => { if (location.hash.startsWith('#/health')) healthView(); });
  }
  const all = allStories(), ps = people(), now = Date.now();
  const cnt = {}, last = {}, tags = {};
  all.forEach(s => {
    cnt[s.category] = (cnt[s.category] || 0) + 1;
    if (String(s.date || '') > (last[s.category] || '')) last[s.category] = String(s.date || '');
    (s.tags || []).forEach(t => { const o = tags[t] ??= { n: 0, cats: new Set(), hug: true }; o.n++; o.cats.add(s.category); o.hug &&= /^(carmen|deephug)-/.test(s.id); });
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
  const offDict = dict ? Object.keys(tags).filter(t => !dict.has(t) && !tags[t].hug).sort((a, b) => tags[b].n - tags[a].n) : [];
  const chips = (list, click) => list.length ? `<div class="tags">${list.map(t => `<span class="tag"${click ? ` data-tag="${esc(t)}"` : ''}>#${esc(t)}${tags[t] ? ` <small>${tags[t].n}</small>` : ''}</span>`).join('')}</div>` : '<p class="meta">Yok.</p>';
  view.innerHTML = `<div class="health"><h2 class="sec-title">🩺 Sağlık raporu</h2>
    <p class="meta">Neyi yazmalıyım? Az videosu olan, uzun süredir dokunulmamış ya da yarım kalmış yerler.</p>
    <div class="stat-tiles">
      ${tile(all.length, 'video')}${tile(DB.categories.length, 'kategori')}${tile(ps.length, 'kişi')}
      ${tile(one.length, 'tek videolu kişi')}${tile(hooks.length, 'açık kanca')}${tile(dict ? unused.length : '…', 'kullanılmamış etiket')}
    </div>
    <h2 class="sec-title">🪝 Açık kancalar (${hooks.length})</h2>
    ${hooks.length ? `<ul class="hooks">${hooks.map(p => `<li>${plink(p)} ${esc(p.ledger.sonraki)} <a class="btn" href="#/idea/${encodeURIComponent(p.id)}">💡</a></li>`).join('')}</ul>` : emptyBox('🪝', 'Profillerde "ledger.sonraki" yok.')}
    <h2 class="sec-title">🗂️ Kategoriler · en azdan çoğa</h2>${catsAsc.map(([c, n]) => hb(catLink(c), n, maxC)).join('')}
    <h2 class="sec-title">⏳ En uzun süredir yazılmayanlar</h2>
    <div class="rows">${stale.map(([c, d]) => `<div class="row"><span>${catLink(c)}</span><div>${d ? esc(d) + ' · ' + ago(d) : 'hiç'} · ${cnt[c.id] || 0} video</div></div>`).join('')}</div>
    ${lands ? `<h2 class="sec-title">🌍 Ülkeler ve şehirler</h2>${lands}` : ''}
    ${places ? `<h2 class="sec-title">📍 Mekânlar</h2>${places}` : ''}
    <h2 class="sec-title">👩 Tek videosu olan kişiler (${one.length})</h2>
    ${one.length ? `<div class="tags">${one.map(plink).join('')}</div>` : '<p class="meta">Yok.</p>'}
    <h2 class="sec-title">🪪 Profili olmayan kişiler (${noProf.length})</h2>
    ${noProf.length ? `<div class="tags">${noProf.map(plink).join('')}</div>` : '<p class="meta">Herkesin profili var.</p>'}
    ${noStory.length ? `<h2 class="sec-title">📭 Profili var, videosu yok (${noStory.length})</h2><div class="tags">${noStory.map(q => `<span class="tag trait">${esc(q.name)}${q.age ? ', ' + q.age : ''}</span>`).join('')}</div>` : ''}
    <h2 class="sec-title">🏷️ Hiç kullanılmamış etiketler (${dict ? unused.length : '…'})</h2>
    ${dict ? chips(unused) : `<p class="meta">${tagDict === undefined ? 'Etiket sözlüğü yükleniyor…' : 'kurallar/etiketler.md okunamadı.'}</p>`}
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

// Kitaplık sekmeleri (genel bakış, daha sonra izle ve abonelikler: explore.js)
const libTabs = on => `<div class="catstrip libtabs">${[['lib', '📚 Genel'], ['later', '🕓 Daha sonra izle'], ['subs', '🔔 Abonelikler'], ['favs', '🧡 Favoriler'], ['history', '🕘 Geçmiş'], ['lists', '📚 Listelerim'], ['moments', '🔖 Anlar'], ['quotes', '💬 Alıntılar']]
  .map(([k, n]) => `<a class="chip${k === on ? ' on' : ''}" href="#/${k}">${n}</a>`).join('')}</div>`;
function favsView() {
  renderCats(false);
  const R = ratings();
  const list = favs().map(byId).filter(Boolean);
  const top = sortList(allStories().filter(s => R[s.id]), 'rating', R);
  view.innerHTML = libTabs('favs') + `<h2 class="sec-title">🧡 Favoriler</h2>${grid(list, 'Favori videon yok. Bir videoda “🤍 Favorilere ekle”ye dokun.', '🧡')}` +
    `<h2 class="sec-title">⭐ En sevdiklerim</h2>${grid(top, 'Bir videoya yıldız verince burada sıralanır.', '⭐')}`;
}

function listsView() {
  renderCats(false);
  const L = LS.get('lists', []);
  view.innerHTML = libTabs('lists') + `<h2 class="sec-title">📚 Listelerim</h2>
    <div class="row2"><input id="newlist" placeholder="Yeni liste adı (ör. Bu hafta)"><button class="btn primary" id="mklist">＋ Oluştur</button></div>
    ${L.length ? `<div class="menu">${L.map(l => `<a class="menu-item" href="#/l/${encodeURIComponent(l.id)}"><span>📚</span><b>${esc(l.name)}</b><small>${l.ids.length} video</small></a>`).join('')}</div>` : emptyBox('📚', 'Henüz liste yok. Yukarıdan bir tane oluştur.')}`;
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
    <button class="btn" id="ldel">🗑️ Sil</button><button class="btn" id="lren">✏️ Ad</button></h2>${playBtns(l.name, l.ids.filter(byId))}
    ${grid(l.ids.map(byId).filter(Boolean), 'Bu liste boş. Bir videoda “📚 Listeye ekle”ye dokun.', '📚')}`;
  $('#lren').onclick = () => {
    const n = prompt('Listenin yeni adı:', l.name);
    if (!n?.trim()) return;
    l.name = n.trim(); LS.set('lists', L); listDetail(id);
  };
  $('#ldel').onclick = () => {
    if (!confirm(`“${l.name}” listesi silinsin mi? (Videolar silinmez.)`)) return;
    LS.set('lists', L.filter(x => x.id !== id));
    location.hash = '#/lists';
  };
}

function quotesView() {
  renderCats(false);
  const Q = LS.get('quotes', []), N = LS.get('notes', {});
  const link = id => `<a href="#/r/${encodeURIComponent(id)}">${esc(byId(id)?.title || id)}</a>`;
  const notes = Object.entries(N);
  view.innerHTML = libTabs('quotes') + `<h2 class="sec-title">💬 Alıntılarım (${Q.length})</h2>` +
    (Q.length ? Q.map((q, i) => `<blockquote class="quote">${esc(q.text)}<footer>— ${link(q.id)} · ${esc(q.date)}<button class="icon-btn" data-delq="${i}" title="Sil">✕</button></footer></blockquote>`).join('')
      : emptyBox('💬', '“📖 Metni oku” ekranında bir parçayı seç, “💬 Alıntıla”ya dokun.')) +
    `<h2 class="sec-title">📝 Notlarım (${notes.length})</h2>` +
    (notes.length ? notes.map(([id, t]) => `<blockquote class="quote note-q">${esc(t)}<footer>— ${link(id)}</footer></blockquote>`).join('')
      : emptyBox('📝', 'Videoların altındaki “📝 Notum” alanına yazdıkların burada görünür.'));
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
    return pairs.map(([l, n]) => `<div class="hbar"><span>${l}</span><div><i style="width:${n / max * 100}%"></i></div><b>${n}</b></div>`).join('') || emptyBox('📊', 'İzledikçe burası dolacak.');
  };
  const top = obj => Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, 10);
  const cc = {}, tc = {};
  started.forEach(s => { cc[s.category] = (cc[s.category] || 0) + 1; (s.tags || []).forEach(t => tc[t] = (tc[t] || 0) + 1); });
  const ids = new Set(started.map(s => s.id));
  const per = people().map(x => [x, x.stories.filter(s => ids.has(s.id)).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 10)
    .map(([x, n]) => [`<a href="#/p/${encodeURIComponent(x.id)}">${esc(x.name)}${x.age ? ', ' + x.age : ''}</a>`, n]);
  view.innerHTML = `<h2 class="sec-title">📊 İstatistikler</h2>
    <div class="stat-tiles">
      ${tile(`${read.length}/${all.length}`, 'izlenen video')}
      ${tile(started.length - read.length, 'yarım kalan')}
      ${tile(wr.toLocaleString('tr'), 'izlenen kelime')}
      ${tile('~' + (Math.round(wr / 200 / 6) / 10).toLocaleString('tr') + ' sa', 'izleme süresi')}
      ${tile('%' + Math.round(read.length / Math.max(1, all.length) * 100), 'kütüphane bitti')}
      ${tile(favs().length, 'favori')}
      ${tile(rv.length ? (rv.reduce((a, b) => a + b, 0) / rv.length).toFixed(1) + ' ⭐' : '—', rv.length + ' puan')}
      ${tile(LS.get('quotes', []).length, 'alıntı')}
    </div>
    <h2 class="sec-title">🗂️ En çok izlediğin kategoriler</h2>${bars(top(cc).map(([c, n]) => [catOf(c).icon + ' ' + esc(catOf(c).name), n]))}
    <h2 class="sec-title">👩 En çok izlediğin kişiler</h2>${bars(per)}
    <h2 class="sec-title">🏷️ En çok izlediğin etiketler</h2>${bars(top(tc).map(([t, n]) => ['#' + esc(t), n]))}`;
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
  if (!confirm(`${String(d.date).slice(0, 10)} tarihli yedek geri yüklensin mi?\n${n} içe aktarılmış video, favoriler, ilerleme, puanlar, notlar ve listeler şimdikilerin yerine geçer.`)) return;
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
      ${item('#/lib', '📚', 'Kitaplık', 'Devam et, favoriler, listeler, geçmiş')}
      ${item('#/yol', '🗺️', 'Zevk Seyirleri', 'Bölüm bölüm görevler, karakter albümü')}
      ${item('#/rec', '🔮', 'Ne izlesem?', 'Birkaç soru, sana uygun öneriler')}
      ${item('#/sesler', '🔊', 'Sahne sesleri', 'Kısa ses klipleri (deneme)')}
      ${item('#/stats', '📊', 'İstatistikler', 'İzleme özetin')}
      ${item('#/idea', '💡', 'Fikir kutusu', 'Yeni video için istem hazırla')}
      ${item('#/hooks', '🪝', 'Kancalar', 'Açık kalanlar ve devamları')}
      ${item('#/health', '🩺', 'Sağlık raporu', 'Neyi yazmalıyım?')}
      ${item('#/import', '📥', 'İçe aktar', 'JSON ile video ekle')}
    </div>
    <h2 class="sec-title">🔊 Seslendirme</h2><div class="panel" id="vo-box"></div>
    <h2 class="sec-title">Aa Yazı ayarları</h2><div id="rs-box"></div>
    <h2 class="sec-title">🔒 Gizlilik</h2>
    <div class="panel">
      ${pin ? `<p>PIN kilidi açık.</p><div class="actions"><button class="btn" id="pin-set">🔑 PIN'i değiştir</button><button class="btn" id="pin-off">Kilidi kaldır</button></div>`
      : `<p class="meta">PIN koyarsan açılışta ve uygulamaya geri dönünce sorulur.</p><div class="actions"><button class="btn primary" id="pin-set">🔑 PIN koy</button></div>`}
      <label>Geri dönünce kilitle: <select id="lock-after">${[[0, 'hemen'], [30, '30 sn sonra'], [300, '5 dk sonra']].map(([v, t]) => `<option value="${v}"${after === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      <label><input type="checkbox" id="blur"${LS.get('blur', true) ? ' checked' : ''}> Arka plana geçince ekranı bulanıklaştır</label>
    </div>
    <h2 class="sec-title">💾 Yedek</h2>
    <div class="panel"><p class="meta">Favoriler, izleme ilerlemesi, puanlar, notlar, alıntılar, listeler, ayarlar ve içe aktarılan videolar tek dosyada. Telefonla bilgisayar arasında taşımak için.</p>
      <div class="actions"><button class="btn primary" id="bk-out">📤 Yedeği indir</button><label class="btn">📥 Yedeği geri yükle<input type="file" id="bk-in" accept=".json,application/json" hidden></label></div></div>`;
  readerPanel($('#rs-box')); voPanel($('#vo-box'));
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
  view.innerHTML = `<h2 class="sec-title">📥 Video içe aktar</h2>
    <p class="meta">Bir JSON dosyası seç ya da aşağıya yapıştır. Tek video, video dizisi ya da <code>{"stories":[…]}</code> olabilir. Önce önizleme gösterilir.</p>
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
  "follows": "baska-video-id",   // isteğe bağlı, kancasını kapattığı video
  "date": "2026-12-10",
  "text": "Düz metin video…"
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
      if (s.id && builtin.has(s.id)) w.push('⚠️ Yerleşik bir videoyla aynı id (onun yerine görünür)');
      else if (s.id && imp.has(s.id)) w.push('ℹ️ Daha önce içe aktarılanın üzerine yazılacak');
      if (s.date && !/^\d{4}-\d{2}-\d{2}$/.test(s.date)) w.push('⚠️ Tarih YYYY-AA-GG biçiminde değil');
      return { s, ok: true, w };
    });
    const valid = rows.filter(r => r.ok).map(r => r.s);
    $('#preview').innerHTML = `<h2 class="sec-title">🔍 Önizleme · ${valid.length}/${arr.length} geçerli</h2>
      <table class="pv">${rows.map(r => `<tr><td>${!r.ok ? '❌' : r.w.length ? '⚠️' : '✅'}</td><td><b>${esc(r.s?.title || '(başlıksız)')}</b>
        <div class="meta">${esc(r.s?.id || 'id otomatik')} · ${esc(r.s?.category || '—')}</div>
        ${r.w.map(x => `<div class="${r.ok ? 'warn' : 'err'}">${esc(x)}</div>`).join('')}</td></tr>`).join('')}</table>
      ${valid.length ? `<div class="actions"><button class="btn primary" id="confirm">✅ ${valid.length} videoyu içe aktar</button></div>` : ''}`;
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
      alert(valid.length + ' video eklendi.');
      location.hash = '#/';
    };
  };
  $('#export').onclick = () => download('carmenhub-videolar.json', { stories: imported() });
}
