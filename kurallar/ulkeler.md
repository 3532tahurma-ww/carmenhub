## Ülkeler (kullanıcı isteği 2026-12-13)
Ülke bir kategori değil, kategorilerin üstünde bir katmandır: hikâye kendi kategorisinde (Sürtme, Büyüme, Hamilelik & Süt…) kalır, `"country"` alanıyla bir ülkede geçer ve o ülkenin malzeme havuzunu kullanır. Uygulamada 🗂️ Kategoriler → 🌍 Ülkeler → ülke sayfası (`#/c/<id>`); hikâye kartında ülke rozeti görünür.

**Veri:** üst seviyede `"countries": [{ "id", "name", "capital", "emoji", "language", "colors": [3 renk, bayrakta soldan sağa], "desc", "cities": [{ "id", "name", "desc" }], "materials": { "dil", "icecek", "gelenek", "beden", "giyim", "mekan" } }]`. Hikâyede ve profilde isteğe bağlı `"country": "<id>"`, hikâyede ayrıca `"city": "<şehir id>"`. Ülkenin kadını = profilinde `country` olan kişi (ülke sayfasında listelenir).

**Ortak kurallar:**
- Her ülke hikâyesi ülkenin 6 malzeme grubundan en az 3'ünü kullanır, hepsini değil; art arda iki hikâye aynı üçlüyü kullanmaz.
- Ülke dili: hikâye başına 4–8 kelime/kısa cümle, parantezle çeviri yok, anlam bağlamdan çıkar; aynı kelime hikâyede en fazla 2 kez.
- Ülke renkleri kıyafette ya da mekânda en az bir kez görünür.
- Şehir adı ilk sahnede geçer; mekân `materials.mekan` listesinden ya da o şehre uygun yeni bir yer.

### 🎓 Edina
- **Kimlik:** Fransızca konuşan, entelektüel, küçük ve zengin ülke. Başkent **Leiden**. Renkler **mor** (bilgelik), **beyaz** (süt, saflık), **mavi** (kıyı, akıl). Bayrak Fransa/İtalya gibi dikey üç şerittir: soldan sağa mor, beyaz, mavi (kullanıcı isteği 2026-12-14: mor solda). Üniversiteler, Ulusal Kütüphane, yayınevleri, münazara salonları.
- **Şehirler:** Leiden (üniversite, kütüphane, bakanlıklar), Vauclaire (bağlar, mahzenler, bağ bozumu), Port-Lune (kıyı, mavi panjurlu kafeler, pastaneler, yaz okulu).
- **Entelektüel katman:** Edinalı kadın bir fikir, kitap, tez ya da eser üzerinden konuşur; sevişme o konuşmanın içinden çıkar (bir argümanı bedeniyle kanıtlar, bir tezi savunur, bir dizeyi tamamlar). Konuşması zeki ve kesin; Fransızca kelimeleri zevkle seçer.
- **Beden:** Balık etli taban. Büyüme Edina'da "olgunlaşma" diye anılır (üzüm gibi dolmak). Emzirme gündelik ve doğaldır; hamile olmadan süt serbest.
- **İçecek:** Vauclaire şarapları (rosé, Bordeaux, tatlı Sauternes); tatlı süt (ballı, vanilyalı, lavantalı); kadının kendi sütüyle karıştırılan içecekler: *lait-vin* (sütlü şarap), sütlü kahve. Tat duyusu bu malzemeyle verilir.
- **Gelenek:** *Goûter* (ikindi tatlı süt molası); **Süt kadehi** (sevgiliye kendi sütüyle hazırlanmış kadeh; yakınlık ilanı, kabul edilince sevişme başlar); tez savunması sonrası kadeh; münazara gecesi; bağ bozumu.
- **Sürtünme:** Edina'da tadım, kalabalık salon, kütüphane rafı arası doğal sürtünme anlarıdır; Sürtme kategorisiyle birleşir.
- **Giyim:** Coquette (fiyonk, dantel yaka, puf kol, inci, Mary Jane, lavanta-krem) ve ofis/akademi (kalem etek, saten bluz, blazer, ince çorap, okuma gözlüğü). İmza kombin: **mor fiyonklu beyaz saten bluz + lacivert kalem etek** (bayrak renkleri).
- **Etiket:** her Edina hikâyesinde `Edina`; uygun olanlardan Coquette, Akademi, Lait-vin, Goûter, Fransız, Şarap, Süt.
- **Edina gururu (kullanıcı isteği 2026-12-13):** Edinalı kadın fantezilere isteklidir ama gururludur: isteksiz görünür, burnu havada, alaycı ("bunu sadece gelenek gereği", "bu bir deney"). Gurur tavırla oynanır, retle değil: "istiyorum" ilk replikte söylenir, ilk adımı o atar; "hayır" ve "dur" bu oyunda kullanılmaz, söylenirse gerçekten durulur. Gururu bedeni ele verir (ıslaklık, titreyen ses, kendiliğinden kalkan kalça) ve sahne gururun çözülüşüyle ilerler.
- **Kadeh turu (paylaşma geleneği):** Edinalı kadın sevgilisini arkadaşlarıyla paylaşmak isterse Süt kadehini kendisi içmez, ilk arkadaşına uzatır; kadeh elden ele dolaşır, kabul eden sıraya girer. Herkes bilir ve ister; gizlilik/aldatma yok (Kızlar Anlaşması ile uyumlu). Edinalı kadınlar Edina renklerinde giyinir ve geleneklere sadıktır.
- **Lavanta Salonu:** Leiden'de her perşembe toplanan kadın münazara kulübü; çekirdeği Héloïse (başkan), Apolline, Solène; Vauclaire'den Bérénice, Port-Lune'dan Isaline.- **Kişiler:** Edinalı kadının profiline `"country": "edina"` eklenir; Margaux (somelye, Vauclaire kökenli) Edina'ya bağlanabilir.
