import test from 'node:test';
import assert from 'node:assert/strict';
import { yemekCoz, etiketCoz } from '../js/gemini.js';

test('string sayılar çözülür', () => assert.equal(yemekCoz({ yemekler: [{ ad: 'Kek', gram: '100 g', kcal: '320 kcal', p: '5', k: 40, y: null }] }).yemekler[0].kcal, 320));
test('ondalık virgül', () => assert.equal(yemekCoz({ yemekler: [{ ad: 'X', kcal: 10, p: '4,6' }] }).yemekler[0].p, 4.6));
test('eksik/negatif 0 olur', () => { const y = yemekCoz({ yemekler: [{ ad: 'X', kcal: -5 }] }).yemekler[0]; assert.equal(y.kcal, 0); assert.equal(y.p, 0); });
test('boş liste', () => assert.deepEqual(yemekCoz({}).yemekler, []));
test('null girdi', () => assert.deepEqual(yemekCoz(null).yemekler, []));
test('adsız yemek atılır', () => assert.equal(yemekCoz({ yemekler: [{ kcal: 100 }] }).yemekler.length, 0));
test('geçersiz güven orta olur', () => assert.equal(yemekCoz({ guven: '?' }).guven, 'orta'));
test('binlik nokta', () => assert.equal(yemekCoz({ yemekler: [{ ad: 'Pizza', kcal: '1.250 kcal' }] }).yemekler[0].kcal, 1250));
test('alternatif çözülür', () => {
  const y = yemekCoz({ yemekler: [{ ad: 'Sütlü kahve', kcal: 70, alternatif: { ad: 'Sade filtre kahve', kcal: '2' } }] }).yemekler[0];
  assert.deepEqual(y.alternatif, { ad: 'Sade filtre kahve', kcal: 2 });
});
test('daha kalorili alternatif atılır', () => assert.equal(yemekCoz({ yemekler: [{ ad: 'X', kcal: 50, alternatif: { ad: 'Y', kcal: 60 } }] }).yemekler[0].alternatif, undefined));
test('tip: içecek', () => assert.equal(yemekCoz({ yemekler: [{ ad: 'Ayran', kcal: 70, tip: 'icecek' }] }).yemekler[0].tip, 'icecek'));
test('tip yoksa yemek', () => assert.equal(yemekCoz({ yemekler: [{ ad: 'Simit', kcal: 224, tip: '?' }] }).yemekler[0].tip, 'yemek'));
test('etiket: 100 g değerleri', () => {
  const e = etiketCoz({ ad: 'Granül Kahve', birim: 'g', kcal: '118 kcal', p: '7,8', k: 3.1, y: 0.2, porsiyon: 2 });
  assert.deepEqual(e, { ad: 'Granül Kahve', birim: 'g', kcal: 118, p: 7.8, k: 3.1, y: 0.2, porsiyon: 2 });
});
test('etiket: ml ve eksik porsiyon', () => assert.equal(etiketCoz({ ad: 'Süt', birim: 'ml', kcal: 62 }).porsiyon, null));
test('etiket: okunamadı', () => assert.equal(etiketCoz({}), null));
test('adet ve ölçü', () => {
  const y = yemekCoz({ yemekler: [{ ad: 'Muz', adet: 2, olcu: 'Adet', gram: 240, kcal: 210, p: 2.6, k: 54, y: 0.8 }] }).yemekler[0];
  assert.equal(y.adet, 2); assert.equal(y.olcu, 'adet'); assert.equal(y.p, 2.6);
});
test('adet/ölçü yoksa 1 porsiyon; yüzde ve gram ölçü olmaz', () => {
  const l = yemekCoz({ yemekler: [{ ad: 'Pilav', kcal: 300 }, { ad: 'Muz', kcal: 100, adet: 0, olcu: '%' }, { ad: 'Et', kcal: 200, olcu: 'g' }] }).yemekler;
  assert.deepEqual(l.map((y) => [y.adet, y.olcu]), [[1, 'porsiyon'], [1, 'porsiyon'], [1, 'porsiyon']]);
});
