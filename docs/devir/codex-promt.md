# Kod Pilotu'nu daha zevkli yap

Bu depodaki **Kod Pilotu** oyununu, 8–12 yaşındaki bir çocuğun "bir görev daha" diyeceği kadar zevkli hale getirmeni istiyorum. Oyun bugün sağlam ve öğretici; eksik olan şey his. Senden beklediğim yeni özellik listesi doldurman değil, oyunu oynayıp neyin keyif verdiğini, neyin kuru kaldığını kendin görmen ve en çok keyif getiren şeyleri seçip gerçekten iyi yapman. Aşağıda bildiklerimi, fikirlerimi ve dokunulmaması gereken kuralları yazdım. Fikirler bir menüdür, sipariş listesi değil: daha iyisini bulursan onu yap, denediğinde tat vermeyeni at.

## Oyun ne, bugün nerede

Çocuk gemiyi elle sürmez. Blokları dizerek geminin otopilotunu yazar, **Uçur**'a basar ve programının uçuşunu izler. Gemi bir ızgarada sıra sıra ilerler; meteor, kristal, korsan, şarj istasyonu, mor işaret, kırılabilir ve demir kayalar vardır. Sekiz sektör sırayla sıralama, döngü, eğer/değilse, olana kadar, olaylar, değişkenler, fonksiyonlar ve büyük finali öğretir. Ana yolda 64 görev, yanında 38 yan görev var (tahmin turu, öteki yol, acil durum, silah görevi, Python bulmacası, gizli görev). Yıldızlar: çıkışa varmak 1, bütün kristaller +1, hedef blok sayısını aşmamak +1. Hikâyede kopilot robot **Bip**, kayıp mürettebat ve korsan **Kızıl Kanca** var. Köprüde hangar (yıldızla açılan renkler ve gövde biçimleri), günün dalgası, atölye (çocuk kendi görevini kurar ve bağlantıyla paylaşır), pilotlar, günlük ve veli paneli durur.

Önce `README.md` dosyasını baştan sona oku; dosya haritası, görev yazım biçimi ve bütün kurallar orada. Sonra oyunu gerçekten oyna: `npm start`, ardından `http://localhost:8080/?hepsi` (bütün görevler açık) ve `?cozum` (örnek çözümler yüklü). Her sektörden en az iki görevi, bir silah görevini, günün dalgasını, hangarı ve atölyeyi telefon boyunda (375×667 dik, 667×375 yatay) ve masaüstünde dene. Başarılı uçuşu da, kazayı da izle.

Kodun işine yarayacak yerleri:

- `src/engine/world.js` saf mantıktır, DOM bilmez; programı yürütür ve bir **olay listesi** üretir. `src/render/view.js` (three.js) bu olayları canlandırır. Yeni her mekanik önce motorda, testiyle doğar.
- `src/ui/game.js` görev ekranı, `src/ui/editor.js` blok düzenleyici, `src/ui/map.js` rota ekranı, `src/ui/overlay.js` kartlar ve konfeti, `src/ui/sfx.js` Web Audio ile üretilen sesler ve sektör müzikleri.
- Bugün zaten olanlar, tekrar yazma, üstüne koy: "Kıl payı!" yakın geçiş yazısı ve sesi, kristalde incelen ses, kazanınca konfeti ve yıldız sesi, en az blok rekoru, rütbe töreni, sektörler arası warp geçişi, pilot kamerası ve "İzle", geri sarma kaydırıcısı, uçuşta tehlikeyle artan müzik katmanı.

## Asıl hedef

Bu bir "yaz ve izle" oyunu. Keyif şu dört andan gelir, her kararı bunlara göre tart:

1. **Uçur'a basma anı.** Beklenti. Çocuk programına güveniyor mu, heyecanlanıyor mu?
2. **İzleme.** Program çalışırken ekranda olan şey seyirlik mi? Kendi yazdığı kodun bir şey başardığını hissediyor mu?
3. **Kaza.** Çocuk en çok burada vakit geçirir. Kaza cezaya değil, komik ve merak uyandıran bir şeye benzemeli: "neden oldu, bir daha deneyeyim".
4. **Kazanma ve sonrası.** Ödül hak edilmiş hissettirmeli ve bir sonraki göreve çekmeli.

