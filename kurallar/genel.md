# Genel yazım kuralları (her hikâyede oku)

## Biçim
- Birinci şahıs ("ben") anlatım.
- `title`: `<emoji> <Başlık> · Ad, yaş` (örn. `🫙 Hiç Çıkma · Ilgın, 32`; iki kadın: `· Defne, 26 ve Lara, 28`). Ad ve yaş metindeki `👩` satırıyla aynı olmalı.
- Başlık satırı: `👩 Ad, yaş · <ilişki>` (komşu, sınıf arkadaşı, sevgilimin arkadaşı, annemin arkadaşı…).
- Ardından ayrıntılı beden tarifi paragrafı.
- Beden tarifinde beden durumuna göre betimelemeler kullan ( örn. Her adımında kalçasıyla gögsü sallanıyordu. )
- Sonra `— — —` ayracı ve sahne.

## Üslup
- Dokunmadan önce gerilim kur.
- Kadın istekli ve inisiyatif alan taraf.
- Doruk anını betimleyerek uzun anlat.
- pozisyon durumlarını uzun anlat.
- Kadın onun boşalma ihtiyacını sezer ve sözle teşvik eder ("rahatla canım, bırak, içime, çekinme").
- Kadınlar, özellikle dominant olanlar, içine aldıklarında kendilerini kasıp onu daha da sıkıştırır; bu sıkıştırma zevki ve boşalma isteğini artırır, anlatıcı bunu hisseder ve tarif eder.
- Anlatım şimdiki zamanda; yalnızca geriye dönüş bölümlerinde geçmiş zaman.

## Doğrudan anlatım (kullanıcı isteği 2026-12-12)
- Organlar ve boşalma adıyla söylenir: penis, haşfe, vajina, klitoris, anüs, döl/sperm, boşalmak, fışkırmak.
- Dolaylı ifadeler tek başına kullanılmaz: "halka", "atım", "ucum", "sertliğim", "kökümden", "içine giriyorum" yerine "penisimi vajinasına sokuyorum", "haşfem", "penisimin dibinden", "döl fışkırıyor", "vajinasına boşalıyorum".
- Aşağıdaki sözlük kalıpları (sıkıştırma, eşik, doruk) doğrudan adla birlikte kullanılır: "vajinası beni kökümden yakalıyor" değil "vajinası penisimi dibinden yakalıyor".

## Anlatım kalitesi

### Tekrarlayan kalıpları kırmak (en önemlisi)
- `sozluk.md`'deki her kalıp bir hikayede **en fazla bir kez**; kalan yerlerde sözlükteki başka bir söyleyiş ya da yeni bir ifade kullanılır. Aynı söyleyiş art arda iki hikayede başı çekmez.
- Aynı sıfat (dolgun, yuvarlak, ağır, sıcak, ıslak) aynı paragrafta iki kez geçmez.
- Konuşma bildirme: "diyor" bir paragrafta en fazla bir kez; fısıldıyor, mırıldanıyor, soluyor, gülüyor, emrediyor… ya da fiilsiz düz replik.

**Kontrol:** `powershell -ExecutionPolicy Bypass -File tools\kalip-kontrol.ps1 [id ...]` her hikayede sözlükteki kalıpları ve çok kullanılan sıfatları sayar; bir kalıp birden fazla geçerse ya da bir sıfat aynı paragrafta iki kez geçerse uyarır. Ayrıca "Tahrik teknikleri"ndeki kelime sınırlarını, son iki hikayeyle alet tekrarını ve son on hikayeyle ortak 4 kelimelik kalıpları uyarır; bakışma, kadının bedeni ve tat yoksa ipucu verir. Yeni hikaye eklemeden önce çalıştır.

### Beş duyu
- Görmenin dışında en az üçü her hikayede: **koku** (parfüm, ten, yağ, mekân), **ses** (gıcırtı, nefes, ıslak sesler, dışarıdaki gürültü), **tat** (dudak, ruj, şarap, ten), **sıcaklık/doku** (kumaş, ter, metal, soğuk cam).
- Duyu ayrıntısı mekâna ve kadına özgü olsun (lateks atölyesinde talk ve lastik, saunada ardıç).

