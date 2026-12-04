import { useReducer } from 'react';
import { reducer, initialState, bigText, smallText } from '../engine/calculator';

export function useCalculator() {
  const [state, dispatch] = useReducer(reducer, undefined, () => initialState('basic'));
  return {
    state,
    dispatch,
    big: bigText(state),
    small: smallText(state),
  };
}
