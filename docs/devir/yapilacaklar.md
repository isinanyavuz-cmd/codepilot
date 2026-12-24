# Fikir ve iyileştirme listesi

27 Kasım 2026 incelemesinden kalanlar. Sinan önerilerin yapılmasını istedi; telefon ekranı, gezinme ve
arayüz testleri yapıldı, aşağıdakiler sonraya bırakıldı. Başlamadan önce PR 7 ve Codex işiyle çakışmayı denetle.

**Oyun hissi:** sonuç kartında yıldızların tek tek dolması ve somut hedef; kazada kendiliğinden geri sarma ve
hatalı bloğu vurgulama; dokunmatik titreşim ve blok yerleşme sesi; açılışta yükleme ekranı; gerçek telefonda
kare hızını ölçmek. (Codex promtu bu başlığı daha ayrıntılı işler: [codex-promt.md](codex-promt.md).)

**Öğretim:** Python satırını yazarak ya da sıralayarak çözme; değişken ve sayaca dayanan 9. sektör; veli
paneline haftalık özet.

**Bağlılık:** atölye görevlerine kısa paylaşım kodu ve rekor karşılaştırması; mürettebata sektör içi kısa
konuşmalar. (Günün Dalgası'na seri sayacı da önerilmişti; README'deki "gün atlamak bir şey kaybettirmez"
ilkesiyle çelişir.)

**Altyapı:** `src/ui/game.js` ve `src/render/view.js` dosyalarını bölmek; yerel kaydı açılışta doğrulamak
(inceleme sırasında doğrulama yalnız aktarma kodundaydı, önce bugünkü hâline bak); kökte duran ve hiçbir
yerde kullanılmayan `q-dusuk.png` ile `q-yuksek.png`; arayüz testinin GitHub'da da çalışması (Playwright
orada kurulu olmadığı için atlanıyor, yalnız yerelde çalışıyor).

**Erişilebilirlik:** yakınlaştırma kapalı, bloklar klavyeyle kullanılamıyor, odak çerçevesi yok.
