import { useReducer } from 'react';
import { reducer, initialState, displayText, expressionText } from '../engine/calculator';

export function useCalculator() {
  const [state, dispatch] = useReducer(reducer, undefined, () => initialState('basic'));
  return {
    state,
    dispatch,
    display: displayText(state),
    expression: expressionText(state),
  };
}
