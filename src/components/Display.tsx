interface DisplayProps {
  expression: string;
  text: string;
}

export function Display({ expression, text }: DisplayProps) {
  const len = text.length;
  const size =
    len <= 7 ? 'text-6xl' : len <= 11 ? 'text-5xl' : len <= 15 ? 'text-4xl' : 'text-3xl';
  return (
    <div className="flex min-h-[112px] flex-col items-end justify-end gap-1 overflow-hidden px-3 pb-3 pt-4">
      <div className="h-5 max-w-full overflow-hidden truncate text-right text-sm leading-none text-[#8e8e93]">
        {expression}
      </div>
      <div
        className={`${size} max-w-full overflow-x-auto whitespace-nowrap text-right font-light leading-none tracking-tight text-white tabular-nums`}
      >
        {text}
      </div>
    </div>
  );
}
