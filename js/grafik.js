// Kilo çizgi grafiği (kütüphanesiz SVG). kilolar: [{tarih, kg}] tarih sıralı
export function kiloGrafigi(kilolar, hedefKg, g = 340, y = 170) {
  if (!kilolar.length) return '';
  const pad = { l: 34, r: 10, t: 12, b: 22 };
  const kgs = kilolar.map((k) => k.kg).concat(hedefKg ? [hedefKg] : []);
  let min = Math.floor(Math.min(...kgs) - 1), max = Math.ceil(Math.max(...kgs) + 1);
  const gun = (t) => Date.parse(t + 'T12:00:00');
  const t0 = gun(kilolar[0].tarih), t1 = Math.max(gun(kilolar.at(-1).tarih), t0 + 6 * 864e5);
  const X = (t) => pad.l + ((gun(t) - t0) / (t1 - t0)) * (g - pad.l - pad.r);
  const Y = (kg) => pad.t + ((max - kg) / (max - min)) * (y - pad.t - pad.b);
  const yol = kilolar.map((k, i) => `${i ? 'L' : 'M'}${X(k.tarih).toFixed(1)},${Y(k.kg).toFixed(1)}`).join(' ');
  const noktalar = kilolar.map((k) => `<circle cx="${X(k.tarih).toFixed(1)}" cy="${Y(k.kg).toFixed(1)}" r="3.5"/>`).join('');
  const izgara = [max, (max + min) / 2, min].map((v) => `<line x1="${pad.l}" x2="${g - pad.r}" y1="${Y(v)}" y2="${Y(v)}" class="izg"/><text x="${pad.l - 6}" y="${Y(v) + 4}" text-anchor="end">${Math.round(v)}</text>`).join('');
  const hedef = hedefKg ? `<line x1="${pad.l}" x2="${g - pad.r}" y1="${Y(hedefKg)}" y2="${Y(hedefKg)}" class="hdf"/><text x="${g - pad.r}" y="${Y(hedefKg) - 5}" text-anchor="end" class="hdf-t">hedef ${hedefKg}</text>` : '';
  const ay = (t) => { const [, a, d] = t.split('-'); return `${+d}.${+a}`; };
  const alt = `<text x="${pad.l}" y="${y - 4}">${ay(kilolar[0].tarih)}</text><text x="${g - pad.r}" y="${y - 4}" text-anchor="end">${ay(kilolar.at(-1).tarih)}</text>`;
  return `<svg viewBox="0 0 ${g} ${y}" class="grafik" role="img" aria-label="Kilo grafiği">${izgara}${hedef}<path d="${yol}" class="cizgi"/><g class="nokta">${noktalar}</g>${alt}</svg>`;
}
