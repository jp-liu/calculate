import { useReducer } from 'react';
import { reducer, initialState, displayText } from '../engine/calculator';

export function useCalculator() {
  const [state, dispatch] = useReducer(reducer, undefined, () => initialState('basic'));
  return {
    state,
    dispatch,
    display: displayText(state),
  };
}
