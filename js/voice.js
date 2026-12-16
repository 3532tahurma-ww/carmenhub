// CarmenHub - read aloud with the browser's own Turkish voice (Web Speech); used by the player (watch.js) and reel (explore.js)
// LS: vo açık/kapalı, voName seçilen ses, voS bir harfin ortalama süresi (sn; kelimeler okuma hızıyla belirsin diye)
const VO_F = /emel|yelda|filiz|seda|aylin|female|kad[ıi]n/i, VO_M = /ahmet|tolga|\bcem\b|\bmale|erkek/i;
const voVoices = () => (window.speechSynthesis?.getVoices() || []).filter(v => /^tr\b/i.test(v.lang.replace('_', '-')));
const voRank = v => VO_M.test(v.name) ? 0 : (VO_F.test(v.name) ? 2 : 1) + (/natural|premium|enhanced/i.test(v.name) ? 1 : 0);
// erkek sesi yalnızca elle seçilirse kullanılır
function voVoice() {
  const l = voVoices(), n = LS.get('voName', '');
  return l.find(v => v.name === n) || l.filter(voRank).sort((a, b) => voRank(b) - voRank(a))[0] || null;
}
const voOn = () => LS.get('vo', false) && !!voVoice();
const voSecs = t => t.length * LS.get('voS', 0.07);
const voClean = t => String(t || '').replace(/^İç ses:\s*/, '').replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}❦*_"“”]/gu, '').replace(/\s*[·—]\s*/g, ', ').replace(/\s+/g, ' ').replace(/^[\s,]+|[\s,]+$/g, '');
// her karakterin kendine ait hafif ton ve hız farkı
const voTone = q => { const h = seedOf('vo' + q.id); return { pitch: 0.92 + h % 27 / 100, rate: 0.95 + (h >>> 8) % 12 / 100 }; };
const VO_FX = { whisper: { rate: 0.85, volume: 0.6 }, slow: { rate: 0.88 }, shout: { rate: 1.05, pitch: 1.05 } };

// cümle → [{ t, pitch, rate, volume }]; konuşan belliyse tırnak içi onun tonuyla, kalanı anlatıcıyla
function voParts(c, s) {
  if (c.k === 'title') return [{ t: voClean(s?.title) }].filter(x => x.t);
  const raw = c.k === 'text' ? c.raw : c.k === 'msg' || c.k === 'chap' ? new DOMParser().parseFromString(c.html.replace('</b>', ': </b>'), 'text/html').body.textContent : '';
  const fx = VO_FX[c.fx] || {}, seg = c.who && /"[^"]*\s[^"]*"|^"/.test(raw) ? raw.split(/("[^"]*")/) : [raw];
  return seg.map(x => {
    const q = c.who && x.startsWith('"') ? voTone(c.who) : {};
    return { t: voClean(x), pitch: (q.pitch || 1) * (fx.pitch || 1), rate: (q.rate || 1) * (fx.rate || 1) * (c.pk ? 1.08 : 1), volume: (fx.volume || 1) * (c.inner ? 0.75 : 1) };
  }).filter(x => /[\p{L}\d]/u.test(x.t));
}

// okur; bitince done(true), okunamaz ya da kesilirse done(false). Okunacak bir şey yoksa null döner
let voCur = null, voFail = 0;
function voSay(parts, rate, done) {
  const S = window.speechSynthesis, v = voVoice();
  if (!S || !v || !parts.length) return null;
  voCur?.end(false);
  let t0 = 0, left = parts.length, guard = 0;
  const me = {
    end(ok) { if (voCur !== me) return; voCur = null; clearTimeout(guard); if (!ok) S.cancel(); done?.(ok); },
    stop() { done = null; me.end(false); }
  };
  voCur = me;
  // bazı tarayıcılar bitiş olayını hiç göndermez: takılmasın
  const watch = (ms, ok) => { clearTimeout(guard); guard = setTimeout(() => { if (ok) S.cancel(); me.end(ok); }, ms); };
  me.u = parts.map(p => {
    const u = new SpeechSynthesisUtterance(p.t);
    u.voice = v; u.lang = v.lang; u.pitch = Math.min(2, p.pitch || 1); u.rate = Math.min(2.5, Math.max(0.5, (p.rate || 1) * rate)); u.volume = p.volume ?? 1;
    u.onstart = () => { if (voCur !== me) return; voFail = 0; t0 = performance.now(); watch(voSecs(p.t) / u.rate * 3000 + 5000, true); };
    u.onend = () => {
      if (voCur !== me) return;
      if (t0 && p.t.length > 25) LS.set('voS', Math.min(0.15, Math.max(0.03, LS.get('voS', 0.07) * 0.8 + (performance.now() - t0) / 1000 * u.rate / p.t.length * 0.2)));
      if (--left) watch(7000, false); else me.end(true);
    };
    u.onerror = e => {
      if (voCur !== me) return;
      if (e.error !== 'not-allowed' && ++voFail === 3) toast('🔇 Ses alınamadı, yazı sessiz devam ediyor. Çevrimiçi sesler internet ister.');
      setTimeout(() => me.end(false));
    };
    return u;
  });
  const go = () => { if (voCur === me) { me.u.forEach(u => S.speak(u)); watch(7000, false); } };
  if (S.speaking || S.pending) { S.cancel(); setTimeout(go, 60); } else go(); // iptalin hemen ardından gelen okuma yutulabiliyor
  return me;
}
const voStop = () => voCur?.end(false);
addEventListener('hashchange', voStop); addEventListener('pagehide', voStop);
document.addEventListener('visibilitychange', () => { if (document.hidden) voStop(); });
// iPhone ilk sesi yalnızca dokunuşla başlatır
addEventListener('click', () => { if (voOn() && !voCur) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } }, { capture: true, once: true });

