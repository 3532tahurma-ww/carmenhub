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

### `profiles` (Kişiler ekranı)
- Üst seviyede `"profiles": [{ "id", "name", "age", "traits", "look", "voice", "likes" }]`, kişi başına tek satır.
- `id` = `<ad>-<yaş>`, Türkçe karakter yok (`ilgin-32`). Aynı ad ama farklı yaş farklı kişidir (`ece-26`, `ece-28`).
- Uygulama kişiyi hikayenin `👩 Ad, yaş · ilişki` satırından bulur: ad ve yaş birebir aynı olmalı.
- `traits` 3 kısa özellik, `look` görünüşü tek satırda, `voice` konuşma tarzı (Kadının sesi), `likes` sevdiği şey (Kadının nedeni).
- Yeni karakter = yeni profil satırı. Var olan kişiye yeni hikaye yazılırken profili okunur: saç, beden, konuşma tarzı ve özellikleri hikayede tutarlı kalır, en az biri sahnede görünür olur.
- `rel` (isteğe bağlı): diğer kadınlarla ilişki, `[{ "to": "<profil id>", "type": "arkadaş | iş arkadaşı | komşu | rakip | …" }]`. Tek yönde yazmak yeter; uygulama iki yönde gösterir. Aynı hikayede geçmek zaten otomatik bağ sayılır. Grup hikayesinde kadınların birbirini nasıl tanıdığı buna uyar.
- `ledger` (durum defteri, isteğe bağlı): `{ "kondom", "kelime", "sinir", "sonraki" }` kısa metinler. Kişiye yeni hikaye yazmadan önce okunur: yeni hikaye defterin geldiği yerden başlar (kaldırılmış sınır geri gelmez, güvenli kelime/kondom kuralı tutarlı kalır, `sonraki` kancası ya kapatılır ya bilerek ertelenir). Hikayeyi ekleyince defter güncellenir; kanca kapandıysa `sonraki` yeni kancayla değişir ya da silinir.

### `places` (Mekânlar)
- Üst seviyede `"places": [{ "id", "name", "icon", "desc", "country"?, "city"?, "stories": [id…] }]`. Tekrar eden, adı olan yerler (Köşedeki eczane, Gazino, Lavanta Salonu…). Hikaye o mekânda geçiyor ya da mekân anılıyorsa id'si `stories` listesine eklenir. Yeni mekân en az iki hikayede geçecekse açılır.
- Mekânın `desc`'i ile hikayedeki tarif çelişmez (ışık, koku, eşyalar aynı kalır).

### `other` (Öbür taraf)
- Hikayeye isteğe bağlı `"other": { "who": "Ad, yaş", "title": "", "text": "" }`: aynı sahne kadının ağzından, birinci tekil (ben = kadın), 600–1200 kelime. Asıl hikayeyi tekrar anlatmaz; onun bilmediğini, düşündüğünü, saydığını ekler. Diyaloglar asıl metinle birebir aynı kalır, olay sırası değişmez. Eşik ve "istiyorum" kuralları onun gözünden de geçerlidir. İlk örnek: `rolplay-hale-02`.

### `photos` (Fotoğraflarım)
- Profile isteğe bağlı `"photos": [{ "t": "", "yer": "", "lv": 1, "d": "" }]`: metinli fotoğraf, profilde renkli panel olarak görünür (CarmenFans karelerinin karşılığı).
- `t` = kadının kendi altyazısı, kendi konuşma tarzında (Sanem sevgi sözcükleri, Sueda tek kelime, Katya Rusça kelime…). `yer` = kısa mekân. `lv` = 1 giyinik / iç çamaşırı, 2 açık / yarı çıplak, 3 çıplak.
- `d` = 3–4 cümle, şimdiki zaman, üçüncü şahıs: poz → kıyafet → pozun bedende yaptığı etki (eğilince göğüslerin sarkması ve sütyenin görünmesi, oturunca kalçanın yayılması, kol kalkınca kumaşın gerilmesi). Beden profildeki `look` ile birebir tutarlı; her karede başka poz ve başka mekân.
- Bir kişide 10 kare; aynı poz iki kez yok.
- Okuyucuda kareler okudukça açılır: `lv` 1 → o kadının 1 hikâyesi okununca, 2 → 2, 3 → 3. Kilitli kare bulanık görünür; gece serisi 🔑 anahtarı bir kareyi erken açar.

