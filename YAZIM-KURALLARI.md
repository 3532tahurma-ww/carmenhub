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
| `saklambac` | 🚪 Saklambaç | Gizli ilişki + ansızın gelen sevgili/eş: biri saklanır, gelenle kısa sevişilip bahaneyle yollanır, saklananla daha yoğun devam edilir |
| `eskort` | 💎 Eskort | Carmen.com ilan seansları: kısa/standart/uzun/gece seans, VIP, kondom şartı ya da kondomsuz fark, süre baskısı, süre uzatma, masaj salonu paketleri |
| `fantastik` | 🌌 Fantastik | Doğaüstü / mitolojik kadınlar: dev (ölçek), deniz kızı & Ege perisi, cadı & iksir, Şahmeran, sukkubus sözleşmesi, slime kız |
| `oyun` | 🎮 Oyun Dünyaları | Genshin dışındaki oyun evrenlerinden yetişkin karakterler; anlatıcı o dünyaya gelmiş bir yolcu |
| `genshin` | 🌠 Genshin Impact | Teyvat'ın yetişkin kadınları (Yelan, Ningguang, Xianyun, Lisa, Beidou, Raiden Ei, Yae Miko…); başka bir kategorinin teması (pembe gaz, tükenmez, yarıda kesme) etiket olur. Eski `oyun-*` id'li Genshin hikayeleri de burada; id'leri değişmez |
| `kizlar` | 👯 Kızlar Anlaşması | Birden çok kadın önceden kendi aralarında anlaşmış: kurallar, sıra ve güvenli kelime açıkça konuşulur, herkes biliyor ve istiyor; saklanma ya da aldatma yok. Her kadının kendi teklifi, kendi mekânı ve temposu var |
| `sikisma` | 🧱 Alanda Sıkışma | Alan daralıyor (kaçış odası, arşiv, tünel, çadır); kıpırdayamadan sürtünme. Kadın başta çekingen, sonra o istiyor: kondom şartını o koyar, kaldıran ve "gir"/"içime" diyen de o. Anlatıcı onun sözü olmadan ilerlemez |
| `pembegaz` | 🩷 Pembe Gaz | Pembe bir buhar arzuyu büyütür ama yaratmaz; bu kural metinde söylenir, iki taraf da sözle "istiyorum" der, çıkış/durma imkânı vardır. Bazen soyunmaya vakit yok; içeride biter |
| `adim` | 🪜 Adım Adım | Kademeli izin: her adım bir boşalmayla açılır, açılan adım açık kalır (Klasik, Kondom, Ağız, Soyunma, İçeride, Uzun merdivenleri). Ayrıntı: `ADIM-ADIM.md` |
| `buyume` | 🍑 Doldukça Büyüme | Kadının bedeni sahne boyunca dolgunlaşır (göğüs, kalça, balık etli): içine boşalışta, sürtünürken, ellerin altında, pembe gazla ya da dar alanda azınca. Kadın değişimi ister ve "bir tane daha" der. Pembe gaz / sıkışma / sürtme bu kategoride birleşebilir, diğeri etiket olur |
| `kondomkural` | 🎈 Kondom Anlaşması | Kadınlar anlaşmış: kondom takılıysa hepsine sürtünmek/boşalmak serbest, çıkarınca herkes geri çekilir, takınca yeniden |
| `meisove` | 🍷 Meisove | Meisove.com kızları: meyve türleri (bal, süt, limon…) ve şarap kız (göğsünü emen sarhoş olur, kendisi olmaz). Eski `fantastik-*` id'li Meisove hikayeleri de burada; id'leri değişmez |
| `tukenmez` | ♾️ Tükenmez | Her boşalmadan sonra sert kalır; kadın sayar, her tur bir öncekinden yoğun, son tur sızar |
| `gosteri` | 👀 Gösteri | Onay vermiş seyirci önünde (atölye, kulüp, sahne): yakalanma korkusu değil izlenme isteği |
| `tedavi` | 🩺 Tedavi | Boşalma ihtiyacı bir rahatsızlık gibi ele alınır; mevcut karakterler istekle ve şefkatle rahatlatır (Carmen: Donör, Anaç). Masaj kategorisinden farkı: tema masaj değil, ihtiyacın giderilmesi |
| `selale` | 🌊 Şelale | Grup anlaşması: sürtünmek herkese serbest ama anlatıcı dışarıda boşalamıyor, eşikte takılıyor; ancak içeri girince birikmiş her şey şelale gibi boşalıyor. Sonra sert kalır, başka bir kadına geçebilir |
| `rekabet` | 🏆 Rekabet | Kadınlar birbirine karşı yarışır: her biri kendi özelliğiyle en büyük zevki yaşatmaya çalışır, kondomdaki döl ölçülür, kazanan son turu kondomsuz yapar |
| `ego` | 🥊 Ego | Deneyimli, kendinden emin kadın "beni kimse yoramadı" diye meydan okur; sert alınmayı kendisi ister, egosu adım adım kırılır; her hikâyede içine boşalma |
| `gazino` | 🎰 Gazino | Tavşan kostümlü garsonlar ve krupiyeler; rulet, slot, blackjack gibi kumarın kuralı sahnenin oyunu olur |
| `izleme` | 🕶️ İzleme | Mesajla kurulan oyun: anlatıcı onu sokakta dikizleyeceğini yazar, kadın kabul edip mesafe/kapı/kelime kurallarını koyar; uzun yürüyüş, evde üst araması, kıyafet çıkmadan sevişme |
| `boga` | 🐂 Boğa | Cuckold: kocası/sevgilisi biliyor, istiyor ve izliyor; anlatıcı "boğa". Gizli `yasak`tan farkı: saklanma yok |
| `rolplay` | 🚓 Rol Oyunu | Önceden konuşulmuş senaryo: iki yetişkin kostümle rol yapar (polis, şüpheli, gardiyan, tutuklu…); herkes bunun oyun olduğunu bilir |

**Şelale notu:** İçeri girme izni görünür bir işaretle verilir (kurdele, post-it, peştamal rengi: kırmızı içeri açık, beyaz yalnızca sürtme) ve kadın işaretini istediği an kendisi değiştirir; kimse ikna etmez. Güvenli kelime açılışta söylenir. Dışarıdaki her sürtmede eşik yazılır ama kopmaz; içerideki ilk boşalma uzun ve taşkın, sonraki daha kısa ve hassas. Her içeriye boşalmada hap/eczane satırı.

**Rekabet notu:** Kurallar açılışta yazılı olur (kart, buzdolabı kâğıdı): sıra/kura, aradaki dinlenme (yemek, su, uyku) ve durma kelimesi. Ölçü aracı karakterin dünyasından gelir (ölçü kabı, ölçü kaşığı, şırınga, şot ölçeği); sonuç ölçülünce gizli tutulur, sonunda açıklanır. Her kadın kendi silahıyla yarışır (beklete beklete, durmadan, sabırla, hızla) ve kondomun dolması anlatılır. Kaybeden itiraz eder ve rövanş ister; kazanan kondomsuz son turu alır, hap/eczane satırıyla.

**Ego notu:** Meydan okumayı ve sertliğin sınırını kadın kendisi koyar (mesaj, liste, fiş); durma kelimesi + el işareti açılışta. Ego adım adım kırılır: küçümseme → şaşkınlık → "lütfen" / teslim. Kadının kendi silahı (sıkma, saat, emir) bir kez boşa çıkarılır. Sonrasında bakım (su, krem, bilekleri ovmak) ve kadının neden istediği söylenir. Boşalma içine; hap/eczane satırı.

