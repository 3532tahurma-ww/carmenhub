// CarmenHub - scene mixer (top of #/sesler): layers of single hits from snd/fx/ over one beat, made by tools/build-fx.ps1
const MX_TEMPO = { slow: ['🐢 Yavaş', 50], mid: ['🚶 Orta', 88], fast: ['🔥 Hızlı', 140], rise: ['🌋 Doruğa doğru', 0] };
const MX_RISE = 100; // seconds from slow to the peak
let mxIx = null, mxAc = null, mxRun = null; // mxRun: { t0, next, free, timer, out, gains, live, last } while playing
const mxBuf = {}; // clip url -> decoded audio

const mxSet = () => ({ tempo: 'mid', on: {}, vol: {}, ...LS.get('mx', {}) });
const mxKit = () => mxIx.sets.find(k => k.id === mxSet().kit) || mxIx.sets.at(-1); // sound set, the newest by default
const mxLayers = () => [...mxKit().layers, { id: 'ses', icon: '😮‍💨', name: 'İnleme', beat: 'voice', vol: .7, on: true }];
const mxOn = (l, s) => s.on[l.id] ?? l.on;
const mxVol = (l, s) => s.vol[l.id] ?? l.vol;
const mxUrls = l => l.beat !== 'voice' ? l.clips.map(c => `snd/fx/${c.f}?v=${c.v}`)
  : sndIx.groups.filter(g => g.id === 'nefes').flatMap(g => g.lines).map(x => `${x.id}-${sndVoice()}`).filter(k => sndIx.clips[k]).map(k => `snd/${k}.mp3?v=${sndIx.clips[k].v}`);
