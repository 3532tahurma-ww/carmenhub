// CarmenHub - where a scene takes place, time of day, weather, who is in it; layered stage (img/b backgrounds + img/f cutouts)
// Also loaded by tools/build-covers.ps1 (SC_PLACES), so the cover and the player agree on the place.
const SC_PLACES = {
  elevator: ['🛗 Asansör', /asansör/g], hospital: ['🏥 Klinik', /eczane|eczac|hastane|klinik|muayene|hemşire/g], casino: ['🎰 Gazino', /gazino|rulet|krupiye|kumarhane|casino/g],
  club: ['🪩 Kulüp', /gece kulüb|kulüp|\bdj\b|dans pisti|pistte/g], pub: ['🍸 Bar', /\bbar(da|ın|a|dan)?\b|barmen|meyhane|parti|kadeh/g],
  police: ['🚔 Karakol', /karakol|polis|ifade odası/g], beach: ['🏖️ Sahil', /plaj|sahil|kumsal|deniz|tekne|yelken|iskele/g], gym: ['🏋️ Salon', /spor salon|dojo|karate|antrenman|soyunma oda|fitness|yoga|minder/g],
  spa: ['♨️ Hamam & spa', /sauna|hamam|masaj|buğu/g], school: ['🎓 Okul', /okul|üniversite|kütüphane|sınıf|mezuniyet|kampüs|dönem sonu/g],
  kitchen: ['🍳 Mutfak', /mutfak|tezg[aâ]h|menemen|fırın|ocak/g], cafe: ['☕ Kafe', /kafe|kahveci|barista/g], farm: ['🌾 Çiftlik', /çiftlik|bağ ev|yayla|ahır/g],
  hotel: ['🏨 Otel', /otel|resepsiyon|lobi/g], cinema: ['🎭 Sahne', /sinema|tiyatro|sahne arkası/g], mall: ['🛍️ Mağaza', /mağaza|butik|terzi|kabin|avm/g],
  office: ['💼 Ofis', /ofis|toplantı|yönetim kurulu|mesai/g], car: ['🚗 Araba', /araba|otopark|arka koltuk|direksiyon/g], park: ['🌳 Park', /\bpark(ta|ın|a)?\b|orman|bahçe/g],
  fair: ['🎡 Lunapark', /festival|lunapark|panayır/g], church: ['💒 Kilise', /düğün|kilise|nik[aâ]h/g], home: ['🏠 Ev', /salon(da|un)?\b|kanepe|koltuk|ev arkadaş|komşu|kapı(yı|da)/g]
};
const SC_FX = [['rain', /yağmur|sağanak|fırtına/], ['snow', /kar yağ|kar tane|lapa lapa|karlı /], ['candle', /mum ışığ|mumlar|mum yak|şömine/]];
const SC_MOOD = [['s', /şaşır|gözleri (büyü|açıl|irileş)|irkil|donup kal|inanamı/], ['g', /kahkaha|gülüyor|güldü|gülerek|kıkırd/], ['y', /utan|kızarı|kızardı|mahcup|başını eğ|gözlerini kaçır/]];
const scLow = t => String(t || '').toLocaleLowerCase('tr');
const scCount = (t, re) => (t.match(re) || []).length;
const scMood = t => { const l = scLow(t).replace(/"[^"]*"/g, ' '); return (SC_MOOD.find(([, re]) => re.test(l)) || [''])[0]; };
// sahnenin yeri metinden; belli değilse önceki sahnede kalınır, o da yoksa bütün videonun yeri
function scBest(t, min, head = '') {
  let best = min, key = '';
  for (const [k, [, re]] of Object.entries(SC_PLACES)) {
    const n = (scCount(t, re) + scCount(t.slice(0, 400), re) + scCount(head, re) * 8) * (k === 'home' ? 0.6 : 1);
    if (n > best) { best = n; key = k; }
  }
  return key;
}
function scPlan(s, cues) {
  const tx = [], ps = peopleOf(s);
  cues.forEach(c => { tx[c.sc] = (tx[c.sc] || '') + ' ' + (c.raw || (c.k === 'chap' ? c.html : '')); });
  const all = scLow(tx.join(' ')), head = scLow([s.title, (s.tags || []).join(' , '), s.summary].join(' , '));
  let place = scBest(all, 2, head) || 'home', cast = ps.slice(0, 3);
  let night = scCount(all, /gece|akşam|karanlık/g) > scCount(all, /sabah|öğle|güneş/g);
  const plan = tx.map(t => {
    const l = scLow(t), n = scCount(l, /gece|akşam|karanlık|ay ışığı/g) - scCount(l, /sabah|öğle|güneş|ikindi/g);
    place = scBest(l, 1.5) || place;
    if (n) night = n > 0;
    const inn = ps.filter(q => t.includes(q.name)).slice(0, 3);
    if (inn.length) cast = inn;
    const fx = (SC_FX.find(([, re]) => re.test(l)) || [''])[0] || (place === 'spa' ? 'steam' : night && /^(car|club|pub|fair|casino|cinema)$/.test(place) ? 'bokeh' : 'dust');
    const sure = scCount(l.slice(0, 400), SC_PLACES[place][1]) > 0 && scCount(l, SC_PLACES[place][1]) > 2; // yer adı ekrana ancak metin açıkça söylüyorsa yazılır
    return { place, night, cast, fx, sure, label: SC_PLACES[place][0] };
  });
  if (plan[1] && cues.some(c => c.sc === 0 && c.k === 'text' && c.para < 0)) plan[0] = { ...plan[1] }; // tanıtım, ilk sahnenin yerinde
  return plan;
}
// paragrafın başındaki zaman atlaması ("Ertesi sabah", "İki saat sonra"); konuşma içindekiler sayılmaz
const SC_DAY = 'pazartesi|salı|çarşamba|perşembe|cumartesi|cuma|pazar';
const SC_TIME = new RegExp(`(?<!\\p{L})((?:ertesi|aynı) (?:gün|sabah|akşam|gece|öğlen?|hafta)|(?:bir|iki|üç|dört|beş|altı|yedi|sekiz|dokuz|on|yirmi|yarım|birkaç|\\d+) (?:dakika|saat|gün|gece|hafta|ay|yıl) (?:sonra|önce)|gece yarısı|gün batımı|sabaha karşı|akşamüstü|(?:${SC_DAY}) (?:sabahı|akşamı|gecesi|günü))(?!\\p{L})`, 'u');
const SC_TIME0 = new RegExp(`^(sabah|öğlen?|öğleden sonra|akşam|gece|şafak|${SC_DAY})(?=[ ,.:·])(?! (?:kulüb|lamba|elbise|yemeğ|boyunca|gibi))`, 'u');
function scTime(raw) {
  const t = scLow(raw).replace(/"[^"]*("|$)/g, ' ').trim().slice(0, 70), m = t.match(SC_TIME0) || t.match(SC_TIME);
  return m ? m[1][0].toLocaleUpperCase('tr') + m[1].slice(1) : '';
}
// adlı bölümler: sahne başları + uzun sahnede zaman atlaması ya da eşit aralık; plan'a geçiş türünü (cut), ❦ işaretine yer/zaman kartını yazar
const CH_MIN = 45, CH_MAX = 210, CH_LEN = 150;
function scChaps(cues, plan) {
  const at = []; let T = 0;
  cues.forEach(c => { at.push(T); T += c.d; });
  const first = k => { while (k < cues.length && cues[k].k !== 'text') k++; return k; };
  const intro = cues.some(c => c.sc === 0 && c.k === 'text' && c.para < 0) && plan.length > 1, starts = [];
  plan.forEach((pl, sc) => {
    const a = cues.findIndex(c => c.sc === sc);
    if (a < 0) return;
    let b = a; while (b < cues.length && cues[b].sc === sc) b++;
    const end = b < cues.length ? at[b] : T, cuts = [a], ps = [];
    starts.push(a);
    if (intro && !sc) return;
    for (let k = first(a) + 1; k < b; k++) if (cues[k].k === 'text' && cues[k].para > cues[k - 1].para) ps.push(k);
    ps.forEach(k => { if (scTime(cues[k].raw) && at[k] - at[cuts[cuts.length - 1]] >= CH_MIN && end - at[k] >= CH_MIN) cuts.push(k); });
    [...cuts].forEach((k, i) => {
      const t1 = i + 1 < cuts.length ? at[cuts[i + 1]] : end, len = t1 - at[k], n = len > CH_MAX ? Math.round(len / CH_LEN) : 1;
      for (let j = 1; j < n; j++) {
        const goal = at[k] + len * j / n, near = ps.reduce((m, x) => Math.abs(at[x] - goal) < Math.abs(at[m] - goal) ? x : m, k);
        if (near !== k) starts.push(near);
      }
    });
    starts.push(...cuts.slice(1));
  });
  let prev = '', named = '';
  const out = [...new Set(starts)].sort((a, b) => a - b).map(k => {
    const c = cues[k], pl = plan[c.sc], f = cues[first(k)], raw = f && f.sc === c.sc ? f.raw : '', [icon, ...w] = pl.label.split(' '), place = w.join(' ');
    const time = scTime(raw), moved = prev !== pl.place, say = pl.sure && named !== pl.place, head = k > 0 && cues[k - 1].sc !== c.sc;
    const words = raw.replace(/["“”*]/g, '').trim().split(/\s+/), open = words.slice(0, 5).join(' ').replace(/[.,;:…]+$/, '') + (words.length > 5 ? '…' : '');
    if (intro && !k) return { k, t: 0, icon: '👩', name: 'Tanıtım', sub: '' };
    prev = pl.place; if (say) named = prev;
    if (head) {
      pl.cut = moved || time ? 'hard' : 'soft';
      if (c.k === 'sep' && (time || say)) { c.d = 2.2; c.card = true; c.html = `<small>${time && say ? pl.label : pl.night ? '🌙' : '☀️'}</small><b>${esc(time || place)}</b>`; }
    }
    const name = c.k === 'chap' ? c.html : esc(time ? time + (say ? ' · ' + place : '') : say ? place : open || place);
    return { k, t: 0, icon: pl.sure ? icon : '🎬', name, sub: name === esc(open) ? '' : esc(open) };
  });
  T = 0; cues.forEach((c, k) => { const h = out.find(x => x.k === k); if (h) h.t = T; T += c.d; });
  return out;
}

// --- katmanlı sahne ---
const figUrl = (id, x = 'c') => DB.figs?.[id] ? `img/f/${id}-${x}.webp?v=${DB.figs[id]}` : '';
function stHtml(s, pl, seed = 1) {
  const key = pl && `${pl.place}-${pl.night ? 'n' : 'd'}`, cast = pl ? pl.cast.filter(q => figUrl(q.id)) : [];
  if (!cast.length || !DB.bgs?.[key]) return `<div class="wt-blur">${wtArt(s)}</div><div class="wt-kb" data-m="${seed % 4}">${wtArt(s)}</div>`;
  const R = rng(seedOf(s.id + seed)), bits = { dust: 12, snow: 34, bokeh: 12, steam: 5 }[pl.fx] || 0;
  return `<div class="st-cam"><div class="st-b" style="background-image:url('img/b/${key}.webp?v=${DB.bgs[key]}')"></div><div class="st-tint"></div>
    <div class="st-fx sf-${pl.fx}">${Array.from({ length: bits }, () => `<i style="--x:${(R() * 100).toFixed(1)}%;--y:${(R() * 100).toFixed(1)}%;--t:${(R() * 10 + 7).toFixed(1)}s;--o:-${(R() * 16).toFixed(1)}s;--s:${(R() * 0.8 + 0.5).toFixed(2)}"></i>`).join('')}</div>
    <div class="st-cast n${cast.length}">${cast.map((q, i) => `<div class="st-p p${i}" data-p="${esc(q.id)}" data-x="c"><div class="st-h"><img class="st-f" src="${figUrl(q.id)}" alt="" onerror="this.remove()"><img class="st-bl" style="--b:${(R() * 2.6 + 3.6).toFixed(1)}s;--bd:-${(R() * 4).toFixed(1)}s" src="${figUrl(q.id, 'b')}" alt="" onerror="this.remove()"></div></div>`).join('')}</div></div>`;
}
const ST_X = { 1: [79], 2: [78, 22], 3: [84, 16, 50] };
// yeni ifade eskisinin üstünde belirir
function stFace(e, x) {
  const h = e.querySelector('.st-h'), im = new Image();
  e.dataset.x = x; im.className = 'st-f in'; im.alt = '';
  im.onload = () => {
    if (e.dataset.x !== x) return;
    const old = [...h.querySelectorAll('.st-f')];
    h.insertBefore(im, h.querySelector('.st-bl'));
    setTimeout(() => old.forEach(o => o.remove()), 380);
  };
  im.src = figUrl(e.dataset.p, x);
}
// plan ölçekleri: anlatımda geniş, kimin konuştuğu belli değilse orta, konuşanda yakın, fısıltıda en yakın
const ST_SHOT = { wide: 1, mid: 1.1, close: 1.26, near: 1.36 };
// konuşan öne çıkar, ifadesi değişir; kamera planı konuşmaya göre kurulur
function stCue(box, c, k) {
  const ps = [...box.querySelectorAll('.st-p')], cam = box.querySelector('.st-cam');
  if (!cam) return;
  const who = c.who?.id || (ps.length === 1 ? ps[0].dataset.p : ''), on = c.who ? ps.findIndex(e => e.dataset.p === who) : -1;
  ps.forEach((e, i) => {
    e.classList.toggle('on', i === on); e.classList.toggle('off', on >= 0 && i !== on);
    e.classList.toggle('talk', i === on && /"/.test(c.raw || ''));
    let x = e.dataset.x;
    if (e.dataset.p === who && c.ex) { x = c.ex; e._k = k; } else if (x !== 'c' && Math.abs(k - (e._k ?? k)) > 2) x = 'c';
    if (x !== e.dataset.x) stFace(e, x);
  });
  const shot = on >= 0 ? (c.fx === 'whisper' ? 'near' : 'close') : /"/.test(c.raw || '') ? 'mid' : 'wide', key = shot + on;
  if (cam.dataset.shot === key && (shot !== 'wide' || k % 5)) return;
  cam.dataset.shot = key;
  if (on >= 0) cam.style.transformOrigin = `${ST_X[ps.length][on]}% 30%`;
  cam.style.transform = `scale(${shot === 'wide' && k % 10 >= 5 ? 1.06 : ST_SHOT[shot]})`;
}
