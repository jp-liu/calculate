import type { ReactNode } from 'react';

export type KeyVariant = 'num' | 'fn' | 'op' | 'sci' | 'equals';

interface KeyProps {
  children: ReactNode;
  onClick: () => void;
  variant?: KeyVariant;
  active?: boolean;
  scientific?: boolean;
  ariaLabel?: string;
}

const BASE =
  'flex aspect-square w-full select-none items-center justify-center rounded-full transition-[filter,transform,background-color] duration-100 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40';

const VARIANT: Record<KeyVariant, string> = {
  num: 'bg-[#3a3a3c] text-white hover:brightness-110',
  fn: 'bg-[#48484a] text-white hover:brightness-110',
  op: 'bg-[#ff9f0a] text-white hover:brightness-110',
  sci: 'bg-[#3a3a3c] text-white hover:brightness-110',
  equals: 'bg-[#ff9f0a] text-white hover:brightness-110',
};

const SIZE: Record<KeyVariant, string> = {
  num: 'text-[28px]',
  fn: 'text-[24px]',
  op: 'text-[30px]',
  sci: 'text-[12px]',
  equals: 'text-[30px]',
};

export function Key({ children, onClick, variant = 'num', active = false, scientific = false, ariaLabel }: KeyProps) {
  const color = active ? 'bg-white text-[#ff9f0a] hover:bg-white' : VARIANT[variant];
  return (
    <button type="button" onClick={onClick} aria-label={ariaLabel} className={`${BASE} ${color} ${SIZE[variant]}`}>
      {children}
    </button>
  );
}