### `📷{…}` (Hikâye içinde gelen fotoğraf)
- Metinde tek başına bir paragraf (önünde ve arkasında boş satır). Okuyucuda "📱 Ad bir fotoğraf gönderdi · saat" mesaj kartı olarak görünür; o kadının profil albümüne "📱 Ondan gelenler" altında düşer, hikâye okunana kadar kilitli kalır.
- İki biçim:
  - Profildeki bir kare: `📷{sanem-23#7}` (profil id'si + 1'den başlayan sıra). Kare hikâyeyle uyuşmalı (yer, kıyafet).
  - Yeni kare: `📷{Yer | Altyazı | Açıklama | lv}`. Altyazı ve açıklama `photos` kurallarıyla aynı (altyazı kadının kendi sesiyle, açıklama 2–4 cümle, şimdiki zaman, üçüncü şahıs, `look` ile tutarlı). `lv` boşsa 2 sayılır.
- Gönderen: id'deki ad (`izleme-rozalia-01` → Rozalia), yoksa hikâyenin ilk kişisi. Başka biri ya da adı id'ye benzemeyen biri (Bérénice gibi) gönderiyorsa başına `@profil-id ` ekle: `📷{@berenice-44 Mahzen | Santé. | …}`.
- Hikâyede en fazla 2 tane. Yeri:
  - **Davet (açılışta):** Sahneyi başlatan kare. "Bir dakika sonra bir fotoğraf geliyor." gibi tek cümle ve ardından kare.
  - **Hatıra (sonda, kancanın yanında):** "Ertesi sabah bir fotoğraf geliyor. Melek'ten." gibi tek cümle ve ardından kare.
- Sahnenin ortasına konmaz: anlatıcı o sırada telefona bakmaz.
- Karedeki kıyafet ya da mekân sahneyle uyuşmuyorsa kare sahneden önceye ya da sonraya konur.
- `📷` satırı kelime sınırlarına ve kalıp kontrolüne sayılmaz ama altyazısı başka hikâyelerdeki altyazıları tekrar etmez.
- Fotoğraf gönderen kadının hikâyesi Zevk Seyirleri'nda bölüm sonunda "🔑 Ona cevap yaz" kapısını açar: okurun cevabı o kadının bir sonraki hikâyesidir.
- Örnekler: `izleme-rozalia-01` (davet), `boga-melek-01`, `sikisma-sule-01`, `rolplay-saadet-02`, `buyume-berenice-02`, `deephug-sanem-02` (hatıra, profil karesi).

### `hook` / `follows` (Kancalar)
- Hikâye açık bir kancayla bitiyorsa (bir sonraki buluşma, rövanş, söz) `"hook"` alanına tek cümle, birinci tekil, kişi adıyla yaz: `"hook": "Cumartesi saat on birde Kadıköy çarşısı; Feraye kırmızı giyecek."`
- Önceki bir hikâyenin kancasını kapatıyorsa `"follows": "<o hikâyenin id'si>"` ekle; o hikâyenin sonunu oku, sözü birebir tut. Hem kapatıp hem yeni kanca açabilir.
- Okuyucu bunlarla "↩ kancanın devamı" bağlantısını, sondaki 🪝 kutusunu ve ☰ → 🪝 Kancalar sayfasını çizer. Kişinin `ledger.sonraki` satırını da aynı kancayla güncelle.

### `gloss` (Ayrıntı panelleri)
- Her yeni hikâyede `"gloss"`: 3–6 ayrıntı, en az 1 kıyafet + 1 mekân. Anahtar = metinde **sahnede** (tanıtım paragrafında değil) geçen ifade, ekinden önceki kökü: `"pileli yeşil midi etek"`, `"kafeterya"` ("kafeteryaya"yı da yakalar). Okuyucu yalnızca ilk geçtiği yeri işaretler; büyük/küçük harf fark etmez. 6 harften kısa anahtar tam kelime olmalı.
- Değer: `{"k": "giyim|mekan|nesne|yemek", "c": "#renk" (kıyafette), "d": "...", "s": "..." (isteğe bağlı)}`. `d` 3–4 cümle: renk/kumaş/malzeme → bedene nasıl oturur ya da mekânda ne nerede → ses/koku/dokunuş. `s` = "Bu sahnede" tek satır.
- Panel metni hikâyedeki cümleyi tekrarlamaz, tamamlar. Sürpriz bozmaz. Profil `look`'una ve `places.desc`'e aykırı olmaz.
- Tekrar eden şeyler (Süt kadehi, kâğıt fener, kronometre…) üst seviye `"glossary"`'ye bir kez yazılır; `"in": [id ya da kategori]` ile kapsam daraltılır. Hikâyedeki `gloss` aynı anahtarda ortak sözlüğü ezer.
- Mekânlar (`places`) ve `look`'u olan kişiler otomatik bağlanır; onları `gloss`'a yazma.
