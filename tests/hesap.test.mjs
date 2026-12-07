import test from 'node:test';
import assert from 'node:assert/strict';
import { miktarDegistir, oranAdim, miktarYazi, toplamla, ekKalem, ogunSonrasiIpucu, ciftKayit, haftaOzeti, urunKalem, kalemOranUygula, gunAnahtari, kayitGunu, bmr, hedefler, porsiyonUygula, gunToplam, gunlukHedefler, kocHesap, kgKarsiligi, tarihAnahtar, trSayi, profilTamam } from '../js/hesap.js';

test('bmr erkek', () => assert.equal(bmr({ cinsiyet: 'erkek', kg: 90, cm: 180, yas: 30 }), 1880));
test('bmr kadin', () => assert.equal(bmr({ cinsiyet: 'kadin', kg: 70, cm: 165, yas: 30 }), 1420.25));
test('hedefler erkek', () => {
  const h = hedefler({ cinsiyet: 'erkek', kg: 90, cm: 180, yas: 30, hedefKg: 78 });
  assert.equal(h.harcama, 2256); assert.equal(h.kcal, 1756); assert.equal(h.taban, 1500);
  assert.equal(h.protein, 156); assert.equal(h.yag, 49);
  assert.equal(h.karb, Math.round((1756 - 156 * 4 - 49 * 9) / 4));
});
test('hedef tabanın altına inmez', () => {
  assert.equal(hedefler({ cinsiyet: 'kadin', kg: 50, cm: 150, yas: 60, hedefKg: 48 }).kcal, 1200);
});
test('porsiyon büyük', () => assert.deepEqual(
  porsiyonUygula([{ ad: 'Kek', gram: 100, kcal: 300, p: 5, k: 40, y: 14 }], 1.3),
  [{ ad: 'Kek', gram: 130, kcal: 390, p: 6.5, k: 52, y: 18.2 }]));
test('gün toplamı', () => assert.deepEqual(
  gunToplam([{ toplam: { kcal: 100, p: 1, k: 2, y: 3 } }, { toplam: { kcal: 50, p: 1, k: 1, y: 1 } }]),
  { kcal: 150, p: 2, k: 3, y: 4 }));
test('koç: hedefe indiren en küçük öğün', () => {
  const o = [{ id: 'a', ad: 'Pilav', kcal: 700 }, { id: 'b', ad: 'Kek', kcal: 300 }, { id: 'c', ad: 'Çay', kcal: 40 }];
  const k = kocHesap(o, 800);
  assert.equal(k.fark, 240); assert.equal(k.oneri.ad, 'Kek'); assert.equal(trSayi(k.oneri.kg, 2), '0,04');
});
test('koç: hedefteyse öneri yok', () => assert.equal(kocHesap([{ id: 'a', ad: 'X', kcal: 500 }], 800).oneri, null));
test('kg karşılığı', () => assert.equal(kgKarsiligi(7700), 1));
test('tarih anahtarı gece yarısı', () => assert.equal(tarihAnahtar(new Date(2026, 11, 3, 0, 30)), '2026-12-03'));
test('trSayi binlik', () => assert.equal(trSayi(1756), '1.756'));
test('profil eksik', () => assert.equal(profilTamam({ cinsiyet: 'erkek', kg: 90, cm: 180, yas: 30 }), false));
test('profil tam', () => assert.equal(profilTamam({ cinsiyet: 'erkek', kg: 90, cm: 180, yas: 30, hedefKg: 78 }), true));
test('gün 06:00da başlar: 05:59 önceki gün', () => assert.equal(gunAnahtari(new Date(2026, 11, 3, 5, 59)), '2026-12-02'));
test('gün 06:00da başlar: 06:00 yeni gün', () => assert.equal(gunAnahtari(new Date(2026, 11, 3, 6, 0)), '2026-12-03'));
test('gün 06:00: ay başı', () => assert.equal(gunAnahtari(new Date(2026, 11, 1, 2, 0)), '2026-11-30'));
test('porsiyon alternatifi de ölçekler', () => assert.equal(
  porsiyonUygula([{ ad: 'Kahve', gram: 200, kcal: 70, p: 4, k: 6, y: 3, alternatif: { ad: 'Sade', kcal: 10 } }], 1.3)[0].alternatif.kcal, 13));
