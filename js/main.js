// CarmenHub - router, scroll progress, search box, start (must load last)
// --- yönlendirme ---
function route() {
  const h = location.hash.slice(1) || '/';
  const nav = /^\/(favs|history|lists|l\/|quotes|moments|lib|later|subs)/.test(h) ? 'favs' : h.startsWith('/cats') || h.startsWith('/c/') || h.startsWith('/m/') || h.startsWith('/y/') || h.startsWith('/t/') ? 'cats'
    : /^\/(more|import|stats|idea|health|hooks|sesler)/.test(h) ? 'more' : h.startsWith('/yol') ? 'yol' : h.startsWith('/people') || h.startsWith('/p/') ? 'people' : 'home';
  const tab = { people: 'cats', favs: 'more' }[nav] || nav; // people live under explore, library under the menu
  document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === tab));
  if (!/^\/[sr]\//.test(h)) { curMood = ''; document.documentElement.dataset.mood = ''; }
  const yb = $('[data-nav="yol"]');
  if (yb) { const c = yolGet().cur, pr = progress(); yb.dataset.n = c ? c.tasks.filter((t, i) => !yolDone(c, t, i, pr)).length || '' : ''; }
  $('#rprog i').style.width = '0';
  $('#rprog').querySelectorAll('b').forEach(x => x.remove()); scKey = ''; scY = []; phY = [];
  rleft.classList.remove('show');
  qbtn.hidden = true;
  rhOff(); phClose(); sndStop(); mxStop();
  if (wtRoute(h)) return;
  document.body.classList.toggle('wide', /^\/($|s\/|cats|y\/|t\/|c\/|m\/|l\/|people|lib|later|subs|favs|history|moments|yol|yeni)/.test(h));
  if (h.startsWith('/s/')) videoView(decodeURIComponent(h.slice(3)));
  else if (h.startsWith('/r/')) story(decodeURIComponent(h.slice(3)));
  else if (h.startsWith('/p/')) profile(decodeURIComponent(h.slice(3)));
  else if (h.startsWith('/c/')) countryView(...h.slice(3).split('/').map(decodeURIComponent));
  else if (h.startsWith('/l/')) listDetail(decodeURIComponent(h.slice(3)));
  else if (h.startsWith('/m/')) placeView(decodeURIComponent(h.slice(3)));
  else if (h.startsWith('/idea')) ideaView(decodeURIComponent(h.slice(6)));
  else if (h.startsWith('/health')) healthView();
  else if (h.startsWith('/hooks')) hooksView();
  else if (h.startsWith('/yol')) yolView();
  else if (h.startsWith('/yeni')) nwView();
  else if (h.startsWith('/rec')) { recStep = 0; recView(h === '/rec/sonuc'); }
  else if (nav === 'people') peopleView();
  else if (h.startsWith('/favs')) favsView();
  else if (h.startsWith('/y/')) sceneView(decodeURIComponent(h.slice(3)));
  else if (h.startsWith('/t/')) themeView(decodeURIComponent(h.slice(3)));
  else if (nav === 'cats') { catsView(); scrollTo(0, 0); }
  else if (h.startsWith('/history')) { listView(LS.get('history', []), '🕘 İzleme geçmişi', 'Henüz bir şey izlemedin.', '🕘'); view.insertAdjacentHTML('afterbegin', libTabs('history')); }
  else if (h.startsWith('/import')) importView();
  else if (h.startsWith('/lists')) listsView();
  else if (h.startsWith('/quotes')) quotesView();
  else if (h.startsWith('/moments')) momentsView();
  else if (h.startsWith('/lib')) libView();
  else if (h.startsWith('/later')) laterView();
  else if (h.startsWith('/subs')) subsView();
  else if (h.startsWith('/stats')) statsView();
  else if (h.startsWith('/sesler')) soundsView();
  else if (nav === 'more') moreView();
  else home();
  document.body.classList.remove('hide-bars');
  view.classList.remove('fade'); void view.offsetWidth; view.classList.add('fade');
}

$('.logo').onclick = e => {
  cat = 'all'; tagSel = []; unreadOnly = false; showAll = false; $('#search').value = '';
  if (location.hash === '' || location.hash === '#/') { e.preventDefault(); home(); scrollTo(0, 0); }
};

