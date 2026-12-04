import { useState } from 'react';
import type { Mode } from '../engine/types';

interface ModeBarProps {
  mode: Mode;
  onChange: (m: Mode) => void;
}

type MenuItem = { key: string; label: string; mode?: Mode; enabled: boolean };

const MENU: MenuItem[] = [
  { key: 'basic', label: 'Basic', mode: 'basic', enabled: true },
  { key: 'scientific', label: 'Scientific', mode: 'scientific', enabled: true },
  { key: 'programmer', label: 'Programmer', enabled: false },
  { key: 'converter', label: 'Converter', enabled: false },
  { key: 'mathnotes', label: 'Math Notes', enabled: false },
];

export function ModeBar({ mode, onChange }: ModeBarProps) {
  const [open, setOpen] = useState(false);
  const current = mode === 'scientific' ? 'Scientific' : 'Basic';

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-[#d6d6d6] hover:bg-white/10"
        aria-label="计算模式"
      >
        <span>{current}</span>
        <span className="text-[8px] leading-none">▾</span>
      </button>
      {open && (
        <div className="absolute bottom-full left-0 mb-1 w-40 overflow-hidden rounded-md border border-white/10 bg-[#3a3a3a] py-1 text-[12px] shadow-xl">
          {MENU.map((item) => {
            const selected = item.mode === mode;
            return (
              <button
                key={item.key}
                type="button"
                disabled={!item.enabled}
                onClick={() => {
                  if (item.mode) onChange(item.mode);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between px-3 py-1 text-left ${
                  item.enabled
                    ? 'text-white hover:bg-[#ff9f0a] hover:text-black'
                    : 'cursor-not-allowed text-[#7a7a7a]'
                }`}
              >
                <span>{item.label}</span>
                {selected && <span className="text-[#ff9f0a]">✓</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
