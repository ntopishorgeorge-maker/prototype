import { ONE_PIECE, SLOTS, WEIGHTS } from './constants';
import { hexToHsl, isNeutral } from './color';

const pick = (list) => list[Math.floor(Math.random() * list.length)];

const seasonsClash = (a, b) =>
  a.season !== b.season && a.season !== 'All-Season' && b.season !== 'All-Season';

function scorePair(a, b) {
  let score = 0;
  const aNeutral = isNeutral(a.primaryFamily);
  const bNeutral = isNeutral(b.primaryFamily);

  if (aNeutral || bNeutral) score += 1; // A neutral base supports any accent.
  else {
    const gap = Math.abs(hexToHsl(a.primary).h - hexToHsl(b.primary).h);
    const hue = Math.min(gap, 360 - gap);
    if (a.primaryFamily === b.primaryFamily || hue <= 25) score += 1; // Monochromatic
    else if (hue <= 50) score += 0.7; // Analogous
    else if (hue >= 150) score += 0.8; // Complementary
    else score -= 0.8;
  }
  if (a.temperature === b.temperature || a.temperature === 'Neutral' || b.temperature === 'Neutral') {
    score += 0.2;
  }
  if (seasonsClash(a, b)) score -= 6;
  const weightGap = Math.abs(WEIGHTS.indexOf(a.weight) - WEIGHTS.indexOf(b.weight));
  if (weightGap === 2) score -= 0.4;
  if (weightGap === 3) score -= 2;
  if (a.occasion === b.occasion) score += 0.3;
  return score;
}

function scoreLook(look) {
  const items = Object.values(look).filter(Boolean);
  let sum = 0;
  let pairs = 0;
  for (let i = 0; i < items.length; i += 1) {
    for (let j = i + 1; j < items.length; j += 1) {
      sum += scorePair(items[i], items[j]);
      pairs += 1;
    }
  }
  return pairs ? sum / pairs : 0;
}

const signature = (look) => SLOTS.map((s) => look[s.key]?.id || '').join('|');
const finish = (look) =>
  look.top?.category === ONE_PIECE ? { ...look, bottom: null } : look;

/** Accepts and returns garment ids keyed by slot. */
export function generateLook({ garments, look, locked, active, onePiece, harmonious }) {
  const byId = new Map(garments.map((g) => [g.id, g]));
  const pools = SLOTS.map((slot) => {
    if (slot.optional && !active[slot.key]) return [null];
    const held = locked[slot.key] && byId.get(look[slot.key]);
    if (held) return [held];
    const bottomHeld = locked.bottom && byId.has(look.bottom);
    const choices = garments.filter((g) =>
      slot.categories.includes(g.category) &&
      (g.category !== ONE_PIECE || (onePiece && !bottomHeld)));
    return choices.length ? choices : [null];
  });

  const randomLook = () =>
    finish(Object.fromEntries(SLOTS.map((s, i) => [s.key, pick(pools[i])])));

  let result;
  if (!harmonious) result = randomLook();
  else {
    const count = pools.reduce((n, pool) => n * pool.length, 1);
    let candidates;
    if (count <= 3000) {
      candidates = pools.reduce(
        (looks, pool, i) =>
          looks.flatMap((l) => pool.map((g) => ({ ...l, [SLOTS[i].key]: g }))),
        [{}],
      ).map(finish);
    } else candidates = Array.from({ length: 2000 }, randomLook);

    // De-duplicate dress looks, then choose among the strongest combinations.
    const unique = [...new Map(candidates.map((l) => [signature(l), l])).values()];
    const ranked = unique.map((l) => ({ l, score: scoreLook(l) }));
    const best = ranked.reduce((max, r) => Math.max(max, r.score), -Infinity);
    const finalists = ranked.filter((r) => r.score >= best - 0.4).map((r) => r.l);
    const previous = SLOTS.map((s) => look[s.key] || '').join('|');
    const fresh = finalists.filter((l) => signature(l) !== previous);
    result = pick(fresh.length ? fresh : finalists);
  }
  return Object.fromEntries(SLOTS.map((s) => [s.key, result[s.key]?.id || null]));
}

/** Provides a concise editorial note for the current combination. */
export function describeLook(items) {
  if (items.length < 2) return '';
  const clash = items.some((a, i) => items.slice(i + 1).some((b) => seasonsClash(a, b)));
  const palette = [...new Set(items.map((g) => g.primaryFamily))].join(', ');
  return `${palette}. ${clash ? 'A deliberate cross-season pairing.' : 'Seasonally aligned.'}`;
}
