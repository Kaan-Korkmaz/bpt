import test from 'node:test';
import assert from 'node:assert/strict';
import { ANIM, animSvg } from '../js/animasyon.js';
import { seans } from '../js/program.js';

test('programdaki her hareketin her fazda animasyonu var', () => {
  for (const faz of [1, 2, 3]) for (const tip of ['A', 'B']) for (const ad of ['ogle', 'aksam'])
    for (const h of seans(faz, 1, tip, ad).hareketler) assert.ok(ANIM[h.anim], `${h.ad} faz ${faz}: ${h.anim}`);
});
test('iki pozun eklemleri ve dumbbell sayısı aynı', () => {
  for (const [ad, a] of Object.entries(ANIM)) {
    assert.deepEqual(Object.keys(a.p1).sort(), Object.keys(a.p2).sort(), ad);
    assert.equal((a.p1.d || []).length, (a.p2.d || []).length, ad);
  }
});
test('svg küçük ve animasyonlu', () => {
  const s = animSvg('comelme');
  assert.match(s, /^<svg/); assert.match(s, /<animate /); assert.ok(s.length < 8000, String(s.length)); // tanesi ~6 KB
});
test('bilinmeyen anim boş', () => assert.equal(animSvg('yok'), ''));
