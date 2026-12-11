# CarmenHub — Hikaye Yazım Kuralları

## Biçim
- Birinci şahıs ("ben") anlatım.
- `title`: `<emoji> <Başlık> · Ad, yaş` (örn. `🫙 Hiç Çıkma · Ilgın, 32`; iki kadın: `· Defne, 26 ve Lara, 28`). Ad ve yaş metindeki `👩` satırıyla aynı olmalı.
- Başlık satırı: `👩 Ad, yaş · <ilişki>` (komşu, sınıf arkadaşı, sevgilimin arkadaşı, annemin arkadaşı…).
- Ardından ayrıntılı beden tarifi paragrafı.
- Beden tarifinde beden durumuna göre betimelemeler kullan ( örn. Her adımında kalçasıyla gögsü sallanıyordu. )
- Sonra `— — —` ayracı ve sahne.

## Kategoriler
Carmen olay kategorilerinden türetildi. Mekanlar (asansör, plaj, ofis…) kategori değil etikettir. Yeni kategori eklenirse Carmen `js/app/mag-station.js` → `HUB_CATS`'e de ekle.

| id | Kategori | Kapsam (Carmen karşılığı) |
|---|---|---|
| `deephug` | 🫂 Sarılma | Hug Sex/Rubbing/After, Squeeze, Arkadan Sarılma |
| `surtme` | 🔥 Sürtme & Okşama | Outercourse, Limb Rubbing, Hair Wrap |
| `olay` | 🎭 Sevişme | Forward, Backward, Deep Sex, Position Mix, Stroke Styles |
| `romantik` | 💜 Romantik | Back Together, yavaş/duygusal sahneler |
| `parti` | 🎉 Parti & Bar | Bar, Drinks, Rooftop, Belly Dance |
| `sohbet` | 💬 Mesajlaşma | `messages` formatındaki hikayeler |
| `korunma` | 🎾 Prezervatif | Protection |
| `icerde` | 🫙 İçeride | Filled, Soft Inside, Clench Inside, Inside After |
| `onsevisme` | 💋 Ön sevişme | Foreplay, Licking, Eat, Oral & Tit Mix |
| `masaj` | 💆 Masaj & Bakım | Massage, Massage Salon, Treatment, Sauna |
| `yasak` | 🐍 Yasak ilişki | Affair, Affair Story, Bull |
| `hamilelik` | 🤰 Hamilelik & Süt | Pregnancy, Lactation, Milky, Nurturing |
| `hakimiyet` | 👑 Hakimiyet | Femdom, BDSM, Kırbaç, Hand Spank |
| `fetis` | 🖤 Fetiş | Fetish, Foot, Lingerie, Toys/Plug |
| `riskli` | 🛗 Riskli mekan | Car, Elevator, Office, Cinema, Beach (yakalanma riski) |
| `gunluk` | ☕ Gündelik | Daily Life, Kitchen, Shower, Laundry |

Kullanılmaz: Family Ties (akraba), Sleep (rıza belirsiz), Lesbian (birinci şahıs erkek anlatıcıya uymaz).
Bir hikaye birden çok kategoriye uyuyorsa ana temayı seç; diğerleri etiket olur.

## Üslup
- Dokunmadan önce gerilim kur.
- Kadın istekli ve inisiyatif alan taraf.
- Doruk anını betimleyerek uzun anlat.
- pozisyon durumlarını uzun anlat.
- Kadın onun boşalma ihtiyacını sezer ve sözle teşvik eder ("rahatla canım, bırak, içime, çekinme").
- Kadınlar, özellikle dominant olanlar, içine aldıklarında kendilerini kasıp onu daha da sıkıştırır; bu sıkıştırma zevki ve boşalma isteğini artırır, anlatıcı bunu hisseder ve tarif eder.

## Boşalma tasvirleri
- **İçine (vajinal) boşalma:** Her atımda içinin dolduğu anlatılır; sıcaklığın yayılması, içinin ıslanıp kayganlaşması, dolgunluk hissi. Ardından taşma: ya damla damla (dudaklarından süzülüp uyluğunun iç yüzüne inen ince bir çizgi) ya da çıkınca birden gelen bir akış. Hangisi olduğu açıkça yazılır.
- **Anal boşalma:** Aynı şekilde bağırsağının dolması (derinde sıcaklık, dolgunluk, kadının bunu hissedip söylemesi) ve çıkınca taşması: damla damla ya da birden akarak.
- **Hamilelik isteği varsa:** Boşalmanın ardından spermin rahim ağzından içeri ilerleyişi ve yumurtaya girişi kısa, şiirsel bir paragrafla anlatılır.
- **Sürtme olaylarında:** Kıyafetli, arkadan ya da tayt arasında sürterken boşalma ayrıntılı anlatılır; döl kumaşın üstüne yapış yapış atar, kalın beyaz izler bırakır, sonra yavaşça aşağı süzülür (taytın dikişinden kalçanın altına, eteğin kıvrımından uyluğa). Kumaşın ıslanıp koyulaşması ve kadının bunu hissetmesi de yazılır.
- Sevilen temalar: prezervatif senaryoları (doldurma, zorlanıp çıkarma, dışarı çekme / onun onayıyla çekememe), orgazm sonrası hassasiyet + sürtünmeye devam, sert kalma, ikincisinin daha yoğun olması, edging → yoğun boşalma.
- Korunmasız sahnelere kısa bir hap / test / eczane satırı eklenir. 

