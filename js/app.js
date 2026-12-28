import * as V from './veri.js';
import { oranAdim, miktarYazi, ekKalem, ogunSonrasiIpucu, ciftKayit, haftaOzeti, urunKalem, hedefler, porsiyonUygula, kalemOranUygula, toplamla, gunlukHedefler, kocHesap, kgKarsiligi, tarihAnahtar, gunAnahtari, kayitGunu, trSayi, profilTamam, PORSIYON, KCAL_KG } from './hesap.js';
import { yemekTani, kocMetni, etiketOku } from './gemini.js';
import { gorselHazirla } from './gorsel.js';
import { programGunu, seans, cezaGunu, gunYapildi, CEZA, akisIlerle, akisGeri, testHaftasi, DINLENME_SN, SEANS_AD, FAZ_AD, TOPLAM_HAFTA } from './program.js';
import { kiloGrafigi } from './grafik.js';
import { animSvg } from './animasyon.js';
import { gecisliCiz, hapOlc, hapKaydir } from './gecis.js';

const SURUM = '1.22.0';
const CIZ = (p) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const KALEM = CIZ('<path d="M4 20l1-4.500L16.500 4a2 2 0 0 1 3 0l.500.500a2 2 0 0 1 0 3L8.500 19z"/>'), CARPI = CIZ('<path d="M6 6l12 12M18 6L6 18"/>');
const AY = { yenile: CIZ('<path d="M20 11a8 8 0 0 0-14.500-3.500L3 10M4 13a8 8 0 0 0 14.500 3.500L21 14M3 4.500V10h5.500M21 19.500V14h-5.500"/>'), bardak: CIZ('<path d="M5 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h1.500a2.500 2.500 0 0 1 0 5H16M8.500 2.500v2.500M12.500 2.500v2.500"/>'), not: CIZ('<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h5"/>'), kisi: CIZ('<circle cx="12" cy="8" r="4"/><path d="M4 21c.700-4.500 3.700-6.500 8-6.500s7.300 2 8 6.500"/>') };
const DISLI = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.3"/><circle cx="9" cy="17" r="2.3"/></svg>';

// ---------- Durum ----------
const S = {
  user: null, fit: null, ogunler: [], kilolar: [], antrenmanlar: {}, yuklendi: { fit: false, ogun: false },
  sekme: 'bugun', onceki: 'bugun', onay: null, ozetler: {}, profilDuzen: false, cnDuz: null,
};
const dinleyiciler = [];

