const MAX_EDGE = 1280;
const QUALITY  = 0.82;

export function pickImage({ maxEdge = MAX_EDGE, quality = QUALITY } = {}) {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.capture = 'environment';

    input.addEventListener('change', async () => {
      const file = input.files?.[0];
      if (!file) { resolve(null); return; }
      try {
        const blob = await compressImage(file, maxEdge, quality);
        resolve(blob);
      } catch {
        resolve(null);
      }
    }, { once: true });

    input.click();
  });
}

export function pickImages({ maxEdge = MAX_EDGE, quality = QUALITY } = {}) {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;

    input.addEventListener('change', async () => {
      if (!input.files?.length) { resolve([]); return; }
      const results = await Promise.all(
        [...input.files].map(f => compressImage(f, maxEdge, quality).catch(() => null))
      );
      resolve(results.filter(Boolean));
    }, { once: true });

    input.click();
  });
}

function compressImage(file, maxEdge, quality) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxEdge || height > maxEdge) {
        const ratio = Math.min(maxEdge / width, maxEdge / height);
        width  = Math.round(width  * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement('canvas');
      canvas.width  = width;
      canvas.height = height;
      canvas.getContext('2d').drawImage(img, 0, 0, width, height);
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('toBlob failed')), 'image/jpeg', quality);
    };

    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('load failed')); };
    img.src = url;
  });
}

export function blobToDataURL(blob) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(blob);
  });
}

export function displayBlob(imgEl, blob) {
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  imgEl.src = url;
  imgEl.addEventListener('load', () => URL.revokeObjectURL(url), { once: true });
}
