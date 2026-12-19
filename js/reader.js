// CarmenHub - steps, series, hooks, rhythm mode, story screen, quotes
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
    ${l.length > 1 ? `<div class="parts">${l.map((x, k) => `<a class="chip${x.id === s.id ? ' on' : ''}" href="#/s/${encodeURIComponent(x.id)}" title="${esc(x.title)}">${k + 1}</a>`).join('')}</div>${playBtns(s.series, l.map(x => x.id))}` : ''}</div>`;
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
    ${pn && !(si >= 0 && ser[si + 1]) ? '' : pn ? link(pn, `👩 ${esc(per.name)} ile başka bir video`, 'btn wide') : ''}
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
  return `<a class="hook-prev" href="#/s/${encodeURIComponent(pv.id)}">↩ 🪝 <b>${esc(pv.title)}</b> videosundaki kancanın devamı${h ? `<small>“${esc(h.text)}”</small>` : ''}</a>`;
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
    <p class="meta">Videoların sonunda açık kalan kancalar ve onları kapatan devam videoları. Videode <code>hook</code> yoksa kişinin profil defterindeki "sonraki" satırı en yeni videosunun kancası sayılır.</p>
    <h2 class="sec-title">⏳ Açık (${open.length})</h2>
    ${open.length ? `<ul class="hooks hooklist">${open.map(([s, h]) => row(s, h)).join('')}</ul>` : emptyBox('🪝', 'Açık kanca yok.')}
    <h2 class="sec-title">✅ Kapananlar (${closed.length})</h2>
    ${closed.length ? `<ul class="hooks hooklist">${closed.map(s => { const pv = byId(s.follows), h = hookOf(pv); return `<li><a href="#/s/${encodeURIComponent(pv.id)}">${esc(pv.title)}</a> → <a href="#/s/${encodeURIComponent(s.id)}"><b>${esc(s.title)}</b></a>${h ? `<p class="meta">🪝 ${esc(h.text)}</p>` : ''}</li>`; }).join('')}</ul>` : emptyBox('🔗', 'Henüz "follows" alanıyla bağlanmış video yok.')}`;
  bindHookPre(view);
  scrollTo(0, 0);
}

// hikâyenin sonunda tek büyük "Sıradaki" kartı: seri → kancanın devamı → aynı kadın → benzer
function nextOf(s, sim) {
  const ser = seriesOf(s), si = ser.findIndex(x => x.id === s.id), p = progress();
  let x = si >= 0 ? ser[si + 1] : null, why = 'Serinin sonraki bölümü';
  if (!x) { x = followersOf(s)[0]; why = '🪝 Kancanın devamı'; }
  if (!x) {
    const per = peopleOf(s).find(q => q.stories.some(y => y.id !== s.id && !isRead(p, y.id)));
    if (per) { x = sortList(per.stories.filter(y => y.id !== s.id && !isRead(p, y.id)), 'new')[0]; why = `${per.name} ile başka bir video`; }
  }
  if (!x && sim.length) { x = sim[0]; why = 'Benzer bir video'; }
  return x ? { x, why } : null;
}
function upNext(s, sim) {
  const n = nextOf(s, sim);
  if (!n) return '';
  const { x, why } = n;
  return `<a class="upnext" href="#/s/${encodeURIComponent(x.id)}" style="--cc:${catColor(x.category)}">
    <div class="up-art">${coverArt(x)}</div>
    <div class="up-body"><small>▶ Sıradaki · ${esc(why)}</small><b>${esc(x.title)}</b>${x.summary ? `<span>${esc(x.summary)}</span>` : ''}</div></a>`;
}

