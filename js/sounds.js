// CarmenHub - scene sounds (#/sesler): short voice clips from snd/, made by tools/build-sounds.ps1
let sndIx = null, sndCur = null; // sndCur: { key, a: sndEl once it plays, t: timer to the next clip }
const sndEl = new Audio(); // one element for every clip: iOS lets it play on after the first tap
const sndUrl = {}; // clip key -> object URL (blobs, so offline playback needs no Range support)

const sndVoice = () => { const v = LS.get('sndVoice', ''); return sndIx.voices.some(x => x.id === v) ? v : sndIx.voices[0].id; };
const sndMark = () => document.querySelectorAll('[data-snd]').forEach(b => {
  const on = !!sndCur && sndCur.key.startsWith(b.dataset.snd + '-');
  b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
});
function sndStop() {
  const c = sndCur;
  sndCur = null;
  if (c?.a) { c.a.onended = null; c.a.pause(); }
  clearTimeout(c?.t);
  const m = $('#snd-mix'); if (m) m.textContent = '🔀 Karışık çal';
  sndMark();
}
async function sndPlay(line, mix) {
  const key = `${line}-${sndVoice()}`, clip = sndIx.clips[key];
  sndStop();
  if (!clip) { toast('Bu ses henüz üretilmedi.'); return; }
  const me = sndCur = { key };
  if (mix) $('#snd-mix').textContent = '⏹ Durdur';
  sndMark();
  try {
    if (!sndUrl[key]) {
      const r = await fetch(`snd/${key}.mp3?v=${clip.v}`);
      if (!r.ok) throw new Error(r.status);
      sndUrl[key] = URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'audio/mpeg' }));
    }
    if (sndCur !== me) return;
    me.a = sndEl; sndEl.src = sndUrl[key];
    me.a.onended = () => {
      if (!mix) { sndStop(); return; }
      me.t = setTimeout(() => sndPlay(sndNext(line), true), 300 + Math.random() * 900);
    };
    await me.a.play();
  } catch (e) {
    if (sndCur !== me) return;
    sndStop();
    toast('📡 Ses açılamadı.');
  }
}
const sndNext = last => {
  const v = sndVoice(), l = sndIx.groups.flatMap(g => g.lines).filter(x => x.id !== last && sndIx.clips[`${x.id}-${v}`]);
  return l[Math.floor(Math.random() * l.length)]?.id || last || sndIx.groups[0].lines[0].id;
};
function soundsView() {
  renderCats(false);
  const title = '<h2 class="sec-title">🔊 Sahne sesleri <small class="meta">deneme</small></h2>';
  if (!sndIx) {
    view.innerHTML = title + '<p class="meta">Yükleniyor…</p>';
    Promise.all([getJson('snd/index.json'), getJson('snd/fx.json').catch(() => null)]).then(([d, fx]) => { sndIx = d; mxIx = fx; if (location.hash === '#/sesler') soundsView(); })
      .catch(() => { if (location.hash === '#/sesler') view.innerHTML = title + emptyBox('📡', 'Sesler yüklenemedi. Bağlantını kontrol et.'); });
    return;
  }
  const v = sndVoice();
  view.innerHTML = `${title}<p class="cat-desc">Dokun, duy. Tekrar dokununca susar. </p>${mxHtml()}
    <h2 class="sec-title">🎙️ Tek tek</h2><p class="cat-desc">Bu sesler yapay, CarmenLabs'ta üretildi.</p>
    <div class="snd-bar">${sndIx.voices.map(x => `<button class="chip${x.id === v ? ' on' : ''}" data-sv="${esc(x.id)}" aria-pressed="${x.id === v}">🎙️ ${esc(x.label)}</button>`).join('')}<button class="btn primary" id="snd-mix">🔀 Karışık çal</button></div>
    ${sndIx.groups.map(g => `<h2 class="sec-title">${g.icon} ${esc(g.name)}</h2><div class="snd-grid">${g.lines.map(l => {
      const c = sndIx.clips[`${l.id}-${v}`];
      return `<button class="snd" data-snd="${esc(l.id)}" aria-pressed="false"${c ? '' : ' disabled'}><b>${esc(l.text)}</b><small>${c ? String(c.sec).replace('.', ',') + ' sn' : 'yok'}</small></button>`;
    }).join('')}</div>`).join('')}`;
  view.querySelectorAll('[data-sv]').forEach(b => b.onclick = () => { sndStop(); mxStop(); LS.set('sndVoice', b.dataset.sv); soundsView(); });
  view.querySelectorAll('[data-snd]').forEach(b => b.onclick = () => b.classList.contains('on') ? sndStop() : sndPlay(b.dataset.snd));
  $('#snd-mix').onclick = () => $('#snd-mix').textContent.includes('Durdur') ? sndStop() : sndPlay(sndNext(''), true);
  mxWire();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) sndStop(); });
