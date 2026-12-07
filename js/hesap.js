// BPT saf hesaplar — kaynaklar tasarım belgesinde (docs/superpowers/specs/2026-12-02-bpt-design.md)
export const AKTIVITE = 1.2;          // masa başı
export const ACIK = 500;              // AHA/ACC/TOS 2013
export const KCAL_KG = 7700;          // ~1 kg yağ
export const PROTEIN_GKG = 2.0;       // ISSN 1,6–2,2 g/kg aralığı, hedef kilo üzerinden
export const YAG_ORAN = 0.25;
export const PORSIYON = { kucuk: 0.7, normal: 1, buyuk: 1.3 };

const sayi = (x) => typeof x === 'number' && Number.isFinite(x) && x > 0;

export function bmr({ cinsiyet, kg, cm, yas }) {
  return 10 * kg + 6.25 * cm - 5 * yas + (cinsiyet === 'kadin' ? -161 : 5);
}

export function profilTamam(p) {
  return !!p && (p.cinsiyet === 'erkek' || p.cinsiyet === 'kadin') && sayi(p.kg) && sayi(p.cm) && sayi(p.yas) && sayi(p.hedefKg);
}

export function hedefler(p, elle = {}) {
  const harcama = Math.round(bmr(p) * AKTIVITE);
  const taban = sayi(elle.taban) ? Math.round(elle.taban) : (p.cinsiyet === 'kadin' ? 1200 : 1500);
  const kcal = sayi(elle.kcal) ? Math.round(elle.kcal) : Math.max(taban, harcama - ACIK);
  const protein = sayi(elle.protein) ? Math.round(elle.protein) : Math.round(p.hedefKg * PROTEIN_GKG);
  const yag = Math.round((kcal * YAG_ORAN) / 9);
  const karb = Math.max(0, Math.round((kcal - protein * 4 - yag * 9) / 4));
  return { harcama, kcal, taban, protein, yag, karb };
}

const r1 = (x) => Math.round(x);
const o1 = (x) => Math.round((x || 0) * 10) / 10; // makrolar bir ondalık (muz P 1,3 → 1'e yuvarlanmasın)
export function porsiyonUygula(yemekler, carpan) {
  return yemekler.map((y) => {
    const r = { ...y, gram: r1((y.gram || 0) * carpan), kcal: r1(y.kcal * carpan), p: o1(y.p * carpan), k: o1(y.k * carpan), y: o1(y.y * carpan) };
    if (y.alternatif) r.alternatif = { ...y.alternatif, kcal: r1(y.alternatif.kcal * carpan) };
    return r;
  });
}

// Her kalemin ne kadarı yendi/içildi — oranlar[i] yoksa tamamı; 0 = yemedim; 1'den büyük = daha fazla aldım
export function kalemOranUygula(yemekler, oranlar = []) {
  return yemekler.map((y, i) => ((oranlar[i] ?? 1) === 1 ? y : porsiyonUygula([y], oranlar[i])[0]));
}

export function toplamla(yemekler) {
  return yemekler.reduce((t, y) => ({ kcal: t.kcal + (y.kcal || 0), p: o1(t.p + (y.p || 0)), k: o1(t.k + (y.k || 0)), y: o1(t.y + (y.y || 0)) }), { kcal: 0, p: 0, k: 0, y: 0 });
}

// ---------- Miktar (− / +) ----------
// Kalemin tam hâli "adet olcu" kadardır (2 adet, 1 tabak, 3 dilim…); gösterilen miktar = adet × oran.
// 3 ve üstü sayılan şeylerde birer birer, diğerlerinde 1'e kadar çeyrek, 1'den sonra yarım adım.
export const MIKTAR_MAX = 20;
export function miktarDegistir(m, yon, adet = 1) {
  const e = 1e-6;
  let y;
  if (adet >= 3) y = yon > 0 ? Math.floor(m + e) + 1 : Math.ceil(m - e) - 1;
  else if (yon > 0) y = m < 1 - e ? Math.floor(m * 4 + e) / 4 + 0.25 : Math.floor(m * 2 + e) / 2 + 0.5;
  else y = m <= 1 + e ? Math.ceil(m * 4 - e) / 4 - 0.25 : Math.ceil(m * 2 - e) / 2 - 0.5;
  return Math.min(MIKTAR_MAX, Math.max(0, y));
}
export function oranAdim(kalem, oran, yon) {
  const adet = sayi(kalem?.adet) ? kalem.adet : 1;
  return miktarDegistir(adet * (oran ?? 1), yon, adet) / adet;
}
const KESIR = { 25: '¼', 5: '½', 75: '¾' };
export function miktarYazi(kalem, oran = 1) {
  const adet = sayi(kalem?.adet) ? kalem.adet : 1;
  const m = Math.round(adet * oran * 100) / 100;
  const tam = Math.floor(m), k = KESIR[String(Math.round((m - tam) * 100)).replace(/0$/, '')];
  const s = k ? `${tam || ''}${k}` : String(m).replace('.', ',');
  return `${s} ${kalem?.olcu || 'porsiyon'}`;
}

