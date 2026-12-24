// CarmenHub - video page (#/s/<id>): the story plays as kinetic text in an inline player, suggestions beside it; shorts feed (#/kisalar)
// --- metin → altyazı (cue) ---
const WT_BASE = 0.6, WT_WORD = 0.3, WT_RATES = [0.75, 1, 1.25, 1.5, 2];
const wtWords = t => t.split(/\s+/).filter(Boolean).length;
const WT_ME = /(?:fısıldı|diyo|mırıldanı|soru|söylü|gülü)yorum|diyorum|ded(?:im|iğimde)|sordum|fısıldadım|söyledim|güldüm/;
const WT_SHE = /\p{L}{2,}[ıiuü]yor(?![\p{L}])/u, WT_I = /[ıiuü]yorum(?![\p{L}])/u;

function wtSplit(p) {
  const out = [];
  p.replace(/\s*\n\s*/g, ' ').split(/(?<=[.!?…]["”]?)\s+(?=["“(—-]?\s?[\p{Lu}\d])/u).forEach(x => {
    if (wtWords(x) <= 22) { out.push(x); return; }
    let buf = '';
    x.split(/(?<=[,;:])\s+/).forEach(y => {
      if (buf && wtWords(buf) >= 6 && wtWords(buf + ' ' + y) > 16) { out.push(buf); buf = y; } else buf = buf ? buf + ' ' + y : y;
    });
    if (buf) out.push(buf);
  });
  // tırnak bir altyazıdan ötekine taşıyorsa ikisinde de kapanır/açılır
  let open = false;
  return out.filter(Boolean).map(x => {
    const was = open;
    if ((x.match(/"/g) || []).length % 2) open = !open;
    return (was ? '"' : '') + x + (open ? '"' : '');
  });
}
// konuşanı yalnızca anlatımdan belli olduğunda döndürür; emin değilse portre çıkmaz
function wtWho(p, ps) {
  if (!p.includes('"')) return null;
  const out = p.replace(/"[^"]*"/g, ' ');
  if (!out.trim() || WT_ME.test(out)) return null;
  const named = ps.map(q => [out.search(new RegExp(`(?<!\\p{L})${q.name}(?![\\p{L}'’])`, 'u')), q]).filter(x => x[0] >= 0).sort((a, b) => a[0] - b[0])[0];
  if (named) return named[1];
  return ps.length === 1 && WT_SHE.test(out) && !WT_I.test(out) ? ps[0] : null;
}
// vurgu efekti: shout (ünlem), whisper (fısıltı), slow (üç nokta), punch (1-3 kelimelik cümle)
function wtFx(x, p) {
  if (/!/.test(x)) return 'shout';
  if (x.includes('"') && /fısıl|mırıld/i.test(p.replace(/"[^"]*"/g, ' '))) return 'whisper';
  if (/(…|\.\.\.)["”]?$/.test(x)) return 'slow';
  return wtWords(x) <= 3 ? 'punch' : '';
}
// kelimeler sırayla belirir; boyut cümlenin uzunluğuna göre seçilir
function wtKinetic(el, c, root = wtBox, rate = W ? W.rate : 1) {
  const n = wtWords(c.raw), nodes = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) nodes.push(w.currentNode);
  const gap = voOn() ? voSecs(c.raw) * 0.75 / n / rate : Math.min(c.fx === 'slow' ? 0.3 : 0.16, c.d * 0.55 / n) / rate;
  let i = 0;
  nodes.forEach(t => t.replaceWith(...t.textContent.split(/(\s+)/).filter(Boolean).map(x => {
    if (!x.trim()) return x;
    const sp = document.createElement('span');
    sp.className = 'ww'; sp.style.animationDelay = (i++ * gap).toFixed(2) + 's'; sp.textContent = x;
    return sp;
  })));
  el.classList.add(n <= 3 ? 'z1' : n <= 8 ? 'z2' : n <= 14 ? 'z3' : 'z4');
  if (c.fx) el.classList.add('fx-' + c.fx);
  el.style.setProperty('--lw', Math.max(6, ...c.raw.split(/\s+/).map(x => x.length)));
  el.style.setProperty('--k', RS.size / 17);
  if (c.pk || c.fx === 'shout') { const sh = root.querySelector('.wt-shade'); sh.classList.remove('hit'); void sh.offsetWidth; sh.classList.add('hit'); }
}
// alt: "Öbür taraf" metni oynar
function wtBuild(s, alt) {
  const cues = [], ps = peopleOf(s), c = catOf(s.category);
  let para = -1, sc = 0;
  const add = (k, d, o) => cues.push({ k, d, sc, para, ...o });
  const brk = () => { sc++; add('sep', 1.5, { html: '❦' }); };
  add('title', 3.4, { html: `<small>${c.icon} ${esc(c.name)}${s.series ? ` · ${esc(s.series)}${s.part ? ' ' + esc(s.part) : ''}` : ''}</small><b>${esc(alt ? s.other.title || s.title : s.title)}</b>${alt ? `<span>🔄 ${esc(s.other.who || '')} gözünden</span>` : s.summary ? `<span>${esc(s.summary)}</span>` : ''}` });
  const walk = (text, count) => String(text || '').replace(/\r/g, '').split(/\n\s*\n+/).map(b => b.trim()).filter(Boolean).forEach(b => {
    if (/^—\s*—\s*—$/.test(b)) { brk(); return; }
    const ph = b.match(PH_RE);
    if (ph) { if (phParse(s, ph[1])) add('photo', 6, { raw: ph[1] }); return; }
    if (count) para++;
    const who = wtWho(b, ps), inner = /^İç ses:/.test(b);
    wtSplit(b).forEach(x => add('text', WT_BASE + WT_WORD * wtWords(x), { html: sayHtml(x), raw: x, who, inner, fx: wtFx(x, b), ex: scMood(b) }));
  });
  if (alt) walk(s.other.text, true);
  else if (s.messages) s.messages.forEach(m => add('msg', 0.9 + WT_WORD * wtWords(m.text), { html: `<div class="wt-msg${m.me ? ' me' : ''}"><b>${esc(m.from)}</b>${esc(m.text)}</div>` }));
  else {
    const sp = splitHead(s), text = sp ? sp.rest : s.text, steps = stepsOf({ text });
    if (sp?.intro) { walk(sp.intro); brk(); }
    if (steps) steps.forEach((x, i) => { if (i) { sc++; add('chap', 2.6, { html: esc(x.head), step: i }); } walk(x.body, true); });
    else walk(text, true);
  }
  // doruk: son sahnede kısa cümleli paragraflar hızlanır, ardından bir nefes
  const g = {};
  cues.forEach(x => { if (x.k === 'text' && x.sc === sc && x.para >= 0 && !x.raw.includes('"')) (g[x.para] ??= []).push(x); });
  const pk = Object.values(g).slice(-8).filter(l => l.length >= 3 && l.reduce((a, x) => a + wtWords(x.raw), 0) / l.length <= 6).flat();
  pk.forEach(x => { x.d *= 0.75; x.pk = true; });
  if (pk.length) { const last = pk[pk.length - 1]; cues.splice(cues.indexOf(last) + 1, 0, { k: 'breath', d: 1.4, sc: last.sc, para: last.para, html: '' }); }
  cues.plan = scPlan(s, cues); cues.chaps = scChaps(cues, cues.plan);
  return cues;
}

// --- kaldığın yer: okuyucuyla ortak (progress + para); araya okuma girdiyse okunan paragraf geçerli ---
function wtStart(s, cues) {
  const w = LS.get('wp', {})[s.id], p = progress();
  if (w && w.f === p[s.id]) return Math.min(w.k, cues.length - 1);
  const pi = LS.get('para', {})[s.id];
  if (isRead(p, s.id) || !(p[s.id] > 0) || !(pi > 0)) return 0;
  return Math.max(0, cues.findIndex(c => c.para >= pi));
}
function wtSave() {
  if (!W || W.alt || W.ended || W.k < 3) return;
  const id = W.s.id, p = progress(), c = W.cues[W.k], q = W.t / W.total;
  if (!isRead(p, id)) {
    p[id] = Math.min(0.97, Math.max(0.01, q)); LS.set('progress', p);
    if (c.para >= 0) { const P = LS.get('para', {}); P[id] = c.para; LS.set('para', P); }
  }
  const w = LS.get('wp', {});
  w[id] = { k: W.k, q, f: p[id], at: Date.now() }; LS.set('wp', w);
}
const watching = (p = progress()) => Object.entries(LS.get('wp', {})).filter(([id, w]) => w.f === p[id] && byId(id)).sort((a, b) => b[1].at - a[1].at).map(([id, w]) => [byId(id), w.q]);

// --- oynatıcı ---
let W = null, wtIn = false, wtBig = false, wtIdleT, wtFlashT, wtLock = null;
const wtBox = document.createElement('div');
wtBox.id = 'watch'; wtBox.hidden = true; document.body.append(wtBox);
const wtQ = q => wtBox.querySelector(q);
const wtClock = t => { t = Math.max(0, Math.round(t)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
const wtArt = s => s.cover ? `<div class="cv-art" style="background:url('${esc(s.cover)}') center/cover"></div>` : coverArt(s);
const wtBlocked = () => !$('#lock').hidden || !$('#gate').hidden || document.body.classList.contains('ph-lock');
const wtFull = () => document.documentElement.requestFullscreen?.()?.catch(() => {});
const shClose = () => { if (wtIn) history.back(); else location.hash = '#/'; };
// küçük: sayfadaki yuvada (#vslot); büyük: bütün ekran (PIN kilidi üstte kalsın diye tam ekran olan oynatıcı değil, sayfadır)
function wtMount(big) {
  const slot = $('#vslot');
  wtBig = big && !!slot;
  (wtBig || !slot ? document.body : slot).append(wtBox);
  wtBox.classList.toggle('inline', !wtBig); if (wtBig) wtBox.classList.remove('mini');
  document.body.classList.toggle('watching', wtBig);
  if (W) wtWake();
}
function wtExpand(on) {
  wtMount(on);
  if (on) wtFull(); else if (document.fullscreenElement) document.exitFullscreen?.();
}
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && wtBig) wtMount(false); });
// aşağı kaydırınca köşede küçülüp oynamaya devam eder (duraklatılmışsa küçülmez)
let wtIO = null;
function wtMiniWatch() {
  wtIO?.disconnect();
  const slot = $('#vslot');
  if (!slot) return;
  wtIO = new IntersectionObserver(es => wtBox.classList.toggle('mini', !es[es.length - 1].isIntersecting && !wtBig && !!W?.play), { threshold: 0.2 });
  wtIO.observe(slot);
}

function wtOff() {
  if (!W) return;
  wtHush(); if (mxRun?.auto) mxStop(); wtSave(); cancelAnimationFrame(W.raf); wtAwake(false);
  W = null; wtBox.hidden = true; wtBox.innerHTML = '';
}
async function wtAwake(on) {
  try {
    if (!on) { const l = wtLock; wtLock = null; await l?.release(); return; }
    if (wtLock || !navigator.wakeLock) return;
    const l = await navigator.wakeLock.request('screen');
    if (W?.play) wtLock = l; else l.release();
  } catch { }
}
function watch(s, nx, alt, from) {
  const at = location.hash;
  wtBox.hidden = false;
  if (s.lite) {
    wtBox.innerHTML = '<div class="wt-wait">🎬 Hazırlanıyor…</div>';
    loadCat(s.category).catch(() => {}).then(() => {
      if (location.hash !== at) return;
      if (s.lite) wtQ('.wt-wait').textContent = '📡 Videonun metni yüklenemedi. Bağlantını kontrol edip tekrar aç.'; else watch(s, nx, alt, from);
    });
    return;
  }
  const fb = $('#flip');
  if (fb && s.other) { fb.hidden = false; fb.classList.toggle('on', !!alt); fb.textContent = alt ? '↩ Asıl video' : '🔄 Öbür taraf'; fb.onclick = () => { wtOff(); watch(s, nx, !alt); }; }
  const cues = wtBuild(s, alt), T = [];
  let total = 0;
  cues.forEach(c => { T.push(total); total += c.d; });
  const mo = from != null && moments().find(m => m.id === s.id && m.k === from);
  let k = alt ? 0 : from == null ? wtStart(s, cues) : mo ? cues.findIndex(c => c.raw === mo.raw) : from;
  k = Math.min(cues.length - 1, k < 0 ? from : k);
  const marks = cues.chaps.slice(1).map(c => c.k);
  W = { s, nx, alt, cues, T, total, marks, k: -1, ch: -1, t: T[k], rate: LS.get('wtRate', 1), play: false, ended: false, last: performance.now() };
  wtBox.style.setProperty('--cc', catColor(s.category));
  wtBox.innerHTML = `<div class="wt-bg" aria-hidden="true"></div>
    <div class="wt-shade"></div>
    <div class="wt-top"><button class="wt-b" data-w="close" title="Küçült">✕</button><div><b>${esc(s.title)}</b><small class="wt-sc"></small></div></div>
    <div class="wt-stage"><div class="wt-who" hidden></div><div class="wt-cue"></div></div>
    <div class="wt-fl" aria-hidden="true"></div>
    <div class="wt-ctl"><div class="wt-seek"><input type="range" min="0" max="${total.toFixed(1)}" step="0.1" aria-label="İlerleme">${marks.map(i => `<b style="left:${(T[i] / total * 100).toFixed(2)}%"></b>`).join('')}<span class="wt-ms"></span><div class="wt-tip" hidden></div></div>
      <div class="wt-row"><button class="wt-b" data-w="prev" title="Önceki bölüm">⏮</button><button class="wt-b big" data-w="play" title="Oynat / duraklat"></button><button class="wt-b" data-w="next" title="Sonraki bölüm">⏭</button>
        <span class="wt-time"></span>${cues.chaps.length > 1 ? '<button class="wt-b txt wt-chb" data-w="chaps" title="Bölümler (b)"></button>' : ''}${alt ? '' : '<button class="wt-b" data-w="moment" title="Bu anı kaydet">🔖</button>'}${voBtn('wt-b')}${fxBtn()}<button class="wt-b txt" data-w="rate" title="Hız"></button><button class="wt-b" data-w="full" title="Büyüt / küçült">⛶</button></div></div>
    <div class="wt-mini"><button class="wt-b" data-w="play" title="Oynat / duraklat"></button><button class="wt-b" data-w="dock" title="Kapat">✕</button></div>
    <div class="wt-chs" hidden><div class="vhead"><b>Bölümler</b><button class="wt-b" data-w="chaps" title="Kapat">✕</button></div>${wtChaps()}</div>
    <div class="wt-end" hidden></div>`;
  const vc = $('#vchaps'); if (vc) { vc.hidden = cues.chaps.length < 2; vc.innerHTML = wtChaps(); }
  const r = wtQ('input'), sk = wtQ('.wt-seek');
  r.oninput = () => { wtSeek(+r.value); wtTip(W.t / W.total); }; r.onchange = () => { r.blur(); wtTip(null); };
  sk.onpointermove = e => { if (e.pointerType === 'mouse') { const b = sk.getBoundingClientRect(); wtTip((e.clientX - b.left) / b.width); } };
  sk.onpointerleave = () => wtTip(null);
  wtMarks();
  const h = LS.get('history', []).filter(x => x !== s.id);
  h.unshift(s.id); LS.set('history', h.slice(0, 50));
  wtSeek(T[k]); wtPlay(true);
  W.raf = requestAnimationFrame(wtTick);
}
// --- bölümler: oynatıcıdaki liste ve videonun altındaki şerit ---
const wtChaps = () => W.cues.chaps.map((c, i) => `<button class="wt-ch" data-ch="${i}"><small>${wtClock(c.t / W.rate)}</small><b>${c.icon} ${c.name}</b>${c.sub ? `<span>${c.sub}</span>` : ''}</button>`).join('');
const wtChapAt = k => W.cues.chaps.reduce((a, c, i) => c.k <= k ? i : a, 0);
function wtChapMark(k) {
  const i = wtChapAt(k), l = W.cues.chaps, b = wtQ('.wt-chb');
  if (i === W.ch) return;
  W.ch = i;
  wtQ('.wt-sc').innerHTML = `${l.length > 1 ? `Bölüm ${i + 1}/${l.length} · ` : ''}${l[i].name}`;
  if (b) b.innerHTML = `<span>${l[i].name}</span> ☰`;
  document.querySelectorAll('#watch [data-ch], #vchaps [data-ch]').forEach(x => x.classList.toggle('on', +x.dataset.ch === i));
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ch]');
  if (!b || !W) return;
  wtSeek(W.cues.chaps[+b.dataset.ch].t); wtPlay(true);
  if (b.closest('#watch')) wtQ('.wt-chs').hidden = true; else scrollTo({ top: 0, behavior: 'smooth' });
});
// ses: cümle okunurken süre cümlenin sonunda bekler, okuma bitince sonrakine geçer; ses alınamazsa süreyle akar
function wtHush() {
  if (!W) return;
  const h = W.vo; W.vo = null; W.said = false; W.voK = -1; h?.stop();
}
function wtVoice(now) {
  const w = W, c = w.cues[w.k], end = w.T[w.k] + c.d;
  if (w.voK !== w.k && voOn() && now >= (w.voAt || 0)) {
    w.voK = w.k; w.said = false;
    const h = w.vo = voSay(voParts(c, w.s), w.rate, ok => { if (w.vo === h) { w.vo = null; w.said = ok; } });
  }
  if (w.said) { w.said = false; w.t = end; } else if (w.vo) w.t = Math.min(w.t, end - 0.02);
}
function wtTick(now) {
  if (!W) return;
  W.raf = requestAnimationFrame(wtTick);
  const dt = Math.min(0.25, Math.max(0, (now - W.last) / 1000));
  W.last = now; fxTick();
  if (!W.play || wtBlocked()) { if (W.vo) wtHush(); return; }
  if (W.ended) {
    if (W.cd == null || document.activeElement?.id === 'note') return;
    W.cd -= dt;
    const n = wtQ('.wt-cd'); if (n) n.textContent = Math.max(1, Math.ceil(W.cd));
    if (W.cd <= 0) { W.cd = null; location.hash = '#/s/' + encodeURIComponent(W.next.id); }
    return;
  }
  W.t += dt * W.rate; wtVoice(now);
  if (W.t >= W.total) { wtFinish(); return; }
  let k = W.k;
  while (k < W.cues.length - 1 && W.T[k + 1] <= W.t) k++;
  if (k !== W.k) { wtShow(k); wtSave(); }
  wtBar();
}
function wtBar() {
  const r = wtQ('input'), left = wtClock((W.total - W.t) / W.rate);
  r.value = W.t; r.style.setProperty('--p', (W.t / W.total * 100) + '%');
  // yer ya da zaman değişecekse sahne sonunda kararır (sesli okumada cümle bitmeden kararmaz)
  const nx = W.cues[W.k + 1];
  wtQ('.wt-bg').classList.toggle('out', !!nx && nx.sc !== W.cues[W.k].sc && W.cues.plan[nx.sc].cut === 'hard' && !W.vo && (W.T[W.k + 1] - W.t) / W.rate < 0.5);
  if (W.left !== left) { W.left = left; wtQ('.wt-time').innerHTML = `<span>${wtClock(W.t / W.rate)} · </span>−${left}`; }
}
function wtShow(k) {
  const c = W.cues[k], pv = W.cues[W.k], old = wtQ('.wt-cue'), el = document.createElement('div');
  W.k = k;
  el.className = `wt-cue k-${c.k}${c.inner ? ' inner' : ''}${c.pk ? ' pk' : ''}${c.card ? ' plc' : ''}`;
  if (c.k === 'photo') {
    el.innerHTML = `<div class="phm" data-raw="${esc(c.raw)}"></div>`;
    phFill(el, W.s); el.querySelector('.ph')?.classList.add('seen');
  } else if (c.k === 'msg') el.innerHTML = W.cues.slice(Math.max(0, k - 4), k + 1).filter(x => x.k === 'msg').map(x => x.html).join('');
  else { el.innerHTML = c.html; if (c.k === 'text') wtKinetic(el, c); }
  old.replaceWith(el);
  if (!pv || pv.sc !== c.sc) {
    const bg = wtQ('.wt-bg'), pl = W.cues.plan[c.sc];
    bg.innerHTML = stHtml(W.s, pl, c.sc);
    bg.classList.remove('cut', 'soft', 'out'); void bg.offsetWidth; bg.classList.add(pl.cut === 'soft' ? 'soft' : 'cut');
  }
  wtChapMark(k);
  stCue(wtQ('.wt-bg'), c, k);
  const w = wtQ('.wt-who'), id = c.who?.id || '';
  if (w.dataset.id !== id) { w.dataset.id = id; w.hidden = !id; w.innerHTML = id ? `${[...wtBox.querySelectorAll('.st-p')].some(e => e.dataset.p === id) ? '' : avatar(c.who)}<b>${esc(c.who.name)}</b>` : ''; }
  if (c.step && !W.alt) { const st = LS.get('steps', {}); if ((st[W.s.id] || 1) < c.step) { st[W.s.id] = c.step; LS.set('steps', st); } }
}
function wtSeek(t) {
  if (W.ended) { W.ended = false; W.cd = null; wtQ('.wt-end').hidden = true; wtBox.classList.remove('done'); }
  wtHush(); W.voAt = performance.now() + 160; // çubuk sürüklenirken her cümleye başlamasın
  W.t = Math.min(W.total - 0.05, Math.max(0, t));
  let k = 0;
  while (k < W.cues.length - 1 && W.T[k + 1] <= W.t + 0.001) k++;
  if (k !== W.k) { wtShow(k); wtSave(); }
  wtBar(); wtWake();
}
function wtPlay(on) {
  if (!W) return;
  wtHush(); W.play = on; W.auto = false; W.last = performance.now();
  wtBox.classList.toggle('paused', !on);
  wtBox.querySelectorAll('[data-w="play"]').forEach(b => { b.textContent = on ? '⏸' : '▶'; });
  wtQ('[data-w="rate"]').textContent = String(W.rate).replace('.', ',') + '×';
  wtAwake(on); wtWake();
  if (!on) wtSave();
}
// kontroller oynarken 2,5 sn sonra gizlenir
function wtWake() {
  wtBox.classList.remove('idle'); clearTimeout(wtIdleT);
  wtIdleT = setTimeout(() => { if (W?.play && !W.ended) wtBox.classList.add('idle'); }, 2500);
}
function wtFlash(t) {
  const f = wtQ('.wt-fl'); if (!f) return;
  f.textContent = t; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
  clearTimeout(wtFlashT); wtFlashT = setTimeout(() => f.classList.remove('on'), 600);
}
// ilerleme çubuğu: o andaki yer, süre ve cümle; kaydedilen anlar
function wtTip(f) {
  const el = wtQ('.wt-tip');
  if (!el || !W) return;
  if (f == null) { el.hidden = true; return; }
  f = Math.min(1, Math.max(0, f));
  const t = f * W.total;
  let k = 0;
  while (k < W.cues.length - 1 && W.T[k + 1] <= t) k++;
  const c = W.cues[k], pl = W.cues.plan[c.sc];
  el.hidden = false; el.style.left = `clamp(105px, ${(f * 100).toFixed(1)}%, calc(100% - 105px))`;
  el.innerHTML = `<b>${W.cues.chaps[wtChapAt(k)].name}${pl.night ? ' · 🌙' : ''}</b> <small>${wtClock(t / W.rate)}</small>${c.k === 'text' ? `<span>${c.html}</span>` : c.k === 'photo' ? '<span>📱 Fotoğraf</span>' : ''}`;
}
function wtMarks() {
  const el = wtQ('.wt-ms');
  if (el && W && !W.alt) el.innerHTML = moments().filter(m => m.id === W.s.id).map(m => `<b class="mm" style="left:${(m.t / W.total * 100).toFixed(2)}%"></b>`).join('');
}
const wtJump = d => { wtSeek(W.t + d * W.rate); wtFlash(d < 0 ? '⏪ 10 sn' : '10 sn ⏩'); };
function wtScene(d) {
  const st = [0, ...W.marks].map(i => W.T[i]);
  if (d > 0) { const x = st.find(t => t > W.t + 0.01); if (x != null) wtSeek(x); else wtFinish(); }
  else wtSeek([...st].reverse().find(t => t < W.t - 3) ?? 0);
}
function wtFinish() {
  const s = W.s, p = progress(), w = LS.get('wp', {});
  wtHush(); W.ended = true; W.t = W.total; wtBar();
  if (!W.alt) { delete w[s.id]; LS.set('wp', w); }
  if (!W.alt && !isRead(p, s.id)) { const before = { ...p }; p[s.id] = 1; LS.set('progress', p); onRead(s.id, before); }
  const nx = W.nx, auto = LS.get('autoNext', true), h = hookOf(s), e = wtQ('.wt-end');
  if (!W.alt && yolDue(s)) { // Zevk Seyirleri: bölümün son videosu → sınav oynatıcıda
    W.next = null; W.cd = null; e.hidden = false; wtBox.classList.add('done'); wtBox.classList.remove('idle'); e.innerHTML = '<div class="rl yq-in"></div>';
    yolAsk(e.firstChild, () => { location.hash = '#/yol'; }); return;
  }
  W.next = nx?.x; W.cd = nx && auto ? 5 : null;
  e.innerHTML = `<div class="wt-endbox">${h ? `<p class="wt-hook">🪝 ${esc(h.text)}</p>` : '<p class="wt-hook">❦ Son</p>'}
    ${nx ? `<small class="wt-cdl">Sıradaki <b class="wt-cd">5</b> sn içinde · ${esc(nx.why)}</small>
      <button class="wt-next" data-w="go" style="--cc:${catColor(nx.x.category)}"><span class="wt-nart">${wtArt(nx.x)}</span><b>${esc(nx.x.title)}</b><small>▶ ${mins(nx.x)} dk</small></button>` : ''}
    <div class="wt-acts">${nx ? '<button class="btn primary" data-w="go">▶ Şimdi izle</button>' + (auto ? '<button class="btn" data-w="stay">Durdur</button>' : '') : ''}<button class="btn" data-w="again">↺ Baştan</button></div></div>`;
  e.hidden = false; wtBox.classList.add('done'); wtBox.classList.remove('idle');
  if (!W.play || !auto) { W.cd = null; wtQ('.wt-cdl')?.replaceChildren('▶ Sıradaki · ' + nx.why); }
}
function wtAct(a) {
  if (a === 'close') { wtExpand(false); return; }
  if (!W) return;
  if (a === 'play') { if (W.ended) wtSeek(0); wtPlay(!W.play); }
  else if (a === 'moment') momentSave();
  else if (a === 'chaps') { const l = wtQ('.wt-chs'); l.hidden = !l.hidden || !wtQ('.wt-chb'); if (!l.hidden) { const o = l.querySelector('.on'); if (o) l.scrollTop = o.offsetTop - 60; } }
  else if (a === 'dock') { wtPlay(false); wtBox.classList.remove('mini'); }
  else if (a === 'prev') wtScene(-1);
  else if (a === 'next') wtScene(1);
  else if (a === 'rate') { W.rate = WT_RATES[(WT_RATES.indexOf(W.rate) + 1) % WT_RATES.length]; LS.set('wtRate', W.rate); wtPlay(W.play); wtBar(); document.querySelectorAll('#watch [data-ch] small, #vchaps [data-ch] small').forEach((x, i) => { x.textContent = wtClock(W.cues.chaps[i % W.cues.chaps.length].t / W.rate); }); }
  else if (a === 'fx') fxToggle();
  else if (a === 'full') wtExpand(!wtBig);
  else if (a === 'go') location.hash = '#/s/' + encodeURIComponent(W.next.id);
  else if (a === 'stay') { W.cd = null; wtQ('.wt-cdl').textContent = 'Sıradaki durduruldu'; wtQ('[data-w="stay"]').remove(); }
  else if (a === 'again') { wtSeek(0); wtPlay(true); }
}
let wtTap = 0;
wtBox.onclick = e => {
  const b = e.target.closest('[data-w]');
  if (b) { b.blur(); wtAct(b.dataset.w); return; }
  if (wtBox.classList.contains('mini')) { scrollTo({ top: 0, behavior: 'smooth' }); return; }
  if (!W || W.ended || e.target.closest('.wt-ctl, .wt-top, .wt-chs, .ph')) return;
  const bx = wtBox.getBoundingClientRect(), x = (e.clientX - bx.left) / bx.width, side = x < 0.35 ? -1 : x > 0.65 ? 1 : 0, now = Date.now();
  if (side && now - wtTap < 320) {
    if (!W.multi) { W.multi = true; wtPlay(!W.play); }
    wtJump(side * 10);
  } else { W.multi = false; wtPlay(!W.play); wtFlash(W.play ? '▶' : '⏸'); }
  wtTap = now;
};
wtBox.onpointermove = e => { if (W && e.pointerType === 'mouse') wtWake(); };
addEventListener('keydown', e => {
  if (wtBox.hidden || wtBlocked() || document.querySelector('.gl-sheet') || (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range')) return;
  if (e.key === 'Escape' && W && !wtQ('.wt-chs').hidden) { wtAct('chaps'); return; }
  if (e.key === 'Escape' && wtBig) { wtExpand(false); return; }
  if (!W || e.ctrlKey || e.metaKey || e.altKey) return;
  if ((e.key === ' ' || e.key === 'Enter') && e.target.closest?.('button, a, summary')) return;
  const a = { ' ': () => wtAct('play'), ArrowLeft: () => wtJump(-10), ArrowRight: () => wtJump(10), f: () => wtAct('full'), k: () => wtAct('moment'), b: () => wtAct('chaps'), m: voToggle, e: fxToggle }[e.key];
  if (a) { e.preventDefault(); a(); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden && W) wtPlay(false); });

// --- 🎞️ kısalar: dikey kaydırmalı, her hikâyeden birkaç cümle ---
const shBox = document.createElement('div');
shBox.id = 'shorts'; shBox.hidden = true; shBox.tabIndex = -1; document.body.append(shBox);
let shRest = [], shPast = [], shTop = 0, shBusy = false, shTap = 0, shTapT;
const shSeen = new IntersectionObserver(es => es.forEach(e => {
  const el = e.target;
  if (e.isIntersecting && !el._r) {
    el._at = Date.now(); el._k = -1; el._full = false; shSaw(el._s.id);
    el._r = reel(el.querySelector('.rl'), el._q, { loop: true, on: k => {
      if (k < el._k) el._full = true; // başa sardı
      el._k = k; el.querySelector('[data-shgo]').href = `#/s/${encodeURIComponent(el._s.id)}~${el._q[k].at}`;
    } });
  } else if (!e.isIntersecting && el._r) {
    el._r.stop(); el._r = null; el.querySelector('.rl').classList.remove('paused');
    if (el._full) shLearn(el._s, 1); else if (!shBox.hidden && Date.now() - el._at < SH_SKIP) shLearn(el._s, -0.6);
  }
}), { root: shBox, threshold: 0.6 });
// --- sana göre akış: LS sh { seen: { id: zaman }, c / p / t: { tür / kişi / etiket: puan } } ---
// sonuna kadar izlenen ve açılan kısa artı, hemen kaydırılan eksi; favori, puan, geçmiş ve abonelik her seferinde üstüne eklenir
const SH_SKIP = 4000, SH_REST = 7 * 864e5;
const shMem = () => ({ seen: {}, c: {}, p: {}, t: {}, ...LS.get('sh', {}) });
function shAdd(g, s, who, n) {
  const up = (o, k) => { o[k] = (o[k] || 0) + n; };
  up(g.c, s.category); who.forEach(q => up(g.p, q.id)); (s.tags || []).forEach(t => up(g.t, t));
}
function shLearn(s, n) {
  const m = shMem();
  shAdd(m, s, peopleOf(s), n);
  ['c', 'p', 't'].forEach(g => Object.entries(m[g]).forEach(([k, v]) => { // eski izler yavaşça silinir
    v = Math.round(Math.max(-6, Math.min(6, v * 0.97)) * 100) / 100;
    if (Math.abs(v) < 0.05) delete m[g][k]; else m[g][k] = v;
  }));
  LS.set('sh', m);
}
function shSaw(id) {
  const m = shMem(), now = Date.now();
  Object.keys(m.seen).forEach(k => { if (now - m.seen[k] > SH_REST) delete m.seen[k]; });
  m.seen[id] = now; LS.set('sh', m);
}
// kalan kısalar, en uygunu başta; izlenmiş, yeni görülmüş ve "daha az" türler (low) en sonda
function shRank() {
  const p = progress(), r = ratings(), L = less(), m = shMem(), now = Date.now(), who = new Map();
  people().forEach(q => q.stories.forEach(s => { if (!who.has(s.id)) who.set(s.id, []); who.get(s.id).push(q); }));
  const of = s => who.get(s.id) || [], like = (ids, n) => ids.map(byId).filter(Boolean).forEach(s => shAdd(m, s, of(s), n));
  like(favs(), 1); like(later(), 0.5); like(LS.get('history', []).slice(0, 12).filter(id => p[id] >= 0.3), 0.7);
  like(Object.keys(r).filter(k => r[k] >= 4), 1); like(Object.keys(r).filter(k => r[k] > 0 && r[k] <= 2), -1);
  Object.keys(subs()).forEach(id => { m.p[id] = (m.p[id] || 0) + 3; });
  const top = g => Math.max(3, ...Object.values(m[g]).map(Math.abs)), C = top('c'), P = top('p'), T = top('t');
  const fav = new Set(Object.entries(m.c).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]));
  return shRest.map(s => {
    const w = of(s), tg = s.tags || [];
    return { s, who: w.map(q => q.id), far: !fav.has(s.category), low: isRead(p, s.id) || !!L[s.category] || now - (m.seen[s.id] || 0) < SH_REST,
      v: 1.2 * (m.c[s.category] || 0) / C + 1.5 * Math.max(-1, Math.min(1, w.reduce((a, q) => a + (m.p[q.id] || 0), 0) / P))
        + 1.5 * tg.reduce((a, t) => a + (m.t[t] || 0), 0) / T / Math.sqrt(tg.length || 1) + (isNewS(s) ? 0.3 : 0) + Math.random() * 1.2 };
  }).sort((a, b) => a.low - b.low || b.v - a.v);
}
// aynı tür / aynı kadın arka arkaya gelmez; her beşincisi alışılmış türlerin dışından
function shNext(l) {
  const last = shPast.slice(-2).map(x => x.s.category), met = new Set(shPast.slice(-4).flatMap(x => x.who));
  const ok = x => x.low === l[0].low && !last.includes(x.s.category) && !x.who.some(id => met.has(id));
  const x = (shPast.length % 5 === 4 && l.find(y => y.far && ok(y))) || l.find(ok) || l[0];
  l.splice(l.indexOf(x), 1); shRest.splice(shRest.indexOf(x.s), 1); shPast.push(x);
  return x;
}
// "daha az göster": sıradaki aynı tür kısalar çıkar, bir sonrakine geçilir
function shSkip(c) {
  shRest = shRest.filter(s => s.category !== c);
  const all = [...shBox.querySelectorAll('.sh')], cur = Math.round(shBox.scrollTop / shBox.clientHeight);
  all.forEach((x, i) => { if (i > cur && x.dataset.c === c) { x._r?.stop(); x.remove(); } });
  if (shBox.querySelectorAll('.sh').length < cur + 3) shMore();
  setTimeout(() => shBox.scrollBy({ top: shBox.clientHeight, behavior: 'smooth' }), 500);
}
// sonu ele vermesin: metnin %10–45'inden, konuşmayla başlayan en çok 8 cümle
function shPick(s) {
  const all = wtBuild(s), t = all.filter(c => c.k === 'text' && c.para >= 0), a = Math.floor(t.length * 0.1), b = Math.max(a + 1, Math.floor(t.length * 0.45));
  const st = t.map((c, i) => i).filter(i => i >= a && i < b && t[i].raw.startsWith('"') && (!i || t[i - 1].para !== t[i].para));
  const i = st.length ? st[Math.floor(Math.random() * st.length)] : a, out = [];
  for (let j = i, n = 0; j < t.length && out.length < 8 && (out.length < 2 || n < 70); j++) { out.push(t[j]); n += wtWords(t[j].raw); }
  out.plan = out.length ? all.plan[out[0].sc] : null;
  out.at = out.map(c => all.indexOf(c)); // videodaki yeri: "Buradan izle"
  const fp = fxPlan(all); out.fx = out.at.map(k => fxSoft(fp[k]));
  return out;
}
async function shMore() {
  if (shBusy) return;
  shBusy = true;
  let fail = false;
  const l = shRank();
  for (let n = 0; n < 4; n++) {
    while (l.length && !shRest.includes(l[0].s)) l.shift(); // yüklenirken "daha az" denmiş olabilir
    if (!l.length) break;
    const { s } = shNext(l), id = encodeURIComponent(s.id);
    if (s.lite) await loadCat(s.category).catch(() => {});
    if (s.lite) { fail = true; continue; }
    const q = shPick(s);
    if (!q.length) continue;
    const el = document.createElement('section');
    el.className = 'sh'; el.dataset.c = s.category; el._s = s; el._q = q.map((c, i) => ({ s, plan: q.plan, key: 'x', c, at: q.at[i], fx: q.fx[i] })); el.style.setProperty('--cc', catColor(s.category));
    el.innerHTML = `<div class="rl"><div class="wt-bg" aria-hidden="true">${stHtml(s, q.plan, 1)}</div><div class="wt-shade"></div></div>
      <div class="sh-side"><button class="btn" data-shfav="${esc(s.id)}" title="Favori (çift dokun)">${favs().includes(s.id) ? '🧡' : '🤍'}</button>${laterBtn(s.id)}${lessBtn(s.category, true)}</div>
      <div class="sh-foot"><div class="sh-who">${peopleOf(s).slice(0, 3).map(w => `<a href="#/p/${encodeURIComponent(w.id)}" title="Kanalına git">${avatar(w)}<b>${esc(w.name)}</b></a>`).join('')}</div>
        <small>${catOf(s.category).icon} ${esc(catOf(s.category).name)} · ▶ ${mins(s)} dk</small><b>${esc(s.title)}</b>
        <div class="wt-acts"><a class="btn primary" data-shgo href="#/s/${id}~${q.at[0]}" title="Kısanın kaldığı andan devam et">▶ Buradan izle</a><a class="btn" data-shgo0 href="#/s/${id}~0" title="Videoyu baştan izle">↺ Baştan</a></div></div>`;
    shBox.append(el); shSeen.observe(el);
  }
  shBusy = false;
  const any = shBox.querySelector('.sh');
  shBox.querySelector('.wt-wait')?.remove();
  if (!any) shBox.insertAdjacentHTML('beforeend', `<div class="wt-wait">${fail ? '📡 Metinler yüklenemedi. Bağlantını kontrol et.' : '📭 Gösterilecek video yok.'}</div>`);
}
function shorts() {
  shBox.hidden = false;
  if (!shBox.querySelector('.sh')) {
    shRest = allStories().filter(s => !s.messages); shPast = []; shTop = 0;
    shBox.innerHTML = '<button class="wt-b sh-x" title="Kapat">✕</button>' + voBtn('wt-b sh-v') + fxBtn('wt-b sh-v sh-fx', 'data-fx') + '<div class="wt-wait">🎞️ Hazırlanıyor…</div>';
    shMore();
  }
  shBox.scrollTop = shTop; shBox.focus({ preventScroll: true });
}
shBox.addEventListener('scroll', () => {
  if (shBox.hidden) return;
  shTop = shBox.scrollTop;
  if (shTop + shBox.clientHeight * 3 > shBox.scrollHeight) shMore();
}, { passive: true });
shBox.onclick = e => {
  if (e.target.closest('.sh-x')) { shClose(); return; }
  const b = e.target.closest('[data-shfav]'), el = e.target.closest('.sh');
  if (b) { shFav(b); return; }
  if (el && e.target.closest('[data-shgo], [data-shgo0]')) { shLearn(el._s, 1.5); return; }
  if (!el || e.target.closest('.sh-foot, .sh-side')) return;
  // tek dokunuş: duraklat; çift dokunuş: favori (çıkarmaz)
  const now = Date.now(), two = now - shTap < 300;
  shTap = now; clearTimeout(shTapT);
  if (!two) { shTapT = setTimeout(() => el._r?.toggle(), 300); return; }
  const f = el.querySelector('[data-shfav]'), bx = el.getBoundingClientRect(), h = document.createElement('span');
  if (!favs().includes(el._s.id)) shFav(f);
  h.className = 'sh-hrt'; h.textContent = '🧡'; h.style.left = e.clientX - bx.left + 'px'; h.style.top = e.clientY - bx.top + 'px';
  el.append(h); setTimeout(() => h.remove(), 800);
};
function shFav(b) {
  const f = favs(), i = f.indexOf(b.dataset.shfav);
  i < 0 ? f.push(b.dataset.shfav) : f.splice(i, 1);
  LS.set('favs', f); b.textContent = i < 0 ? '🧡' : '🤍';
}
addEventListener('keydown', e => {
  if (shBox.hidden || wtBlocked()) return;
  if (e.key === 'Escape') shClose();
  else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); shBox.scrollBy({ top: (e.key === 'ArrowDown' ? 1 : -1) * shBox.clientHeight, behavior: 'smooth' }); }
});

// --- video sayfası: oynatıcı + bilgiler + öneriler ---
function vRow(s, p, why = '') {
  const pr = p[s.id] || 0, who = whoOf(s).map(w => w.name).join(', '), r = ratings()[s.id];
  return `<a class="vrow" href="#/s/${encodeURIComponent(s.id)}"><span class="vthumb" style="--cc:${catColor(s.category)}">${wtArt(s)}<span class="wdur">▶ ${mins(s)} dk</span>${isRead(p, s.id) ? '<span class="vseen">✓ izlendi</span>' : pr ? `<i style="width:${Math.round(pr * 100)}%"></i>` : ''}</span>
    <span class="vinfo">${why ? `<small class="vwhy">${esc(why)}</small>` : ''}<b>${esc(s.title)}</b><small>${who ? `👩 ${esc(who)} · ` : ''}${catOf(s.category).icon} ${esc(catOf(s.category).name)}${r ? ` · ★ ${r}` : ''}</small>${isNewS(s) ? '<small class="vnew">🆕 yeni</small>' : ''}</span><span class="vq" role="button" data-qadd="${esc(s.id)}" title="Sıraya ekle / çıkar">＋</span></a>`;
}
function videoView(h) {
  renderCats(false);
  const [id, from] = h.split('~'), s = byId(id);
  if (!s) { view.innerHTML = emptyBox('🤷', 'Video bulunamadı.'); return; }
  curMood = moodOf(s); document.documentElement.dataset.mood = RS.mood ? curMood : '';
  panelMode = '';
  const p = progress(), c = catOf(s.category), sim = similar(s, 14), base = nextOf(s, sim), per = peopleOf(s)[0], read = isRead(p, s.id);
  LS.set('upq', upq().filter(x => x !== s.id));
  vCur = { s, base };
  const nx = nextUp(s, base);
  const other = l => sortList(l.filter(x => x.id !== s.id), 'new').sort((a, b) => isRead(p, a.id) - isRead(p, b.id)).slice(0, 14);
  const same = other(allStories().filter(x => x.category === s.category)), hers = per ? other(per.stories) : [];
  const tabs = [['✨ Önerilen', [...new Set([...sim, ...same])].filter(x => x !== nx?.x).slice(0, 14)], hers.length ? [`👩 ${per.name}`, hers] : null, same.length ? [`${c.icon} ${c.name}`, same] : null].filter(Boolean);
  view.innerHTML = `<div class="vp" style="--cc:${catColor(s.category)}">
    <div class="vmain"><div id="vslot"></div>
      <h1>${esc(s.title)}</h1>
      ${kickerHtml(s)}
      <div class="meta">▶ ${mins(s)} dk${s.date ? ' · ' + esc(s.date) : ''}${read ? ' · ✓ izlendi' : ''}</div>
      <div id="vchaps" class="vchaps" hidden></div>
      <div class="r-actions">
        <button class="ibtn" id="fav" title="Favori">${favs().includes(s.id) ? '🧡' : '🤍'}</button>
        <button class="ibtn" id="addlist" title="Listeye ekle">📚</button>
        ${laterBtn(s.id)}
        <a class="btn" href="#/r/${encodeURIComponent(s.id)}">📖 Metni oku</a>
        <button class="btn" id="flip" title="Aynı sahne kadının gözünden" hidden></button>
        ${starsHtml(ratings()[s.id] || 0)}
      </div>
      <div id="panel"></div>
      ${peopleOf(s).map(q => chRow(q, s)).join('')}
      ${s.summary ? `<p class="vsum">${esc(s.summary)}</p>` : ''}
      ${yolBadge(s)}${seriesBox(s)}${hookPrev(s)}
      <details class="vabout"><summary>👩 Karakterler ve tanıtım</summary>${whoBox(s, s.messages ? null : splitHead(s))}</details>
      ${(s.tags || []).length ? `<div class="r-tags">${tagChips(s)}</div>` : ''}
      ${read ? hookBox(s) : ''}
      ${yolBack(s)}
      ${noteHtml(s)}
    </div>
    <aside class="vside"><div id="vnext"></div>
      <div class="catstrip vtabs">${tabs.map((t, i) => `<button class="chip${i ? '' : ' on'}" data-vt="${i}">${esc(t[0])}</button>`).join('')}</div><div id="vlist"></div></aside>
  </div>`;
  const list = i => { $('#vlist').innerHTML = tabs[i][1].map(x => vRow(x, p)).join('') || emptyBox('📭', 'Başka video yok.'); };
  list(0);
  view.querySelector('.vtabs').onclick = e => {
    const b = e.target.closest('[data-vt]');
    if (!b) return;
    view.querySelectorAll('[data-vt]').forEach(x => x.classList.toggle('on', x === b)); list(+b.dataset.vt);
  };
  bindStory(s);
  refreshNext();
  wtMount(wtBig);
  scrollTo(0, 0);
  watch(s, nx, false, from == null ? undefined : +from);
  wtMiniWatch();
}

// main.js route() çağırır; true → ekran burada, alttaki sayfaya dokunulmaz
function wtRoute(h) {
  const k = h === '/kisalar';
  wtOff(); wtBox.hidden = true; document.body.append(wtBox); wtBox.classList.remove('done', 'idle', 'paused', 'mini'); wtIO?.disconnect(); pvStop(); shBox.hidden = true;
  if (!h.startsWith('/s/')) { wtBig = false; if (document.fullscreenElement) document.exitFullscreen?.(); }
  document.body.classList.toggle('watching', wtBig || k);
  if (h.startsWith('/w/')) { location.replace('#/s/' + h.slice(3)); return true; } // eski bağlantılar
  if (!k) { wtIn = true; return false; }
  if (view.querySelector('.sk-hero')) home();
  shorts();
  return true;
}
