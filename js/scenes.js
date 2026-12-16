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
    return { place, night, cast, fx, label: SC_PLACES[place][0] };
  });
  if (plan[1] && cues.some(c => c.sc === 0 && c.k === 'text' && c.para < 0)) plan[0] = plan[1]; // tanıtım, ilk sahnenin yerinde
  return plan;
}

// --- katmanlı sahne ---
const figUrl = (id, x = 'c') => DB.figs?.[id] ? `img/f/${id}-${x}.webp?v=${DB.figs[id]}` : '';
function stHtml(s, pl, seed = 1) {
  const key = pl && `${pl.place}-${pl.night ? 'n' : 'd'}`, cast = pl ? pl.cast.filter(q => figUrl(q.id)) : [];
  if (!cast.length || !DB.bgs?.[key]) return `<div class="wt-blur">${wtArt(s)}</div><div class="wt-kb" data-m="${seed % 4}">${wtArt(s)}</div>`;
  const R = rng(seedOf(s.id + seed)), bits = { dust: 12, snow: 34, bokeh: 12, steam: 5 }[pl.fx] || 0;
  return `<div class="st-cam"><div class="st-b" style="background-image:url('img/b/${key}.webp?v=${DB.bgs[key]}')"></div><div class="st-tint"></div>
    <div class="st-fx sf-${pl.fx}">${Array.from({ length: bits }, () => `<i style="--x:${(R() * 100).toFixed(1)}%;--y:${(R() * 100).toFixed(1)}%;--t:${(R() * 10 + 7).toFixed(1)}s;--o:-${(R() * 16).toFixed(1)}s;--s:${(R() * 0.8 + 0.5).toFixed(2)}"></i>`).join('')}</div>
    <div class="st-cast n${cast.length}">${cast.map((q, i) => `<div class="st-p p${i}" data-p="${esc(q.id)}"><img src="${figUrl(q.id)}" data-x="c" alt="" onerror="this.remove()"></div>`).join('')}</div></div>`;
}
const ST_X = { 1: [79], 2: [78, 22], 3: [84, 16, 50] };
// konuşan öne çıkar, ifadesi değişir, kamera ona yaklaşır
function stCue(box, c, k) {
  const ps = [...box.querySelectorAll('.st-p')], cam = box.querySelector('.st-cam');
  if (!cam) return;
  const who = c.who?.id || (ps.length === 1 ? ps[0].dataset.p : ''), on = c.who ? ps.findIndex(e => e.dataset.p === who) : -1;
  ps.forEach((e, i) => {
    e.classList.toggle('on', i === on); e.classList.toggle('off', on >= 0 && i !== on);
    const im = e.querySelector('img');
    if (!im) return;
    let x = im.dataset.x;
    if (e.dataset.p === who && c.ex) { x = c.ex; im._k = k; } else if (x !== 'c' && Math.abs(k - (im._k ?? k)) > 2) x = 'c';
    if (x !== im.dataset.x) { im.dataset.x = x; im.src = figUrl(e.dataset.p, x); }
  });
  if (on >= 0) { cam.style.transformOrigin = `${ST_X[ps.length][on]}% 30%`; cam.style.transform = 'scale(1.14)'; }
  else if (k % 5 === 0) cam.style.transform = k % 10 ? 'scale(1.06)' : 'none';
}