Öğreticilik bozulmayacak: her görev tek bir kavramı gerçekten gerektirir. Eğlence kavramın üstüne biner, onu delmez.

## Fikir menüsü

### 1. His ve geri bildirim (kural değiştirmez, en ucuz ve en büyük kazanç)

- **Uçuşun ağırlığı:** harekette geminin yatması ve toparlanması, motor alevinin hıza göre uzaması, kaçışta kısa iz, sıra geçerken ızgarada hafif dalga. Kazada kısa donma (hit-stop), ekran sarsıntısı, parçaların savrulması. Son adımda çıkışa girerken yarım saniyelik ağır çekim ve kamera yaklaşması.
- **Program ile uçuş aynı ritimde:** çalışan blok her adımda nabız gibi atsın, döngü her turda sayacını göstersin, "eğer" bloğunda seçilen dal ışıldasın. Çocuk kodunun gemiyi hareket ettirdiğini gözüyle görsün.
- **Düzenleyicide dokunma zevki:** blok yerine otururken esneme ve tık sesi, art arda eklenen bloklarda yükselen nota, silinen bloğun çöpe uçması, program hazır olunca Uçur düğmesinin hafifçe canlanması. Android'de kısa titreşim (`navigator.vibrate`), yoksa sessizce atla.
- **Seriler:** art arda yakın geçişte büyüyen yazı ve yükselen ses ("Kıl payı!" → "Usta işi!" → "İnanılmaz!"), kristal zincirinde kuyruk gibi peşe takılan kristaller, lazerle tek atışta çok kaya kırınca ayrı bir patlama.
- **Ses:** her sektöre kendi kazanma ezgisi, Bip'e sentezlenmiş kısa bip-bop tepkileri (sevinç, şaşkınlık, "eyvah"), korsan görününce müzikte kısa bir vurgu, kalkışta motor sesi. Hepsi `sfx.js` içinde Web Audio ile üretilsin; ses dosyası ekleme.
- **Yaşayan sahne:** arka planda kuyruklu yıldız, uzaktan geçen korsan devriyesi, sektöre özgü olaylar (bulutsuda şimşek, enerji sektöründe nabız atan istasyonlar), kazanınca Atlas'tan gelen selam ışığı.

### 2. Kaza eğlenceli olsun

- Her başarısızlık türüne (meteor, duvar, demir, korsan, enerji bitti, pil bitti, depo taştı, yerinde sayma…) ayrı, kısa ve komik bir canlandırma ve Bip'ten o duruma özel bir cümle. Enerji bitince gemi öksürerek sönsün, duvara çarpınca sekip dönsün, yerinde sayınca Bip esnesin.
- **Kaza albümü:** çocuğun yaşadığı her farklı kaza türü albüme bir çıkartma olarak girsin ("12 kazadan 7'sini buldun"). Böylece başarısızlık da bir keşif olur ve çocuk kaybetmekten korkmaz. Bunu baştan sona iyi yap; bence menüdeki en değerli fikirlerden biri.
- Kazadan sonra tek dokunuşla "kazadan iki adım öncesine sar" kısayolu: sorunlu blok vurgulu açılsın.

### 3. Yeni alan öğeleri ve bloklar

Bir iki tanesini seç, az ama iyi yap. Her öğe belirlenimci olmalı (aynı program hep aynı sonucu verir), motorda yaşamalı ve bir kavramı zenginleştirmeli.

- **Solucan deliği çifti:** giren öteki uçtan çıkar. Sıralama ve döngü görevlerine yeni bir düşünme biçimi getirir.
- **Hız rampası:** üstünden geçen gemi iki sıra birden atlar; döngü sayısını değiştirir.
- **Devriye meteor:** her adımda bir şerit kayan kaya. "Olana kadar" ve yeni bir **bekle** bloğu için doğal bir neden.
- **Açılıp kapanan lazer kapısı:** zamanlama; "kapı açık mı?" sensörü.
- **İkiz gemi:** aynı program iki gemiyi birden uçurur, alanları farklıdır. İkisi de çıkışa varmalı. Sensöre bakan genel program yazmayı oyunun kendisi yapar.
- **Kurtarma kapsülü:** yoldaki kapsülü al, çıkışa götür; kapsül taşırken gemi kalkan açamaz ya da lazer atamaz gibi bir takasla.

