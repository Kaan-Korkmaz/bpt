// Hareket animasyonları — kodla çizilmiş çöp adam (SVG + SMIL), her biri birkaç KB, telif yok.
// Poz: eklem koordinatları (viewBox 120×100, zemin y=93). Eksik omuz/kalça noktası boyun/kalçaya eşit.
// d: dumbbell konumları. sahne: sabit eşya (sandalye/sehpa).

const S = (h, n, p, eL, hL, kL, fL, ek = {}) => ({ h, n, p, eL, hL, eR: eL, hR: hL, kL, fL, kR: kL, fR: fL, ...ek });

export const ANIM = {
  // Ayakta göğüs sıkıştırma (Svend press) — yandan; dumbbell'lar göğüste birbirine bastırılı, öne uzatılır
  gogusSikistirma: {
    p1: S([50, 22], [50, 32], [50, 58], [55, 45], [58, 37], [50, 75], [50, 92], { d: [[59, 37]] }),
    p2: S([50, 22], [50, 32], [50, 58], [63, 35], [77, 37], [50, 75], [50, 92], { d: [[78, 37]] }),
  },
  // Tek kol çekiş — öne eğik, bir el sandalyede; diğer kol dumbbell'ı kalçaya çeker
  tekKolCekis: {
    p1: S([88, 44], [80, 50], [48, 56], [80, 64], [80, 77], [44, 74], [40, 92], { eR: [86, 58], hR: [88, 66], d: [[80, 78]] }),
    p2: S([88, 44], [80, 50], [48, 56], [66, 44], [70, 58], [44, 74], [40, 92], { eR: [86, 58], hR: [88, 66], d: [[70, 59]] }),
    sahne: 'sehpa',
  },
  // Oturarak omuz itişi — önden görünüm
  omuzItis: {
    p1: S([50, 22], [50, 32], [50, 64], [34, 42], [34, 29], [44, 68], [44, 92], { sL: [41, 34], sR: [59, 34], eR: [66, 42], hR: [66, 29], kR: [56, 68], fR: [56, 92], d: [[34, 28], [66, 28]] }),
    p2: S([50, 22], [50, 32], [50, 64], [38, 22], [40, 8], [44, 68], [44, 92], { sL: [41, 34], sR: [59, 34], eR: [62, 22], hR: [60, 8], kR: [56, 68], fR: [56, 92], d: [[40, 7], [60, 7]] }),
    sahne: 'sandalye-on',
  },
  // Şınav — yandan
  sinav: {
    p1: S([22, 64], [30, 70], [66, 78], [30, 81], [30, 92], [84, 85], [102, 92]),
    p2: S([22, 80], [30, 85], [66, 87], [41, 83], [30, 92], [84, 89], [102, 92]),
  },
  // Şınav (ayaklar kanepede) — faz 3
  sinavYuksek: {
    p1: S([22, 62], [30, 68], [66, 66], [30, 80], [30, 92], [84, 64], [102, 62]),
    p2: S([22, 79], [30, 84], [66, 76], [41, 82], [30, 92], [84, 69], [102, 62]),
    sahne: 'kanepe',
  },
  // Yana omuz kaldırma — önden
  yanaKaldirma: {
    p1: S([50, 22], [50, 32], [50, 58], [40, 46], [39, 58], [46, 75], [45, 92], { sL: [42, 34], sR: [58, 34], eR: [60, 46], hR: [61, 58], kR: [54, 75], fR: [55, 92], d: [[39, 59], [61, 59]] }),
    p2: S([50, 22], [50, 32], [50, 58], [29, 36], [17, 37], [46, 75], [45, 92], { sL: [42, 34], sR: [58, 34], eR: [71, 36], hR: [83, 37], kR: [54, 75], fR: [55, 92], d: [[16, 37], [84, 37]] }),
  },
  // Kol bükme — yandan, dirsek sabit
  kolBukme: {
    p1: S([50, 22], [50, 32], [50, 58], [51, 47], [52, 61], [50, 75], [50, 92], { d: [[52, 62]] }),
    p2: S([50, 22], [50, 32], [50, 58], [51, 47], [60, 37], [50, 75], [50, 92], { d: [[61, 36]] }),
  },
  // Baş üstü arka kol uzatma — önden; tek dumbbell iki elde, dirsekler kulak yanında sabit, ense ↔ baş üstü
  tricepsUzatma: {
    p1: S([50, 24], [50, 34], [50, 58], [37, 22], [46, 31], [46, 75], [45, 92], { sL: [42, 36], sR: [58, 36], eR: [63, 22], hR: [54, 31], kR: [54, 75], fR: [55, 92], d: [[50, 32]] }),
    p2: S([50, 24], [50, 34], [50, 58], [42, 20], [47, 6], [46, 75], [45, 92], { sL: [42, 36], sR: [58, 36], eR: [58, 20], hR: [53, 6], kR: [54, 75], fR: [55, 92], d: [[50, 5]] }),
  },
  // Arka kol geri itiş — öne eğik, bir el sandalyede; dirsek gövde yanında sabit, ön kol geriye düzleşir
  tricepsGeri: {
    p1: S([88, 44], [80, 50], [48, 56], [64, 47], [67, 61], [44, 74], [40, 92], { eR: [86, 58], hR: [88, 66], d: [[67, 62]] }),
    p2: S([88, 44], [80, 50], [48, 56], [64, 47], [50, 45], [44, 74], [40, 92], { eR: [86, 58], hR: [88, 66], d: [[49, 45]] }),
    sahne: 'sehpa',
  },
  // Dumbbell'la çömelme (goblet) — yandan, dumbbell göğüste
  comelme: {
    p1: S([50, 22], [50, 32], [50, 58], [55, 44], [57, 37], [52, 75], [50, 92], { d: [[58, 38]] }),
    p2: S([50, 39], [48, 49], [38, 74], [56, 59], [58, 52], [55, 76], [50, 92], { d: [[59, 53]] }),
  },
  // Bulgarian split squat — arka ayak sandalyede (faz 3)
  bulgarian: {
    p1: S([50, 20], [50, 30], [50, 56], [50, 44], [50, 57], [56, 74], [58, 92], { kR: [38, 66], fR: [24, 62], d: [[50, 58]] }),
    p2: S([50, 34], [49, 44], [48, 70], [49, 58], [49, 71], [64, 76], [58, 92], { kR: [33, 74], fR: [24, 62], d: [[49, 72]] }),
    sahne: 'sandalye-arka',
  },
  // Düz bacak eğilme (Romanian deadlift)
  duzBacakEgilme: {
    p1: S([50, 22], [50, 32], [50, 58], [51, 46], [52, 61], [51, 75], [50, 92], { d: [[52, 62]] }),
    p2: S([75, 49], [67, 52], [42, 58], [66, 66], [65, 81], [48, 75], [50, 92], { d: [[65, 82]] }),
  },
  // Tek bacak düz bacak eğilme (faz 3)
  tekBacakEgilme: {
    p1: S([50, 22], [50, 32], [50, 58], [51, 46], [52, 61], [51, 75], [50, 92], { kR: [48, 75], fR: [46, 91], d: [[52, 62]] }),
    p2: S([82, 52], [74, 54], [46, 60], [72, 64], [70, 76], [49, 76], [50, 92], { kR: [30, 58], fR: [14, 56], d: [[70, 77]] }),
  },
  // Plank — dirsekte bekleme (hafif nefes hareketi)
  plank: {
    p1: S([22, 72], [30, 78], [64, 81], [30, 92], [42, 92], [84, 86], [102, 92]),
    p2: S([22, 71], [30, 77], [64, 80], [30, 92], [42, 92], [84, 86], [102, 92]),
  },
  // Geri adım çömelme — yandan
  geriAdim: {
    p1: S([50, 22], [50, 32], [50, 58], [50, 46], [50, 60], [51, 75], [50, 92], { d: [[50, 61]] }),
    p2: S([46, 36], [46, 46], [46, 72], [46, 58], [46, 71], [60, 74], [62, 92], { kR: [34, 88], fR: [18, 92], d: [[46, 72]] }),
  },
  // Sumo çömelme — önden, geniş duruş, tek dumbbell iki elde bacak arasında
  sumoComelme: {
    p1: S([50, 22], [50, 32], [50, 58], [46, 46], [49, 60], [40, 75], [34, 92], { sL: [42, 34], sR: [58, 34], eR: [54, 46], hR: [51, 60], kR: [60, 75], fR: [66, 92], d: [[50, 62]] }),
    p2: S([50, 36], [50, 46], [50, 70], [46, 59], [49, 73], [32, 75], [34, 92], { sL: [42, 48], sR: [58, 48], eR: [54, 59], hR: [51, 73], kR: [68, 75], fR: [66, 92], d: [[50, 75]] }),
  },
  // Kuş-köpek — yandan, dört ayak; bir kol öne, karşı bacak geriye uzanır
  kusKopek: {
    p1: S([25, 56], [34, 62], [62, 62], [34, 77], [34, 92], [62, 90], [80, 92]),
    p2: S([25, 55], [34, 62], [62, 62], [34, 77], [34, 92], [62, 90], [80, 92], { eR: [20, 65], hR: [6, 66], kR: [80, 61], fR: [99, 59] }),
  },
};

