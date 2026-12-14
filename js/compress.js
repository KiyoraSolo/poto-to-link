import { MAX_BYTES } from './config.js';

// Kecilkan foto besar supaya muat di batas Vercel
export async function fitToLimit(file) {
  if (file.size <= MAX_BYTES) return file;
  if (file.type === 'image/gif') throw new Error('GIF maksimal 4 MB');
  const bmp = await createImageBitmap(file);
  let scale = Math.min(1, 3000 / Math.max(bmp.width, bmp.height));
  for (let i = 0; i < 6; i++, scale *= 0.75) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((ok) => canvas.toBlob(ok, 'image/jpeg', 0.85));
    if (blob && blob.size <= MAX_BYTES) {
      return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
    }
  }
  throw new Error('Foto terlalu besar untuk dikecilkan');
}