test('kalem oranı: yarım meyve suyu', () => {
  const r = kalemOranUygula([{ ad: 'Meyve suyu', gram: 200, kcal: 100, p: 0, k: 24, y: 0 }, { ad: 'Simit', gram: 80, kcal: 224, p: 6, k: 44, y: 3 }], [0.5]);
  assert.equal(r[0].kcal, 50); assert.equal(r[0].gram, 100); assert.equal(r[0].k, 12); assert.equal(r[1].kcal, 224);
});
test('üründen kalem: 2 g granül kahve', () => assert.deepEqual(
  urunKalem({ ad: 'Granül Kahve', tip: 'icecek', birim: 'g', kcal: 118, p: 7.8, k: 3.1, y: 0.2, porsiyon: 2 }),
  { ad: 'Granül Kahve', tip: 'icecek', birim: 'g', gram: 2, kcal: 2, p: 0.2, k: 0.1, y: 0, urun: true }));
test('üründen kalem: kremalı 18 g', () => assert.equal(urunKalem({ ad: 'Kremalı', birim: 'g', kcal: 520, p: 3, k: 60, y: 30, porsiyon: 18 }).kcal, 94));
test('üründen kalem: elle porsiyon kcal (çay)', () => assert.equal(urunKalem({ ad: 'Çay', porsiyonKcal: 2, tip: 'icecek' }).kcal, 2));