function similar(s, n = 4) {
  const tg = new Set(s.tags || []);
  const per = new Set(peopleOf(s).flatMap(p => p.stories.map(x => x.id)));
  const p = progress();
  return allStories().filter(x => x.id !== s.id)
    .map(x => [(x.tags || []).filter(t => tg.has(t)).length * 2 + (x.category === s.category ? 1 : 0) + (per.has(x.id) ? 3 : 0) + (isRead(p, x.id) ? 0 : 1) - (less()[x.category] ? 4 : 0) + Math.random() * 0.5, x])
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
function kickerHtml(s) {
  const c = catOf(s.category), co = countryOf(s.country), city = co && s.city ? (co.cities || []).find(x => x.id === s.city)?.name || s.city : '';
  return `<div class="r-kicker"><a href="#/" data-go-cat="${esc(s.category)}">${c.icon} ${esc(c.name)}</a>${co ? ` · <a href="#/c/${encodeURIComponent(co.id)}">${co.emoji || '🌍'} ${esc(co.name)}${city ? ' · ' + esc(city) : ''}</a>` : ''}${placesOf(s).map(m => ` · <a href="#/m/${encodeURIComponent(m.id)}">${m.icon || '📍'} ${esc(m.name)}</a>`).join('')}${themesOf(s).slice(0, 3).map(t => ` · <a href="#/t/${encodeURIComponent(t.id)}">${t.icon} ${esc(t.name)}</a>`).join('')}</div>`;
}
const starsHtml = r => `<div class="stars" id="stars">${[1, 2, 3, 4, 5].map(i => `<button data-star="${i}"${i <= r ? ' class="on"' : ''} title="${i} yıldız">★</button>`).join('')}</div>`;
const noteHtml = s => { const note = LS.get('notes', {})[s.id] || ''; return `<details class="note"${note ? ' open' : ''}><summary>📝 Notum</summary><textarea id="note" placeholder="Bu video hakkında notun…">${esc(note)}</textarea></details>`; };
// video ve metin ekranının ortak düğmeleri: favori, liste, puan, not, tür, kanca
function bindStory(s) {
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
  if ($('#rset')) $('#rset').onclick = () => togglePanel('rs', () => readerPanel($('#panel')));
  $('#addlist').onclick = () => togglePanel('list', () => listPanel(s));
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
}
function story(id, keep) {
  renderCats(false);
  const s = byId(id);
  if (!s) { view.innerHTML = emptyBox('🤷', 'Video bulunamadı.'); return; }
  if (s.lite) {
    const at = location.hash;
    view.innerHTML = '<div class="sk-hero"></div>';
    loadCat(s.category).catch(() => {}).then(() => {
      if (location.hash !== at) return;
      if (s.lite) view.innerHTML = emptyBox('📡', 'Videonun metni yüklenemedi. Bağlantını kontrol edip tekrar aç.'); else route();
    });
    return;
  }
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
  const sim = similar(s);
  panelMode = '';
  view.innerHTML = `<article class="reader" style="--cc:${catColor(s.category)}">
    ${kickerHtml(s)}
    <h1>${esc(s.title)}</h1>
    <div class="meta">📖 Metin · ${words(s).toLocaleString('tr')} kelime${s.date ? ' · ' + esc(s.date) : ''}</div>
    ${seriesBox(s)}
    ${hookPrev(s)}
    ${yolBadge(s)}
    <div class="r-actions">
      <a class="btn primary" href="#/s/${encodeURIComponent(s.id)}">▶ İzle</a>
      <button class="ibtn" id="fav" title="Favori">${isFav ? '🧡' : '🤍'}</button>
      <button class="ibtn" id="addlist" title="Listeye ekle">📚</button>
      <button class="ibtn" id="rset" title="Yazı ayarları">Aa</button>
      ${steps ? '' : `<button class="ibtn${RS.rhythm ? ' on' : ''}" id="rhy" title="Ritim modu: paragraf paragraf aç">🎵</button>`}
      ${s.imported ? '<button class="ibtn" id="del" title="Sil">🗑️</button>' : ''}
      ${s.other ? `<button class="btn flip${flipped ? ' on' : ''}" id="flip" title="Aynı sahne kadının gözünden">${flipped ? '↩ Asıl video' : '🔄 Öbür taraf'}</button>` : ''}
      ${starsHtml(r)}
    </div>
    <div id="panel"></div>
    ${whoBox(s, sp)}
    <div id="rbody">${flipped ? `<div class="other-h">🔄 Öbür taraf · ${esc(s.other.who || '')} gözünden${s.other.title ? ` — <b>${esc(s.other.title)}</b>` : ''}</div><div class="text">${fmtBook(s.other.text, { drop: true })}</div>` : body}</div>
    ${s.other ? `<button class="other-cta" id="flip2">${flipped ? '↩ Asıl videoya dön' : `🔄 Aynı sahneyi ${esc(s.other.who || 'onun')} gözünden oku${s.other.title ? ' · ' + esc(s.other.title) : ''}`}</button>` : ''}
    ${hookBox(s)}
    ${yolBack(s)}
    ${upNext(s, sim)}
    ${(s.tags || []).length ? `<div class="r-tags"><div class="meta">🏷️ Etiketler</div>${tagChips(s)}</div>` : ''}
    ${noteHtml(s)}
    ${navBox(s)}
  </article>
  ${sim.length ? `<h2 class="sec-title">✨ Benzer videolar</h2>${grid(sim)}` : ''}`;

  bindStory(s);
  if ($('#rhy')) $('#rhy').onclick = () => { const r = rset(); r.rhythm = !r.rhythm; LS.set('reader', r); applyReader(); toast(r.rhythm ? '🎵 Ritim modu açık' : 'Ritim modu kapalı'); story(id, 'rhy'); };
  rhOff();
  phFill($('#rbody'), s);
  glossify($('#rbody'), s);
  const rh = RS.rhythm && !steps && !flipped && rhInit(s, view.querySelector('.reader'));
  if (s.imported) $('#del').onclick = () => {
    if (!confirm('Bu video silinsin mi?')) return;
    setImported(imported().filter(x => x.id !== s.id));
    location.hash = '#/';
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
  const m = location.hash.match(/^#\/r\/(.+)/);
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