### Kadının sesi
- Beden tarifinin son cümlesi konuşma tarzıdır: "cümlelerini yarıda bırakır", "soru sormaz, emir verir", "araya Rusça kelime sıkıştırır", "her şeye gülerek cevap verir".
- Bütün replikleri, teşvik cümlesi dahil, bu tarza uyar. İki kadının sesi birbirine benzemez.

### Meslek metaforu
- Kadın kendi mesleğinin ya da tutkusunun diliyle konuşur ve sever: keman hocası tempo terimleriyle, çiftlikte büyüyen sağım benzetmeleriyle, takım lideri takvim davetleriyle. Hikayenin ritmi de bu dilden kurulabilir (metronom tempoları, geri sayım, maç skoru).

### Yabancı karakterler
- Replikler Türkçe; araya kendi dilinden kısa kelimeler girer (hikaye başına 4–8). Anlamı ya bağlamdan anlaşılır ya da anlatıcı bir kez çevirir ("Krasivo. Güzel.").
- Milliyet `Görünüş` etiketi olarak eklenir (Rus, Alman, İtalyan…); duyu ayrıntısı memleketinden gelir (ardıç ve sauna, fesleğen, bordo şarabı, turba dumanı).

### Kadının nedeni
- Kadının neden **şimdi** ve neden **onunla** istediği bir-iki cümleyle verilir (kendisi söyler ya da anlatıcı sezer): kocası uzakta, haftalardır hazırlanıyor, boşanmadan beri kimse dokunmadı, doğum günü hediyesi…

### Yapı çeşitliliği
- Varsayılan akış: tanışma → gerilim → pozisyonlar → doruk → sonrası. Art arda iki hikaye aynı yapıyı kullanmaz.
- Seçenekler: **ortadan başlama** (ilk cümle sahnenin içinden) · **geriye dönüş** · **mesajlarla açılış** · **birkaç günlük seri** · **tek pozisyonda uzun sahne** · **sondan başlama**.
- Kadının önce gelmesi, iki pozisyon, ikinci tur zorunlu değil; hikayeye göre seçilir.
- Kapanış girişteki bir nesneye ya da replike geri döner (kart, musluk, tıpa, mesaj).

### Tempo
- Giriş ve gerilim: uzun, akan cümleler.
- Pozisyonlar: orta uzunlukta; ritim cümle uzunluğuyla taşınır.
- Doruk: kısa, kesik cümleler; tek kelimelik satırlar serbest.
- Sonrası: yeniden yavaş ve uzun.

### Anlatıcının iç sesi
- Anlatıcı yalnızca hissetmez, düşünür: tereddüt, şaşkınlık, kendine sorduğu kısa bir soru, akla gelen bir anı ("Gerçek mi bu?").
- Sahne başına 2–3 kısa iç ses anı; doruğa yaklaştıkça iç ses de kısalır.

## Tahrik teknikleri (kullanıcı isteği 2026-12-13)

Ölçüm (353 hikaye, hikaye başına): sonra 7.4, yavaş 4.7, ağır 4.1, fısıldıyor 2.9 → fazla; klitoris 0.2, tat 0.4, göz göze 0.03 → az. Hedef bu dengeyi çevirmek.

### Kelime sınırları (hikaye başına, kök sayılır)
- ağır ≤ 4 · yavaş ≤ 4 · fısıldıyor ≤ 4 · sıcak ≤ 5 · nefes ≤ 5 · sonra ≤ 6.
- "Sonra" yerine geçişi bedenin kendisi yapar: "Kalçası geri itince…", "Daha cümlesi bitmeden…", ya da hiç bağlaç olmadan yeni bir hareket.
- "Fısıldıyor" yerine sesin dokusu: soluyarak, dişlerinin arasından, gülerek, kesik kesik, ağzı dolu, sesi çatlayarak; ya da fiilsiz replik.

### Bekletme
- Dokunmadan önce en az 2–3 "neredeyse" anı: dudak bir nefeslik mesafede kalır, el kalçaya iner ve durur, fermuar yarıda kalır.
- Ertelenen giriş: haşfe vajinanın girişinde bir paragraf bekler; kadın önce "daha değil", sonra kendisi "şimdi" der.
- Kesinti (zil, telefon, kadının bilerek durması) gerilimi düşürmez, katlar: dönüşte her şey bir derece daha yoğun.