test('fazla tamamen ertesi güne geçer', () => {
  const r = gunlukHedefler([{ tarih: '2026-12-01', alinan: 2056 }, { tarih: '2026-12-02', alinan: 1456 }], 1756, 1200);
  assert.equal(r['2026-12-02'].devir, 300); assert.equal(r['2026-12-02'].hedef, 1456);
  assert.equal(r['2026-12-03'].devir, 0);
});
test('tabana takılan borç kaybolmaz, sonraki güne geçer', () => {
  const r = gunlukHedefler([{ tarih: '2026-12-01', alinan: 2756 }, { tarih: '2026-12-02', alinan: 1200 }], 1756, 1200);
  assert.equal(r['2026-12-02'].devir, 1000); assert.equal(r['2026-12-02'].hedef, 1200);
  assert.equal(r['2026-12-03'].devir, 444); assert.equal(r['2026-12-03'].hedef, 1312);
});
test('hedefin altında kalmak borç doğurmaz', () => {
  const r = gunlukHedefler([{ tarih: '2026-12-01', alinan: 1000 }], 1756, 1200);
  assert.equal(r['2026-12-02']?.devir ?? 0, 0);
});
test('kayıtsız günde borç olduğu gibi taşınır', () => {
  const r = gunlukHedefler([{ tarih: '2026-12-01', alinan: 2056 }, { tarih: '2026-12-03', alinan: 1756 }], 1756, 1200);
  assert.equal(r['2026-12-03'].devir, 300);
});
test('ay sonu geçişi', () => assert.equal(gunlukHedefler([{ tarih: '2026-11-30', alinan: 2056 }], 1756, 1200)['2026-12-01'].devir, 300));
test('alt sınır elle 1200', () => assert.equal(hedefler({ cinsiyet: 'erkek', kg: 90, cm: 180, yas: 30, hedefKg: 78 }, { taban: 1200 }).taban, 1200));
test('haftalık açık özeti', () => {
  const o = haftaOzeti([{ tarih: '2026-11-30', alinan: 2056 }, { tarih: '2026-12-01', alinan: 1600 }], 2256, 1756);
  assert.deepEqual(o, { gun: 2, planlanan: 1000, verilen: 856, eksik: 144 });
});
test('ipucu: karbonhidrat erken doldu', () => {
  const m = ogunSonrasiIpucu({ kcal: 600, p: 20, k: 110, y: 15 }, { kcal: 1700, protein: 150, karb: 165, yag: 47 }, 1700);
  assert.match(m, /Karbonhidrat/); assert.match(m, /protein/i);
});
test('ipucu: hedef aşıldı', () => assert.match(ogunSonrasiIpucu({ kcal: 1800, p: 150, k: 150, y: 50 }, { kcal: 1700, protein: 150, karb: 165, yag: 47 }, 1700), /aştın/));
test('ipucu: dengeli ise yok', () => assert.equal(ogunSonrasiIpucu({ kcal: 500, p: 45, k: 50, y: 14 }, { kcal: 1700, protein: 150, karb: 165, yag: 47 }, 1700), null));
test('çift kayıt: 30 dk içinde aynı ad', () => {
  const o = [{ zaman: 1000000, yemekler: [{ ad: 'Beyaz Peynir' }] }];
  assert.equal(ciftKayit(o, [{ ad: 'beyaz peynir' }], 1000000 + 20 * 60e3), 'Beyaz Peynir');
  assert.equal(ciftKayit(o, [{ ad: 'beyaz peynir' }], 1000000 + 40 * 60e3), null);
});
test('ek kalem: 1 kaşık ve yarım', () => {
  const y = { ad: 'Bulgur salatası', gram: 150, kcal: 240, p: 6, k: 36, y: 8 };
  const k = ekKalem(y, 'kasik');
  assert.equal(k.gram, 15); assert.equal(k.kcal, 24); assert.equal(k.ad, 'Bulgur salatası');
  assert.equal(ekKalem(y, 0.5).kcal, 120);
  assert.equal(ekKalem(y, 1).kcal, 240);
});
test('makro bir ondalık kalır (muz P 1,3)', () => {
  const m = { ad: 'Muz', adet: 1, olcu: 'adet', gram: 118, kcal: 105, p: 1.3, k: 27, y: 0.4 };
  assert.equal(kalemOranUygula([m], [2])[0].p, 2.6);
  assert.equal(toplamla([m, m, m]).p, 3.9);
});
test('miktar: 1 tabaktan yarım daha', () => {
  assert.equal(miktarDegistir(1, 1), 1.5); assert.equal(miktarDegistir(1.5, 1), 2);
  assert.equal(miktarDegistir(1, -1), 0.75); assert.equal(miktarDegistir(0.25, -1), 0); assert.equal(miktarDegistir(0, -1), 0);
  assert.equal(miktarDegistir(0, 1), 0.25); assert.equal(miktarDegistir(1.5, -1), 1); assert.equal(miktarDegistir(20, 1), 20);
});
test('miktar: 6 köfte birer birer', () => {
  assert.equal(miktarDegistir(6, -1, 6), 5); assert.equal(miktarDegistir(6, 1, 6), 7); assert.equal(miktarDegistir(1, -1, 6), 0);
  const k = { adet: 6, olcu: 'adet' };
  const o = oranAdim(k, 1, -1);
  assert.equal(miktarYazi(k, o), '5 adet');
  assert.equal(miktarYazi(k, oranAdim(k, o, -1)), '4 adet');
});
test('miktar yazısı', () => {
  assert.equal(miktarYazi({ adet: 1, olcu: 'tabak' }, 1.5), '1½ tabak');
  assert.equal(miktarYazi({}, 0.25), '¼ porsiyon');
  assert.equal(miktarYazi({ adet: 2, olcu: 'adet' }, 1), '2 adet');
  assert.equal(miktarYazi({ adet: 2, olcu: 'adet' }, 0.75), '1½ adet');
});

test('kayıt günü: gün seçili değilse bugün', () => assert.equal(kayitGunu(null, '2026-12-07', '2026-11-16'), '2026-12-07'));
test('kayıt günü: dün seçiliyse düne yazılır', () => assert.equal(kayitGunu('2026-12-06', '2026-12-07', '2026-11-16'), '2026-12-06'));
test('kayıt günü: yarın seçiliyse bugüne yazılır', () => assert.equal(kayitGunu('2026-12-08', '2026-12-07', '2026-11-16'), '2026-12-07'));
test('kayıt günü: 21 günden eskiye yazılmaz', () => assert.equal(kayitGunu('2026-11-15', '2026-12-07', '2026-11-16'), '2026-12-07'));
test('kayıt günü: sınır günü dahil', () => assert.equal(kayitGunu('2026-11-16', '2026-12-07', '2026-11-16'), '2026-11-16'));
