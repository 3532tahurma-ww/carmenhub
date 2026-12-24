// CarmenHub - scene mixer (top of #/sesler): layers of single hits from snd/fx/ over one beat, made by tools/build-fx.ps1
const MX_TEMPO = { slow: ['🐢 Yavaş', 50], mid: ['🚶 Orta', 88], fast: ['🔥 Hızlı', 140], rise: ['🌋 Doruğa doğru', 0] };
const MX_RISE = 100; // seconds from slow to the peak
const MX_SPURT = [0, .8, 1.6, 2.5, 3.5, 4.8, 6.4]; // seconds after the peak: close together, then further apart
let mxIx = null, mxAc = null, mxRun = null; // mxRun: { t0, next, free, timer, out, gains, live, last } while playing
const mxBuf = {}; // clip url -> decoded audio

const mxSet = () => ({ tempo: 'mid', on: {}, vol: {}, ...LS.get('mx', {}) });
// mxRun.auto (scenefx.js): the player runs the mixer, the text sets { w: levels, bpm, use: layers to load }
const mxKit = () => mxRun?.auto ? mxIx.sets.at(-1) : mxIx.sets.find(k => k.id === mxSet().kit) || mxIx.sets.at(-1); // sound set, the newest by default
const mxReal = () => mxKit().layers.some(l => l.id === 'inleme'); // the set has its own voices: the made ones start switched off
const mxKept = (off = mxSet().off || []) => off.length ? mxKit().layers.map(l => ({ ...l, clips: l.clips.filter(c => !off.includes(c.f)) })) : mxKit().layers; // without the sounds taken out in the panel
const mxLayers = () => mxRun?.auto ? mxKept().filter(l => l.id !== 'soz') : [...mxKept(), { id: 'ses', icon: '😮‍💨', name: mxReal() ? 'Yapay ses' : 'İnleme', beat: 'voice', vol: .7, on: !mxReal() }];
const mxOn = (l, s) => mxRun?.auto ? l.beat === 'peak' || mxRun.auto.w[l.id] > 0 : s.on[l.id] ?? l.on;
const mxVol = (l, s) => s.vol[l.id] ?? l.vol;
const mxUrls = l => l.beat !== 'voice' ? l.clips.map(c => `snd/fx/${c.f}?v=${c.v}`)
  : sndIx.groups.filter(g => g.id === 'nefes').flatMap(g => g.lines).map(x => `${x.id}-${sndVoice()}`).filter(k => sndIx.clips[k]).map(k => `snd/${k}.mp3?v=${sndIx.clips[k].v}`);