**Gazino notu:** Kostüm (kulak, saten body, ponpon kuyruk, file çorap, yaka/manşet) sahnede kalır ya da oyunun kuralıyla parça parça çıkar. Kadın kendi işinin diliyle konuşur (garson: "Ne alırdınız?", krupiye: "Kart?"). Para karşılığı değil: kural ya da şans yalnızca bahanedir, kadın kendi isteğini söyler. Marka adı kullanılmaz.

**Rol notu (kullanıcı isteği 2026-12-14):** Senaryo açılışta kurulur (mesaj, not ya da sözle): roller, sınırlar, güvenli kelime. Penetrasyondan önce kadın bir cümleliğine rolden çıkıp "istiyorum" der, sonra role döner. Gerçek yetki ve gerçek ceza yoktur: kostüm, oyuncak kelepçe, kiralık stüdyo ya da evin bir odası; baskı replikleri oyunun parçasıdır ve kararı kadın verir ya da onaylar, ağzından gerçek bir "hayır/dur" çıkmaz. Kostümün dili konuşulur (ifade, tutanak, telsiz kodu, hakların okunması). Korunmasız sahnede hap/eczane satırı.

**Boğa notu (kullanıcı isteği 2026-12-15):** Kocanın/sevgilinin onayı metinde açıkça görünür (mesaj, kahvede konuşulan kurallar, kendi sözü); güvenli kelime kadında da kocada da. Koca dokunmaz, katılmaz, yalnızca izler; sesi ve bakışı sahnenin duyusudur, aşağılama yok. Kadın oyunu kurar, "istiyorum" der, kocasına bakarak bana gelir; kocasının kendi küçük kuralı olabilir (Tolga: tek kelime "devam", susarsa beklenir). Lastik kararı kadının, kocası "evet" der; içine boşalmada hap/eczane satırı. Kapanışta kadın kocasına döner. İlk örnek: `boga-melek-01`.

**Rahibe notu (kullanıcı isteği 2026-12-15):** Rahibe fantezisi her zaman kostüm oyunudur (Rol notu geçerli): cüppeleri Saadet diker, mekân `kilise` = Kuzguncuk'ta ibadete kapanmış, Rozalia'nın onardığı taş kilise. Haç, sunak, tespih gibi dinî nesneler sahneye girmez; yalnızca taş, ahşap, vitray ışığı, çan, kabin, mahzen. Seri: "Sessizlik Yemini" (`rolplay-saadet-02` → `kizlar-rozalia-01`).

**Kırmızı Işık notu (kullanıcı isteği 2026-12-14):** Evi kadınlar işletir (ev sahibesi kapıda kuralları ve güvenli kelimeyi söyler); borç, zorlama, aracı yok. Önce renk renk köşeler (sarılma/öpme, sürtünme, şaplak, koltukta öpüşme; her biri kısa, kadının oyunu), sonra kadının seçtiği biriyle iki tur. Lastik evin kuralıdır; kuralı yalnızca kadın esnetir, kendi kararıyla ve hap/test satırıyla. Mekân: `fener-evi`. İlk örnek: `kirmizi-liva-01`. Havuz partisi hikâyeleri `parti`/`kizlar` içinde kalır (kalabalıkta tek erkek, beğendiğim kızı kabine takip). Mevcut karakterlerle yazılır (profil okunur). Anlatıcı ihtiyacını söyler; rahatlatmayı kadın kendisi teklif eder. Kondomsuzu anlatıcı isterse kadın da açıkça "ben de istiyorum" der ve nedenini söyler; ikisi istemeden kondom çıkmaz. Kadının mesleği ya da rolü tedavinin dilidir (eczacı: doz, reçete; anaç: çorba, ateş). Korunmasız sahnede hap/eczane satırı. Kapanış "tedavi tamam" hissiyle ve girişteki nesneye dönerek.

**İzleme notu (kullanıcı isteği 2026-12-14):** Açılış mesajı anlatıcıdan ("seni dikizleyeceğim, arkandan yürüyeceğim, tahrik edici yürü, en seksi kıyafetini giy", her hikâyede farklı sözle); kadın kabul eder ve kuralı kendisi koyar: mesafe (adım/metre), yolda dokunmak yok, kapı işareti (aralık = gir), güvenli kelime. Yürüyüş uzun anlatılır: kalça ve göğsün her adımdaki hareketi, kumaşın gerilmesi, eğilme/çömelme, yaz sıcağında ter ve çıkarılan parça (gömlek, ceket, rüzgârlık, pareo), cam/vitrin yansımasında bakışma; kadın yolda mesafe mesajı atar. Evde Rol oyunundaki tempoyla üst araması (bilek → kol → koltuk altı → kaburga → bel → göğüs → kalça → iç bacak); aranan bir nesne ya da tersine arama serbest. Kıyafetler çıkmaz: sıyrılır, kenara çekilir, dizlere iner; önce kumaş üstünden sürtme, kadın "istiyorum" deyince giriş. İçine boşalma + hap/test satırı. Kapanışta kadın bir sonraki güzergâhı mesajla önerir. Seri motifi (mesafe kuralı, sayma) bölümler arasında serbest. İlk örnekler: `izleme-feraye-01`, `izleme-valeria-01`, `izleme-sude-01`, `izleme-lidya-01`, `izleme-goksen-01`.

**Uzun tutma notu (kullanıcı isteği 2026-12-14):** Birçok kadınla sırayla sürtünme ya da lastikli giriş; her istasyonda kadının kendi oyunu (kum saati, şarkı, kronometre, dalış, nabız) ve boşalmak yasak. Her eşik ayrı yazılır, her birinde farklı tutma yolu (sayma, acı, bakışa tutunma, gülmek, soğuk, dikkat dağıtan iş, gevşeme, perine baskısı, ritme soluk uydurma); dalgalar birikir, her biri öncekinin kalıntısının üstüne kurulur. Final çok anaç bir kadın: önce bakım (yemek, su, sarılma, saç okşama), ardından "artık tutma" iznini o verir, lastiği kaldıran da odur (hap/test ya da gerekçe satırı); boşalma içine, uzun ve taşkın, tutulan her dalga sırayla gelir; ardından içinde kalma. Örnekler: `kirmizi-sibel-01`, `kizlar-hayriye-01`.

**Toplu taşıma notu (kullanıcı isteği 2026-12-14):** Kalabalık araçta (metrobüs, Marmaray, tramvay, vapur) sürtme yalnızca önceden konuşulmuş oyunla ya da kadının açık ilk adımı ve sorusuyla ("Devam mı?") olur; tanımadık birine izinsiz sürtünme yazılmaz. Çevredekiler dekordur: fark etmez, katılmaz, kimse onlara dokunmaz; araçta her şey kıyafet üstünden kalır. Kadın oyunun kuralını koyar (durak sayısı, kronometre, dalış sayımı). Tutma bölümleri uzun yazılır: her eşik ayrı bir dalga, her birinde farklı tutma tekniği (soluk, sayma, acı, bakışa tutunma, gevşeme) ve farklı söz; dalga her seferinde öncekinin kalıntısının üstüne biner. Boşalma araçtan inince (evde, kapı girişinde). Örnekler: `surtme-goksen-01`, `surtme-sude-01`.

