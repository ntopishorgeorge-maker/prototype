import { useRef, useState } from 'react';
import { Download, Plus, Settings, Trash2, Upload } from 'lucide-react';
import { Button, Modal } from './ui';

const TABS = [['archive', 'The Archive'], ['atelier', 'The Atelier'], ['lookbook', 'The Lookbook']];

export default function Header({ tab, onTab, onAdd, onExport, onImport, onClear, hasSamples }) {
  const [settings, setSettings] = useState(false);
  const fileRef = useRef(null);
  const choose = (action) => { setSettings(false); action(); };

  return (
    <header className="sticky top-0 z-30 border-b border-hairline bg-alabaster/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-6 px-5 sm:px-10">
        <button
          type="button"
          onClick={() => onTab('archive')}
          className="py-5 font-display text-2xl tracking-[0.12em]"
        >
          GARDE-ROBE
        </button>
        <nav aria-label="Main" className="order-3 flex w-full justify-between border-t border-hairline md:order-none md:w-auto md:gap-9 md:border-0">
          {TABS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => onTab(key)}
              aria-current={tab === key ? 'page' : undefined}
              className={`micro border-b py-4 transition-colors duration-300 ease-couture md:py-7 ${
                tab === key ? 'border-champagne text-obsidian' : 'border-transparent text-taupe hover:text-obsidian'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button type="button" className="icon-button" onClick={() => setSettings(true)} aria-label="Wardrobe settings">
            <Settings size={18} strokeWidth={1.25} />
          </button>
          <Button onClick={onAdd} aria-label="Add garment" className="!px-4">
            <Plus size={14} /><span className="hidden sm:inline">Add garment</span>
          </Button>
        </div>
      </div>

      {settings && (
        <Modal title="Wardrobe Settings" onClose={() => setSettings(false)}>
          <p className="mb-6 leading-relaxed text-taupe">
            Your archive lives only in this browser. Export a backup before clearing browser data or changing devices.
          </p>
          <div className="grid gap-3">
            <Button variant="secondary" onClick={() => choose(onExport)}>
              <Download size={14} /> Backup / Export Archive (JSON)
            </Button>
            <Button variant="secondary" onClick={() => fileRef.current.click()}>
              <Upload size={14} /> Restore Archive
            </Button>
            <Button variant="danger" disabled={!hasSamples} onClick={() => choose(onClear)}>
              <Trash2 size={14} /> Clear Sample Wardrobe
            </Button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files[0];
              e.target.value = '';
              if (file) choose(() => onImport(file));
            }}
          />
        </Modal>
      )}
    </header>
  );
}
