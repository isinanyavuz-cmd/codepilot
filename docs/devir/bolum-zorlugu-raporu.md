> Bu dosya, 30 Kasım 2026 tarihli claude.ai raporunun depoya alınmış kopyasıdır. Baştaki
> "karar senin" bölümü sondaki **Güncelleme** ile kapandı; güncel olan sondaki bölümdür.

# Kod Pilotu: bölüm zorluğu ve yıldız eşiği raporu

30 Kasım 2026

## Özet

Program yazılan 92 bölümün 35'inde, önerilen blok sayısından (hedef) daha az blokla üç yıldız alınabiliyordu. En büyük farklar 6-2 ve 7-s bölümlerindeydi: hedef 12 blokken 5 blok yetiyordu. Senin örneğine uyan bölümler 4-6 ve 8-4: hedef 8, en kısa çözüm 5.

25 bölüm yeniden düzenlendi; bunlarda artık ya hedef gerçek en kısa çözüm ya da fark tek blok. Geriye iki küme kaldı: tek blok kazandıran 10 usta işi yazım ve fonksiyon öğreten 8 bölüm. Fonksiyon bölümleri senin kararını bekliyor (aşağıda).

## Düzeltilen bölümler

Sütunlar değişiklikten önceki durumu gösterir: hedef, o hedefle üç yıldız alan en kısa program ve o programın nasıl kaçtığı. Farkı büyük olan üstte.

| Bölüm | Hedef | En kısa | Nasıl aşılıyordu | Ne yapıldı | Yeni hedef |
| --- | --- | --- | --- | --- | --- |
| 6-2 Şarj Molaları | 12 | 5 | Molalar eşit aralıklı: iç içe döngüyle 3 adım uç, şarj et | İç içe döngü iskeleti hazır geliyor, çocuk şarjın yerini buluyor | 5 |
| 7-s Delici Manevra | 12 | 5 | Bütün kayalar baştan tek döngüyle vuruluyor | Duvarların arasına demir kondu, sıradaki duvar yan şeritte | 12 |
| 7-3 İki Tarif | 10 | 6 | İç içe iki döngü, fonksiyon yok | Paletten döngü çıktı, rota tekrar etmiyor | 12 |
| 4-6 Bulutsuda Sensörler | 8 | 5 | Halka hiç beklenmiyor; tuhaf bir tek sensörlü döngü yetiyor | Halkada sensörlerin göremediği bir dönüş ve kristal | 9 |
| 8-4 Mantık ve Savunma | 8 | 5 | Olay yok: kalkan döngüde tam zamanında açılıyor | Üç dalga; halkada VE koşulunun işlemediği bir dönüş | 9 |
| 7-g Sayı Alan Manevra | 9 | 6 | Rota rastlantıyla 5 adımda bir tekrar ediyor | Rota tekrar etmeyecek biçimde değişti | 9 |
| 4-3 İki Koşul Birlikte | 6 | 4 | Halka gereksiz, sürekli tekrarla yetiyor | Üç dalga; halkada sola dönüş | 7 |
| 4-5 İki Durak, 4-5-b Ters Duraklar | 8 | 6 | Tek dalga: rota beş hareketlik bir döngüyle ezberleniyor | Üç dalga, halkalar her dalgada başka sırada | 8 |
| 4-8 Bulutsu Finali | 8 | 6 | Halka gereksiz | Halkada sola dönüş ve kristal | 9 |
| 5-8 Korsan Finali, 8-1 Ana Gemiye Doğru | 10 | 8 | Halka gereksiz, sürekli tekrarla yetiyor | Halkada dönüş ve kristal | 11 |
| 5-a Korsan Baskını | 6 | 4 | Korsanların yanından zikzakla dolaşılıyor, kalkan yok | Korsanlar geçit tutuyor | 6 |
| 7-1, 7-2, 7-7 (zikzak) | 5 | 3 | Tek döngü yetiyor, fonksiyon gereksiz; ayrıca kendini çağıran manevra | Paletten döngü çıktı: tanımlayıp çağırmak elle yazmaktan kısa | 7, 8, 7 |
| 2-5 Üç Parça | 6 | 5 | İç içe döngü | Parçaların boyu 3, 3, 4 oldu | 6 |
| 2-s Duvar Kuşağı | 5 | 4 | İç içe döngü | Duvarlar iki sırada bir | 4 |
| 5-4 Meteor ve Korsan | 6 | 5 | Tek dalgaya özel rastlantı | Üç dalga | 6 |
| 5-5 İki Ayrı Haberci | 6 | 5 | Kalkan üç adımda bir açılıyor, olay yok | Üç dalga, aralıklar değişiyor | 6 |
| 5-s Korsan ve Kaya | 6 | 5 | Kalkan kaya olayına bağlanıyor | Kaya ve korsan sırası değişti | 6 |
| 6-3, 6-4, 6-7 | 6 | 5 | Düz uç eğerin dışına alınınca bir blok kısalıyor | Örnek çözüm kısa biçime çevrildi | 5 |
| 6-5 Gerektiği Kadar Şarj | 6 | 5 | 1 enerjiyle kalkıp her istasyonda 3 eklemek yetiyor | İkinci dalga eklendi; hiçbir sabit değer ikisini birden geçmiyor | 6 |

