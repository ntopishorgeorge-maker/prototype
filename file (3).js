export const CATEGORIES = [
  'Tops', 'Bottoms', 'Outerwear', 'Dresses/One-Piece',
  'Footwear', 'Headwear', 'Bags & Accessories',
];
export const MATERIALS = [
  'Cashmere', 'Silk', 'Linen', 'Cotton', 'Wool', 'Leather',
  'Suede', 'Denim', 'Synthetic/Tech', 'Knit',
];
// Ordered light to heavy: the index is used for sorting and pairing.
export const WEIGHTS = [
  'Featherlight / Sheer', 'Lightweight', 'Mid-weight', 'Heavyweight / Structured',
];
export const SEASONS = ['Spring/Summer', 'Autumn/Winter', 'All-Season'];
export const OCCASIONS = ['Casual', 'Smart Casual', 'Formal / Evening', 'Resort'];
export const TEMPERATURES = ['Warm', 'Cool', 'Neutral'];
export const ONE_PIECE = 'Dresses/One-Piece';

// Reference swatches: a detected color takes the name of its nearest neighbor.
export const FAMILIES = [
  { name: 'Obsidian', hex: '#1A1A1A', neutral: true },
  { name: 'Charcoal', hex: '#414345', neutral: true },
  { name: 'Slate', hex: '#6F7A86', neutral: true },
  { name: 'Stone', hex: '#A8A49C', neutral: true },
  { name: 'Alabaster', hex: '#F3F0E8', neutral: true },
  { name: 'Sand', hex: '#D8CAB0', neutral: true },
  { name: 'Camel', hex: '#B98B5C', neutral: true },
  { name: 'Espresso', hex: '#4A3428', neutral: true },
  { name: 'Navy', hex: '#1F2A44', neutral: true },
  { name: 'Cerulean', hex: '#5B84B1' },
  { name: 'Olive', hex: '#6B6B3A' },
  { name: 'Forest', hex: '#274734' },
  { name: 'Sage', hex: '#A3B096' },
  { name: 'Bordeaux', hex: '#5E1F2B' },
  { name: 'Scarlet', hex: '#B3262E' },
  { name: 'Terracotta', hex: '#B9603F' },
  { name: 'Ochre', hex: '#CC9A3A' },
  { name: 'Blush', hex: '#E3BDB6' },
  { name: 'Aubergine', hex: '#4F3352' },
  { name: 'Lilac', hex: '#B6A4C8' },
];

export const SLOTS = [
  { key: 'headwear', label: 'Headwear', categories: ['Headwear'], optional: true },
  { key: 'outerwear', label: 'Outerwear', categories: ['Outerwear'], optional: true },
  { key: 'top', label: 'Top', categories: ['Tops', ONE_PIECE] },
  { key: 'bottom', label: 'Bottom', categories: ['Bottoms'] },
  { key: 'footwear', label: 'Footwear', categories: ['Footwear'] },
  { key: 'bag', label: 'Bag', categories: ['Bags & Accessories'], optional: true },
];
