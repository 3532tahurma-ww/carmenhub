// CarmenHub - discovery: subscriptions (channels), playlists + queue, card preview, saved moments
// --- 🔔 abonelik: LS subs { kişi id: tarih } ---
const subs = () => LS.get('subs', {});
const subLabel = id => subs()[id] ? '🔔 Abonesin' : '🔔 Abone ol';
const subBtn = id => `<button class="btn sub${subs()[id] ? ' on' : ''}" data-sub="${esc(id)}">${subLabel(id)}</button>`;
function subFeed(p) {
  const S = subs();
  return sortList([...new Set(people().filter(q => S[q.id]).flatMap(q => q.stories))].filter(s => !(p[s.id] > 0)), 'new');
}
const chRow = (q, s) => `<div class="vch"><a href="#/p/${encodeURIComponent(q.id)}">${avatar(q)}<span><b>${esc(q.name)}${q.age ? ', ' + q.age : ''}</b><small>🎬 ${q.stories.length} video</small></span></a>${subBtn(q.id)}</div>`;

// --- 📃 oynatma listesi (LS pl { n, ids }) ve sıra (LS upq [id]); sıra önce gelir ---
const playBtns = (n, ids) => ids.length < 2 ? '' : `<span class="plb"><button class="btn primary" data-pall="${esc(JSON.stringify({ n, ids }))}">▶ Tümünü oynat</button><button class="btn" data-shuf="1" data-pall="${esc(JSON.stringify({ n, ids }))}">🔀 Karıştır</button></span>`;
const upq = () => LS.get('upq', []).filter(byId);
function playAll(n, ids, shuffle) {
  ids = ids.filter(byId);
  if (!ids.length) return;
  const p = progress();
  if (shuffle) ids = ids.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  LS.set('pl', { n, ids });
  const go = '#/s/' + encodeURIComponent(shuffle ? ids[0] : ids.find(x => !isRead(p, x)) || ids[0]);
  if (location.hash === go) { refreshNext(); toast(`📃 ${n} oynatılıyor`); } else location.hash = go;
}
// sıradaki: elle eklenen sıra → açık oynatma listesi → seri / kanca / aynı kişi / benzer (nextOf)
function nextUp(s, base) {
  const q = upq().find(x => x !== s.id), pl = LS.get('pl', null), i = pl ? pl.ids.indexOf(s.id) : -1;
  if (q) return { x: byId(q), why: '📥 Sıradan' };
  const nx = i >= 0 && pl.ids.slice(i + 1).find(byId);
  return nx ? { x: byId(nx), why: `📃 ${pl.n} · ${pl.ids.indexOf(nx) + 1}/${pl.ids.length}` } : base;
}
let vCur = null; // açık video: { s, base }
function refreshNext() {
  const el = $('#vnext');
  if (!el || !vCur) return;
  const { s, base } = vCur, p = progress(), nx = nextUp(s, base), q = upq().filter(x => x !== s.id), pl = LS.get('pl', null), on = pl && pl.ids.includes(s.id);
  if (W && W.s === s) W.nx = nx;
  const row = (id, i, del) => `<li${id === s.id ? ' class="on"' : ''}><a href="#/s/${encodeURIComponent(id)}"><small>${id === s.id ? '▶' : i + 1}</small>${esc(byId(id)?.title || id)}${isRead(p, id) ? ' <small>✓</small>' : ''}</a>${del ? `<button class="icon-btn" data-qdel="${esc(id)}" title="Sıradan çıkar">✕</button>` : ''}</li>`;
  el.innerHTML = (q.length ? `<details class="vpl" open><summary>📥 Sıra <small>${q.length}</small></summary><ol>${q.map((x, i) => row(x, i, true)).join('')}</ol></details>` : '') +
    (on ? `<details class="vpl" open><summary>📃 ${esc(pl.n)} <small>${pl.ids.indexOf(s.id) + 1}/${pl.ids.length}</small><button class="icon-btn" data-plx title="Listeyi kapat">✕</button></summary><ol>${pl.ids.filter(byId).map((x, i) => row(x, i)).join('')}</ol></details>` : '') +
    (nx ? `<div class="vhead"><b>Sıradaki</b><label><input type="checkbox" id="vauto"${LS.get('autoNext', true) ? ' checked' : ''}> Otomatik oynat</label></div>${vRow(nx.x, p, nx.why)}` : '');
  const cur = el.querySelector('.vpl li.on');
  if (cur) cur.parentNode.scrollTop = cur.offsetTop - cur.parentNode.offsetTop - 60;
  if ($('#vauto')) $('#vauto').onchange = e => { LS.set('autoNext', e.target.checked); e.target.blur(); };
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-sub],[data-pall],[data-qadd],[data-qdel],[data-plx]');
  if (!t) return;
  e.preventDefault(); e.stopPropagation();
  const d = t.dataset;
  if (d.sub) {
    const S = subs(), was = S[d.sub];
    was ? delete S[d.sub] : (S[d.sub] = new Date().toISOString().slice(0, 10)); LS.set('subs', S);
    document.querySelectorAll('[data-sub]').forEach(b => { if (b.dataset.sub === d.sub) { b.textContent = subLabel(d.sub); b.classList.toggle('on', !was); } });
    toast(was ? 'Abonelikten çıktın' : '🔔 Abone oldun: yeni videoları ana sayfada');
  } else if (d.pall) { const x = JSON.parse(d.pall); playAll(x.n, x.ids, d.shuf); }
  else if (d.qadd) {
    const q = upq(), has = q.includes(d.qadd);
    LS.set('upq', has ? q.filter(x => x !== d.qadd) : [...q, d.qadd]); refreshNext();
    toast(has ? 'Sıradan çıkarıldı' : '📥 Sıraya eklendi');
  } else if (d.qdel) { LS.set('upq', upq().filter(x => x !== d.qdel)); refreshNext(); }
  else { LS.set('pl', null); refreshNext(); }
}, true);

