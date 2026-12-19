export type Operator = '+' | '−' | '×' | '÷';
export type CalcKey =
  | Operator
  | '0'
  | '1'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '.'
  | '%'
  | '='
  | 'C'
  | '⌫';

export type CalcState = {
  expr: string;
  evaluated: boolean;
};

export const INITIAL_CALC: CalcState = { expr: '', evaluated: false };

const OPERATORS: Operator[] = ['+', '−', '×', '÷'];
const MAX_DIGITS = 15;

export function isOperator(value: string): value is Operator {
  return (OPERATORS as string[]).includes(value);
}

function lastNumber(expr: string): string {
  const match = /[\d.]*$/.exec(expr);
  return match ? match[0] : '';
}

export function roundNumber(value: number): number {
  return Number(value.toFixed(10));
}

export function tokenize(expr: string): (number | Operator)[] | null {
  const tokens: (number | Operator)[] = [];
  let buffer = '';
  for (const char of expr) {
    if (isOperator(char)) {
      if (buffer === '') return null;
      tokens.push(Number(buffer));
      tokens.push(char);
      buffer = '';
    } else {
      buffer += char;
    }
  }
  if (buffer !== '' && buffer !== '.') tokens.push(Number(buffer));
  return tokens.some((token) => typeof token === 'number' && Number.isNaN(token)) ? null : tokens;
}

export function evaluate(expr: string): number | null {
  const trimmed = expr.replace(/[+−×÷]$/, '');
  if (trimmed === '') return null;
  const tokens = tokenize(trimmed);
  if (!tokens || tokens.length === 0) return null;
  const sums: number[] = [];
  let pendingSign = 1;
  let term = tokens[0] as number;
  for (let i = 1; i < tokens.length; i += 2) {
    const op = tokens[i] as Operator;
    const value = tokens[i + 1] as number;
    if (op === '×') {
      term *= value;
    } else if (op === '÷') {
      if (value === 0) return null;
      term /= value;
    } else {
      sums.push(pendingSign * term);
      pendingSign = op === '+' ? 1 : -1;
      term = value;
    }
  }
  sums.push(pendingSign * term);
  const result = roundNumber(sums.reduce((total, value) => total + value, 0));
  return Number.isFinite(result) ? result : null;
}

export function divisionByZero(expr: string): boolean {
  return /÷0+(\.0*)?(?=[+−×÷]|$)/.test(expr);
}

export function formatNumber(value: number): string {
  const rounded = roundNumber(value);
  const [whole, fraction] = Math.abs(rounded).toString().split('.');
  const grouped = Number(whole).toLocaleString('en-US');
  const text = fraction ? `${grouped}.${fraction.slice(0, 8)}` : grouped;
  return rounded < 0 ? `-${text}` : text;
}

export function formatExpression(expr: string): string {
  return expr
    .replace(
      /(^|[+−×÷])(\d+)/g,
      (_match, before: string, digits: string) =>
        before + (digits.length > 3 ? Number(digits).toLocaleString('en-US') : digits),
    )
    .replace(/([+−×÷])/g, ' $1 ');
}

function numberText(value: number): string {
  const rounded = roundNumber(value);
  return rounded < 0 ? '' : String(rounded);
}

export function press(state: CalcState, key: CalcKey): CalcState {
  const { expr, evaluated } = state;

  if (key === 'C') return INITIAL_CALC;

  if (key === '⌫') {
    return { expr: evaluated ? '' : expr.slice(0, -1), evaluated: false };
  }

  if (key === '=') {
    const result = evaluate(expr);
    if (result === null || result < 0) return state;
    return { expr: numberText(result), evaluated: true };
  }

  if (isOperator(key)) {
    if (expr === '') return key === '−' ? state : { expr: `0${key}`, evaluated: false };
    if (isOperator(expr.slice(-1))) return { expr: expr.slice(0, -1) + key, evaluated: false };
    if (expr.endsWith('.')) return { expr: expr.slice(0, -1) + key, evaluated: false };
    return { expr: expr + key, evaluated: false };
  }

  if (key === '%') {
    const current = lastNumber(expr);
    if (current === '' || current === '.') return state;
    const value = roundNumber(Number(current) / 100);
    return { expr: expr.slice(0, expr.length - current.length) + String(value), evaluated: false };
  }

  const base = evaluated ? '' : expr;
  const current = lastNumber(base);

  if (key === '.') {
    if (current.includes('.')) return state;
    return { expr: base + (current === '' ? '0.' : '.'), evaluated: false };
  }

  if (current.replace('.', '').length >= MAX_DIGITS) return state;
  if (current === '0') return { expr: base.slice(0, -1) + key, evaluated: false };
  return { expr: base + key, evaluated: false };
}

export function amountFromResult(state: CalcState): string | null {
  const value = evaluate(state.expr);
  if (value === null || value <= 0) return null;
  const cents = Math.round(value * 100);
  if (cents <= 0) return null;
  return (cents / 100).toFixed(2);
}

export function keyFromKeyboard(key: string): CalcKey | null {
  if (/^\d$/.test(key)) return key as CalcKey;
  const map: Record<string, CalcKey> = {
    '+': '+',
    '-': '−',
    '*': '×',
    x: '×',
    '/': '÷',
    '.': '.',
    ',': '.',
    '%': '%',
    Enter: '=',
    '=': '=',
    Backspace: '⌫',
    Escape: 'C',
    Delete: 'C',
  };
  return map[key] ?? null;
}
