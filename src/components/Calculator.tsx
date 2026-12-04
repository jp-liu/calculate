import { useEffect } from 'react';
import { useCalculator } from '../hooks/useCalculator';
import { Display } from './Display';
import { Keypad } from './Keypad';
import { ModeBar } from './ModeBar';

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
    <div className="w-[232px] overflow-hidden rounded-[10px] bg-[#3a3a3a] shadow-[0_18px_48px_-12px_rgba(0,0,0,0.75)] ring-1 ring-black/40">
      <div className="flex h-7 items-center gap-2 px-2.5">
        <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
        <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
        <span className="h-3 w-3 rounded-full bg-[#28c840]" />
      </div>
      <Display expression={expression} text={display} />
      <div className="px-1.5 pb-1.5 pt-1.5">
        <Keypad state={state} dispatch={dispatch} />
        <div className="mt-1 flex items-center justify-between px-0.5">
          <ModeBar mode={state.mode} onChange={(m) => dispatch({ type: 'mode', mode: m })} />
          <span className="text-[10px] text-[#8a8a8a]">⌫ 退格</span>
        </div>
      </div>
    </div>
  );
}