Motorda tek değişiklik var: bir manevra artık kendisini çağıramaz. Önceden bu, döngü olmayan bölümlerde döngü yerine kullanılabiliyordu.

## Bilerek bırakılanlar

**Tek blok kazandıran usta işi yazım (10 bölüm).** 4-1, 4-2, 4-3, 4-5, 4-5-b, 4-6, 4-8, 5-8, 8-1 ve 8-4 bölümlerinde uçuşun tamamı "sürekli tekrarla" içine alınırsa sondaki "sürekli düz uç" gerekmez. Bu, gizli görev Halka Zinciri'nin öğrettiği fikir; kavramı atlamıyor, bir blok kazandırıyor. Kapatmanın tek yolu alana sahte bir ikinci halka koymak, bu da bölümü bulandırır.

**Fonksiyon alıştırmaları (8 bölüm), karar senin.** Bir fonksiyonu tanımlayıp tek yerden çağırmak, aynı işi doğrudan yazmaktan her zaman 2 blok uzun. Bu yüzden şu bölümlerde fonksiyon kullanmayan çocuk hedeften az blokla üç yıldız alıyor:

| Bölüm | Hedef | Fonksiyonsuz |
| --- | --- | --- |
| 7-4 Akıllı Bir Fonksiyon | 8 | 6 |
| 7-5 İşarete Kadar Çağır | 7 | 5 |
| 7-6 Olay Fonksiyonu Çağırıyor | 10 | 8 |
| 8-2 Otopilotun Beyni | 8 | 6 |
| 8-5 Şarj Tarifin | 11 | 9 |
| 8-6 İki Fonksiyonlu Pilot | 12 | 8 |
| 8-7 Kalkıştan Önce Son Kontrol | 17 | 13 |
| 8-8 Ana Gemiye Dönüş | 17 | 13 |

Üç yol var. Olduğu gibi bırakmak: bölüm fonksiyonu yazdırır ama zorlamaz. Hedefi gerçek en kısaya indirmek: bu kez fonksiyon kullanan çocuk iki yıldızda kalır. Bölümleri, fonksiyon iki ayrı yerden çağrılacak biçimde yeniden kurmak (7-8 böyle): fonksiyon gerçekten kısaltır ama sekiz bölüm baştan tasarlanır.

**Kitaplık.** 7-8, 8-8 ve 8-g bölümlerinde daha önce kazanılmış manevra tanımlanmadan çağrılabildiği için hedeften 6 blok azı yetiyor (7-8: 13 yerine 7). Bu kitaplığın ödülü olarak tasarlanmış; dokunmadım.

## Nasıl ölçüldü

Yeni araç `npm run enkisa`, her bölümün paletiyle yazılabilen programları blok sayısına göre küçükten büyüğe eksiksiz dener ve bütün dalgaları bütün kristalleriyle geçen en kısa programı bulur. 92 bölümün 72'sinde sonuç kesin. Büyük paletli 20 bölümde tarama 5 ila 9 bloğa kadar eksiksiz; üstü için örnek çözüm budanarak üst sınır aranıyor, yani o bölümlerde gözden kaçan bir kısa çözüm ihtimali tam sıfır değil.

