import { useEffect } from 'react';
import { useCalculator } from '../hooks/useCalculator';
import { Display } from './Display';
import { Keypad } from './Keypad';

export function Calculator() {
  const { state, dispatch, display, expression } = useCalculator();

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const k = e.key;
      if (/^[0-9]$/.test(k)) {
        e.preventDefault();
        dispatch({ type: 'digit', value: k });
        return;
      }
      switch (k) {
        case '.':
        case ',':
          e.preventDefault();
          dispatch({ type: 'dot' });
          break;
        case '+':
          e.preventDefault();
          dispatch({ type: 'op', op: '+' });
          break;
        case '-':
          e.preventDefault();
          dispatch({ type: 'op', op: '-' });
          break;
        case '*':
        case 'x':
        case 'X':
          e.preventDefault();
          dispatch({ type: 'op', op: '*' });
          break;
        case '/':
          e.preventDefault();
          dispatch({ type: 'op', op: '/' });
          break;
        case '^':
          e.preventDefault();
          dispatch({ type: 'op', op: '^' });
          break;
        case 'Enter':
        case '=':
          e.preventDefault();
          dispatch({ type: 'equals' });
          break;
        case 'Escape':
          e.preventDefault();
          dispatch({ type: 'clear' });
          break;
        case 'Backspace':
          e.preventDefault();
          dispatch({ type: 'backspace' });
          break;
        case '%':
          e.preventDefault();
          dispatch({ type: 'percent' });
          break;
        default:
          break;
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dispatch]);

  return (
    <div className="w-[360px] rounded-[24px] bg-[#2b2b2d] px-5 pb-6 pt-4 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.85)] ring-1 ring-white/5">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
          <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
          <span className="h-3 w-3 rounded-full bg-[#28c840]" />
        </div>
        <span className="text-[11px] font-semibold tracking-widest text-[#8e8e93]">
          {state.mode === 'scientific' ? 'SCIENTIFIC' : 'BASIC'}
        </span>
      </div>
      <Display expression={expression} text={display} />
      <Keypad state={state} dispatch={dispatch} />
    </div>
  );
}
