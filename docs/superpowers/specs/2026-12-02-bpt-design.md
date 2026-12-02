# BPT (Benim Personal Training) — Tasarım (2026-12-02)

Ad: **BPT** (kullanıcı koydu). Tema: **koyu tema** (varsayılan ve tek tema; kullanıcı istedi).

## Amaç ve neden
Kullanıcıya özel, ücretsiz kişisel antrenör/beslenme uygulaması. Piyasadakiler ücretli. Asıl hedef: kilo vermek, gün gün gelişmek.
**En önemli ilke:** kullanıcı kayıt tutmayı sevmiyor — yemek kaydı = sadece fotoğraf çekmek.

Kullanıcı: evden günde 10 saat çalışıyor; öğle arasında en fazla ~30 tekrar, 7 kg dumbbell; iş sonrası kısa süre; haftada 5 gün; sakatlık yok; çok sigara içiyor. Boy/kilo/yaş/ölçüleri uygulama ilk açılışta soracak.

## Hedefler
- 📷 Fotoğraf → Gemini yemek(ler)i, gramı, kcal, protein/karbonhidrat/yağı tahmin eder → günlük hedeften düşülür.
- Bugün ekranı: kalan kcal + P/K/Y çubukları + öğün listesi, tek büyük 📷 butonu.
- Gün sonu koçu: "1400 aldın, hedef 1200. 300 kcal'lik kek yerine X yeseydin hedefte kalırdın; kek olmasa ~0,04 kg daha verecektin" gibi somut, hesaplı, motive edici yorum.
- Fazla kalori devri: dünün fazlası sonraki günlerin hedefinden düşülür.
- Antrenman sayfası: günün programı hazır gelir, bitince tek dokunuş "✓ Yaptım". (Program içeriği ayrıca, kullanıcıyla detaylı konuşularak yazılacak — bu dokümanın kapsamı dışında.)
- Gelişim: kilo grafiği, haftalık özet, hedefe tahmini varış.
- Ayarlar → 🤖 Claude Notları (KorkmazGider'deki gibi tam sayfa); Claude verileri bilgisayardan okuyabilir.

## Hedef olmayanlar (v1)
Barkod okuma, besin veritabanında arama, sosyal özellik, push bildirim, Apple Health entegrasyonu, sigara takibi.

## Anti-hedefler (çalışsa bile başarısızlık sayılır)
- Kullanıcıdan form doldurmasını istemek (fotoğraf sonrası en fazla tek dokunuş).
- Tahmini kesin bilgi gibi göstermek (değerler "~" ile, güven düşükse belirtilir).
- Sağlıksız düşük kaloriye itmek.

## Yaklaşımlar
- **A) KorkmazGider yığını — SEÇİLDİ (kullanıcı onayladı):** PWA (GitHub Pages) + Firebase (Auth + Firestore) + Gemini REST (AI Studio anahtarı). Veri kalıcı, Claude veriyi okuyabilir, KorkmazGider parçaları (görsel okuma `ses.js`, güncelleme, sağa çekip geri) yeniden kullanılır.
- B) Sadece telefonda (localStorage): iOS Safari kullanılmayan sitenin verisini silebiliyor; Claude veriyi göremez. Elendi.
- C) Native App Store uygulaması: Apple geliştirici ücreti (~99 $/yıl). "Ücretsiz" isteğine aykırı. Elendi.
- Görsel tanıma için Claude API: kullanım başına ücretli, ücretsiz katman yok. Gemini seçildi (kullanıcı onayladı).

## Hesaplama kuralları (kaynaklı)
- **Bazal metabolizma:** Mifflin-St Jeor (bireysel doğrulukta en iyi bilinen denklem; ~%70-80 kişide ±%10).
  Erkek: 10·kg + 6,25·cm − 5·yaş + 5; Kadın: … − 161.
- **Günlük harcama:** BMR × 1,2 (masa başı), her gün aynı. *Claude’un kararı:* antrenman kalorisi ayrıca "geri eklenmez", katsayıya dahil (7 kg × 30 tekrar düşük harcama; tahmin şişirmesin).
- **Hedef:** harcama − 500 kcal (AHA/ACC/TOS 2013 kılavuzu). **Taban:** kadın 1200, erkek 1500 kcal — altına inilmez (kılavuzdaki aralıkların alt ucu; "mutlak güvenlik sınırı" iddiası birincil kaynakta doğrulanamadı, yine de muhafazakâr taban).
- **Protein:** ISSN aralığı 1,6–2,2 g/kg. *Claude'un kararı:* hedef kilo × 2,0 g (fazla kiloluda mevcut kiloyla aşırı çıkmasın).
- **Makrolar:** *Claude’un kararı:* yağ = hedef kcal’nin %25’i (÷9), karbonhidrat = kalan kcal (÷4).
- **Kilo karşılığı:** ~7700 kcal ≈ 1 kg yağ (yaklaşık; koç metinlerinde "~" ile).
- **Devir:** fazla kalori 3 güne eşit bölünerek düşülür; günlük hedef tabanın altına inmez, sığmayan kısım düşülmez. Eksik alım sonraki güne ödül olarak eklenmez.