Testlere her bölüm için "hedeften kısa tam yıldızlı çözüm yok" denetimi eklendi. Yeni eklenen bir bölüm kolay kaçıyorsa testler kırılır. Bilerek bırakılan 18 bölüm, nedenleriyle araçtaki `KISA` listesinde.

## Güncelleme: fonksiyon bölümleri iki çağrı yeriyle yeniden kuruldu

Sinan'ın kararıyla ("iki çağrı yeriyle yeniden kur") fonksiyon öğreten bölümler yeniden düzenlendi. Yukarıda "karar bekliyor" diye geçen sekiz bölüm artık kapandı; bu bölüm onların yerine geçer. Değişiklik main dalında, commit 7ecc921.

**Düzeltme:** İlk raporda 7-8 ve 8-g için "sorun yok" yazmıştım. Yanlıştı: 7-8 hedef 13 iken 10 blokla, 8-g hedef 16 iken 13 blokla çözülebiliyordu. İkisi de bu turda yeniden kuruldu.

İki düzen kullanıldı:

- **Sayılı geçit:** güvenli uçuşu n kez çağır, sensörlerin göremediği bir dönüş yap, sonra sürekli çağır. Karar ağacı iki döngüde gerekir.
- **İki durak:** ilk halkaya kadar çağır ve sağa kaç, ikinci halkaya kadar çağır ve sola kaç, sonra sürekli çağır. Karar ağacı üç döngüde gerekir.

İki düzende de fonksiyonsuz yazım karar ağacını tekrar yazmak zorunda kalır ve hedefi aşar.

| Bölüm | Düzen | Hedef | Fonksiyonsuz yazım | Bulunan en kısa |
| --- | --- | --- | --- | --- |
| 7-4 Akıllı Bir Fonksiyon | Sayılı geçit | 11 | 13 | 11 |
| 7-5 İşarete Kadar Çağır | İki durak | 14 | 15 | 13 |
| 7-6 Olay ve Fonksiyon | Sayılı geçit | 13 | 15 | 13 |
| 7-8 Manevra Okulu Finali | İki durak | 16 | 17 | 15 |
| 8-2 Otopilotun Beyni | Sayılı geçit | 11 | 13 | 11 |
| 8-5 Şarjlı Geçit | Sayılı geçit | 14 | 16 | 14 |
| 8-6 Bileşik Koşullu Pilot | Sayılı geçit | 13 | 15 | 13 |
| 8-7 Kalkıştan Önce Son Kontrol | Sayılı geçit | 16 | 18 | 16 |
| 8-8 Ana Gemiye Dönüş | Sayılı geçit | 16 | 18 | 16 |
| 8-g Atlas'ın Kalbi | İki durak | 19 | 20 | 18 |

İki duraklı üç bölümde (7-5, 7-8, 8-g) hedeften bir blok kısa bir yazım kaldı: iki durak "sürekli tekrarla"nın içine alınınca sondaki döngü gereksizleşir. Bu yazım fonksiyonu yine kullanır ve yalnızca bir blok kazandırır; öteki "usta işi" yazımlarla aynı sınıfta kabul listesine alındı.

**Kanıtın sınırı:** Bu bölümlerin paleti büyük olduğu için eksiksiz tarama 5-6 bloğa kadar inebildi. Üstü için örnek çözümü budayan ve yeniden yazan arama kullanıldı (blok silme, fonksiyonu yerine açma, döngüyü sarma). Yani "bulunan en kısa" sütunu matematiksel kanıt değil, denenen bütün kısaltma yollarının sonucudur.

**Son durum:** 92 bölümde hedeften kısa yeni çözüm yok; 13 bölümde bir blokluk usta işi yazım bilerek bırakıldı. 524 testin hepsi geçiyor. Kitaplığında güvenli uçuş olan çocuk 7-8, 8-8 ve 8-g'de tanımı yazmadan çağırabilir; bu, kitaplığın ödülü olarak olduğu gibi duruyor. Değişen bölümler tarayıcıda elle oynanarak denenmedi.
