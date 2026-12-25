// CarmenHub - reading journey (Zevk Okumasi)
// --- 🗺️ zevk okuması: karışık bölümler (devam / yeni tür / yeni yüz / tanıdık / sürpriz) ---
const YOL_T = { devam: ['🪝', 'Devam'], tur: ['🆕', 'Yeni tür'], yuz: ['👩', 'Yeni yüz'], tanidik: ['💞', 'Tanıdık'], surpriz: ['🎲', 'Sürpriz'], cevap: ['📱', 'Cevap'], yeni: ['🆕', 'Yeni geldi'], tema: ['🎭', 'Tema'] };
const YOL_LV = [[0, 'Seyirci'], [60, 'Meraklı'], [180, 'Müdavim'], [480, 'Tutkun'], [1000, 'Sırdaş'], [2000, 'Efsane']];
const YOL_MAX = 4; // bölüm başına görev; fazlası Y.queue ile sonraki bölümlere geçer
const YOL_NEW = 2; // bölüm başına sıradan gelen (yeni) görev; aynı kadından en çok 1
const yolGet = () => ({ seed: 0, done: [], cur: null, queue: [], acks: [], ...LS.get('yol', {}) });
// hikâyesi olan türler (boş kategori koleksiyonda sayılmaz)
const yolCats = () => { const has = new Set(allStories().map(s => s.category)); return DB.categories.filter(c => has.has(c.id)); };
// rozet sayımı: 4 görevlik düzenden önceki uzun bölümler 2 sayılır, kazanılmış rozet geri gitmez
const yolCount = l => l.reduce((a, d) => a + (d.tasks.length > YOL_MAX ? 2 : 1), 0);
const yolSet = Y => LS.set('yol', Y);
function yolState(Y) {
  const chs = [...Y.done, ...(Y.cur ? [Y.cur] : [])], used = new Set(), met = new Set(), cats = new Set();
  chs.forEach(c => c.tasks.forEach(t => { used.add(t.id); (t.meet || []).forEach(x => met.add(x)); if (t.unlock) cats.add(t.unlock); }));
  const placed = new Set(used);
  Y.queue.forEach(t => used.add(t.id));
  return { chs, placed, used, met, cats };
}
const yolDone = (c, t, i, p = progress()) => isRead(p, t.id) || c.skip === i;
const yolReady = (used, p) => {
  const known = id => used.has(id) || isRead(p, id);
  return s => (!s.follows || !byId(s.follows) || known(s.follows)) && seriesOf(s).filter(x => (x.part || 0) < (s.part || 0)).every(x => known(x.id));
};
// açık bölümdeki fazla görevleri sıraya alır; okunan ve atlanan görevler bölümde kalır
function yolSplit(Y) {
  const c = Y.cur;
  if (!c || c.quizOk || c.tasks.length <= YOL_MAX) return 0;
  const p = progress(), skip = c.tasks[c.skip], isDone = c.tasks.map((t, i) => yolDone(c, t, i, p));
  let room = Math.max(0, YOL_MAX - isDone.filter(Boolean).length);
  const keep = c.tasks.filter((t, i) => isDone[i] || room-- > 0), rest = c.tasks.filter(t => !keep.includes(t));
  if (!rest.length) return 0;
  c.tasks = keep;
  if (skip) c.skip = keep.indexOf(skip);
  Y.queue = [...rest.map(({ type, id }) => ({ type, id })), ...Y.queue];
  const { title, nameKey, bonus } = c;
  Object.assign(yolDress(c, Y), { title, nameKey, bonus });
  return rest.length;
}
// sonradan eklenen hikâyeler 🆕 görevi olarak sıraya girer (hepsi, en yenisi önde; okunmamış öncülleri de birlikte gelir)
function yolIntake(Y) {
  const seen = new Set(Y.seen || allStories().filter(s => !isNewS(s)).map(s => s.id)), p = progress();
  const st = yolState(Y), rd = yolReady(st.placed, p);
  const fresh = allStories().filter(s => !seen.has(s.id) && !st.used.has(s.id)).reverse();
  const add = [], pre = new Set(); Y.queue.forEach(t => st.placed.add(t.id)); // öncülü sırada bekleyen de girebilir, düzeni yolMake korur
  fresh.forEach(s => {
    if (add.includes(s)) { pre.delete(s.id); return; }
    const chain = [s];
    while (!rd(chain[0])) {
      const pv = chain[0].follows && byId(chain[0].follows);
      if (!pv || chain.includes(pv) || st.used.has(pv.id) || isRead(p, pv.id)) return;
      chain.unshift(pv);
    }
    chain.forEach(x => { add.push(x); st.used.add(x.id); st.placed.add(x.id); if (x !== s) pre.add(x.id); });
  });
  Y.queue = [...add.map(s => ({ type: pre.has(s.id) ? 'devam' : 'yeni', id: s.id })), ...Y.queue];
  const wait = new Set(fresh.filter(s => !add.includes(s)).map(s => s.id));
  Y.seen = allStories().map(s => s.id).filter(id => !wait.has(id));
  return add.length ? `🆕 ${add.length - pre.size} yeni video sıraya girdi${pre.size ? ` (önce izlenmesi gereken ${pre.size} videoyla birlikte)` : ''}; her bölüme en çok ${YOL_NEW} tanesi gelir.` : '';
}
// düzen değişince bir kez: biten bölümler kalır, sıra ve açık bölüm yeniden kurulur; açık bölümde başlanmış görevler korunur
const YOL_PLAN = 3;
function yolReplan(Y) {
  const p = progress(), c = Y.cur, old = Y.seen && new Set(Y.seen), closed = c && (c.quizOk || c.tasks.every((t, i) => !byId(t.id) || yolDone(c, t, i, p)));
  const late = new Set([...(c && !closed ? c.tasks : []), ...Y.queue].filter(t => t.type === 'yeni').map(t => t.id));
  Y.plan = YOL_PLAN; Y.queue = [];
  Y.seen = allStories().filter(s => !isNewS(s) && !late.has(s.id) && (!old || old.has(s.id))).map(s => s.id);
  if (closed) return '';
  const keep = c ? c.tasks.filter((t, i) => byId(t.id) && (yolDone(c, t, i, p) || p[t.id] > 0)) : [], skip = c?.tasks[c.skip]?.id;
  Y.cur = null; yolIntake(Y); Y.cur = yolMake(Y, keep);
  if (Y.cur && skip) { const i = Y.cur.tasks.findIndex(t => t.id === skip); if (i >= 0) Y.cur.skip = i; }
  return c && Y.cur ? `♻️ Bölüm ${Y.cur.n} yeniden kuruldu: yeni videolar her bölüme en çok ${YOL_NEW} tane gelecek. Biten bölümlerin ve başladığın videolar yerinde.` : '';
}
// 🎭 tema bölümü: izlenmemiş sıradaki tema videosu; önce başka kadın, sonra eski video, sonra başka kategori aranır
function yolThemeNext(t, used, here, Y, p, R) {
  const ready = yolReady(used, p), seen = Y.seen && new Set(Y.seen), pids = s => peopleOf(s).map(q => q.id);
  const l = allStories().filter(s => inTheme(s, t) && !used.has(s.id) && !isRead(p, s.id) && ready(s));
  const who = new Set(here.flatMap(pids)), cs = new Set(here.map(s => s.category));
  const cost = s => (pids(s).some(q => who.has(q)) ? 4 : 0) + (isNewS(s) || seen && !seen.has(s.id) ? 2 : 0) + (cs.has(s.category) ? 1 : 0);
  const min = Math.min(...l.map(cost)), best = l.filter(s => cost(s) === min);
  return best[Math.floor(R() * best.length)] || null;
}
// bütün bölümü doldurabilen tema
function yolThemeFits(t, Y) {
  const used = new Set(yolState(Y).placed), p = progress(), here = [];
  while (here.length < YOL_MAX) { const s = yolThemeNext(t, used, here, Y, p, () => 0); if (!s) return false; used.add(s.id); here.push(s); }
  return true;
}
// kapıdaki tema: biten bölümde en çok geçen üç temadan biri; art arda aynı tema gelmez
function yolThemeDoor(Y, c, R) {
  const st = c.tasks.map(t => byId(t.id)).filter(Boolean);
  const l = DB.themes.filter(t => t.id !== c.theme).map(t => [st.filter(s => inTheme(s, t)).length, R(), t]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  const top = l.filter(v => v[0]).slice(0, 3).sort((a, b) => a[1] - b[1]);
  return [...top, ...l.filter(v => !top.includes(v))].map(v => v[2]).find(t => yolThemeFits(t, Y)) || null;
}
function yolMake(Y, keep = []) {
  const { placed: used, met, cats } = yolState(Y), p = progress(), n = Y.done.length + 1;
  const R = rng(Y.seed + n * 7919), pick = l => l[Math.floor(R() * l.length)];
  const known = id => used.has(id) || isRead(p, id);
  const ready = yolReady(used, p);
  let queue = Y.queue.filter(t => byId(t.id) && !isRead(p, t.id));
  const held = new Set(queue.map(t => t.id)), seen = Y.seen && new Set(Y.seen);
  const late = s => isNewS(s) || !!seen && !seen.has(s.id); // yeniler yalnızca sıradan gelir, başka video kalmadıysa havuzdan da
  const pool = () => { const l = allStories().filter(s => !used.has(s.id) && !held.has(s.id) && ready(s)), o = l.filter(s => !late(s)); return o.length ? o : l; };
  const pidsOf = s => peopleOf(s).map(q => q.id);
  const tasks = [], cc = {};
  const apart = s => { const here = new Set(tasks.flatMap(t => pidsOf(byId(t.id)))); return !pidsOf(s).some(x => here.has(x)); };
  const prefer = l => { const u = l.filter(s => !isRead(p, s.id)), m = u.length ? u : l, a = m.filter(apart); return a.length ? a : m; };
  const catOk = s => (cc[s.category] || 0) < 2;
  const add = (type, s) => {
    const meet = pidsOf(s).filter(x => !met.has(x)), unlock = cats.has(s.category) ? '' : s.category;
    meet.forEach(x => met.add(x)); if (unlock) cats.add(unlock);
    used.add(s.id); cc[s.category] = (cc[s.category] || 0) + 1;
    tasks.push({ type, id: s.id, ...(meet.length ? { meet } : {}), ...(unlock ? { unlock } : {}) });
  };
  const prev = Y.done[Y.done.length - 1], dr = prev?.door, want = dr?.id && byId(dr.id);
  let lead = false;
  if (want && !used.has(want.id) && ready(want)) { queue = queue.filter(t => t.id !== want.id); add(dr.k === 'hook' ? 'devam' : dr.k === 'reply' ? 'cevap' : 'yuz', want); lead = true; }
  keep.forEach(t => { if (!used.has(t.id)) { queue = queue.filter(x => x.id !== t.id); add(t.type, byId(t.id)); } });
  const full = () => tasks.length >= YOL_MAX;
  const take = t => { queue = queue.filter(x => x !== t); add(t.type, byId(t.id)); };
  const theme = dr?.k === 'theme' ? DB.themes.find(t => t.id === dr.id) : null; // seçilen temada yeni video sınırı aranmaz
  while (theme && !full()) {
    const s = yolThemeNext(theme, used, tasks.map(t => byId(t.id)), Y, p, R);
    if (!s) break;
    queue = queue.filter(t => t.id !== s.id); add('tema', s);
  }
  let room = YOL_NEW - tasks.filter(t => t.type === 'yeni' || late(byId(t.id))).length;
  for (const t of queue) {
    if (full() || room <= 0) break;
    const s = byId(t.id);
    if (ready(s) && apart(s)) { take(t); room--; }
  }
  // yeniler iki yeri aldıysa kalanlar sırayla: tek bölümde yeni tür + tanıdık, çift bölümde devam + sürpriz
  const busy = room <= 0, odd = n % 2 === 1;
  const fol = pool().filter(s => s.follows && known(s.follows));
  if (!full() && fol.length && !(busy && odd) && dr?.k !== 'new' && !(lead && dr.k === 'hook')) add('devam', fol.find(s => s.follows === prev?.teaser?.from) || pick(prefer(fol)));
  for (let k = busy && !odd ? 0 : n === 1 ? 2 : 1; k > 0 && !full(); k--) {
    const locked = DB.categories.filter(c => !cats.has(c.id) && pool().some(s => s.category === c.id));
    if (locked.length) { const c = pick(locked); add('tur', pick(prefer(pool().filter(s => s.category === c.id)))); }
  }
  const open = s => cats.has(s.category) && catOk(s);
  const fresh = pool().filter(s => open(s) && pidsOf(s).some(x => !met.has(x)));
  if (!full() && !busy && fresh.length) add('yuz', pick(prefer(fresh)));
  const surprise = () => { const l = pool().filter(open); if (!full() && l.length) add('surpriz', pick(prefer(l))); };
  const first = n % 2 === 0; // son yer sırayla sürpriz ya da tanıdık
  if (first) surprise();
  const fam = pool().filter(s => open(s) && pidsOf(s).length && pidsOf(s).every(x => met.has(x)));
  if (!full() && fam.length) add('tanidik', pick(prefer(fam)));
  if (!first) surprise();
  let l;
  while (!full()) {
    l = pool().filter(open);
    if (!l.length) {
      const locked = DB.categories.filter(c => !cats.has(c.id) && pool().some(s => s.category === c.id));
      if (locked.length) { const c = pick(locked); add('tur', pick(prefer(pool().filter(s => s.category === c.id)))); continue; }
    }
    if (!l.length) l = pool().filter(s => cats.has(s.category));
    if (!l.length) l = pool();
    if (!l.length && queue.length) { take(queue.find(t => ready(byId(t.id))) || queue[0]); continue; }
    if (!l.length) break;
    const s = pick(prefer(l));
    add(pidsOf(s).every(x => met.has(x)) ? 'tanidik' : 'yuz', s);
  }
  Y.queue = queue;
  if (!tasks.length) return null;
  const head = lead || tasks[0].type === 'devam' ? [tasks.shift()] : [];
  let best = tasks;
  for (let k = theme ? 30 : 0; k < 30; k++) { // öncülü olan video öncülünden önce gelmez
    const t = [...tasks].sort(() => R() - 0.5), seq = [...head, ...t];
    if (seq.some((x, i) => seq.slice(i + 1).some(y => y.id === byId(x.id).follows))) continue;
    best = t;
    if (seq.every((x, i) => !i || byId(x.id).category !== byId(seq[i - 1].id).category)) break;
  }
  return yolDress({ n, tasks: [...head, ...best], ...(theme ? { theme: theme.id } : {}) }, Y);
}
// her bölümün adı, misyon brifingi ve ek hedefi
const YOL_NAMES = {
  deephug: ['Aramızda Hiç Boşluk Yok', 'Kilitli Kollar', '{ad} Sımsıkı'], olay: ['Zincirin Halkaları', 'Bir Şey Oldu', 'Olaylar Silsilesi'],
  sohbet: ['Yazıyor…', 'Son Görülme', 'Ekranda Başlayan'], romantik: ['Yavaş Yanan', 'Önce Kalp', '{ad} ile Uzun Bir Gece'],
  parti: ['Müzik Durunca', 'Kalabalıkta İkimiz', 'Son Şarkı'], surtme: ['Kumaşın Öbür Yanı', 'İnce Bir Tayt Kadar', 'İçeri Girmeden'],
  korunma: ['Lastik Meselesi', 'Son Paket', '{ad} Kural Koyuyor'], icerde: ['Taşan Bardak', 'En Dipte', 'Hiçbir Damla Dışarıda'],
  onsevisme: ['Henüz Değil', 'Beklemenin Tadı', 'Dudak Payı'], masaj: ['Yağlı Eller', 'Bakım Saati', 'Krem Kokusu'],
  yasak: ['Başkasının Yüzüğü', 'Kapı Kilitli', 'Kimse Bilmeyecek'], hamilelik: ['Süt Beyazı', 'Dolgun Aylar', '{ad} Bekliyor'],
  hakimiyet: ['Kural Onda', 'İzin İste', 'Bekle Dediğinde'], fetis: ['Lateks ve Dantel', 'Jartiyer Kopçası', 'Eldivenli El'],
  riskli: ['Asansör Durmadan', 'Yakalanmadan Önce', 'Kilerde Sessizlik'], gunluk: ['Sıradan Bir Salı', 'Sabah Kahvesi', 'Komşu Kapısı'],
  saklambac: ['Dolabın İçi', 'Nefesini Tut', 'Perde Arkası'], eskort: ['Saat İşliyor', 'Paketin Dışında', 'Saati {ad} Tutar'],
  fantastik: ['Mitlerin Kıyısı', 'Tek Bir Kural', 'Büyü Bozulmadan'], adim: ['Basamak Basamak', 'Bir Sonraki Kilit', 'Merdivenin Başı'],
  oyun: ['Başka Bir Dünya', 'Yolcu', 'Yeni Oyun'], kizlar: ['Kızlar Anlaştı', 'Sıra Kimde', 'Güvenli Kelime'],
  sikisma: ['Kıpırdayacak Yer Yok', 'Dar Alan', 'Sıkışınca'], pembegaz: ['Pembe Buhar', 'Sis Dağılmadan', 'Nefes Nefese'],
  buyume: ['Doldukça', 'Dar Gelen Elbise', '{ad} Taşarken'], kondomkural: ['Takılıysa Serbest', 'Anlaşma Maddesi', 'Lastik Herkes İçin'],
  meisove: ['Bal ve Şarap', 'Jöle Ten', 'Meisove Vitrini'], tukenmez: ['Bitmeyen Tur', 'Say Bakalım', 'Hâlâ Sert'],
  gosteri: ['Seyirci Var', 'Bakanlar İçin', 'Sahne Işığı'], genshin: ['Teyvat Yolcusu', 'Element Gücü', 'Liman Işıkları'],
  animasyon: ['Çizgi Film Gecesi', 'Böyle Çizilmiş', 'Kareden Kareye'],
  lol: ['Sihirdar Vadisi', 'Yeni Skin', 'Runeterra Gecesi'],
  mansion: ['Malikânede Bir Gün', 'Koridorun Sonu', 'Kapı Aralık'],
  dizi: ['Yeni Bölüm', 'Sezon Arası', 'Jenerikten Sonra'],
  sert: ['Son Damlaya Kadar', 'İz Bırakan Gece', '{ad} Kazanır'],
  program: ['Yayındayız', 'Mikrofon Kapanınca', 'Son Tur {ad} İçin'],
  bilimkurgu: ['Çelik Eller', 'Sistem Açılıyor', '{ad} Komutada'],
  tedavi: ['Şifa Saati', 'Reçete', 'Şefkatli Eller'], selale: ['Şelalenin Altında', 'Dışarıda Değil', 'Akıntı'],
  gazino: ['Masada Kural', 'Rulet Döner', 'Tavşan Kulakları'], rekabet: ['Kim Kazanır', 'Yarış Başladı', 'Silahını Seç'],
  ego: ['Beni Kimse Yoramadı', 'Meydan Okuma', 'Gurur Meselesi'], rolplay: ['Senaryo Hazır', 'Kostüm ve Kelepçe', 'Rolden Çıkma'],
  kirmizi: ['Fenerin Işığı', 'Kırmızı Kapı', 'Ev Kuralları'], izleme: ['Arkasından', 'On Beş Adım', 'İzlenmek İstiyor'], boga: ['Köşedeki Koltuk', '{ad} ve Onun İzni', 'Gözü Üstümüzde'],
  tayt: ['İkinci Deri', 'Dikiş Yeri', 'Esneme Payı'],
  bacak: ['Uyluk Payı', 'Arada Kalan', '{ad} Bacaklarını Kapatıyor'],
  dus: ['Sıcak Su Bitmeden', 'Buğulu Cam', 'Sudan Çıkınca'],
  kasik: ['Yorganın Altı', 'Beş Dakika Daha', '{ad} ile Pazar Sabahı'],
  ofis: ['Mesai Sonrası', 'Kapıyı Kilitle', 'Toplantı Uzadı'],
  ders: ['Doğru Cevap', 'Bugünkü Konu', '{ad} Not Veriyor'],
  dans: ['Adım Say', 'Son Figür', '{ad} Yönetiyor'],
  kulup: ['Liste Dışı', 'Drop Gelmeden', 'After'],
  ikili: ['İkisinin Arasında', 'Biri Sağdan', 'Önce Hangisi'],
  tatil: ['Üç Gün, Üç Gece', 'Haritadaki Kalpler', 'Son Koy'],
  rahibe: ['Çan Çalmadan', 'Ses Çıkarma', 'Cüppenin Astarı'],
  karakol: ['Üst Araması', 'İfade Odası', 'Kefalet {ad}'],
  mulakat: ['Sıradaki Aday', 'Zam Pazarlığı', 'Referans Kontrolü'],
  islakoyun: ['Mola Yok', 'Akşama Kadar Tut', 'Bırak Gitsin'],
  sut: ['İlk Damla', 'Süt Kadehi', '{ad} Dolu'],
  mitoloji: ['Evvel Zaman İçinde', 'Kuyunun Dibi', 'Kıyıda Bekleyen'],
  sukkubus: ['Madde Madde', 'İmza Yeri', 'Taksit Gecesi'],
  olcu: ['Bir Beden Daha', 'Mezura Yetmedi', 'Son Prova'],
  dikis: ['İlk Düğme', 'Dikiş Dikiş', '{ad} Sığmıyor'],
  anlasma: ['Önce Masaya Otur', 'Karşı Teklif', '{ad} Şartlarını Söylüyor'],
  melankoli: ['Karşılıksız', 'Görüldü', '{ad} Giderken'],
  cogul: ['Üç Kanatlı Ayna', 'Hepsi Benim', '{ad} Bir Tane Daha İstiyor']
};
const YOL_THEME = {
  bekliyor: ['Sen İşine Bak', 'Hadi Bitir Canım', 'Umurumda Değil'],
  yalvarma: ['Güzel İste', 'Bir Daha Söyle', 'Evet Diyene Kadar'], sut: ['Son Damla Süt', 'Doyana Kadar', 'Ilık ve Tatlı'], iz: ['Yarın Da Görünsün', 'Mor Harita', 'Diş İzi'],
  yumusamadan: ['Bir Tur Daha', 'İnmiyor', 'Sabaha Kadar'], kenarda: ['Daha Değil', 'Bir Nefes Kala', 'Kıyıda Bekle'], ayna: ['Karşıdaki İki Kişi', 'Camda Biz', 'Gözlerini Kaçırma'],
  anac: ['Gel Kucağıma', 'Hepsini Bana Bırak', 'Saçını Okşarken'], yakalanma: ['Ses Çıkarma', 'İnce Duvar', 'Ayak Sesleri'], islak: ['Sırılsıklam', 'Havlu Nerede', 'Damlaya Damlaya'], balik: ['Kucak Dolusu', 'Avuç Taşıran', 'Yumuşak Yer'],
  dahadegil: ['Lastik Onda', 'Biraz Daha Şiş', 'Hemen Boşalma'], podcast: ['Yastık Payı', 'Kayıt Dışı', 'Konuk Koltuğu'],
  choiseone: ['Hangimiz', 'Kuliste Kalanlar', 'Zar Atılıyor'], cesaret: ['Soru Isındı', 'Şişe Dönüyor', 'Doğru Diyen Yok']
};
const YOL_OPEN = ['Bu gece şehir senin.', 'Yeni bir bölüm, yeni kurallar.', 'Kapılar birer birer açılıyor.', 'Bu bölümde kimse acele etmiyor.',
  'Yolculuk hızlanıyor.', 'Bazı sözler tutulmak için verilir.', 'Tanıdık sesler, yeni kokular.', 'Bu sefer kuralı başkası koyuyor.', 'Hava ağır, gece uzun.'];
const YOL_BONUS = {
  noskip: ['⏭', 'Atlama hakkını kullanmadan bitir', c => c.skip == null],
  rate: ['★', 'Bölümdeki bütün videoları puanla', c => { const r = ratings(); return c.tasks.every(t => r[t.id]); }],
  fav: ['🧡', 'Bölümden en az bir videoyu favorilere ekle', c => c.tasks.some(t => favs().includes(t.id))],
  quote: ['💬', 'Bölümdeki bir videodan alıntı kaydet', c => LS.get('quotes', []).some(q => c.tasks.some(t => t.id === q.id))],
  note: ['📝', 'Bölümdeki bir videoya not yaz', c => { const N = LS.get('notes', {}); return c.tasks.some(t => N[t.id]); }]
};
function yolDress(c, Y) {
  const R = rng(Y.seed + c.n * 131), pick = l => l[Math.floor(R() * l.length)];
  const pp = people(), nameOf = id => (pp.find(q => q.id === id) || {}).name;
  const st = c.tasks.map(t => ({ t, s: byId(t.id) })).filter(x => x.s);
  const lead = st.find(x => x.t.type === 'tur') || st.find(x => x.t.type === 'devam') || st.find(x => x.t.type === 'yuz') || st[0];
  const ad = nameOf(st.find(x => x.t.meet)?.t.meet[0]) || (lead ? peopleOf(lead.s)[0]?.name : '');
  const taken = new Set(Y.done.map(d => d.nameKey || d.title));
  const opts = cat => (YOL_NAMES[cat] || []).filter(x => (ad || !x.includes('{ad}')) && !taken.has(x));
  const theme = c.theme && DB.themes.find(t => t.id === c.theme);
  let names = theme ? (YOL_THEME[theme.id] || []).filter(x => !taken.has(x)) : lead ? opts(lead.s.category) : [];
  if (theme && !names.length) names = [`${theme.name} · ${c.n}`];
  if (!names.length) names = [...new Set(st.map(x => x.s.category))].flatMap(opts);
  if (!names.length) names = Object.values(YOL_NAMES).flat().filter(x => !x.includes('{ad}') && !taken.has(x));
  c.nameKey = names.length ? pick(names) : '';
  c.title = c.nameKey ? c.nameKey.replace('{ad}', ad) : (lead ? catOf(lead.s.category).name : 'Yol') + ' · ' + c.n;
  const lines = [];
  if (theme) lines.push(`${theme.icon} Bu bölüm baştan sona ${theme.name}: ${[...new Set(st.map(x => catOf(x.s.category).name))].join(', ')}.`, `👩 ${[...new Set(st.flatMap(x => peopleOf(x.s).map(q => q.name)))].join(', ')} seni bekliyor.`);
  st.forEach(({ t, s }) => {
    if (t.type === 'devam') { const pv = byId(s.follows), h = pv && hookOf(pv); lines.push(`🪝 ${h?.per ? h.per.name + ' ile yarım kalan söz' : 'Yarım kalan bir söz'}${h ? `: “${h.text}”` : ''} Sözü tut.`); }
    if (t.type === 'cevap') { const q = peopleOf(s)[0]; lines.push(`📱 ${q ? q.name : 'O'} fotoğrafına cevap bekliyor. Cevabın bu video.`); }
    if (t.type === 'tur') { const k = catOf(t.unlock || s.category), d = (k.desc || '').split(/[:;.]/)[0].trim(); lines.push(`🆕 ${k.icon} ${k.name} kapısını arala${d ? ' — ' + d + '.' : '.'}`); }
    if (t.type === 'yeni') lines.push(`🆕 Yeni geldi: ${s.title.replace(/ · .*$/, '')}.`);
    if (t.type === 'yuz') {
      const ws = (t.meet || []).map(id => pp.find(q => q.id === id)).filter(Boolean);
      if (ws.length) lines.push(`👩 ${ws.map(q => q.name + (q.rels[0] ? ` (${q.rels[0]})` : '')).join(', ')} ile tanış.`);
    }
  });
  const fam = [...new Set(st.filter(x => x.t.type === 'tanidik').flatMap(x => peopleOf(x.s).map(q => q.name)))];
  if (fam.length) lines.push(`💞 ${fam.slice(0, 3).join(', ')}${fam.length > 3 ? ' ve diğerleri' : ''} seni yeniden bekliyor.`);
  if (st.some(x => x.t.type === 'surpriz')) lines.push('🎲 Bir kapının ardında da kimsenin söylemediği bir sürpriz var.');
  c.mission = { open: pick(YOL_OPEN), lines };
  c.bonus = pick(Object.keys(YOL_BONUS));
  return c;
}
function yolTeaser(c, used) {
  const st = c.tasks.map(t => byId(t.id)).filter(Boolean);
  const withNext = st.find(s => hookOf(s) && followersOf(s).some(f => !used.has(f.id)));
  if (withNext) return { from: withNext.id, text: hookOf(withNext).text, who: hookOf(withNext).per?.name || '' };
  const openH = st.find(s => hookOf(s) && !followersOf(s).length);
  return openH ? { from: openH.id, text: hookOf(openH).text, who: hookOf(openH).per?.name || '', none: true } : null;
}
const yolMins = Y => { const p = progress(); return [...yolState(Y).placed].map(byId).filter(s => s && isRead(p, s.id)).reduce((a, s) => a + mins(s), 0); };
const yolLevel = m => { let i = 0; YOL_LV.forEach(([v], k) => { if (m >= v) i = k; }); return { name: YOL_LV[i][1], next: YOL_LV[i + 1] }; };
function yolBadge(s) {
  const Y = yolGet(), c = Y.cur, i = c ? c.tasks.findIndex(t => t.id === s.id) : -1;
  if (i < 0) return '';
  const [ic, lb] = YOL_T[c.tasks[i].type];
  return `<a class="yol-badge" href="#/yol">🗺️ Bölüm ${c.n} · ${esc(c.title || '')} · Görev ${i + 1}/${c.tasks.length} · ${ic} ${lb}</a>`;
}
function yolBack(s) {
  const Y = yolGet(), c = Y.cur;
  if (!c || !c.tasks.some(t => t.id === s.id)) return '';
  const p = progress(), d = c.tasks.filter((t, i) => yolDone(c, t, i, p) || t.id === s.id).length;
  return `<a class="btn primary yol-back" href="#/yol">🗺️ Yolculuğa dön · ${d}/${c.tasks.length} görev</a>`;
}
function yolCard() {
  const Y = yolGet(), c = Y.cur;
  if (!c) return `<a class="menu-item rec-cta yol-cta" href="#/yol"><span>🗺️</span><b>Zevk Seyirleri</b><small>${Y.done.length ? 'Yolculuk tamamlandı ✓' : 'Bölüm bölüm yolculuğa başla →'}</small></a>`;
  const p = progress(), k = c.tasks.findIndex((t, i) => !yolDone(c, t, i, p)), t = c.tasks[k], s = t && byId(t.id);
  const nx = !t ? 'Bölüm sonu: sınav seni bekliyor' : `Sıradaki: ${YOL_T[t.type][0]} ${t.type === 'surpriz' && !Y.acks.includes('s:' + t.id) ? '❓❓❓' : esc(s?.title || '')}`;
  return `<a class="menu-item rec-cta yol-cta" href="#/yol"><span>🗺️</span><b>Bölüm ${c.n} · ${esc(c.title || '')}</b><small>${c.tasks.filter((x, i) => yolDone(c, x, i, p)).length}/${c.tasks.length} · ${nx}</small></a>`;
}
function yolQuiz(c, met) {
  const pp = people(), byPid = id => pp.find(q => q.id === id);
  const clue = q => q.look || (q.traits?.length ? q.traits.join(', ') : '') || q.voice || '';
  const ok = q => q && clue(q);
  const own = c.tasks.flatMap(t => t.meet || []).map(byPid).filter(ok);
  const rest = [...met].map(byPid).filter(q => ok(q) && !own.includes(q));
  const R = Math.random, sh = l => [...l].sort(() => R() - 0.5);
  const asked = [...sh(own), ...sh(rest)].filter((q, i, a) => a.findIndex(x => x.name === q.name) === i).slice(0, 3);
  const names = [...new Set(pp.map(q => q.name))];
  if (asked.length < 3 || names.length < 3) return [];
  return asked.map(q => {
    const said = [...String(q.voice || '').matchAll(/"([^"]{4,80})"/g)].map(m => `“${m[1]}”`).slice(0, 2).join(' ');
    const re = new RegExp(q.name, 'g'), tx = (said || clue(q)).replace(re, '…') + (said && q.traits?.length ? ` · ${q.traits.slice(0, 2).join(', ')}` : '');
    return { id: q.id, name: q.name, clue: tx.length > 170 ? tx.slice(0, 170) + '…' : tx, opts: sh([q.name, ...sh(names.filter(x => x !== q.name)).slice(0, 2)]) };
  });
}
// bölüm sonu kapıları: 🪝 kancanın devamı · 🎲 tanışılmamış bir yüz · 🔑 (bölümde fotoğraf geldiyse) gönderenin yeni hikâyesi
function yolDoors(Y, c) {
  const st = yolState(Y), p = progress(), ready = yolReady(st.placed, p), free = s => s && !st.used.has(s.id) && ready(s);
  const R = rng(Y.seed + c.n * 313), D = {};
  const from = c.teaser && byId(c.teaser.from), fw = from && followersOf(from).find(free);
  if (fw) D.hook = { id: fw.id, q: hookOf(from)?.per || peopleOf(fw)[0] };
  const nw = allStories().filter(s => free(s) && !s.messages && peopleOf(s).length && peopleOf(s).every(q => !st.met.has(q.id)));
  const nn = nw.filter(isNewS), nl = nn.length ? nn : nw;
  if (nl.length) { const s = nl[Math.floor(R() * nl.length)]; D.new = { id: s.id, q: peopleOf(s)[0] }; }
  const senders = [...new Set(c.tasks.map(t => byId(t.id)).filter(Boolean).flatMap(s => storyPhotos(s).map(r => r.p)))];
  for (const q of senders) {
    const l = sortList(q.stories.filter(s => free(s) && !isRead(p, s.id) && s.id !== D.hook?.id), 'new');
    if (l.length) { D.reply = { id: l[0].id, q }; break; }
  }
  const th = yolThemeDoor(Y, c, R);
  if (th) D.theme = { id: th.id, t: th };
  return D;
}
// bölümün bütün videoları izlendi, sınav bekliyor mu?
function yolDue(s) {
  const c = yolGet().cur, p = progress();
  return !!c && !c.quizOk && c.tasks.some(t => t.id === s.id) && c.tasks.every((t, i) => !byId(t.id) || yolDone(c, t, i, p));
}
function yolPass() {
  const Z = yolGet(); Z.cur.quizOk = true; Z.cur.medal = !!YOL_BONUS[Z.cur.bonus]?.[2](Z.cur); Z.cur.teaser = yolTeaser(Z.cur, yolState(Z).used); yolSet(Z);
}
// dizi düzeni: 10 bölüm = 1 sezon
const YOL_SZ = 10, yolEp = n => `S${Math.ceil(n / YOL_SZ)} · B${(n - 1) % YOL_SZ + 1}`;
function yolEpCard(d, cur, p) {
  const l = (d.tasks || []).map(t => byId(t.id)).filter(Boolean), s = l[0], n = d.tasks?.filter((t, i) => yolDone(d, t, i, p)).length || 0, all = d.tasks?.length || 1;
  return `<button class="ep${cur ? ' on' : ''}" ${cur ? 'data-epcur' : `data-pall="${esc(JSON.stringify({ n: `Bölüm ${d.n} · ${d.title}`, ids: l.map(x => x.id) }))}"`} style="--cc:${s ? catColor(s.category) : 'var(--c)'}"><div class="cover">${s ? coverArt(s) : ''}<span class="wdur">${cur ? `${n}/${all} izlendi` : d.medal ? '🏅 bitti' : '✓ bitti'}</span></div>
    <i class="ep-bar"><u style="width:${cur ? Math.round(n / all * 100) : 100}%"></u></i><small>${yolEp(d.n)}${cur ? ' · şimdi' : ''}</small><b>${esc(d.title)}</b></button>`;
}
// sonraki bölümlere girecek yeni videolar
function yolQueue(Y, p) {
  const l = Y.queue.filter(t => t.type === 'yeni').map(t => byId(t.id)).filter(s => s && !isRead(p, s.id));
  return l.length ? `<h2 class="sec-title">🆕 Sırada bekleyenler <small class="meta">${l.length} yeni video · bölüm başına en çok ${YOL_NEW}</small></h2><div class="shelf eps">${l.map(s => `<a class="ep" href="#/s/${encodeURIComponent(s.id)}" style="--cc:${catColor(s.category)}"><div class="cover">${coverArt(s)}<span class="wdur">▶ ${mins(s)} dk</span></div><small>${catOf(s.category).icon} ${esc(catOf(s.category).name)}</small><b>${esc(s.title)}</b></a>`).join('')}</div>` : '';
}
function yolSeasons(Y, p, all) {
  const c = Y.cur, eps = [...Y.done, ...(c ? [c] : [])], last = eps.length ? Math.ceil(eps[eps.length - 1].n / YOL_SZ) : 1, out = [];
  for (let k = last; k >= (all ? 1 : last); k--) {
    const l = eps.filter(d => Math.ceil(d.n / YOL_SZ) === k);
    if (!l.length) continue;
    const next = k === last && c ? [1, 2, 3].map(x => c.n + x).filter(n => Math.ceil(n / YOL_SZ) === k) : [];
    out.push(`<h2 class="sec-title">🎞️ Sezon ${k} <small class="meta">${l.filter(d => d !== c).length}/${YOL_SZ} bölüm bitti</small></h2><div class="shelf eps">${l.map(d => yolEpCard(d, d === c, p)).join('')}${next.map(n => `<div class="ep lk"><div class="cover">🔒</div><small>${yolEp(n)}</small><b>Yakında</b></div>`).join('')}</div>`);
  }
  return out.join('');
}
function yolView(msg) {
  renderCats(false);
  const Y = yolGet();
  if (!Y.seed) { Y.seed = Math.floor(Math.random() * 1e9) + 1; Y.plan = YOL_PLAN; yolIntake(Y); Y.cur = yolMake(Y); yolSet(Y); }
  if (Y.plan !== YOL_PLAN) { msg = yolReplan(Y) || msg; yolSet(Y); }
  if (Y.cur && !Y.cur.mission) { yolDress(Y.cur, Y); yolSet(Y); }
  if (yolSplit(Y)) { yolSet(Y); msg = msg || `✂️ Bölümler kısaldı: kalan ${Y.queue.length} görev sonraki bölümlere geçti.`; }
  if (Y.cur && !Y.cur.quizOk) { const nw = yolIntake(Y); msg = msg || nw; yolSet(Y); }
  const c = Y.cur, p = progress(), st = yolState(Y), m = yolMins(Y), lv = yolLevel(m), medals = Y.done.filter(d => d.medal).length;
  const pp = people(), byPid = id => pp.find(q => q.id === id);
  const S = streakNow(), keys = phKeys().n, lvBase = (YOL_LV.find(x => x[1] === lv.name) || [0])[0];
  const pct = lv.next ? Math.min(100, Math.round((m - lvBase) / (lv.next[0] - lvBase) * 100)) : 100;
  if (msg) LS.set('yolTab', 'bolum');
  const tab = c ? LS.get('yolTab', 'bolum') : 'kol';
  const head = `<h2 class="sec-title">🗺️ Zevk Seyirleri</h2>
    <div class="yol-hero"><div class="yh-top"><div><small>Seviye</small><b>${lv.name}</b></div>${lv.next ? `<small class="meta">sıradaki: ${lv.next[1]}</small>` : '<small class="meta">👑 en üst seviye</small>'}</div>
      <div class="yh-bar"><i style="width:${pct}%"></i></div>
      <small class="meta">${m} dk izlendi${lv.next ? ` · ${lv.next[1]} için ${lv.next[0] - m} dk kaldı` : ''}</small>
      <div class="yh-chips"><span class="${S.state === 'done' ? 'ok' : S.state === 'risk' ? 'risk' : ''}">🔥 ${S.n} gece${S.state === 'done' ? ' ✓' : ''}</span>${S.free ? `<span>🌙 ${S.free} izin</span>` : ''}<span>🔑 ${keys}</span><span>🏅 ${medals}</span><span>👩 ${st.met.size}</span><span>🗂️ ${st.cats.size}/${yolCats().length}</span></div></div>
    ${c ? `<div class="ptabs yol-tabs" role="tablist">${[['bolum', '🗺️', 'Bölüm', c.n], ['kol', '🎒', 'Koleksiyon', ''], ['gid', '📈', 'Gidişat', '']].map(([k, ic, lb, n]) => `<button class="ptab${k === tab ? ' on' : ''}" data-yt="${k}" role="tab"><span class="pt-ic">${ic}</span><b>${lb}</b>${n ? `<small>${n}</small>` : ''}</button>`).join('')}</div>` : ''}`;
  // 🎒 koleksiyon: gelen fotoğraflar + rozetler + albüm
  const got = [...new Set([...LS.get('history', []), ...allStories().map(s => s.id)])].map(byId).filter(s => s && isRead(p, s.id)).flatMap(s => storyPhotos(s).map(r => ({ p: r.p, x: r.x, s })));
  const frames = [...st.met].map(byPid).filter(q => q?.photos?.length).reduce((a, q) => { const al = albumOf(q, p); a[0] += al.filter(x => !x.lock).length; a[1] += al.length; return a; }, [0, 0]);
  const DN = Y.doorsN || {}, dTop = Object.entries(DN).sort((a, b) => b[1] - a[1])[0];
  const nCh = yolCount(Y.done), nMed = yolCount(Y.done.filter(d => d.medal));
  const TR = DB.themes.map(t => [t, themeRank(t, p)]).filter(v => v[1].all), tMax = Math.max(0, ...TR.map(v => v[1].k));
  const BADGES = [['🔥', '7 gece', S.best >= 7], ['🌕', '30 gece', S.best >= 30], ['🏅', 'İlk madalya', medals >= 1], ['🎖️', '10 madalya', nMed >= 10], ['👑', '25 madalya', nMed >= 25],
    ['📖', '10 bölüm', nCh >= 10], ['📚', '25 bölüm', nCh >= 25], ['🏛️', '50 bölüm', nCh >= 50], ['🏁', '100 bölüm', nCh >= 100],
    ['👩', '25 tanışma', st.met.size >= 25], ['💃', '60 tanışma', st.met.size >= 60], ['🗂️', 'Bütün türler', st.cats.size >= yolCats().length], ['📸', 'İlk fotoğraf', got.length >= 1], ['📱', '5 fotoğraf', got.length >= 5],
    ['🎭', 'İlk tema ustalığı', tMax >= 1], ['🥇', 'Altın tema', tMax >= 3], ['🚪', 'Kapı karakteri', !!dTop && dTop[1] >= 3], ...YOL_LV.slice(1).map(([v, n]) => ['⭐', n, m >= v])];
  const kol = () => `<h2 class="sec-title">📱 Gelen fotoğraflar <small class="meta">${got.length}${frames[1] ? ` · albümlerde ${frames[0]}/${frames[1]} kare açık` : ''}</small></h2>
    ${got.length ? `<div class="yol-photos">${got.map((r, k) => `<div class="yp" data-ph="${k}">${phPanel(r.p, r.x, k, true)}<small>${esc(r.p.name)}</small></div>`).join('')}</div>` : '<p class="meta">Videolarda sana gönderilen fotoğraflar burada birikir. 📱 işaretli görevleri izle.</p>'}
    <h2 class="sec-title">🎭 Tema ustalığı <small class="meta">${TR.filter(v => v[1].k).length}/${TR.length}</small></h2>
    <div class="tm-grid">${TR.sort((a, b) => b[1].n - a[1].n).map(([t, r]) => `<a class="tm${r.k ? ' ok' : ''}" href="#/t/${encodeURIComponent(t.id)}" style="--cc:${esc(t.color)}"><b>${t.icon} ${esc(t.name)}</b><span>${r.medal ? r.medal[1] : '○'}</span><div class="yh-bar"><i style="width:${r.pct}%"></i></div><small>${r.text}</small></a>`).join('')}</div>
    <h2 class="sec-title">🎨 Görünümler <small class="meta">${Object.keys(THEMES).length}</small></h2>
    <div class="yol-themes">${Object.entries(THEMES).map(([k, [ic, n, pv]]) => { const on = document.documentElement.dataset.theme === k;
      return `<button class="yth${on ? ' on' : ''}" data-yth="${k}" style="--pv:${pv}"><i></i><b>${ic} ${esc(n)}</b>${on ? '<small>✓ kullanılıyor</small>' : '<small>dokun, giy</small>'}</button>`; }).join('')}</div>
    <h2 class="sec-title">🏆 Rozetler <small class="meta">${BADGES.filter(b => b[2]).length}/${BADGES.length}</small></h2>
    <div class="yol-badges">${BADGES.map(([ic, n, ok]) => `<span class="yb${ok ? ' ok' : ''}"><i>${ok ? ic : '🔒'}</i><small>${esc(n)}</small></span>`).join('')}</div>
    ${yolAlbum(st)}`;
  // 📈 gidişat: son 7 gece, toplamlar, harita
  const RL = LS.get('rlog', {}), DAY = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  const nights = k => nightOf(Date.now() - k * 864e5), wk = [6, 5, 4, 3, 2, 1, 0].map(k => ({ k: nights(k), v: RL[nights(k)] || 0 }));
  const sumW = wk.reduce((a, d) => a + d.v, 0), sumP = [13, 12, 11, 10, 9, 8, 7].reduce((a, k) => a + (RL[nights(k)] || 0), 0), mx = Math.max(10, ...wk.map(d => d.v));
  const yRead = [...st.placed].filter(id => isRead(p, id)).length;
  const gid = () => `<h2 class="sec-title">📈 Son 7 gece <small class="meta">bu hafta ${sumW} dk${sumP ? ` · geçen hafta ${sumP} dk ${sumW >= sumP ? '↑' : '↓'}` : ''}</small></h2>
    <div class="yol-week">${wk.map((d, i) => `<div class="yw${i === 6 ? ' now' : ''}"><small>${d.v || ''}</small><i style="height:${Math.round(d.v / mx * 100)}%"></i><b>${i === 6 ? 'Bu gece' : DAY[new Date(d.k + 'T12:00').getDay()]}</b></div>`).join('')}</div>
    <div class="yol-stats"><div><b>${yRead}</b><small>izlenen video</small></div><div><b>${Y.done.length}</b><small>biten bölüm</small></div><div><b>${S.best}</b><small>en iyi seri</small></div><div><b>${got.length}</b><small>gelen foto</small></div></div>
    ${Object.keys(DN).length ? `<div class="night-strip"><span class="meta">Kapı tercihlerin:</span>${DN.hook ? `<span>🪝 ${DN.hook}</span>` : ''}${DN.new ? `<span>🎲 ${DN.new}</span>` : ''}${DN.reply ? `<span>🔑 ${DN.reply}</span>` : ''}${DN.theme ? `<span>🎭 ${DN.theme}</span>` : ''}</div>` : ''}
    ${yolSeasons(Y, p, true)}`;
  const bindYol = () => {
    view.querySelectorAll('[data-yt]').forEach(b => b.onclick = () => { LS.set('yolTab', b.dataset.yt); yolView(); });
    view.querySelectorAll('[data-ph]').forEach(el => el.onclick = () => phOpen(got.map(r => ({ p: r.p, x: r.x })), +el.dataset.ph));
    view.querySelectorAll('[data-yth]').forEach(el => el.onclick = () => {
      const k = el.dataset.yth;
      LS.set('themeAuto', false); LS.set('theme', k); applyTheme(k); toast(`${THEMES[k][0]} ${THEMES[k][1]} giyildi`); yolView();
    });
  };
  if (!c) { view.innerHTML = head + emptyBox('🏁', 'Yolculuk tamamlandı: bütün videolar bölümlere girdi. Yeni video eklenince yeni bölümler açılır.') + yolSeasons(Y, p, true) + kol(); bindYol(); if (allStories().some(s => !st.used.has(s.id))) { yolIntake(Y); Y.cur = yolMake(Y); yolSet(Y); if (Y.cur) yolView(); } return; }
  if (tab !== 'bolum') { view.innerHTML = head + (tab === 'kol' ? kol() : gid()); bindHookPre(view); bindYol(); scrollTo(0, 0); return; }
  const tasks = c.tasks.map((t, i) => ({ t, i, s: byId(t.id) })).filter(x => x.s);
  const allDone = tasks.every(({ t, i }) => yolDone(c, t, i, p));
  const intro = t => {
    const cards = [];
    if (t.unlock && !Y.acks.includes('c:' + t.unlock)) { const k = catOf(t.unlock); cards.push(`<div class="yol-intro" style="--cc:${catColor(k.id)}"><small>🆕 Yeni tür açıldı</small><b>${k.icon} ${esc(k.name)}</b>${k.desc ? `<p>${esc(k.desc)}</p>` : ''}</div>`); }
    (t.meet || []).filter(x => !Y.acks.includes('p:' + x)).map(byPid).filter(Boolean).forEach(q => cards.push(`<div class="yol-intro">${avatar(q)}<small>👩 Tanışma</small><b>${esc(q.name)}${q.age ? ', ' + q.age : ''}</b>${q.rels[0] ? `<div class="meta">${esc(q.rels[0])}</div>` : ''}${traitChips(q)}${q.look ? `<p>👁️ ${esc(q.look)}</p>` : ''}${q.voice ? `<p>🗣️ ${esc(q.voice)}</p>` : ''}</div>`));
    return cards.join('');
  };
  const row = ({ t, i, s }) => {
    const dn = yolDone(c, t, i, p), [ic, lb] = YOL_T[t.type], hid = t.type === 'surpriz' && !dn && !Y.acks.includes('s:' + t.id);
    const pr = p[s.id] || 0, cc = catOf(s.category);
    return `<div class="yol-task${dn ? ' done' : ''}" style="--cc:${catColor(s.category)}" data-i="${i}"><span class="vthumb${hid ? ' hid' : ''}">${hid ? '❓' : coverArt(s)}${hid ? '' : `<span class="wdur">▶ ${mins(s)} dk</span>`}${pr && !dn ? `<i style="width:${Math.round(pr * 100)}%"></i>` : ''}</span><div class="yt-main">
      <div class="yt-head"><span class="yt-type">${ic} ${lb}</span>${dn ? `<span class="yt-ok">${c.skip === i ? '⏭ atlandı' : isRead(p, s.id) ? '✓ izlendi' : ''}</span>` : pr ? `<span class="yt-ok">%${Math.round(pr * 100)}</span>` : ''}</div>
      <b class="yt-title">${hid ? '❓❓❓' : esc(s.title)}</b>
      <div class="meta">${hid ? 'Açınca belli olacak' : `${cc.icon} ${esc(cc.name)} · ${mins(s)} dk${storyPhotos(s).length ? ' · 📱 fotoğraf var' : ''}${isNewS(s) && !dn ? ' · <span class="nb">🆕 yeni geldi</span>' : ''}`}</div>
      ${dn ? '' : `<div class="actions"><button class="btn primary" data-go="${i}">${intro(t) ? '👋 Tanış ve izle' : pr ? '▶ Devam et' : '▶ İzle'}</button>${c.skip == null ? `<button class="btn ghost" data-skip="${i}">⏭ Atla</button>` : ''}</div>`}
      </div><div class="yt-intro"></div></div>`;
  };
  const D = c.quizOk ? yolDoors(Y, c) : null;
  const door = (k, inner, ok = true, cls = '') => `<button class="door${cls}" data-door="${k}"${ok ? '' : ' disabled'}>${inner}</button>`;
  const ended = c.quizOk ? `<div class="hookbox yol-end"><small>🎬 Bölüm ${c.n} bitti · ${esc(c.title)}</small>
      <p>${c.medal ? '🏅 Ek hedefi tamamladın: madalya kazandın!' : 'Ek hedef bu sefer kaçtı; madalya yok.'}</p>
      <p><b>Bölüm ${c.n + 1} nereden başlasın?</b></p>
      <div class="yol-doors">
        ${door('hook', `<small>🪝 Kancayı takip et</small>${D.hook ? `${avatar(D.hook.q || { name: '?' })}<b>${esc(D.hook.q?.name || byId(D.hook.id).title)}</b>` : `<b>${c.teaser ? esc(c.teaser.who || 'Kanca') : 'Açık kanca yok'}</b>`}${c.teaser ? `<p>“${esc(c.teaser.text)}”</p>` : ''}${!D.hook && c.teaser ? `<span class="meta">${c.teaser.none ? 'Devamı henüz yazılmadı' : 'Devamı zaten yolda'}</span>` : ''}`, !!D.hook)}
        ${door('new', `<small>🎲 Yeni bir yüz</small>${D.new ? `<span class="ava door-blur" style="--h:${hue(D.new.q.name)}">?</span><b>${catOf(byId(D.new.id).category).icon} ${esc(catOf(byId(D.new.id).category).name)}</b><p>${esc(D.new.q.rels[0] || 'Henüz tanışmadın')}</p>${isNewS(byId(D.new.id)) ? '<span class="nb">🆕 yeni geldi</span>' : ''}` : '<b>Tanışmadığın kimse kalmadı</b>'}`, !!D.new)}
        ${D.theme ? door('theme', `<small>🎭 Temaya dal</small><span class="door-ic" style="--cc:${esc(D.theme.t.color)}">${D.theme.t.icon}</span><b>${esc(D.theme.t.name)}</b><p>Dört videonun dördü de bu temadan</p>`) : ''}
        ${D.reply ? door('reply', `<small>🔑 Ona cevap yaz</small>${avatar(D.reply.q)}<b>${esc(D.reply.q.name)}</b><p>📱 Sana bir fotoğraf gönderdi. Cevabın bekleniyor.</p>`, true, ' secret') : ''}
      </div>
      ${c.teaser?.none ? `<div class="actions"><span class="meta">🪝 “${esc(c.teaser.text)}” kancasının devamı henüz yazılmadı.</span>${hookWrite(byId(c.teaser.from), hookOf(byId(c.teaser.from)), '💡 Yazdır')}</div>` : ''}
      <div class="actions"><button class="btn ghost" id="yol-next">▶ Fark etmez, Bölüm ${c.n + 1}'e geç</button></div></div>` : '';
  const dNote = dTop && dTop[1] >= 3 && Object.values(DN).filter(v => v === dTop[1]).length === 1
    ? { hook: `Sen hep kancayı takip ediyorsun 🪝 ×${dTop[1]}`, new: `Sen hep yeni yüzlere açılıyorsun 🎲 ×${dTop[1]}`, reply: `Hiçbir mesajı cevapsız bırakmıyorsun 🔑 ×${dTop[1]}`, theme: `Sen hep bir temaya dalıyorsun 🎭 ×${dTop[1]}` }[dTop[0]] : '';
  const B = YOL_BONUS[c.bonus], bOk = B && B[2](c) && (c.bonus !== 'noskip' || allDone);
  const nx0 = tasks.find(({ t, i }) => !yolDone(c, t, i, p)), nxHid = nx0 && nx0.t.type === 'surpriz' && !Y.acks.includes('s:' + nx0.t.id);
  const seg = `<div class="yol-seg">${tasks.map(({ t, i, s }) => `<i class="${yolDone(c, t, i, p) ? 'ok' : nx0?.i === i ? 'now' : ''}" style="--cc:${catColor(s.category)}" title="${esc(YOL_T[t.type][1])}"></i>`).join('')}</div>`;
  const nextBox = nx0 ? `<div class="yol-next" style="--cc:${catColor(nx0.s.category)}"><div class="cover">${nxHid ? '' : coverArt(nx0.s)}</div>
      <div class="yn-txt"><small>▶ Sıradaki görev · ${YOL_T[nx0.t.type].join(' ')}</small><b>${nxHid ? '❓❓❓' : esc(nx0.s.title)}</b><span class="meta">⏱ ${mins(nx0.s)} dk${p[nx0.s.id] ? ` · %${Math.round(p[nx0.s.id] * 100)} izlendi` : ''}${storyPhotos(nx0.s).length && !nxHid ? ' · 📱' : ''}</span></div>
      <button class="btn primary" data-jump="${nx0.i}">${p[nx0.s.id] ? '▶ Devam' : '▶ İzle'}</button></div>` : '';
  const art = tasks.find(x => x !== nx0 || !nxHid)?.s;
  view.innerHTML = head + yolSeasons(Y, p) + `<div class="yol-chap" id="yol-chap"><div class="yc-art">${art ? coverArt(art) : ''}</div>
      <small>${yolEp(c.n)} · ${tasks.filter(({ t, i }) => yolDone(c, t, i, p)).length}/${tasks.length} video izlendi · ${tasks.reduce((a, x) => a + mins(x.s), 0)} dk</small>
      <h2>${esc(c.title)}</h2>
      ${nx0 ? `<div class="actions"><button class="btn primary" id="yol-play">${tasks.some(({ s }) => p[s.id] > 0) ? '▶ Bölüme devam et' : '▶ Bölümü oynat'}</button></div>` : ''}${seg}
      ${msg ? `<p class="meta pre-note">${msg}</p>` : ''}
      ${dNote ? `<p class="meta yol-trait">${esc(dNote)}</p>` : ''}
      <div class="yol-mission"><b>🎯 Misyon</b><p class="ym-open">${esc(c.mission.open)}</p><ul>${c.mission.lines.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      ${B ? `<div class="yol-bonus${bOk ? ' ok' : ''}">🏅 Ek hedef: ${B[0]} ${esc(B[1])} <b>${bOk ? '✓' : '…'}</b></div>` : ''}
    </div>
    <div class="yol-tasks">${tasks.map(row).join('')}</div>
    ${allDone && !c.quizOk ? '<div id="yol-quiz"></div>' : ended}${yolQueue(Y, p)}`;
  bindHookPre(view); bindYol();
  view.querySelectorAll('[data-jump]').forEach(b => b.onclick = () => {
    const r = view.querySelector(`.yol-task[data-i="${b.dataset.jump}"]`), g = r?.querySelector('[data-go]');
    if (g) { g.click(); r.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  });
  // bütün bölüm oynatma listesi olarak; tanışma ve sürpriz kapıları açılmış sayılır
  if ($('#yol-play')) $('#yol-play').onclick = () => {
    const Z = yolGet();
    Z.acks = [...new Set([...Z.acks, ...c.tasks.flatMap(t => [...(t.unlock ? ['c:' + t.unlock] : []), ...(t.meet || []).map(x => 'p:' + x), 's:' + t.id])])];
    yolSet(Z);
    const ids = c.tasks.map(t => t.id).filter(byId), first = nx0.s.id;
    LS.set('pl', { n: `Bölüm ${c.n} · ${c.title}`, ids }); location.hash = '#/s/' + encodeURIComponent(first);
  };
  const ec = view.querySelector('[data-epcur]');
  if (ec) { ec.parentNode.scrollLeft = ec.offsetLeft - ec.parentNode.offsetLeft - 40; ec.onclick = () => $('#yol-chap').scrollIntoView({ behavior: 'smooth' }); }
  view.querySelectorAll('[data-go]').forEach(b => b.onclick = () => {
    const { t, s } = tasks.find(x => x.i === +b.dataset.go), box = b.closest('.yol-task').querySelector('.yt-intro'), h = intro(t);
    const go = () => {
      const Z = yolGet();
      Z.acks = [...new Set([...Z.acks, ...(t.unlock ? ['c:' + t.unlock] : []), ...(t.meet || []).map(x => 'p:' + x), 's:' + t.id])];
      yolSet(Z); location.hash = '#/s/' + encodeURIComponent(s.id);
    };
    if (!h) return go();
    box.innerHTML = h + '<div class="actions"><button class="btn primary">✓ Tanıştım, videoya geç →</button></div>';
    box.querySelector('button').onclick = go;
    b.closest('.actions').remove();
  });
  view.querySelectorAll('[data-skip]').forEach(b => b.onclick = () => {
    if (!confirm('Bu görev atlansın mı? Her bölümde yalnızca bir atlama hakkın var.')) return;
    const Z = yolGet(); Z.cur.skip = +b.dataset.skip; yolSet(Z); yolView();
  });
  const nx = $('#yol-next');
  const nextCh = k => {
    const Z = yolGet();
    if (k && D?.[k]) { Z.cur.door = { k, id: D[k].id }; Z.doorsN = { ...(Z.doorsN || {}), [k]: ((Z.doorsN || {})[k] || 0) + 1 }; }
    Z.done.push(Z.cur); Z.cur = null; yolIntake(Z); Z.cur = yolMake(Z); yolSet(Z);
    yolView(Z.cur ? `Bölüm ${Z.cur.n} açıldı.${k ? ' ' + { hook: '🪝 Kancanın peşindesin.', new: '🎲 Yeni bir yüz seni bekliyor.', reply: '🔑 Cevabın ilk görevde.', theme: '🎭 Bölüm baştan sona bu temadan.' }[k] : ''}` : ''); scrollTo(0, 0);
  };
  if (nx) nx.onclick = () => nextCh('');
  view.querySelectorAll('[data-door]').forEach(b => b.onclick = () => nextCh(b.dataset.door));
  if (allDone && !c.quizOk) {
    const el = $('#yol-quiz');
    el.className = 'rl yq-page'; yolAsk(el, () => yolView());
  }
  if (!msg) scrollTo(0, 0);
}
function yolAlbum(st) {
  const p = progress(), pp = [...people()].filter(q => q.stories.length).sort((a, b) => st.met.has(b.id) - st.met.has(a.id) || b.stories.length - a.stories.length);
  const lvl = q => { const r = q.stories.filter(s => isRead(p, s.id)).length; return r === q.stories.length && r ? '💎 sırdaş' : r >= 3 ? '💗 yakın' : '🤝 tanıştın'; };
  return `<h2 class="sec-title">👩 Karakter albümü <small class="meta">${st.met.size}/${pp.length}</small></h2>
    <div class="yol-album">${pp.filter(q => st.met.has(q.id)).map(q => `<a class="ya" href="#/p/${encodeURIComponent(q.id)}">${avatar(q)}<b>${esc(q.name)}</b><small>${lvl(q)}</small></a>`).join('')}
      ${pp.length > st.met.size ? `<span class="ya sil"><span class="ava">?</span><b>+${pp.length - st.met.size}</b><small>🔒 tanışılmadı</small></span>` : ''}</div>
    <h2 class="sec-title">🗂️ Tür koleksiyonu <small class="meta">${st.cats.size}/${yolCats().length}</small></h2>
    <div class="catstrip">${yolCats().map(k => st.cats.has(k.id) ? `<span class="chip on cc" style="--cc:${catColor(k.id)}">${k.icon} ${esc(k.name)}</span>` : '<span class="chip yl">🔒 ???</span>').join('')}</div>`;
}