## Ekranlar
Alt menü: **Bugün · Antrenman · Gelişim**, sağ üst ⚙️ Ayarlar.

```
Bugün
┌──────────────────────────┐
│   Kalan  ~430 kcal       │  (halka)
│ P ▓▓▓▓░ 92/150g          │
│ K ▓▓▓░░ 110/140g         │
│ Y ▓▓░░░ 30/50g           │
│ Dünden devir: −70 kcal   │
├──────────────────────────┤
│ 🖼 12:40 Tavuk pilav ~620│
│ 🖼 16:10 Kek ~300        │
├──────────────────────────┤
│        [ 📷 ]            │  (büyük, altta sabit)
└──────────────────────────┘
```

- **📷 akışı:** kamera/galeri → görsel 1600px JPEG → Gemini JSON `{yemekler:[{ad, gram, kcal, p, k, y}], guven, not}` → tek ekran: tahmin + porsiyon **Küçük / Normal / Büyük** (×0,7 / ×1 / ×1,3), Normal varsayılan → Kaydet. Saat otomatik. 200px küçük resim base64 Firestore'da (Firebase Storage ücretsiz planda yok). Yedek: alttaki çubuktan yazarak/dikteyle ekleme ("2 çay şekerli"), aynı Gemini akışı.
- Kayda dokununca düzenle/sil (sola çek sil).
- **Gün sonu koçu:** "Günü bitir" butonu ya da ertesi gün ilk açılışta. Sayılar uygulamada hesaplanır (fazla, hangi öğün çıkarılsa ne olurdu, kg karşılığı); Gemini yalnızca daha iyi alternatif öğün önerisi ve motive edici Türkçe metni yazar. Sigara bilgisi koça bağlam olarak verilir.
- **Antrenman:** bugünün programı (hareket, set×tekrar, ağırlık), "✓ Yaptım", haftalık 5 günden kaçı yapıldı. Program verisi ayrı bir dosyada (`program.js`), sonra doldurulacak.
- **Gelişim:** kilo çizgi grafiği, haftalık ortalama kcal ve hedefte kalınan gün sayısı, tahmini hedef tarihi. Kilo girişi: haftada bir "Tartıldın mı?" kartı, tek sayı.
- **Ayarlar:** profil (boy, kilo, yaş, cinsiyet, hedef kilo, ölçüler), hesaplanan hedefler (elle değiştirilebilir), Gemini anahtarı, 🤖 Claude Notları, Uygulamayı Güncelle.
- **İlk açılış:** giriş + profil soruları (tek ekran), sonra Bugün.

## Teknik
- Klasör `Desktop\bpt`, GitHub `Kaan-Korkmaz/bpt` (public), GitHub Pages.
- *Claude'un kararı:* Firebase projesi KorkmazGider ile aynı (`korkmazgider-caab2`): aynı giriş hesabı çalışır, servis anahtarıyla okuma zaten kurulu, yeni konsol kurulumu gerekmez. Veri `fit/{uid}` (profil, hedefler, claudeNotlar) + alt koleksiyonlar `ogunler`, `kilolar`, `antrenmanlar`, `gunler` (gün sonu özeti/devir). Kurallar: `fit/{uid}/**` yalnız sahibi; konsolda yayınlanacak (mevcut kurallara ek).
- Gemini: KorkmazGider `ses.js` model listesi + 25 sn zaman aşımı deseni.
- `sw.js` SURUM ile güncelleme, açılışta otomatik sürüm kontrolü.
- Okuma betiği: `~/.korkmazgider/oku.mjs`'e `fit` modu (sadece okur).
- Hesaplamalar (`hesap.js`) saf fonksiyon + `npm test`.

## Yapıcıya kalanlar
Koyu temanın renk ve tasarım dili (sportif, KorkmazGider’den ayrışan), grafik kütüphanesi seçimi, Gemini istem metinleri, boş durum ekranları.
