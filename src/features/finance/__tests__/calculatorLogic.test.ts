import {
  amountFromResult,
  CalcKey,
  CalcState,
  divisionByZero,
  evaluate,
  formatExpression,
  formatNumber,
  INITIAL_CALC,
  keyFromKeyboard,
  press,
} from '../calculatorLogic';

function type(keys: string, start: CalcState = INITIAL_CALC): CalcState {
  return [...keys].reduce((state, key) => press(state, key as CalcKey), start);
}

describe('evaluate', () => {
  it('follows operator precedence', () => {
    expect(evaluate('2+3×4')).toBe(14);
    expect(evaluate('10−4÷2')).toBe(8);
    expect(evaluate('12.5×3')).toBe(37.5);
    expect(evaluate('0.1+0.2')).toBe(0.3);
    expect(evaluate('5+')).toBe(5);
    expect(evaluate('')).toBeNull();
  });

  it('refuses division by zero', () => {
    expect(evaluate('8÷0')).toBeNull();
    expect(divisionByZero('8÷0')).toBe(true);
    expect(divisionByZero('8÷0.5')).toBe(false);
    expect(divisionByZero('8÷0+1')).toBe(true);
  });
});

describe('typing', () => {
  it('builds expressions and evaluates', () => {
    expect(type('12+30=')).toEqual({ expr: '42', evaluated: true });
    expect(type('12+30=5').expr).toBe('5');
    expect(type('12+30=×2=').expr).toBe('84');
  });

  it('replaces a trailing operator and ignores a leading one', () => {
    expect(type('5+×').expr).toBe('5×');
    expect(type('−').expr).toBe('');
    expect(type('×3').expr).toBe('0×3');
  });

  it('handles decimals, leading zeros and percent', () => {
    expect(type('..5').expr).toBe('0.5');
    expect(type('1.2.3').expr).toBe('1.23');
    expect(type('007').expr).toBe('7');
    expect(type('200×15%').expr).toBe('200×0.15');
    expect(type('200×15%=').expr).toBe('30');
  });

  it('deletes and clears', () => {
    expect(type('123⌫').expr).toBe('12');
    expect(type('12+3=⌫').expr).toBe('');
    expect(type('12+3C')).toEqual(INITIAL_CALC);
  });

  it('keeps the state when the result would be negative or invalid', () => {
    expect(type('3−5=').expr).toBe('3−5');
    expect(type('8÷0=').expr).toBe('8÷0');
  });
});

describe('display and amount', () => {
  it('formats numbers and expressions', () => {
    expect(formatNumber(1234567.5)).toBe('1,234,567.5');
    expect(formatNumber(1 / 3)).toBe('0.33333333');
    expect(formatExpression('1200+35.5×2')).toBe('1,200 + 35.5 × 2');
    expect(formatExpression('0.12345+1000.5678')).toBe('0.12345 + 1,000.5678');
  });

  it('turns the result into a ringgit amount', () => {
    expect(amountFromResult(type('12.345'))).toBe('12.35');
    expect(amountFromResult(type('10÷4'))).toBe('2.50');
    expect(amountFromResult(type('0'))).toBeNull();
    expect(amountFromResult(type('3−5'))).toBeNull();
    expect(amountFromResult(INITIAL_CALC)).toBeNull();
  });

  it('maps keyboard keys', () => {
    expect(keyFromKeyboard('7')).toBe('7');
    expect(keyFromKeyboard('*')).toBe('×');
    expect(keyFromKeyboard('-')).toBe('−');
    expect(keyFromKeyboard('Enter')).toBe('=');
    expect(keyFromKeyboard('a')).toBeNull();
  });
});
