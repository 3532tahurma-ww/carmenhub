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
| `buyume` | 🍑 Doldukça Büyüme | İçine her boşalışta kadının bedeni dolgunlaşır (göğüs, kalça, balık etli); kadın değişimi ister ve "bir tane daha" der |
| `kondomkural` | 🎈 Kondom Anlaşması | Kadınlar anlaşmış: kondom takılıysa hepsine sürtünmek/boşalmak serbest, çıkarınca herkes geri çekilir, takınca yeniden |
| `meisove` | 🍷 Meisove | Meisove.com kızları: meyve türleri (bal, süt, limon…) ve şarap kız (göğsünü emen sarhoş olur, kendisi olmaz). Eski `fantastik-*` id'li Meisove hikayeleri de burada; id'leri değişmez |
| `tukenmez` | ♾️ Tükenmez | Her boşalmadan sonra sert kalır; kadın sayar, her tur bir öncekinden yoğun, son tur sızar |
| `gosteri` | 👀 Gösteri | Onay vermiş seyirci önünde (atölye, kulüp, sahne): yakalanma korkusu değil izlenme isteği |
| `tedavi` | 🩺 Tedavi | Boşalma ihtiyacı bir rahatsızlık gibi ele alınır; mevcut karakterler istekle ve şefkatle rahatlatır (Carmen: Donör, Anaç). Masaj kategorisinden farkı: tema masaj değil, ihtiyacın giderilmesi |
| `selale` | 🌊 Şelale | Grup anlaşması: sürtünmek herkese serbest ama anlatıcı dışarıda boşalamıyor, eşikte takılıyor; ancak içeri girince birikmiş her şey şelale gibi boşalıyor. Sonra sert kalır, başka bir kadına geçebilir |
| `rekabet` | 🏆 Rekabet | Kadınlar birbirine karşı yarışır: her biri kendi özelliğiyle en büyük zevki yaşatmaya çalışır, kondomdaki döl ölçülür, kazanan son turu kondomsuz yapar |
| `ego` | 🥊 Ego | Deneyimli, kendinden emin kadın "beni kimse yoramadı" diye meydan okur; sert alınmayı kendisi ister, egosu adım adım kırılır; her hikâyede içine boşalma |
| `gazino` | 🎰 Gazino | Tavşan kostümlü garsonlar ve krupiyeler; rulet, slot, blackjack gibi kumarın kuralı sahnenin oyunu olur |

**Şelale notu:** İçeri girme izni görünür bir işaretle verilir (kurdele, post-it, peştamal rengi: kırmızı içeri açık, beyaz yalnızca sürtme) ve kadın işaretini istediği an kendisi değiştirir; kimse ikna etmez. Güvenli kelime açılışta söylenir. Dışarıdaki her sürtmede eşik yazılır ama kopmaz; içerideki ilk boşalma uzun ve taşkın, sonraki daha kısa ve hassas. Her içeriye boşalmada hap/eczane satırı.

**Rekabet notu:** Kurallar açılışta yazılı olur (kart, buzdolabı kâğıdı): sıra/kura, aradaki dinlenme (yemek, su, uyku) ve durma kelimesi. Ölçü aracı karakterin dünyasından gelir (ölçü kabı, ölçü kaşığı, şırınga, şot ölçeği); sonuç ölçülünce gizli tutulur, sonunda açıklanır. Her kadın kendi silahıyla yarışır (beklete beklete, durmadan, sabırla, hızla) ve kondomun dolması anlatılır. Kaybeden itiraz eder ve rövanş ister; kazanan kondomsuz son turu alır, hap/eczane satırıyla.

**Ego notu:** Meydan okumayı ve sertliğin sınırını kadın kendisi koyar (mesaj, liste, fiş); durma kelimesi + el işareti açılışta. Ego adım adım kırılır: küçümseme → şaşkınlık → "lütfen" / teslim. Kadının kendi silahı (sıkma, saat, emir) bir kez boşa çıkarılır. Sonrasında bakım (su, krem, bilekleri ovmak) ve kadının neden istediği söylenir. Boşalma içine; hap/eczane satırı.

**Gazino notu:** Kostüm (kulak, saten body, ponpon kuyruk, file çorap, yaka/manşet) sahnede kalır ya da oyunun kuralıyla parça parça çıkar. Kadın kendi işinin diliyle konuşur (garson: "Ne alırdınız?", krupiye: "Kart?"). Para karşılığı değil: kural ya da şans yalnızca bahanedir, kadın kendi isteğini söyler. Marka adı kullanılmaz.

**Tedavi notu:** Mevcut karakterlerle yazılır (profil okunur). Anlatıcı ihtiyacını söyler; rahatlatmayı kadın kendisi teklif eder. Kondomsuzu anlatıcı isterse kadın da açıkça "ben de istiyorum" der ve nedenini söyler; ikisi istemeden kondom çıkmaz. Kadının mesleği ya da rolü tedavinin dilidir (eczacı: doz, reçete; anaç: çorba, ateş). Korunmasız sahnede hap/eczane satırı. Kapanış "tedavi tamam" hissiyle ve girişteki nesneye dönerek.

