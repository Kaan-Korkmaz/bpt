// Gemini REST — KorkmazGider ses.js deseni (model sırası, 25 sn zaman aşımı, 400/401/403'te dur)
const UC = 'https://generativelanguage.googleapis.com/v1beta/models/';
const MODELLER = ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];
const SURE = 25000;

function num(x) {
  if (typeof x === 'number') return Number.isFinite(x) && x > 0 ? Math.round(x) : 0;
  if (typeof x !== 'string') return 0;
  const m = x.replace(/(\d)\.(\d{3})(?!\d)/g, '$1$2').replace(',', '.').match(/-?\d+(\.\d+)?/);
  const n = m ? parseFloat(m[0]) : 0;
  return n > 0 ? Math.round(n) : 0;
}

export function yemekCoz(ham) {
  const v = ham && typeof ham === 'object' ? ham : {};
  const yemekler = (Array.isArray(v.yemekler) ? v.yemekler : [])
    .filter((y) => y && typeof y.ad === 'string' && y.ad.trim())
    .map((y) => {
      const r = { ad: y.ad.trim(), tip: y.tip === 'icecek' ? 'icecek' : 'yemek', gram: num(y.gram), kcal: num(y.kcal), p: num(y.p), k: num(y.k), y: num(y.y) };
      const al = y.alternatif;
      if (al && typeof al.ad === 'string' && al.ad.trim() && num(al.kcal) < r.kcal) r.alternatif = { ad: al.ad.trim(), kcal: num(al.kcal) };
      return r;
    })
    .slice(0, 20);
  const guven = ['yuksek', 'orta', 'dusuk'].includes(v.guven) ? v.guven : 'orta';
  return { yemekler, guven, not: typeof v.not === 'string' ? v.not.trim() : '' };
}

async function cagir(anahtar, parts, json = true) {
  if (!anahtar) { const e = new Error('Gemini anahtarı yok'); e.code = 'anahtar-yok'; throw e; }
  const govde = JSON.stringify({ contents: [{ role: 'user', parts }],
    generationConfig: json ? { responseMimeType: 'application/json', temperature: 0 } : { temperature: 0.7 } });
  let son;
  for (const ad of MODELLER) {
    try {
      const r = await fetch(`${UC}${ad}:generateContent`, { method: 'POST', signal: AbortSignal.timeout(SURE),
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': anahtar }, body: govde });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        const e = new Error(j?.error?.message || `HTTP ${r.status}`); e.code = r.status;
        if (r.status === 400 || r.status === 401 || r.status === 403) throw e;
        son = e; continue;
      }
      const t = (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('').trim();
      return json ? JSON.parse(t.replace(/^```(json)?|```$/g, '').trim()) : t;
    } catch (e) {
      if (e.code === 400 || e.code === 401 || e.code === 403) throw e;
      son = e; console.warn('Model hatası', ad, e);
    }
  }
  throw son;
}

const TANI = `Sen bir diyetisyensin. Verilen fotoğraftaki ya da metindeki her yiyecek ve içeceği ayrı ayrı çıkar.
Her biri için: Türkçe kısa ad, tahmini gram (içecekte ml), kcal, protein (p), karbonhidrat (k), yağ (y) gram olarak.
Görünmeyen yağı, şekeri, sosu, ekmeği dahil et. Türkiye'deki tipik porsiyonları esas al. Tabakta/ambalajda görünen miktara göre ölçekle.
Emin değilsen guven "dusuk" yap ve "not" alanına kısa sebep yaz (ör. "sosun miktarı belli değil"). Emin isen "yuksek", arada "orta".
Her kalem için, AYNI şeyin daha hafif ama gerçekçi bir versiyonu varsa "alternatif" ver (ör. sütlü kahve → sade filtre kahve ~2 kcal; şekerli çay → şekersiz çay; kızartma → ızgara; tam yağlı → light). Ad kısa, kcal aynı miktar için. Anlamlı bir hafif versiyon yoksa alternatif alanını koyma.
Yiyecek/içecek yoksa {"yemekler":[]} döndür.
tip: içecekse "icecek", değilse "yemek". Bir bardak/kutu/şişe içecekte gram = ml ve tam bardak/kutu kabul et.
Sadece şu JSON: {"yemekler":[{"ad":"","tip":"yemek","gram":0,"kcal":0,"p":0,"k":0,"y":0,"alternatif":{"ad":"","kcal":0}}],"guven":"orta","not":""}`;

export async function yemekTani({ anahtar, gorsel, metin, baglam }) {
  const parts = [{ text: TANI + (baglam ? `

Kullanıcı hakkında (buna göre hesapla):
${baglam}` : '') }];
  if (gorsel) parts.push({ inline_data: { mime_type: 'image/jpeg', data: gorsel } });
  if (metin) parts.push({ text: `Yediğim/içtiğim: ${metin}` });
  return yemekCoz(await cagir(anahtar, parts));
}

export async function kocMetni({ anahtar, ozet }) {
  const talimat = `Sen kullanıcının samimi ama dürüst kişisel antrenörüsün. Kilo vermeye çalışıyor, masa başı çalışıyor, çok sigara içiyor.
Bugünün özeti (sayılar kesin, AYNEN kullan, yeni sayı uydurma): ${JSON.stringify(ozet)}
Türkçe, "sen" diliyle 2-4 kısa cümle yaz: ne iyi gitti, ne kaçtı; fazla varsa en çok etkileyen öğün yerine somut, Türkiye'de kolay bulunan, daha hafif bir alternatif öner (yaklaşık kcal'siyle);
protein hedefin altındaysa yarın için bir protein kaynağı öner. Motive edici bitir. Emoji en fazla 1. Sadece metni döndür.`;
  return cagir(anahtar, [{ text: talimat }], false);
}

// ---------- Paket besin değeri tablosu ----------
function ondalik(x) {
  if (typeof x === 'number') return Number.isFinite(x) && x >= 0 ? Math.round(x * 10) / 10 : 0;
  if (typeof x !== 'string') return 0;
  const m = x.replace(',', '.').match(/\d+(\.\d+)?/);
  return m ? Math.round(parseFloat(m[0]) * 10) / 10 : 0;
}
export function etiketCoz(v) {
  if (!v || typeof v.ad !== 'string' || !v.ad.trim() || !(ondalik(v.kcal) > 0)) return null;
  const por = ondalik(v.porsiyon);
  return { ad: v.ad.trim(), birim: v.birim === 'ml' ? 'ml' : 'g', kcal: Math.round(ondalik(v.kcal)), p: ondalik(v.p), k: ondalik(v.k), y: ondalik(v.y), porsiyon: por > 0 ? por : null };
}
export async function etiketOku({ anahtar, gorsel }) {
  const t = `Bu bir gıda paketinin fotoğrafı. Besin değeri tablosunu oku (tahmin etme, yazanı al).
"100 g" ya da "100 ml" sütunundaki enerji (kcal), protein, karbonhidrat, yağ değerlerini ver. Ürünün kısa Türkçe adını paketten al (marka + ürün, ör. "Nescafé Gold").
birim: tablo 100 ml ise "ml", değilse "g". porsiyon: tabloda porsiyon/servis miktarı (g ya da ml) yazıyorsa o sayı, yoksa null.
Tablo okunamıyorsa {"ad":""} döndür.
Sadece JSON: {"ad":"","birim":"g","kcal":0,"p":0,"k":0,"y":0,"porsiyon":null}`;
  return etiketCoz(await cagir(anahtar, [{ text: t }, { inline_data: { mime_type: 'image/jpeg', data: gorsel } }]));
}