// 'rise': climbs for MX_RISE seconds, stays at the peak for 15, then starts over
function mxBpm(s, sec) {
  if (s.tempo !== 'rise') return MX_TEMPO[s.tempo][1];
  const p = Math.min(sec % (MX_RISE + 15) / MX_RISE, 1);
  return 45 + 120 * p ** 1.5;
}
async function mxLoad(l) {
  await Promise.all(mxUrls(l).filter(u => !mxBuf[u]).map(async u => {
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
  const layers = mxLayers().filter(l => mxOn(l, s));
  while (r.next < end) {
    const bpm = mxBpm(s, r.next - r.t0), step = 60 / bpm, heat = Math.min(bpm / 140, 1), at = r.next + step * (Math.random() - .5) * .08;
    for (const l of layers) {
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
    if (l.beat === 'bed') { r.free[l.id] ??= mxAc.currentTime; if (r.free[l.id] < end) r.free[l.id] = Math.max(r.free[l.id], mxAc.currentTime) + mxBed(l, r.free[l.id]); continue; }
    if (l.beat !== 'free' && l.beat !== 'voice') continue;
    const heat = Math.min(mxBpm(s, mxAc.currentTime - r.t0) / 140, 1), wait = l.beat === 'free' ? .6 + Math.random() * 1.6 : 1.6 + (1 - heat) * 3 + Math.random() * 2;
    r.free[l.id] ??= mxAc.currentTime + wait * .4;
    if (r.free[l.id] < end) { mxHit(l, r.free[l.id], .9); r.free[l.id] += wait; }
  }
  const b = $('#mx-bpm'); if (b) b.textContent = `${Math.round(mxBpm(s, mxAc.currentTime - r.t0))} vuruş/dk`;
}
function mxStop() {
  const r = mxRun;
  if (!r) return;
  mxRun = null;
  clearInterval(r.timer);
  r.live.forEach(n => { n.onended = null; try { n.stop(); } catch (e) { } });
  r.out.disconnect();
  const b = $('#mx-play'); if (b) { b.textContent = '▶ Sahneyi başlat'; b.setAttribute('aria-pressed', false); }
  const m = $('#mx-bpm'); if (m) m.textContent = '';
}
async function mxPlay(from) { // from: keep the place in the climb
  mxAc ||= new (window.AudioContext || window.webkitAudioContext)();
  mxAc.resume(); // inside the tap, or iOS stays silent
  sndStop();
  const s = mxSet(), out = mxAc.createDynamicsCompressor(), me = mxRun = { n: 0, free: {}, last: {}, live: new Set(), gains: {}, swell: {}, out };
  out.connect(mxAc.destination);
  const wet = mxAc.createGain(), kit = mxKit(); wet.gain.value = kit.room || 0;
  if (kit.room) wet.connect(mxRoom()).connect(out);
  for (const l of mxLayers()) { const g = me.gains[l.id] = mxAc.createGain(); g.gain.value = mxVol(l, s); g.connect(out); g.connect(wet); (me.swell[l.id] = mxAc.createGain()).connect(g); }
  $('#mx-play').textContent = '⏹ Durdur'; $('#mx-play').setAttribute('aria-pressed', true);
  try { await Promise.all(mxLayers().filter(l => mxOn(l, s)).map(mxLoad)); }
  catch (e) { if (mxRun === me) { mxStop(); toast('📡 Sesler açılamadı.'); } return; }
  if (mxRun !== me) return;
  me.next = mxAc.currentTime + .1; me.t0 = from || me.next;
  me.timer = setInterval(mxTick, 60);
  mxTick();
}
function mxHtml() {
  if (!mxIx?.sets?.length) return '';
  const s = mxSet();
  return `<h2 class="sec-title">🎚️ Sahne karıştırıcı</h2>
    <p class="cat-desc">Sesleri üst üste bindir, tempoyu seç. Vuruşlar her seferinde biraz değişir.</p>
    ${mxIx.sets.length > 1 ? `<div class="snd-bar mx-kits"><small class="meta">Karşılaştır:</small>${mxIx.sets.map(k => `<button class="chip${k === mxKit() ? ' on' : ''}" data-mxk="${esc(k.id)}" aria-pressed="${k === mxKit()}">🎧 ${esc(k.name)}</button>`).join('')}</div>` : ''}
    <div class="snd-bar">${Object.entries(MX_TEMPO).map(([k, [n]]) => `<button class="chip${k === s.tempo ? ' on' : ''}" data-mxt="${k}" aria-pressed="${k === s.tempo}">${n}</button>`).join('')}<small class="meta" id="mx-bpm"></small><button class="btn primary" id="mx-play" aria-pressed="${!!mxRun}">${mxRun ? '⏹ Durdur' : '▶ Sahneyi başlat'}</button></div>
    <div class="mx-list">${mxLayers().filter(l => mxUrls(l).length).map(l => `<div class="mx-row"><button class="chip${mxOn(l, s) ? ' on' : ''}" data-mxl="${esc(l.id)}" aria-pressed="${mxOn(l, s)}">${l.icon} ${esc(l.name)}</button><input type="range" min="0" max="1" step=".05" value="${mxVol(l, s)}" data-mxv="${esc(l.id)}" aria-label="${esc(l.name)} ses düzeyi"></div>`).join('')}</div>`;
}
function mxWire() {
  if (!$('#mx-play')) return;
  const mark = (b, on) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); };
  $('#mx-play').onclick = () => { if (mxRun) mxStop(); else mxPlay(); };
  view.querySelectorAll('[data-mxk]').forEach(b => b.onclick = () => { // same scene, other sounds, without stopping
    const t0 = mxRun?.t0, play = !!mxRun; mxStop();
    LS.set('mx', { ...mxSet(), kit: b.dataset.mxk });
    view.querySelectorAll('[data-mxk]').forEach(x => mark(x, x === b));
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
  view.querySelectorAll('[data-mxv]').forEach(i => i.oninput = () => {
    const s = mxSet(); s.vol[i.dataset.mxv] = +i.value; LS.set('mx', s);
    if (mxRun) mxRun.gains[i.dataset.mxv].gain.value = +i.value;
  });
}
document.addEventListener('visibilitychange', () => { if (document.hidden) mxStop(); });