// ---------- Yardımcılar ----------
const $ = (s, el = document) => el.querySelector(s);
const app = $('#app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const bugun = () => gunAnahtari(new Date()); // gün sabah 06:00'da başlar
const gunKaydir = (t, n) => { const [y, a, g] = t.split('-').map(Number); return tarihAnahtar(new Date(y, a - 1, g + n, 12)); };
// Geçmiş bir güne (en fazla 21 gün) bakılırken yapılan kayıt o güne yazılır; yoksa bugüne
const GERI_GUN = 21;
const kayitGun = () => kayitGunu(S.gun, bugun(), gunKaydir(bugun(), -GERI_GUN));
const gunAdi = (t) => t === bugun() ? 'Bugün' : t === gunKaydir(bugun(), -1) ? 'Dün' : tarihYazi(t).split(' ').slice(0, 2).join(' ');
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const tarihYazi = (t) => { const [y, a, g] = t.split('-').map(Number); const d = new Date(y, a - 1, g); return `${g} ${AYLAR[a - 1]} ${GUNLER[d.getDay()]}`; };
const saatYazi = (ms) => { const d = new Date(ms); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const sayiAl = (v) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
const yerel = { al(k) { try { return localStorage.getItem(k); } catch { return null; } }, koy(k, v) { try { localStorage.setItem(k, v); } catch {} } };

let toastZ;
function toast(metin, buton, fn, sure = 3500) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(metin)}</span>${buton ? `<button>${esc(buton)}</button>` : ''}`;
  t.hidden = false;
  if (buton) t.querySelector('button').onclick = () => { t.hidden = true; fn?.(); };
  clearTimeout(toastZ); toastZ = setTimeout(() => (t.hidden = true), sure);
}
function sheetAc(html, bagla) {
  const s = $('#sheet'), a = $('#sheet-arka');
  s.innerHTML = `<div class="tutamac"></div>${html}`; s.hidden = false; a.hidden = false;
  a.onclick = sheetKapat;
  bagla?.(s);
}
function sheetKapat() { $('#sheet').hidden = true; $('#sheet-arka').hidden = true; }
// Silme / çıkış gibi geri alınamayan işlemlerden önce onay (tarayıcı alert'i yerine alt pencere)
function onayla(soru, evet = 'Evet, sil') {
  return new Promise((coz) => {
    let bitti = false;
    const sonuc = (v) => { if (bitti) return; bitti = true; sheetKapat(); coz(v); };
    sheetAc(`<h3>${esc(soru)}</h3><div class="btn-satir" style="margin-top:6px"><button class="btn" id="onHayir">Vazgeç</button><button class="btn tehlike-dolu" id="onEvet">${esc(evet)}</button></div>`, (el) => {
      el.querySelector('#onHayir').onclick = () => sonuc(false);
      el.querySelector('#onEvet').onclick = () => sonuc(true);
      $('#sheet-arka').onclick = () => sonuc(false);
    });
  });
}

const IK = {
  kamera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="4"/></svg>',
  ev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/></svg>',
  dumbbell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>',
  grafik: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18M5 16l4-5 4 3 6-8"/></svg>',
};

// ---------- Hesaplanmış değerler ----------
const profil = () => S.fit?.profil || {};
const H = () => hedefler(profil(), S.fit?.hedefElle || {});
function gunlukOgunler(t) { return S.ogunler.filter((o) => o.tarih === t).sort((a, b) => (a.zaman || 0) - (b.zaman || 0)); }
function gunListesi() {
  const m = {};
  for (const o of S.ogunler) m[o.tarih] = (m[o.tarih] || 0) + (o.toplam?.kcal || 0);
  return Object.entries(m).map(([tarih, alinan]) => ({ tarih, alinan }));
}
function gunHedefi(t) {
  const h = H();
  const r = gunlukHedefler(gunListesi().filter((g) => g.tarih < t), h.kcal, h.taban)[t];
  return { hedef: r?.hedef ?? h.kcal, devir: r?.devir ?? 0 };
}
function kocVerisi(t) {
  const ogunler = gunlukOgunler(t);
  const kalemler = ogunler.flatMap((o) => (o.yemekler || []).map((y, i) => ({ id: `${o.id}:${i}`, ad: y.ad, kcal: y.kcal, alternatif: y.alternatif || null })));
  const { hedef, devir } = gunHedefi(t);
  const k = kocHesap(kalemler, hedef);
  const top = toplamla(ogunler.map((o) => o.toplam || {}));
  return { tarih: t, hedef, devir, alinan: k.alinan, fark: k.fark, oneri: k.oneri, protein: { alinan: Math.round(top.p), hedef: H().protein }, kalemler };
}

// ---------- Oturum ----------
V.oturumDinle((u) => {
  dinleyiciler.splice(0).forEach((f) => f());
  S.user = u; S.fit = null; S.ogunler = []; S.kilolar = []; S.antrenmanlar = {}; S.ozetler = {}; S.onay = null; S.yuklendi = { fit: false, ogun: false };
  dunBakildi = false;
  if (!u) { ciz(); return; }
  dinleyiciler.push(V.profilDinle(async (d) => {
    const ilk = !S.yuklendi.fit;
    S.fit = d; S.yuklendi.fit = true;
    if (ilk && !d.geminiAnahtar) V.anahtarKopyala(null);
    ciz();
  }));
  dinleyiciler.push(V.ogunleriDinle(gunKaydir(bugun(), -GERI_GUN), (l) => { S.ogunler = l; S.yuklendi.ogun = true; ciz(); dunuOzetle(); resimTemizle(); }));
  dinleyiciler.push(V.kilolariDinle((l) => { S.kilolar = l; ciz(); }));
  dinleyiciler.push(V.antrenmanlariDinle((l) => { S.antrenmanlar = l; ciz(); }));
  dinleyiciler.push(V.suDinle((m) => { S.su = m; ciz(); }));
});

// ---------- Çizim ----------
function mesgul() {
  const a = document.activeElement;
  return S.kirli || (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA') && a.value) || S.onay?.durum === 'bekliyor';
}
// formda yazılmış ama kaydedilmemiş bir şey varsa canlı güncellemeler ekranı yeniden çizmez
app.addEventListener('input', () => { S.kirli = true; });
function ekranAdi() {
  if (!S.user) return 'giris';
  if (!S.yuklendi.fit) return 'yukleniyor';
  if (!profilTamam(profil()) || S.profilDuzen) return 'profil';
  if (S.onay) return 'onay';
  if (S.urunTaslak) return 'urunform';
  if (S.akis) return 'akis';
  return S.sekme;
}
// Ekranların geçiş sırası: sonraki sağdan, önceki soldan gelir. Bugün sayfasında gün değişince üst başlık yerinde kalır, altı kayar.
const SIRA = ['antrenman', 'bugun', 'gelisim', 'ayar', 'plan', 'claude', 'urunler', 'profil', 'urunform', 'onay', 'akis'];
let sonYer = null;
function gecisYonu(ekran) {
  const gun = ekran === 'bugun' ? S.gun || bugun() : '', o = sonYer;
  sonYer = { ekran, gun };
  if (!o) return [0, ''];
  if (o.ekran !== ekran) return [SIRA.includes(ekran) && SIRA.includes(o.ekran) ? Math.sign(SIRA.indexOf(ekran) - SIRA.indexOf(o.ekran)) : 0, ''];
  return [o.gun === gun ? 0 : gun > o.gun ? 1 : -1, '.gun-sec'];
}
/** Seçim düğmesi değişirken zeminini kaydır */
const segSec = (sec, b) => { const once = hapOlc(app); app.querySelectorAll(sec).forEach((x) => x.classList.toggle('secili', x === b)); hapKaydir(app, once); };
function ciz(zorla = false) {
  // ekran değiştiyse (ör. giriş başarılı oldu) yazılan bir şey olsa bile mutlaka çiz
  const ekran = ekranAdi();
  if (!zorla && ekran === S.sonEkran && mesgul()) return;
  S.sonEkran = ekran;
  S.kirli = false;
  gecisliCiz(app, ekraniYaz, ...gecisYonu(ekran));
}
function ekraniYaz() {
  if (!S.user) { app.innerHTML = girisHtml(); girisBagla(); return; }
  if (!S.yuklendi.fit) { app.innerHTML = '<div class="acilis"><img src="icons/icon-192.png" alt="BPT" width="96" height="96"></div>'; return; }
  if (!profilTamam(profil()) || S.profilDuzen) { app.innerHTML = profilHtml(); profilBagla(); return; }
  if (S.onay) { app.innerHTML = onayHtml(); onayBagla(); return; }
  if (S.urunTaslak) { app.innerHTML = urunFormHtml(); urunFormBagla(); return; }
  if (S.akis) { app.innerHTML = akisHtml(); akisBagla(); return; }
  const sayfalar = { bugun: [bugunHtml, bugunBagla], antrenman: [antrenmanHtml, antrenmanBagla], gelisim: [gelisimHtml, gelisimBagla], ayar: [ayarHtml, ayarBagla], claude: [claudeHtml, claudeBagla], plan: [planHtml, planBagla], urunler: [urunlerHtml, urunlerBagla] };
  const [h, b] = sayfalar[S.sekme] || sayfalar.bugun;
  app.innerHTML = h() + (['bugun', 'antrenman', 'gelisim'].includes(S.sekme) ? menuHtml() : '');
  b();
  menuBagla();
}
function sekmeGit(s) { if (s === 'bugun' && S.sekme === 'bugun') S.gun = null; S.onceki = S.sekme; S.sekme = s; ciz(true); scrollTo(0, 0); }

function menuHtml() {
  const b = (id, ik, ad) => `<button data-sekme="${id}" class="${S.sekme === id ? 'secili' : ''}">${IK[ik]}${ad}</button>`;
  return `<nav class="menu">${b('antrenman', 'dumbbell', 'Antrenman')}${b('bugun', 'ev', 'Bugün')}${b('gelisim', 'grafik', 'Gelişim')}</nav>`;
}
function menuBagla() { app.querySelectorAll('.menu button').forEach((b) => (b.onclick = () => sekmeGit(b.dataset.sekme))); }

// ---------- Giriş ----------
function girisHtml() {
  return `<div class="giris">
    <img class="logo" src="icons/icon-192.png" alt="BPT">
    <h1>BPT</h1><p>Benim Personal Training. KorkmazGider hesabınla gir.</p>
    <form id="gf">
      <div class="alan"><label>E-posta</label><input id="ge" type="email" autocomplete="username" required></div>
      <div class="alan"><label>Şifre</label><input id="gs" type="password" autocomplete="current-password" required></div>
      <div class="hata" id="gh"></div>
      <button class="btn ana" type="submit">Giriş Yap</button>
    </form>
    <button class="btn ince" id="gu" style="margin-top:10px;background:none;color:var(--soluk)">Şifremi unuttum</button>
  </div>`;
}
function girisBagla() {
  $('#gf').onsubmit = async (e) => {
    e.preventDefault(); $('#gh').textContent = '';
    try { await V.girisYap($('#ge').value.trim(), $('#gs').value); }
    catch { $('#gh').textContent = 'E-posta ya da şifre hatalı.'; }
  };
  $('#gu').onclick = async () => {
    const e = $('#ge').value.trim();
    if (!e) { $('#gh').textContent = 'Önce e-postanı yaz.'; return; }
    try { await V.sifreSifirla(e); toast('Şifre sıfırlama e-postası gönderildi'); } catch { $('#gh').textContent = 'Gönderilemedi.'; }
  };
}

// ---------- Profil ----------
function profilHtml() {
  const p = profil(), o = p.olculer || {};
  const ilk = !profilTamam(p);
  const v = (x) => (x ?? '') === '' ? '' : esc(String(x).replace('.', ','));
  return `<div class="sayfa">
    <div class="ust">${ilk ? '<div><h1>Merhaba 👋</h1><div class="alt-baslik">Hedeflerini hesaplamam için birkaç bilgi</div></div>' : '<button class="ikon-btn geri" id="pg">‹</button><h1>Profil</h1><span style="width:40px"></span>'}</div>
    <form id="pf">
      <div class="kart">
        <div class="alan"><label>Cinsiyet</label><div class="seg" id="pc">
          <button type="button" data-c="erkek" class="${p.cinsiyet === 'erkek' ? 'secili' : ''}">Erkek</button>
          <button type="button" data-c="kadin" class="${p.cinsiyet === 'kadin' ? 'secili' : ''}">Kadın</button></div></div>
        <div class="iki">
          <div class="alan"><label>Yaş</label><input name="yas" inputmode="numeric" value="${v(p.yas)}" required></div>
          <div class="alan"><label>Boy (cm)</label><input name="cm" inputmode="numeric" value="${v(p.cm)}" required></div>
          <div class="alan"><label>Kilo (kg)</label><input name="kg" inputmode="decimal" value="${v(p.kg)}" required></div>
          <div class="alan"><label>Hedef kilo (kg)</label><input name="hedefKg" inputmode="decimal" value="${v(p.hedefKg)}" required></div>
        </div>
      </div>
      <div class="kart"><h2>Ölçüler (cm, isteğe bağlı)</h2>
        <div class="dort">
          <div class="alan"><label>Bel</label><input name="bel" inputmode="decimal" value="${v(o.bel)}"></div>
          <div class="alan"><label>Kalça</label><input name="kalca" inputmode="decimal" value="${v(o.kalca)}"></div>
          <div class="alan"><label>Göğüs</label><input name="gogus" inputmode="decimal" value="${v(o.gogus)}"></div>
          <div class="alan"><label>Kol</label><input name="kol" inputmode="decimal" value="${v(o.kol)}"></div>
        </div>
      </div>
      <div class="hata" id="ph"></div>
      <button class="btn ana" type="submit">${ilk ? 'Başlayalım' : 'Kaydet'}</button>
    </form></div>`;
}
function profilBagla() {
  let cins = profil().cinsiyet || null;
  app.querySelectorAll('#pc button').forEach((b) => (b.onclick = () => { S.kirli = true; cins = b.dataset.c; segSec('#pc button', b); }));
  if ($('#pg')) $('#pg').onclick = () => { S.profilDuzen = false; ciz(true); };
  $('#pf').onsubmit = async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const p = { cinsiyet: cins, yas: sayiAl(f.get('yas')), cm: sayiAl(f.get('cm')), kg: sayiAl(f.get('kg')), hedefKg: sayiAl(f.get('hedefKg')),
      olculer: Object.fromEntries(['bel', 'kalca', 'gogus', 'kol'].map((k) => [k, sayiAl(f.get(k))]).filter(([, x]) => x)) };
    if (!profilTamam(p)) { $('#ph').textContent = 'Cinsiyet, yaş, boy, kilo ve hedef kiloyu doldur.'; return; }
    if (p.yas < 14 || p.yas > 100 || p.cm < 120 || p.cm > 230 || p.kg < 30 || p.kg > 300) { $('#ph').textContent = 'Değerleri kontrol et.'; return; }
    const ilk = !profilTamam(profil());
    const eskiKg = profil().kg;
    document.activeElement?.blur();
    await V.profilYaz({ profil: p, ...(ilk ? { olusturma: Date.now() } : {}) });
    if (ilk || p.kg !== eskiKg) await V.kiloEkle(bugun(), p.kg);
    S.profilDuzen = false; S.sekme = ilk ? 'bugun' : 'ayar';
    toast(ilk ? 'Hazırsın! İlk yemeğinin fotoğrafını çek 📷' : 'Profil kaydedildi, hedefler güncellendi');
    ciz(true);
  };
}

// ---------- Bugün ----------
function halka(kalan, hedef, alinan) {
  const r = 64, c = 2 * Math.PI * r, oran = Math.min(1, alinan / Math.max(1, hedef));
  const asti = kalan < 0;
  return `<div class="halka ${asti ? 'asti' : ''}"><svg width="150" height="150" viewBox="0 0 150 150">
    <circle cx="75" cy="75" r="${r}" fill="none" stroke-width="12" class="iz"/>
    <circle cx="75" cy="75" r="${r}" fill="none" stroke-width="12" stroke-linecap="round" class="dolu" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - oran)}"/></svg>
    <div class="orta"><span class="sayi">~${trSayi(Math.abs(kalan))}</span><span class="etiket">${asti ? 'kcal fazla' : 'kcal kaldı'}</span></div></div>`;
}
function makro(sinif, ad, al, hedef) {
  return `<div class="makro ${sinif}"><div class="satir"><b>${ad}</b><span>${Math.round(al)} / ${hedef} g</span></div><div class="cubuk"><i style="width:${Math.min(100, (al / Math.max(1, hedef)) * 100)}%"></i></div></div>`;
}
function ogunSatir(o) {
  const ad = (o.yemekler || []).filter((y, i) => (o.oranlar?.[i] ?? 1) > 0).map((y) => y.ad).join(', ') || 'Öğün';
  const img = o.kucukResim ? `<img src="data:image/jpeg;base64,${esc(o.kucukResim)}" alt="">` : '<span class="yer">🍽️</span>';
  const alt = (o.yemekler || []).filter((y) => y.alternatif);
  const tasarruf = alt.reduce((t, y) => t + (y.kcal - y.alternatif.kcal), 0);
  const ipucu = tasarruf >= 10 ? `<div class="ipucu">💡 ${alt.map((y) => esc(y.alternatif.ad)).join(', ')} olsaydı ~${trSayi(tasarruf)} kcal daha az</div>` : '';
  return `<button class="ogun" data-id="${o.id}">${img}<div class="bilgi"><div class="ad">${esc(ad)}</div><div class="ic">${o.sonradan ? 'sonradan eklendi' : saatYazi(o.zaman)} · Protein ${Math.round(o.toplam?.p || 0)} · Karb ${Math.round(o.toplam?.k || 0)} · Yağ ${Math.round(o.toplam?.y || 0)}</div>${ipucu}</div><span class="kcal">~${trSayi(o.toplam?.kcal || 0)}</span></button>`;
}
// Özet metnini cümle cümle ayırır ("2.090" içindeki nokta bölünmez: ardından boşluk yok)
const cumleler = (m) => String(m || '').split(' ').reduce((l, k) => { if (!l.length || /[.!?]$/.test(l.at(-1))) l.push(k); else l[l.length - 1] += ' ' + k; return l; }, []).filter((c) => c.trim());
function kocKart(oz, baslik, kapatId) {
  if (!oz) return '';
  return `<div class="kart koc"><div class="baslik"><b>🏋️ ${esc(baslik)}</b>${kapatId ? `<button class="soluk" aria-label="Kapat" data-kapat="${kapatId}">${CARPI}</button>` : ''}</div>
    <ul class="sayisal">${cumleler(oz.sayisal).map((c) => `<li>${esc(c)}</li>`).join('')}</ul>${oz.metin ? `<p class="metin">${esc(oz.metin)}</p>` : ''}</div>`;
}
function bugunHtml() {
  const bg = bugun(), t = S.gun || bg, h = H();
  const bugunMu = t === bg, yarinMi = t > bg;
  const yazilir = bugunMu || kayitGun() === t; // bugün ya da kayıt eklenebilen geçmiş gün
  const ogunler = gunlukOgunler(t);
  const top = toplamla(ogunler.map((o) => o.toplam || {}));
  const { hedef, devir } = gunHedefi(t);
  const kalan = hedef - top.kcal;
  const yarin = gunHedefi(gunKaydir(t, 1));
  const dun = gunKaydir(bg, -1);
  const dunOz = S.ozetler[dun];
  const dunGoster = bugunMu && dunOz && yerel.al('bpt-kapat-' + dun) !== '1';
  const gunOz = !bugunMu && !yarinMi ? S.ozetler[t] : null;
  const suBugun = (S.su || {})[t] || 0;
  const sonKilo = S.kilolar.at(-1);
  const tartiZamani = bugunMu && (!sonKilo || sonKilo.tarih <= gunKaydir(t, -7));
  const baslik = bugunMu ? 'Bugün' : t === dun ? 'Dün' : t === gunKaydir(bg, 1) ? 'Yarın' : tarihYazi(t).split(' ').slice(0, 2).join(' ');
  const geriOk = t > gunKaydir(bg, -GERI_GUN);
  const gun = `<div class="ust gun-sec"><div class="gun-orta"><h1>${baslik}</h1><div class="alt-baslik">${tarihYazi(t)}</div></div>
    <div class="gun-ok"><button class="ikon-btn" id="gGeri" ${geriOk ? '' : 'disabled'} aria-label="Önceki gün">‹</button><button class="ikon-btn" id="gIleri" ${yarinMi ? 'disabled' : ''} aria-label="Sonraki gün">›</button></div>
    <button class="ikon-btn" id="ayarBtn" aria-label="Ayarlar">${DISLI}</button></div>`;
  // Kalori dengesi: önceki günlerden kalan borç (fazla), bugün düşülen, yarına geçen
  const dusulen = h.kcal - hedef;
  const tabanaTakildi = devir > dusulen;
  const yarinBorc = yarin.devir;
  // Bu hafta (Pazartesiden dünkü güne kadar, kaydı olan günler): planlanan açık vs verilen açık
  const [yy, aa, gg] = t.split('-').map(Number);
  const pzt = gunKaydir(t, -((new Date(yy, aa - 1, gg, 12).getDay() + 6) % 7));
  const hGun = gunListesi().filter((g) => g.tarih >= pzt && g.tarih < (bugunMu ? t : gunKaydir(t, 1)));
  const hf = haftaOzeti(hGun, h.harcama, h.kcal);
  // Katlanır: kapalıyken tek satır özet (öğünler ve su ekrana sığsın); açık/kapalı hâli telefonda hatırlanır
  const dengeOzet = yarinMi ? `hedef ~${trSayi(hedef)}` : yarinBorc > 0 ? `<span class="eksi">${bugunMu ? 'yarından' : 'ertesi günden'} ${trSayi(yarinBorc)} düşer</span>` : kalan < 0 ? `<span class="eksi">+${trSayi(-kalan)} fazla</span>` : `<span class="arti">${bugunMu ? 'kalan' : 'altında'} ${trSayi(kalan)}</span>`;
  const denge = `<details class="kart denge" id="dengeKart" ${yarinMi || yerel.al('bpt-denge-acik') === '1' ? 'open' : ''}><summary><h2>Kalori dengesi</h2><span class="d-ozet">${dengeOzet}</span><i class="d-ok" aria-hidden="true">›</i></summary>
    <div class="d-satir"><span>Normal hedefin</span><b>~${trSayi(h.kcal)}</b></div>
    <div class="d-satir"><span>Önceki günlerden kalan fazla</span><b class="${devir > 0 ? 'eksi' : ''}">${devir > 0 ? trSayi(devir) : '0'}</b></div>
    ${devir > 0 ? `<div class="d-satir"><span>${bugunMu ? 'Bugün düşülen' : 'O gün düşülen'}</span><b class="eksi">−${trSayi(dusulen)}</b></div>` : ''}
    <div class="d-satir toplam"><span>${bugunMu ? 'Bugünün hedefi' : 'O günün hedefi'}</span><b>~${trSayi(hedef)}</b></div>
    ${tabanaTakildi ? `<p class="kucuk" style="color:var(--k);margin:2px 0 6px">Alt sınır ${trSayi(h.taban)} kcal; düşülemeyen ${trSayi(devir - dusulen)} kcal sonraki güne geçti.</p>` : ''}
    ${!yarinMi ? `<div class="d-satir"><span>${bugunMu ? 'Şu ana kadar' : 'Alınan'}</span><b>~${trSayi(top.kcal)}</b></div>
    <div class="d-satir"><span>${kalan < 0 ? 'Hedefi aştın' : bugunMu ? 'Kalan' : 'Hedefin altında'}</span><b class="${kalan < 0 ? 'eksi' : 'arti'}">${kalan < 0 ? '+' + trSayi(-kalan) : trSayi(kalan)}</b></div>
    <div class="d-satir"><span>${bugunMu ? 'Şu an yarına geçecek fazla' : 'Ertesi güne geçen fazla'}</span><b class="${yarinBorc > 0 ? 'eksi' : ''}">${yarinBorc > 0 ? trSayi(yarinBorc) : '0'}</b></div>` : ''}
    ${hf.gun ? `<div class="hafta-ozet"><b>Bu hafta (${hf.gun} gün)</b>
      <div class="d-satir"><span>Vermen gereken açık</span><b>${trSayi(hf.planlanan)}</b></div>
      <div class="d-satir"><span>Verdiğin açık</span><b class="${hf.verilen >= hf.planlanan ? 'arti' : ''}">${trSayi(hf.verilen)}</b></div>
      <div class="d-satir"><span>${hf.eksik > 0 ? 'Eksik kalan' : 'Hedefte ✓'}</span><b class="${hf.eksik > 0 ? 'eksi' : 'arti'}">${hf.eksik > 0 ? `${trSayi(hf.eksik)} (~${trSayi(kgKarsiligi(hf.eksik), 2)} kg)` : '+' + trSayi(hf.verilen - hf.planlanan)}</b></div></div>` : ''}
  </details>`;
  if (yarinMi) return `<div class="sayfa">${gun}${denge}<div class="kart bos"><span class="buyuk-emoji">🌅</span>Yarın sabah 06:00'da başlar.</div></div>`;
  return `<div class="sayfa ${yazilir ? 'cubuklu' : ''}">
    ${gun}
    ${dunGoster ? kocKart(dunOz, 'Dün nasıl geçti', dun) : ''}
    ${gunOz ? kocKart(gunOz, 'Koçun yorumu') : ''}
    <div class="kart"><div class="ozet">${halka(kalan, hedef, top.kcal)}<div>
      ${makro('m-p', 'Protein', top.p, h.protein)}${makro('m-k', 'Karbonhidrat', top.k, h.karb)}${makro('m-y', 'Yağ', top.y, h.yag)}
      <div class="kucuk soluk" style="margin-top:8px"><span class="bir">Hedef ~${trSayi(hedef)}</span> · <span class="bir">alınan ~${trSayi(top.kcal)}</span></div></div></div>
    </div>
    ${denge}
    ${yazilir && urunler().length ? `<div class="hizli">${urunler().slice(0, 8).map((u, i) => `<button class="hz" data-urun="${i}" aria-label="${esc(u.ad)} ekle">${kutuIcerik(u)}<span class="hz-ad">${esc(u.ad)}</span><span class="hz-kcal">~${trSayi(urunKalem(u).kcal)}</span></button>`).join('')}</div>` : ''}
    ${yazilir ? `<div class="kart su"><span>💧 Su</span><div class="su-bar">${Array.from({ length: SU_HEDEF }, (_, i) => `<i class="${i < suBugun ? 'dolu' : ''}"></i>`).join('')}</div><b>${suBugun}/${SU_HEDEF}</b><button class="ikon-btn" id="suEksi" aria-label="Bir bardak çıkar">−</button><button class="ikon-btn su-arti" id="suArti" aria-label="Bir bardak su ekle">+</button></div>` : ''}
    ${tartiZamani ? `<div class="kart"><h2>Tartıldın mı?</h2><form id="tf" class="btn-satir"><div class="alan" style="flex:1;margin:0"><input id="tk" inputmode="decimal" placeholder="kilo ${sonKilo ? trSayi(sonKilo.kg, 1) : ''}"></div><div class="alan" style="flex:1;margin:0"><input id="tb" inputmode="decimal" placeholder="bel cm${sonKilo?.bel ? ' ' + sonKilo.bel : ''}"></div><button class="btn ana" style="flex:0 0 90px" type="submit">Kaydet</button></form><p class="kucuk soluk" style="margin:6px 0 0">Bel: göbek hizasından, nefes verince mezurayla.</p></div>` : ''}
    <div class="kart"><h2>Öğünler</h2>${ogunler.length ? [...ogunler].reverse().map(ogunSatir).join('') : bugunMu ? `<div class="bos"><span class="buyuk-emoji">📷</span>Yediğin ya da içtiğin her şeyin fotoğrafını çek, gerisini ben hallederim.</div>` : `<div class="bos">Bu gün kayıt yok.${yazilir ? ' Unuttuğunu aşağıdan ekleyebilirsin.' : ''}</div>`}</div>
    ${bugunMu ? `<p class="soluk kucuk" style="text-align:center">Gün sabah 06:00'da yenilenir, dünün özeti o zaman gelir.</p>` : `<button class="btn" id="gBugun">Bugüne dön</button>`}
  </div>
  ${yazilir ? `<div class="cubuk-alt"><form class="ic" id="yf"><button type="button" class="foto-btn" id="fotoBtn" aria-label="Fotoğraf çek">${IK.kamera}</button><input class="yaz" id="yazi" placeholder="${bugunMu ? 'ya da yaz: 2 şekerli çay' : esc(gunAdi(t)) + ' için yaz: 2 şekerli çay'}" enterkeyhint="send" autocomplete="off"><button class="gonder" type="submit" aria-label="Gönder">↑</button></form></div>` : ''}`;
}
function gunGit(n) {
  const bg = bugun();
  let t = gunKaydir(S.gun || bg, n);
  if (t > gunKaydir(bg, 1)) t = gunKaydir(bg, 1);
  S.gun = t === bg ? null : t;
  ciz(true); scrollTo(0, 0);
  if (t < bg && !S.ozetler[t]) V.gunOzeti(t).then((o) => { if (o) { S.ozetler[t] = o; ciz(); } }).catch(() => {});
}
function bugunBagla() {
  if ($('#ayarBtn')) $('#ayarBtn').onclick = () => sekmeGit('ayar');
  $('#gGeri').onclick = () => gunGit(-1);
  if ($('#dengeKart')) $('#dengeKart').ontoggle = (e) => { if (!(S.gun && S.gun > bugun())) yerel.koy('bpt-denge-acik', e.target.open ? '1' : '0'); };
  $('#gIleri').onclick = () => gunGit(1);
  if ($('#gBugun')) $('#gBugun').onclick = () => { S.gun = null; ciz(true); scrollTo(0, 0); };
  if ($('#fotoBtn')) $('#fotoBtn').onclick = () => { if (!anahtarVar()) return; const f = $('#foto'); f.value = ''; f.click(); };
  if ($('#yf')) $('#yf').onsubmit = (e) => { e.preventDefault(); const m = $('#yazi').value.trim(); if (!m || !anahtarVar()) return; $('#yazi').value = ''; $('#yazi').blur(); tanimla({ metin: m }); };
  app.querySelectorAll('.ogun').forEach((b) => (b.onclick = () => ogunSheet(b.dataset.id)));
  if ($('#suArti')) $('#suArti').onclick = () => { const g = kayitGun(); V.suYaz(g, ((S.su || {})[g] || 0) + 1); };
  if ($('#suEksi')) $('#suEksi').onclick = () => { const g = kayitGun(); V.suYaz(g, Math.max(0, ((S.su || {})[g] || 0) - 1)); };
  app.querySelectorAll('[data-urun]').forEach((b) => (b.onclick = () => urunEkleBugune(urunler()[+b.dataset.urun])));
  app.querySelectorAll('[data-kapat]').forEach((b) => (b.onclick = () => { yerel.koy('bpt-kapat-' + b.dataset.kapat, '1'); ciz(true); }));
  if ($('#tf')) $('#tf').onsubmit = async (e) => {
    e.preventDefault(); const kg = sayiAl($('#tk').value);
    if (!kg || kg < 30 || kg > 300) { toast('Geçerli bir kilo yaz'); return; }
    const bel = sayiAl($('#tb').value);
    $('#tk').value = ''; $('#tk').blur();
    await V.kiloEkle(bugun(), kg, bel && bel > 40 && bel < 200 ? bel : null); await V.profilYaz({ profil: { ...profil(), kg } });
    toast('Kaydedildi, hedeflerin yeni kilona göre güncellendi');
  };
}
// Küçük önizleme resimleri sadece bugün ve dün için tutulur; daha eskiler silinir (veri hafif kalsın)
let temizlendi = false;
function resimTemizle() {
  if (temizlendi) return; temizlendi = true;
  const sinir = gunKaydir(bugun(), -1);
  for (const o of S.ogunler) if (o.kucukResim && o.tarih < sinir) V.ogunGuncelle(o.id, { kucukResim: null }).catch(() => {});
}
function anahtarVar() {
  if (S.fit?.geminiAnahtar) return true;
  toast('Fotoğraf okumak için Gemini anahtarı gerekli', 'Ayarlar', () => sekmeGit('ayar'), 6000);
  return false;
}
$('#foto').onchange = async (e) => {
  const file = e.target.files?.[0]; if (!file) return;
  try { const g = await gorselHazirla(file); if (S.fotoModu === 'etiket') { S.fotoModu = null; etiketTanimla(g.buyuk); } else if (S.fotoModu === 'urunResim') { S.fotoModu = null; if (S.urunTaslak) { S.urunTaslak.resim = g.kucuk; ciz(true); } } else tanimla({ gorsel: g.buyuk, kucuk: g.kucuk }); }
  catch (err) { console.error(err); toast('Fotoğraf açılamadı, tekrar dene'); }
};

// taban (Gemini'nin tam miktar tahmini) → kalem oranları (0 = yemedim, 1,5 = yarım daha) → eski kayıtlardaki genel porsiyon
const hesapla = (taban, oranlar, porsiyon) => porsiyonUygula(kalemOranUygula(taban, oranlar || []), PORSIYON[porsiyon || 'normal']);
const m1 = (x) => Number(x || 0).toLocaleString('tr-TR', { maximumFractionDigits: 1 });
// Kalem satırı: − miktar + (adet ya da porsiyon) ve tek dokunuşla "Yemedim". ek: öğün detayında "+1 kaşık"
function yemekSatir(y, i, oranlar, ek) {
  const oran = oranlar ? (oranlar[i] ?? 1) : 1;
  const yok = oran === 0, ic = y.tip === 'icecek';
  const a = !yok && y.alternatif && y.kcal - y.alternatif.kcal >= 5
    ? `<div class="ipucu">💡 ${esc(y.alternatif.ad)} olsaydı ~${trSayi(y.alternatif.kcal)} kcal, ~${trSayi(y.kcal - y.alternatif.kcal)} kcal daha az</div>` : '';
  const birim = y.birim || (ic ? 'ml' : 'g');
  const mik = !oranlar ? '' : yok
    ? `<div class="mik"><span class="mik-yok">${ic ? 'İçmedim' : 'Yemedim'}</span><button type="button" class="mik-geri" data-geri="${i}">Geri al</button></div>`
    : `<div class="mik"><button type="button" data-mi="${i}" data-yon="-1" aria-label="Azalt">−</button><span class="mik-yazi">${esc(miktarYazi(y, oran))}</span><button type="button" data-mi="${i}" data-yon="1" aria-label="Artır">+</button>${ek && !ic ? `<button type="button" class="mik-ek" data-ek="${i}" data-m="kasik">+1 kaşık</button>` : ''}<button type="button" class="mik-x" data-sifir="${i}">${ic ? 'İçmedim' : 'Yemedim'}</button></div>`;
  return `<div class="yemek-satir${yok ? ' yok' : ''}"><div style="flex:1;min-width:0"><div class="y-ad">${esc(y.ad)}</div>${yok ? '' : `<div class="mk">~${y.gram} ${birim} · Protein ${m1(y.p)} · Karb ${m1(y.k)} · Yağ ${m1(y.y)}</div>`}${a}${mik}</div><b>${yok ? '0' : '~' + trSayi(y.kcal)}</b></div>`;
}
// Miktar düğmeleri: kok içindeki −/+/Yemedim/Geri al → degis(i, yeniOran)
function miktarBagla(kok, taban, oranlar, degis) {
  kok.querySelectorAll('[data-mi]').forEach((b) => (b.onclick = () => { const i = +b.dataset.mi; degis(i, oranAdim(taban[i], oranlar[i] ?? 1, +b.dataset.yon)); }));
  kok.querySelectorAll('[data-sifir]').forEach((b) => (b.onclick = () => degis(+b.dataset.sifir, 0)));
  kok.querySelectorAll('[data-geri]').forEach((b) => (b.onclick = () => degis(+b.dataset.geri, 1)));
}

// ---------- Ürünler / fincan ----------
const SU_HEDEF = 8; // 8 × 250 ml ≈ 2 L içecekten (EFSA: erkek ~2,5 L toplam suyun ~%80'i)
function emojiler(str) {
  try { return Array.from(new Intl.Segmenter('tr', { granularity: 'grapheme' }).segment(str || ''), (x) => x.segment).filter((x) => x.trim()); }
  catch { return Array.from(str || '').filter((x) => x.trim()); }
}
function kutuIcerik(u) {
  const e = emojiler(u.emoji);
  if (e.length) return `<span class="hz-emoji">${esc(e[0])}</span>${e[1] ? `<span class="hz-emoji2">${esc(e[1])}</span>` : ''}`;
  if (u.resim) return `<img src="data:image/jpeg;base64,${esc(u.resim)}" alt="">`;
  return `<span class="hz-emoji">${u.tip === 'icecek' ? '☕' : '🍽️'}</span>`;
}
// "Faz 3: …" cümlesi yalnız 3. fazda gösterilir
const nasilYazi = (h) => { const b = S.fit?.programBasla; return b && programGunu(bugun(), b).faz >= 3 ? h.nasil : String(h.nasil || '').replace(/\s*Faz 3:.*$/s, ''); };
const urunler = () => S.fit?.urunler || [];
const fincan = () => S.fit?.fincanMl || 200;
function baglam() {
  const u = urunler().map((x) => { const k = urunKalem(x); return `- ${x.ad}: bir seferde ${k.gram} ${k.birim} = ${k.kcal} kcal, P ${k.p} K ${k.k} Y ${k.y}`; });
  return [`Fincanı/bardağı ~${fincan()} ml; içecekleri (çay, kahve, meyve suyu…) aksi yazmadıkça bu hacimde say.`,
    'İçeceklere şeker koymaz; şeker yazmadıysa şekersiz say.',
    u.length ? `Kayıtlı ürünleri (fotoğrafta/metinde görürsen tahmin etme, bu değerleri kullan):\n${u.join('\n')}` : ''].filter(Boolean).join('\n');
}
async function urunEkleBugune(u) {
  const k = urunKalem(u);
  const g = kayitGun(), gecmis = g !== bugun();
  const ref = await V.ogunEkle({ tarih: g, yemekler: [k], taban: [k], porsiyon: 'normal', toplam: toplamla([k]), kucukResim: null, kaynak: 'urun', metin: null, guven: 'yuksek', not: '', ...(gecmis ? { sonradan: true } : {}) });
  if (gecmis) gecmisDegisti(g);
  toast(`${u.ad} ${gecmis ? gunAdi(g) + ' gününe ' : ''}eklendi (~${trSayi(k.kcal)} kcal)`, 'Geri al', async () => { await V.ogunSil(ref.id); if (gecmis) gecmisDegisti(g); }, 5000);
}

function ipucuGoster(eklenen, t = bugun()) {
  if (t !== bugun()) { toast(`${gunAdi(t)} gününe ~${trSayi(eklenen.kcal)} kcal eklendi.`, null, null, 4000); return; }
  const top = toplamla(gunlukOgunler(t).map((o) => o.toplam || {}));
  const m = ogunSonrasiIpucu(top, H(), gunHedefi(t).hedef);
  toast(`~${trSayi(eklenen.kcal)} kcal eklendi.${m ? ' ' + m : ''}`, null, null, m ? 9000 : 3500);
}

// ---------- Onay (tanıma sonrası) ----------
async function tanimla({ gorsel, kucuk, metin, duzeltme, onceki }) {
  const id = Math.random();
  const eski = duzeltme ? S.onay : null; // düzeltme tutmazsa ilk tahmine dön
  S.onay = { id, tarih: eski?.tarih || kayitGun(), durum: 'bekliyor', gorsel: kucuk || null, buyuk: gorsel || null, metin: metin || null, duzeltme: duzeltme || null, porsiyon: 'normal' };
  ciz(true); scrollTo(0, 0);
  try {
    const r = await yemekTani({ anahtar: S.fit.geminiAnahtar, gorsel, metin, baglam: baglam(), duzeltme, onceki });
    if (S.onay?.id !== id) return;
    if (!r.yemekler.length) { S.onay = eski; ciz(true); toast(gorsel ? 'Fotoğrafta yemek bulamadım, tekrar çek ya da yaz' : 'Ne yediğini anlayamadım, biraz daha açık yazar mısın?', null, null, 5000); return; }
    Object.assign(S.onay, { durum: 'hazir', ...r });
  } catch (e) {
    console.error(e);
    if (S.onay?.id !== id) return;
    S.onay = eski;
    const anahtarHata = e.code === 401 || e.code === 403 || /api key/i.test(e.message || '');
    toast(anahtarHata ? 'Gemini anahtarı geçersiz, Ayarlar\'dan kontrol et' : e.code === 400 ? 'Gemini bu isteği okuyamadı, tekrar dene' : 'Bağlantı sorunu, tekrar dene', null, null, 5000);
  }
  ciz(true);
}
function onayHtml() {
  const o = S.onay;
  const resim = o.gorsel ? `<img class="onizleme" src="data:image/jpeg;base64,${o.gorsel}" alt="">` : '';
  if (o.durum === 'bekliyor') return `<div class="sayfa">${resim}<div class="bekle"><div class="donen"></div>${o.gorsel ? 'Fotoğrafa bakıyorum…' : 'Hesaplıyorum…'}</div><button class="btn" id="oi">Vazgeç</button></div>`;
  o.oranlar ||= [];
  const yemekler = hesapla(o.yemekler, o.oranlar, o.porsiyon);
  const t = toplamla(yemekler);
  return `<div class="sayfa">
    <div class="ust"><h1>Bu mu?</h1>${o.tarih !== bugun() ? `<span class="rozet">${esc(gunAdi(o.tarih))} gününe eklenecek</span>` : ''}${o.duzeltme || o.metin ? `<span class="soluk kucuk">“${esc(o.duzeltme || o.metin)}”</span>` : ''}</div>
    ${resim}
    ${o.guven === 'dusuk' ? `<div class="uyari">⚠️ Tahmin zayıf${o.not ? ': ' + esc(o.not) : ''}</div>` : ''}
    <div class="kart">${yemekler.map((y, i) => yemekSatir(y, i, o.oranlar)).join('')}
      <div class="toplam-satir"><span>Toplam</span><span>~${trSayi(t.kcal)} kcal</span></div></div>
    <p class="soluk kucuk" style="margin:-4px 2px 12px">Miktarı fotoğraftan tahmin ettim. Yemediğine “Yemedim” de, fazlasını aldıysan + ile artır.</p>
    <form class="duzelt" id="df"><input class="yaz" id="dz" placeholder="Yanlış mı? Yaz: tavuk değil ton balığı" enterkeyhint="send" autocomplete="off"><button class="gonder" type="submit" aria-label="Düzelt">↑</button></form>
    <div class="btn-satir"><button class="btn" id="oi">İptal</button><button class="btn ana" id="ok">Kaydet</button></div>
  </div>`;
}
function onayBagla() {
  $('#oi').onclick = () => { S.onay = null; ciz(true); };
  if (S.onay.durum !== 'hazir') return;
  miktarBagla(app, S.onay.yemekler, S.onay.oranlar, (i, oran) => { const y = scrollY; S.onay.oranlar[i] = oran; ciz(true); scrollTo(0, y); });
  $('#df').onsubmit = (e) => {
    e.preventDefault(); const d = $('#dz').value.trim(); if (!d) return;
    const o = S.onay;
    tanimla({ gorsel: o.buyuk, kucuk: o.gorsel, metin: o.metin, duzeltme: d, onceki: o.yemekler });
  };
  if ($('#ok')) $('#ok').onclick = async () => {
    const o = S.onay;
    // "Yemedim" denenler kayda girmez
    const kalan = o.yemekler.map((_, i) => i).filter((i) => (o.oranlar[i] ?? 1) > 0);
    if (!kalan.length) { toast('Hepsine “Yemedim” dedin. Kaydetmeyeceksen İptal\'e bas.', null, null, 4000); return; }
    const taban = kalan.map((i) => o.yemekler[i]), oranlar = kalan.map((i) => o.oranlar[i] ?? 1);
    const yemekler = hesapla(taban, oranlar, o.porsiyon);
    const toplam = toplamla(yemekler);
    const g = o.tarih || bugun(), gecmis = g !== bugun();
    const cift = ciftKayit(gunlukOgunler(g), yemekler);
    if (cift && !(await onayla(`${cift} son 30 dakikada zaten eklendi. Yine de ekleyeyim mi?`, 'Evet, ekle'))) return;
    S.onay = null; S.gun = gecmis ? g : null; S.sekme = 'bugun'; ciz(true); scrollTo(0, 0);
    try {
      await V.ogunEkle({ ...(gecmis ? { sonradan: true } : {}), tarih: g, yemekler, taban, oranlar, porsiyon: o.porsiyon, toplam, kucukResim: o.gorsel || null,
        kaynak: o.gorsel ? 'foto' : 'yazi', metin: [o.metin, o.duzeltme].filter(Boolean).join(' · ') || null, guven: o.guven, not: o.not || '' });
      ipucuGoster(toplam, g);
      if (gecmis) gecmisDegisti(g);
    } catch (e) { console.error(e); toast('Kaydedilemedi, tekrar dene'); }
  };
}

// ---------- Öğün detayı ----------
function ogunSheet(id) {
  const o = S.ogunler.find((x) => x.id === id); if (!o) return;
  const taban = o.taban || o.yemekler;
  sheetAc(`<h3>${o.sonradan ? 'Sonradan eklendi' : saatYazi(o.zaman)} · ~${trSayi(o.toplam?.kcal || 0)} kcal</h3>
    ${o.yemekler.map((y, i) => yemekSatir(y, i, o.oranlar || [], true)).join('')}
    <button class="btn ana" id="st" style="margin:12px 0 10px">↻ Bunu tekrar ${o.yemekler.every((y) => y.tip === 'icecek') ? 'içtim' : 'yedim'}</button>
    <button class="btn tehlike" id="ss">Öğünü sil</button>`, (s) => {
    miktarBagla(s, taban, o.oranlar || [], async (i, oran) => {
      const oranlar = taban.map((_, j) => (o.oranlar || [])[j] ?? 1); oranlar[i] = oran;
      const yemekler = hesapla(taban, oranlar, o.porsiyon);
      await V.ogunGuncelle(id, { oranlar, yemekler, toplam: toplamla(yemekler), taban });
      gecmisDegisti(o.tarih);
      ogunSheet(id);
    });
    s.querySelectorAll('[data-ek]').forEach((b) => (b.onclick = async () => {
      const i = +b.dataset.ek, m = 'kasik';
      const tam = porsiyonUygula([taban[i]], PORSIYON[o.porsiyon || 'normal'])[0];
      const k = { ...ekKalem(tam, m), adet: 1, olcu: 'kaşık' };
      sheetKapat();
      try {
        const ref = await V.ogunEkle({ tarih: bugun(), yemekler: [k], taban: [k], porsiyon: 'normal', toplam: toplamla([k]), kucukResim: null, kaynak: 'ek', metin: null, guven: o.guven || 'orta', not: '' });
        S.gun = null; sekmeGit('bugun');
        toast(`${k.ad} +1 kaşık eklendi (~${trSayi(k.kcal)} kcal)`, 'Geri al', () => V.ogunSil(ref.id), 5000);
      } catch (e) { console.error(e); toast('Kaydedilemedi, tekrar dene'); }
    }));
    s.querySelector('#st').onclick = async () => {
      sheetKapat();
      const ref = await V.ogunEkle({ tarih: bugun(), yemekler: o.yemekler, taban: taban, oranlar: o.oranlar || [], porsiyon: o.porsiyon || 'normal', toplam: o.toplam, kucukResim: o.kucukResim || null, kaynak: 'tekrar', metin: o.metin || null, guven: o.guven || 'orta', not: '' });
      S.gun = null; sekmeGit('bugun');
      toast(`Tekrar eklendi (~${trSayi(o.toplam?.kcal || 0)} kcal)`, 'Geri al', () => V.ogunSil(ref.id), 5000);
    };
    s.querySelector('#ss').onclick = async () => { if (!(await onayla('Bu öğün silinsin mi?'))) return; await V.ogunSil(id); gecmisDegisti(o.tarih); toast('Öğün silindi'); };
  });
}

// ---------- Gün sonu koçu ----------
function sayisalMetin(k) {
  const fark = Math.round(k.fark);
  let s = `~${trSayi(k.alinan)} kcal aldın, hedefin ~${trSayi(k.hedef)} idi. `;
  if (fark > 0) {
    s += `~${trSayi(fark)} kcal fazla. `;
    if (k.oneri) {
      const kalir = k.oneri.kcal >= fark;
      s += `${k.oneri.ad} (~${trSayi(k.oneri.kcal)} kcal) olmasaydı ${kalir ? 'hedefte kalırdın' : 'hedefe çok yaklaşırdın'} ve ~${trSayi(kgKarsiligi(k.oneri.kcal), 2)} kg daha verecektin. `;
    }
    s += `Bu ~${trSayi(fark)} kcal ertesi günün hedefinden düşülecek.`;
  } else {
    s += `Hedefin ~${trSayi(-fark)} kcal altında kaldın, bugün ~${trSayi(kgKarsiligi(H().harcama - k.alinan), 2)} kg yağ yaktın sayılır. 💪`;
  }
  if (k.protein.alinan < k.protein.hedef * 0.8) s += ` Protein ${k.protein.alinan}/${k.protein.hedef} g, eksik kaldı.`;
  return s;
}
async function ozetUret(t, elle = false) {
  const k = kocVerisi(t);
  if (!k.kalemler.length) return;
  const oz = { sayisal: sayisalMetin(k), metin: '', alinan: k.alinan, hedef: k.hedef };
  S.ozetler[t] = oz; ciz(true);
  if (elle) toast('Koç yorum yazıyor…');
  try {
    if (S.fit?.geminiAnahtar) oz.metin = (await kocMetni({ anahtar: S.fit.geminiAnahtar, ozet: { hedef: k.hedef, alinan: k.alinan, fark: k.fark, oneri: k.oneri, protein: k.protein, yenenler: k.kalemler.map((x) => `${x.ad} ~${x.kcal}${x.alternatif ? ` (hafifi: ${x.alternatif.ad} ~${x.alternatif.kcal})` : ''}`) } })).trim();
  } catch (e) { console.warn('Koç metni alınamadı', e); }
  S.ozetler[t] = oz;
  await V.gunOzetiYaz(t, oz);
  ciz(true);
}
// Geçmiş bir günün kaydı değişince o günün koç özeti yeniden yazılır (art arda değişiklikte tek sefer)
const ozetBekleyen = {};
function gecmisDegisti(t) {
  if (!t || t >= bugun()) return;
  clearTimeout(ozetBekleyen[t]);
  ozetBekleyen[t] = setTimeout(async () => {
    delete ozetBekleyen[t];
    try {
      if (gunlukOgunler(t).length) await ozetUret(t);
      else { delete S.ozetler[t]; ciz(); }
    } catch (e) { console.warn('Özet yenilenemedi', e); }
  }, 4000);
}
let dunBakildi = false;
async function dunuOzetle() {
  if (dunBakildi) return; dunBakildi = true;
  const dun = gunKaydir(bugun(), -1);
  try {
    const [d, b] = await Promise.all([V.gunOzeti(dun), V.gunOzeti(bugun())]);
    if (b) S.ozetler[bugun()] = b;
    if (d && Math.round(d.alinan) === Math.round(kocVerisi(dun).alinan)) S.ozetler[dun] = d;
    else if (gunlukOgunler(dun).length) await ozetUret(dun); // özet yok ya da 'Günü bitir'den sonra öğün eklenmiş
    ciz();
  } catch (e) { console.warn(e); dunBakildi = false; }
}

// ---------- Antrenman ----------
function haftaGunleri() {
  const t = bugun(); const [y, a, g] = t.split('-').map(Number);
  const d = new Date(y, a - 1, g, 12); const pzt = (d.getDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => gunKaydir(t, i - pzt));
}
const gunTamam = (g) => gunYapildi(S.antrenmanlar[g]);
function hareketHtml(h, i) {
  const m = h.birim === 'sn' ? `${h.miktar} sn` : `${h.miktar} tekrar${h.tek ? ' (her taraf)' : ''}`;
  return `<details class="hareket"><summary><span class="no">${i + 1}</span><div><div class="ad">${esc(h.ad)}</div><div class="soluk kucuk">${m}</div></div><span class="ok-ac">›</span></summary>
    ${animSvg(h.anim, 'kucuk-anim')}<p class="nasil">${esc(nasilYazi(h))}</p><a class="btn ince" href="${esc(h.video)}" target="_blank" rel="noopener">▶ Videoyu izle</a></details>`;
}
function seansKart(baslik, s, yapildi, id) {
  return `<div class="kart seans ${yapildi ? 'tamam' : ''}"><h2>${esc(baslik)} · ${s.tur} tur</h2>
    ${s.hareketler.map(hareketHtml).join('')}
    ${yapildi ? `<div class="btn yapildi">✓ Yapıldı</div>` : `<button class="btn ana baslat" data-akis="${id}">▶ Başla</button>`}</div>`;
}
function antrenmanHtml() {
  const t = bugun(), bas = S.fit?.programBasla;
  const hafta = haftaGunleri(); const sayi = hafta.filter(gunTamam).length;
  const kisalt = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'];
  const ust = `<div class="ust"><div><h1>Antrenman</h1><div class="alt-baslik">${tarihYazi(t)}</div></div><button class="ikon-btn" id="ayarBtn" aria-label="Ayarlar">${DISLI}</button></div>`;
  if (!bas) return `<div class="sayfa">${ust}<div class="kart bos"><span class="buyuk-emoji">🏋️</span>6 aylık program hazır: hafta içi günde tek seans, 10-15 dk, dumbbell ve kol ağırlıklı.<br><br><button class="btn ana" id="basla">Programı bugün başlat</button></div></div>`;
  const pg = programGunu(t, bas);
  const haftaKart = `<div class="kart"><h2>Bu hafta ${sayi}/5 gün tamam</h2><div class="hafta">${hafta.map((g, i) => `<span class="${gunTamam(g) ? 'ok' : ''} ${g === t ? 'bugun' : ''}">${kisalt[i]}</span>`).join('')}</div></div>`;
  if (pg.bitti) return `<div class="sayfa">${ust}<div class="kart bos"><span class="buyuk-emoji">🏆</span>6 aylık program bitti! Claude'a “yeni program” de.</div>${haftaKart}</div>`;
  const durum = `<div class="kart faz"><b>Ay ${Math.min(6, Math.ceil(pg.hafta / 4.33))} · Hafta ${pg.hafta}/${TOPLAM_HAFTA}</b><span>${FAZ_AD[pg.faz]}</span><div class="cubuk"><i style="width:${(pg.hafta / TOPLAM_HAFTA) * 100}%"></i></div></div>`;
  const kayit = S.antrenmanlar[t];
  const cezaVar = cezaGunu(S.antrenmanlar, t, bas);
  const cezaKart = cezaVar ? `<div class="kart ceza ${kayit?.ceza ? 'tamam' : ''}"><h2>⚠️ Ceza · ${tarihYazi(cezaVar)} kaçtı</h2>
      <p style="margin-top:0"><b>${CEZA.hareketler.map((h) => esc(h.ad.replace('Ceza: ', ''))).join(' + ')}</b></p>
      <p class="kucuk soluk">Tek tur, 3 dakika sürmez. Bugünün antrenmanına ek.</p>
      ${kayit?.ceza ? '<div class="btn yapildi">✓ Ceza ödendi</div>' : '<button class="btn tehlike-dolu baslat" data-akis="ceza">▶ Cezayı başlat</button>'}</div>` : '';
  if (!pg.tip) return `<div class="sayfa">${ust}${durum}${haftaKart}<div class="kart bos"><span class="buyuk-emoji">😌</span>Hafta sonu dinlenme. Pazartesi devam.</div>${cezaKart}</div>`;
  const o = seans(pg.faz, pg.hafta, pg.tip);
  return `<div class="sayfa">${ust}${durum}
    <p class="soluk kucuk" style="margin:0 0 10px">${esc(o.not)} Harekete dokun: nasıl yapılır + video.</p>
    <button class="btn ince" id="planBtn" style="margin-bottom:12px">📅 6 aylık planın tamamını gör</button>
    ${testHaftasi(pg.hafta) && !(S.fit?.testler || {})[pg.hafta] ? `<form class="kart test" id="testF"><h2>📏 ${pg.hafta === 1 ? 'Başlangıç' : 'Aylık'} güç testi</h2>
      <p class="kucuk" style="margin-top:0">Bu hafta bir kere, dinlenmişken: her hareketi formu bozulana kadar yap, sayıyı yaz. ${pg.hafta === 1 ? 'Bu ilk ölçüm; her ay bununla karşılaştıracağız.' : 'İlk testine göre ne kadar arttığını Gelişim sayfasında göreceksin.'}</p>
      ${TEST_ALAN.map(([k, ad, b]) => `<div class="alan"><label>${esc(ad)} (${b})</label><input name="${k}" inputmode="numeric"></div>`).join('')}
      <button class="btn ana" type="submit">Testi kaydet</button></form>` : ''}
    ${seansKart(SEANS_AD, o, gunYapildi(kayit), 'ogle')}
    ${haftaKart}${cezaKart}</div>`;
}
function antrenmanBagla() {
  $('#ayarBtn').onclick = () => sekmeGit('ayar');
  if ($('#basla')) $('#basla').onclick = () => V.profilYaz({ programBasla: bugun() });
  app.querySelectorAll('[data-akis]').forEach((b) => (b.onclick = () => akisBaslat(b.dataset.akis)));
  if ($('#planBtn')) $('#planBtn').onclick = () => sekmeGit('plan');
  if ($('#testF')) $('#testF').onsubmit = async (e) => {
    e.preventDefault(); const f = new FormData(e.target);
    const v = Object.fromEntries(TEST_ALAN.map(([k]) => [k, sayiAl(f.get(k))]).filter(([, x]) => x != null && x >= 0 && x < 1000));
    if (!Object.keys(v).length) { toast('En az bir sonucu yaz'); return; }
    const w = programGunu(bugun(), S.fit.programBasla).hafta;
    document.activeElement?.blur();
    if (!(await onayla(`Test sonuçları kaydedilsin mi? (${Object.entries(v).map(([k, x]) => `${k} ${x}`).join(', ')}) Sonradan değiştirilemez.`, 'Evet, kaydet'))) return;
    await V.profilYaz({ testler: { ...(S.fit.testler || {}), [w]: { ...v, tarih: bugun() } } });
    toast('Test kaydedildi 💪 Gelişim sayfasında görebilirsin');
  };
}

