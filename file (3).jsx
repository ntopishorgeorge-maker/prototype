import { useEffect, useRef, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import {
  CATEGORIES, FAMILIES, MATERIALS, OCCASIONS, SEASONS, TEMPERATURES, WEIGHTS,
} from '../lib/constants';
import { familyOf, temperatureOf } from '../lib/color';
import { processImage } from '../lib/image';
import { Button, Field, Modal, Select } from './ui';

const BLANK = {
  name: '', image: '', category: 'Tops', primary: '#A8A49C', primaryFamily: 'Stone',
  secondary: null, secondaryFamily: null, temperature: 'Neutral', material: 'Cotton',
  weight: 'Mid-weight', season: 'All-Season', occasion: 'Casual',
};
const FAMILY_NAMES = FAMILIES.map((f) => f.name);

function Swatch({ label, color, family, onColor, onFamily, onRemove }) {
  return (
    <div>
      <div className="mb-2 flex min-h-[24px] items-center justify-between">
        <span className="micro text-taupe">{label}</span>
        {onRemove && (
          <button type="button" onClick={onRemove} aria-label={`Remove ${label.toLowerCase()} color`} className="p-1 text-taupe hover:text-obsidian">
            <X size={14} />
          </button>
        )}
      </div>
      <div className="flex gap-2">
        <input type="color" value={color} aria-label={`${label} color`} onChange={(e) => onColor(e.target.value.toUpperCase())} className="h-[46px] w-14 shrink-0 cursor-pointer border border-hairline bg-alabaster p-1" />
        <Select options={FAMILY_NAMES} value={family} aria-label={`${label} color family`} onChange={(e) => onFamily(e.target.value)} />
      </div>
      <p className="mt-1 text-xs text-taupe">{color}</p>
    </div>
  );
}

export default function GarmentForm({ garment, onSave, onDelete, onClose }) {
  const [form, setForm] = useState(garment || BLANK);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const job = useRef(0);
  useEffect(() => () => { job.current += 1; }, []);

  const update = (patch) => setForm((current) => ({ ...current, ...patch }));
  const bind = (key) => ({ value: form[key], onChange: (e) => update({ [key]: e.target.value }) });

  const ingest = async (file) => {
    if (!file) return;
    const current = ++job.current;
    setBusy(true);
    setError('');
    try {
      const result = await processImage(file);
      if (current !== job.current) return; // Ignore a superseded upload.
      update({
        ...result,
        primaryFamily: familyOf(result.primary),
        secondaryFamily: result.secondary ? familyOf(result.secondary) : null,
        temperature: temperatureOf(result.primary),
      });
    } catch (e) {
      if (current === job.current) setError(e.message);
    } finally {
      if (current === job.current) setBusy(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.image) return setError('Add a photograph before saving.');
    if (!form.name.trim()) return setError('Give this garment a name.');
    setBusy(true);
    const saved = await onSave({
      ...form,
      name: form.name.trim(),
      id: garment?.id || crypto.randomUUID(),
      sample: garment?.sample || false,
      worn: garment?.worn || 0,
      createdAt: garment?.createdAt || Date.now(),
    });
    if (!saved) setBusy(false);
    return undefined;
  };

  return (
    <Modal title={garment ? 'Refine Garment' : 'Add to the Archive'} onClose={onClose} wide>
      <form onSubmit={submit} className="grid gap-8 md:grid-cols-[0.8fr_1.2fr]">
        <div>
          <button
            type="button"
            onClick={() => inputRef.current.click()}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); ingest(e.dataTransfer.files[0]); }}
            className={`relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded border bg-ivory transition-colors duration-300 ease-couture ${dragging ? 'border-champagne' : 'border-hairline hover:border-champagne'}`}
          >
            {form.image ? <img src={form.image} alt="Garment preview" className="h-full w-full object-cover" /> : (
              <span className="flex flex-col items-center gap-4 p-6 text-taupe">
                <ImagePlus size={28} strokeWidth={1} />
                <span className="font-display text-2xl text-obsidian">Drop a photograph</span>
                <span className="text-xs">or select from your device</span>
              </span>
            )}
            {busy && <span className="micro absolute inset-x-0 bottom-0 bg-alabaster/95 p-4">Working…</span>}
          </button>
          <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => { ingest(e.target.files[0]); e.target.value = ''; }} />
          <p className="mt-3 text-xs leading-relaxed text-taupe">
            A plain backdrop gives the most accurate palette. Select the image to replace it.
          </p>
        </div>

        <div className="space-y-6">
          <Field label="Name"><input className="field" maxLength={100} placeholder="Cashmere Crewneck Sweater" {...bind('name')} /></Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Category"><Select options={CATEGORIES} {...bind('category')} /></Field>
            <Field label="Material"><Select options={MATERIALS} {...bind('material')} /></Field>
            <Swatch
              label="Primary" color={form.primary} family={form.primaryFamily}
              onColor={(primary) => update({ primary, primaryFamily: familyOf(primary), temperature: temperatureOf(primary) })}
              onFamily={(primaryFamily) => update({ primaryFamily })}
            />
            {form.secondary ? (
              <Swatch
                label="Secondary" color={form.secondary} family={form.secondaryFamily}
                onColor={(secondary) => update({ secondary, secondaryFamily: familyOf(secondary) })}
                onFamily={(secondaryFamily) => update({ secondaryFamily })}
                onRemove={() => update({ secondary: null, secondaryFamily: null })}
              />
            ) : (
              <Button variant="secondary" className="self-center" onClick={() => update({ secondary: '#D8CAB0', secondaryFamily: 'Sand' })}>Add secondary color</Button>
            )}
            <Field label="Color temperature"><Select options={TEMPERATURES} {...bind('temperature')} /></Field>
            <Field label="Visual weight"><Select options={WEIGHTS} {...bind('weight')} /></Field>
            <Field label="Season"><Select options={SEASONS} {...bind('season')} /></Field>
            <Field label="Occasion"><Select options={OCCASIONS} {...bind('occasion')} /></Field>
          </div>
          {error && <p role="alert" className="text-[#7A2632]">{error}</p>}
          <div className="flex flex-wrap justify-between gap-3 border-t border-hairline pt-6">
            {garment ? <Button variant="danger" disabled={busy} onClick={() => onDelete(garment)}>Delete</Button> : <span />}
            <Button type="submit" disabled={busy}>Save garment</Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
