import test from 'node:test';
import assert from 'node:assert/strict';
import { programGunu, seans, cezalar, seansYapildi } from '../js/program.js';

const BAS = '2026-12-02'; // Çarşamba başladı

test('ilk gün: hafta 1, ay 1, A günü (Çarşamba)', () => assert.deepEqual(programGunu('2026-12-02', BAS), { hafta: 1, faz: 1, tip: 'A', bitti: false }));
test('perşembe B günü', () => assert.equal(programGunu('2026-12-03', BAS).tip, 'B'));
test('cumartesi dinlenme', () => assert.equal(programGunu('2026-12-05', BAS).tip, null));
test('sonraki pazartesi hafta 2', () => assert.equal(programGunu('2026-12-07', BAS).hafta, 2));
test('hafta 5 → faz 2, hafta 13 → faz 3', () => {
  assert.equal(programGunu('2026-12-28', BAS).hafta, 5); assert.equal(programGunu('2026-12-28', BAS).faz, 2);
  assert.equal(programGunu('2027-02-22', BAS).faz, 3);
});
test('26 haftadan sonra bitti', () => assert.equal(programGunu('2027-06-07', BAS).bitti, true));
test('başlamadan önce null', () => assert.equal(programGunu('2026-12-01', BAS), null));

test('faz 1 öğlen A: 3 hareket, 2 tur, her hareketin anlatımı ve videosu var', () => {
  const s = seans(1, 1, 'A', 'ogle');
  assert.equal(s.tur, 2); assert.equal(s.hareketler.length, 3);
  assert.ok(s.hareketler.every((h) => h.ad && h.nasil && h.video && h.miktar > 0));
});
test('haftalık ilerleme: aynı fazda sonraki hafta artış kadar fazla', () => {
  const h1 = seans(1, 1, 'B', 'ogle').hareketler[0], h2 = seans(1, 2, 'B', 'ogle').hareketler[0];
  assert.equal(h2.miktar, h1.miktar + h1.artis);
});
test('B öğlen şınav 8 tekrardan başlar (max 10)', () => {
  const s = seans(1, 1, 'B', 'ogle');
  assert.equal(s.hareketler[0].ad, 'Şınav'); assert.equal(s.hareketler[0].miktar, 8);
});

test('seansYapildi: eski kayıt (alan yok) iki seansı da yapılmış sayar', () => {
  assert.equal(seansYapildi({ tarih: 'x' }, 'ogle'), true);
  assert.equal(seansYapildi({ ogle: true }, 'aksam'), false);
  assert.equal(seansYapildi(undefined, 'ogle'), false);
  assert.equal(seansYapildi({}, 'ogle'), false);
  assert.equal(seansYapildi({ tarih: 'x', ceza: true }, 'ogle'), false);
});
test('ceza: önceki iş gününde kaçırılan seans', () => {
  assert.deepEqual(cezalar({ '2026-12-03': { ogle: true } }, '2026-12-04', BAS), [{ tarih: '2026-12-03', seans: 'aksam', tip: 'B' }]);
});
test('ceza: pazartesi, cumanın kaçırılanını getirir', () => {
  assert.deepEqual(cezalar({ '2026-12-04': { aksam: true } }, '2026-12-07', BAS), [{ tarih: '2026-12-04', seans: 'ogle', tip: 'A' }]);
});
test('ceza: her şey yapıldıysa yok', () => assert.deepEqual(cezalar({ '2026-12-03': { ogle: true, aksam: true } }, '2026-12-04', BAS), []));
test('ceza: başlangıç günü ceza yok', () => assert.deepEqual(cezalar({}, '2026-12-02', BAS), []));

import { akisIlerle } from '../js/program.js';
test('akış: tur içinde sıradaki hareket', () => assert.deepEqual(akisIlerle({ tur: 1, i: 0, asama: 'hareket' }, 2, 3), { tur: 1, i: 1, asama: 'hareket' }));
test('akış: tur sonu dinlenme, sonra 2. tur', () => {
  const d = akisIlerle({ tur: 1, i: 2, asama: 'hareket' }, 2, 3);
  assert.deepEqual(d, { tur: 2, i: 0, asama: 'dinlen' });
  assert.deepEqual(akisIlerle(d, 2, 3), { tur: 2, i: 0, asama: 'hareket' });
});
test('akış: son turun son hareketi bitti', () => assert.deepEqual(akisIlerle({ tur: 2, i: 2, asama: 'hareket' }, 2, 3), { tur: 2, i: 2, asama: 'bitti' }));
test('faz 2-3: tekrar 2 haftada bir artar', () => {
  const a = seans(2, 5, 'A', 'ogle').hareketler[0].miktar, b = seans(2, 6, 'A', 'ogle').hareketler[0].miktar, c = seans(2, 7, 'A', 'ogle').hareketler[0].miktar;
  assert.equal(b, a); assert.equal(c, a + 1);
});
test('10 dakikaya sığar: hiçbir hafta 3 turu ve 16 tekrarı (faz 3) geçmez, plank 60 sn tavan', () => {
  for (let w = 1; w <= 26; w++) {
    const f = w >= 13 ? 3 : w >= 5 ? 2 : 1;
    for (const t of ['A', 'B']) for (const s of ['ogle', 'aksam']) {
      const x = seans(f, w, t, s);
      assert.ok(x.tur <= 3, `h${w} tur ${x.tur}`);
      for (const h of x.hareketler) {
        if (h.birim === 'sn') assert.ok(h.miktar <= 60, `h${w} ${h.ad} ${h.miktar}`);
        else assert.ok(h.miktar <= (f === 3 ? 16 : 20), `h${w} ${h.ad} ${h.miktar}`);
      }
    }
  }
});
test('faz 3 hareketleri kendi adıyla ve tek taraflı', () => {
  const a = seans(3, 13, 'A', 'aksam').hareketler;
  assert.equal(a[0].ad, 'Bulgarian çömelme'); assert.equal(a[0].tek, true);
  assert.equal(seans(3, 13, 'B', 'ogle').hareketler[0].ad, 'Şınav (ayaklar yüksekte)');
  assert.equal(seans(2, 5, 'A', 'aksam').hareketler[0].ad, "Dumbbell'la çömelme");
});
import { testHaftasi } from '../js/program.js';
test('güç testi: başlangıç ve her 4 haftada bir + son hafta', () => {
  assert.deepEqual([1, 2, 4, 8, 12, 13, 24, 26].map(testHaftasi), [true, false, true, true, true, false, true, true]);
});

import { akisGeri } from '../js/program.js';
test('akış geri: tur içinde önceki hareket', () => assert.deepEqual(akisGeri({ tur: 1, i: 2, asama: 'hareket' }, 3), { tur: 1, i: 1, asama: 'hareket' }));
test('akış geri: dinlenmeden önceki turun son hareketine', () => assert.deepEqual(akisGeri({ tur: 2, i: 0, asama: 'dinlen' }, 3), { tur: 1, i: 2, asama: 'hareket' }));
test('akış geri: turun ilk hareketinden önceki turun son hareketine', () => assert.deepEqual(akisGeri({ tur: 2, i: 0, asama: 'hareket' }, 3), { tur: 1, i: 2, asama: 'hareket' }));
test('akış geri: en baştaysa yerinde kalır', () => assert.deepEqual(akisGeri({ tur: 1, i: 0, asama: 'hareket' }, 3), { tur: 1, i: 0, asama: 'hareket' }));