// ---------- 6 aylık plan ----------
const FAZ_ACIKLAMA = {
  1: 'Ay 1 · Alışma (hafta 1-4): günde tek seans, 2 tur (~10 dk). Hareketleri doğru öğrenirsin; tekrarlar her hafta 1 artar.',
  2: 'Ay 2-3 · Güçlenme (hafta 5-12): 3 tur (~15 dk), ağırlığı 3 saniyede indirerek. Tekrarlar iki haftada bir artar.',
  3: 'Ay 4-6 · Yoğunlaşma (hafta 13-26): zor versiyonlar (tek kol, tepede 2 sn sıkma, tek bacak); 7 kg artık daha ağır gelir. Tekrarlar iki haftada bir artar.',
};
function planHtml() {
  const bas = S.fit?.programBasla, simdi = bas ? programGunu(bugun(), bas) : null;
  const pzt = (w) => { if (!bas) return ''; const [y, a, g] = bas.split('-').map(Number); const d = new Date(y, a - 1, g, 12); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + (w - 1) * 7); return `${d.getDate()} ${AYLAR[d.getMonth()].slice(0, 3)}`; };
  const satir = (x) => x.hareketler.map((h) => `<li>${esc(h.ad)} <b>${h.miktar}${h.birim === 'sn' ? ' sn' : ''}</b>${h.tek ? ' <span class="soluk">(her taraf)</span>' : ''}</li>`).join('');
  let html = '';
  for (let w = 1; w <= TOPLAM_HAFTA; w++) {
    const f = w >= 13 ? 3 : w >= 5 ? 2 : 1;
    if (w === 1 || w === 5 || w === 13) html += `<h2 class="plan-faz">${FAZ_AD[f]}</h2><p class="kucuk soluk">${FAZ_ACIKLAMA[f]}</p>`;
    const A = seans(f, w, 'A'), Bb = seans(f, w, 'B');
    const bu = simdi?.hafta === w;
    html += `<details class="plan-hafta ${bu ? 'bu' : ''}" ${bu ? 'open' : ''}><summary><b>Hafta ${w}</b><span>${pzt(w)}${bu ? ' · bu hafta' : ''}</span><span>${A.tur} tur</span></summary>
      <div class="plan-gun"><h3>A günü · Pzt, Çar, Cum</h3><ul>${satir(A)}</ul></div>
      <div class="plan-gun"><h3>B günü · Sal, Per</h3><ul>${satir(Bb)}</ul></div></details>`;
  }
  return `<div class="sayfa">
    <div class="ust"><button class="ikon-btn geri" id="geri">‹</button><h1>6 aylık plan</h1><span style="width:40px"></span></div>
    <div class="kart kucuk"><b>Neden hep aynı hareketler?</b><p style="margin:6px 0 0">Kas, aynı hareketi her hafta biraz daha fazla yaptığında büyür (kademeli yüklenme). Hareketi sık değiştirirsen ne kadar ilerlediğini ölçemezsin, vücudun da yeni hareketi öğrenmekle uğraşır. Bu yüzden hareketler sabit; değişen tekrar, tur, tempo ve 4. aydan itibaren zor versiyonları. Günde tek seans: 4 kol / üst vücut hareketi + sonda 1 bacak hareketi. Kaçırdığın günün cezası kısa: 30 kol bükme + 10 şınav. Hafta sonu dinlenme.</p></div>
    ${html}</div>`;
}
function planBagla() {
  $('#geri').onclick = () => sekmeGit('antrenman');
  setTimeout(() => app.querySelector('.plan-hafta.bu')?.scrollIntoView({ block: 'center' }), 50);
}

