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

/** 左下角「模式」描边圆按钮 + 弹出模式菜单（Basic/Scientific 可选，其余置灰）。 */
export function ModeBar({ mode, onChange }: ModeBarProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative aspect-square w-full">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="计算模式"
        className={`flex h-full w-full items-center justify-center rounded-full border-2 bg-[#48484a] text-[15px] text-white transition active:scale-[0.97] hover:brightness-110 ${
          open ? 'border-[#ff9f0a]' : 'border-transparent'
        }`}
      >
        模式
      </button>
      {open && (
        <div className="absolute bottom-full left-0 mb-2 w-40 overflow-hidden rounded-xl border border-white/10 bg-[#2f2f31] py-1 text-[13px] shadow-2xl">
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
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left ${
                  item.enabled ? 'text-white hover:bg-[#ff9f0a] hover:text-black' : 'cursor-not-allowed text-[#6f6f72]'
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