// --- 👀 kart önizlemesi: fareyle üzerinde bekle / parmakla basılı tut ---
let pvA = null, pvBox = null, pvT = 0, pvHold = false, pvXY = [0, 0];
function pvStop() {
  clearTimeout(pvT); pvA = null;
  if (pvBox) { clearTimeout(pvBox._t); pvBox.remove(); pvBox = null; }
}
// videonun %10–45'inden, birbirine yakın dört kısa cümle
function pvPick(s) {
  const t = wtBuild(s).filter(c => c.k === 'text' && c.para >= 0), a = Math.floor(t.length * (0.1 + Math.random() * 0.2));
  return t.slice(a, Math.max(a + 8, Math.floor(t.length * 0.45))).filter(c => wtWords(c.raw) <= 10).slice(0, 4);
}
function pvStart(a) {
  const th = a.querySelector('.cover, .vthumb'), s = byId(a.dataset.pv || decodeURIComponent(a.hash.slice(4).split('~')[0]));
  if (!th || !s || s.messages) return;
  if (pvBox) pvBox.remove();
  const box = pvBox = document.createElement('div');
  box.className = 'pv'; box.innerHTML = '<i></i>'; th.append(box);
  (s.lite ? loadCat(s.category) : Promise.resolve()).then(() => {
    const q = pvBox === box && !s.lite ? pvPick(s) : [];
    if (!q.length) return;
    let i = 0;
    const show = () => {
      if (pvBox !== box || !box.isConnected) return;
      const d = 900 + wtWords(q[i].raw) * 210;
      box.innerHTML = `<p>${q[i].html}</p><b>${q.map((_, j) => `<u${j < i ? ' class="ok"' : j === i ? ` style="animation:pv-bar ${d}ms linear both"` : ''}></u>`).join('')}</b>`;
      i = (i + 1) % q.length; box._t = setTimeout(show, d);
    };
    show();
  }).catch(() => {});
}
const pvLink = e => { const a = e.target.closest?.('a[href^="#/s/"], [data-pv]'); return a && a.querySelector('.cover, .vthumb') ? a : null; };
document.addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse') return;
  const a = pvLink(e);
  if (a === pvA) return;
  pvStop();
  if (a) { pvA = a; pvT = setTimeout(() => pvStart(a), 500); }
});
document.addEventListener('pointerdown', e => {
  pvHold = false;
  if (e.pointerType === 'mouse') return;
  const a = pvLink(e);
  if (!a) return;
  pvXY = [e.clientX, e.clientY];
  pvT = setTimeout(() => { pvHold = true; navigator.vibrate?.(12); pvStart(a); }, 420);
});
document.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' && !pvHold && Math.hypot(e.clientX - pvXY[0], e.clientY - pvXY[1]) > 10) clearTimeout(pvT); });
['pointerup', 'pointercancel'].forEach(n => document.addEventListener(n, e => { if (e.pointerType !== 'mouse') pvStop(); }));
document.addEventListener('contextmenu', e => { if (pvHold) e.preventDefault(); });
document.addEventListener('click', e => { if (pvHold && pvLink(e)) { e.preventDefault(); e.stopPropagation(); } pvHold = false; }, true);

// --- 🔖 kaydedilen anlar: LS moments [{ id, k, raw, lb, t, date }]; bağlantı #/s/<id>~<k> ---
const moments = () => LS.get('moments', []);
function momentSave() {
  if (!W || W.alt || W.ended) return;
  let k = W.k;
  while (k > 0 && W.cues[k].k !== 'text') k--;
  const c = W.cues[k], M = moments();
  if (c.k !== 'text') { toast('Burada kaydedilecek bir cümle yok'); return; }
  if (M.some(m => m.id === W.s.id && m.raw === c.raw)) { toast('🔖 Bu an zaten kayıtlı'); return; }
  M.unshift({ id: W.s.id, k, raw: c.raw, lb: W.cues.plan[c.sc].label, t: Math.round(W.T[k]), date: new Date().toISOString().slice(0, 10) });
  LS.set('moments', M); wtMarks(); wtFlash('🔖 Kaydedildi');
}
const momRow = (m, i) => { const s = byId(m.id); return s ? `<div class="mom"><a href="#/s/${encodeURIComponent(m.id)}~${m.k}"><span class="vthumb" style="--cc:${catColor(s.category)}">${wtArt(s)}<span class="wdur">▶ ${wtClock(m.t)}</span></span>
      <span class="vinfo"><q>${sayHtml(m.raw)}</q><small>${esc(m.lb)} · ${esc(s.title)}</small></span></a><button class="icon-btn" data-delm="${i}" title="Sil">✕</button></div>` : ''; };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-delm]');
  if (!b) return;
  const M = moments(); M.splice(+b.dataset.delm, 1); LS.set('moments', M); route();
});
function momentsView() {
  renderCats(false);
  const M = moments();
  view.innerHTML = libTabs('moments') + `<h2 class="sec-title">🔖 Kaydettiğim anlar (${M.length})</h2>` +
    (M.length ? `<div class="actions"><button class="btn primary" id="mplay">▶ Anlarımı oynat</button>${voBtn()}${fxBtn('btn', 'data-fx')}</div><div class="rl mom-rl" id="mreel" hidden></div><div class="moms">${M.map(momRow).join('')}</div>`
      : emptyBox('🔖', 'Video oynarken 🔖 düğmesine dokun; sevdiğin an burada birikir.'));
  if ($('#mplay')) $('#mplay').onclick = () => momentsPlay($('#mreel'));
}
