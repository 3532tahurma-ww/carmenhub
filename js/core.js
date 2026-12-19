// CarmenHub - helpers, age gate, PIN lock, themes, reader settings
const $ = s => document.querySelector(s);
const view = $('#view');
const LS = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem('ch.' + k)) ?? d; } catch { return d; } },
  set: (k, v) => localStorage.setItem('ch.' + k, JSON.stringify(v))
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let DB = { categories: [], themes: [], profiles: [], stories: [], countries: [], places: [] };
let cat = 'all';
let tagSel = [];
let tagsOpen = false;
let unreadOnly = false;
let showAll = false;

const toast = msg => {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.append(t); }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 1800);
};
const download = (name, obj) => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' }));
  a.download = name; a.click();
};

// --- yaş girişi ---
if (!LS.get('adult', false)) {
  $('#gate').hidden = false;
  $('#gate-yes').onclick = () => { LS.set('adult', true); $('#gate').hidden = true; };
}

// --- PIN kilidi + arka planda bulanıklaştırma ---
async function hashPin(pin) {
  const b = new TextEncoder().encode('carmenhub:' + pin);
  if (crypto.subtle) return [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('');
  return String([...b].reduce((h, c) => (h * 31 + c) >>> 0, 7));
}
const lock = () => {
  if (!LS.get('pin', '')) return;
  $('#lock').hidden = false; $('#lock-pin').value = ''; $('#lock-err').textContent = '';
  setTimeout(() => $('#lock-pin').focus(), 50);
};
const tryUnlock = async () => {
  if (await hashPin($('#lock-pin').value) === LS.get('pin', '')) $('#lock').hidden = true;
  else { $('#lock-err').textContent = 'Yanlış PIN'; $('#lock-pin').value = ''; }
};
$('#lock-go').onclick = tryUnlock;
$('#lock-pin').onkeydown = e => { if (e.key === 'Enter') tryUnlock(); };
lock();
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    hiddenAt = Date.now();
    if (LS.get('blur', true)) document.body.classList.add('blurred');
  } else {
    document.body.classList.remove('blurred');
    if (Date.now() - hiddenAt >= LS.get('lockAfter', 30) * 1000) lock();
  }
});

