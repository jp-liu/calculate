import { Decimal } from './decimal';

export const DISPLAY_SIG_DIGITS = 12;

/**
 * 把任意的 Decimal 值格式化为屏幕显示字符串。
 * 仅在此处对显示做 12 位有效数字舍入，绝不回写内部值。
 */
export function formatDecimal(value: Decimal): string {
  if (value.isNaN() || !value.isFinite()) {
    throw new Error('non-finite');
  }
  if (value.isZero()) return '0';

  const rounded = value.toSignificantDigits(DISPLAY_SIG_DIGITS, Decimal.ROUND_HALF_UP);
  const exponent = rounded.e; // 最高有效位指数：value = m × 10^exponent, 1 ≤ |m| < 10

  // 超过 12 位整数部分，或极小值，转科学计数（保留 12 位有效数字）
  if (exponent >= DISPLAY_SIG_DIGITS || exponent < -9) {
    return toScientific(rounded);
  }

  let s = rounded.toFixed();
  if (s.includes('.')) {
    s = s.replace(/0+$/, '').replace(/\.$/, '');
  }
  return s === '-0' ? '0' : s;
}

function toScientific(value: Decimal): string {
  const [mantissaRaw, expRaw] = value.toExponential(DISPLAY_SIG_DIGITS - 1).split('e');
  let mantissa = mantissaRaw;
  if (mantissa.includes('.')) {
    mantissa = mantissa.replace(/0+$/, '').replace(/\.$/, '');
  }
  const exp = parseInt(expRaw, 10);
  return `${mantissa}e${exp >= 0 ? '+' : '-'}${Math.abs(exp)}`;
}

/** 表达式行中数字的安全展示（异常时回退到原文，不影响计算）。 */
export function formatTokenNumber(value: Decimal): string {
  try {
    return formatDecimal(value);
  } catch {
    return value.toString();
  }
}
