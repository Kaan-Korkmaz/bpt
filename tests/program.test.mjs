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
