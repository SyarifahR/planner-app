import {
  cleanName,
  firstName,
  greetingFor,
  greetingTitle,
  initialOf,
  isValidName,
  NAME_MAX_LENGTH,
} from '../profileLogic';

describe('cleanName', () => {
  it('trims and collapses spaces', () => {
    expect(cleanName('  Nur   Aisyah  ')).toBe('Nur Aisyah');
  });

  it('caps the length', () => {
    expect(cleanName('a'.repeat(50))).toHaveLength(NAME_MAX_LENGTH);
  });
});

describe('isValidName', () => {
  it('needs a letter or number', () => {
    expect(isValidName('   ')).toBe(false);
    expect(isValidName('!!')).toBe(false);
    expect(isValidName('Syarifah')).toBe(true);
    expect(isValidName('李')).toBe(true);
  });
});

describe('firstName and initialOf', () => {
  it('uses the first word and letter', () => {
    expect(firstName(' syarifah radzi')).toBe('syarifah');
    expect(initialOf(' syarifah')).toBe('S');
    expect(initialOf('')).toBe('?');
  });
});

describe('greetingFor', () => {
  it('follows the hour', () => {
    expect(greetingFor(new Date(2026, 11, 19, 3))).toBe('Good night');
    expect(greetingFor(new Date(2026, 11, 19, 9))).toBe('Good morning');
    expect(greetingFor(new Date(2026, 11, 19, 13))).toBe('Good afternoon');
    expect(greetingFor(new Date(2026, 11, 19, 20))).toBe('Good evening');
  });

  it('falls back to Today without a name', () => {
    expect(greetingTitle(null, new Date(2026, 11, 19, 9))).toBe('Today');
    expect(greetingTitle('Aisyah Rahman', new Date(2026, 11, 19, 9))).toBe('Good morning, Aisyah');
  });
});
