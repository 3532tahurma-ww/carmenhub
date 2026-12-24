// CarmenHub - scene sounds in the player: the text decides which mixer layers play, how fast, and when the climax comes (LS wtFx)
const FX_HOT = /penis|vajina|haşfe|klitoris|\bdöl|orgazm|boşalıyorum|boşaldım|kasıklar|amın[aıd]|içine boşal|içime boşal/;
const FX_ACT = /gömül(?!e bak)|içi(?:ne|me) (?:al|gir|kay|otur|it)|içinde(?:yim| hareket| gidip)|giriyor|girip çık|gidip gel|inip kalk|üstümde (?:hareket|in|kalk|sallan)|ritim|ritm|tempo|hızlan|vuruş|kalça\S* \S*\s?(?:vur|çarp|it|bastır)/;
const FX_PEAK = /boşal(?:ıyor|dı)|orgazm\S* (?:gel|ol|yaş|bedeni|dalga|sars)|doru(?:k|ğ)\S* (?:gel|ulaş|var|bir)|fışkır(?:ıyor|dı|ma)/, FX_WET = /boşalıyorum|boşaldım|fışkır|\bdöl/;
// not the act: knees that give way, a racing heart, fingers sinking in, walking into water or a room
const FX_NOT = /(?:diz|bacak|bacağ|ayak|ayağ|kolla|omuz|bardak|küvet|akış)\S*(?: \S+){0,3} boşal\S*|(?:kalb|kalp|nabz|nabız|nefes|soluğ|adım)\S*(?: \S+){0,2} hızlan\S*|(?:parmak|parmağ|yüz|tırnak|tırnağ|burn|diş)\S*(?: \S+){0,4} gömül\S*|(?:suya|odaya|eve|kapıdan|duşa|banyoya|mutfağa|salona|havuza|denize|yatağa|koluma|içeri) gir\S*/g;
const FX_KISS = /öp(?:üyor|üş|tü|erken|üp)|dudakları\S* (?:dudak|boyn|ağz)/, FX_LICK = /yal(?:ıyor|adı|ayıp|arken)|\bem(?:iyor|di|ip|erken)|diliyle|dili\S* (?:dolaş|gez|bul|kay|dön)|ağzı(?:na al|nın içi)/;
const FX_CLOTH = /çarşaf|yorgan|battaniye|soyun|(?:düğme|fermuar|elbise|gömle|tişört|sütyen|külot|etek|eteğ|pantolon|kumaş)\S*[^.]{0,30}(?:aç|çöz|çıkar|sıyır|sıyrıl|kay|düş|indir)/;
const FX_BREATH = /nefes|soluk|soluğ/, FX_MOAN = /inl(?:iyor|edi|eyerek|emesi)|inilti|iç çek/, FX_SLICK = /ıslak|ıslan|kaygan|sırılsıklam|parmağı\S* içi/, FX_SLAP = /şaplak|şaplat/;
const FX_BED = /yata(?:k|ğ)|karyola|şilte/, FX_CREAK = /gıcırd/, FX_SLOW = /yavaş|ağır ağır|usul|acele et/, FX_FAST = /hızlan|hızlı|sert|daha derin|durma/;

