import { useMemo, useState } from 'react';
import { Check, Search, SlidersHorizontal } from 'lucide-react';
import { CATEGORIES, FAMILIES, MATERIALS, SEASONS, WEIGHTS } from '../lib/constants';
import { compareHue } from '../lib/color';
import { Button, Chip, Dot, Empty, PageTitle } from './ui';

const FACETS = [
  ['category', 'Category', CATEGORIES],
  ['primaryFamily', 'Color family', FAMILIES.map((f) => f.name)],
  ['material', 'Material', MATERIALS],
  ['weight', 'Visual weight', WEIGHTS],
  ['season', 'Season', SEASONS],
];
const NO_FILTERS = Object.fromEntries(FACETS.map(([key]) => [key, []]));
const SORTS = {
  'Newest Added': (a, b) => b.createdAt - a.createdAt,
  'Color Spectrum': (a, b) => compareHue(a.primary, b.primary),
  'Lightest to Heaviest': (a, b) => WEIGHTS.indexOf(a.weight) - WEIGHTS.indexOf(b.weight),
  Alphabetical: (a, b) => a.name.localeCompare(b.name),
  'Most Worn': (a, b) => b.worn - a.worn,
};

function Analytics({ garments, outfits }) {
  const counts = {};
  garments.forEach((g) => { counts[g.primaryFamily] = (counts[g.primaryFamily] || 0) + 1; });
  const dominant = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'None yet';
  const categories = CATEGORIES
    .map((c) => [c, garments.filter((g) => g.category === c).length])
    .filter(([, n]) => n);

  return (
    <section aria-label="Wardrobe analytics" className="mb-10 grid grid-cols-2 gap-6 border-y border-hairline py-6 lg:grid-cols-[1fr_1fr_1.2fr_3fr]">
      {[['Total garments', garments.length], ['Curated outfits', outfits.length], ['Dominant palette', dominant]].map(([label, value]) => (
        <div key={label}>
          <p className="micro mb-2 text-taupe">{label}</p>
          <p className="font-display text-3xl">{value}</p>
        </div>
      ))}
      <div className="col-span-2 lg:col-span-1">
        <p className="micro mb-3 text-taupe">Category breakdown</p>
        <p className="text-xs leading-relaxed">
          {categories.map(([c, n]) => `${c} ${n}`).join(' · ') || 'Awaiting your first piece'}
        </p>
      </div>
    </section>
  );
}

export default function Archive({ garments, outfits, onEdit, onAdd, onWear }) {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState(NO_FILTERS);
  const [sort, setSort] = useState('Newest Added');
  const [open, setOpen] = useState(false);
  const activeCount = Object.values(filters).flat().length;

  const toggle = (key, value) => setFilters((f) => ({
    ...f,
    [key]: f[key].includes(value) ? f[key].filter((v) => v !== value) : [...f[key], value],
  }));
  const reset = () => { setFilters(NO_FILTERS); setQuery(''); };

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return garments
      .filter((g) =>
        `${g.name} ${g.material}`.toLowerCase().includes(term) &&
        FACETS.every(([key]) => !filters[key].length || filters[key].includes(g[key])))
      .sort(SORTS[sort]);
  }, [garments, query, filters, sort]);

  return (
    <>
      <PageTitle eyebrow="Your private collection" title="The Archive" />
      <Analytics garments={garments} outfits={outfits} />

      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-[1fr_auto_220px]">
        <div className="relative col-span-2 md:col-span-1">
          <Search size={16} strokeWidth={1.25} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-taupe" />
          <input type="search" aria-label="Search garments" placeholder="Search by name or fabric" className="field !pl-10" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <Button variant="secondary" aria-expanded={open} onClick={() => setOpen(!open)}>
          <SlidersHorizontal size={14} /> Filter{activeCount ? ` (${activeCount})` : ''}
        </Button>
        <select aria-label="Sort garments" className="field" value={sort} onChange={(e) => setSort(e.target.value)}>
          {Object.keys(SORTS).map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      {open && (
        <section aria-label="Filters" className="reveal mb-8 space-y-6 border border-hairline bg-ivory p-5 sm:p-7">
          {FACETS.map(([key, label, options]) => {
            const present = options.filter((o) => filters[key].includes(o) || garments.some((g) => g[key] === o));
            return present.length > 0 && (
              <div key={key}>
                <p className="micro mb-3 text-taupe">{label}</p>
                <div className="flex flex-wrap gap-2">
                  {present.map((o) => (
                    <Chip key={o} active={filters[key].includes(o)} onClick={() => toggle(key, o)}>
                      {key === 'primaryFamily' && <Dot color={FAMILIES.find((f) => f.name === o).hex} />}{o}
                    </Chip>
                  ))}
                </div>
              </div>
            );
          })}
          {activeCount > 0 && <Button variant="secondary" onClick={reset}>Clear filters</Button>}
        </section>
      )}

      <p className="mb-5 text-xs text-taupe" aria-live="polite">{visible.length} {visible.length === 1 ? 'piece' : 'pieces'}</p>
      {visible.length ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 xl:grid-cols-4">
          {visible.map((g) => (
            <article key={g.id} className="reveal min-w-0">
              <button type="button" onClick={() => onEdit(g)} aria-label={`Edit ${g.name}`} className="group block w-full overflow-hidden rounded border border-hairline bg-ivory">
                <img src={g.image} alt={g.name} loading="lazy" className="aspect-[3/4] w-full object-cover transition-transform duration-700 ease-couture group-hover:scale-[1.025]" />
              </button>
              <div className="mt-4 flex items-start justify-between gap-2">
                <h2 className="text-xl leading-tight">{g.name}</h2>
                <span className="flex gap-1 pt-1">
                  <Dot color={g.primary} title={g.primaryFamily} />
                  {g.secondary && <Dot color={g.secondary} title={g.secondaryFamily} />}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-x-2">
                <span className="micro text-taupe">{g.material}</span>
                <button type="button" onClick={() => onWear([g.id])} aria-label={`Record wearing ${g.name}`} className="inline-flex min-h-[36px] items-center gap-1 text-xs text-taupe hover:text-obsidian">
                  <Check size={12} /> Worn {g.worn}
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Empty title={garments.length ? 'No matching pieces' : 'Begin your archive'}>
          <p className="mb-6">{garments.length ? 'Adjust your search or filters.' : 'Add a photograph to start your private collection.'}</p>
          <Button onClick={garments.length ? reset : onAdd}>{garments.length ? 'Reset view' : 'Add garment'}</Button>
        </Empty>
      )}
    </>
  );
}
