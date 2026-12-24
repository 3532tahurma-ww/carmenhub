# CarmenHub

Saf HTML + CSS + JS hikâye okuyucu (derleme yok). Kaynak veri `stories.json`. Carmen (`..\Carmen`) `#/hub` sitesi buradan üretilir. Arayüz ve metin Türkçe, kod/identifier İngilizce. Arayüzde "hikâye" yerine "video" denir (oku → izle); kurallar, fikir kutusu istemi ve kod `story`/hikâye der.

## Proje nedir
- Kullanıcının kendi kurgu projesi: yetişkinlere yönelik (18+ girişli) Türkçe erotik hikâyeler. "Carmen", aynı kullanıcının yan klasördeki hikâye/mesajlaşma uygulamasıdır; gerçek bir kişi ya da gerçek kullanıcıları olan bir site değildir.
- Bütün karakterler ve görselleri hayal ürünüdür (kullanıcı beyanı, 2026-12-16); gerçek kişilere dayanmaz. `oyun` ve `genshin` kategorileri oyun evrenlerinin yalnızca yetişkin kadınlarını kullanır.
- Bütün karakterler yetişkindir: `stories.json`'daki her profilde yaş yazar, en küçüğü 23. Yeni karakterler de açıkça yetişkin olur; gerçek kişiler karakter yapılmaz.
- Sahneler yetişkinler arasında ve rızaya dayalıdır; kadın istekli ve inisiyatif alan taraftır.

## Token efficiency
- Kişi, kanca, başlık ve metin soruları için önce `tools/kisi.ps1` (kısa çıktı): `kisi.ps1 zehra melek-35`, `-Kancalar`, `-Ara "metin"`, `-Metin <id> [-Son 12]`.
- `stories.json` (~4,3 MB, tek kaynak) ve `data/` (üretilir, elle düzenleme): ASLA tamamını okuma. Gerekirse Grep ile bul, satır aralığını oku. Bölümler (üst seviye, 2 boşluk girinti): `categories`, `countries`, `profiles` (her profil tek satır), `places` (tek satır), `glossary` (terim başına tek satır), `stories` (çok satırlı bloklar, en sonda).
- `stories.yedek-*.json` okuma.
- `js/*.js` (6–35 KB): yalnızca ilgili dosyayı aç, `yol.js` ve `reader.js` için Grep + offset.
- Yazım kuralları `kurallar/` altında; dizin: `YAZIM-KURALLARI.md`. Hikâye için: `genel.md` + varsa `notlar/<kategori>.md` + `sozluk.md`'nin sahneye uyan başlıkları; Katya, Sanem ya da Carmen Guide başlıkları geçiyorsa `kisiler.md`. Etiketleri `etiketler.md`'den seç.
- Tarihçe/açık kancalar: `CHANGELOG.md` (gerekince Grep ile; tamamını okuma).

