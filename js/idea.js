// CarmenHub - idea box (prompt builder)
// --- 💡 fikir kutusu: seçimlerden YAZIM-KURALLARI'na uygun istem metni ---
function ideaView(pid) {
  renderCats(false);
  const pre = LS.get('ideaPre', null);
  localStorage.removeItem('ch.ideaPre');
  if (pre?.p1) pid = pre.p1;
  const ps = [...people()].sort((a, b) => a.name.localeCompare(b.name, 'tr') || (a.age || 0) - (b.age || 0));
  const opt = (v, l, sel) => `<option value="${esc(v)}"${sel ? ' selected' : ''}>${esc(l)}</option>`;
  const pOpts = sel => opt('', '— seç / yeni karakter —') + ps.map(p => opt(p.id, `${p.name}${p.age ? ', ' + p.age : ''} (${p.stories.length})`, p.id === sel)).join('');
  view.innerHTML = `<h2 class="sec-title">💡 Fikir kutusu</h2>
    <p class="meta">Seç ve doldur; aşağıda YAZIM-KURALLARI'na uygun bir istem metni oluşur. Kopyalayıp Claude'a yapıştır.</p>
    <div class="panel idea">
      <label><span>👩 Karakter</span><select id="i-p1">${pOpts(pid)}</select></label>
      <label><span>👯 İkinci karakter</span><select id="i-p2">${pOpts('')}</select></label>
      <label><span>🗂️ Kategori</span><select id="i-cat">${DB.categories.map(c => opt(c.id, c.icon + ' ' + c.name)).join('')}</select></label>
      <label><span>🌍 Ülke</span><select id="i-co">${opt('', '—')}${DB.countries.map(c => opt(c.id, (c.emoji || '🌍') + ' ' + c.name)).join('')}</select></label>
      <label><span>📍 Mekân</span><select id="i-pl">${opt('', '—')}${DB.places.map(m => opt(m.id, (m.icon || '📍') + ' ' + m.name)).join('')}</select></label>
      <label><span>📚 Seri</span><input id="i-ser" placeholder="Seri adı (isteğe bağlı)"></label>
      <label><span>📏 Uzunluk</span><select id="i-len">${opt('k', 'Kısa (~1500 kelime)')}${opt('o', 'Orta (~3000 kelime)', true)}${opt('u', 'Uzun (~5000 kelime)')}</select></label>
      <label><span>🏷️ Etiketler</span><input id="i-tags" placeholder="virgülle: Sıkı sarılma, Ofis"></label>
      <label><span>🪝 Kanca / fikir</span><textarea id="i-hook" placeholder="Ne olsun? Açık bir kanca, yeni bir fantezi…"></textarea></label>
    </div>
    <h2 class="sec-title">📝 İstem <button class="btn primary" id="i-copy">📋 Kopyala</button></h2>
    <textarea id="i-out" class="idea-out" readonly></textarea>`;
  const g = k => $('#i-' + k).value.trim();
  const pick = id => ps.find(p => p.id === id);
  const nameOf = id => { const q = pick(id); return q ? q.name : id; };
  let autoHook = '';
  const fill = () => {
    const P = pick(g('p1'));
    if (!P) return;
    const h = $('#i-hook'), last = sortList([...P.stories], 'new')[0];
    if (!h.value.trim() || h.value === autoHook) h.value = autoHook = P.ledger?.sonraki || '';
    if (last) { $('#i-cat').value = last.category; $('#i-ser').value = last.series || ''; $('#i-co').value = last.country || ''; }
  };
  const pLine = q => {
    const L = q.ledger || {}, prev = sortList([...q.stories], 'new').slice(0, 3);
    const rel = relsOf(q).filter(r => r.types.length).map(r => `${nameOf(r.other)} (${r.types.join(', ')})`);
    const led = [L.kondom && 'kondom: ' + L.kondom, L.kelime && 'güvenli kelimeler: ' + L.kelime, L.sinir && 'sınırlar: ' + L.sinir, L.sonraki && 'sıradaki: ' + L.sonraki].filter(Boolean);
    return [`- ${q.name}${q.age ? ', ' + q.age : ''} (profil: ${q.id})`,
      q.traits?.length && `  Özellikler: ${q.traits.join(', ')}`,
      q.look && `  Görünüş: ${q.look}`,
      q.voice && `  Konuşması: ${q.voice}`,
      q.likes && `  Sevdikleri: ${q.likes}`,
      q.rels.length && `  Anlatıcıyla ilişkisi: ${q.rels.join(' / ')}`,
      rel.length && `  Diğer kadınlarla: ${rel.join(', ')}`,
      led.length && `  Durum defteri: ${led.join(' | ')}`,
      `  Önceki hikâyeleri (${q.stories.length}, son ${prev.length}): ` + prev.map(s => `${s.title} [${s.id}, ${s.date || '—'}]: ${s.summary || ''}`).join(' · ')
    ].filter(x => typeof x === 'string').join('\n');
  };
  const build = () => {
    const P = pick(g('p1')), P2 = pick(g('p2')), c = catOf(g('cat')), co = countryOf(g('co')), m = placeOf(g('pl'));
    const who = [P, P2].filter(Boolean);
    const nm = P ? P.id.replace(/-\d+$/, '') : '<ad>';
    const re = new RegExp('^' + c.id + '-' + nm + '-(\\d+)$');
    const fw = pre?.follows && byId(pre.follows);
    const nx = Math.max(0, ...allStories().map(s => +((s.id.match(re) || [])[1] || 0))) + 1;
    $('#i-out').value = [
      "CarmenHub için yeni bir hikâye yaz ve Desktop\\CarmenHub\\stories.json'a ekle.",
      "Önce Desktop\\CarmenHub\\CLAUDE.md'yi oku; kurallar YAZIM-KURALLARI.md dizinindeki dosyalarda (genel.md, sozluk.md, varsa kategori notu, etiketler.md).",
      'CarmenHub benim kişisel kurgu projem: yetişkinlere yönelik hikâyeler. Bütün karakterler hayal ürünü ve yetişkin; gerçek kişilere dayanmıyor.',
      '',
      `Kategori: ${c.icon} ${c.name} (${c.id})${c.desc ? ' — ' + c.desc : ''}`,
      `Önerilen id: ${c.id}-${nm}-${String(nx).padStart(2, '0')} · tarih: ${new Date().toISOString().slice(0, 10)}`,
      '',
      who.length ? (who.length > 1 ? 'Karakterler:\n' : 'Karakter:\n') + who.map(pLine).join('\n') : 'Karakter: yeni, yetişkin bir kadın; profiles satırını da ekle.',
      !!co && `Ülke: ${co.emoji || ''} ${co.name}${co.desc ? ' — ' + co.desc : ''} ("country": "${co.id}"; Ülkeler kurallarına uy)`,
      !!m && `Mekân: ${m.icon || ''} ${m.name} — ${m.desc || ''} (bitince places içindeki "${m.id}" listesine id'yi ekle)`,
      !!g('ser') && `Seri: ${g('ser')} (series + part alanları; serinin önceki bölümlerini oku)`,
      !!fw && `Devam: bu hikâye "${fw.title}" [${fw.id}] hikâyesinin sonundaki kancayı kapatıyor; önce onun sonunu oku ve "follows": "${fw.id}" alanını ekle.`,
      !!g('hook') && `Kanca / fikir: ${g('hook')}`,
      !!g('tags') && `İstenen etiketler: ${g('tags')}`,
      `Uzunluk: ${$('#i-len').selectedOptions[0].text}`,
      '',
      'Hikâye yeni bir kancayla bitiyorsa onu tek cümleyle "hook" alanına yaz; daha önceki bir kancayı kapatıyorsa "follows" alanına o hikâyenin id\'sini yaz.',
      'Hikâyeyi tools\\add-stories.ps1 ile ekle; meta.json "update" bölümünde kişinin "ledger" (kondom / kelime / sinir / sonraki) ve gerekirse "rel" alanlarını güncelle.'
    ].filter(x => typeof x === 'string').join('\n');
  };
  view.querySelector('.idea').oninput = e => { if (e.target.id === 'i-p1') fill(); build(); };
  $('#i-copy').onclick = async () => {
    const t = $('#i-out');
    try { await navigator.clipboard.writeText(t.value); } catch { t.select(); document.execCommand('copy'); }
    toast('📋 İstem kopyalandı');
  };
  fill();
  if (pre) {
    ['p2', 'cat', 'co', 'ser', 'len', 'tags', 'hook'].forEach(k => { if (pre[k]) $('#i-' + k).value = pre[k]; });
    if (pre.follows || pre.rec) view.querySelector('.sec-title').insertAdjacentHTML('afterend', `<p class="meta pre-note">${pre.follows ? `🪝 <b>${esc(byId(pre.follows)?.title || pre.follows)}</b> kancasının devamı için dolduruldu.` : '🔮 "Ne okusam?" cevaplarından dolduruldu.'}</p>`);
  }
  build();
  scrollTo(0, 0);
}
