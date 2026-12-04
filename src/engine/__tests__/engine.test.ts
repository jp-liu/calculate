import { describe, it, expect } from 'vitest';
import { reducer, initialState, displayText, bigText, smallText } from '../calculator';
import type { CalcState, Mode, Op, UnaryFn } from '../types';

function tap(state: CalcState, key: string): CalcState {
  if (/^[0-9]$/.test(key)) return reducer(state, { type: 'digit', value: key });
  switch (key) {
    case '.':
      return reducer(state, { type: 'dot' });
    case '=':
      return reducer(state, { type: 'equals' });
    case 'AC':
      return reducer(state, { type: 'clear' });
    case 'BS':
      return reducer(state, { type: 'backspace' });
    case 'neg':
      return reducer(state, { type: 'sign' });
    case 'pct':
      return reducer(state, { type: 'percent' });
    case 'pi':
      return reducer(state, { type: 'constant', name: 'pi' });
    case 'deg':
      return reducer(state, { type: 'angle' });
    case '+':
    case '-':
    case '*':
    case '/':
    case '^':
      return reducer(state, { type: 'op', op: key as Op });
    case 'sin':
    case 'cos':
    case 'tan':
    case 'ln':
    case 'log':
    case 'sqrt':
    case 'fact':
      return reducer(state, { type: 'unary', fn: key as UnaryFn });
    default:
      throw new Error('unknown key: ' + key);
  }
}

function press(keys: string[], mode: Mode = 'basic'): CalcState {
  let s = initialState(mode);
  for (const k of keys) s = tap(s, k);
  return s;
}

function show(keys: string[], mode: Mode = 'basic'): string {
  return displayText(press(keys, mode));
}

describe('A 组：精度断言（显示值）', () => {
  it('AC-P01 0.1 + 0.2 = 0.3（没有 0.30000000000000004）', () => {
    expect(show(['0', '.', '1', '+', '0', '.', '2', '='])).toBe('0.3');
  });

  it('AC-P02 1.005 × 100 = 100.5（没有 100.49999999999999）', () => {
    expect(show(['1', '.', '0', '0', '5', '*', '1', '0', '0', '='])).toBe('100.5');
  });

  it('AC-P03 0.3 − 0.1 = 0.2', () => {
    expect(show(['0', '.', '3', '-', '0', '.', '1', '='])).toBe('0.2');
  });

  it('AC-P04 1 ÷ 3 × 3 = 1（中间结果不得按显示位数截断回写）', () => {
    expect(show(['1', '/', '3', '*', '3', '='])).toBe('1');
  });

  it('AC-P04b 先 = 得到 0.333…，再 ×3 仍精确得 1（跨等号仍保留内部精度）', () => {
    expect(show(['1', '/', '3', '=', '*', '3', '='])).toBe('1');
  });

  it('AC-P05 2 ÷ 3 = 0.666666666667（12 位有效数字，HALF_UP）', () => {
    expect(show(['2', '/', '3', '='])).toBe('0.666666666667');
  });

  it('AC-P07 大数 999999999999 × 999999999999 转科学计数，不出现 16+ 位乱码', () => {
    const out = show(['9', '9', '9', '9', '9', '9', '9', '9', '9', '9', '9', '9', '*', '9', '9', '9', '9', '9', '9', '9', '9', '9', '9', '9', '9', '=']);
    expect(out).toBe('9.99999999998e+23');
  });

  it('AC-P08 内部精度 40 位：1 ÷ 7 显示 12 位有效数字', () => {
    // 1/7 = 0.142857142857142857...
    expect(show(['1', '/', '7', '='])).toBe('0.142857142857');
  });
});