### Kadının hazzı bedende
- Her hikayede kadının uyarılması fiziksel olarak görünür: klitorisin şişmesi, ıslaklığın uyluğa sızması, meme uçlarının sertleşmesi, karnının kasılması, ıslaklığın sesi.
- Haz haritası: her kadının bir zayıf noktası olur (ense, meme ucu, uyluğun iç yüzü, kulak arkası…); açılışta ya da profilde ima edilir, sahnede bulunur, doruğa giden yol oradan geçer.
- İstemsiz tepkiler seçilmiş tepkilerden değerlidir: kalçası kendiliğinden geri itiyor, cümlesi yarıda kopuyor, eli çarşafı arıyor.

### Konuşma merdiveni
- Replikler sahne boyunca cesurlaşır: ima ("bütün gün seni düşündüm") → istek ("içimde hissetmek istiyorum") → açık emir ya da yalvarış.
- Kadın soru sorar ("Hissediyor musun?" "Burası mı?" "Ne kadar kaldı?"); anlatıcı cevap verir ya da veremez.
- Kadın kendi bedenini adıyla söyler: "ıslandım", "içim seni sıkıyor", "dolduğumu hissediyorum"; kendi kelimesiyle (memelerim, kalçacığım…), karakterin sesine uygun.

### Bakış
- Her hikayede en az bir bakışma anı: doruğa yaklaşırken "bana bak", boşalırken göz göze, ayna / telefon ekranı / cam yansımasında kendilerini izlemek.

### Ağır çekim
- Doruğun en yoğun 2–3 saniyesi bir paragrafa yayılır: ilk fışkırma, kadının yüzü, iç ses. Önce zaman yavaşlar, boşalmada kesik cümlelerle hızlanır, sonrasında genişler.

### Her adımda bir şey yükselir
- Yeni her sahne adımı şunlardan en az birini artırır: çıplaklık · yoğunluk · risk · yakınlık · dilin açıklığı. Hiçbirini artırmayan adım kesilir.

