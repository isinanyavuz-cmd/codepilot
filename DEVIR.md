# Devir notu

Son güncelleme: 24 Aralık 2026. Bu not, projenin başka bir Claude hesabında yalnız bu depo okunarak
sürdürülebilmesi için yazıldı. Durum değiştikçe güncelle; tarihi geçmiş satırlara güvenmeden önce
`git log` ve açık PR'lara bak.

## Önce bunları oku
1. `CLAUDE.md`: dal, gönderim ve dil kuralları.
2. `README.md`: oyunun kendisi, dosya haritası, görev yazımı, denetim araçları. İkinci oyun: `kale/README.md`.
3. [docs/devir/kararlar.md](docs/devir/kararlar.md): Sinan'ın depo kurallarında yazmayan kararları ve nedenleri.

## Amaç
8–12 yaş çocuklara blok dizerek kodlamayı öğreten uzay oyunu **Kod Pilotu**; aynı depoda bağımsız ikinci
oyun **Şövalye Kalesi** (`kale/`). Oyun çoğunlukla telefonda oynanır; hedef, öğreticiliği bozmadan daha
zevkli hale getirmek. Canlı adres: https://isinanyavuz-cmd.github.io/codepilot/

## Şu anki durum
- `main` son commit'i `7ecc921` (30 Kasım 2026); o günden beri `main`'e bir şey girmedi. GitHub'daki test ve
  Pages yayını bu commit'te başarılı.
- 24 Aralık 2026'da bulut makinesinde: 524 testin hepsi geçti; `npm run denetle` 102 görevde 0 hata,
  0 yeni uyarı verdi.
- Oyun 64 ana ve 38 yan görevle eksiksiz oynanabilir. Son büyük işler: telefon düzeni, uçuş alanının
  açık tutulması, 25 görevin zorlaştırılması, 10 fonksiyon görevinin yeniden kurulması, 3B gemi.

