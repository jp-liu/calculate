import { Decimal } from './decimal';

export type Op = '+' | '-' | '*' | '/' | '^';
export type UnaryFn = 'sin' | 'cos' | 'tan' | 'ln' | 'log' | 'sqrt' | 'fact';
export type Mode = 'basic' | 'scientific';
export type Angle = 'DEG' | 'RAD';

export interface NumToken {
  type: 'num';
  value: Decimal;
}

export interface OpToken {
  type: 'op';
  op: Op;
}

export type Token = NumToken | OpToken;

export interface CalcState {
  /** 已完成的操作数/运算符序列（末尾可能以 op 结尾，表示等待右操作数） */
  tokens: Token[];
  /** 当前操作数的显示文本 */
  entry: string;
  /** 当 entry 是计算结果时的精确值；为 null 表示 entry 就是用户键入的原文 */
  exact: Decimal | null;
  error: boolean;
  lastOp: { op: Op; operand: Decimal } | null;
  /** 下一个数字输入是否覆盖当前 entry */
  overwrite: boolean;
  /** tokens 是否以悬空运算符结尾（尚未输入右操作数） */
  pendingOp: boolean;
  mode: Mode;
  angle: Angle;
  /** 仅用于「按 = 后」展示的一次完整表达式（含末尾「=」），不参与任何计算 */
  lastExpression: string;
}

export type Action =
  | { type: 'digit'; value: string }
  | { type: 'dot' }
  | { type: 'op'; op: Op }
  | { type: 'equals' }
  | { type: 'clear' }
  | { type: 'backspace' }
  | { type: 'sign' }
  | { type: 'percent' }
  | { type: 'unary'; fn: UnaryFn }
  | { type: 'constant'; name: 'pi' }
  | { type: 'angle' }
  | { type: 'mode'; mode: Mode };
