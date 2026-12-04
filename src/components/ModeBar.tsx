import type { Mode } from '../engine/types';

interface ModeBarProps {
  mode: Mode;
  onChange: (m: Mode) => void;
}

const OPTIONS: { key: Mode; label: string }[] = [
  { key: 'basic', label: '基本' },
  { key: 'scientific', label: '科学' },
];

export function ModeBar({ mode, onChange }: ModeBarProps) {
  return (
    <div className="flex gap-1 rounded-xl bg-[#2c2c2e] p-1">
      {OPTIONS.map((o) => (
        <button
          key={o.key}
          type="button"
          onClick={() => onChange(o.key)}
          className={`flex-1 rounded-lg py-1.5 text-sm font-medium transition ${
            mode === o.key ? 'bg-[#ff9f0a] text-black' : 'text-[#c7c7cc] hover:text-white'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
