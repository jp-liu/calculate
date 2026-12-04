interface DisplayProps {
  big: string;
  small: string;
}

/** 大行（结果或输入中的表达式）按长度缩字号，保证完整可见、无横向滚动。 */
function bigFontClass(len: number): string {
  if (len <= 7) return 'text-[64px]';
  if (len <= 11) return 'text-[48px]';
  if (len <= 15) return 'text-[38px]';
  if (len <= 18) return 'text-[30px]';
  return 'text-[24px]';
}

/** 小灰行（按 = 后的完整表达式）按长度缩字号，参照图约 26px。 */
function smallFontClass(len: number): string {
  if (len <= 8) return 'text-[26px]';
  if (len <= 12) return 'text-[22px]';
  if (len <= 16) return 'text-[18px]';
  return 'text-[15px]';
}

/**
 * 双行显示：
 * - 输入态：只有大行（显示当前完整表达式串），无小灰行。
 * - 按 = 后：上方小灰行（完整表达式，无「=」）+ 下方大行（结果）。
 * 两行均单行 overflow-hidden，任何情况无横向滚动条。
 */
export function Display({ big, small }: DisplayProps) {
  return (
    <div className="flex h-[120px] flex-col items-end justify-end overflow-hidden px-1 pb-2 pt-1">
      {small ? (
        <div
          className={`w-full overflow-hidden whitespace-nowrap text-right leading-tight text-[#b9b9b9] ${smallFontClass(
            small.length,
          )}`}
        >
          {small}
        </div>
      ) : null}
      <div
        className={`w-full overflow-hidden whitespace-nowrap text-right font-light leading-none tracking-tight text-white tabular-nums ${bigFontClass(
          big.length,
        )}`}
      >
        {big}
      </div>
    </div>
  );
}