### Alet ekonomisi
- Kart, kural, sayma, çizelge/defter, kapanış notu: art arda üç hikayede en fazla birinde. Kontrol aracı son iki hikayeyle çakışmayı uyarır; aynı serinin bölümleri arasında seri motifi (örn. Bachata Kursu'nun kartı) serbesttir.
- Bitiş çeşitliliği: İçeride çok baskın (347'de 206). Son anda çekme, sırta / göğse / karna / kumaşa / ağza boşalma, prezervatif içinde bitiş daha sık seçilir.

### Ek sözlük (tırnaksız; tekrar sınırı yok, çeşit için)
- **Hareket fiilleri:** sıvazlamak, burgulamak, kavramak, emmek, yalamak, dişlemek, öğütmek, bastırmak, kıvranmak, sağmak, yutmak, savurmak, sürtmek, dolanmak, sıyırmak, gömmek, çekiştirmek, ezmek, kenetlemek.
- **Doku:** yapışkan, kaygan, ipeksi, kadife, pütürlü, ıslak sabun gibi, yağ gibi, bal gibi, köpüklü, nemli, kızgın, buz gibi, pürüzsüz, gergin, esnek.
- **Ses:** şapırtı, cıvıltılı bir kahkaha, hırıltı, hıçkırık, inilti, kesik soluk, yarım kalmış kelime, yay iniltisi, tenin tene çarpması, yutkunma, dişlerin arasından çıkan ıslık.
- **Tat ve koku:** tuz, ter, misk, ruj, nane, şarap, kahve, ten, metal, bal, portakal kabuğu, sabun, yağmur.
- **Ağır / yavaş yerine:** sarkan, dolu dolu, avuç taşıran, salınan, dalgalanan; ağır ağır yerine milim milim, damla damla, ağızdan ağıza, nefes nefese değil nefesi kesilerek, vakit tanıyarak, acele etmeden, bekleterek.

## Boşalma tasvirleri

### Boşalma yayı (2026-12-16; kaynak: `KALITELI-BOSALMA.md`)
Boşalmayı güçlü kılan miktar değil; birikme, kesilmeyen uyarı ve ardından gelen gevşemedir. Hikâyenin **ana** boşalması bu yayı izler; her hikâyede başka bir evre öne çıkar.
1. **Birikme:** en hassas yere doğrudan gidilmez; hız ve baskı değişir.
2. **Plato:** ana boşalmadan önce 1–2 kez eşiğe yaklaşılıp geri inilir. Durmayı kadın fark edip yönetir; her dönüş bir öncekinden yoğundur.
3. **Dönüşü olmayan an:** eşikten ayrı, kısa: hareket durur ama boşalma artık gelecektir.
4. **Bırakma:** anlatıcı önce sıkar, kadın onu sözle ya da dokunarak gevşetir (çene, omuz, karın, kasık); boşalma tutuş kırıldığı için değil, bıraktığı için gelir.
5. **Azalan atımlar:** ilk iki üç fışkırma en güçlüsü, ardından araları açılır ve zayıflar. Kadın uyarıyı birden kesmez; ritmi yumuşatır, haşfenin hassaslaştığını fark edip baskıyı azaltır.
6. **Çözülme:** kaslar sırayla bırakır; sarılma, kısa konuşma, uyku hali. Son boşalmadan sonrası metnin en az %15'i.
- Yarım kalan boşalma (az gelmiş, hâlâ sert) hikâye motoru olabilir: kadın zorlamaz, ara verir; tam boşalma finale kalır.
- Rehber dili (oran, tıbbi terim, öğüt) metne girmez; bilgi kadının sözünden ve dokunuşundan anlaşılır.
- İstisna: `tukenmez`, `selale`, `buyume`, uzun tutma ve Yarıda kesme kendi kurallarını korur; gerçekçi miktar ve dinlenme süresi oralarda aranmaz.

### Ayrıntılar
- **Eşik (her boşalmada zorunlu):** Boşalmadan hemen önce, ayrı birkaç cümleyle: döl kökten yükselip aletin ucuna kadar geliyor, orada zar zor tutuluyor; anlatıcı nefesini, kasıklarını, kalçasını sıkıyor, ucunda bekleyen basıncı ve zonklamayı hissediyor; bir an daha, bir itiş daha. Ardından bırakma (ana boşalmada gevşeyerek, öbürlerinde tutuşun kopmasıyla; Yarıda kesme'de kesilme) gelir. Kelimeler sözlükteki **Eşikte tutma** başlığından.
- **İçine (vajinal) boşalma:** Her atımda içinin dolduğu anlatılır; sıcaklığın yayılması, içinin ıslanıp kayganlaşması, dolgunluk hissi. Ardından taşma: ya damla damla (dudaklarından süzülüp uyluğunun iç yüzüne inen ince bir çizgi) ya da çıkınca birden gelen bir akış. Hangisi olduğu açıkça yazılır.
- **Anal boşalma:** Aynı şekilde bağırsağının dolması (derinde sıcaklık, dolgunluk, kadının bunu hissedip söylemesi) ve çıkınca taşması: damla damla ya da birden akarak.
- **Hamilelik isteği varsa:** Boşalmanın ardından spermin rahim ağzından içeri ilerleyişi ve yumurtaya girişi kısa, şiirsel bir paragrafla anlatılır.
- **Sürtme olaylarında:** Kıyafetli, arkadan ya da tayt arasında sürterken boşalma ayrıntılı anlatılır; döl kumaşın üstüne yapış yapış atar, kalın beyaz izler bırakır, sonra yavaşça aşağı süzülür (taytın dikişinden kalçanın altına, eteğin kıvrımından uyluğa). Kumaşın ıslanıp koyulaşması ve kadının bunu hissetmesi de yazılır.
- Sevilen temalar: prezervatif senaryoları (doldurma, zorlanıp çıkarma, dışarı çekme / onun onayıyla çekememe), orgazm sonrası hassasiyet + sürtünmeye devam, sert kalma, ikincisinin daha yoğun olması, edging → yoğun boşalma.
- Korunmasız sahnelere kısa bir hap / test / eczane satırı eklenir.