**Fantastik notu:** Her hikâyede tek bir doğaüstü kural olur, açıkça söylenir ve sahnenin mekaniğini değiştirir (ölçek hakkı, öpüşerek nefes, iksirin etkisi + bedeli, sarmal/zehir, sözleşme maddesi ve "evet", saydam jel + sıcaklık). Kural sevilen temalara gerekçe olur (eşik, doldurma, süt, hassasiyet). Doğaüstü güç rızayı kaldırmaz (büyüyle kontrol, uyutma, zaman durdurma yok); güç kadındadır ve isteğiyle kullanır. İnsan olmayan karakterler de yetişkindir (`Ad, yaş` görünen yaş). Korunmasız sahnede hap/eczane satırı yerine doğaüstü bir gerekçe ("deniz kızları gebe kalmaz") yeterli, kısa bir eczane esprisi eklenebilir. Meisove kızları artık `meisove` kategorisindedir; Carmen'deki Meisove.com türleridir (🍋 limon, 🍓 çilek, 🍊 portakal, 🍯 bal, 🥛 süt): jöle gibi yumuşak, türüne göre aroma ve ilan kuralları.

**Oyun notu:** Karakterin oyundaki kişiliği, kıyafeti, silahı/yeteneği ve mekânları korunur ve sahnenin oyununa dönüşür (Yelan'ın zarı ve Lifeline ipliği, Ningguang'ın piposu ve Jade Chamber'ı, Xianyun'un mekanizmaları). Yaş görünen yaştır, hepsi yetişkin. Doğaüstü güç (adeptus) Fantastik notundaki gibi tek kural ve rızayla. Korunmasız sahnede eczane satırı o dünyanın diliyle (Bubu Eczanesi) ya da doğaüstü gerekçeyle. Anlatıcıya ad verilmez.

**Eskort notu:** Kadının işi ve kuralları (süre, kondom, paket, fiyat) hikayenin dili ve ritmidir (Meslek metaforu); sahnede kural bir kez esner ya da bozulur, bunu kadın kendisi yapar. Her şey önceden konuşulmuş ve iki tarafın isteğiyle.

**Büyüme notu:** Kaynak/nesne gerekmez (kullanıcı isteği 2026-12-13): büyüme fantezinin kendisidir, açıklanmaz; sarılma, öpüşme, sürtme ve döl onu tetikler. (Eski hikâyelerdeki yüksük, koza vb. serbest ama zorunlu değil.) Kadın ister; kendini tutmaya çalışsa da isteği ilk replikte söylenir. Beden tarifi sahne boyunca güncellenir: ölçü, dikiş, kıyafetin dar gelmesi; ilk tarif büyümeden önceki bedeni verir.

Büyüme ayrıntısı (kullanıcı isteği 2026-12-13):
- Büyüme bir an değil, süreçtir: her büyüme dalgası en az bir paragraf; önce işaret (ısınma, karıncalanma, kumaşın gerilmesi), sonra büyüme, sonra yeni bedenin anlatıcıya etkisi.
- Büyüme hep anlatıcının bedeniyle ölçülür: avucuna sığmayan göğüs, kalçanın kasığına daha çok basması, sarılınca kollarının yetmemesi, sürtünürken temas alanının genişlemesi. "Daha çok hissediyorum" her dalgada somut bir yerde söylenir.
- Beş duyu: ağırlık (göğsün avuçta ağırlaşması), sıcaklık, ses (dikiş, düğme, sutyen kopçası, kumaş), koku, görüntü (çatlamayan ama gerilen ten, meme ucunun büyümesi, kalçanın taşması).
- Döngü: büyürken sürtünme → anlatıcı boşalır → döl/boşalma kadını tahrik eder → o daha çok büyür → yeni bedene daha çok sürtünme. Hikâye boyunca boşalma sürekli: en az 3–4 boşalma, her birinde eşik (bkz. Boşalma tasvirleri) ve hangi büyümeyi tetiklediği.
- Pozisyon akışı: önce dışarıda (sürtme, uyluk/kalça/göğüs arası), sonra arkadan ya da önden sarılarak penetrasyon. Sarılma pozisyonlarında büyüyen göğüs/kalça anlatıcıyı sarar, sıkıştırır.
- İçeride iki evre zorunlu: dışarıda büyürken vajina önce gevşer (yumuşak, ıslak, penis kolay kayar, kadın "bekle, şimdi" der), sonra iyice daralır ve penisi sıkıştırır. Sıkışma uzun ve ayrıntılı: haşfenin kenarında, gövde boyunca, penisin dibinde ayrı ayrı; damarların sıkıştırıldığının hissi, nabzın vajinanın içinde atması, döl yolunun sıkıştırılıp eşikte tutulması, boşalırken vajinanın sağması.
- Kombinasyonlar (ana tema büyüme, diğeri etiket): **Pembe gaz** — gaz arzuyu büyütür ama yaratmaz (Pembe gaz kuralı geçerli), kadın soluyunca göğüs ve kalça balık etli dolgunlaşır, iki taraf "istiyorum" der. **Sürtme/sarılma** — sarılıp sürterken kalça ya da göğüs büyür; avuçlar göğsü sıkarken göğüs ellerin içinde büyür. **Sıkışma** — dar alanda yan yana geçerken kadın azar ve büyür, alan daha da daralır; ilerlemeyi kadın sözle ister (Sıkışma kuralı geçerli), anlatıcı ancak o zaman karşılık verir.
- Kıyafet sayacı: büyüme kıyafet üzerinden de izlenir (düğme, fermuar, askı, tayt dikişi); kıyafet parça parça kendiliğinden açılır ya da kadın çıkarır.
- Dar kıyafet zorlanır, patlar, yırtılır (kullanıcı isteği 2026-12-13): kadın baştan dar/ince bir şey giyer (tayt, kalem etek, gömlek, sutyen, body, iç çamaşırı). Her büyüme dalgasında kıyafetin hâli bir basamak ilerler: gerilme (kumaş incelir, ten ve meme ucu belirir, dikişler çizgi olur) → zorlanma (gıcırdama, düğme aralıkları açılır, kopça çatırdar) → patlama (düğme fırlar, kopça açılır, fermuar ayrılır) → yırtılma (dikiş boydan açılır, kumaş şerit şerit kalır). Sesi, anı ve taşan teni ayrı yazılır; her parça farklı biçimde gider, aynı patlama iki kez yazılmaz. Yırtık kıyafet sahnede kalabilir (yırtığın arasından sürtünme, yırtıktan girme).
- Büyüdükçe döl ister: kadın her büyüme dalgasıyla daha çok döl ister ve bunu söyler; istek büyümeyle birlikte artar ("daha, hepsini, bir tane daha, içime doldur"). Döl onun için büyümenin yakıtıdır; boşalınca rahatlamaz, daha da acıkır.
- Tutmaya çalışıp tutamamak (bazı hikâyelerde): anlatıcı inatla boşalmamak için tutar (nefes, düşünce, durma, geri çekilme); kadın bunu sezer ve büyüyen bedeniyle, sıkıştırmayla, sözle kışkırtır. Her tutuş bir öncekinden zor yazılır; sonunda büyüme ve tahrik direnci kırar ve anlatıcı şarıl şarıl, uzun ve bol boşalır. Tutulan her şey bu boşalmada birikmiş olarak çıkar; kadın taşmasını anlatır ve bunu daha çok büyümeyle karşılar.
- Büyüme sözcükleri tekrar etmez: dolgunlaşmak, kabarmak, şişkinleşmek, taşmak, genişlemek, ağırlaşmak, dolmak, yayılmak, gerilmek, yuvarlaklaşmak; her biri hikâyede en fazla iki kez.
- Güzelleşme (Kelebek serisi, 2026-12-13): büyümeye ek olarak ten, dudak, saç, bakış ve ses değişir; etiket `Güzelleşme`. Anlatıcı başta zorlanabilir, her dönüşümle zorlanması azalır; zorlanma kadını küçümsemeden, şefkatle yazılır.
- Kapanış: yeni bedenin son tarifi (ilk tarifle karşılaştırmalı) ve kuralın sonucu (kalıcı mı, sabah inecek mi, bir daha istiyor mu).

