import { Decimal } from './decimal';
import type { Token, Op } from './types';

export class CalcError extends Error {}

export function applyOp(a: Decimal, b: Decimal, op: Op): Decimal {
  switch (op) {
    case '+':
      return a.plus(b);
    case '-':
      return a.minus(b);
    case '*':
      return a.times(b);
    case '/':
      if (b.isZero()) throw new CalcError('division by zero');
      return a.div(b);
    case '^':
      return a.pow(b);
    default:
      throw new CalcError('unknown operator');
  }
}

function assertFinite(r: Decimal): void {
  if (r.isNaN() || !r.isFinite()) throw new CalcError('non-finite result');
}

/**
 * 标准优先级求值：先 ^，再 ×÷，后 +−；同级左结合。
 * 全程使用 Decimal，任一步失败（除零/非有限值）抛 CalcError。
 */
export function evaluateTokens(tokens: Token[]): Decimal {
  const nums: Decimal[] = [];
  const ops: Op[] = [];
  for (const t of tokens) {
    if (t.type === 'num') nums.push(t.value);
    else ops.push(t.op);
  }
  if (nums.length === 0) throw new CalcError('empty expression');

  // 第一遍：乘方 ^
  const n2: Decimal[] = [nums[0]];
  const o2: Op[] = [];
  for (let i = 0; i < ops.length; i++) {
    const b = nums[i + 1];
    if (ops[i] === '^') {
      const r = applyOp(n2[n2.length - 1], b, '^');
      assertFinite(r);
      n2[n2.length - 1] = r;
    } else {
      o2.push(ops[i]);
      n2.push(b);
    }
  }

  // 第二遍：乘除 × ÷
  const n3: Decimal[] = [n2[0]];
  const o3: Op[] = [];
  for (let i = 0; i < o2.length; i++) {
    if (o2[i] === '*' || o2[i] === '/') {
      const r = applyOp(n3[n3.length - 1], n2[i + 1], o2[i]);
      assertFinite(r);
      n3[n3.length - 1] = r;
    } else {
      o3.push(o2[i]);
      n3.push(n2[i + 1]);
    }
  }

  // 第三遍：加减 + −（左结合）
  let r = n3[0];
  for (let i = 0; i < o3.length; i++) {
    r = applyOp(r, n3[i + 1], o3[i]);
    assertFinite(r);
  }
  return r;
}
