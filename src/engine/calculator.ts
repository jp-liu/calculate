import { Decimal, PI } from './decimal';
import { formatDecimal, formatTokenNumber } from './format';
import { applyOp, evaluateTokens, CalcError } from './evaluate';
import type { CalcState, Action, Op, UnaryFn, Mode, Angle, Token } from './types';

const MAX_INPUT_DIGITS = 16;

export function initialState(mode: Mode = 'basic', angle: Angle = 'DEG'): CalcState {
  return {
    tokens: [],
    entry: '0',
    exact: null,
    error: false,
    lastOp: null,
    overwrite: true,
    pendingOp: false,
    mode,
    angle,
  };
}

export function displayText(s: CalcState): string {
  if (s.error) return '错误';
  return s.entry === '' ? '0' : s.entry;
}

export function expressionText(s: CalcState): string {
  if (s.error) return '';
  const parts: string[] = [];
  for (const t of s.tokens) {
    if (t.type === 'num') parts.push(formatTokenNumber(t.value));
    else parts.push(opSymbol(t.op));
  }
  if (!s.pendingOp && s.tokens.length > 0) {
    parts.push(s.entry);
  }
  return parts.join(' ');
}

function opSymbol(op: Op): string {
  switch (op) {
    case '*':
      return '×';
    case '/':
      return '÷';
    case '-':
      return '−';
    default:
      return op;
  }
}

function normalizeEntry(entry: string): string {
  if (entry === '' || entry === '-' || entry === '.') return '0';
  let t = entry;
  if (t.endsWith('.')) t = t.slice(0, -1);
  if (t === '' || t === '-') return '0';
  return t;
}

function currentExact(s: CalcState): Decimal {
  if (s.exact !== null) return s.exact;
  try {
    return new Decimal(normalizeEntry(s.entry));
  } catch {
    return new Decimal(0);
  }
}

function errorState(s: CalcState): CalcState {
  return {
    ...s,
    tokens: [],
    entry: '错误',
    exact: null,
    error: true,
    lastOp: null,
    overwrite: true,
    pendingOp: false,
  };
}

function digitCount(entry: string): number {
  return entry.replace(/[-.]/g, '').length;
}

function inputDigit(s: CalcState, d: string): CalcState {
  if (s.error) {
    return { ...initialState(s.mode, s.angle), entry: d, overwrite: false };
  }
  if (s.overwrite) {
    return { ...s, entry: d, exact: null, overwrite: false, pendingOp: false };
  }
  let entry = s.entry;
  if (entry === '0') {
    entry = d;
  } else if (entry === '-0') {
    entry = d === '0' ? '-0' : `-${d}`;
  } else {
    if (digitCount(entry) >= MAX_INPUT_DIGITS) return s;
    entry = entry + d;
  }
  return { ...s, entry, exact: null, pendingOp: false };
}

function inputDot(s: CalcState): CalcState {
  if (s.error) {
    return { ...initialState(s.mode, s.angle), entry: '0.', overwrite: false };
  }
  if (s.overwrite) {
    return { ...s, entry: '0.', exact: null, overwrite: false, pendingOp: false };
  }
  if (s.entry.includes('.')) return s;
  const entry = s.entry === '' || s.entry === '-' ? `${s.entry}0.` : `${s.entry}.`;
  return { ...s, entry, exact: null, pendingOp: false };
}

function chooseOperator(s: CalcState, op: Op): CalcState {
  if (s.error) return s;
  const last = s.tokens[s.tokens.length - 1];
  if (s.pendingOp && last && last.type === 'op') {
    const tokens: Token[] = [...s.tokens.slice(0, -1), { type: 'op', op }];
    return { ...s, tokens, overwrite: true };
  }
  const operand = currentExact(s);
  const tokens: Token[] = [...s.tokens, { type: 'num', value: operand }, { type: 'op', op }];
  return { ...s, tokens, exact: operand, overwrite: true, pendingOp: true };
}

function equals(s: CalcState): CalcState {
  if (s.error) return s;
  if (s.tokens.length === 0) {
    if (!s.lastOp) return s;
    const left = currentExact(s);
    try {
      const r = applyOp(left, s.lastOp.operand, s.lastOp.op);
      if (r.isNaN() || !r.isFinite()) throw new CalcError();
      return { ...s, entry: formatDecimal(r), exact: r, overwrite: true, pendingOp: false };
    } catch {
      return errorState(s);
    }
  }

  const operand = currentExact(s);
  const tokens: Token[] = [...s.tokens];
  const last = tokens[tokens.length - 1];
  if (last.type === 'op') {
    tokens.push({ type: 'num', value: operand });
  } else {
    tokens[tokens.length - 1] = { type: 'num', value: operand };
  }
  const opTok = tokens[tokens.length - 2];
  const numTok = tokens[tokens.length - 1];
  try {
    const r = evaluateTokens(tokens);
    if (r.isNaN() || !r.isFinite()) throw new CalcError();
    const lastOp =
      opTok && opTok.type === 'op' && numTok && numTok.type === 'num'
        ? { op: opTok.op, operand: numTok.value }
        : null;
    return {
      ...s,
      tokens: [],
      entry: formatDecimal(r),
      exact: r,
      overwrite: true,
      pendingOp: false,
      lastOp,
    };
  } catch {
    return errorState(s);
  }
}

