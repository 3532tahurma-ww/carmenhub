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

  let DB = { categories: [], profiles: [], stories: [] };
  let cat = 'all';

  // --- yaş girişi ---
  if (!LS.get('adult', false)) {
    $('#gate').hidden = false;
    $('#gate-yes').onclick = () => { LS.set('adult', true); $('#gate').hidden = true; };
  }

  // --- tema ---
  const applyTheme = t => { document.documentElement.dataset.theme = t; $('#theme').textContent = t === 'dark' ? '☀️' : '🌙'; };
  applyTheme(LS.get('theme', 'dark'));
  $('#theme').onclick = () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; LS.set('theme', t); applyTheme(t); };

  // --- veri ---
  const allStories = () => [...LS.get('imported', []), ...DB.stories];
  const byId = id => allStories().find(s => s.id === id);
  const catOf = id => DB.categories.find(c => c.id === id) || { id, name: id, icon: '📖' };
  const favs = () => LS.get('favs', []);
  const progress = () => LS.get('progress', {});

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
    return [...map.values()];
  }
  const hue = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
  const avatar = (p, cls = '') => `<span class="ava${cls}" style="--h:${hue(p.name)}">${esc(p.name[0])}</span>`;
  const traitChips = p => p.traits?.length ? `<div class="tags">${p.traits.map(t => `<span class="tag trait">${esc(t)}</span>`).join('')}</div>` : '';

  function personCard(p) {
    return `<a class="card person" href="#/p/${encodeURIComponent(p.id)}">
      ${avatar(p)}
      <div class="body">
        <h3>${esc(p.name)}${p.age ? ', ' + p.age : ''}</h3>
        <div class="meta">${esc(p.rels[0] || '')} · 📖 ${p.stories.length}</div>
        ${traitChips(p)}
      </div></a>`;
  }

  function words(s) {
    const t = s.text || (s.messages || []).map(m => m.text).join(' ');
    return t.split(/\s+/).filter(Boolean).length;
  }

  function card(s) {
    const c = catOf(s.category);
    const p = progress()[s.id] || 0;
    const cover = s.cover ? ` style="background-image:url('${esc(s.cover)}')"` : '';
    return `<a class="card" href="#/s/${encodeURIComponent(s.id)}">
      <div class="cover"${cover}>${s.cover ? '' : c.icon}</div>
      ${p ? `<div class="bar"><i style="width:${Math.round(p * 100)}%"></i></div>` : ''}
      <div class="body">
        <h3>${esc(s.title)}</h3>
        <div class="meta">${c.icon} ${esc(c.name)} · ${Math.max(1, Math.round(words(s) / 200))} dk${s.characters?.length ? ' · ' + esc(s.characters.join(', ')) : ''}</div>
        ${s.summary ? `<div class="meta">${esc(s.summary)}</div>` : ''}
        ${s.tags?.length ? `<div class="tags">${s.tags.map(t => `<span class="tag">#${esc(t)}</span>`).join('')}</div>` : ''}
      </div></a>`;
  }

  const grid = (list, empty) => list.length ? `<div class="grid">${list.map(card).join('')}</div>` : `<div class="empty">${empty}</div>`;

  function renderCats(show) {
    const el = $('#cats');
    el.hidden = !show;
    const c = catOf(cat);
    el.innerHTML = `<a class="chip" href="#/cats">🗂️ Kategoriler</a>` +
      (cat === 'all' ? '' : `<button class="chip on" data-cat="all">${c.icon} ${esc(c.name)} ✕</button>`);
  }
  $('#cats').onclick = e => { const b = e.target.closest('[data-cat]'); if (b) { cat = b.dataset.cat; home(); } };

  function catsView() {
    renderCats(false);
    const all = allStories();
    const tiles = [{ id: 'all', name: 'Tümü', icon: '✨', desc: 'Bütün kategorilerdeki hikâyeler, en yeniden eskiye.' }, ...DB.categories].map(c => {
      const n = c.id === 'all' ? all.length : all.filter(s => s.category === c.id).length;
      return `<button class="cat-tile${c.id === cat ? ' on' : ''}" data-pick="${esc(c.id)}"><span>${c.icon}</span><b>${esc(c.name)}</b>${c.desc ? `<p>${esc(c.desc)}</p>` : ''}<small>${n} hikâye</small></button>`;
    }).join('');
    view.innerHTML = `<h2 class="sec-title">🗂️ Kategoriler</h2><div class="cat-grid">${tiles}</div>`;
    view.querySelector('.cat-grid').onclick = e => {
      const b = e.target.closest('[data-pick]');
      if (b) { cat = b.dataset.pick; location.hash = '#/'; }
    };
    scrollTo(0, 0);
  }

  // --- ekranlar ---
  function home() {
    renderCats(true);
    const q = $('#search').value.trim().toLocaleLowerCase('tr');
    let list = allStories().filter(s => cat === 'all' || s.category === cat);
    if (q) list = list.filter(s => [s.title, s.summary, ...(s.tags || []), ...(s.characters || [])].join(' ').toLocaleLowerCase('tr').includes(q));
    list.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    const p = progress();
    const unread = allStories().filter(s => !(p[s.id] > 0));
    const pool = !q && cat === 'all' ? (unread.length >= 6 ? unread : allStories()) : [];
    const disc = pool.map(s => [Math.random(), s]).sort((a, b) => a[0] - b[0]).slice(0, 6).map(x => x[1]);
    view.innerHTML =
      (disc.length ? `<h2 class="sec-title">🎲 Keşfet <button class="btn" id="shuffle">🔀 Karıştır</button></h2>${grid(disc)}` : '') +
      `<h2 class="sec-title">${cat === 'all' ? '🔥 Yeni hikâyeler' : catOf(cat).icon + ' ' + esc(catOf(cat).name)}</h2>` +
      (cat !== 'all' && catOf(cat).desc ? `<p class="cat-desc">${esc(catOf(cat).desc)}</p>` : '') +
      grid(list, 'Henüz hikâye yok.');
    const sh = $('#shuffle');
    if (sh) sh.onclick = home;
  }

  function story(id) {
    renderCats(false);
    const s = byId(id);
    if (!s) { view.innerHTML = '<div class="empty">Hikâye bulunamadı.</div>'; return; }
    const c = catOf(s.category);
    const isFav = favs().includes(s.id);
    const body = s.messages
      ? s.messages.map(m => `<div class="msg${m.me ? ' me' : ''}"><b>${esc(m.from)}</b>${esc(m.text)}</div>`).join('')
      : `<div class="text">${esc(s.text)}</div>`;
    view.innerHTML = `<article class="reader">
      <h1>${esc(s.title)}</h1>
      <div class="meta">${c.icon} ${esc(c.name)}${s.characters?.length ? ' · ' + esc(s.characters.join(', ')) : ''}${s.date ? ' · ' + esc(s.date) : ''}</div>
      <div class="actions">
        <button class="btn" id="fav">${isFav ? '🧡 Favorilerde' : '🤍 Favorilere ekle'}</button>
        ${s.imported ? '<button class="btn" id="del">🗑️ Sil</button>' : ''}
      </div>
      ${whoBox(s)}
      ${body}
    </article>`;

    $('#fav').onclick = () => {
      const f = favs(), i = f.indexOf(s.id);
      i < 0 ? f.push(s.id) : f.splice(i, 1);
      LS.set('favs', f); story(id);
    };
    if (s.imported) $('#del').onclick = () => {
      if (!confirm('Bu hikâye silinsin mi?')) return;
      LS.set('imported', LS.get('imported', []).filter(x => x.id !== s.id));
      location.hash = '#/';
    };

    const h = LS.get('history', []).filter(x => x !== s.id);
    h.unshift(s.id); LS.set('history', h.slice(0, 50));

    const saved = progress()[s.id];
    if (saved > 0 && saved < 0.98) setTimeout(() => scrollTo(0, saved * (document.body.scrollHeight - innerHeight)), 0);
    else scrollTo(0, 0);
  }

  function whoBox(s) {
    return people().filter(p => p.stories.some(x => x.id === s.id)).map(p => `<a class="who" href="#/p/${encodeURIComponent(p.id)}">
      ${avatar(p)}
      <div><b>${esc(p.name)}${p.age ? ', ' + p.age : ''}</b> <span class="meta">· profil →</span>
        ${traitChips(p)}
        ${p.voice ? `<div class="meta">🗣️ ${esc(p.voice)}</div>` : ''}
      </div></a>`).join('');
  }

  function peopleView() {
    renderCats(false);
    const q = $('#search').value.trim().toLocaleLowerCase('tr');
    let list = people();
    if (q) list = list.filter(p => [p.name, p.rels.join(' '), (p.traits || []).join(' '), p.look, p.likes].join(' ').toLocaleLowerCase('tr').includes(q));
    list.sort((a, b) => b.stories.length - a.stories.length || a.name.localeCompare(b.name, 'tr'));
    view.innerHTML = `<h2 class="sec-title">👩 Kişiler (${list.length})</h2>` +
      (list.length ? `<div class="grid people">${list.map(personCard).join('')}</div>` : '<div class="empty">Kimse bulunamadı.</div>');
  }

  function profile(id) {
    renderCats(false);
    const p = people().find(x => x.id === id);
    if (!p) { view.innerHTML = '<div class="empty">Kişi bulunamadı.</div>'; return; }
    const list = [...p.stories].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    const cats = [...new Set(list.map(s => s.category))].map(catOf);
    const row = (ic, label, v) => v ? `<div class="row"><span>${ic} ${label}</span><div>${esc(v)}</div></div>` : '';
    view.innerHTML = `<article class="reader profile">
      <div class="phead">${avatar(p, ' big')}<div>
        <h1>${esc(p.name)}${p.age ? ', ' + p.age : ''}</h1>
        <div class="meta">${p.rels.map(esc).join(' · ')}</div>
        ${traitChips(p)}
      </div></div>
      <div class="rows">
        ${row('👁️', 'Görünüş', p.look)}
        ${row('🗣️', 'Konuşması', p.voice)}
        ${row('💗', 'Sevdikleri', p.likes)}
        ${row('🗂️', 'Kategoriler', cats.map(c => c.icon + ' ' + c.name).join(', '))}
      </div>
      ${p.intro ? `<details class="intro"><summary>📝 Tanıtım</summary><div class="text">${esc(p.intro)}</div></details>` : ''}
    </article>
    <h2 class="sec-title">📖 Hikâyeleri (${list.length})</h2>${grid(list)}`;
    scrollTo(0, 0);
  }

  function listView(ids, title, empty) {
    renderCats(false);
    const list = ids.map(byId).filter(Boolean);
    view.innerHTML = `<h2 class="sec-title">${title}</h2>${grid(list, empty)}`;
  }

  function favsView() {
    renderCats(false);
    const p = progress();
    const cont = allStories().filter(s => p[s.id] > 0 && p[s.id] < 0.98);
    const list = favs().map(byId).filter(Boolean);
    view.innerHTML = (cont.length ? `<h2 class="sec-title">📌 Devam et</h2>${grid(cont)}` : '') +
      `<h2 class="sec-title">🧡 Favoriler</h2>${grid(list, 'Favori hikâyen yok.')}`;
  }

  function importView() {
    renderCats(false);
    view.innerHTML = `<h2 class="sec-title">📥 Hikâye içe aktar</h2>
      <p class="meta">Bir JSON dosyası seç ya da aşağıya yapıştır. Tek hikâye, hikâye dizisi ya da <code>{"stories":[…]}</code> olabilir.</p>
      <div class="actions"><input type="file" id="file" accept=".json,application/json"></div>
      <textarea id="json" placeholder='[{"title":"…","category":"deephug","characters":["Vesper Laine"],"text":"…"}]'></textarea>
      <div class="actions">
        <button class="btn primary" id="go">İçe aktar</button>
        <button class="btn" id="export">📤 İçe aktarılanları dışa aktar</button>
      </div>
      <h2 class="sec-title">Biçim</h2>
      <pre class="help">{
  "id": "benzersiz-id",          // boşsa otomatik
  "title": "Başlık",
  "category": "${esc(DB.categories.map(c => c.id).join(' | '))}",
  "characters": ["Maëlys Virelle"],
  "tags": ["etiket"],
  "summary": "Kısa özet",
  "cover": "kapak.jpg",           // isteğe bağlı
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
      const valid = arr.filter(s => s && s.title && (s.text || Array.isArray(s.messages)));
      if (!valid.length) { alert('Geçerli hikâye bulunamadı (title ve text/messages gerekli).'); return; }
      const cur = LS.get('imported', []);
      valid.forEach(s => {
        s.id = s.id || 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        s.imported = true;
        s.date = s.date || new Date().toISOString().slice(0, 10);
        const i = cur.findIndex(x => x.id === s.id);
        i < 0 ? cur.unshift(s) : (cur[i] = s);
      });
      LS.set('imported', cur);
      alert(valid.length + ' hikâye eklendi.');
      location.hash = '#/';
    };
    $('#export').onclick = () => {
      const blob = new Blob([JSON.stringify({ stories: LS.get('imported', []) }, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'carmenhub-hikayeler.json'; a.click();
    };
  }

  // --- yönlendirme ---
  function route() {
    const h = location.hash.slice(1) || '/';
    const nav = h.startsWith('/favs') ? 'favs' : h.startsWith('/cats') ? 'cats' : h.startsWith('/history') ? 'history' : h.startsWith('/import') ? 'import' : h.startsWith('/people') || h.startsWith('/p/') ? 'people' : 'home';
    document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === nav));
    if (h.startsWith('/s/')) story(decodeURIComponent(h.slice(3)));
    else if (h.startsWith('/p/')) profile(decodeURIComponent(h.slice(3)));
    else if (nav === 'people') peopleView();
    else if (nav === 'favs') favsView();
    else if (nav === 'cats') catsView();
    else if (nav === 'history') listView(LS.get('history', []), '🕘 Okuma geçmişi', 'Henüz bir şey okumadın.');
    else if (nav === 'import') importView();
    else home();
  }

  let saveT;
  addEventListener('scroll', () => {
    const m = location.hash.match(/^#\/s\/(.+)/);
    if (!m) return;
    clearTimeout(saveT);
    saveT = setTimeout(() => {
      const max = document.body.scrollHeight - innerHeight;
      if (max <= 0) return;
      const p = progress(); p[decodeURIComponent(m[1])] = Math.min(1, scrollY / max); LS.set('progress', p);
    }, 250);
  }, { passive: true });

  $('#search').oninput = () => { if (location.hash === '#/people') peopleView(); else if (location.hash.length > 2) location.hash = '#/'; else home(); };
  addEventListener('hashchange', route);

  fetch('stories/carmenhub-hepsi.json')
    .then(r => r.json())
    .then(d => { DB = { categories: d.categories || [], profiles: d.profiles || [], stories: d.stories || [] }; })
    .catch(() => {})
    .finally(route);
})();
