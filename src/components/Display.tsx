interface DisplayProps {
  expression: string;
  text: string;
}

function resultFontSizeClass(len: number): string {
  if (len <= 7) return 'text-[44px]';
  if (len <= 11) return 'text-[36px]';
  if (len <= 15) return 'text-[30px]';
  if (len <= 18) return 'text-[22px]';
  return 'text-[18px]';
}

/**
 * 表达式行按长度自动缩字号，保证「多步全序列」完整可见；
 * 始终单行、overflow-hidden，绝不出现横向滚动条。
 */
function expressionFontSizeClass(len: number): string {
  if (len <= 18) return 'text-[15px]';
  if (len <= 28) return 'text-[12px]';
  if (len <= 40) return 'text-[10px]';
  return 'text-[9px]';
}

export function Display({ expression, text }: DisplayProps) {
  const expr = expression || '\u00A0';
  return (
    <div className="flex h-[92px] flex-col items-end justify-end overflow-hidden bg-[#5a5a5a] px-2.5 pb-2 pt-1">
      <div
        className={`w-full overflow-hidden whitespace-nowrap text-right leading-tight text-[#b9b9b9] ${expressionFontSizeClass(
          expr.length,
        )}`}
      >
        {expr}
      </div>
      <div
        className={`w-full overflow-hidden whitespace-nowrap text-right font-light leading-none tracking-tight text-[#eeeeee] tabular-nums ${resultFontSizeClass(
          text.length,
        )}`}
      >
        {text}
      </div>
    </div>
  );
}
