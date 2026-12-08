export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Gagal membaca file gambar.'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal memproses file gambar.'));
    reader.readAsDataURL(file);
  });
}

export function validateImageFile(file: File, maxMb = 5): string | null {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
  if (!allowedTypes.includes(file.type)) {
    return 'Format gambar harus JPG, PNG, WebP, atau AVIF.';
  }
  if (file.size > maxMb * 1024 * 1024) {
    return `Ukuran gambar maksimal ${maxMb} MB.`;
  }
  return null;
}
