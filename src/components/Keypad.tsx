import type { Dispatch } from 'react';
import { Key } from './Key';
import type { CalcState, Action, Op, UnaryFn } from '../engine/types';

const OP_LABEL: Record<Op, string> = {
  '+': '+',
  '-': '−',
  '*': '×',
  '/': '÷',
  '^': 'xʸ',
};

const SCI_UNARY: UnaryFn[] = ['sin', 'cos', 'tan', 'ln', 'log'];

interface KeypadProps {
  state: CalcState;
  dispatch: Dispatch<Action>;
}

export function Keypad({ state, dispatch }: KeypadProps) {
  const sci = state.mode === 'scientific';
  const last = state.tokens[state.tokens.length - 1];
  const pendingOp: Op | null =
    state.pendingOp && last && last.type === 'op' ? last.op : null;

  const digit = (d: string) => dispatch({ type: 'digit', value: d });
  const op = (o: Op) => dispatch({ type: 'op', op: o });

  return (
    <div className="flex flex-col gap-2.5">
      {sci && (
        <div className="grid grid-cols-5 gap-2.5">
          {SCI_UNARY.map((fn) => (
            <Key key={fn} scientific variant="sci" onClick={() => dispatch({ type: 'unary', fn })}>
              {fn}
            </Key>
          ))}
          <Key scientific variant="sci" onClick={() => dispatch({ type: 'unary', fn: 'sqrt' })}>
            √
          </Key>
          <Key scientific variant="sci" onClick={() => op('^')} active={pendingOp === '^'}>
            xʸ
          </Key>
          <Key scientific variant="sci" onClick={() => dispatch({ type: 'unary', fn: 'fact' })}>
            n!
          </Key>
          <Key scientific variant="sci" onClick={() => dispatch({ type: 'constant', name: 'pi' })}>
            π
          </Key>
          <Key scientific variant="sci" onClick={() => dispatch({ type: 'angle' })}>
            {state.angle}
          </Key>
        </div>
      )}

      <div className="grid grid-cols-4 gap-2.5">
        <Key variant="fn" onClick={() => dispatch({ type: 'clear' })}>
          AC
        </Key>
        <Key variant="fn" onClick={() => dispatch({ type: 'backspace' })} ariaLabel="退格">
          ⌫
        </Key>
        <Key variant="fn" onClick={() => dispatch({ type: 'sign' })}>
          ±
        </Key>
        <Key variant="fn" onClick={() => dispatch({ type: 'percent' })}>
          %
        </Key>

        <Key onClick={() => digit('7')}>7</Key>
        <Key onClick={() => digit('8')}>8</Key>
        <Key onClick={() => digit('9')}>9</Key>
        <Key variant="op" onClick={() => op('/')} active={pendingOp === '/'}>
          {OP_LABEL['/']}
        </Key>

        <Key onClick={() => digit('4')}>4</Key>
        <Key onClick={() => digit('5')}>5</Key>
        <Key onClick={() => digit('6')}>6</Key>
        <Key variant="op" onClick={() => op('*')} active={pendingOp === '*'}>
          {OP_LABEL['*']}
        </Key>

        <Key onClick={() => digit('1')}>1</Key>
        <Key onClick={() => digit('2')}>2</Key>
        <Key onClick={() => digit('3')}>3</Key>
        <Key variant="op" onClick={() => op('-')} active={pendingOp === '-'}>
          {OP_LABEL['-']}
        </Key>

        <Key onClick={() => digit('0')}>0</Key>
        <Key onClick={() => dispatch({ type: 'dot' })}>.</Key>
        <Key variant="equals" onClick={() => dispatch({ type: 'equals' })}>
          =
        </Key>
        <Key variant="op" onClick={() => op('+')} active={pendingOp === '+'}>
          {OP_LABEL['+']}
        </Key>
      </div>
    </div>
  );
}