**Kondom anlaşması notu:** Kural açılışta, herkesin onayıyla konuşulur (güvenli kelime dahil). Her kadının kendi sürtme tarzı vardır; boşalmalar kondomun içine olur ve kondomun dolması anlatılır. Kuralı bozacaksa onu koyan kadın kendisi, açıkça sorup esnetir.

**Meisove notu:** Türün kuralı ilandaki dille verilir. Şarap kızda sarhoşluk anlatıcıdadır; kadın ayık kalır, sarhoşken "hâlâ istiyor musun?" diye sorar, su verir. Sarhoşluk metnin diline yansır (parça parça anılar, kayan ritim).

**Tükenmez notu:** Sayan biri vardır (kronometre, skor, defter). Her turda sertlik, hassasiyet ve taşma ayrı ayrı artar; eşik her turda farklı sözle yazılır.

**Gösteri notu:** Seyircinin onayı metinde görünür (form, davet, kural, güvenli kelime); seyirci dokunmaz. Seyircinin sesleri ve bakışı sahnenin duyusu olur.

**Saklambaç iskeleti:** tanıtım + neden gizli → sevişme başlar → anahtar/zil/telefon → saklanma (her hikayede farklı yer) → gelenle kısa sevişme, saklanan duyar ya da görür → bahaneyle yollama → saklanan çıkar, kıskançlık + tahrikle daha yoğun ikinci tur → kapanışta küçük bir iz ya da risk.

Kullanılmaz: Family Ties (akraba), Sleep (rıza belirsiz), Lesbian (birinci şahıs erkek anlatıcıya uymaz).
Bir hikaye birden çok kategoriye uyuyorsa ana temayı seç; diğerleri etiket olur.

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
- Aşağıdaki her kalıp bir hikayede **en fazla bir kez**; kalan yerlerde sözlükteki başka bir söyleyiş ya da yeni bir ifade kullanılır. Aynı söyleyiş art arda iki hikayede başı çekmez.
- Aynı sıfat (dolgun, yuvarlak, ağır, sıcak, ıslak) aynı paragrafta iki kez geçmez.
- Konuşma bildirme: "diyor" bir paragrafta en fazla bir kez; fısıldıyor, mırıldanıyor, soluyor, gülüyor, emrediyor… ya da fiilsiz düz replik.