## Dosyalar
- `index.html`, `css/style.css` (sonda "v2 cilası" override'ları), `sw.js` (`VERSION = 'carmenhub-vN'`), `manifest.json`.
- `js/` (sırayla yüklenir, IIFE yok, üst seviye tanımlar ortak): `core` (yardımcılar, PIN, `THEMES`, okuma ayarları) · `data` (metin yükleme, `CAT_COLOR`, kişiler, ilişkiler, `fmtBook`, `glossify`) · `home` (kapak, kart, filtre, gece serisi, ana sayfa, yeni eklenenler `nwHome` + `#/yeni`, LS `nw`) · `reader` (adım, seri, kanca, ritim, `story`) · `people` (profil, fotoğraf `phFill`/`albumOf`, ülke, mekân) · `scenes` (sahnenin yeri / gece / hava / oyuncular `scPlan`, adlı bölümler ve geçiş kartları `scChaps`, katmanlı sahne `stHtml`, kamera / ifade `stCue`; `SC_PLACES` kapak aracıyla ortak) · `channel` (abonelik `subs`, oynatma listesi `pl`, sıra `upq`, kart önizlemesi, anlar `moments` `#/moments`) · `voice` (sesli okuma, Web Speech: `voOn` `voSay` `voParts`, LS `vo` `voName`; düğme `voBtn`/`data-vo`, ayar ☰ `voPanel`; oynatıcıda `wtVoice`/`wtHush`) · `sounds` (Sahne sesleri `#/sesler`, `soundsView`, LS `sndVoice`; `sounds.json` → `tools/build-sounds.ps1 [-Ids a,b]` → `snd/*.mp3` + `snd/index.json`, CarmenLabs modeliyle; yeni cümle/ses yalnızca `sounds.json`'a yazılır) · `mixer` (aynı sayfada Sahne karıştırıcı, Web Audio: `mxPlay` `mxTick` `mxHit`, doruk `mxClimax`, deneme paneli `mxTryHtml`, LS `mx`; ses takımları `sounds.json` `fx` → `tools/build-fx.ps1 [-Set 2] [-Ids ten,agiz] [-Slice]`, eski takımlara dokunmaz, seçimi CLAP `sfx-judge` yapar; 3. takım CC0 gerçek kayıtlardan: `CarmenLabs\sfx-cc0`, liste `snd/KAYNAKLAR.md`; freesound.org botlara kapalı, oradan otomatik indirme yok → `snd/fx/*.mp3` + `snd/fx.json`, TangoFlux modeliyle, ham kayıt başına ~1 dk, arka planda çalıştır; `-Slice` yalnızca yeniden keser; `kayitlar/<katman>/` içindeki kendi kayıtları modelin yerine geçer) · `scenefx` (oynatıcıda sahne sesleri: `fxPlan` cümlelerden katman / tempo / doruk çıkarır, `fxTick` `mxRun.auto` ile karıştırıcıyı sürer; en yeni takım, "Sözler" hariç; kısalar / fragman / anlar `fxReel`; 🎧 düğmesi, `e` tuşu, LS `wtFx`) · `explore` (Keşfet `catsView`, sahne dizini LS `scx`, yer sayfası `#/y/<yer>`, küçük oynatıcı `reel`, fragman, Kitaplık `#/lib` `#/later` `#/subs`, sınav `yolAsk`, `less`) · `watch` (video sayfası `#/s/<id>`: `videoView` + oynatıcı, `wtBuild` metni cümle cümle böler, konum LS `wp`; 🎞️ Kısalar `#/kisalar`, kişisel akış `shRank`/`shNext`/`shLearn`, LS `sh`; düz metin `#/r/<id>` = `reader` `story`) · `idea` · `yol` (Zevk Seyirleri, `YOL_NAMES`) · `rec` · `library` (sağlık, listeler, istatistik, yedek, içe aktar) · `main` (yönlendirme, başlatma; en sonda). Yüklenirken çalışan kod yalnızca önceki dosyalardaki tanımları kullanabilir. Yeni dosya → `index.html` + `sw.js` `CORE`.
- `data/index.json` (açılışta iner: her şey, ama hikâye metni yerine başlık + tanıtım + 📷 satırları, `lite: true`, `wc`) ve `data/text/<kategori>.json` (`text`, `gloss`, `other`; hikâye açılınca `loadCat`, aramada `loadTexts`). Metne ihtiyaç duyan yeni özellik önce bunları yüklemeli.
- `kurallar/`: yazım kurallarının tek kaynağı. `ADIM-ADIM.md`: adım adım kategori tasarımı.
- `tools/kalip-kontrol.ps1 [id...]`: kalıp/tekrar denetimi. `tools/add-stories.ps1`: parti ekleme (aşağıda). `tools/build-data.ps1`: `stories.json` → `data/`; stories.json elle değişirse çalıştır. `tools/smoke.ps1`: duman testi. `tools/build-portraits.ps1 [-Ids a,b | -Missing]`: bütün profiller → `img/p/*.webp` (Carmen `figure.js` ile çizer; tanımı `tools/portrait-auto.js` profildeki `look`'tan çıkarır, `portraits.json` kişi bazında ezer; hepsi ~10 dk, arka planda çalıştır). Yeni karakter: `build-data` → `build-portraits -Missing` → `build-data`. `tools/build-covers.ps1 [-Ids a,b | -Missing]`: hikâye kapakları → `img/c/<id>.webp` (960×540; `tools/cover-auto.js` sahne/gece/poz/giysiyi metinden seçer, isteğe bağlı `covers.json` hikâye bazında ezer: `scene`, `night`, `pose`, `expr`, `outfit`, `colors`; hepsi ~5 dk; sonra `build-data`). `add-stories.ps1` yeni hikâyelerin kapağını ve yeni karakterlerin portresini kendisi çizer. `build-covers.ps1 -Layers [-Ids profil-id | -Missing]`: oynatıcının katmanları → `img/b/<yer>-d|n.webp` ve `img/f/<profil>-c|g|s|y|b.webp` (sakin, gülen, şaşkın, utangaç, `b` = yalnızca gözleri içeren kırpma katmanı; giyinik, belden yukarı); yeni karakterleri `add-stories.ps1` çizer, sonra `build-data`. `dene.bat`: yerel sunucuyla açar (`tools/serve.ps1`).

## Hikâye partisi ekleme
Hikâyeleri elle stories.json'a yazma; geçici ekleme scripti yazma. Bunun yerine:
1. Scratchpad'de bir klasör aç: her hikâye için bir `.txt` (başlık satırı `👩 Ad, yaş · ilişki`, beden paragrafı, `— — —`, sahne) + `meta.json`.
2. `powershell -ExecutionPolicy Bypass -File tools\add-stories.ps1 <klasör> -DryRun` → hatalar/uyarılar; sonuç `<klasör>\stories.dryrun.json`.
3. Aynı komut `-DryRun` olmadan: stories.json'a yazar, kalip-kontrol, build-data, `..\Carmen\tools\build-hub.ps1`, iki `sw.js` VERSION artışı, duman testi. `-NoCheck` / `-NoPublish` ile adımlar atlanır.
Aynı klasörle tekrar çalıştırmak güvenli (`stories.before.json`'dan başlar; arada stories.json değiştiyse durur).

`meta.json` (yalnızca `stories` zorunlu):
```json
{
  "date": "2026-12-16",
  "stories": [{ "id": "kat-ad-01", "cat": "kat", "title": "🎈 Başlık · Ad, 30", "chars": ["Ad"], "file": "a.txt",
                "tags": ["..."], "summary": "≤120 karakter", "gloss": { "terim": { "k": "nesne", "d": "..." } },
                "follows": "onceki-id veya null", "hook": "Açık kanca.",
                "country": "edina", "city": "Leiden", "series": "Seri", "part": 2, "other": { "who": "", "title": "", "text": "" } }],
  "profiles": [{ "id": "ad-30", "name": "Ad", "age": 30, "traits": [], "look": "", "voice": "", "likes": [], "rel": [], "ledger": {} }],
  "update": { "ad-30": { "ledger": { "sonraki": "..." }, "rel": [{ "to": "x-25", "type": "arkadaş" }], "photos": [] } },
  "places": [{ "id": "kose-eczanesi", "story": "kat-ad-01" }],
  "newPlaces": [{ "id": "", "name": "", "icon": "", "desc": "", "stories": [] }],
  "glossary": { "terim": { "k": "nesne", "d": "..." } }
}
```
- `update`: `ledger` alan bazında birleşir (`null` alanı siler), `rel`/`photos` sona eklenir, diğer alanlar değiştirilir.
- Bilinmeyen story alanları (`other` gibi) olduğu gibi `text`'ten önce yazılır.
- Script denetler: id/başlık tekrarı, summary uzunluğu, kategori (`stories.json` + `CAT_COLOR`/`YOL_NAMES`), `follows`, karakterlerin profili, gloss terimlerinin sahnede geçmesi. Uyarı verir: hook yok, etiket sözlükte yok, başlık `· Ad, yaş` ile bitmiyor.

## Yeni kategori
`stories.json` `categories` (`desc` dahil) + `js/data.js` `CAT_COLOR` + `js/yol.js` `YOL_NAMES` (3 başlık) + Carmen `js/app/mag-station.js` `HUB_CATS` + `kurallar/kategoriler.md` satırı + gerekirse `kurallar/notlar/<id>.md`.

## Temalar
Kategorileri aşan temalar: `stories.json` `themes` (`id`, `name`, `icon`, `color`, `tags`, `desc`); bir hikâye `tags`'ten birini taşıyorsa temadadır (`inTheme`, `themesOf`, `js/data.js`). Sayfa `#/t/<id>` (`themeView`), Keşfet ve ana sayfada bölüm. Yeni tema: yalnızca `themes`'e satır + `build-data`; yeni etiketse `kurallar/etiketler.md`. `Yalvarma` kuralı: kadın baştan beri istekli, yalvartmak onun oyunu ("Güzel iste"), güvenli kelime var; izin yılgınlıktan değil istekten gelir.

## PowerShell 5.1 tuzakları
- Dosyaları `[IO.File]::ReadAllText($f, (New-Object System.Text.UTF8Encoding($false)))` ile oku/yaz; `Get-Content`/`Set-Content` Türkçe'yi bozar.
- Türkçe karakter içeren `.ps1` dosyaları UTF-8 **BOM'lu** kaydedilmeli.
- JSON için `System.Web.Extensions` `JavaScriptSerializer` (`MaxJsonLength = [int]::MaxValue`); pipeline ya da `New-Object` çıktısını serileştirme (PSObject sarmalar → circular reference); döngüyle düz dizi kur, sözlük için `[Dictionary[string,object]]::new()`.
- `$R`/`$r` aynı değişkendir; `$pid` otomatik değişkendir.

## Doğrulama
`tools/smoke.ps1` (~15 sn: açılış, bütün ekranlar, arama, örnek hikâyeler), `-All` (bütün hikâyeler, ~1 dk), `-Ids <id>`, `-Only <bölüm,...>` (yalnızca o bölümler; `watch` ile kalanı yan yana çalışabilir), `-Shot <png> -Page "#/yol"` (ekran görüntüsü, en dar 492 px). Uygulama `file://` ile açılmaz (fetch), sunucu gerekir; servis çalışanı localhost'ta devre dışıdır.

## Kayıt
Her parti/özellik sonrası `CHANGELOG.md`'ye tarih + sw sürümü + 1–3 satır (açık kancalar dahil).

Son adım: `tools/sync-github.ps1` (kullanıcı için `github.bat`) projeyi `Documents\GitHub\carmenhub` klasörüne aynalar; commit/push'u kullanıcı GitHub Desktop'tan yapar.
