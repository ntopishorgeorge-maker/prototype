import { extractColors } from './color';

const MAX_EDGE = 1100;
const SAMPLE_EDGE = 110;

function drawScaled(img, maxEdge, background) {
  const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = canvas.getContext('2d', { willReadFrequently: !background });
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return { canvas, ctx };
}

/** Compresses a file and extracts its palette without leaving the browser. */
export async function processImage(file) {
  if (!file.type.startsWith('image/')) throw new Error('Please choose an image file.');
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () =>
        reject(new Error('This image could not be read. Please try a JPG, PNG or WebP.'));
      element.src = url;
    });
    if (!img.naturalWidth || !img.naturalHeight) {
      throw new Error('This image has no readable dimensions.');
    }
    // Sample before flattening so transparent PNG backdrops can be ignored.
    const sample = drawScaled(img, SAMPLE_EDGE);
    const colors = extractColors(
      sample.ctx.getImageData(0, 0, sample.canvas.width, sample.canvas.height));
    const { canvas } = drawScaled(img, MAX_EDGE, '#F3F1EC');
    return { image: canvas.toDataURL('image/jpeg', 0.82), ...colors };
  } finally {
    URL.revokeObjectURL(url);
  }
}
