// CarmenHub - what should I read (quiz)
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
