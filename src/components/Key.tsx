import type { ReactNode } from 'react';

export type KeyVariant = 'num' | 'fn' | 'op' | 'sci' | 'equals';

interface KeyProps {
  children: ReactNode;
  onClick: () => void;
  variant?: KeyVariant;
  active?: boolean;
  wide?: boolean;
  scientific?: boolean;
  ariaLabel?: string;
}

const BASE =
  'select-none rounded-[8px] font-normal transition-[filter,transform,background-color] duration-100 active:brightness-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40';

const VARIANT: Record<KeyVariant, string> = {
  num: 'bg-[#4d4d4d] text-white hover:brightness-110',
  fn: 'bg-[#a5a5a5] text-black hover:brightness-105',
  op: 'bg-[#ff9f0a] text-white hover:brightness-110',
  sci: 'bg-[#4d4d4d] text-white hover:brightness-110',
  equals: 'bg-[#ff9f0a] text-white hover:brightness-110',
};

export function Key({
  children,
  onClick,
  variant = 'num',
  active = false,
  wide = false,
  scientific = false,
  ariaLabel,
}: KeyProps) {
  const size = scientific ? 'h-8 text-[12px]' : 'h-11 text-[18px]';
  const color = active ? 'bg-white text-[#ff9f0a] hover:bg-white' : VARIANT[variant];
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={`${BASE} ${size} ${color} ${wide ? 'col-span-2' : ''}`}
    >
      {children}
    </button>
  );
}
