// BPT Firestore katmanı — tüm veri fit/{uid} altında
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js';
import {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, onAuthStateChanged, signInWithEmailAndPassword, signOut, sendPasswordResetEmail,
} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, addDoc,
  collection, onSnapshot, query, where, orderBy, deleteField,
} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js';
import { firebaseConfig } from './firebase-config.js';

const fb = initializeApp(firebaseConfig);
export const auth = initializeAuth(fb, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
const db = initializeFirestore(fb, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });

let uid = null;
export const oturumDinle = (cb) => onAuthStateChanged(auth, (u) => { uid = u?.uid || null; cb(u); });
export const girisYap = (e, s) => signInWithEmailAndPassword(auth, e, s);
export const sifreSifirla = (e) => sendPasswordResetEmail(auth, e);
export const cikisYap = () => signOut(auth);

// İnternet yokken Firestore yazıyı telefona hemen kaydeder ama sunucu onayı gelmez; ekran onu beklerken takılmasın diye en fazla 1,5 sn beklenir.
const yaz = (p) => { p.catch((e) => console.warn('Yazılamadı', e)); return Promise.race([p, new Promise((r) => setTimeout(r, 1500))]); };

const kok = () => doc(db, 'fit', uid);
const kol = (ad) => collection(db, 'fit', uid, ad);

// ---------- Profil / ayarlar (fit/{uid}) ----------
export const profilDinle = (cb) => onSnapshot(kok(), (s) => cb(s.exists() ? s.data() : {}));
// mergeFields: verilen üst alanlar (profil, hedefElle…) bütünüyle değişir — silinen alt alan geri gelmez
export const profilYaz = (alanlar) => yaz(setDoc(kok(), alanlar, { mergeFields: Object.keys(alanlar) }));
export const alanSil = (ad) => yaz(updateDoc(kok(), { [ad]: deleteField() }));

// KorkmazGider hanesindeki Gemini anahtarını (varsa) bir kez kopyala
export async function anahtarKopyala(mevcut) {
  if (mevcut) return mevcut;
  try {
    const u = await getDoc(doc(db, 'users', uid));
    const hid = u.exists() && u.data().hid;
    if (!hid) return null;
    const h = await getDoc(doc(db, 'households', hid));
    const k = h.exists() && h.data().geminiAnahtar;
    if (k) { await profilYaz({ geminiAnahtar: k }); return k; }
  } catch (e) { console.warn('Anahtar kopyalanamadı', e); }
  return null;
}

// ---------- Öğünler ----------
// {tarih, saat, yemekler:[{ad,gram,kcal,p,k,y}], taban:[...porsiyon öncesi], porsiyon, toplam:{kcal,p,k,y}, kucukResim, kaynak, guven, not}
export const ogunEkle = (o) => { const ref = doc(kol('ogunler')); return yaz(setDoc(ref, { ...o, zaman: Date.now() })).then(() => ref); };
export const ogunGuncelle = (id, alanlar) => yaz(updateDoc(doc(kol('ogunler'), id), alanlar));
export const ogunSil = (id) => yaz(deleteDoc(doc(kol('ogunler'), id)));
// başlangıç tarihinden bugüne tüm öğünler (canlı)
export const ogunleriDinle = (baslangic, cb) =>
  onSnapshot(query(kol('ogunler'), where('tarih', '>=', baslangic)), (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() }))));

// ---------- Kilo (doc id = tarih) ----------
export const kiloEkle = (tarih, kg, bel) => yaz(setDoc(doc(kol('kilolar'), tarih), { tarih, kg, ...(bel ? { bel } : {}) }));
export const kilolariDinle = (cb) => onSnapshot(kol('kilolar'), (s) => cb(s.docs.map((d) => d.data()).sort((a, b) => a.tarih.localeCompare(b.tarih))));

// ---------- Antrenman (doc id = tarih) ----------
// {tarih, ogle: bool, aksam: bool, ceza: bool} — alanlar birleştirilir
export const antrenmanYaz = (tarih, alanlar) => yaz(setDoc(doc(kol('antrenmanlar'), tarih), { tarih, ...alanlar, zaman: Date.now() }, { merge: true }));
export const antrenmanlariDinle = (cb) => onSnapshot(kol('antrenmanlar'), (s) => cb(Object.fromEntries(s.docs.map((d) => [d.id, d.data()]))));

// ---------- Gün özeti (koç) ----------
export const gunOzetiYaz = (tarih, o) => yaz(setDoc(doc(kol('gunler'), tarih), { ...o, tarih, zaman: Date.now() }));
export async function gunOzeti(tarih) {
  const s = await getDoc(doc(kol('gunler'), tarih));
  return s.exists() ? s.data() : null;
}

// ---------- Su (doc id = tarih, bardak sayısı) ----------
export const suYaz = (tarih, bardak) => yaz(setDoc(doc(kol('su'), tarih), { tarih, bardak }));
export const suDinle = (cb) => onSnapshot(kol('su'), (s) => cb(Object.fromEntries(s.docs.map((d) => [d.id, d.data().bardak || 0]))));
