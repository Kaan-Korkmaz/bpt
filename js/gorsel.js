// Fotoğrafı küçült: Gemini için 1600px, kayıt için 200px küçük resim (base64, önek yok)
async function yukle(file) {
  try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch {
    const url = URL.createObjectURL(file);
    const img = new Image(); img.src = url; await img.decode(); URL.revokeObjectURL(url); return img;
  }
}
function ciz(img, kenar, kalite) {
  const w = img.width, h = img.height, o = Math.min(1, kenar / Math.max(w, h));
  const c = document.createElement('canvas'); c.width = Math.round(w * o); c.height = Math.round(h * o);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', kalite).split(',')[1];
}
export async function gorselHazirla(file) {
  const img = await yukle(file);
  const r = { buyuk: ciz(img, 1600, 0.85), kucuk: ciz(img, 200, 0.6) };
  img.close?.();
  return r;
}
