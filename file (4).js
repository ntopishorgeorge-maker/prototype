import { FAMILIES } from './constants';

export const hexToRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

export const rgbToHex = (rgb) =>
  '#' + rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();

export function hexToHsl(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const l = (max + min) / 2;
  if (!d) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h;
  if (max === r) h = ((g - b) / d + 6) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return { h: h * 60, s, l };
}

// CIELAB distances approximate perceived difference far better than RGB.
export function rgbToLab(rgb) {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047);
  const y = f(0.2126 * r + 0.7152 * g + 0.0722 * b);
  const z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

export const labDistance = (a, b) =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const REFERENCES = FAMILIES.map((f) => ({ ...f, lab: rgbToLab(hexToRgb(f.hex)) }));

export function familyOf(hex) {
  const lab = rgbToLab(hexToRgb(hex));
  return REFERENCES.reduce((best, f) =>
    labDistance(lab, f.lab) < labDistance(lab, best.lab) ? f : best).name;
}

export const isNeutral = (name) =>
  Boolean(FAMILIES.find((f) => f.name === name)?.neutral);

export function temperatureOf(hex) {
  const { h, s, l } = hexToHsl(hex);
  if (s < 0.12 || l < 0.08 || l > 0.94) return 'Neutral';
  return h < 75 || h > 320 ? 'Warm' : 'Cool';
}

/** Chromatic colors run by hue, followed by greys from light to dark. */
export function compareHue(a, b) {
  const x = hexToHsl(a);
  const y = hexToHsl(b);
  const xGrey = x.s < 0.12;
  const yGrey = y.s < 0.12;
  if (xGrey !== yGrey) return xGrey ? 1 : -1;
  return xGrey ? y.l - x.l : x.h - y.h || y.l - x.l;
}

/**
 * Finds dominant and secondary garment colors from canvas ImageData.
 * 1. Flood-fills inward from the edges to discard a plain backdrop.
 * 2. Buckets remaining pixels, weighted toward the center.
 * 3. Merges perceptually similar buckets and ranks them.
 */
export function extractColors({ data, width, height }) {
  const total = width * height;
  const labs = new Array(total);
  const excluded = new Uint8Array(total);

  for (let i = 0; i < total; i += 1) {
    const p = i * 4;
    if (data[p + 3] < 128) excluded[i] = 1;
    labs[i] = rgbToLab([data[p], data[p + 1], data[p + 2]]);
  }

  const edges = [];
  for (let x = 0; x < width; x += 1) edges.push(x, (height - 1) * width + x);
  for (let y = 0; y < height; y += 1) edges.push(y * width, y * width + width - 1);

  const opaqueEdges = edges.filter((i) => !excluded[i]);
  const transparentOnly = excluded.slice();

  if (opaqueEdges.length) {
    // The median edge color resists a sleeve touching the frame.
    const backdrop = [0, 1, 2].map((c) => {
      const values = opaqueEdges.map((i) => labs[i][c]).sort((a, b) => a - b);
      return values[Math.floor(values.length / 2)];
    });
    const queue = [];
    const visit = (i) => {
      if (!excluded[i] && labDistance(labs[i], backdrop) < 12) {
        excluded[i] = 1;
        queue.push(i);
      }
    };
    opaqueEdges.forEach(visit);
    while (queue.length) {
      const i = queue.pop();
      const x = i % width;
      if (x > 0) visit(i - 1);
      if (x < width - 1) visit(i + 1);
      if (i >= width) visit(i - width);
      if (i < total - width) visit(i + width);
    }
  }

  // White-on-white images may vanish entirely, so fall back to all opaque pixels.
  const remaining = excluded.reduce((n, v) => n + (v ? 0 : 1), 0);
  const mask = remaining < total * 0.05 ? transparentOnly : excluded;

  const buckets = new Map();
  for (let i = 0; i < total; i += 1) {
    if (mask[i]) continue;
    const p = i * 4;
    const key = ((data[p] >> 4) << 8) | ((data[p + 1] >> 4) << 4) | (data[p + 2] >> 4);
    const dx = (i % width) / width - 0.5;
    const dy = Math.floor(i / width) / height - 0.5;
    const weight = 1.5 - Math.hypot(dx, dy);
    const bucket = buckets.get(key) || { w: 0, rgb: [0, 0, 0] };
    bucket.w += weight;
    for (let c = 0; c < 3; c += 1) bucket.rgb[c] += data[p + c] * weight;
    buckets.set(key, bucket);
  }

  const clusters = [];
  [...buckets.values()].sort((a, b) => b.w - a.w).forEach((bucket) => {
    const rgb = bucket.rgb.map((v) => v / bucket.w);
    const lab = rgbToLab(rgb);
    const match = clusters.find((c) => labDistance(c.lab, lab) < 16);
    if (match) {
      const w = match.w + bucket.w;
      match.rgb = match.rgb.map((v, c) => (v * match.w + rgb[c] * bucket.w) / w);
      match.w = w;
    } else clusters.push({ w: bucket.w, rgb, lab });
  });
  clusters.sort((a, b) => b.w - a.w);

  if (!clusters.length) return { primary: '#A8A49C', secondary: null };
  const weightTotal = clusters.reduce((sum, c) => sum + c.w, 0);
  const second = clusters.slice(1).find((c) => c.w / weightTotal > 0.06);
  return {
    primary: rgbToHex(clusters[0].rgb),
    secondary: second ? rgbToHex(second.rgb) : null,
  };
}
