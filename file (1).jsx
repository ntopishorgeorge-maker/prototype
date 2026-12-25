import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

const VARIANTS = {
  primary: 'border-espresso bg-espresso text-alabaster hover:bg-obsidian',
  secondary: 'border-hairline bg-transparent text-obsidian hover:border-espresso',
  danger: 'border-hairline text-[#7A2632] hover:border-[#7A2632]',
};

export function Button({ variant = 'primary', className = '', children, ...props }) {
  return (
    <button
      type="button"
      className={`micro inline-flex min-h-[44px] items-center justify-center gap-2 rounded border px-5 py-3 transition-colors duration-300 ease-couture disabled:cursor-not-allowed disabled:opacity-40 ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Chip({ active, children, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={`inline-flex min-h-[36px] items-center gap-2 rounded border px-3 py-1.5 text-xs transition-colors duration-300 ease-couture ${
        active
          ? 'border-espresso bg-espresso text-alabaster'
          : 'border-hairline text-taupe hover:border-champagne hover:text-obsidian'
      }`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Field({ label, children }) {
  return (
    <label className="block">
      <span className="micro mb-2 block text-taupe">{label}</span>
      {children}
    </label>
  );
}

export function Select({ options, ...props }) {
  return (
    <select className="field" {...props}>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

export const Dot = ({ color, title }) => (
  <span
    title={title}
    className="inline-block h-3 w-3 shrink-0 rounded-full border border-obsidian/15"
    style={{ backgroundColor: color }}
  />
);

export function PageTitle({ eyebrow, title, children }) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
      <div>
        <p className="micro mb-3 text-taupe">{eyebrow}</p>
        <h1 className="text-5xl leading-none tracking-wide sm:text-6xl">{title}</h1>
      </div>
      {children}
    </div>
  );
}

export function Empty({ title, children }) {
  return (
    <div className="border border-hairline bg-ivory px-6 py-20 text-center">
      <h2 className="mb-3 text-3xl">{title}</h2>
      <div className="mx-auto max-w-md leading-relaxed text-taupe">{children}</div>
    </div>
  );
}

/** Native dialog provides focus containment, Escape and top-layer behavior. */
export function Modal({ title, onClose, children, wide = false, drawer = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    const overflow = document.body.style.overflow;
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
      if (dialog.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className={`border border-hairline bg-alabaster p-0 text-obsidian backdrop:bg-obsidian/40 ${
        drawer
          ? 'm-0 ml-auto h-[100dvh] max-h-none w-full max-w-md'
          : `m-auto max-h-[92dvh] w-[calc(100%-2rem)] ${wide ? 'max-w-5xl' : 'max-w-lg'}`
      }`}
    >
      <div className="reveal">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-hairline bg-alabaster px-6 py-4">
          <h2 className="text-2xl">{title}</h2>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close">
            <X size={18} strokeWidth={1.25} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </dialog>
  );
}
