import {
  CATEGORIES, FAMILIES, MATERIALS, OCCASIONS, SEASONS, SLOTS, TEMPERATURES, WEIGHTS,
} from './constants';
import { familyOf, temperatureOf } from './color';

export function downloadBackup(garments, outfits) {
  const payload = {
    app: 'garde-robe', version: 1, exportedAt: new Date().toISOString(), garments, outfits,
  };
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(payload)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `garde-robe-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const oneOf = (list, value, fallback) => (list.includes(value) ? value : fallback);
const isHex = (value) => /^#[0-9a-f]{6}$/i.test(value);
const text = (value, fallback = '') => (typeof value === 'string' ? value : fallback);
const number = (value, fallback) => (Number.isFinite(value) ? value : fallback);
const names = FAMILIES.map((f) => f.name);

/** Imported files are untrusted, so only known fields are rebuilt. */
export async function readBackup(file) {
  let raw;
  try {
    raw = JSON.parse(await file.text());
  } catch {
    throw new Error('This file is not valid JSON.');
  }
  if (raw?.app !== 'garde-robe' || !Array.isArray(raw.garments) || !Array.isArray(raw.outfits)) {
    throw new Error('This is not a Garde-Robe backup.');
  }

  const garments = raw.garments.map((g) => {
    if (!g || !text(g.id) || !text(g.image).startsWith('data:image/')) {
      throw new Error('The backup contains an unreadable garment. Nothing was changed.');
    }
    const primary = isHex(g.primary) ? g.primary : '#A8A49C';
    const secondary = isHex(g.secondary) ? g.secondary : null;
    return {
      id: g.id,
      sample: g.sample === true,
      name: text(g.name, 'Untitled Garment'),
      image: g.image,
      category: oneOf(CATEGORIES, g.category, 'Tops'),
      primary,
      primaryFamily: oneOf(names, g.primaryFamily, familyOf(primary)),
      secondary,
      secondaryFamily: secondary ? oneOf(names, g.secondaryFamily, familyOf(secondary)) : null,
      temperature: oneOf(TEMPERATURES, g.temperature, temperatureOf(primary)),
      material: oneOf(MATERIALS, g.material, 'Cotton'),
      weight: oneOf(WEIGHTS, g.weight, 'Mid-weight'),
      season: oneOf(SEASONS, g.season, 'All-Season'),
      occasion: oneOf(OCCASIONS, g.occasion, 'Casual'),
      worn: Math.max(0, number(g.worn, 0)),
      createdAt: number(g.createdAt, Date.now()),
    };
  });

  const outfits = raw.outfits.map((o) => {
    if (!o || !text(o.id)) {
      throw new Error('The backup contains an unreadable outfit. Nothing was changed.');
    }
    return {
      id: o.id,
      name: text(o.name, 'Untitled Look'),
      notes: text(o.notes),
      occasion: oneOf(OCCASIONS, o.occasion, 'Casual'),
      items: Object.fromEntries(SLOTS.map((s) => [s.key, text(o.items?.[s.key]) || null])),
      createdAt: number(o.createdAt, Date.now()),
    };
  });
  return { garments, outfits };
}
