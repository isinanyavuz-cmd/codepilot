# Kalıcı kurallar ve kararlar

Eski Claude projesinin hafızasından ve talimatlarından derlendi. Depo kuralları `CLAUDE.md`
dosyasındadır; burada yalnız orada yazmayanlar ve nedenleri durur.

## Kapsam
- Bu proje yalnız Kod Pilotu (`codepilot`) deposu içindir. BİLSEM deposunda bu projeden hiçbir işlem
  yapılmaz (dal, PR, yorum, izleme). Sinan, 26 Kasım 2026: "bilsem ile ilgili işlem yapma".
  BİLSEM'e dokunan bir iş gelirse önce Sinan'a sorulur.

## Senkron (ev ve iş bilgisayarı)
- İşe başlamadan önce `git fetch` / `git pull` yapılır, yerel ile uzak dalın aynı olduğu denetlenir.
- İş bitince commit ve push yapılır, push'un başarılı olduğu doğrulanır. Senkronsuz yerel değişiklik bırakılmaz.
- Çakışma, geride/ileride kalma ya da başarısız push raporda açıkça yazılır.
- Hangi makinede çalışıldığı not edilir; ev ile iş bilgisayarı arasındaki fark `git status` ve
  ahead/behind ile kendiliğinden bulunup kısaca bildirilir. Sinan'ın sorması beklenmez.
- Zamanlanmış otomatik senkron denetimi kurulmadı (sıklığı soruldu, yanıt gelmedi).

## Bölüm zorluğu
- Hedef blok sayısı (`par`) görevin gerçek en kısa çözümüdür. Neden: Sinan 30 Kasım 2026'da bazı
  bölümlerin 8 blok önerilirken 5 blokla üç yıldız verdiğinden şikâyet etti.
- Yeni ya da değişen görevde `npm run enkisa -- <id>` çalıştırılır. Hedeften kısa çözüm çıkarsa görev
  zorlaştırılır (ek dalga, tekrar etmeyen rota) ya da hedef düzeltilir. `tests/enkisa.test.js` bunu
  küçük bütçeyle denetler.
- Sinan'ın seçimi (30 Kasım 2026): fonksiyon öğreten bölümlerde fonksiyon **iki yerden çağrılır**, ki
  fonksiyonlu yazım gerçekten en kısa olsun. "Olduğu gibi kalsın" ve "hedefi indir" seçilmedi. Hazır
  düzenler `src/content/advanced.js` içinde: `gateWaves` + `gateFlight` ve `twoStopWaves` + `stopFlight`.
- `tools/enkisa.js` içindeki `KISA` listesinde 13 görev bilerek duruyor: tek blok kazandıran usta işi
  yazımlar. Bunlar Sinan'a bildirildi, ayrıca onaylatılmadı.
- Büyük paletli görevlerde eksiksiz tarama 5-6 bloğa kadar iner; üstü budamayla aranır, kesin kanıt değildir.
- Ayrıntı: [bolum-zorlugu-raporu.md](bolum-zorlugu-raporu.md).

## Arayüz
- **Uçuş alanının üstünü hiçbir şey kapatmaz** (30 Kasım 2026). İpucu, uyarı ve sensör soruları panelde durur.
  Bilinen istisna: "Kıl payı!" gibi bir saniyelik yazılar geminin üstünde çıkar; Sinan'a soruldu, yanıt gelmedi.
- Telefonda uçuş alanı büyük, Uçur düğmesi küçük, kod panelinde gereksiz boşluk olmamalı (26 ve 30 Kasım 2026).
- Bir bölgeden söz ederken adlar: **uçuş alanı** (kodda `#stage`, `game.rect`), **ızgara** (`field`),
  **kod paneli** (telefonda **çekmece**).

## Gemi
- Sinan uçağa benzeyen gemiyi ve ilk uzay gemisi denemesini beğenmedi; gemi, [gemi-konsept.png](gemi-konsept.png)
  görselindeki avcı gemisine göre modellendi (`src/render/models.js`). Elde yalnız bu küçük önizleme var;
  ince panel çizgileri ve yıpranma bu yüzden modelde yok.

## Teknik
- Tek dış kütüphane three.js'tir (`vendor/`). Blockly, Phaser ve PixiJS değerlendirildi, gerek görülmedi;
  derleme adımı ve bağımlılık yok.
- Yayının güncelliği, sayfadaki `<meta name="surum">` değeri `index.html` ile karşılaştırılarak anlaşılır.
  Claude'un bulut makinesinden github.io'ya erişim engelliydi; canlı sayfa bir bilgisayarın tarayıcısından denetlenir.