describe('A 组：苹果百分号语义', () => {
  it('100 × 10% = 10', () => {
    expect(show(['1', '0', '0', '*', '1', '0', 'pct', '='])).toBe('10');
  });
  it('100 + 10% = 110', () => {
    expect(show(['1', '0', '0', '+', '1', '0', 'pct', '='])).toBe('110');
  });
  it('100 − 10% = 90', () => {
    expect(show(['1', '0', '0', '-', '1', '0', 'pct', '='])).toBe('90');
  });
  it('100 ÷ 10% = 1000', () => {
    expect(show(['1', '0', '0', '/', '1', '0', 'pct', '='])).toBe('1000');
  });
  it('独立 10% = 0.1', () => {
    expect(show(['1', '0', 'pct'])).toBe('0.1');
  });
});

describe('C 组：错误态与锁定', () => {
  it('AC-E01 5 ÷ 0 = 错误', () => {
    expect(show(['5', '/', '0', '='])).toBe('错误');
  });
  it('AC-E01b 0 ÷ 0 = 错误', () => {
    expect(show(['0', '/', '0', '='])).toBe('错误');
  });
  it('AC-E02 错误态下运算符无效（no-op）', () => {
    let s = press(['5', '/', '0', '=']);
    s = tap(s, '+');
    expect(displayText(s)).toBe('错误');
  });
  it('AC-E03 错误态下按数字开始新输入', () => {
    let s = press(['5', '/', '0', '=']);
    s = tap(s, '7');
    expect(displayText(s)).toBe('7');
  });
  it('AC-E03b 错误态下 AC 归零', () => {
    let s = press(['5', '/', '0', '=']);
    s = tap(s, 'AC');
    expect(displayText(s)).toBe('0');
  });
  it('AC-E04 √负数 → 错误', () => {
    expect(show(['1', 'neg', 'sqrt'])).toBe('错误');
  });
  it('AC-E04b log(0) → 错误', () => {
    expect(show(['0', 'log'], 'scientific')).toBe('错误');
  });
});

describe('D 组：显示规则', () => {
  it('AC-D02 去掉多余的尾随 0（5.00 ÷ 2 → 2.5）', () => {
    expect(show(['5', '.', '0', '0', '/', '2', '='])).toBe('2.5');
  });
  it('AC-D04 −0 显示为 0（0 − 0）', () => {
    expect(show(['0', '-', '0', '='])).toBe('0');
  });
  it('AC-D06 首位小数点补 0（.5）', () => {
    expect(show(['.', '5'])).toBe('0.5');
  });
  it('AC-D06b 重复小数点被忽略', () => {
    expect(show(['1', '.', '.', '5'])).toBe('1.5');
  });
});

describe('E 组：交互边界', () => {
  it('AC-I02 连按运算符替换尾部运算符（2 + × 3 = 6）', () => {
    expect(show(['2', '+', '*', '3', '='])).toBe('6');
  });
  it('AC-I03 连续等号重复上次运算（12+3=15，= → 18）', () => {
    let s = press(['1', '2', '+', '3', '=']);
    expect(displayText(s)).toBe('15');
    s = tap(s, '=');
    expect(displayText(s)).toBe('18');
  });
  it('AC-I03b 新输入清除 lastOp（2+3=5 后输 7 按 = 仍为 7）', () => {
    let s = press(['2', '+', '3', '=']);
    expect(displayText(s)).toBe('5');
    s = tap(s, '7');
    s = tap(s, '=');
    expect(displayText(s)).toBe('7');
  });
  it('AC-I04 正负号可作用于结果（5 × 3 ± = -15）', () => {
    expect(show(['5', '*', '3', 'neg', '='])).toBe('-15');
  });
  it('AC-I04b 0 取反仍是 0', () => {
    expect(show(['0', 'neg'])).toBe('0');
  });
  it('AC-I05 退格删末位', () => {
    expect(show(['1', '2', '3', 'BS'])).toBe('12');
  });
  it('AC-I05b 单数字退格归 0', () => {
    expect(show(['5', 'BS'])).toBe('0');
  });
  it('AC-I06 前导零抑制（007 → 7）', () => {
    expect(show(['0', '0', '7'])).toBe('7');
  });
});