// ---------- Adım adım antrenman ----------
let akisSaat = null, kilit = null, sesBag = null;
function bip(uzun = false) {
  try {
    sesBag ||= new (window.AudioContext || window.webkitAudioContext)();
    const o = sesBag.createOscillator(), g = sesBag.createGain();
    o.frequency.value = uzun ? 660 : 880; o.connect(g); g.connect(sesBag.destination);
    g.gain.setValueAtTime(0.25, sesBag.currentTime); g.gain.exponentialRampToValueAtTime(0.001, sesBag.currentTime + (uzun ? 0.8 : 0.25));
    o.start(); o.stop(sesBag.currentTime + (uzun ? 0.8 : 0.25));
  } catch {}
  try { navigator.vibrate?.(uzun ? [200, 100, 200] : 150); } catch {}
}
async function ekranAcikTut(ac) {
  try { if (ac && !kilit) kilit = await navigator.wakeLock?.request('screen'); if (!ac && kilit) { await kilit.release(); kilit = null; } } catch {}
}
const cezaPlani = (t, bas) => (cezaGunu(S.antrenmanlar, t, bas) ? CEZA : null);
function akisBaslat(ad) {
  const t = bugun(), bas = S.fit?.programBasla, pg = programGunu(t, bas);
  const plan = ad === 'ceza' ? cezaPlani(t, bas) : pg?.tip ? seans(pg.faz, pg.hafta, pg.tip) : null;
  if (!plan) return;
  S.akis = { ad, baslik: ad === 'ceza' ? '⚠️ Ceza' : 'Günlük antrenman', plan, tur: 1, i: 0, asama: 'hareket', bitis: null };
  bip(); ekranAcikTut(true); ciz(true); scrollTo(0, 0);
}
function sayacKur(sn, bitince) {
  clearInterval(akisSaat);
  S.akis.bitis = Date.now() + sn * 1000;
  const tik = () => {
    const kalan = Math.max(0, Math.ceil((S.akis?.bitis - Date.now()) / 1000));
    const el = $('#sayac'); if (el) el.textContent = kalan;
    const hal = $('#halkaSayac'); if (hal) hal.style.setProperty('--oran', String(kalan / sn));
    if (kalan <= 3 && kalan > 0 && el && el.dataset.son !== String(kalan)) { el.dataset.son = String(kalan); bip(); }
    if (kalan <= 0) { clearInterval(akisSaat); akisSaat = null; bip(true); bitince(); }
  };
  tik(); akisSaat = setInterval(tik, 250);
}
async function akisIleri() {
  const a = S.akis; if (!a) return;
  clearInterval(akisSaat); akisSaat = null;
  Object.assign(a, akisIlerle(a, a.plan.tur, a.plan.hareketler.length), { bitis: null });
  if (a.asama === 'bitti') {
    const t = bugun(), k = S.antrenmanlar[t];
    // Tek seans 'ogle' alanına yazılır (eski iki seanslı kayıtlarla uyum: gunYapildi)
    if (a.ad === 'ceza') await V.antrenmanYaz(t, { ogle: gunYapildi(k), ceza: true });
    else await V.antrenmanYaz(t, { ogle: true });
    bip(true); ekranAcikTut(false);
  }
  ciz(true); scrollTo(0, 0);
}
function akisHtml() {
  const a = S.akis, p = a.plan, n = p.hareketler.length;
  const ilerleme = `<div class="akis-ust"><button class="ikon-btn" id="akisKapat" aria-label="Çık">${CARPI}</button><span>${esc(a.baslik)}</span><b>Tur ${a.tur}/${p.tur}</b></div>
    <div class="akis-noktalar">${Array.from({ length: p.tur }, (_, t) => Array.from({ length: n }, (_, i) => { const once = t + 1 < a.tur || (t + 1 === a.tur && (i < a.i || a.asama === 'bitti')); const simdi = t + 1 === a.tur && i === a.i && a.asama === 'hareket'; return `<i class="${once ? 'ok' : ''} ${simdi ? 'simdi' : ''}"></i>`; }).join('')).join('<span></span>')}</div>`;
  if (a.asama === 'bitti') {
    return `<div class="sayfa akis">${ilerleme}<div class="akis-bitti"><span class="buyuk-emoji">🎉</span>
      <h1>${a.ad === 'ceza' ? 'Ceza ödendi!' : 'Bugünlük antrenman bitti!'}</h1>
      <p>${a.ad === 'ceza' ? 'Borç kapandı. Bugünün antrenmanını da unutma.' : 'Bugün başka seans yok. Helal olsun 💪 Şimdi whey zamanı 🥤'}</p>
      <button class="btn ana" id="akisTamam">Tamam</button></div></div>`;
  }
  const geriBtn = a.tur > 1 || a.i > 0 ? '<button class="btn ince akis-geri" id="akisGeri">‹ Önceki harekete dön</button>' : '';
  if (a.asama === 'dinlen') {
    const sonraki = p.hareketler[0];
    return `<div class="sayfa akis">${ilerleme}<div class="akis-dinlen">
      <p class="soluk">Dinlen</p>
      <div class="sayac-halka" id="halkaSayac"><span id="sayac">${DINLENME_SN}</span></div>
      <p>Sıradaki: <b>${a.tur}. tur</b> · ${esc(sonraki.ad)}</p>
      <button class="btn" id="akisAtla">Dinlenmeyi atla</button>${geriBtn}</div></div>`;
  }
  const h = p.hareketler[a.i];
  const miktar = h.birim === 'sn' ? `${h.miktar} saniye` : `${h.miktar} tekrar${h.tek ? '<small>her kol / bacak için</small>' : ''}`;
  const sonraki = a.i < n - 1 ? p.hareketler[a.i + 1].ad : a.tur < p.tur ? 'Dinlenme' : 'Bitiş';
  return `<div class="sayfa akis">${ilerleme}
    <div class="akis-hareket">${animSvg(h.anim, 'buyuk-anim')}<p class="soluk">${a.i + 1}. hareket</p><h1>${esc(h.ad)}</h1><div class="akis-miktar">${miktar}</div>
      <p class="nasil">${esc(nasilYazi(h))}</p>
      <a class="btn ince" href="${esc(h.video)}" target="_blank" rel="noopener">▶ Nasıl yapılır videosu</a></div>
    ${h.birim === 'sn' ? (a.bitis ? `<div class="sayac-halka" id="halkaSayac"><span id="sayac">${h.miktar}</span></div>` : `<button class="btn ana akis-buyuk" id="akisSure">⏱ ${h.miktar} sn başlat</button>`) : `<button class="btn ana akis-buyuk" id="akisYaptim">✓ Yaptım</button>`}
    <p class="soluk kucuk" style="text-align:center">Sıradaki: ${esc(sonraki)}</p>${geriBtn}</div>`;
}
function akisBagla() {
  const a = S.akis;
  $('#akisKapat').onclick = async () => {
    if (a.asama !== 'bitti' && !(await onayla('Antrenmandan çıkılsın mı? Yarım kalan seans yapılmış sayılmaz.', 'Evet, çık'))) return;
    clearInterval(akisSaat); akisSaat = null; S.akis = null; ekranAcikTut(false); ciz(true);
  };
  if ($('#akisTamam')) $('#akisTamam').onclick = () => { S.akis = null; ciz(true); scrollTo(0, 0); };
  if ($('#akisGeri')) $('#akisGeri').onclick = () => { clearInterval(akisSaat); akisSaat = null; Object.assign(a, akisGeri(a, a.plan.hareketler.length), { bitis: null }); ciz(true); scrollTo(0, 0); };
  if ($('#akisYaptim')) $('#akisYaptim').onclick = () => { bip(); akisIleri(); };
  if ($('#akisSure')) $('#akisSure').onclick = () => { bip(); const h = a.plan.hareketler[a.i]; a.bitis = 1; ciz(true); sayacKur(h.miktar, akisIleri); };
  if (a.asama === 'dinlen') { $('#akisAtla').onclick = akisIleri; if (!akisSaat) sayacKur(DINLENME_SN, akisIleri); }
}