// one entry per cue: { w: { layer: 0-1 }, bpm, peak: 0 none, 1 climax, 2 climax with spurts }
function fxPlan(cues) {
  const tx = cues.map(c => c.k === 'text' ? scLow(c.raw).replace(/"[^"]*"/g, ' ').replace(FX_NOT, ' ') : ''), bed = [];
  const hot = tx.map((_, k) => tx.slice(Math.max(0, k - 6), k + 7).some((t, i) => cues[Math.max(0, k - 6) + i].sc === cues[k].sc && FX_HOT.test(t)));
  tx.forEach((t, k) => { if (FX_BED.test(t)) bed[cues[k].sc] = true; });
  let act = 0, bpm = 0, last = -99, sc = -1;
  const left = {}, hold = (id, n, v) => { left[id] = [n, Math.max(v, left[id]?.[0] > 0 ? left[id][1] : 0)]; }, use = new Set();
  const plan = cues.map((c, k) => {
    const t = tx[k];
    if (c.sc !== sc || c.k === 'chap') { sc = c.sc; act = 0; bpm = 0; Object.keys(left).forEach(i => delete left[i]); }
    if (c.k === 'msg' || c.k === 'photo') return { w: {}, bpm: 60, peak: 0 };
    let peak = 0;
    if (hot[k] && FX_ACT.test(t) && k - last > 5) { if (!act) bpm = 60; act = 9; }
    if (hot[k] && FX_PEAK.test(t) && k - last > 14) { peak = FX_WET.test(t + ' ' + (tx[k + 1] || '')) ? 2 : 1; last = k; }
    if (FX_KISS.test(t)) hold('agiz', 2, .8);
    if (hot[k] && FX_LICK.test(t)) hold('agiz', 3, 1);
    if (FX_CLOTH.test(t)) hold('carsaf', 2, .8);
    if (FX_BREATH.test(t)) hold('nefes', 2, .8);
    if (hot[k] && FX_MOAN.test(t)) hold('inleme', 2, 1);
    if (hot[k] && FX_SLICK.test(t)) hold('islak', 3, .7);
    if (hot[k] && FX_CREAK.test(t)) hold('yatak', 3, .9);
    if (hot[k] && FX_SLAP.test(t)) hold('ten', 1, .9);
    const w = {};
    Object.entries(left).forEach(([id, x]) => { if (x[0]-- > 0) w[id] = x[1]; });
    const most = (id, v) => { w[id] = Math.max(w[id] || 0, v); };
    if (act > 0 || peak) {
      bpm = c.pk || peak ? 145 : FX_SLOW.test(t) ? 50 : FX_FAST.test(t) ? Math.max(bpm + 20, 105) : Math.min((bpm || 60) + 3, 130);
      most('ten', bpm < 60 ? .55 : .85); most('inleme', bpm > 90 ? .85 : .6); most('nefes', .6); most('islak', .45);
      if (bed[c.sc]) most('yatak', .6);
      act--;
    }
    if (peak) { act = 0; hold('inleme', 4, 1); hold('nefes', 7, .9); }
    Object.keys(w).forEach(id => use.add(id));
    if (peak) use.add('inleme').add('nefes');
    if (peak === 2) use.add('fiskirma').add('akis');
    return { w, bpm: Math.max(45, Math.min(bpm || 60, 150)), peak };
  });
  plan.use = use;
  return plan;
}

// --- in the player ---
const fxOn = () => LS.get('wtFx', true);
const fxBtn = (cls = 'wt-b', at = 'data-w="fx"') => `<button class="${cls} wt-fxb${fxOn() ? '' : ' off'}" ${at} title="Sahne sesleri (e)" aria-pressed="${fxOn()}">🎧</button>`;
let fxJob = null, fxR = null; // fxR: the small player that sounds now { own, p }
function fxToggle() {
  LS.set('wtFx', !fxOn());
  document.querySelectorAll('.wt-fxb').forEach(b => { b.classList.toggle('off', !fxOn()); b.setAttribute('aria-pressed', fxOn()); });
  const say = fxOn() ? '🎧 Sahne sesleri açık' : '🎧 Sahne sesleri kapalı';
  if (W) { wtFlash(say); return; }
  toast(say);
  if (!fxOn()) { if (mxRun?.auto) mxStop(); } else if (fxR) fxReel(fxR.own, fxR.p);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-fx]');
  if (b) { e.preventDefault(); e.stopPropagation(); fxToggle(); b.blur(); }
}, true);
const fxGet = () => fxJob ??= getJson('snd/fx.json').then(d => { mxIx = d; }).catch(e => { fxJob = null; throw e; });
// levels, tempo and climax of one plan entry
function fxSet(p) {
  const r = mxRun, s = mxSet(), now = mxAc.currentTime;
  mxLayers().forEach(l => {
    if (l.beat === 'peak') return;
    if (p.w[l.id] && !r.auto.w[l.id]) delete r.free[l.id];
    r.gains[l.id].gain.setTargetAtTime(mxVol(l, s) * (p.w[l.id] || 0), now, p.w[l.id] ? .15 : .5);
  });
  r.auto.w = p.w; r.auto.bpm = p.bpm;
  if (p.peak) mxClimax(.9, p.peak === 2);
}
function fxCue(k) {
  if (W.fxK >= 0 && (k < W.fxK || k > W.fxK + 1)) { mxStop(); W.fxK = -1; return; } // jumped: begin again from here
  W.fxK = k; fxSet(W.fx[k]);
}
// --- in the small player (reel: shorts, trailers, moments); own: whose sounds these are ---
async function fxReel(own, p) {
  if (fxR && fxR.own !== own && mxRun?.auto && mxRun.peak) mxStop(); // another video: its climax does not follow
  fxR = { own, p };
  if (!fxOn() || document.hidden || wtBlocked()) return;
  try { if (!mxIx) await fxGet(); } catch (e) { return; }
  if (fxR?.own !== own || !fxOn()) return;
  const ids = [...Object.keys(p.w), ...(p.peak ? ['inleme', 'nefes'] : []), ...(p.peak === 2 ? ['fiskirma', 'akis'] : [])];
  if (!mxRun) { if (!ids.length) return; await mxPlay(0, { w: {}, bpm: 60, use: new Set(ids) }); }
  else if (mxRun.auto) await Promise.all(mxLayers().filter(l => ids.includes(l.id)).map(mxLoad)).catch(() => {});
  if (fxR?.own !== own || fxR.p !== p || !mxRun?.auto || !mxRun.t0) return;
  fxSet(p);
  mxRun.master.gain.setTargetAtTime(voOn() ? .35 : .8, mxAc.currentTime, .2);
}
function fxReelStop(own) {
  if (fxR?.own !== own) return;
  fxR = null; if (mxRun?.auto) mxStop();
}
// no hint in the text: a quiet breath and the sheets, so a short is never dead silent
const fxSoft = p => Object.keys(p.w).length || p.peak ? p : { ...p, w: { nefes: .35, carsaf: .3 } };
// trailer: she introduces herself, comes closer, ends with a moan (n: cue, all: how many)
const fxTrailer = (n, all) => ({ w: n >= all - 2 ? { nefes: .8, inleme: .9, agiz: .5 } : n >= all / 2 ? { nefes: .7, agiz: .7 } : { nefes: .5, carsaf: .5 }, bpm: 60, peak: 0 });
// every frame of the player: sounds run only while the video runs
function fxTick() {
  if (!W.play || W.ended || wtBlocked() || !fxOn() || W.fxBad) { if (mxRun?.auto) { mxStop(); W.fxK = -1; } return; }
  if (!mxIx) { const w = W; if (!fxJob) fxGet().catch(() => { w.fxBad = true; }); return; }
  W.fx ??= fxPlan(W.cues);
  if (!W.fx.use.size) return;
  if (!mxRun) { W.fxK = -1; mxPlay(0, { w: {}, bpm: 60, use: W.fx.use }); }
  if (!mxRun?.t0) return;
  if (W.fxK !== W.k) fxCue(W.k);
  mxRun?.master.gain.setTargetAtTime(W.vo ? .35 : .8, mxAc.currentTime, .2); // quieter under the reading voice
}
