// Antrenman programı — kullanıcıyla birlikte hazırlanacak (şimdilik boş).
// gunler: { 1: Pazartesi … 5: Cuma, 6: Cumartesi, 0: Pazar } → { baslik, sure, hareketler: [{ ad, set, tekrar, kg, not }] }
export const PROGRAM = { gunler: {} };

export function bugununProgrami(tarih = new Date(), program = PROGRAM) {
  return program.gunler[tarih.getDay()] || null;
}
