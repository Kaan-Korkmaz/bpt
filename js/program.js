// BPT 6 aylık program — hafta içi öğlen 10 dk (üst vücut) + akşam 10 dk (alt vücut + karın), 2 × 7 kg dumbbell.
// Faz 1 (hafta 1-4) alışma · Faz 2 (5-12) güçlenme, 3 sn iniş · Faz 3 (13-26) tek taraflı / yoğunlaşma.
// Kaynak mantığı: ACSM yeni başlayan için 2-3 gün/kas grubu, çok eklemli hareketler önce, kademeli yüklenme.
// Sırtüstü yatarak yapılan hareket yok (Kaan istedi, 2026-12-02): ayakta, oturarak, dört ayak, plank serbest.
// Sabit ağırlıkta ilerleme: her hafta tekrar (ya da saniye) artışı, fazlar arasında tempo ve tek taraflı hareket.

export const TOPLAM_HAFTA = 26;
const yt = (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

// miktar: [faz1, faz2, faz3] başlangıç; artis: aynı faz içinde haftalık artış; birim: 'tekrar' | 'sn'; tek: her kol/bacak için
const H = {
  gogusSikistirma: { ad: 'Ayakta göğüs sıkıştırma', miktar: [12, 12, 10], artis: 1, birim: 'tekrar', nasil: 'Ayakta, iki dumbbell\'ı avuç içleriyle göğsünün önünde birbirine bastır. Sıkıştırmayı bırakmadan kolları göğüs hizasında öne uzat, 1 sn bekle, göğse geri çek. Yere yatmak yok. Faz 3: kollar öndeyken 2 sn sık.', video: yt('svend press dumbbell nasıl yapılır') },
  tekKolCekis: { ad: 'Tek kol çekiş (sırt)', miktar: [12, 12, 10], artis: 1, birim: 'tekrar', tek: true, nasil: 'Bir el ve dizini sandalye/kanepeye daya, sırt düz. Diğer eldeki dumbbell\'ı kalçana doğru çek, kürek kemiğini sık, yavaşça indir.', video: yt('one arm dumbbell row nasıl yapılır') },
  omuzItis: { ad: 'Oturarak omuz itişi', miktar: [12, 12, 10], artis: 1, birim: 'tekrar', nasil: 'Sandalyede dik otur. Dumbbell\'lar kulak hizasında, avuçlar öne. Başının üstüne it, kontrollü indir. Belini kamburlaştırma. Faz 3: ayakta, tek kol.', video: yt('seated dumbbell shoulder press nasıl yapılır') },
  sinav: { ad: 'Şınav', miktar: [8, 10, 10], artis: 1, birim: 'tekrar', nasil: 'Eller omuz genişliğinde, vücut baştan topuğa düz. Göğsün yere yaklaşana kadar in, it. Faz 3\'te ayaklar kanepede (daha zor).', video: yt('şınav nasıl çekilir doğru form') },
  yanaKaldirma: { ad: 'Yana omuz kaldırma', miktar: [15, 15, 10], artis: 1, birim: 'tekrar', nasil: 'Ayakta, dumbbell\'lar yanlarda. Kollar hafif bükük, omuz hizasına kadar yana kaldır, 3 sn\'de indir. Omuzları kulağa çekme.', video: yt('dumbbell lateral raise nasıl yapılır') },
  kolBukme: { ad: 'Kol bükme (pazı)', miktar: [15, 15, 10], artis: 1, birim: 'tekrar', nasil: 'Ayakta, dirsekler beline yapışık. Dumbbell\'ları omza doğru bük, yavaşça indir. Faz 3: önce yarıya kadar in-çık, sonra tam = 1 tekrar.', video: yt('dumbbell biceps curl nasıl yapılır') },
  comelme: { ad: 'Dumbbell\'la çömelme', miktar: [15, 15, 10], artis: 1, birim: 'tekrar', nasil: 'Tek dumbbell\'ı dikey olarak göğsünde tut. Ayaklar omuz genişliğinde; sandalyeye oturur gibi kalçayı geri ve aşağı indir, topuklardan it. Faz 3: arka ayak sandalyede, tek bacak (her bacak için).', video: yt('goblet squat nasıl yapılır') },
  duzBacakEgilme: { ad: 'Düz bacak eğilme', miktar: [12, 12, 10], artis: 1, birim: 'tekrar', nasil: 'Ayakta, dumbbell\'lar önde. Dizler hafif bükük, sırt düz; kalçayı geri iterek dumbbell\'ları diz altına kadar indir, arka bacakta gerilmeyi hisset, kalçayı sıkarak kalk. Faz 3: tek bacak.', video: yt('dumbbell romanian deadlift nasıl yapılır') },
  plank: { ad: 'Plank (dirsekte bekleme)', miktar: [25, 40, 45], artis: 5, maks: 60, birim: 'sn', nasil: 'Dirsekler omuz altında, vücut düz bir tahta gibi. Karnını ve kalçanı sık, belini çökertme. Süre boyunca bekle.', video: yt('plank nasıl yapılır doğru form') },
  geriAdim: { ad: 'Geri adım çömelme', miktar: [10, 10, 10], artis: 1, birim: 'tekrar', tek: true, nasil: 'Dumbbell\'lar yanlarda. Bir bacakla geriye büyük adım at, arka diz yere yaklaşana kadar in, öndeki topuktan iterek dön.', video: yt('reverse lunge dumbbell nasıl yapılır') },
  sumoComelme: { ad: 'Sumo çömelme', miktar: [15, 15, 10], artis: 1, birim: 'tekrar', nasil: 'Ayaklar omuzdan geniş, parmak uçları hafif dışa. Tek dumbbell\'ı iki elle bacaklarının arasında sarkıt. Sırt dik, dizler parmak yönünde; kalçayı aşağı indir, topuklardan itip kalkarken kalçanı sık. Faz 3: dipte 2 sn bekle.', video: yt('dumbbell sumo squat nasıl yapılır') },
  kusKopek: { ad: 'Kuş-köpek (dört ayak)', miktar: [8, 10, 10], artis: 1, birim: 'tekrar', tek: true, nasil: 'Eller omuz altında, dizler kalça altında dört ayak dur (sırtüstü değil). Karnını sık, belini düz tut; sağ kolu öne, sol bacağı geriye uzat, 2 sn tut, geri gel, diğer taraf.', video: yt('bird dog egzersizi nasıl yapılır') },
};

// 4. aydan (faz 3) itibaren tek kol / tek bacak versiyonlarının animasyonları
const ANIM3 = { sinav: 'sinavYuksek', comelme: 'bulgarian', duzBacakEgilme: 'tekBacakEgilme' };
// 4. aydan itibaren isimler (tek: her taraf için ayrı sayılır)
const FAZ3 = {
  gogusSikistirma: { ad: 'Ayakta göğüs sıkıştırma (önde 2 sn sık)' },
  omuzItis: { ad: 'Ayakta tek kol omuz itişi', tek: true },
  sinav: { ad: 'Şınav (ayaklar yüksekte)' },
  kolBukme: { ad: 'Kol bükme (1,5 tekrar)' },
  yanaKaldirma: { ad: 'Yana omuz kaldırma (yavaş)' },
  comelme: { ad: 'Bulgarian çömelme', tek: true },
  duzBacakEgilme: { ad: 'Tek bacak düz bacak eğilme', tek: true },
  sumoComelme: { ad: 'Sumo çömelme (dipte 2 sn)' },
  kusKopek: { ad: 'Kuş-köpek (uzatınca 3 sn tut)' },
};

const SEANSLAR = {
  A: { ogle: ['gogusSikistirma', 'tekKolCekis', 'omuzItis'], aksam: ['comelme', 'duzBacakEgilme', 'plank'] },
  B: { ogle: ['sinav', 'yanaKaldirma', 'kolBukme'], aksam: ['geriAdim', 'sumoComelme', 'kusKopek'] },
};
export const SEANS_AD = { ogle: 'Öğlen · Üst vücut', aksam: 'Akşam · Alt vücut + karın' };
export const FAZ_AD = { 1: 'Alışma', 2: 'Güçlenme', 3: 'Yoğunlaşma' };
const FAZ_BAS = { 1: 1, 2: 5, 3: 13 };
const TUR = { 1: 2, 2: 3, 3: 3 };
const FAZ_NOT = {
  1: 'Hareketleri öğren; son 2 tekrar zor gelmeli. Turlar arası 45 sn dinlen.',
  2: 'Her tekrarda ağırlığı 3 saniyede indir. Turlar arası 45 sn.',
  3: 'Tek kol / tek bacak: her taraf için aynı sayı. Turlar arası 45 sn.',
};
const tipGun = { 1: 'A', 2: 'B', 3: 'A', 4: 'B', 5: 'A' }; // Pzt-Cuma; hafta sonu dinlenme

const tarihD = (t) => { const [y, a, g] = t.split('-').map(Number); return new Date(y, a - 1, g, 12); };
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const kaydir = (t, n) => { const d = tarihD(t); d.setDate(d.getDate() + n); return ymd(d); };
const pazartesi = (t) => kaydir(t, -((tarihD(t).getDay() + 6) % 7));

export function programGunu(tarih, baslangic) {
  if (!baslangic || tarih < baslangic) return null;
  const hafta = Math.round((tarihD(pazartesi(tarih)) - tarihD(pazartesi(baslangic))) / (7 * 864e5)) + 1;
  const faz = hafta >= 13 ? 3 : hafta >= 5 ? 2 : 1;
  return { hafta, faz, tip: tipGun[tarihD(tarih).getDay()] || null, bitti: hafta > TOPLAM_HAFTA };
}

export function seans(faz, hafta, tip, ad) {
  // Faz 1: her hafta artış · Faz 2-3: iki haftada bir (seans 10 dakikayı aşmasın); süreli hareketlerde tavan
  const fazHafta = Math.max(0, hafta - FAZ_BAS[faz]);
  const adim = faz === 1 ? fazHafta : Math.floor(fazHafta / 2);
  const tur = TUR[faz];
  const hareketler = SEANSLAR[tip][ad].map((k) => ({ ...H[k], ...(faz === 3 ? FAZ3[k] : {}), anim: faz === 3 && ANIM3[k] ? ANIM3[k] : k, miktar: Math.min(H[k].maks || 999, H[k].miktar[faz - 1] + adim * H[k].artis) }));
  return { tur, hareketler, not: FAZ_NOT[faz] };
}

// Eski kayıtta (sadece {tarih, zaman}) iki seans da yapılmış sayılır
export function seansYapildi(kayit, ad) {
  if (!kayit) return false;
  if (!('ogle' in kayit) && !('aksam' in kayit)) return 'tarih' in kayit && !('ceza' in kayit); // eski tek-tık kaydı
  return !!kayit[ad];
}

// Bugünden önceki son iş günü kaçırılan seanslar → bugün en altta ceza
export function cezalar(kayitlar, bugun, baslangic) {
  let t = kaydir(bugun, -1);
  while (tipGun[tarihD(t).getDay()] == null) t = kaydir(t, -1);
  if (!baslangic || t < baslangic) return [];
  const tip = tipGun[tarihD(t).getDay()];
  return ['ogle', 'aksam'].filter((s) => !seansYapildi(kayitlar[t], s)).map((s) => ({ tarih: t, seans: s, tip }));
}

// Adım adım antrenman akışı: hareket → (tur sonu) dinlen → sonraki tur … → bitti
export function akisIlerle(st, turSayisi, hareketSayisi) {
  if (st.asama === 'dinlen') return { tur: st.tur, i: 0, asama: 'hareket' };
  if (st.asama !== 'hareket') return st;
  if (st.i < hareketSayisi - 1) return { tur: st.tur, i: st.i + 1, asama: 'hareket' };
  if (st.tur < turSayisi) return { tur: st.tur + 1, i: 0, asama: 'dinlen' };
  return { tur: st.tur, i: st.i, asama: 'bitti' };
}
// Bir önceki harekete dön (yanlış "Yaptım" için). Dinlenmeden/turun ilk hareketinden önceki turun son hareketine.
export function akisGeri(st, hareketSayisi) {
  if (st.asama === 'hareket' && st.i > 0) return { tur: st.tur, i: st.i - 1, asama: 'hareket' };
  if ((st.asama === 'hareket' || st.asama === 'dinlen') && st.tur > 1) return { tur: st.tur - 1, i: hareketSayisi - 1, asama: 'hareket' };
  return { tur: st.tur, i: st.i, asama: st.asama };
}
export const DINLENME_SN = 45;

// Aylık güç testi haftaları: başlangıç, her 4 haftada bir ve son hafta
export const testHaftasi = (h) => h === 1 || h === TOPLAM_HAFTA || h % 4 === 0;