**Çeşitleme sözlüğü**
- **Teşvik (kadının sözü):** "Bırak canım, rahatla" · "Tutma artık, hepsini ver" · "Bekleme, içime" · "Bir damlasını bile kaçırma" · "Doldur beni" · "Gel bana, şimdi" · "Hepsi benim" · karakterin diliyle ("Davay", "İznin var", "Teyzene bırak").
- **Doluluk hissi:** "derinine sıcak bir şey bırakıyor" · "içi ağırlaşıp kayganlaşıyor" · "sıcaklık karnının altına çöküyor" · "içi açılıp bana yapışıyor" · "her atımla aramızdaki kaygan sıcaklık büyüyor" · "içinin dolduğunu hissediyorum".
- **Sıkıştırma:** "içini kasıyor" · "beni içinde kilitliyor" · "kökümden yakalayıp bırakmıyor" · "bir yumruk gibi kapanıyor" · "nabız gibi atan bir sıkılık" · "bir yüzük gibi sıyırıyor" · "dalga dalga sağıyor".
- **Kadının doruğu:** "sırtı yay gibi geriliyor" · "ses çıkaramıyor, sadece ağzı açık" · "dizleri boşalıyor" · "tırnakları tenime gömülüyor" · "kalçası kontrolsüz titriyor" · "kendi dilinde bir şey söylüyor".
- **Taşma:** "damla damla" · "ince bir iplik gibi" · "birden, sıcak bir akış" · "uyluğunda parlayan bir iz" · "çarşafta büyüyen bir leke".
- **Gerilim:** "aramızdaki hava koyulaşıyor" · "bir nefeslik mesafe kalıyor" · "gözü dudağıma iniyor ve geri dönmüyor" · "saatin tıkırtısı birden duyulur oluyor".
- **Giriş anı:** "bedeni bir an direniyor, sonra kapı aralanır gibi açılıyor" · "nefesini içine çekiyor, beni de onunla" · "milim milim, her milimi ayrı ayrı tanıyarak".
- **Ritim:** "kalçası bir sarkaç gibi" · "dalganın kıyıya vurup çekilmesi gibi" · "her inişte yatak bir nota daha düşüyor".
- **Ses:** "ıslak bir şapırtı" · "boğazından kopan yarım bir harf" · "yastığa gömülen bir çığlık" · "adımı hiç bu kadar uzun duymamıştım".
- **Erkeğin doruğu:** "belimin dibinde bir düğüm çözülüyor" · "omurgamdan aşağı bir kıvılcım iniyor" · "görüşüm kenarlardan kararıyor" · "her atım bir öncekini itiyor".
- **Kadının tepkisi:** "ayak parmakları kıvrılıyor" · "dudakları adımı şekillendiriyor ama ses çıkmıyor" · "bakışı hiçbir yere tutunamıyor".
- **Kumaş ve sürtme:** "kumaş ıslaklığı içine çekip koyulaşıyor" · "dikiş bir ray gibi yol gösteriyor" · "naylon tenin üstünde fısıldıyor".
- **Sonrası:** "terimiz soğurken" · "kalbi sırtımda yavaşlıyor" · "ilk konuşan o oluyor, sesi kısık" · "çarşafın serin kısmını arıyoruz".
- **Yabancı dilde teşvik:** Almanca "Jetzt. Alles." · İtalyanca "Dai, dentro" · Fransızca "Viens, mon cœur" · İspanyolca "Dámelo todo" · İngilizce "Go on then, love" · İskoç "Aye, let it go, lad" · Rusça "Davay, vsyo".
- **Yumuşak bedene sarılma:** "sarıldıkça bedeni kollarımın şeklini alıyor" · "parmaklarım belinin etine gömülüyor" · "göğüsleri göğsümde ezilip iki yana taşıyor" · "her itişte kalçası dalga dalga titreşiyor" · "kolumun üstünden karnı taşıyor" · "onu bir yorgan gibi sarıyorum" · "kollarımın içinde kaybolan bir beden" · "ne kadar sıkarsam o kadar bana açılıyor". Sıfat yerine fiil: çöküyor, gömülüyor, yayılıyor, taşıyor; doku: pamuk, hamur, kadife, tüy yastık.
- **Tamamen içinde:** "kökümden, son milimine kadar" · "aramızda tek bir aralık kalmayana kadar" · "ucum en dipte bir şeye dayanıyor" · "çekilmeyi reddediyorum" · "kalçasını iki elimle kendime bastırıp sabitliyorum" · "geri çıkmayayım diye bacaklarını kilitliyor".
- **İçini doldurma:** "dolgunluk karnının altına yerleşiyor" · "sıcaklık içinde göl gibi birikiyor" · "içinde yer kalmıyor, yine de geliyor" · "elini karnının altına koyuyor, oraya bakar gibi" · "her atımda gözleri biraz daha açılıyor" · "bir parçası içinde kalıyor, bir parçası süzülüyor" · "dudaklarının arasında beyaz bir köpük".
- **Anal doldurma:** "atımlar sanki geri itiliyor" · "halka her atımda beni boğar gibi sıkıyor" · "karnının içine doğru yayılan bir sıcaklık" · "kalçası her atımda kendiliğinden geri itiyor" · "çekildiğimde bir an kapanmıyor" · "kalçasının arasından yavaşça kıvrılıp akıyor" · "kalçasını sıktıkça bir dalga daha".
- **Erkeğin yükselişi:** "belimin dibinde bir ağırlık toplanıyor" · "her itişte bir kat daha ekleniyor" · "kasığımda bir yay kuruluyor" · "sıcaklık kasıklarımdan dizlerime iniyor" · "kalçam artık bana sormadan ileri gidiyor" · "ritmi ben tutmuyorum, ritim beni tutuyor" · "dönüşü olmayan bir noktanın kenarındayım" · "artık durursam da gelecek". Cümleler burada uzar.
- **Eşikte tutma:** "ucuma kadar geldi, orada bekliyor" · "kökümden yükselip ucumda toplanıyor" · "tek bir ince zarın arkasında duruyor" · "ucumda zonklayan bir basınç" · "kasıklarımı sıkıp son anda geri itiyorum" · "nefesimi tutarak zar zor tutuyorum" · "bir itiş daha ve kopacak" · "tutuşum parmak uçlarımda bir ip gibi inceliyor" · "dişlerimi sıkıyorum, kalçamı kıpırdatmaya korkuyorum" · "hâlâ tutuyorum, ama artık ben değil o karar veriyor".
- **Erkeğin boşalma zevki:** "içimde bir set yıkılıyor" · "omurgamın içinden bir şimşek geçiyor" · "atımların peşinden gidiyorum" · "kulaklarım uğulduyor" · "görüşüm beyazlaşıyor" · "boğazımdan adı olmayan bir ses" · "kollarım onu kendiliğinden daha sıkı sarıyor" · "bitmeyecek sanıyorum". Cümleler burada kısalır.
- **Boşalmanın kesilmesi (Yarıda kesme):** önce zirve kurulur ("belimin dibi açılmış, ilk atım yolda"), sonra karşıtlık: "sıcaklık gidiyor, serin hava geliyor" · "dünya bir anda duruyor" · "dokunan bir şey yok, havada zayıf bir şerit" · "atımlar devam ediyor ama içleri boş" · "yarıda bırakılmış bir cümle gibi" · "hâlâ zonklayan, tutunacak bir şey arayan" · "kalçam boşluğa itiyor, onu arıyor". Her zaman önceden konuşulmuş oyun + güvenli kelime + kontrol cümlesi.
- **Tamamen boşalıp rahatlama:** "son damlası sağılıp bitiyor" · "bütün ağırlık gidiyor, yerine hafiflik geliyor" · "kaslarım tek tek çözülüyor" · "bütün ağırlığımla üstüne çöküyorum" · "kollarım artık tutmuyor, yalnızca dinleniyor" · "kafamın içi pamuk gibi" · "kalbim onunkine eşitleniyor" · "zaman yeniden normal akıyor".
- **Geçiş (sonra yerine):** "Daha o cümlesini bitirmeden" · "Bunu duyunca" · "Ben daha ne olduğunu anlamadan" · "Bir nefes boyu bekliyor, ve" · "Cevap vermiyor; onun yerine" · "Tam bırakacakken" · "Ardından gelen sessizlikte" · "Kalçası geri itince".
- **Konuşma (fısıldıyor yerine):** "kulağımın dibine bırakıyor" · "dudaklarımın üstüne söylüyor" · "boğazından geçirerek" · "kelimeleri tek tek bastırarak" · "yarı gülerek, yarı yalvararak" · "sesi bir anda kalınlaşıyor" · "ağzını omzuma gömüp söylüyor" · "neredeyse sessiz, yalnızca dudaklarıyla".
- **Bakış ve gerilim (ek):** "bakışı boynumdan aşağı iniyor ve kemerimde takılı kalıyor" · "dudağını ısırıp bırakıyor; dişinin izi bir an duruyor" · "bir şey söyleyecek gibi oluyor, vazgeçiyor, yine bakıyor" · "gözümün içine bakarak bir düğmeyi açıyor" · "bakma öyle diyor, ama kendisi bakmayı bırakmıyor" · "kalbinin atışı boynundaki damarda görünüyor".
- **İlk dokunuş:** "parmak uçları bileğimden dirseğime kadar tenimi yokluyor" · "elini göğsüme koyuyor; itmek için değil, tutmak için" · "avucunu penisimin üstüne, kumaşın üstünden koyup bekletiyor" · "dokunmadan önce nefesi değiyor" · "elimi tutup kendi beline götürüyor, sonra biraz daha aşağı" · "dizi dizime değiyor ve çekmiyor".
- **Öpüşme:** "önce yalnızca alt dudağımı alıyor" · "dili dilimi buluyor, tartıyor, geri çekiliyor" · "öpüşmenin ortasında gülüyor; gülüşü ağzıma doluyor" · "nefesimizi birbirimizden alıyoruz" · "dudaklarını ayırmadan kapıyı kilitle diyor" · "ruju dudaklarıma, çeneme, boynuma bulaşıyor".
- **Beden hareket halinde:** göğüs: "her adımda bir kez aşağı inip geri kalkıyor" · "sütyenin kenarından taşan et" · "yan dönünce birbirinin üstüne yığılıyor" · "parmaklarımın arasından kabarıyor"; kalça: "her basamakta bir yanağı kalkıyor" · "eteğin kumaşı yarığa gömülüyor" · "çarptıkça dalga dalga titreyip duruluyor" · "avuçlarımda bölünüp taşıyor"; uyluk: "yürürken birbirine sürtünüp hışırdıyor" · "çorabın lastiği etine gömülmüş" · "iç yüzleri teninin en ince yeri"; karın: "nefes aldıkça yumuşak kıvrımı kalkıp iniyor" · "göbeğinin altında ince bir tüy çizgisi" · "elimin altında sertleşip gevşiyor".
- **Kadının uyarılması:** "külotunun ortası koyulaşmış" · "klitorisi şişmiş, başparmağımın altında kayıyor" · "uyluklarını birbirine sürtüyor, kendini tutamıyor" · "meme uçları kumaşı iki yerden delip çıkacak gibi" · "parmağımı içine alınca vajinası emer gibi çekiyor" · "ıslaklığı uyluğunun iç yüzünden dizine doğru ince bir yol çiziyor" · "kalçası elimin peşinden geliyor" · "bak ne yaptın bana deyip elimi bacak arasına bastırıyor".
- **Oral (onun):** "haşfemi dudaklarının arasında bir şeker gibi çeviriyor" · "penisimi dibinden kavrayıp ağzına alıyor, gözleri yüzümde" · "dili haşfemin altındaki o ince yerde oyalanıyor" · "boğazına kadar alıp bırakıyor" · "ağzı doluyken gülümsemeye çalışıyor".
- **Oral (anlatıcının):** "vajinasının dudaklarını dilimle ayırıyorum" · "klitorisini dudaklarımın arasına alıp emiyorum" · "uylukları kulaklarımı kapatıyor, dünyada yalnızca onun sesi kalıyor" · "tadı tuzlu, hafif ekşi, onun" · "kalçası yataktan kalkıp ağzıma bastırıyor".
- **Giriş (ek):** "haşfem girişinde duruyor; ikimiz de nefesimizi tutuyoruz" · "önce yalnızca haşfem; vajinası onu sıkıca kavrayıp bekletiyor" · "kalçasını kendisi indiriyor, bir anda, sonuna kadar" · "içi bir avuç sıcak su gibi" · "gözleri yarı kapanıyor, ağzı kendiliğinden açılıyor" · "dur, böyle kal diyor" · "her santimde yüzünde başka bir şey değişiyor".
- **Ritim ve pozisyon (ek):** "kalçası benimkine her vuruşta tok bir sesle çarpıyor" · "kısa ve hızlı, sonra bir tane uzun ve derin" · "ritmi o koyuyor, ben yalnızca yetişmeye çalışıyorum" · "üstümde daireler çiziyor" · "dizleri göğsüne kadar çekilmiş, her itiş en dibe vuruyor" · "kalçasının altında bir yastık, her itişte yastığa biraz daha gömülüyor" · "bir bacağı kolumda; dengesi bende" · "ensesi ağzımda, her itiş küçük ama derin".
- **Ses (ek):** "ıslak tenin tene yapışıp ayrılma sesi" · "yatağın başlığı duvara her vuruşta bir kez değiyor" · "nefesi itişlerime göre kesiliyor" · "boğazının dibinden mırıltıya benzeyen bir inilti" · "adımı hecelere bölüyor" · "yastığın içine bastırılmış bir evet" · "her girişte vajinasından ıslak, emer gibi bir ses".
- **Kadının replikleri (tarza göre):** utangaç: "Söylemesi zor ama içime istiyorum" · "Bakma bana öyle, utanıyorum. Bakmaya devam et" · "Hiç böyle olmamıştım"; anaç: "Yorulduysan ben yaparım, sen uzan" · "Hepsini bana ver, sende kalmasın" · "Kucağıma gel, böyle, dur"; dominant: "Ben söylemeden gelmek yok" · "Bana bak. Gözlerini kaçırma" · "Daha sert. Kırılmam"; şakacı: "Bu kadar mı birikti, bütün hafta ne yaptın" · "Yavaş, maraton bu" · "Büyüdün mü sen"; açık ve aç: "Penisini istiyorum, şimdi" · "Dolsun içim, hissetmek istiyorum" · "Daha derine, en dibe".
- **Eşik (ek):** "döl dibimden kalkıp haşfemde birikiyor; dünyam o noktaya küçülüyor" · "haşfem her zonkta biraz daha şişiyor" · "bir kıl payı. Tek bir sıkış, tek bir söz" · "ağzına kadar dolmuş bir bardak gibi; titrersem taşacak" · "kalçamı kilitliyorum; hareket edersem bitecek" · "Zonkluyor, biliyorum, buradasın".
- **Erkeğin boşalması (ek):** "ilk fışkırma beni kendimden koparıyor" · "her atım kasıklarımı içten sıkıp bırakıyor" · "sesim kesiliyor, yalnızca nefes kalıyor" · "her atımda bir parça daha boşalıyorum" · "penisim onun içinde sarsılıyor; o her sarsıntıyı karşılıyor" · "döl kalın kalın çıkıyor".
- **Kadının orgazmı (ek):** "nefesini tutuyor, tutuyor, ve bırakırken sarsılıyor" · "vajinası penisimi ritimsiz, kontrolsüz sıkıp bırakıyor" · "elleri çarşafı yumruk yapıyor" · "uylukları kalçamı sıkıştırıp bırakmıyor" · "yüzü hem acı çekiyor hem gülüyor" · "bitince utangaç bir kahkaha atıp yüzünü saklıyor".
- **Sonrası (ek):** "kulağıma kendi nefesini dinletiyor" · "penisim içinde küçülürken o hâlâ hafifçe sıkıyor" · "parmağıyla göğsüme anlamsız şekiller çiziyor" · "Hâlâ içimdesin" · "ter soğuyor, battaniye geliyor, konuşma yavaşlıyor" · "birimiz gülmeye başlıyor, diğeri de gülüyor, sebepsiz".
- **Boşalma yerleri:**
  - vajina: "her atımda vajinası bir kez daha yutkunur gibi kasılıyor" · "döl en dibe, sıcak sıcak çarpıyor" · "dudaklarının arasında beyaz bir damla belirip duruyor" · "kalçasını kaldırıp yastığın üstünde tutuyor".
  - anüs: "her atımı içeri hapsediyor, dışarı tek damla bırakmıyor" · "çok derin, karnımda hissediyorum" · "kapanırken beyaz bir damla itiyor".
  - ağız: "ilk fışkırma damağına çarpıyor" · "yüzüme bakarak yutkunuyor" · "dudaklarının kenarından ince bir çizgi çenesine iniyor" · "son damlayı da dudaklarıyla sağıp alıyor" · "ağzını açıp gösteriyor".
  - yüz: "yanağından şakağına bir şerit çiziyor" · "yüzünü kaldırıyor, yağmur bekler gibi" · "kirpiklerinde bir damla" · "parmağıyla dudağından toplayıp tadına bakıyor".
  - göğüs: "memelerinin arasındaki tünelden fışkırıp çenesine çarpıyor" · "iki memenin arasındaki çukurda göl gibi birikiyor" · "meme ucunun üstünden bir damla sarkıyor, uzayıp kopuyor" · "avuçlarıyla memelerine yayıyor, krem gibi".
  - karın: "göbeğinin çukuruna doluyor" · "nefes aldıkça beyaz göl kıpırdıyor" · "parmağıyla göbeğinin etrafında daireler çiziyor" · "az kalsın içeriye kaçıyordu".
  - sırt ve kalça: "belinin çukurunda küçük bir göl" · "kalçasının iki yanağının arasından yarığa süzülüyor" · "omzunun üstünden bakıp görmeye çalışıyor" · "kalçasını bilerek sıkıyor".
  - uyluk arası: "uyluklarının arasından fışkırıp öbür taraftan çıkıyor" · "kayganlık ikimizi birbirimize yapıştırıyor" · "iç yüzlerinden dizlerine doğru iki paralel iz".
  - el: "avucunu haşfemin üstüne kapatıp hepsini topluyor" · "ağırlığını tartar gibi bakıyor" · "parmaklarının arasında ince köprüler".
  - ayak: "tabanlarının arasından fışkırıp ayak bileklerine iniyor" · "ayak parmaklarını kıvırıyor, damlalar aralarına doluyor" · "çorabın kumaşı emiyor, koyu bir leke büyüyor".
  - kumaş: "külotun lastiğinin altına" · "siyah eteğin üstünde beyaz bir yıldız" · "gömleği iliklerken kumaş göğsüne yapışıyor" · "naylonun üstünde parlıyor, emmiyor".
  - prezervatif: "ucu şişiyor, haşfemin etrafında sıcak bir kese" · "ucunu iki parmağıyla tutup ışığa kaldırıyor" · "bir su balonu gibi sarkıyor" · "bunun hepsi içimde olsaydı".
  - saç: "perçemine yapışıyor" · "kâkülü beyaz telleriyle alnına iniyor" · "şimdi duş şart".