function backspace(s: CalcState): CalcState {
  if (s.error) return s;
  if (s.exact !== null && s.overwrite) {
    let e = s.entry.slice(0, -1);
    if (e === '' || e === '-') e = '0';
    return { ...s, entry: e, exact: null, overwrite: false };
  }
  if (s.overwrite) {
    return { ...s, entry: '0', exact: null, overwrite: false };
  }
  if (s.entry === '0' || s.entry === '-0') {
    return { ...s, entry: '0', exact: null };
  }
  let e = s.entry.slice(0, -1);
  if (e === '' || e === '-') e = '0';
  return { ...s, entry: e, exact: null, pendingOp: false };
}

function toggleSign(s: CalcState): CalcState {
  if (s.error) return s;
  // 刚按下运算符、准备输入新操作数：从 -0 起手
  if (s.pendingOp && s.overwrite) {
    return { ...s, entry: '-0', exact: null, overwrite: false, pendingOp: false };
  }
  // 当前显示的是计算结果：直接取反
  if (s.exact !== null) {
    if (s.exact.isZero()) return s;
    const neg = s.exact.neg();
    return { ...s, exact: neg, entry: formatDecimal(neg) };
  }
  if (s.overwrite) {
    return { ...s, entry: '-0', exact: null, overwrite: false, pendingOp: false };
  }
  const val = new Decimal(normalizeEntry(s.entry));
  if (val.isZero()) return s; // 0 取反仍是 0
  const entry = s.entry.startsWith('-') ? s.entry.slice(1) : `-${s.entry}`;
  return { ...s, entry, exact: null, pendingOp: false };
}

function percent(s: CalcState): CalcState {
  if (s.error) return s;
  const c = currentExact(s);
  const last = s.tokens[s.tokens.length - 1];
  try {
    let result: Decimal;
    if (last && last.type === 'op' && (last.op === '+' || last.op === '-')) {
      // 苹果语义：加减法的百分号取“左操作数的百分比”
      const leftTok = s.tokens[s.tokens.length - 2];
      const left = leftTok && leftTok.type === 'num' ? leftTok.value : new Decimal(0);
      result = left.times(c).div(100);
    } else {
      // 乘除法或独立输入：当前值 ÷ 100
      result = c.div(100);
    }
    if (result.isNaN() || !result.isFinite()) throw new CalcError();
    return { ...s, entry: formatDecimal(result), exact: result, overwrite: true, pendingOp: false };
  } catch {
    return errorState(s);
  }
}

function toRadians(angle: Angle, x: Decimal): Decimal {
  return angle === 'DEG' ? x.times(PI).div(180) : x;
}

function factorial(x: Decimal): Decimal {
  if (x.lt(0) || !x.equals(x.trunc())) throw new CalcError('factorial domain');
  const n = x.toNumber();
  if (!Number.isFinite(n) || n > 5000) throw new CalcError('factorial too large');
  let r = new Decimal(1);
  for (let i = 2; i <= n; i++) r = r.times(new Decimal(i));
  return r;
}

function applyUnary(s: CalcState, fn: UnaryFn): CalcState {
  if (s.error) return s;
  const x = currentExact(s);
  try {
    let r: Decimal;
    switch (fn) {
      case 'sin':
        r = Decimal.sin(toRadians(s.angle, x));
        break;
      case 'cos':
        r = Decimal.cos(toRadians(s.angle, x));
        break;
      case 'tan':
        r = Decimal.tan(toRadians(s.angle, x));
        break;
      case 'ln':
        if (x.lte(0)) throw new CalcError('ln domain');
        r = Decimal.ln(x);
        break;
      case 'log':
        if (x.lte(0)) throw new CalcError('log domain');
        r = Decimal.log10(x);
        break;
      case 'sqrt':
        if (x.lt(0)) throw new CalcError('sqrt domain');
        r = Decimal.sqrt(x);
        break;
      case 'fact':
        r = factorial(x);
        break;
    }
    if (r.isNaN() || !r.isFinite()) throw new CalcError('non-finite');
    return { ...s, entry: formatDecimal(r), exact: r, overwrite: true, pendingOp: false };
  } catch {
    return errorState(s);
  }
}

function inputConstant(s: CalcState, name: 'pi'): CalcState {
  if (s.error) return s;
  if (name === 'pi') {
    return { ...s, entry: formatDecimal(PI), exact: PI, overwrite: true, pendingOp: false };
  }
  return s;
}

export function reducer(s: CalcState, a: Action): CalcState {
  switch (a.type) {
    case 'digit':
      return inputDigit(s, a.value);
    case 'dot':
      return inputDot(s);
    case 'op':
      return chooseOperator(s, a.op);
    case 'equals':
      return equals(s);
    case 'clear':
      return initialState(s.mode, s.angle);
    case 'backspace':
      return backspace(s);
    case 'sign':
      return toggleSign(s);
    case 'percent':
      return percent(s);
    case 'unary':
      return applyUnary(s, a.fn);
    case 'constant':
      return inputConstant(s, a.name);
    case 'angle':
      return s.error ? s : { ...s, angle: s.angle === 'DEG' ? 'RAD' : 'DEG' };
    case 'mode':
      return { ...s, mode: a.mode };
    default:
      return s;
  }
}