## Açık PR ve dallar
| Dal | Durum |
|---|---|
| `cursor/mobil-baglilik-iyilestirmeleri-fe64` | **[PR 7](https://github.com/isinanyavuz-cmd/codepilot/pull/7) açık** (8 Aralık 2026, Cursor hazırladı). `main`'in 1 commit önünde, çakışma yok, GitHub testi geçti. İncelenmedi: Codex incelemesi kullanım sınırına takıldı |
| `claude/guclu-lazer`, `claude/sarj-yarim`, `claude/sarjli-lazer`, `claude/loving-hypatia-x0wyo1`, `claude/project-thread-uhye2p` | Tamamen `main`'de; iş taşımıyor |
| `claude/affectionate-noether-y73vsx`, `claude/focused-bohr-chpais` | İkisi aynı commit'te. Kaldırılan eski KodRobot oyunu ve buradan taşınan BİLSEM uygulamasının eski hâli; `main`'e alınacak iş değil |
| `claude/brave-johnson-291xnq` | Eski KodRobot; son commit'i "Tüm bölümleri baştan açık yap" `main`'de yok ve o oyun kaldırıldığı için geçersiz |

Bu notu ekleyen devir PR'ı da birleşene kadar açıktır.

## Yarım işler
- **PR 7:** 44 piksellik dokunma hedefleri, seçili bloğun içine/ardına ekleme, silme alanı ve "Geri al" şeridi,
  1-1'e kristal, kısa görev metinleri ve hedef rozetleri. Birleştirmeden önce telefonda denenmeli;
  `npm run arayuz`, `npm run enkisa -- 1-1` ve "uçuş alanının üstünü hiçbir şey kapatmaz" kuralı denetlenmeli
  (arayüz testi GitHub'da çalışmaz).
- **Codex geliştirme promtu:** [docs/devir/codex-promt.md](docs/devir/codex-promt.md), 9 Aralık 2026'da yazıldı.
  Codex'e verilip verilmediği bilinmiyor; GitHub'da ondan gelen bir iş yok.
- **Uçur düğmesi hatası:** Sinan 28 Kasım'da "Uçur'a basınca başka yere basıyor" dedi; Chromium'da üretilemedi.
  30 Kasım'da ekran döndürmeyle ilgili bir düzen hatası düzeltildi (`e46ae3e`), sebep büyük olasılıkla oydu ama
  gerçek iPhone Safari'de doğrulanmadı.
- **Elle denenmeyen görevler:** 30 Kasım'da değişen görevler (25 görev, ardından 10 fonksiyon görevi) yalnız motor testleriyle doğrulandı,
  tarayıcıda oynanmadı.

## Bekleyen kararlar (Sinan)
1. PR 7 birleştirilsin mi?
2. Codex promtu çalıştırılacak mı; çalışırsa doğrudan `main`'de mi (her aşama hemen yayına çıkar), ayrı dalda mı?
   PR 7 ile aynı dosyalara dokunur, önce PR 7 sonuçlanmalı.
3. Uçuş alanındaki bir saniyelik yazılar ("Kıl payı!") da panele alınsın mı?
4. Eski dallar ve kökteki kullanılmayan iki PNG silinsin mi?
5. Yalnız bilgisayarda duran Ryu ve AstroBlok oyunları GitHub'da saklansın mı?

## Test ve yayın
```bash
npm start            # http://localhost:8080  (?hepsi bütün görevleri açar, ?cozum örnek çözümleri yükler)
npm run surum        # sürüm damgası; dosya değişince zorunlu
npm test             # hepsi geçmeli
npm run denetle      # kavramı atlayan kestirme var mı
npm run enkisa -- <id>   # yeni ya da değişen görevde
npm run arayuz       # 8 ekran boyutu; Playwright gerekir
```
Derleme yok. `main`'e giren her şey GitHub Pages ile bir iki dakikada yayına çıkar; ayrı bir yayın adımı yok.
Windows'ta `core.autocrlf=true` iken sürüm testi yerelde kırmızı görünebilir (README, "Yayın").

## Sıradaki işler
1. PR 7'yi incele, telefonda dene, Sinan'ın kararına göre sonuçlandır.
2. 30 Kasım'da değişen görevleri tarayıcıda oyna (liste raporda).
3. Codex promtundaki aşama 1 ve 2: oyun hissi ve eğlenceli kazalar.
4. Kalan öneriler: [docs/devir/yapilacaklar.md](docs/devir/yapilacaklar.md).

## Yalnız bilgisayarda duranlar
24 Aralık 2026'da Sinan'ın Windows bilgisayarlarından **birine** bakıldı; öteki bilgisayarlar denetlenmedi.
- **`CodePilot` klasörü:** 18 Kasım'dan kalma eski kopya (`claude/haiku-yeni-tasarim` dalında, `main`'in çok
  gerisinde). Commit edilmemiş değişiklik bulunmadı. GitHub'dan silinmiş şu dalların commit'leri orada duruyor:
  - `claude/gallant-tesla-butpkj` (`a3288c7`, 4 commit): **Ryu'nun Kod Macerası**, bu depoda bulunmayan ayrı bir oyun.
  - `claude/opus-yeni-tasarım` (`671dfb8`) ve `claude/haiku-yeni-tasarim` (`b860b2c`): kanat lazerinin iki
    denemesi. Lazerin başka bir sürümü `main`'de; gerek kalmadı.
- **`AstraCodePilot` klasörü:** "AstroBlok · Uzayda blok kodlama" adlı ayrı bir deneme oyunu (19 Kasım 2026).
  İçinde git yok, bu depoda da izi yok; tek kopya o klasör olabilir.

Bu klasörler silinmeden önce Sinan'a sorulmalı. Eski kopyada çalışmaya başlamadan önce
`git fetch origin && git switch main && git pull` gerekir.

## Yalnız eski hesapta duranlar
- **claude.ai sayfaları** (yalnız eski hesabın sahibine açık, yeni hesapta açılmaz):
  - [Bölüm zorluğu ve yıldız eşiği raporu](https://claude.ai/artifact/Np7ahV59sfbiCP3jPK58t3): kopyası [docs/devir/bolum-zorlugu-raporu.md](docs/devir/bolum-zorlugu-raporu.md).
  - [Kod Pilotu](https://claude.ai/artifact/NagGrMT6K6MoRMoUuAEWUD): oyunun 15 Kasım 2026 tarihli eski yayını; güncel hâli bu depo.
  - [KodRobot](https://claude.ai/artifact/UNRcGLhjqNSLE5Bxwpje89): kaldırılan eski oyun.
  - [Ryu Kod Macerası](https://claude.ai/artifact/MJrVXHBRgiSEEMWZK4xEAu): yukarıda anlatılan ayrı oyunun yayını.
- **Proje klasöründeki ekran görüntüleri** (yaklaşık 20 MB, önce/sonra kanıtları) depoya alınmadı: hepsi bitmiş
  işlere ait ve oyundan yeniden çekilebilir. Gemi konsept görseli alındı.
- Zamanlanmış görev yok.