## Veri formatı (`stories.json`)
```json
{ "stories": [ { "id": "", "title": "", "category": "", "characters": [], "tags": [],
  "summary": "", "date": "", "text": "" } ] }
```
`text` yerine sohbet hikayelerinde `messages: [{ "from", "me", "text" }]` kullanılabilir.

### `id`
- Format: `<kategori>-<ad>-<sıra>`, küçük harf, Türkçe karakter yok, tire ile: `romantik-elif-01`, `olay-irina-02`.
- `<sıra>` aynı kategori + ad için 01'den artar.
- Carmen'den gelen eski `carmen-*` id'leri değiştirilmez (okundu/beğeni kayıtları id'ye bağlı).

### `date`
- `YYYY-MM-DD` (örn. `2026-12-11`).

### `summary`
- Tek cümle, en fazla 120 karakter.

### `tags`
- Sadece aşağıdaki sözlükten seç; yeni etiket gerekiyorsa önce buraya ekle.
- Hikaye başına 3–8 etiket. Büyük harfle başlar, Türkçe yazılır.
- deephug'da Carmen sarılma adları (İngilizce: `Koala Hug Sex`, `Slow Dance Hug`…) olduğu gibi kalabilir.

## Etiket sözlüğü
Sağdaki → kullanılmaz, soldaki kullanılır.

**İlişki:** Komşu, Alt kat komşusu, Tatil komşusu, Sınıf arkadaşı, İş arkadaşı, Ev arkadaşı, Sevgilim, Sevgilimin arkadaşı, Eski sevgili, Arkadaşımın eskisi, Arkadaşımın kardeşi, Kardeşimin arkadaşı, Annemin arkadaşı, Patronum, Takım lideri, Proje müdürü, Satış müdürü, Genel müdür yardımcısı, Özel öğretmen, Rusça hocam, Yoga hocası, Pilates eğitmeni, Fizyoterapist, Kuaför, Barista, Nedime, Düğün misafiri, Evli

**Ortam:** Ofis, Toplantı odası, Arşiv odası, Ofis koltuğu, Asansör, Araba, Plaj, Çatı terası, Banyo, Duş, Mutfak, Tezgâhta, Masa, Ayna, Cam önü, Soyunma kabini, Tek yatak, İş gezisi, Ev partisi, Parti, Yılbaşı partisi, Evde ders, Telefonda

**Durum:** Gizli, Saklanma (← Dolaba saklanma), Yakalanma riski, İlk buluşma, Güven konuşması, Masaj, Dans, Battaniye, Islak, Buğulu camlar, Romantik

**Pozisyon:** Misyoner, Misyoner sarılma, Arkadan (← Doggy), Kaşık, Kucakta, Koala, Ayakta, Üstte, Yüzüstü, Göğüs göğüse, Arkadan sarılma, Sıkı sarılma, Kilitli kollar

**Dokunuş:** Öpüşme (← Dudaktan öpüşme), Boyun öpme, Meme emme, Meme okşama, Meme sıkma, Meme arası, Bacak arası (← Uyluk arası), Kalça arası, Tayt arası, Sürtme (← Sürtünme), Kalçaya sürtme, Kıyafetli sürtme (← Kumaş üstünden), Yağ, Oral, Anal, İki delik, Daha derine, Yavaş, Ritim (← Sallanma), Titreşim

**Prezervatif:** Prezervatif, Prezervatifi doldurma, Prezervatifte zorlanma, Ertesi gün hapı

**Bitiş:** İçeride, İçeride rahatlama, İçeride tekrar, Taşma, Dışarıda zorlanma, Son anda çekme, Çekememe, Üstüne boşalma, Sırta boşalma, Döl ile sürtme, Yoğun döl, Kenarda tutma, Rahatla (← Rahatlatma), Odaklanma

**Sonrası:** Hassasiyet, Yumuşamadan devam, Çoklu boşalma, İkinci tur, İkili

**Giyim:** Dantel sütyen, Mini etek, Kalem etek, Gömlek, Tayt, Tayt yırtma, Çorap, Külotlu çorap, Jartiyerli çorap, Payetli elbise, Kadife elbise

**Görünüş:** Sarışın, Balık etli, Olgun, Rus, Ukraynalı, Fransız

**Hamilelik:** Hamile, Süt

**İlişki (ek):** Fransızca hocam, İngilizce hocam

**Tema (ek):** Hamilelik isteği

## Senkron (Carmen'e aktarım)
1. Hikayeyi `Desktop\CarmenHub\stories.json`'a ekle (kaynak burası).
2. Carmen'de `tools/build-hub.ps1` çalıştır → `js/data/hub.js` yeniden üretilir.
3. Çıktıyı `stories/carmenhub-hepsi.json`'a kopyala.
4. İki uygulamanın `sw.js` sürümünü de artır.