describe('科学模式', () => {
  it('√9 = 3', () => {
    expect(show(['9', 'sqrt'], 'scientific')).toBe('3');
  });
  it('log(100) = 2', () => {
    expect(show(['1', '0', '0', 'log'], 'scientific')).toBe('2');
  });
  it('5! = 120', () => {
    expect(show(['5', 'fact'], 'scientific')).toBe('120');
  });
  it('sin30° = 0.5（默认 DEG）', () => {
    expect(show(['3', '0', 'sin'], 'scientific')).toBe('0.5');
  });
  it('2 ^ 10 = 1024', () => {
    expect(show(['2', '^', '1', '0', '='], 'scientific')).toBe('1024');
  });
  it('π 常数可输入（显示 3.14159265359）', () => {
    expect(show(['pi'], 'scientific')).toBe('3.14159265359');
  });
});

describe('模式切换保留状态', () => {
  it('输入后切换模式，当前值保留', () => {
    let s = initialState('basic');
    s = tap(s, '5');
    s = reducer(s, { type: 'mode', mode: 'scientific' });
    expect(displayText(s)).toBe('5');
    s = reducer(s, { type: 'mode', mode: 'basic' });
    expect(displayText(s)).toBe('5');
  });
});

describe('v1.3 双行显示时机（输入态大号表达式 / 按=后小灰表达式+大结果）', () => {
  it('输入态：大行显示整串表达式，小灰行留空（99×66）', () => {
    const s = press(['9', '9', '*', '6', '6']);
    expect(bigText(s)).toBe('99×66');
    expect(smallText(s)).toBe('');
  });

  it('按 = 后：小灰行显示表达式（不带=），大行显示结果 6534', () => {
    const s = press(['9', '9', '*', '6', '6', '=']);
    expect(bigText(s)).toBe('6534');
    expect(smallText(s)).toBe('99×66');
    expect(displayText(s)).toBe('6534');
  });

  it('连续计算 6534-7 = 6527：输入态大号 6534-7，按=后小行 6534-7 大行 6527', () => {
    let s = press(['9', '9', '*', '6', '6', '=']);
    for (const k of ['-', '7']) s = tap(s, k);
    expect(bigText(s)).toBe('6534-7');
    expect(smallText(s)).toBe('');
    s = tap(s, '=');
    expect(bigText(s)).toBe('6527');
    expect(smallText(s)).toBe('6534-7');
  });

  it('多步优先级 6527-9×8-7 = 6448：输入态大号全串，按=后小行全串/大行 6448', () => {
    let s = press(['9', '9', '*', '6', '6', '=']);
    for (const k of ['-', '7', '=']) s = tap(s, k);
    for (const k of ['-', '9', '*', '8', '-', '7']) s = tap(s, k);
    expect(bigText(s)).toBe('6527-9×8-7');
    expect(smallText(s)).toBe('');
    s = tap(s, '=');
    expect(bigText(s)).toBe('6448');
    expect(smallText(s)).toBe('6527-9×8-7');
  });

  it('开始新输入清空小灰行、大行显示新数', () => {
    let s = press(['9', '9', '*', '6', '6', '=']);
    expect(smallText(s)).toBe('99×66');
    s = tap(s, '5');
    expect(smallText(s)).toBe('');
    expect(bigText(s)).toBe('5');
  });

  it('精度不回退：1÷3×3=1（小行 1÷3×3、大行 1）', () => {
    const s = press(['1', '/', '3', '*', '3', '=']);
    expect(displayText(s)).toBe('1');
    expect(bigText(s)).toBe('1');
    expect(smallText(s)).toBe('1÷3×3');
  });

  it('错误态：大行「错误」、小行空', () => {
    const s = press(['5', '/', '0', '=']);
    expect(bigText(s)).toBe('错误');
    expect(smallText(s)).toBe('');
  });
});