// ---------- Gelişim ----------
function gelisimHtml() {
  const p = profil(), h = H(), t = bugun();
  const kilolar = S.kilolar;
  const ilk = kilolar[0], son = kilolar.at(-1);
  const gunler = gunListesi().filter((g) => g.tarih < t && g.tarih >= gunKaydir(t, -7));
  const ort = gunler.length ? gunler.reduce((s, g) => s + g.alinan, 0) / gunler.length : null;
  const hedefler7 = gunlukHedefler(gunListesi().filter((g) => g.tarih < t), h.kcal, h.taban);
  const tutan = gunler.filter((g) => g.alinan <= (hedefler7[g.tarih]?.hedef ?? h.kcal)).length;
  const g14 = gunListesi().filter((g) => g.tarih < t && g.tarih >= gunKaydir(t, -14));
  let tahmin = '';
  if (g14.length >= 7 && son) {
    const acik = h.harcama - g14.reduce((s, g) => s + g.alinan, 0) / g14.length;
    const kalanKg = son.kg - p.hedefKg;
    if (acik > 0 && kalanKg > 0) {
      const gun = Math.round((kalanKg * KCAL_KG) / acik);
      const [y, a, d] = t.split('-').map(Number); const v = new Date(y, a - 1, d + gun);
      tahmin = `${v.getDate()} ${AYLAR[v.getMonth()]} ${v.getFullYear()}`;
    }
  }
  return `<div class="sayfa">
    <div class="ust"><div><h1>Gelişim</h1><div class="alt-baslik">Hedef ${trSayi(p.hedefKg, 1)} kg</div></div><button class="ikon-btn" id="ayarBtn" aria-label="Ayarlar">${DISLI}</button></div>
    <div class="kart"><h2>Kilo</h2>${kilolar.length ? kiloGrafigi(kilolar, p.hedefKg) : '<div class="bos">Henüz tartı yok.</div>'}
      ${ilk && son ? `<p class="kucuk soluk" style="margin:8px 0 0">Başlangıç ${trSayi(ilk.kg, 1)} kg → şimdi ${trSayi(son.kg, 1)} kg (${son.kg - ilk.kg <= 0 ? '−' : '+'}${trSayi(Math.abs(son.kg - ilk.kg), 1)} kg)</p>` : ''}
      ${belFark(kilolar)}
      <button class="btn ince" id="kiloBtn" style="margin-top:10px">+ Tartı ekle</button></div>
    ${testKart()}
    <div class="istat">
      <div><b>${ort ? '~' + trSayi(ort) : '–'}</b><span>son 7 gün ort. kcal</span></div>
      <div><b>${gunler.length ? `${tutan}/${gunler.length}` : '–'}</b><span>hedefte kalınan gün</span></div>
      <div><b>~${trSayi(h.kcal)}</b><span>günlük hedef kcal</span></div>
      <div><b>${tahmin || '–'}</b><span>${tahmin ? 'bu gidişle hedefe varış' : 'tahmin için 7 gün veri lazım'}</span></div>
    </div>
  </div>`;
}
function belFark(kilolar) {
  const b = kilolar.filter((k) => k.bel);
  if (!b.length) return '';
  const f = b.at(-1).bel - b[0].bel;
  return `<p class="kucuk soluk" style="margin:4px 0 0">Bel: ${trSayi(b[0].bel, 1)} → ${trSayi(b.at(-1).bel, 1)} cm${b.length > 1 ? ` (${f <= 0 ? '−' : '+'}${trSayi(Math.abs(f), 1)} cm)` : ''}</p>`;
}
const TEST_ALAN = [['sinav', 'Şınav (tek seferde)', 'tekrar'], ['comelme', 'Çömelme (dumbbell göğüste, tek seferde)', 'tekrar'], ['plank', 'Plank', 'sn']];
function testKart() {
  const T = S.fit?.testler || {};
  const h = Object.keys(T).map(Number).sort((a, b) => a - b);
  if (!h.length) return `<div class="kart"><h2>Güç testleri</h2><p class="kucuk soluk" style="margin:0">Her 4 haftada bir Antrenman sayfasında güç testi çıkar; sonuçların burada birikir ve ne kadar güçlendiğini görürsün.</p></div>`;
  const ilk = T[h[0]];
  return `<div class="kart"><h2>Güç testleri</h2><table class="test-tablo"><tr><th>Hafta</th>${TEST_ALAN.map(([, ad]) => `<th>${esc(ad.split(' ')[0])}</th>`).join('')}</tr>
    ${h.map((w) => `<tr><td>${w}</td>${TEST_ALAN.map(([k, , b]) => { const v = T[w][k], f = v - (ilk[k] || 0); return `<td>${v ?? '–'}${b === 'sn' && v != null ? ' sn' : ''}${w !== h[0] && v != null && f ? ` <small class="${f > 0 ? 'arti' : 'eksi'}">${f > 0 ? '+' : ''}${f}</small>` : ''}</td>`; }).join('')}</tr>`).join('')}</table></div>`;
}
function gelisimBagla() {
  $('#ayarBtn').onclick = () => sekmeGit('ayar');
  $('#kiloBtn').onclick = () => sheetAc(`<h3>Tartı ekle</h3><form id="kf"><div class="alan"><label>Bugünkü kilon (kg)</label><input id="kk" inputmode="decimal" autofocus></div><button class="btn ana" type="submit">Kaydet</button></form>`, (s) => {
    s.querySelector('#kf').onsubmit = async (e) => {
      e.preventDefault(); const kg = sayiAl(s.querySelector('#kk').value);
      if (!kg || kg < 30 || kg > 300) { toast('Geçerli bir kilo yaz'); return; }
      sheetKapat(); await V.kiloEkle(bugun(), kg); await V.profilYaz({ profil: { ...profil(), kg } }); toast('Kaydedildi');
    };
  });
}

