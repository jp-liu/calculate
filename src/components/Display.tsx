interface DisplayProps {
  expression: string;
  text: string;
}

function resultFontSizeClass(len: number): string {
  if (len <= 7) return 'text-[64px]';
  if (len <= 11) return 'text-[48px]';
  if (len <= 15) return 'text-[38px]';
  if (len <= 18) return 'text-[30px]';
  return 'text-[24px]';
}

/** 表达式行按长度缩字号，保证多步全序列完整可见；始终单行、overflow-hidden，无横向滚动。 */
function expressionFontSizeClass(len: number): string {
  if (len <= 18) return 'text-[15px]';
  if (len <= 28) return 'text-[12px]';
  if (len <= 40) return 'text-[10px]';
  return 'text-[9px]';
}

export function Display({ expression, text }: DisplayProps) {
  const expr = expression || '\u00A0';
  return (
    <div className="flex h-[104px] flex-col items-end justify-end overflow-hidden px-1 pb-2 pt-1">
      <div
        className={`w-full overflow-hidden whitespace-nowrap text-right leading-tight text-[#b9b9b9] ${expressionFontSizeClass(
          expr.length,
        )}`}
      >
        {expr}
      </div>
      <div
        className={`w-full overflow-hidden whitespace-nowrap text-right font-light leading-none tracking-tight text-white tabular-nums ${resultFontSizeClass(
          text.length,
        )}`}
      >
        {text}
      </div>
    </div>
  );
}