export function gunToplam(ogunler) {
  return toplamla(ogunler.map((o) => o.toplam || {}));
}

function gunEkle(tarih, n) {
  const [y, a, g] = tarih.split('-').map(Number);
  return tarihAnahtar(new Date(y, a - 1, g + n, 12));
}

// gunler: [{tarih, alinan}] — yalnız kaydı olan günler.
// Hedefin üstündeki fazla (kalori borcu) TAMAMEN ertesi günün hedefinden düşülür; hedef tabanın altına inemezse
// kalan borç kaybolmaz, bir sonraki güne geçer. Kayıtsız günde borç olduğu gibi taşınır. Hedefin altında kalmak borç doğurmaz.
export function gunlukHedefler(gunler, hedefKcal, taban) {
  const sirali = [...gunler].sort((a, b) => a.tarih.localeCompare(b.tarih));
  const sonuc = {};
  if (!sirali.length) return sonuc;
  const alinan = Object.fromEntries(sirali.map((g) => [g.tarih, g.alinan]));
  const son = gunEkle(sirali.at(-1).tarih, 1);
  let borc = 0;
  for (let t = sirali[0].tarih; t <= son; t = gunEkle(t, 1)) {
    const hedef = Math.max(taban, hedefKcal - borc);
    const dusulen = hedefKcal - hedef;
    sonuc[t] = { hedef, devir: borc, alinan: alinan[t] ?? null };
    if (alinan[t] == null) continue; // kayıt yok: borç aynen sonraki güne
    borc = Math.max(0, borc - Math.max(0, dusulen)) + Math.max(0, alinan[t] - hedef);
  }
  return sonuc;
}

// Seçilen günlerdeki planlanan açık (harcama − hedef) ile gerçekte verilen açık (harcama − alınan) farkı
export function haftaOzeti(gunler, harcama, hedefKcal) {
  const gun = gunler.length;
  const planlanan = Math.round((harcama - hedefKcal) * gun);
  const verilen = Math.round(gunler.reduce((t, g) => t + (harcama - g.alinan), 0));
  return { gun, planlanan, verilen, eksik: Math.max(0, planlanan - verilen) };
}

export function kgKarsiligi(kcal) { return kcal / KCAL_KG; }

export function kocHesap(ogunler, hedef) {
  const alinan = ogunler.reduce((s, o) => s + (o.kcal || 0), 0);
  const fark = alinan - hedef;
  if (fark <= 0 || !ogunler.length) return { alinan, fark, oneri: null };
  const yeten = ogunler.filter((o) => o.kcal >= fark).sort((a, b) => a.kcal - b.kcal);
  const sec = yeten[0] || [...ogunler].sort((a, b) => b.kcal - a.kcal)[0];
  return { alinan, fark, oneri: { ogunId: sec.id, ad: sec.ad, kcal: sec.kcal, kg: kgKarsiligi(sec.kcal) } };
}

