import { useEffect } from 'react';
import { useCalculator } from '../hooks/useCalculator';
import { Display } from './Display';
import { ModeBar } from './ModeBar';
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
    <div className="w-[360px] rounded-[30px] bg-[#1c1c1e] p-4 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.85)] ring-1 ring-white/10">
      <div className="mb-3 flex items-center gap-2 px-1">
        <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
        <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
        <span className="h-3 w-3 rounded-full bg-[#28c840]" />
        <span className="ml-2 text-xs text-[#8e8e93]">计算器</span>
      </div>
      <ModeBar mode={state.mode} onChange={(m) => dispatch({ type: 'mode', mode: m })} />
      <Display expression={expression} text={display} />
      <Keypad state={state} dispatch={dispatch} />
    </div>
  );
}