// --- tema + okuma ayarları ---
// [ikon, ad, önizleme]; hepsi baştan açık
const THEMES = {
  dark: ['🌙', 'Koyu', 'linear-gradient(135deg,#0e0c0d 55%,#d4577a 55%)'],
  light: ['☀️', 'Açık', 'linear-gradient(135deg,#f6f3f1 55%,#d4577a 55%)'],
  sepia: ['📜', 'Sepya', 'linear-gradient(135deg,#efe6d0 55%,#7d6c55 55%)'],
  kitap: ['📖', 'Eski Kitap', 'repeating-linear-gradient(0deg,#e9dfc7 0 6px,#e3d7bb 6px 7px),#e9dfc7'],
  ege: ['🌊', 'Ege Yazı', 'linear-gradient(180deg,#f7fbfd 50%,#1f7fbf 50% 80%,#ffc93c 80%)'],
  gece: ['🕯️', 'Gece Lambası', 'radial-gradient(circle at 50% 30%,#e8a24a 0 12%,#3a2414 40%,#120d0a 70%)'],
  kirmizi: ['🏮', 'Kırmızı Işık', 'linear-gradient(135deg,#14060a 50%,#ff3d7f 50% 60%,#220c12 60%)'],
  edina: ['🎓', 'Edina', 'linear-gradient(90deg,#5b3fa8 33%,#fff 33% 66%,#2c5aa0 66%)'],
  saten: ['🖤', 'Saten', 'linear-gradient(160deg,#1b1916 45%,#e6c98a 50%,#a8823d 55%,#0f0e0d 60%)'],
  telefon: ['📱', 'Telefon', 'linear-gradient(180deg,#2a9d8f 0 22%,#eef1f5 22%),#eef1f5'],
  sut: ['🥛', 'Süt & Vanilya', 'linear-gradient(160deg,#fffaf2 40%,#f0dcbc 40% 72%,#a85d26 72%)'],
  kor: ['❤️‍🔥', 'Kor', 'radial-gradient(ellipse at 50% 110%,#ff9a3d 0,#ff3b14 30%,#0f0b0a 72%)'],
  bugu: ['🚿', 'Buğulu Cam', 'radial-gradient(circle at 30% 30%,#fff9,transparent 45%),linear-gradient(160deg,#dbe5eb,#7fa3b5)'],
  musvedde: ['✏️', 'Müsvedde', 'linear-gradient(90deg,transparent 18%,#c62f2f 18% 20%,transparent 20%),repeating-linear-gradient(0deg,#fffefa 0 8px,#a9c2d6 8px 9px)'],
  gazino: ['🎰', 'Gazino', 'linear-gradient(135deg,#17553b 50%,#d9b24c 50% 58%,#8e1f33 58%)'],
  siyah: ['⚫', 'Tam Siyah', 'linear-gradient(135deg,#000 70%,#cfcfcf 70% 72%,#000 72%)']
};
const TH_OWN = ['kitap', 'ege', 'gece', 'kirmizi', 'edina', 'saten', 'telefon', 'sut', 'kor', 'bugu', 'musvedde', 'gazino', 'siyah']; // kendi vurgu rengi olanlar
let curMood = '';
const thAuto = () => { const h = new Date().getHours(); return h >= 7 && h < 18 ? 'light' : h >= 18 && h < 23 ? 'sepia' : 'gece'; };
const applyTheme = t => {
  if (LS.get('themeAuto', false)) t = thAuto();
  if (!THEMES[t]) t = 'dark';
  document.documentElement.dataset.theme = t; $('#theme').textContent = THEMES[t][0];
};
applyTheme(LS.get('theme', 'dark'));
setInterval(() => { if (LS.get('themeAuto', false)) applyTheme(''); }, 6e5);
// üstteki düğme: önizlemeli seçim penceresi; dokununca hemen giyilir, pencere açık kalır
function lookSheet() {
  if ($('.look-card')) return;
  const el = document.createElement('div');
  el.className = 'gl-sheet';
  el.innerHTML = '<div class="gl-bg"></div><div class="gl-card look-card" role="dialog" aria-label="Görünüm seç"></div>';
  const box = el.querySelector('.look-card');
  const draw = () => {
    const on = document.documentElement.dataset.theme, auto = LS.get('themeAuto', false);
    box.innerHTML = `<div class="gl-top"><h3>🎨 Görünüm seç</h3><button class="icon-btn" data-x title="Kapat">✕</button></div>
      <div class="yol-themes">${Object.entries(THEMES).map(([k, [ic, n, pv]]) => `<button class="yth${k === on ? ' on' : ''}" data-look="${k}" aria-pressed="${k === on}" style="--pv:${pv}"><i></i><b>${ic} ${esc(n)}</b></button>`).join('')}</div>
      <button class="btn${auto ? ' on' : ''}" data-auto="1" aria-pressed="${auto}">🕐 Saate göre değişsin</button>`;
  };
  const close = () => {
    document.removeEventListener('keydown', key);
    el.classList.remove('on'); setTimeout(() => el.remove(), 220); $('#theme').focus();
    if (/^#\/(more|yol)/.test(location.hash)) { const y = scrollY; route(); scrollTo(0, y); } // bu sayfalarda seçili görünüm de yazıyor
  };
  const key = e => { if (e.key === 'Escape') close(); };
  el.onclick = e => {
    if (e.target.closest('.gl-bg,[data-x]')) return close();
    const b = e.target.closest('[data-look],[data-auto]');
    if (!b) return;
    const k = b.dataset.look, y = box.scrollTop;
    if (k) { LS.set('themeAuto', false); LS.set('theme', k); } else LS.set('themeAuto', !LS.get('themeAuto', false));
    applyTheme(LS.get('theme', 'dark')); draw(); box.scrollTop = y;
    box.querySelector(k ? `[data-look="${k}"]` : '[data-auto]').focus({ preventScroll: true });
  };
  draw(); document.body.append(el); document.addEventListener('keydown', key);
  void el.offsetWidth; el.classList.add('on');
  box.querySelector('.yth.on')?.focus({ preventScroll: true });
}
$('#theme').onclick = lookSheet;
const applyCards = () => { document.documentElement.dataset.cards = LS.get('cards', 'kapak'); };
applyCards();

const ACCENTS = { rose: ['#d4577a', '#fff'], wine: ['#a8324a', '#fff'], orange: ['#ff9000', '#000'], purple: ['#9b6bff', '#fff'], teal: ['#1abc9c', '#000'] };
if (LS.get('uiv', 1) < 2) { const r0 = LS.get('reader', null); if (r0 && (r0.accent === 'orange' || r0.accent === 'pink' || r0.accent === 'red')) { r0.accent = 'rose'; LS.set('reader', r0); } LS.set('uiv', 2); }
if (LS.get('uiv', 1) < 3) { const r0 = LS.get('reader', null); if (r0 && r0.font === 'sans') { r0.font = 'serif'; LS.set('reader', r0); } LS.set('uiv', 3); }
const rset = () => ({ size: 17, lh: 1.75, font: 'serif', book: false, accent: 'rose', say: true, focus: true, gloss: true, mood: true, ...LS.get('reader', {}) });
let RS = rset();
const applyReader = () => {
  const r = RS = rset(), st = document.documentElement.style, a = ACCENTS[r.accent] || ACCENTS.rose;
  st.setProperty('--rs', r.size + 'px');
  st.setProperty('--rlh', r.lh);
  st.setProperty('--rf', r.font === 'serif' ? 'var(--serif)' : 'inherit');
  document.documentElement.classList.toggle('book', !!r.book);
  st.setProperty('--c', a[0]);
  st.setProperty('--on-c', a[1]);
  document.documentElement.classList.toggle('no-say', !r.say);
  document.documentElement.classList.toggle('no-gl', !r.gloss);
  if (!r.focus) document.body.classList.remove('hide-bars');
};
applyReader();

function readerPanel(el) {
  const r = rset(), th = document.documentElement.dataset.theme, auto = LS.get('themeAuto', false);
  const b = (attrs, label, on) => `<button class="btn${on ? ' on' : ''}" ${attrs}>${label}</button>`;
  el.innerHTML = `<div class="panel rs">
    <div><span>Yazı boyutu</span>${b('data-k="size" data-d="-1"', 'A−')}<b>${r.size}px</b>${b('data-k="size" data-d="1"', 'A+')}</div>
    <div><span>Satır aralığı</span>${[1.5, 1.75, 2].map(v => b(`data-k="lh" data-v="${v}"`, v, r.lh === v)).join('')}</div>
    <div><span>Yazı tipi</span>${b('data-k="font" data-v="sans"', 'Sans', r.font === 'sans')}${b('data-k="font" data-v="serif"', '<span style="font-family:var(--serif)">Serif</span>', r.font === 'serif')}</div>
    <div><span>Düzen</span>${b('data-k="book" data-v=""', '¶ Paragraf', !r.book)}${b('data-k="book" data-v="1"', '📖 Kitap', r.book)}</div>
    <div><span>Görünüm</span>${Object.entries(THEMES).map(([k, [ic, n]]) => b(`data-th="${k}"`, `${ic} ${n}`, th === k && !auto)).join('')}${b('data-auto="1"', '🕐 Saate göre', auto)}</div>
    <div><span>Vurgu rengi</span>${Object.entries(ACCENTS).map(([k, [c]]) => `<button class="swatch${r.accent === k ? ' on' : ''}" data-k="accent" data-v="${k}" style="--sw:${c}" title="${k}"></button>`).join('')}${TH_OWN.includes(th) ? '<small class="meta">Bu görünümün kendi rengi var</small>' : ''}</div>
    <div><span>Kartlar</span>${[['kapak', '📕 Kapak'], ['polaroid', '📸 Polaroid'], ['mektup', '💌 Mektup']].map(([k, n]) => b(`data-cards="${k}"`, n, LS.get('cards', 'kapak') === k)).join('')}</div>
    <div><span>Metin</span>${b('data-k="say"', '💬 Konuşmaları vurgula', r.say)}${b('data-k="focus"', '🧘 Odak modu', r.focus)}${b('data-k="rhythm"', '🎵 Ritim modu', r.rhythm)}${b('data-k="gloss"', '🔎 Ayrıntı panelleri', r.gloss)}${b('data-k="mood"', '🎭 Videonun havası', r.mood)}</div>
  </div>`;
  el.onchange = null;
  el.onclick = e => {
    const x = e.target.closest('button');
    if (!x) return;
    if (x.dataset.th) {
      LS.set('themeAuto', false); LS.set('theme', x.dataset.th); applyTheme(x.dataset.th);
    } else if (x.dataset.auto) { LS.set('themeAuto', !LS.get('themeAuto', false)); applyTheme(LS.get('theme', 'dark')); }
    else if (x.dataset.cards) { LS.set('cards', x.dataset.cards); applyCards(); }
    else {
      const r = rset(), k = x.dataset.k;
      r[k] = k === 'size' ? Math.min(26, Math.max(13, r.size + +x.dataset.d)) : k === 'lh' ? +x.dataset.v : k === 'say' || k === 'focus' || k === 'rhythm' || k === 'gloss' || k === 'mood' ? !r[k] : k === 'book' ? !!x.dataset.v : x.dataset.v;
      LS.set('reader', r); applyReader();
      if (k === 'mood') document.documentElement.dataset.mood = r.mood ? curMood : '';
    }
    readerPanel(el);
  };
}