// ---------- Ayarlar ----------
function ayarHtml() {
  const p = profil(), h = H(), e = S.fit?.hedefElle || {};
  const bekleyen = (S.fit?.claudeNotlar || []).filter((n) => !n.yapildi).length;
  return `<div class="sayfa">
    <div class="ust"><button class="ikon-btn geri" id="geri">‹</button><h1>Ayarlar</h1><span style="width:40px"></span></div>
    <div class="kart">
      <button class="satir-btn" id="gnc"><span class="ay">${AY.yenile}Güncellemeyi denetle</span><span class="rozet">v${SURUM}</span></button>
      <button class="satir-btn" id="ur"><span class="ay">${AY.bardak}Ürünlerim ve fincanım</span><span class="rozet">${urunler().length} ürün · ${fincan()} ml</span></button>
      <button class="satir-btn" id="cn"><span class="ay">${AY.not}Claude Notları</span><span class="rozet ${bekleyen ? 'uyari' : ''}">${bekleyen ? bekleyen + ' bekliyor' : 'Yaz'}</span></button>
      <button class="satir-btn" id="pd"><span class="ay">${AY.kisi}Profil</span><span class="soluk kucuk">${p.cinsiyet === 'kadin' ? 'Kadın' : 'Erkek'}, ${p.yas} · ${p.cm} cm · ${trSayi(p.kg, 1)} kg</span></button>
    </div>
    <div class="kart"><h2>Günlük hedefler</h2>
      <p class="kucuk soluk" style="margin-top:0">Kutuları boş bırak, ben hesaplarım: günde ~${trSayi(h.harcama)} kcal yakıyorsun, kilo vermen için 500 eksiği hedefin olur. Hedef hiçbir gün alt sınırın altına inmez.</p>
      <form id="hf"><div class="uc">
        <div class="alan"><label>Kalori (kcal)</label><input name="kcal" inputmode="numeric" placeholder="${trSayi(h.kcal)}" value="${e.kcal ?? ''}"></div>
        <div class="alan"><label>Protein (g)</label><input name="protein" inputmode="numeric" placeholder="${h.protein}" value="${e.protein ?? ''}"></div>
        <div class="alan"><label>Alt sınır (kcal)</label><input name="taban" inputmode="numeric" placeholder="${trSayi(h.taban)}" value="${e.taban ?? ''}"></div>
      </div><p class="kucuk soluk" style="margin-top:0">Buna göre karbonhidrat ~${h.karb} g, yağ ~${h.yag} g.</p>
      <button class="btn ince" type="submit">Hedefleri kaydet</button></form></div>
    <div class="kart"><h2>Fotoğraftan kalori okuma</h2>
      <div class="satir-btn" style="border:0;padding-top:0"><span>Durum</span>${S.fit?.geminiAnahtar ? '<span class="rozet tamam">Açık ✓</span>' : '<span class="rozet uyari">Kurulmadı</span>'}</div>
      <form id="af"><div class="alan"><label>Gemini anahtarı (aistudio.google.com adresinden ücretsiz)</label><input id="ak" placeholder="${S.fit?.geminiAnahtar ? '•••• kayıtlı, değiştirmek için yapıştır' : 'AIza…'}" autocomplete="off"></div>
      <button class="btn ince" type="submit">Anahtarı kaydet</button></form></div>
    <button class="btn tehlike" id="cik">Çıkış yap</button>
    <p class="soluk kucuk" style="text-align:center">BPT v${SURUM} · Değerler tahmindir; sağlık sorunun varsa doktoruna danış.</p>
  </div>`;
}
function ayarBagla() {
  $('#geri').onclick = () => sekmeGit(['bugun', 'antrenman', 'gelisim'].includes(S.onceki) ? S.onceki : 'bugun');
  $('#gnc').onclick = () => guncelle(true);
  $('#cn').onclick = () => sekmeGit('claude');
  $('#ur').onclick = () => sekmeGit('urunler');
  $('#pd').onclick = () => { S.profilDuzen = true; ciz(true); scrollTo(0, 0); };
  $('#hf').onsubmit = async (e) => {
    e.preventDefault(); const f = new FormData(e.target);
    const kcal = sayiAl(f.get('kcal')), protein = sayiAl(f.get('protein')), taban = sayiAl(f.get('taban'));
    if (taban && (taban < 1000 || taban > 3000)) { toast('Alt sınır 1.000–3.000 kcal arası olmalı'); return; }
    const altSinir = taban || hedefler(profil(), {}).taban;
    if (kcal && kcal < altSinir) { toast(`Kalori ${trSayi(altSinir)} altına inemez`); return; }
    document.activeElement?.blur();
    await V.profilYaz({ hedefElle: { ...(kcal ? { kcal } : {}), ...(protein ? { protein } : {}), ...(taban ? { taban } : {}) } });
    if (!kcal && !protein && !taban) await V.alanSil('hedefElle');
    toast('Hedefler kaydedildi');
  };
  $('#af').onsubmit = async (e) => {
    e.preventDefault(); const k = $('#ak').value.trim();
    if (!/^AIza[\w-]{20,}$/.test(k)) { toast('Anahtar “AIza” ile başlamalı'); return; }
    $('#ak').value = ''; document.activeElement?.blur();
    await V.profilYaz({ geminiAnahtar: k }); toast('Anahtar kaydedildi ✓');
  };
  $('#cik').onclick = async () => { if (await onayla('Çıkış yapılsın mı?', 'Evet, çıkış yap')) V.cikisYap(); };
}

