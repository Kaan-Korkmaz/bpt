import test from 'node:test';
import assert from 'node:assert/strict';
import { bugununProgrami } from '../js/program.js';

test('boş programda null', () => assert.equal(bugununProgrami(new Date(2026, 11, 7), { gunler: {} }), null));
test('pazartesi programı', () => {
  const P = { gunler: { 1: { baslik: 'Üst vücut', hareketler: [{ ad: 'Şınav', set: 3, tekrar: 10 }] } } };
  assert.equal(bugununProgrami(new Date(2026, 11, 7), P).baslik, 'Üst vücut'); // 7 Aralık 2026 pazartesi
  assert.equal(bugununProgrami(new Date(2026, 11, 8), P), null);
});
