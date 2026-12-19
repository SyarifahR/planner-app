import { isValid } from 'date-fns';

import { DateKey, toDateKey } from '@/lib/dates';

export type ParsedReceipt = {
  totalCents: number | null;
  date: DateKey | null;
  merchant: string | null;
};

const MAX_TOTAL_CENTS = 100_000_000;
const MERCHANT_MAX_LENGTH = 60;
const MERCHANT_SEARCH_LINES = 8;

const AMOUNT_PATTERN = /(?:RM|MYR)?\s*(\d{1,3}(?:,\d{3})+|\d+)\s?[.,]\s?(\d{2})(?![\d%])/gi;

const STRONG_TOTAL =
  /\b(GRAND\s*TOTAL|TOTAL\s*(AMOUNT|AMT|DUE|PAYABLE|PAID|SALES?|RM|\(?INC(L|LUSIVE)?)|AMOUNT\s*(DUE|PAYABLE)|NET\s*(TOTAL|AMOUNT)|JUMLAH\s*(BESAR|KESELURUHAN|BAYARAN|PERLU\s*DIBAYAR)|BALANCE\s*DUE)\b/;
const TOTAL = /\b(TOTAL|JUMLAH|AMOUNT|AMT)\b/;
const NOT_TOTAL =
  /(SUB\s*-?\s*TOTAL|\bCHANGE\b|\bBAKI\b|\bCASH\b|\bTUNAI\b|\bTENDER|\bPAID\b|ROUNDING|ROUND\s*ADJ|\bGST\b|\bSST\b|\bTAX\b|\bCUKAI\b|SERVICE\s*(CHARGE|CHG)|DISCOUNT|DISKAUN|SAVING|\bQTY\b|\bITEMS?\b|\bPOINTS?\b|\bVOUCHER\b)/;

const MONTHS: Record<string, number> = {
  JAN: 1,
  FEB: 2,
  MAR: 3,
  MAC: 3,
  APR: 4,
  MAY: 5,
  MEI: 5,
  JUN: 6,
  JUL: 7,
  AUG: 8,
  OGO: 8,
  SEP: 9,
  OCT: 10,
  OKT: 10,
  NOV: 11,
  DEC: 12,
  DIS: 12,
};
const MONTH_NAMES = 'JAN|FEB|MAR|MAC|APR|MAY|MEI|JUN|JUL|AUG|OGO|SEP|OCT|OKT|NOV|DEC|DIS';

const NOT_MERCHANT =
  /\b(RECEIPT|RESIT|INVOICE|INVOIS|TAX|CUKAI|TEL|PHONE|FAX|DATE|TARIKH|TIME|MASA|CASHIER|JURUWANG|GST|SST|REG|WELCOME|SELAMAT|THANK|TERIMA|ORDER|TABLE|MEJA|COPY|SALINAN)\b|WWW\.|HTTP|@|^NO[\s.:]/;

export function splitLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

export function amountsIn(line: string): number[] {
  const values: number[] = [];
  for (const match of line.matchAll(AMOUNT_PATTERN)) {
    const whole = Number(match[1].replace(/,/g, ''));
    const cents = whole * 100 + Number(match[2]);
    if (Number.isSafeInteger(cents)) values.push(cents);
  }
  return values;
}

function hasLetters(line: string): boolean {
  return /[A-Z]{2,}/i.test(line);
}

export function findTotal(text: string): number | null {
  const lines = splitLines(text).map((line) => line.toUpperCase());
  const candidates: { cents: number; rank: number }[] = [];

  lines.forEach((line, index) => {
    const strong = STRONG_TOTAL.test(line);
    const weak = !strong && TOTAL.test(line) && !NOT_TOTAL.test(line);
    if (!strong && !weak) return;
    let values = amountsIn(line);
    const next = lines[index + 1];
    if (values.length === 0 && next && !hasLetters(next.replace(/RM|MYR/g, ''))) {
      values = amountsIn(next);
    }
    const value = values[values.length - 1];
    if (value !== undefined) candidates.push({ cents: value, rank: strong ? 3 : 2 });
  });

  if (candidates.length === 0) {
    lines.forEach((line) => {
      if (NOT_TOTAL.test(line)) return;
      amountsIn(line).forEach((cents) => candidates.push({ cents, rank: 1 }));
    });
  }

  const valid = candidates.filter((item) => item.cents > 0 && item.cents < MAX_TOTAL_CENTS);
  if (valid.length === 0) return null;
  const best = Math.max(...valid.map((item) => item.rank));
  return Math.max(...valid.filter((item) => item.rank === best).map((item) => item.cents));
}

function makeDate(year: number, month: number, day: number): DateKey | null {
  const fullYear = year < 100 ? 2000 + year : year;
  if (fullYear < 2000 || fullYear > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }
  const date = new Date(fullYear, month - 1, day);
  if (!isValid(date) || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return toDateKey(date);
}

export function datesIn(line: string): DateKey[] {
  const upper = line.toUpperCase();
  const found: DateKey[] = [];
  const add = (value: DateKey | null) => {
    if (value) found.push(value);
  };

  for (const m of upper.matchAll(/\b(\d{4})[/.-](\d{1,2})[/.-](\d{1,2})\b/g)) {
    add(makeDate(Number(m[1]), Number(m[2]), Number(m[3])));
  }
  for (const m of upper.matchAll(
    /(?<![\d/.-])(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})(?![\d/.-])/g,
  )) {
    const first = Number(m[1]);
    const second = Number(m[2]);
    const year = Number(m[3]);
    add(second > 12 && first <= 12 ? makeDate(year, first, second) : makeDate(year, second, first));
  }
  const dayMonth = new RegExp(
    `\\b(\\d{1,2})[\\s./-]*(${MONTH_NAMES})[A-Z]*[\\s.,/-]*(\\d{4}|\\d{2})\\b`,
    'g',
  );
  for (const m of upper.matchAll(dayMonth)) {
    add(makeDate(Number(m[3]), MONTHS[m[2]], Number(m[1])));
  }
  const monthDay = new RegExp(`\\b(${MONTH_NAMES})[A-Z]*\\.?\\s+(\\d{1,2}),?\\s+(\\d{4})\\b`, 'g');
  for (const m of upper.matchAll(monthDay)) {
    add(makeDate(Number(m[3]), MONTHS[m[1]], Number(m[2])));
  }
  return found;
}

export function findDate(text: string): DateKey | null {
  const lines = splitLines(text);
  const labelled = lines.filter((line) => /\b(DATE|TARIKH|TRX|TXN)\b/i.test(line));
  for (const line of [...labelled, ...lines]) {
    const [first] = datesIn(line);
    if (first) return first;
  }
  return null;
}

function titleCase(text: string): string {
  if (/[a-z]/.test(text)) return text;
  return text
    .toLowerCase()
    .replace(
      /(^|[\s(&/-])([a-z])/g,
      (_match, before: string, letter: string) => before + letter.toUpperCase(),
    );
}

export function findMerchant(text: string): string | null {
  for (const raw of splitLines(text).slice(0, MERCHANT_SEARCH_LINES)) {
    const line = raw
      .replace(/\(?\b\d{5,}[- ]?[A-Z]?\)?/gi, '')
      .replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9).]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    const visible = line.replace(/\s/g, '');
    const letters = (visible.match(/[A-Za-z]/g) ?? []).length;
    if (letters < 3 || letters / Math.max(visible.length, 1) < 0.6) continue;
    if (NOT_MERCHANT.test(line.toUpperCase())) continue;
    return titleCase(line).slice(0, MERCHANT_MAX_LENGTH).trim();
  }
  return null;
}

export function parseReceipt(text: string): ParsedReceipt {
  return {
    totalCents: findTotal(text),
    date: findDate(text),
    merchant: findMerchant(text),
  };
}