// ---------- Ürünlerim ----------
function urunlerHtml() {
  const l = urunler();
  return `<div class="sayfa">
    <div class="ust"><button class="ikon-btn geri" id="geri">‹</button><h1>Ürünlerim</h1><span style="width:40px"></span></div>
    <form id="ff" class="kart"><h2>Fincanım kaç ml?</h2>
      <div class="btn-satir"><div class="alan" style="flex:1;margin:0"><input id="fm" inputmode="numeric" value="${fincan()}"></div><button class="btn ince" style="flex:0 0 110px" type="submit">Kaydet</button></div>
      <p class="kucuk soluk" style="margin:8px 0 0">İçecekleri bu hacimde sayarım. Şekersiz kabul ederim.</p></form>
    <div class="kart"><h2>Kayıtlı ürünler</h2>
      ${l.length ? l.map((u, i) => { const k = urunKalem(u); return `<div class="not"><div class="metin"><b>${esc(u.ad)}</b><div class="soluk kucuk">Bir seferde ${k.gram} ${k.birim} · ~${trSayi(k.kcal)} kcal · Protein ${m1(k.p)} · Karb ${m1(k.k)} · Yağ ${m1(k.y)}${u.kcal ? ` · 100 ${u.birim}: ${u.kcal} kcal` : ''}</div></div><button class="soluk" data-duz="${i}" aria-label="Düzenle">${KALEM}</button><button class="soluk" data-sil="${i}">${CARPI}</button></div>`; }).join('')
        : '<div class="bos">Sık tükettiğin ürünlerin paketindeki besin tablosunu çek; Bugün sayfasında tek dokunuşla eklersin.</div>'}
    </div>
    <div class="btn-satir"><button class="btn ana" id="pk">📷 Paketten ekle</button><button class="btn" id="el">✍️ Elle ekle</button></div>
  </div>`;
}
function urunlerBagla() {
  $('#geri').onclick = () => sekmeGit('ayar');
  $('#ff').onsubmit = async (e) => {
    e.preventDefault(); const ml = sayiAl($('#fm').value);
    if (!ml || ml < 50 || ml > 1000) { toast('50–1000 ml arası yaz'); return; }
    document.activeElement?.blur(); await V.profilYaz({ fincanMl: Math.round(ml) }); toast('Fincan kaydedildi');
  };
  $('#pk').onclick = () => { if (!anahtarVar()) return; S.fotoModu = 'etiket'; const f = $('#foto'); f.value = ''; f.click(); };
  $('#el').onclick = () => { S.urunTaslak = { ad: '', tip: 'icecek', elle: true, porsiyon: fincan(), porsiyonKcal: null }; ciz(true); scrollTo(0, 0); };
  app.querySelectorAll('[data-duz]').forEach((b) => (b.onclick = () => { const i = +b.dataset.duz; S.urunTaslak = { ...urunler()[i], elle: urunler()[i].porsiyonKcal != null, indeks: i }; ciz(true); scrollTo(0, 0); }));
  app.querySelectorAll('[data-sil]').forEach((b) => (b.onclick = async () => {
    const u = urunler()[+b.dataset.sil];
    if (!(await onayla(`${u.ad} silinsin mi?`))) return;
    await V.profilYaz({ urunler: urunler().filter((_, i) => i !== +b.dataset.sil) });
  }));
}
async function etiketTanimla(gorsel) {
  S.urunTaslak = { bekliyor: true }; ciz(true); scrollTo(0, 0);
  try {
    const e = await etiketOku({ anahtar: S.fit.geminiAnahtar, gorsel });
    if (!e) { S.urunTaslak = null; ciz(true); toast('Besin tablosunu okuyamadım; tabloyu yakından, düz çek', null, null, 5000); return; }
    S.urunTaslak = { ...e, tip: e.birim === 'ml' ? 'icecek' : 'yemek', porsiyon: e.porsiyon || (e.birim === 'ml' ? fincan() : 100) };
  } catch (err) { console.error(err); S.urunTaslak = null; toast('Bağlantı sorunu, tekrar dene'); }
  ciz(true);
}
function urunFormHtml() {
  const u = S.urunTaslak;
  if (u.bekliyor) return `<div class="sayfa"><div class="bekle"><div class="donen"></div>Besin tablosunu okuyorum…</div><button class="btn" id="uv">Vazgeç</button></div>`;
  const tb = (k, ad) => `<button type="button" data-t="${k}" class="${u.tip === k ? 'secili' : ''}">${ad}</button>`;
  const v = (x) => (x ?? '') === '' ? '' : String(x).replace('.', ',');
  const bir = u.elle ? (u.tip === 'icecek' ? 'ml' : 'g') : u.birim;
  return `<div class="sayfa">
    <div class="ust"><h1>${u.indeks != null ? 'Ürünü düzenle' : 'Yeni ürün'}</h1></div>
    <form id="uf">
      <div class="kart">
        <div class="alan"><label>Adı</label><input name="ad" value="${esc(u.ad || '')}" placeholder="ör. Çay, Kremalı granül kahve" required></div>
        <div class="alan"><label>Emoji (Bugün sayfasındaki kutu, ör. ☕🥛)</label><input name="emoji" value="${esc(u.emoji || '')}" placeholder="☕"></div>
        <div class="alan"><label>Türü</label><div class="seg" id="ut">${tb('icecek', 'İçecek')}${tb('yemek', 'Yiyecek')}</div></div>
        <div class="alan"><label>Bir seferde ne kadar? (${bir})${u.tip === 'icecek' && !u.elle ? ' — toz ise kaç gram koyuyorsun' : ''}</label><input name="porsiyon" inputmode="decimal" value="${v(u.porsiyon)}" required></div>
      </div>
      ${u.elle ? `<div class="kart"><h2>Bir seferdeki değerler</h2><div class="dort">
          <div class="alan"><label>kcal</label><input name="porsiyonKcal" inputmode="decimal" value="${v(u.porsiyonKcal)}" required></div>
          <div class="alan"><label>Protein</label><input name="porsiyonP" inputmode="decimal" value="${v(u.porsiyonP)}"></div>
          <div class="alan"><label>Karb.</label><input name="porsiyonK" inputmode="decimal" value="${v(u.porsiyonK)}"></div>
          <div class="alan"><label>Yağ</label><input name="porsiyonY" inputmode="decimal" value="${v(u.porsiyonY)}"></div></div></div>`
      : `<div class="kart"><h2>Paketten okunan (100 ${u.birim})</h2><div class="dort">
          <div class="alan"><label>kcal</label><input name="kcal" inputmode="decimal" value="${v(u.kcal)}" required></div>
          <div class="alan"><label>Protein</label><input name="p" inputmode="decimal" value="${v(u.p)}"></div>
          <div class="alan"><label>Karb.</label><input name="k" inputmode="decimal" value="${v(u.k)}"></div>
          <div class="alan"><label>Yağ</label><input name="y" inputmode="decimal" value="${v(u.y)}"></div></div>
          <p class="kucuk soluk" style="margin:0">Paketteki tabloyla karşılaştır; yanlış okunan varsa düzelt.</p></div>`}
      <div class="kart"><h2>Görsel (Bugün sayfasındaki kutu)</h2><div class="btn-satir" style="align-items:center">${u.resim ? `<img class="ur-resim" src="data:image/jpeg;base64,${esc(u.resim)}" alt="">` : ''}<button type="button" class="btn ince" id="ug">📷 ${u.resim ? 'Değiştir' : 'Görsel ekle'}</button></div></div>
      <div class="btn-satir"><button type="button" class="btn" id="uv">İptal</button><button class="btn ana" type="submit">Kaydet</button></div>
    </form></div>`;
}
function urunFormBagla() {
  $('#uv').onclick = () => { S.urunTaslak = null; sekmeGit('urunler'); };
  if (!$('#uf')) return;
  $('#ug').onclick = () => { S.fotoModu = 'urunResim'; const f = $('#foto'); f.value = ''; f.click(); };
  app.querySelectorAll('#ut button').forEach((b) => (b.onclick = () => { S.urunTaslak.tip = b.dataset.t; S.kirli = true; segSec('#ut button', b); }));
  $('#uf').onsubmit = async (e) => {
    e.preventDefault();
    const f = new FormData(e.target), u = S.urunTaslak;
    const al = (k) => sayiAl(f.get(k)) ?? 0;
    const em = String(f.get('emoji') || '').trim();
    const yeni = { ad: String(f.get('ad')).trim(), tip: u.tip, porsiyon: al('porsiyon'), ...(em ? { emoji: em } : {}), ...(u.resim ? { resim: u.resim } : {}), ...(u.not ? { not: u.not } : {}) };
    if (u.elle) Object.assign(yeni, { birim: u.tip === 'icecek' ? 'ml' : 'g', porsiyonKcal: al('porsiyonKcal'), porsiyonP: al('porsiyonP'), porsiyonK: al('porsiyonK'), porsiyonY: al('porsiyonY') });
    else Object.assign(yeni, { birim: u.birim, kcal: al('kcal'), p: al('p'), k: al('k'), y: al('y') });
    if (!yeni.ad || !(yeni.porsiyon > 0)) { toast('Ad ve miktar gerekli'); return; }
    const l = [...urunler()];
    if (u.indeks != null) l[u.indeks] = yeni; else l.unshift(yeni); // yeni ürün en üstte (Hızlı ekle'de de ilk sırada)
    document.activeElement?.blur();
    await V.profilYaz({ urunler: l });
    S.urunTaslak = null; sekmeGit('urunler');
    toast(`${yeni.ad} kaydedildi (~${trSayi(urunKalem(yeni).kcal)} kcal)`);
  };
}

