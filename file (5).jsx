import { useState } from 'react';
import { Lock, LockOpen, Plus, Shuffle, X } from 'lucide-react';
import { OCCASIONS, ONE_PIECE, SLOTS } from '../lib/constants';
import { describeLook, generateLook } from '../lib/stylist';
import { Button, Chip, Field, Modal, PageTitle, Select } from './ui';

function SaveLook({ onSave, onClose }) {
  const [form, setForm] = useState({ name: '', notes: '', occasion: 'Smart Casual' });
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    if (!(await onSave({ ...form, name: form.name.trim() || 'Untitled Look' }))) setBusy(false);
  };
  return (
    <Modal title="Save to Lookbook" onClose={onClose}>
      <form onSubmit={submit} className="space-y-5">
        <Field label="Outfit name"><input className="field" maxLength={100} placeholder="An evening in Milan" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
        <Field label="Occasion"><Select options={OCCASIONS} value={form.occasion} onChange={(e) => setForm({ ...form, occasion: e.target.value })} /></Field>
        <Field label="Styling notes"><textarea className="field" rows={4} maxLength={1000} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
        <Button type="submit" disabled={busy} className="w-full">Save look</Button>
      </form>
    </Modal>
  );
}

export default function Atelier({ garments, studio, setStudio, onSave }) {
  const [drawer, setDrawer] = useState(null);
  const [saving, setSaving] = useState(false);
  const { look, locked, active, harmonious, onePiece } = studio;
  const byId = new Map(garments.map((g) => [g.id, g]));
  const patch = (value) => setStudio((s) => ({ ...s, ...value }));

  const isDress = byId.get(look.top)?.category === ONE_PIECE;
  const slots = SLOTS.filter((s) =>
    (!s.optional || active[s.key]) && !(s.key === 'bottom' && isDress));
  const items = slots.map((s) => byId.get(look[s.key])).filter(Boolean);
  const missing = slots.filter((s) => !garments.some((g) => s.categories.includes(g.category)));
  const complete = slots.filter((s) => !s.optional).every((s) => byId.has(look[s.key]));

  const toggleSlot = (key) => setStudio((s) => ({
    ...s,
    active: { ...s.active, [key]: !s.active[key] },
    look: { ...s.look, [key]: null },
    locked: { ...s.locked, [key]: false },
  }));

  const choose = (slot, garment) => {
    const next = { ...look, [slot.key]: garment?.id || null };
    const locks = { ...locked, [slot.key]: false };
    if (garment?.category === ONE_PIECE) {
      next.bottom = null;
      locks.bottom = false;
    }
    patch({ look: next, locked: locks });
    setDrawer(null);
  };

  const save = async (details) => {
    const saved = await onSave({
      ...details,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      items: Object.fromEntries(SLOTS.map((s) => [s.key, items.find((g) => g.id === look[s.key])?.id || null])),
    });
    if (saved) setSaving(false);
    return saved;
  };

  return (
    <>
      <PageTitle eyebrow="Compose, lock, reimagine" title="The Atelier" />
      <div className="grid gap-10 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-16">
        <aside className="space-y-8 lg:sticky lg:top-32 lg:self-start">
          <div>
            <p className="micro mb-3 text-taupe">Styling method</p>
            <div className="flex flex-wrap gap-2">
              <Chip active={harmonious} onClick={() => patch({ harmonious: true })}>Harmonious Palette</Chip>
              <Chip active={!harmonious} onClick={() => patch({ harmonious: false })}>Pure Random</Chip>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-taupe">
              {harmonious ? 'Balances color, season, occasion and visual weight.' : 'Ignores styling rules for unexpected combinations.'}
            </p>
          </div>
          <div>
            <p className="micro mb-3 text-taupe">Include</p>
            <div className="flex flex-wrap gap-2">
              {SLOTS.filter((s) => s.optional).map((s) => <Chip key={s.key} active={active[s.key]} onClick={() => toggleSlot(s.key)}>{s.label}</Chip>)}
              <Chip active={onePiece} onClick={() => patch({ onePiece: !onePiece })}>One-piece</Chip>
            </div>
          </div>
          <div className="grid gap-3">
            <Button disabled={!garments.length} onClick={() => patch({ look: generateLook({ garments, ...studio }) })}>
              <Shuffle size={14} /> Generate Look
            </Button>
            <Button variant="secondary" disabled={!complete} onClick={() => setSaving(true)}>Save to Lookbook</Button>
          </div>
          {items.length > 1 && <p className="border-l border-champagne pl-4 font-display text-xl leading-relaxed">{describeLook(items)}</p>}
          {missing.length > 0 && <p className="text-xs leading-relaxed text-taupe">Add pieces to the Archive for: {missing.map((s) => s.label).join(', ')}.</p>}
        </aside>

        <section aria-label="Styling canvas" className="mx-auto w-full max-w-xl space-y-3">
          {slots.map((slot) => {
            const garment = byId.get(look[slot.key]);
            const held = Boolean(garment && locked[slot.key]);
            return (
              <article key={slot.key} className={`flex items-center rounded border bg-ivory transition-colors duration-300 ease-couture ${held ? 'border-champagne' : 'border-hairline'}`}>
                <button type="button" onClick={() => setDrawer(slot)} className="flex min-w-0 flex-1 items-center gap-4 text-left sm:gap-7">
                  <span className="flex aspect
