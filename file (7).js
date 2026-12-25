import { familyOf, temperatureOf } from './color';

// Each silhouette has a main shape and fine seam or hardware details.
const SHAPES = {
  sweater: ['M110 90Q150 114 190 90L232 112L262 270L230 278L208 180L210 310L90 310L92 180L70 278L38 270L68 112Z', 'M108 97Q150 126 192 97M90 298H210M40 260L70 267M260 260L230 267'],
  blouse: ['M112 88L150 108L188 88L230 112L258 272L232 278L207 180L214 320L86 320L93 180L68 278L42 272L70 112Z', 'M112 88L130 126L150 108L170 126L188 88M150 108V320M155 150H157M155 195H157M155 240H157M155 285H157'],
  tee: ['M112 100Q150 125 188 100L228 116L256 180L222 196L206 168L208 305L92 305L94 168L78 196L44 180L72 116Z', 'M108 104Q150 136 192 104M94 297H206'],
  trousers: ['M105 70H195L212 340H162L150 140L138 340H88Z', 'M104 84H196M150 84V140M126 88L113 336M174 88L187 336'],
  wide: ['M105 70H195L234 340H158L150 150L142 340H66Z', 'M104 86H196M150 86V150M126 90L104 336M174 90L196 336'],
  jeans: ['M103 70H197L210 340H163L150 142L137 340H90Z', 'M102 86H198M150 86V142M106 90Q112 116 134 112M194 90Q188 116 166 112M91 328H137M163 328H209'],
  coat: ['M115 60H185L226 84L252 240L222 246L206 150L216 350H84L94 150L78 246L48 240L74 84Z', 'M115 60L104 112L150 172L196 112L185 60M150 172V350M136 205H138M136 245H138M162 205H164M162 245H164M98 262H126M174 262H202'],
  dress: ['M118 110Q150 148 182 110L190 180L226 345H74L110 180Z', 'M118 110L126 58M182 110L174 58M112 178Q150 192 188 178M132 200L112 340M168 200L188 340'],
  loafer: ['M50 185Q62 163 92 172Q122 205 180 208Q242 214 250 242V252H50Z', 'M50 241H250M118 199Q140 184 166 207M104 184L128 222L172 226'],
  boot: ['M95 100H164L166 205Q232 215 242 256V268H92Z', 'M92 257H242M142 102Q132 150 144 204M156 102Q164 150 154 204M112 100V84H126V100'],
  beret: ['M58 210Q58 130 150 125Q242 130 242 205Q237 234 195 234H105Q63 236 58 210Z', 'M96 224Q150 212 204 224M150 125V112'],
  bag: ['M70 180H230L244 320H56Z', 'M108 180Q108 94 150 94Q192 94 192 180M68 202H232M144 202V222H156V202'],
};

const illustrate = (shape, color, line) => {
  const [body, detail] = SHAPES[shape];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" width="600" height="800"><rect width="300" height="400" fill="#F3F1EC"/><path d="${body}" fill="${color}" stroke="${line}" stroke-width="1" stroke-linejoin="round"/><path d="${detail}" fill="none" stroke="${line}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

// name, category, shape, color, detail, material, weight, season, occasion
const ROWS = [
  ['Cashmere Crewneck Sweater', 'Tops', 'sweater', '#B98B5C', '#8C653E', 'Cashmere', 'Mid-weight', 'Autumn/Winter', 'Smart Casual'],
  ['Fluid Silk Blouse', 'Tops', 'blouse', '#F8F5EE', '#B8AE9F', 'Silk', 'Featherlight / Sheer', 'All-Season', 'Formal / Evening'],
  ['Compact Cotton Tee', 'Tops', 'tee', '#1C1C1B', '#55534F', 'Cotton', 'Lightweight', 'All-Season', 'Casual'],
  ['Pleated Wool Trousers', 'Bottoms', 'trousers', '#414345', '#74777A', 'Wool', 'Mid-weight', 'Autumn/Winter', 'Formal / Evening'],
  ['Wide-Leg Linen Trousers', 'Bottoms', 'wide', '#D8CAB0', '#A69679', 'Linen', 'Lightweight', 'Spring/Summer', 'Resort'],
  ['Straight Indigo Jeans', 'Bottoms', 'jeans', '#1F2A44', '#B98B5C', 'Denim', 'Mid-weight', 'All-Season', 'Casual'],
  ['Double-Faced Wool Coat', 'Outerwear', 'coat', '#4A3428', '#927765', 'Wool', 'Heavyweight / Structured', 'Autumn/Winter', 'Smart Casual'],
  ['Bias-Cut Slip Dress', 'Dresses/One-Piece', 'dress', '#5E1F2B', '#98616A', 'Silk', 'Lightweight', 'All-Season', 'Formal / Evening'],
  ['Polished Leather Loafers', 'Footwear', 'loafer', '#1A1A1A', '#66625D', 'Leather', 'Mid-weight', 'All-Season', 'Smart Casual'],
  ['Suede Chelsea Boots', 'Footwear', 'boot', '#6B4A35', '#A38269', 'Suede', 'Heavyweight / Structured', 'Autumn/Winter', 'Smart Casual'],
  ['Felted Wool Beret', 'Headwear', 'beret', '#6B6B3A', '#A09F70', 'Wool', 'Lightweight', 'Autumn/Winter', 'Smart Casual'],
  ['Structured Leather Tote', 'Bags & Accessories', 'bag', '#B9603F', '#7C3E28', 'Leather', 'Heavyweight / Structured', 'All-Season', 'Smart Casual'],
];

export const createSamples = () => ROWS.map((r, i) => ({
  id: `sample-${i + 1}`, // Stable ids keep first-launch seeding idempotent.
  sample: true,
  name: r[0],
  category: r[1],
  image: illustrate(r[2], r[3], r[4]),
  primary: r[3],
  primaryFamily: familyOf(r[3]),
  secondary: r[4],
  secondaryFamily: familyOf(r[4]),
  temperature: temperatureOf(r[3]),
  material: r[5],
  weight: r[6],
  season: r[7],
  occasion: r[8],
  worn: 0,
  createdAt: Date.now() - i * 1000,
}));