// --- düğme ve ayar ---
const voLabel = () => voOn() ? '🔊' : '🔇';
const voBtn = (cls = 'btn') => `<button class="${cls}" data-vo title="Sesli okuma">${voLabel()}</button>`;
const voPaint = () => document.querySelectorAll('[data-vo]').forEach(b => { b.textContent = voLabel(); });
function voToggle() {
  if (!voVoice()) { toast('🔇 Bu tarayıcıda Türkçe kadın sesi yok. Nasıl ekleneceği ☰ → Seslendirme bölümünde.'); return; }
  const on = !LS.get('vo', false);
  LS.set('vo', on); voFail = 0; voStop(); wtHush(); voPaint();
  toast(on ? `🔊 Sesli okuma açık${voVoice().localService ? '' : ' · çevrimiçi ses'}` : '🔇 Sesli okuma kapalı');
}
document.addEventListener('click', e => {
  if (!e.target.closest('[data-vo]')) return;
  e.preventDefault(); e.stopPropagation(); voToggle(); e.target.closest('[data-vo]').blur();
}, true);
const VO_HELP = `<p>Bu tarayıcıda Türkçe kadın sesi bulunamadı.</p><p class="meta"><b>Bilgisayar:</b> uygulamayı Microsoft Edge ile aç; Emel sesi hazır gelir, internet ister.<br>
  <b>Android:</b> Ayarlar'da “Metin okuma”yı ara → Google → Ses verilerini yükle → Türkçe.<br>
  <b>iPhone:</b> Ayarlar → Erişilebilirlik → Seslendirilen İçerik → Sesler → Türkçe → Yelda.<br>Sonra tarayıcıyı kapatıp yeniden aç.</p>`;
function voPanel(el) {
  const l = voVoices().sort((a, b) => voRank(b) - voRank(a)), v = voVoice();
  el.innerHTML = `${v ? `<label><input type="checkbox" id="vo-on"${voOn() ? ' checked' : ''}> Videoları sesli oku</label>` : VO_HELP}
    ${l.length ? `<label>Ses: <select id="vo-name">${v ? '' : '<option value="">Seç…</option>'}${l.map(x => `<option value="${esc(x.name)}"${x === v ? ' selected' : ''}>${esc(x.name.replace(/^Microsoft /, '').replace(/ - .*/, ''))}${x.localService ? ' · cihazda' : ' · çevrimiçi'}</option>`).join('')}</select></label>` : ''}
    ${v ? `<div class="actions"><button class="btn" id="vo-try">▶ Dene</button></div>${v.localService ? '' : '<p class="meta">Çevrimiçi seste okunan cümleler sesi sağlayan şirkete gönderilir.</p>'}` : ''}`;
  if ($('#vo-on')) $('#vo-on').onchange = voToggle;
  if ($('#vo-name')) $('#vo-name').onchange = e => { voStop(); LS.set('voName', e.target.value); voPanel(el); };
  if ($('#vo-try')) $('#vo-try').onclick = () => voSay([{ t: 'Merhaba, videolarını sana ben okuyacağım.' }], 1, ok => { if (!ok) toast('🔇 Ses çalınamadı. Çevrimiçi sesler internet ister.'); });
}
// ses listesi sonradan gelir
voVoices();
window.speechSynthesis?.addEventListener?.('voiceschanged', () => { voPaint(); const el = $('#vo-box'); if (el && !el.contains(document.activeElement)) voPanel(el); });