- **Boşalırken sarılış ve ten:**
  - kollar: "belinin altından geçip onu yataktan koparırcasına kendime çekiyor" · "parmaklarım saçının köküne gömülü" · "her atımda kollarım bir tur daha sıkıyor" · "onu bırakmamak için değil, kendimi kaybetmemek için tutunuyorum" · "kollarımın arasında bir yere sığdırmaya çalışıyorum onu".
  - göğüs göğüse: "meme uçları tenime batıyor" · "iki kalp üst üste; hangisinin hangisi olduğunu ayıramıyorum" · "kalbi benimkine ters vuruyor, sonra aynı ritme geliyor" · "göğsünün her inip kalkışı göğsüme bir dalga gibi geçiyor" · "ayrılsak ses çıkacak".
  - ten: "teni ateş gibi; bütün sıcaklığı bana akıyor" · "sırtı terden kaygan, avuçlarım üstünde kayıyor" · "nabzı dudaklarımın altında atıyor" · "her atımda karnının titrediğini hissediyorum" · "ıslak ipek gibi" · "omzundaki tüyler diken diken, avucumun altında pütür pütür" · "uyluklarının iç yüzü kalçama değdiği yerde en sıcak".
  - nefes ve boyun: "yüzümü boynuna gömüyorum" · "nefesim boynunda sıcak bir nokta açıyor" · "onun nefesi kulağımın içinde" · "ısırmıyorum, tutunuyorum".
  - onun sarılışı: "kolları sırtımda çaprazlanıyor" · "elleri kalçama iniyor, beni kendine bastırıyor" · "benim atımlarıma onun sarılmaları cevap" · "başımı göğsüne bastırıp saçımı okşuyor" · "bacakları kollarından daha sıkı".
  - pozisyon: misyoner "altımda ezilmek istiyor, söylüyor bunu" · kaşık "boşalırken alnımı ensesine dayıyorum" · "kalçası her atımda geri itiyor, kucağıma daha çok oturuyor" · koala "bütün bedeni bana asılı" · üstte "kaçmasın diye değil, en dipte kalsın diye".
  - beden tipi: balık etli "bütün bedeni bir jöle gibi titreşiyor" · "karnının kıvrımı karnıma oturuyor"; sportif "sırtındaki kas çizgileri avuçlarımın altında"; ince "kalbi ince göğüs kafesinden doğrudan elime vuruyor"; olgun "nereye bastıracağını biliyor".
  - sonra: "tutuş, sarılışa dönüyor" · "küçük ıslak seslerle ayrılıyor tenimiz" · "her titremede ben de titriyorum" · "alnını öpüyorum, tuz" · "iki beden, aynı nefes".