const SAHNE = {
  sehpa: '<path class="es" d="M78 68h26M82 68v25M100 68v25"/>',
  'sandalye-on': '<path class="es" d="M36 66h28M38 66v27M62 66v27"/>',
  'sandalye-arka': '<path class="es" d="M10 62h20M12 62v31M28 62v31M10 62v-22"/>',
  kanepe: '<path class="es" d="M92 64h24v29M92 64v29"/>',
};

const nokta = (poz, k) => poz[k] || (k[0] === 's' ? poz.n : k[0] === 'p' ? poz.p : null);
const YUMUSAK = 'repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"';
const anim = (ad, a, b, dur) => (a === b ? '' : `<animate attributeName="${ad}" values="${a};${b};${a}" dur="${dur}s" ${YUMUSAK}/>`);

// Vücut: uzaktaki kol/bacak koyu ve arkada, gövde ortada, yakındaki önde. Eklemler ANIM'den gelir.
export function animSvg(ad, sinif = '', statik = 0) {
  const A = ANIM[ad];
  if (!A) return '';
  const dur = ad === 'plank' ? 3 : 2.6;
  const p1 = statik ? A['p' + statik] : A.p1, p2 = statik ? p1 : A.p2;
  const onden = !!p1.sL, yatay = Math.abs(p1.n[1] - p1.p[1]) < 14;
  // Yandan bakışta iki taraf aynı noktadaysa uzaktaki biraz kaydırılır, derinlik olur
  const al = (poz, k) => { const n = nokta(poz, k); if (!n) return null; const l = nokta(poz, k[0] + 'L'); return !onden && k[1] === 'R' && l && l[0] === n[0] && l[1] === n[1] && k[0] !== 'h' && k[0] !== 'f' ? [n[0] + 2, n[1]] : n; };
  const cizgi = (s, x, y, kay = [0, 0]) => {
    const a1 = al(p1, x), b1 = al(p1, y), a2 = al(p2, x), b2 = al(p2, y);
    if (!a1 || !b1) return '';
    const [kx, ky] = kay;
    return `<line class="${s}" x1="${a1[0]}" y1="${a1[1]}" x2="${b1[0] + kx}" y2="${b1[1] + ky}">${anim('x1', a1[0], a2[0], dur)}${anim('y1', a1[1], a2[1], dur)}${anim('x2', b1[0] + kx, b2[0] + kx, dur)}${anim('y2', b1[1] + ky, b2[1] + ky, dur)}</line>`;
  };
  const daire = (s, k, r, kx = 0, ky = 0) => { const a = al(p1, k), b = al(p2, k); return a ? `<circle class="${s}" cx="${a[0] + kx}" cy="${a[1] + ky}" r="${r}">${anim('cx', a[0] + kx, b[0] + kx, dur)}${anim('cy', a[1] + ky, b[1] + ky, dur)}</circle>` : ''; };
  const ayak = (t, s) => { const u = onden ? (t === 'L' ? -3 : 3) : 5, a = p1['f' + t], b = p2['f' + t]; if (!a) return ''; if (yatay || a[1] < 85) return daire('ayak' + s, 'f' + t, 2.8);
    return `<line class="ayak${s}" x1="${a[0]}" y1="${a[1] - 1}" x2="${a[0] + u}" y2="${a[1] - 0.6}">${anim('x1', a[0], b[0], dur)}${anim('y1', a[1] - 1, b[1] - 1, dur)}${anim('x2', a[0] + u, b[0] + u, dur)}${anim('y2', a[1] - 0.6, b[1] - 0.6, dur)}</line>`; };
  const bacak = (t, s) => cizgi('baldir' + s, 'k' + t, 'f' + t, [0, yatay ? 0 : -2]) + cizgi('uyluk' + s, 'p' + t, 'k' + t) + ayak(t, s);
  const kol = (t, s) => cizgi('onkol' + s, 'e' + t, 'h' + t) + cizgi('ustkol' + s, 's' + t, 'e' + t) + daire('el' + s, 'h' + t, 2.5);
  const govde = cizgi('ten boyun', 'h', 'n') + cizgi('govde', 'n', 'p') + (onden ? cizgi('omuz', 'sL', 'sR') : '');
  const bas = daire('sac', 'h', 6.6, yatay || onden ? 0 : -1.1, -1.5) + daire('bas', 'h', 5.9, 0, 0.3);
  const db = (p1.d || []).map((d, i) => { const e = p2.d[i]; return `<g class="db" transform="translate(${d[0]} ${d[1]})">${d[0] === e[0] && d[1] === e[1] ? '' : `<animateTransform attributeName="transform" type="translate" values="${d[0]} ${d[1]};${e[0]} ${e[1]};${d[0]} ${d[1]}" dur="${dur}s" ${YUMUSAK}/>`}<rect x="-6" y="-1.200" width="12" height="2.400" rx="1"/><rect x="-7" y="-4" width="3.400" height="8" rx="1.300"/><rect x="3.600" y="-4" width="3.400" height="8" rx="1.300"/></g>`; }).join('');
  return `<svg class="anim ${sinif}" viewBox="0 0 120 100" aria-hidden="true"><rect class="zemin" x="0" y="93" width="120" height="7"/>${SAHNE[A.sahne] || ''}${onden ? '' : kol('R', ' uzak')}${bacak('R', onden ? '' : ' uzak')}${bacak('L', '')}${govde}${bas}${onden ? kol('R', '') : ''}${kol('L', '')}${db}</svg>`;
}