export function tarihAnahtar(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function trSayi(n, ondalik = 0) {
  return Number(n).toLocaleString('tr-TR', { minimumFractionDigits: ondalik, maximumFractionDigits: ondalik });
}

// Kullanıcının günü sabah 06:00'da başlar (yatış saati değişken) — 06:00 öncesi önceki güne yazılır
export const GUN_BASI_SAAT = 6;
export function gunAnahtari(d = new Date()) {
  return tarihAnahtar(new Date(d.getTime() - GUN_BASI_SAAT * 3600e3));
}

// Kaydın yazılacağı gün: geçmiş bir güne bakılıyorsa (en eski güne kadar) o gün, yoksa bugün. Yarına kayıt yazılmaz.
export function kayitGunu(secili, bugun, enEski) {
  return secili && secili < bugun && secili >= enEski ? secili : bugun;
}

// Kayıtlı üründen (paket etiketi ya da elle) tek porsiyonluk kalem
// u: { ad, tip, birim:'g'|'ml', kcal,p,k,y (100 birim başına), porsiyon (bir seferde ne kadar) } ya da { ad, porsiyonKcal, porsiyonP… }
export function urunKalem(u) {
  const r = Math.round;
  if (u.porsiyonKcal != null) {
    return { ad: u.ad, tip: u.tip || 'icecek', birim: u.birim || 'ml', gram: u.porsiyon || 0, kcal: r(u.porsiyonKcal), p: o1(u.porsiyonP), k: o1(u.porsiyonK), y: o1(u.porsiyonY), urun: true };
  }
  const f = (u.porsiyon || 0) / 100;
  return { ad: u.ad, tip: u.tip || 'yemek', birim: u.birim || 'g', gram: u.porsiyon || 0, kcal: r(u.kcal * f), p: o1(u.p * f), k: o1(u.k * f), y: o1(u.y * f), urun: true };
}

// Öğün kaydından sonra tek cümlelik yön gösterici (gün toplamı top, hedefler h, o günün kcal hedefi)
export function ogunSonrasiIpucu(top, h, hedef) {
  const yuzde = (a, b) => Math.round((a / Math.max(1, b)) * 100);
  const kc = yuzde(top.kcal, hedef), kb = yuzde(top.k, h.karb), pr = yuzde(top.p, h.protein), yg = yuzde(top.y, h.yag);
  if (top.kcal > hedef) return `Bugünkü hedefi ~${Math.round(top.kcal - hedef)} kcal aştın; bu fazla yarının hedefinden düşülecek. Bugün kalanı su, çay ya da sade kahveyle geçir.`;
  if (kb - kc >= 20) return `Karbonhidratın %${kb} doldu ama kalorinin %${kc}'i gitti. Sonraki öğün protein ağırlıklı olsun: yumurta, tavuk, ton balığı, yoğurt, lor.`;
  if (yg - kc >= 25) return `Yağın %${yg} doldu, kalorinin %${kc}'i. Sonraki öğünde kızartma, peynir ve sostan uzak dur; ızgara ve sebze seç.`;
  if (kc >= 40 && kc - pr >= 25) return `Kalorinin %${kc}'i gitti ama protein %${pr}'de. Sonraki öğüne bir protein kaynağı ekle.`;
  return null;
}

// Son 30 dakikada aynı adlı kalem eklenmiş mi? (çift kayıt uyarısı) → eşleşen ad ya da null
export function ciftKayit(ogunler, yeniler, simdi = Date.now()) {
  const kucuk = (s) => String(s).toLocaleLowerCase('tr-TR').trim();
  const adlar = new Set(yeniler.map((y) => kucuk(y.ad)));
  for (const o of ogunler) {
    if (!(simdi - (o.zaman || 0) <= 30 * 60e3)) continue;
    const es = (o.yemekler || []).find((y) => adlar.has(kucuk(y.ad)));
    if (es) return es.ad;
  }
  return null;
}

// Tabaktaki tek bir kalemden "biraz daha aldım": tam kalem y'den (porsiyon uygulanmış, oran uygulanmamış)
// miktar: 'kasik' (1 yemek kaşığı ~15 g), sayı (0.25 / 0.5 / 1 = aynısı kadar)
export const KASIK_G = 15;
export function ekKalem(y, miktar) {
  const carpan = miktar === 'kasik' ? (y.gram > 0 ? Math.min(1, KASIK_G / y.gram) : 0.1) : miktar;
  const r = porsiyonUygula([y], carpan)[0];
  return { ...r, gram: miktar === 'kasik' && y.gram > 0 ? Math.min(KASIK_G, y.gram) : r.gram };
}