### 4. Yeni görev türleri ve kipler

- **Sonsuz Dalga:** çocuk tek bir otopilot yazar, tohumlu üretecin (`src/content/gen.js`) ürettiği bitmeyen alanda gemi ne kadar uzağa giderse o kadar puan. Hız giderek artar, rekor saklanır, günün tohumu herkes için aynıdır. İyi yazılmış genel bir programın uzun uzun uçmasını izlemek bu oyunun en keyifli anı olabilir.
- **Ters görev:** program hazır ve kilitli; çocuk atölyedeki araçlarla alanı düzenler (iki kayayı taşır, bir kristal koyar) ki o program çıkışa varsın. Kod okumayı oyuna çevirir.
- **Kısalt bunu:** çalışan ama uzun bir program verilir, görev onu hedef sayıya indirmektir.
- **Kaptan dövüşü:** Kızıl Kanca ile iki üç aşamalı karşılaşma; her aşama programın bir parçasını sınar, kaptan her aşamada tepki verir.
- **Hayalet yarışı:** rekor programının hayalet gemisi yanında uçar; daha kısa program yazınca hayaleti geçersin.

### 5. Ödül ve ilerleme

- **Sonuç kartı bir tören olsun:** yıldızlar sırayla, nedenleriyle gelsin; yeni rekor, yeni çıkartma ve "sıradaki hangar parçasına 3 yıldız kaldı" çubuğu görünsün (`nextUnlock` hazır).
- **Hangarı zenginleştir:** motor izi biçimleri, patlama ve warp efektleri, kokpit maskotu, gemiye ad verme, gövde çıkartmaları. Bazıları yıldızla değil başarıyla açılsın ("ilk denemede geç", "bir sektörü hiç ipucu almadan bitir").
- **Başarımlar:** yıldızlardan ayrı, baskısız rozetler. Komik olanlar da olsun ("aynı meteora üç kez çarptın").
- **Rota ekranı yaşasın:** kurtarılan mürettebat el sallasın, tam yıldızlı sektörün gezegeni parlasın, toplam yıldız arttıkça gökyüzünde bir takımyıldız tamamlansın.
- **Bip'e kişilik:** tekrar etmeyen replikler, çocuğun oyun tarzına tepki ("yine en kısa yolu buldun!"), uzun aradan sonra hatırlama. Metinler kısa, sıcak, hiç azarlamayan.

## Korunacak kurallar

Bunlar pazarlık konusu değil; nedenleriyle yazıyorum ki sınırda kalan durumlarda doğru kararı ver.