// ---------- Claude Notları ----------
function claudeHtml() {
  const notlar = (S.fit?.claudeNotlar || []).filter((n) => !n.yapildi).sort((a, b) => b.zaman - a.zaman);
  return `<div class="sayfa">
    <div class="ust"><button class="ikon-btn geri" id="geri">‹</button><h1>Claude Notları</h1><span style="width:40px"></span></div>
    <p class="soluk kucuk" style="margin-top:0">BPT'de görmek istediğin değişiklikleri buraya yaz. Claude'a “BPT notlarına bak” dediğinde bekleyenleri yapar.</p>
    <form id="nf" class="kart"><div class="alan"><textarea id="nm" rows="3" placeholder="Örn: Kahvaltıda yumurta sayısını sorsun">${esc(S.cnDuz ? (notlar.find((n) => n.id === S.cnDuz)?.metin || '') : '')}</textarea></div>
      <button class="btn ana ince" type="submit">${S.cnDuz ? 'Güncelle' : 'Not ekle'}</button>${S.cnDuz ? '<button class="btn ince" type="button" id="nv" style="margin-top:8px">Vazgeç</button>' : ''}</form>
    <div class="kart">${notlar.length ? notlar.map((n) => `<div class="not" data-id="${esc(n.id)}"><button class="tik" data-tik="${esc(n.id)}" aria-label="Tamamlandı"></button><div class="metin">${esc(n.metin)}<div class="soluk kucuk">${new Date(n.zaman).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}</div></div><button class="soluk" data-duz="${esc(n.id)}" aria-label="Düzenle">${KALEM}</button><button class="soluk" data-sil="${esc(n.id)}">${CARPI}</button></div>`).join('') : '<div class="bos">Bekleyen not yok.</div>'}</div>
    <p class="soluk kucuk">Kutuya dokun: tamamlandı, listeden kalkar.</p>
  </div>`;
}
function claudeBagla() {
  const notlar = () => [...(S.fit?.claudeNotlar || [])];
  $('#geri').onclick = () => { S.cnDuz = null; sekmeGit('ayar'); };
  $('#nf').onsubmit = async (e) => {
    e.preventDefault(); const m = $('#nm').value.trim(); if (!m) return;
    $('#nm').value = ''; document.activeElement?.blur();
    const l = notlar();
    if (S.cnDuz) { const n = l.find((x) => x.id === S.cnDuz); if (n) n.metin = m; S.cnDuz = null; }
    else l.push({ id: Math.random().toString(36).slice(2, 10), metin: m, zaman: Date.now(), yapildi: false });
    await V.profilYaz({ claudeNotlar: l });
  };
  if ($('#nv')) $('#nv').onclick = () => { S.cnDuz = null; ciz(true); };
  app.querySelectorAll('[data-tik]').forEach((b) => (b.onclick = () => V.profilYaz({ claudeNotlar: notlar().filter((n) => n.id !== b.dataset.tik) })));
  app.querySelectorAll('[data-duz]').forEach((b) => (b.onclick = () => { S.cnDuz = b.dataset.duz; ciz(true); $('#nm')?.focus(); }));
  app.querySelectorAll('[data-sil]').forEach((b) => (b.onclick = async () => { if (!(await onayla('Bu not silinsin mi?'))) return; V.profilYaz({ claudeNotlar: notlar().filter((n) => n.id !== b.dataset.sil) }); }));
}

// ---------- Güncelleme ----------
async function yayindakiSurum() {
  try {
    const r = await fetch(`js/app.js?t=${Date.now()}`, { cache: 'no-store' });
    const t = await r.text();
    return (t.match(/const SURUM = '([^']+)'/) || [])[1] || null;
  } catch { return null; }
}
async function guncelle(elle = false) {
  const yeni = await yayindakiSurum();
  if (!elle && (!yeni || yeni === SURUM)) return;
  if (elle && !yeni) { toast('Kontrol edilemedi, internetini kontrol et'); return; }
  if (elle && yeni === SURUM) { toast(`Zaten en güncel sürüm (v${SURUM}) ✓`); return; }
  if (!elle && mesgul()) { toast(`Yeni sürüm var (v${yeni})`, 'Güncelle', () => guncelle(true), 8000); return; }
  try { const reg = await navigator.serviceWorker?.getRegistration(); await reg?.update(); for (const k of await caches.keys()) await caches.delete(k); } catch {}
  location.reload();
}
setTimeout(() => guncelle(false), 2500);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  guncelle(false);
  // gün değiştiyse yeniden çiz + dünü özetle
  if (S.sonGun && S.sonGun !== bugun()) { dunBakildi = false; dunuOzetle(); }
  S.sonGun = bugun(); ciz();
});
S.sonGun = bugun();
setInterval(() => {
  if (S.sonGun === bugun()) return;
  S.sonGun = bugun(); S.gun = null; dunBakildi = false; dunuOzetle(); ciz();
}, 60e3);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