- **İçinde kalma:**
  - karar: "topuklarını kalçama bastırıyor: Nereye? Daha değil" · "elini kalçama koyup beni yerimde tutuyor" · "Yumuşasan da kal. Sabaha kadar" · "vajinası beni bırakmıyor".
  - yumuşarken: "vajinası her milimini takip edip sarıyor" · "ufak artçılar" · "aramızda ılık bir yastık oluyor" · "içini sıkıp beni geri çekiyor".
  - hareketsiz: "her kahkahasında vajinası beni sıkıyor" · "içinde bir milim gidip geliyorum" · "tuhaf, sakin, yuva gibi" · "uykusunda bile içi arada bir kasılıyor".
  - yeniden: "içinde yeniden kalınlaştığımı hissediyor" · "Bak sen. Hiç çıkmadan" · "döl yüzünden daha kaygan" · "döl her geri çekilişte dışarı taşıyor".
- **Boşaldıktan sonra devam:**
  - hassasiyet: "haşfem elektrik gibi" · "o durmuyor, yavaşlıyor yalnızca" · "gıdıklanmayla acı arasında bir yer" · "kalçamı geri çekmeye çalışıyorum, uylukları izin vermiyor".
  - onun devamı: "Geçecek. Biraz daha dayan" · "kalçasını küçük daireler halinde döndürüyor, durmadan" · "sıkmıyor, yalnızca ısıtıyor" · "dili yalnızca bir kez dokunuyor".
  - dönüşüm: "bir eşikte acı çözülüyor" · "bu kez dibinden değil, haşfemin ucundan yükseliyor" · "sertliğim gitmiyor, gidemiyor" · "ilkinden başka türlü: derinden, uzun".
  - ikinci boşalma: "az, ama daha uzun" · "fışkırmıyor, sızıyor" · "bacaklarım yok, kollarım yok, yalnızca ten".
  - sağma: "son bir kez beni sağıyor" · "son damlayı başparmağıyla alıyor" · "Gerçekten bitti mi? Bir daha bakalım".
- **Islak (duş, küvet, yağmur, havuz, deniz, hamam, yağ):**
  - görüntü: "su göğüslerinin arasından iki dere halinde karnına akıyor" · "ıslak saçı kalçasına kadar yapışmış" · "ıslak kumaş onu çıplaktan daha çıplak gösteriyor" · "köpük kalçasının kıvrımında birikip yarığa kayıyor" · "fayans soğuk, teni sıcak" · "suyun değil onun kayganlığını buluyor" · "duşun sesinde boğulan bir şapırtı" · "dışarısı ılık, içi kızgın".
  - boşalma: "su incelterek akıtıyor" · "akışla gidiyor; elini altına tutup bakıyor" · "suyun yüzünde ince bulutlar gibi dağılıyor" · "damlalar dölü kumaşın üstünde aşağı sürüklüyor" · "havuz suyundan ayrılan tek ılık çizgi".
  - replik: "Önce sabunsuz" · "Su soğumadan bitir" · "Arkamı sen yıka. Her yerini" · "Islandım, ama sudan değil".
- **Sarılma + ıslak:**
  - ısı: "sırtı sudan soğuk, göğsü benim göğsüme değdiği yerde kızgın" · "su ikimizin arasından çekiliyor, yerini ten alıyor" · "su soğudukça kolları daha sıkı".
  - kayganlık: "kollarım ıslak teninde kayıyor; her kayışta daha sıkı kavrıyorum" · "yağlı karnı karnımın üstünde dönüyor" · "köpük göğüslerinin arasından fışkırıyor".
  - ıslak kumaş: "ıslak elbise ikinci bir ten gibi" · "sarılırken kumaş da sarılıyor".
  - su: "su ikimizin arasında dalgalanıp yeniden kapanıyor" · "su onu taşıyor, ben yalnızca tutuyorum" · "ikimizi tek bir dere birleştiriyor".
  - boşalma: "dünya yalnızca su sesi" · "hangisi su, hangisi döl, bilmiyoruz" · "havlu ikimizi birden sarıyor".
  - replik: "Isıt beni. Bütün bedeninle" · "Kollarını çözme, kayıp düşerim" · "Su soğusa da çıkmak yok" · "Islak sarılınca daha çok hissediyorum seni".