- **Telefon uyumu.** Oyun çoğunlukla telefonda oynanıyor ve bu düzen çok emekle oturdu. Uçuş alanının üstünü hiçbir şey kapatmaz; Uçur düğmesi her boyda görünür; yatayda panel sağda, dikte altta çekmecedir. `tools/arayuz.js` içindeki bütün ekran boyutlarında (`tests/arayuz.test.js`) düzen bozulmamalı. Yeni her görsel öğeyi 375×667, 360×640, 375×560 (Safari çubuğu açık), 667×375 ve masaüstünde ekran görüntüsüyle doğrula.
- **Görev zorluğu kuralları.** Hedef blok sayısı (`par`) görevin gerçek en kısa çözümüdür; yeni ya da değişen her görevde `npm run enkisa -- <id>` çalıştır. Fonksiyon görevlerinde aynı fonksiyon en az iki yerden çağrılır ki fonksiyonlu yazım en kısa olsun. Her görevin alanı kendine özgüdür, her sektör sekiz görevlik sırasını korur (tanış, dene ×2, pekiştir ×3, hata avı, final). `npm run denetle` kavramı atlayan kestirme bulmamalı. Yeni blok ya da öğe eklersen `tools/enkisa.js` ve `tools/denetle.js` onu da tanımalı; arama uzayını büyüten her blok bu araçları yavaşlatır, hesaba kat.
- **Testler.** `npm test` ve `npm run denetle` her aşamanın sonunda yeşil. Yeni motor davranışı için `tests/` altına test yaz. Testi geçirmek için test silme ya da gevşetme; bir sayı bilerek değişiyorsa (toplam yıldız, görev sayısı) testi ve README'yi birlikte güncelle.
- **Kayıtlar.** İlerleme tarayıcıda `kodpilotu.v1` anahtarında durur. Eski kayıtlar açılmaya devam etmeli; yeni alanları varsayılan değerle ekle. Bir görevi baştan tasarlarsan `rev` değerini artır.
- **Teknik çerçeve.** Derleme adımı yok, yeni bağımlılık yok; düz ES modülleri ve `vendor/` içindeki three.js. Oyun çevrimdışı çalışır: eklediğin her dosya `sw.js` ve sürüm damgası düzenine girmeli. Göndermeden önce `npm run surum`.
- **Başarım.** Eski telefonlarda akıcı kalmalı. Efektler `?kalite=dusuk|orta|yuksek` düzeyine uysun, parçacıkları havuzdan kullan, `prefers-reduced-motion` açıksa sarsıntı ve ağır çekimi kapat. Hız 2× iken canlandırmalar uçuşu uzatmasın.
- **Çocuğa saygı.** Seri baskısı, geri sayım, kaçırma korkusu, sahte para birimi yok. Bugün "gün atlamak bir şey kaybettirmez" ilkesi var; koru. Hiçbir veri cihazdan çıkmaz.
- **Dil.** Arayüz metinleri ve kod yorumları Türkçe. Yeni metinler sesli okuma (`src/ui/voice.js`) ile de düzgün okunmalı.
- **Kapsam.** `kale/` (Şövalye Kalesi) ve `bilsem/` klasörlerine dokunma. Depodaki `CLAUDE.md` çalışma kurallarını izle.

## Çalışma sırası

1. **Oku ve oyna.** Sonra bana kısa bir plan yaz: oynarken en kuru bulduğun beş an, seçtiğin fikirler ve neden, bilerek dışarıda bıraktıkların. Onay bekleme, devam et.
2. **Aşama 1, his:** bölüm 1'deki geri bildirim işleri ve sonuç kartı töreni. Kural değişmez, risk düşük, etki büyük.
3. **Aşama 2, kaza:** kazaya özel canlandırmalar, Bip'in tepkileri ve kaza albümü.
4. **Aşama 3, yeni öğe:** seçtiğin bir ya da iki alan öğesi; motor, test, çizim, ses ve onları tanıtan 4–6 yan görev. Ana yoldaki 64 görevi zorunlu olmadıkça değiştirme.
5. **Aşama 4, yeni kip:** Sonsuz Dalga ya da senin daha iyi bulduğun bir kip.
6. **Aşama 5, ödül ve cilâ:** hangar, başarımlar, rota ekranı, Bip.

Her aşama kendi başına çalışır durumda bitsin ve ayrı commit olsun; bir aşama tat vermezse geri alınabilsin. Zaman yetmezse geniş ama yarım yerine dar ama parlak olanı seç: aşama 1 ve 2 eksiksiz bitmeden 3'e geçme.

## Bitti saymak için

- `npm test` ve `npm run denetle` yeşil, `npm run surum` çalıştırılmış, `npm run enkisa` yeni görevlerde hedeften kısa çözüm bulmuyor.
- Yukarıdaki ekran boyutlarında önce/sonra ekran görüntüleri alınmış; uçuş alanını kapatan, taşan ya da ekran dışında kalan hiçbir şey yok.
- Eski bir kayıtla açılınca ilerleme, yıldızlar ve programlar yerinde.
- Düşük kalitede ve 2× hızda uçuş akıcı; ses kapalıyken ve azaltılmış hareket açıkken oyun eksiksiz oynanıyor.
- `README.md` yeni öğeleri, kipleri ve sayıları anlatıyor.
- Son rapor: ne yaptın, neyi denedikten sonra attın ve neden, hangi fikirleri sonraya bıraktın, benim telefonda ilk bakmam gereken üç şey.

Son ölçüt şu: 1-1'i, 3-5'i ve 5-6'yı değişiklikten önce ve sonra oyna. Sonraki hâlinde Uçur'a basmak, izlemek, kaza yapmak ve kazanmak gözle görülür biçimde daha keyifli değilse iş bitmemiştir.