**Fantastik notu:** Her hikâyede tek bir doğaüstü kural olur, açıkça söylenir ve sahnenin mekaniğini değiştirir (ölçek hakkı, öpüşerek nefes, iksirin etkisi + bedeli, sarmal/zehir, sözleşme maddesi ve "evet", saydam jel + sıcaklık). Kural sevilen temalara gerekçe olur (eşik, doldurma, süt, hassasiyet). Doğaüstü güç rızayı kaldırmaz (büyüyle kontrol, uyutma, zaman durdurma yok); güç kadındadır ve isteğiyle kullanır. İnsan olmayan karakterler de yetişkindir (`Ad, yaş` görünen yaş). Korunmasız sahnede hap/eczane satırı yerine doğaüstü bir gerekçe ("deniz kızları gebe kalmaz") yeterli, kısa bir eczane esprisi eklenebilir. Meisove kızları artık `meisove` kategorisindedir; Carmen'deki Meisove.com türleridir (🍋 limon, 🍓 çilek, 🍊 portakal, 🍯 bal, 🥛 süt): jöle gibi yumuşak, türüne göre aroma ve ilan kuralları.

**Oyun notu:** Karakterin oyundaki kişiliği, kıyafeti, silahı/yeteneği ve mekânları korunur ve sahnenin oyununa dönüşür (Yelan'ın zarı ve Lifeline ipliği, Ningguang'ın piposu ve Jade Chamber'ı, Xianyun'un mekanizmaları). Yaş görünen yaştır, hepsi yetişkin. Doğaüstü güç (adeptus) Fantastik notundaki gibi tek kural ve rızayla. Korunmasız sahnede eczane satırı o dünyanın diliyle (Bubu Eczanesi) ya da doğaüstü gerekçeyle. Anlatıcıya ad verilmez.

**Eskort notu:** Kadının işi ve kuralları (süre, kondom, paket, fiyat) hikayenin dili ve ritmidir (Meslek metaforu); sahnede kural bir kez esner ya da bozulur, bunu kadın kendisi yapar. Her şey önceden konuşulmuş ve iki tarafın isteğiyle.

**Büyüme notu:** Büyümenin kuralı (nesne/kaynak, kalıcı mı, nasıl durur) açıkça söylenir; kadın ister ve kontrol ondadır (Fantastik notu gibi). Beden tarifi sahne boyunca güncellenir: ölçü, dikiş, kıyafetin dar gelmesi; ilk tarif büyümeden önceki bedeni verir.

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
- **Teknik:** zevk sıfatla değil bedenle gösterilir ("dizlerim tutmuyor"); yükselişte uzun cümle, boşalmada kısa kesik cümle, rahatlamada yine uzun ve gevşek.

**Kontrol:** `powershell -ExecutionPolicy Bypass -File tools\kalip-kontrol.ps1 [id ...]` her hikayede sözlükteki kalıpları ve çok kullanılan sıfatları sayar; bir kalıp birden fazla geçerse ya da bir sıfat aynı paragrafta iki kez geçerse uyarır. Yeni hikaye eklemeden önce çalıştır.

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

## Boşalma tasvirleri
- **Eşik (her boşalmada zorunlu):** Boşalmadan hemen önce, ayrı birkaç cümleyle: döl kökten yükselip aletin ucuna kadar geliyor, orada zar zor tutuluyor; anlatıcı nefesini, kasıklarını, kalçasını sıkıyor, ucunda bekleyen basıncı ve zonklamayı hissediyor; bir an daha, bir itiş daha. Tutuşun kopma anı (ya da Yarıda kesme'de kesilme) bunun hemen ardından gelir. Kelimeler sözlükteki **Eşikte tutma** başlığından.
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

### `profiles` (Kişiler ekranı)
- Üst seviyede `"profiles": [{ "id", "name", "age", "traits", "look", "voice", "likes" }]`, kişi başına tek satır.
- `id` = `<ad>-<yaş>`, Türkçe karakter yok (`ilgin-32`). Aynı ad ama farklı yaş farklı kişidir (`ece-26`, `ece-28`).
- Uygulama kişiyi hikayenin `👩 Ad, yaş · ilişki` satırından bulur: ad ve yaş birebir aynı olmalı.
- `traits` 3 kısa özellik, `look` görünüşü tek satırda, `voice` konuşma tarzı (Kadının sesi), `likes` sevdiği şey (Kadının nedeni).
- Yeni karakter = yeni profil satırı. Var olan kişiye yeni hikaye yazılırken profili okunur: saç, beden, konuşma tarzı ve özellikleri hikayede tutarlı kalır, en az biri sahnede görünür olur.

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

**Görünüş:** Sarışın, Balık etli, Olgun, Rus, Ukraynalı, Fransız, Alman, İtalyan, İspanyol, İngiliz, İskoç, İsveçli, İrlandalı, Kolombiyalı, Arjantinli, Portekizli, Yunan, Kızıl, Gözlüklü, Danimarkalı, Bulgar, Avusturyalı, Azeri, Rumen, Macar

**Şelale & Parti oyunları:** Şelale, Hamam, Şişe çevirmece, Rekabet

**Gazino:** Gazino, Tavşan kostümü, File çorap

**Ortam (ek):** Sauna, Kamp, Otel, Balkon, Dans stüdyosu, Restoran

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

**Yeni kategoriler:** Büyüme, Kondom anlaşması, Şarap, Sarhoşluk, Tükenmez, Gösteri, Seyirci, Tedavi

**Olay (ek):** Engelleme, Fışkırma, Sağma, Islak oyun, Tutma, Köpük, Anaç, Mayo, Bronz izi, Cılız, Uyuyakalma, Yarıda kesme (← Ruined; önceden konuşulmuş oyun + güvenli kelime)

## Senkron (Carmen'e aktarım)
1. Hikayeyi `Desktop\CarmenHub\stories.json`'a ekle (kaynak burası).
2. Carmen'de `tools/build-hub.ps1` çalıştır → `js/data/hub.js` yeniden üretilir.
3. Çıktıyı `stories/carmenhub-hepsi.json`'a kopyala.
4. İki uygulamanın `sw.js` sürümünü de artır.