const rleft = document.createElement('div');
rleft.id = 'rleft'; document.body.append(rleft);
let saveT, lastY = 0, scKey = '', scY = [], phY = [];
const sceneMarks = () => {
  const max = document.body.scrollHeight - innerHeight, key = location.hash + '|' + max + '|' + innerWidth;
  if (key === scKey) return;
  scKey = key;
  const bar = $('#rprog');
  bar.querySelectorAll('b').forEach(x => x.remove());
  scY = [...document.querySelectorAll('.reader .sep.orn')].map(x => x.getBoundingClientRect().top + scrollY);
  phY = [...document.querySelectorAll('.reader .phm')].filter(x => x.offsetParent).map(x => x.getBoundingClientRect().top + scrollY);
  const mark = (y, cls) => { const t = document.createElement('b'); if (cls) t.className = cls; t.style.left = Math.min(100, Math.max(0, (y - innerHeight / 2) / max * 100)) + '%'; bar.append(t); };
  if (max > 0) { scY.forEach(y => mark(y)); phY.forEach(y => mark(y, 'pm')); }
};
addEventListener('resize', () => { scKey = ''; });
addEventListener('scroll', () => {
  const m = location.hash.match(/^#\/r\/(.+)/);
  const y = scrollY;
  if (m && RS.focus && y > 120 && y > lastY + 6) document.body.classList.add('hide-bars');
  else if (!m || y < lastY - 6 || y <= 120) document.body.classList.remove('hide-bars');
  lastY = y;
  if (!m) return;
  const max = document.body.scrollHeight - innerHeight;
  const f = max > 0 ? Math.min(1, scrollY / max) : 1;
  $('#rprog i').style.width = (f * 100) + '%';
  const cur = byId(decodeURIComponent(m[1])), left = cur && !cur.messages ? Math.ceil(mins(cur) * (1 - f)) : 0;
  sceneMarks();
  const mid = scrollY + innerHeight / 2, k = scY.filter(y => y < mid).length + 1;
  const phN = phY.find(y => y > mid), phDk = phN != null && cur ? Math.max(1, Math.round((phN - mid) / Math.max(1, document.body.scrollHeight) * mins(cur))) : 0;
  rleft.textContent = left > 0 ? (scY.length ? `Sahne ${k}/${scY.length + 1} · ≈ ${left} dk` : `≈ ${left} dk kaldı`) + (phDk ? ` · 📱 fotoğrafa ≈ ${phDk} dk` : '') : '';
  rleft.classList.toggle('show', f > 0.03 && f < 0.97 && left > 0 && !document.body.classList.contains('hide-bars'));
  clearTimeout(saveT);
  saveT = setTimeout(() => {
    if (max <= 0) return;
    const id = decodeURIComponent(m[1]), p = progress();
    const v = $('.step-lock') || $('#rbody .rh-hide') ? Math.min(f, 0.9) : f;
    if (!isRead(p, id)) {
      const before = { ...p };
      p[id] = v; LS.set('progress', p);
      const pi = [...document.querySelectorAll('#rbody .text > p')].findIndex(x => x.getBoundingClientRect().bottom > 80);
      if (pi >= 0) { const P = LS.get('para', {}); P[id] = pi; LS.set('para', P); }
      if (isRead(p, id)) onRead(id, before);
    }
  }, 250);
}, { passive: true });

let qT;
$('#search').oninput = () => {
  clearTimeout(qT);
  qT = setTimeout(() => { if (location.hash === '#/people') peopleView(); else if (location.hash.length > 2) location.hash = '#/'; else home(); }, 200);
};
$('#search').onfocus = () => { if (!textsReady) loadTexts().catch(() => {}); };
addEventListener('hashchange', route);

view.innerHTML = `<div class="sk-hero"></div><div class="grid">${'<div class="card sk"><div class="cover"></div><div class="body"><i></i><i></i><i></i></div></div>'.repeat(6)}</div>`;
getJson('data/index.json')
  .then(d => { DB = { categories: d.categories || [], themes: d.themes || [], profiles: d.profiles || [], stories: d.stories || [], countries: d.countries || [], places: d.places || [], glossary: d.glossary || {}, files: d.files || {}, portraits: d.portraits || {}, covers: d.covers || {}, figs: d.figs || {}, bgs: d.bgs || {} }; })
  .catch(() => {})
  .finally(() => { invalidate(); route(); });