- **Teknik:** zevk sıfatla değil bedenle gösterilir ("dizlerim tutmuyor"); yükselişte uzun cümle, boşalmada kısa kesik cümle, rahatlamada yine uzun ve gevşek.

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
- **Eşik (her boşalmada zorunlu):** Boşalmadan hemen önce, ayrı birkaç cümleyle: döl kökten yükselip aletin ucuna kadar geliyor, orada zar zor tutuluyor; anlatıcı nefesini, kasıklarını, kalçasını sıkıyor, ucunda bekleyen basıncı ve zonklamayı hissediyor; bir an daha, bir itiş daha. Tutuşun kopma anı (ya da Yarıda kesme'de kesilme) bunun hemen ardından gelir. Kelimeler sözlükteki **Eşikte tutma** başlığından.
- **İçine (vajinal) boşalma:** Her atımda içinin dolduğu anlatılır; sıcaklığın yayılması, içinin ıslanıp kayganlaşması, dolgunluk hissi. Ardından taşma: ya damla damla (dudaklarından süzülüp uyluğunun iç yüzüne inen ince bir çizgi) ya da çıkınca birden gelen bir akış. Hangisi olduğu açıkça yazılır.
- **Anal boşalma:** Aynı şekilde bağırsağının dolması (derinde sıcaklık, dolgunluk, kadının bunu hissedip söylemesi) ve çıkınca taşması: damla damla ya da birden akarak.
- **Hamilelik isteği varsa:** Boşalmanın ardından spermin rahim ağzından içeri ilerleyişi ve yumurtaya girişi kısa, şiirsel bir paragrafla anlatılır.
- **Sürtme olaylarında:** Kıyafetli, arkadan ya da tayt arasında sürterken boşalma ayrıntılı anlatılır; döl kumaşın üstüne yapış yapış atar, kalın beyaz izler bırakır, sonra yavaşça aşağı süzülür (taytın dikişinden kalçanın altına, eteğin kıvrımından uyluğa). Kumaşın ıslanıp koyulaşması ve kadının bunu hissetmesi de yazılır.
- Sevilen temalar: prezervatif senaryoları (doldurma, zorlanıp çıkarma, dışarı çekme / onun onayıyla çekememe), orgazm sonrası hassasiyet + sürtünmeye devam, sert kalma, ikincisinin daha yoğun olması, edging → yoğun boşalma.
- Korunmasız sahnelere kısa bir hap / test / eczane satırı eklenir. 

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
- Fotoğraf gönderen kadının hikâyesi Zevk Okuması'nda bölüm sonunda "🔑 Ona cevap yaz" kapısını açar: okurun cevabı o kadının bir sonraki hikâyesidir.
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

## Etiket sözlüğü
Sağdaki → kullanılmaz, soldaki kullanılır.

**İlişki:** Komşu, Alt kat komşusu, Tatil komşusu, Sınıf arkadaşı, İş arkadaşı, Ev arkadaşı, Sevgilim, Sevgilimin arkadaşı, Eski sevgili, Arkadaşımın eskisi, Arkadaşımın kardeşi, Kardeşimin arkadaşı, Annemin arkadaşı, Patronum, Takım lideri, Proje müdürü, Satış müdürü, Genel müdür yardımcısı, Özel öğretmen, Rusça hocam, Yoga hocası, Pilates eğitmeni, Fizyoterapist, Kuaför, Barista, Nedime, Düğün misafiri, Evli

**Ortam:** Ofis, Toplantı odası, Arşiv odası, Ofis koltuğu, Asansör, Araba, Plaj, Çatı terası, Banyo, Duş, Mutfak, Tezgâhta, Masa, Ayna, Cam önü, Soyunma kabini, Tek yatak, İş gezisi, Ev partisi, Parti, Yılbaşı partisi, Evde ders, Telefonda

**Durum:** Gizli, Aldatma, Sıkışma, Pembe gaz, Saklanma (← Dolaba saklanma), Yakalanma riski, İlk buluşma, Güven konuşması, Masaj, Dans, Battaniye, Islak, Buğulu camlar, Romantik

**Pozisyon:** Misyoner, Misyoner sarılma, Arkadan (← Doggy), Kaşık, Kucakta, Koala, Ayakta, Üstte, Yüzüstü, Göğüs göğüse, Arkadan sarılma, Sıkı sarılma, Kilitli kollar

**Dokunuş:** Öpüşme (← Dudaktan öpüşme), Boyun öpme, Meme emme, Meme okşama, Meme sıkma, Meme arası, Bacak arası (← Uyluk arası), Kalça arası, Tayt arası, Sürtme (← Sürtünme), Kalçaya sürtme, Kıyafetli sürtme (← Kumaş üstünden), Yağ, Oral, Anal, İki delik, Daha derine, Yavaş, Ritim (← Sallanma), Titreşim, Saç çekme

**Prezervatif:** Prezervatif, Prezervatifi doldurma, Prezervatifte zorlanma, Ertesi gün hapı

**Bitiş:** İçeride, İçeride rahatlama, İçeride tekrar, Taşma, Dışarıda zorlanma, Son anda çekme, Çekememe, Üstüne boşalma, Sırta boşalma, Döl ile sürtme, Yoğun döl, Kenarda tutma, Rahatla (← Rahatlatma), Odaklanma

**Sonrası:** Hassasiyet, Yumuşamadan devam, Çoklu boşalma, İkinci tur, İkili

**Giyim:** Dantel sütyen, Mini etek, Kalem etek, Gömlek, Tayt, Tayt yırtma, Çorap, Külotlu çorap, Jartiyerli çorap, Payetli elbise, Kadife elbise, Pijama, Bol kıyafet

**Görünüş:** Sarışın, Balık etli, Olgun, Rus, Ukraynalı, Fransız, Alman, İtalyan, İspanyol, İngiliz, İskoç, İsveçli, İrlandalı, Kolombiyalı, Arjantinli, Portekizli, Yunan, Kızıl, Gözlüklü, Danimarkalı, Bulgar, Avusturyalı, Azeri, Rumen, Macar, Letonyalı, Rum

**Şelale & Parti oyunları:** Şelale, Hamam, Şişe çevirmece, Rekabet

**Gazino:** Gazino, Tavşan kostümü, File çorap

**Ortam (ek):** Sauna, Kamp, Otel, Balkon, Dans stüdyosu, Restoran, Havuz, Kırmızı ışık, Toplu taşıma, Tekne

**Hamilelik:** Hamile, Süt

**İlişki (ek):** Fransızca hocam, İngilizce hocam, Arkadaşımın karısı, Eşim

**Tema (ek):** Hamilelik isteği

**Eskort:** Eskort, Müdavim, Süre baskısı

**Gece kulübü:** DJ, Dansçı, Hostes, Kapı görevlisi · Görünüş: Brezilyalı, Sırp

**Fetiş:** Tıpa, Lateks

**BDSM (Hakimiyet):** Şaplak, Kırbaç, Göz bağı, Ayak öpme, Yüze oturma (+ Oyun'daki Bağlama). Her sahnede güvenli kelime ve sonrasında bakım (su, krem, izleri okşama) yazılır.

**Fantastik:** Doğaüstü, Mitoloji, İksir, Ölçek, Sözleşme, Saydam, Su altı, Rüya, Meisove · Görünüş: Norveçli · İlişki: (👩 satırında serbest: mağaranın kraliçesi, Ege perisi, gece yarısı danışmanı, Meisove ilanı…)

**Adım adım:** Adım adım

**Oyun:** Genshin, Bağlama, Kumar

**Ülkeler:** Edina, Coquette, Akademi, Lait-vin, Goûter, Kütüphane, Mahzen, Kadeh turu

**Yeni kategoriler:** Büyüme, Güzelleşme, Kondom anlaşması, Şarap, Sarhoşluk, Tükenmez, Gösteri, Seyirci, Tedavi

**İzleme:** Takip, Yürüyüş, Sıyırma, Ter

**Boğa:** Kocası izliyor

**Rahibe:** Rahibe kostümü, Kilise, Sessizlik · Görünüş: Polonyalı

**Rol oyunu:** Rol oyunu, Polis kostümü, Kelepçe, Güvenli kelime, Senaryo, Üst araması, Sorgu, Nezarethane

**Olay (ek):** Engelleme, Fışkırma, Sağma, Islak oyun, Tutma, Köpük, Anaç, Mayo, Bronz izi, Cılız, Uyuyakalma, Yarıda kesme (← Ruined; önceden konuşulmuş oyun + güvenli kelime)

## Senkron (Carmen'e aktarım)
1. Hikayeyi `Desktop\CarmenHub\stories.json`'a ekle (kaynak burası).
2. Carmen'de `tools/build-hub.ps1` çalıştır → `js/data/hub.js` yeniden üretilir.
3. Çıktıyı `stories/carmenhub-hepsi.json`'a kopyala.
4. İki uygulamanın `sw.js` sürümünü de artır.
