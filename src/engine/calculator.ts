import { Decimal, PI } from './decimal';
import { formatDecimal } from './format';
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
    lastExpression: '',
  };
}

export function displayText(s: CalcState): string {
  if (s.error) return '错误';
  return s.entry === '' ? '0' : s.entry;
}

/** 运算符展示符号（仅排版，用于表达式串），与参照图一致：× ÷ - +（无空格）。 */
function opSymbol(op: Op): string {
  switch (op) {
    case '*':
      return '×';
    case '/':
      return '÷';
    case '-':
      return '-';
    default:
      return op;
  }
}

function formatTokenNumber(v: Decimal): string {
  try {
    return formatDecimal(v);
  } catch {
    return v.toString();
  }
}

/** 把 tokens（含可选当前输入数）拼成无空格的表达式串，如 99×66、6527-9×8-7。 */
function expressionForTokens(tokens: Token[], extra?: string): string {
  let s = '';
  for (const t of tokens) {
    if (t.type === 'num') s += formatTokenNumber(t.value);
    else s += opSymbol(t.op);
  }
  if (extra !== undefined) s += extra;
  return s;
}

/**
 * 输入态「大行」文本（仅展示，绝不参与计算）：
 * - 有进行中的 tokens：整串表达式 = tokens + 当前正在输入的数（无空格）
 * - 无 tokens：当前数（首个数、或按 = 后的结果）
 */
export function bigText(s: CalcState): string {
  if (s.error) return '错误';
  if (s.tokens.length > 0) return expressionForTokens(s.tokens, s.pendingOp ? undefined : s.entry);
  return s.entry === '' ? '0' : s.entry;
}

/**
 * 小灰行文本：仅「刚按 =、尚未开始新输入」时显示刚算完的完整表达式（不带「=」）；输入态为空。
 */
export function smallText(s: CalcState): string {
  if (s.error) return '';
  return s.tokens.length === 0 ? s.lastExpression : '';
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
    lastExpression: '',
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
    // 开始输入新数字：清除连续等号的 lastOp（只有紧跟 = 再按 = 才复用）
    return { ...s, entry: d, exact: null, overwrite: false, pendingOp: false, lastOp: null };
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
    return { ...s, entry: '0.', exact: null, overwrite: false, pendingOp: false, lastOp: null };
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
      const expr = `${formatTokenNumber(left)}${opSymbol(s.lastOp.op)}${formatTokenNumber(s.lastOp.operand)}`;
      return {
        ...s,
        entry: formatDecimal(r),
        exact: r,
        overwrite: true,
        pendingOp: false,
        lastExpression: expr,
      };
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
      lastExpression: expressionForTokens(tokens),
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
  let next: CalcState;
  switch (a.type) {
    case 'digit':
      next = inputDigit(s, a.value);
      break;
    case 'dot':
      next = inputDot(s);
      break;
    case 'op':
      next = chooseOperator(s, a.op);
      break;
    case 'equals':
      next = equals(s);
      break;
    case 'clear':
      next = initialState(s.mode, s.angle);
      break;
    case 'backspace':
      next = backspace(s);
      break;
    case 'sign':
      next = toggleSign(s);
      break;
    case 'percent':
      next = percent(s);
      break;
    case 'unary':
      next = applyUnary(s, a.fn);
      break;
    case 'constant':
      next = inputConstant(s, a.name);
      break;
    case 'angle':
      next = s.error ? s : { ...s, angle: s.angle === 'DEG' ? 'RAD' : 'DEG' };
      break;
    case 'mode':
      next = { ...s, mode: a.mode };
      break;
    default:
      next = s;
  }
  // 表达式行：只有 equals 产生 lastExpression；其余动作（模式/角度除外）清空，避免过期表达式
  if (a.type !== 'equals' && a.type !== 'mode' && a.type !== 'angle' && next.lastExpression !== '') {
    next = { ...next, lastExpression: '' };
  }
  return next;
}