// 'rise': climbs for MX_RISE seconds, stays at the peak for 15, then starts over
// around a climax (mxRun.peak, audio time): a last sprint, slower with every wave, then rest
function mxBpm(s, sec) {
  const r = mxRun;
  if (r?.peak) {
    const d = r.t0 + sec - r.peak;
    if (d < 0) return r.from + (168 - r.from) * Math.min(1, (d + 4) / 3);
    return d < 7 ? 168 - 118 * d / 7 : 46;
  }
  if (r?.auto) return r.auto.bpm;
  if (s.tempo !== 'rise') return MX_TEMPO[s.tempo][1];
  const p = Math.min(sec % (MX_RISE + 15) / MX_RISE, 1);
  return 45 + 120 * p ** 1.5;
}
const mxHasPeak = () => mxKit().layers.some(l => l.beat === 'peak');
function mxClimax(lead = 4, wet = true) {
  const r = mxRun, now = mxAc.currentTime, s = mxSet();
  if (!r?.t0 || r.peak || !mxHasPeak()) return;
  r.from = mxBpm(s, now - r.t0);
  r.peak = now + lead;
  for (const l of mxLayers().filter(x => wet && x.beat === 'peak' && mxOn(x, s))) {
    if (l.kind === 'run') MX_SPURT.forEach((d, i) => mxHit(l, r.peak + d + Math.random() * .08, 1.15 - i * .12));
    else { mxBed(l, r.peak + .15); mxBed(l, r.peak + 3); }
  }
  r.free.inleme = Math.max(r.speak || 0, r.peak - 1.5); // the moans lead in, words wait until after
  r.free.soz = r.peak + 11;
}
const mxLoad = l => mxFetch(mxUrls(l));
async function mxFetch(urls) {
  await Promise.all(urls.filter(u => !mxBuf[u]).map(async u => {
    const r = await fetch(u);
    if (!r.ok) throw new Error(r.status);
    mxBuf[u] = await mxAc.decodeAudioData(await r.arrayBuffer());
  }));
}
// the hits of one passage in the order they were played, then another passage
function mxNextOf(l) {
  const r = mxRun, i = r.last[l.id] ?? -1, c = l.clips;
  if (c[i + 1] && c[i]?.r === c[i + 1].r) return i + 1;
  const runs = [...new Set(c.map(x => x.r))], pool = runs.length > 1 ? runs.filter(x => x !== c[i]?.r) : runs;
  return c.findIndex(x => x.r === pool[Math.floor(Math.random() * pool.length)]);
}
// short room: noise that dies away and gets darker, so all layers sit in the same bedroom
function mxRoom() {
  const len = Math.round(mxAc.sampleRate * .45), b = mxAc.createBuffer(2, len, mxAc.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch); let y = 0;
    for (let i = 0; i < len; i++) { const p = i / len; y += (Math.random() * 2 - 1 - y) * (.5 - .42 * p); d[i] = y * Math.exp(-6 * p); }
  }
  const n = mxAc.createConvolver(); n.buffer = b; return n;
}
// an unbroken passage, faded into the next one
function mxBed(l, at) {
  const r = mxRun, have = mxUrls(l).filter(u => mxBuf[u]), pool = have.length > 1 ? have.filter(u => u !== r.last[l.id]) : have;
  if (!pool.length) return .3;
  const u = r.last[l.id] = pool[Math.floor(Math.random() * pool.length)], n = mxAc.createBufferSource(), g = mxAc.createGain();
  const rate = .95 + Math.random() * .1, len = mxBuf[u].duration / rate, x = len > 1.5 ? .35 : .02, t = Math.max(at, mxAc.currentTime); // a single kiss must keep its start
  n.buffer = mxBuf[u]; n.playbackRate.value = rate;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + x);
  g.gain.setValueAtTime(1, t + len - x); g.gain.linearRampToValueAtTime(0, t + len);
  n.connect(g).connect(r.swell[l.id]);
  n.onended = () => { r.live.delete(n); g.disconnect(); };
  r.live.add(n); n.start(t);
  if (l.pause) { r.speak = t + len + .3; return len + l.pause * (r.peak && t < r.peak + 7 ? .1 : 1) * (.6 + Math.random() * .8) * (1.3 - .7 * Math.min(mxBpm(mxSet(), t - r.t0) / 140, 1)); } // one voice at a time, sooner when it is fast
  return len - x + (l.rest ? Math.random() * l.rest : 0);
}
function mxHit(l, at, loud) {
  const r = mxRun, have = mxUrls(l).filter(u => mxBuf[u]), pool = have.length > 1 ? have.filter(u => u !== r.last[l.id]) : have;
  if (!pool.length) return;
  let u;
  if (l.kind === 'run') { const i = r.last[l.id] = mxNextOf(l); u = mxUrls(l)[i]; if (!mxBuf[u]) return; }
  else u = r.last[l.id] = pool[Math.floor(Math.random() * pool.length)];
  const n = mxAc.createBufferSource(), g = mxAc.createGain(), voice = l.beat === 'voice';
  n.buffer = mxBuf[u];
  n.playbackRate.value = voice ? 1 : l.kind === 'run' ? .97 + Math.random() * .06 : .92 + Math.random() * .16; // never the same hit twice
  g.gain.value = loud * (.75 + Math.random() * .25);
  n.connect(g).connect(r.gains[l.id]);
  n.onended = () => { r.live.delete(n); g.disconnect(); };
  r.live.add(n);
  n.start(Math.max(at, mxAc.currentTime));
}
function mxTick() {
  const r = mxRun, s = mxSet(), end = mxAc.currentTime + .25;
  if (r.peak && mxAc.currentTime > r.peak + 18) { r.peak = 0; r.t0 = mxAc.currentTime; } // rested: build up again
  if (!r.auto && s.tempo === 'rise' && mxAc.currentTime - r.t0 > MX_RISE + 4) mxClimax();
  const layers = mxLayers().filter(l => mxOn(l, s));
  while (r.next < end) {
    const bpm = mxBpm(s, r.next - r.t0), step = 60 / bpm, heat = Math.min(bpm / 140, 1), at = r.next + step * (Math.random() - .5) * .08;
    for (const l of layers) {
      if (l.beat === 'beat' && r.peak && r.next > r.peak + 5) continue; // lying still
      if (l.beat === 'beat') mxHit(l, at, .7 + .3 * heat);
      else if (l.beat === 'off' && Math.random() < .75) mxHit(l, at + step * .45, .8);
      else if (l.beat === 'late' && Math.random() < .8) mxHit(l, at + .04, .6 + .4 * heat);
      else if (l.swell && l.beat === 'bed') { // the passage breathes with the beat
        const g = r.swell[l.id].gain, t = Math.max(at, mxAc.currentTime);
        g.setTargetAtTime(1, t, step * .06); g.setTargetAtTime(1 - l.swell, t + step * .3, step * .18);
      }
      else if (l.beat === 'slow' && r.n % 3 === 0) mxHit(l, at, .8);
    }
    r.n++; r.next += step;
  }
  for (const l of layers) { // these keep their own time
    if (l.beat === 'bed') { r.free[l.id] ??= mxAc.currentTime + (l.pause || 0) * .4; if (l.pause) r.free[l.id] = Math.max(r.free[l.id], r.speak || 0); if (r.free[l.id] < end) r.free[l.id] = Math.max(r.free[l.id], mxAc.currentTime) + mxBed(l, r.free[l.id]); continue; }
    if (l.beat !== 'free' && l.beat !== 'voice') continue;
    const heat = Math.min(mxBpm(s, mxAc.currentTime - r.t0) / 140, 1), wait = l.beat === 'free' ? .6 + Math.random() * 1.6 : 1.6 + (1 - heat) * 3 + Math.random() * 2;
    r.free[l.id] ??= mxAc.currentTime + wait * .4;
    if (r.free[l.id] < end) { mxHit(l, r.free[l.id], .9); r.free[l.id] += wait; }
  }
  const b = $('#mx-bpm'); if (b) b.textContent = r.peak ? (mxAc.currentTime < r.peak ? '🔥 Geliyor…' : mxAc.currentTime < r.peak + 7 ? '💥 Doruk' : '😮‍💨 Dinleniyor') : `${Math.round(mxBpm(s, mxAc.currentTime - r.t0))} vuruş/dk`;
}
function mxStop() {
  mxTryStop();
  const r = mxRun;
  if (!r) return;
  mxRun = null;
  clearInterval(r.timer);
  r.live.forEach(n => { n.onended = null; try { n.stop(); } catch (e) { } });
  r.out.disconnect(); r.master.disconnect();
  const b = $('#mx-play'); if (b) { b.textContent = '▶ Sahneyi başlat'; b.setAttribute('aria-pressed', false); }
  const m = $('#mx-bpm'); if (m) m.textContent = '';
}
async function mxPlay(from, auto = null) { // from: keep the place in the climb
  mxAc ||= new (window.AudioContext || window.webkitAudioContext)();
  mxAc.resume(); // inside the tap, or iOS stays silent
  sndStop(); mxTryStop();
  const s = mxSet(), out = mxAc.createDynamicsCompressor(), me = mxRun = { n: 0, free: {}, last: {}, live: new Set(), gains: {}, swell: {}, out, auto, master: mxAc.createGain() };
  out.connect(me.master).connect(mxAc.destination);
  const wet = mxAc.createGain(), kit = mxKit(); wet.gain.value = kit.room || 0;
  if (kit.room) wet.connect(mxRoom()).connect(out);
  for (const l of mxLayers()) { const g = me.gains[l.id] = mxAc.createGain(); g.gain.value = auto && l.beat !== 'peak' ? 0 : mxVol(l, s); g.connect(out); g.connect(wet); (me.swell[l.id] = mxAc.createGain()).connect(g); }
  if (!auto) { $('#mx-play').textContent = '⏹ Durdur'; $('#mx-play').setAttribute('aria-pressed', true); }
  try { await Promise.all(mxLayers().filter(l => auto ? auto.use.has(l.id) : mxOn(l, s)).map(mxLoad)); }
  catch (e) { if (mxRun === me) { mxStop(); if (!auto) toast('📡 Sesler açılamadı.'); else if (W) W.fxBad = true; } return; }
  if (mxRun !== me) return;
  me.next = mxAc.currentTime + .1; me.t0 = from || me.next;
  me.timer = setInterval(mxTick, 60);
  mxTick();
}
// try the sounds one by one: an item is one recording (a 'run' plays its hits in order)
let mxTry = null; // { key, live } while one plays
const mxItems = l => l.kind === 'run' ? [...new Set(l.clips.map(c => c.r))].map(r => l.clips.filter(c => c.r === r)) : l.clips.map(c => [c]);
const mxItem = key => { const [id, i] = key.split(':'); return mxItems(mxKit().layers.find(l => l.id === id))[i]; };
function mxTryStop() {
  const t = mxTry; mxTry = null;
  t?.live.forEach(n => { n.onended = null; try { n.stop(); } catch (e) { } });
  document.querySelectorAll('[data-mxp].on').forEach(b => { b.classList.remove('on'); b.setAttribute('aria-pressed', false); });
}
async function mxTryPlay(b) {
  const key = b.dataset.mxp, again = mxTry?.key === key;
  mxAc ||= new (window.AudioContext || window.webkitAudioContext)();
  mxAc.resume();
  sndStop(); mxStop();
  if (again) return;
  const me = mxTry = { key, live: [] }, clips = mxItem(key), urls = clips.map(c => `snd/fx/${c.f}?v=${c.v}`);
  b.classList.add('on'); b.setAttribute('aria-pressed', true);
  try { await mxFetch(urls); } catch (e) { if (mxTry === me) { mxTryStop(); toast('📡 Ses açılamadı.'); } return; }
  if (mxTry !== me) return;
  let at = mxAc.currentTime + .05;
  urls.forEach((u, i) => {
    const n = mxAc.createBufferSource(); n.buffer = mxBuf[u]; n.connect(mxAc.destination); n.start(at); me.live.push(n);
    at += Math.max(n.buffer.duration, .4);
    if (i === urls.length - 1) n.onended = () => { if (mxTry === me) mxTryStop(); };
  });
}
function mxTryHtml() {
  const off = mxSet().off || [];
  return `<h2 class="sec-title">🔎 Sesleri tek tek dene <small class="meta">${esc(mxKit().name)}</small></h2>
    <p class="cat-desc">Dokun, duy. 🚫 ile çıkardığın ses karışımda çalmaz, tekrar dokununca döner.</p>
    ${mxKit().layers.map(l => { const items = mxItems(l), out = items.filter(c => off.includes(c[0].f)).length;
      return `<details class="mx-try"><summary>${l.icon} ${esc(l.name)} <small class="meta">${items.length} ses<span data-mxn="${esc(l.id)}">${out ? ` · ${out} kapalı` : ''}</span></small></summary><div class="mx-items">${items.map((c, i) => { const no = off.includes(c[0].f), sec = c.reduce((a, x) => a + x.sec, 0).toFixed(1).replace('.', ',');
        return `<div class="mx-item${no ? ' off' : ''}"><button class="mx-p" data-mxp="${esc(l.id)}:${i}" aria-pressed="false"><b>${i + 1}</b><span>${esc(c[0].n || 'Ses')}</span><small>${c.length > 1 ? c.length + ' vuruş' : sec + ' sn'}</small></button><button class="mx-x" data-mxo="${esc(l.id)}:${i}" aria-pressed="${no}" aria-label="${no ? 'Karışıma geri al' : 'Karışımdan çıkar'}">${no ? '↩️' : '🚫'}</button></div>`; }).join('')}</div></details>`; }).join('')}`;
}
function mxHtml() {
  if (!mxIx?.sets?.length) return '';
  const s = mxSet();
  return `<h2 class="sec-title">🎚️ Sahne karıştırıcı</h2>
    <p class="cat-desc">Sesleri üst üste bindir, tempoyu seç. Vuruşlar her seferinde biraz değişir.</p>
    ${mxIx.sets.length > 1 ? `<div class="snd-bar mx-kits"><small class="meta">Karşılaştır:</small>${mxIx.sets.map(k => `<button class="chip${k === mxKit() ? ' on' : ''}" data-mxk="${esc(k.id)}" aria-pressed="${k === mxKit()}">🎧 ${esc(k.name)}</button>`).join('')}</div>` : ''}
    <div class="snd-bar">${Object.entries(MX_TEMPO).map(([k, [n]]) => `<button class="chip${k === s.tempo ? ' on' : ''}" data-mxt="${k}" aria-pressed="${k === s.tempo}">${n}</button>`).join('')}<small class="meta" id="mx-bpm"></small>${mxHasPeak() ? '<button class="btn" id="mx-peak">💥 Boşal</button>' : ''}<button class="btn primary" id="mx-play" aria-pressed="${!!mxRun}">${mxRun ? '⏹ Durdur' : '▶ Sahneyi başlat'}</button></div>
    <div class="mx-list">${mxLayers().filter(l => mxUrls(l).length).map(l => `<div class="mx-row"><button class="chip${mxOn(l, s) ? ' on' : ''}" data-mxl="${esc(l.id)}" aria-pressed="${mxOn(l, s)}">${l.icon} ${esc(l.name)}</button><input type="range" min="0" max="1" step=".05" value="${mxVol(l, s)}" data-mxv="${esc(l.id)}" aria-label="${esc(l.name)} ses düzeyi"></div>`).join('')}</div>
    ${mxTryHtml()}`;
}
function mxWire() {
  if (!$('#mx-play')) return;
  const mark = (b, on) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); };
  $('#mx-play').onclick = () => { if (mxRun) mxStop(); else mxPlay(); };
  if ($('#mx-peak')) $('#mx-peak').onclick = async () => { if (!mxRun) await mxPlay(); mxClimax(); };
  view.querySelectorAll('[data-mxk]').forEach(b => b.onclick = () => { // same scene, other sounds, without stopping
    const t0 = mxRun?.t0, play = !!mxRun; mxStop();
    LS.set('mx', { ...mxSet(), kit: b.dataset.mxk });
    soundsView(); // every set has its own layers
    if (play) mxPlay(t0);
  });
  view.querySelectorAll('[data-mxt]').forEach(b => b.onclick = () => {
    LS.set('mx', { ...mxSet(), tempo: b.dataset.mxt });
    if (mxRun?.t0) mxRun.t0 = mxAc.currentTime; // the climb starts from the beginning
    view.querySelectorAll('[data-mxt]').forEach(x => mark(x, x === b));
  });
  view.querySelectorAll('[data-mxl]').forEach(b => b.onclick = () => {
    const s = mxSet(), l = mxLayers().find(x => x.id === b.dataset.mxl), on = !mxOn(l, s);
    s.on[l.id] = on; LS.set('mx', s); mark(b, on);
    if (mxRun) { delete mxRun.free[l.id]; if (on) mxLoad(l).catch(() => toast('📡 Ses açılamadı.')); }
  });
  view.querySelectorAll('[data-mxp]').forEach(b => b.onclick = () => mxTryPlay(b));
  view.querySelectorAll('[data-mxo]').forEach(b => b.onclick = () => {
    const id = b.dataset.mxo.split(':')[0], f = mxItem(b.dataset.mxo).map(c => c.f), s = mxSet(), was = s.off || [], no = !was.includes(f[0]);
    LS.set('mx', { ...s, off: no ? [...was, ...f] : was.filter(x => !f.includes(x)) });
    b.closest('.mx-item').classList.toggle('off', no); b.textContent = no ? '↩️' : '🚫';
    b.setAttribute('aria-pressed', no); b.setAttribute('aria-label', no ? 'Karışıma geri al' : 'Karışımdan çıkar');
    const out = b.closest('.mx-items').querySelectorAll('.off').length; $(`[data-mxn="${id}"]`).textContent = out ? ` · ${out} kapalı` : '';
  });
  view.querySelectorAll('[data-mxv]').forEach(i => i.oninput = () => {
    const s = mxSet(); s.vol[i.dataset.mxv] = +i.value; LS.set('mx', s);
    if (mxRun) mxRun.gains[i.dataset.mxv].gain.value = +i.value;
  });
}
document.addEventListener('visibilitychange', () => { if (document.hidden) mxStop(); });
