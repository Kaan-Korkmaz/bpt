import test from 'node:test';
import assert from 'node:assert/strict';
import { yemekCoz } from '../js/gemini.js';

test('string sayılar çözülür', () => assert.equal(yemekCoz({ yemekler: [{ ad: 'Kek', gram: '100 g', kcal: '320 kcal', p: '5', k: 40, y: null }] }).yemekler[0].kcal, 320));
test('ondalık virgül', () => assert.equal(yemekCoz({ yemekler: [{ ad: 'X', kcal: 10, p: '4,6' }] }).yemekler[0].p, 5));
test('eksik/negatif 0 olur', () => { const y = yemekCoz({ yemekler: [{ ad: 'X', kcal: -5 }] }).yemekler[0]; assert.equal(y.kcal, 0); assert.equal(y.p, 0); });
test('boş liste', () => assert.deepEqual(yemekCoz({}).yemekler, []));
test('null girdi', () => assert.deepEqual(yemekCoz(null).yemekler, []));
test('adsız yemek atılır', () => assert.equal(yemekCoz({ yemekler: [{ kcal: 100 }] }).yemekler.length, 0));
test('geçersiz güven orta olur', () => assert.equal(yemekCoz({ guven: '?' }).guven, 'orta'));
test('binlik nokta', () => assert.equal(yemekCoz({ yemekler: [{ ad: 'Pizza', kcal: '1.250 kcal' }] }).yemekler[0].kcal, 1250));
