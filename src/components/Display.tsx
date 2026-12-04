interface DisplayProps {
  text: string;
}

export function Display({ text }: DisplayProps) {
  const len = text.length;
  const size =
    len <= 7 ? 'text-6xl' : len <= 11 ? 'text-5xl' : len <= 15 ? 'text-4xl' : 'text-3xl';
  return (
    <div className="flex min-h-[112px] flex-col items-end justify-end overflow-hidden px-3 pb-4 pt-6">
      <div
        className={`${size} max-w-full overflow-x-auto whitespace-nowrap text-right font-light leading-none tracking-tight text-white tabular-nums`}
      >
        {text}
      </div>
    </div>
  );
}
