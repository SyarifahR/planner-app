import {
  amountsIn,
  datesIn,
  findDate,
  findMerchant,
  findTotal,
  parseReceipt,
} from '../scan/receiptParser';

const CAFE = `
  TEALIVE MID VALLEY
  (1234567-X)
  Lot F-12, Mid Valley Megamall
  59200 Kuala Lumpur
  Tel: 03-2201 1234
  Receipt No: 000123
  Date: 19/12/2026   Time: 14:32
  1 x Brown Sugar Pearl Milk   9.90
  1 x Mango Smoothie          12.50
  SUBTOTAL                    22.40
  SST 6%                       1.34
  Rounding                    -0.04
  TOTAL                       RM 23.70
  CASH                        50.00
  CHANGE                      26.30
  Thank you, please come again
`;

const GROCER = `
  MYDIN MOHAMED HOLDINGS BHD
  ********************************
  INVOIS CUKAI / TAX INVOICE
  TARIKH: 05-12-26  MASA: 18:02
  BERAS SUPER 10KG       32.90
  MINYAK MASAK 5KG       29.50
  TOTAL QTY: 2
  JUMLAH BESAR
  RM 62.40
  TUNAI                 100.00
  BAKI                   37.60
`;

const ONLINE = `
  Grab
  Your receipt
  Dec 3, 2026 8:14 PM
  Ride fare RM 18.00
  Booking fee RM 1.00
  Total paid RM19.00
`;

describe('amounts', () => {
  it('reads ringgit amounts with or without a prefix', () => {
    expect(amountsIn('TOTAL RM 23.70')).toEqual([2370]);
    expect(amountsIn('Item  9.90  12.50')).toEqual([990, 1250]);
    expect(amountsIn('GRAND TOTAL RM1,234.50')).toEqual([123450]);
    expect(amountsIn('Amount 12,50')).toEqual([1250]);
    expect(amountsIn('SST 6%')).toEqual([]);
    expect(amountsIn('Time 14:32')).toEqual([]);
  });
});

describe('total', () => {
  it('prefers the total line and skips subtotal, tax, cash and change', () => {
    expect(findTotal(CAFE)).toBe(2370);
  });

  it('reads JUMLAH BESAR with the amount on the next line', () => {
    expect(findTotal(GROCER)).toBe(6240);
  });

  it('handles TOTAL PAID without being fooled by cash words', () => {
    expect(findTotal(ONLINE)).toBe(1900);
  });

  it('prefers AMOUNT DUE over a plain total', () => {
    expect(findTotal('TOTAL 40.00\nDISCOUNT 5.00\nAMOUNT DUE 35.00')).toBe(3500);
  });

  it('falls back to the largest amount when no total line exists', () => {
    expect(findTotal('Nasi lemak 6.50\nTeh tarik 2.80\nCASH 20.00')).toBe(650);
  });

  it('returns null when there are no amounts', () => {
    expect(findTotal('Hello world')).toBeNull();
  });
});

describe('date', () => {
  it('reads common Malaysian formats', () => {
    expect(datesIn('19/12/2026')).toEqual(['2026-12-19']);
    expect(datesIn('19-12-26')).toEqual(['2026-12-19']);
    expect(datesIn('19.12.2026')).toEqual(['2026-12-19']);
    expect(datesIn('2026-12-19')).toEqual(['2026-12-19']);
    expect(datesIn('19 Dec 2026')).toEqual(['2026-12-19']);
    expect(datesIn('19-DEC-26')).toEqual(['2026-12-19']);
    expect(datesIn('19 Disember 2026')).toEqual(['2026-12-19']);
    expect(datesIn('5 Ogos 2026')).toEqual(['2026-08-05']);
    expect(datesIn('Dec 3, 2026')).toEqual(['2026-12-03']);
  });

  it('swaps month-first dates only when the day cannot be a month', () => {
    expect(datesIn('12/19/2026')).toEqual(['2026-12-19']);
    expect(datesIn('03/04/2026')).toEqual(['2026-04-03']);
  });

  it('ignores impossible dates, times and phone numbers', () => {
    expect(datesIn('31/02/2026')).toEqual([]);
    expect(datesIn('14:32:05')).toEqual([]);
    expect(datesIn('03-2201 1234')).toEqual([]);
  });

  it('prefers a labelled date line', () => {
    expect(findDate('Ref 01/01/2025\nDate: 19/12/2026')).toBe('2026-12-19');
    expect(findDate(CAFE)).toBe('2026-12-19');
    expect(findDate(GROCER)).toBe('2026-12-05');
    expect(findDate(ONLINE)).toBe('2026-12-03');
    expect(findDate('no date here')).toBeNull();
  });
});

describe('merchant', () => {
  it('takes the first meaningful line and tidies capitals', () => {
    expect(findMerchant(CAFE)).toBe('Tealive Mid Valley');
    expect(findMerchant(GROCER)).toBe('Mydin Mohamed Holdings Bhd');
    expect(findMerchant(ONLINE)).toBe('Grab');
  });

  it('skips receipt headers and number lines', () => {
    expect(findMerchant('TAX INVOICE\n#### 1234\nKedai Runcit Ali')).toBe('Kedai Runcit Ali');
    expect(findMerchant('12.50\n---')).toBeNull();
  });
});

describe('parseReceipt', () => {
  it('combines all three', () => {
    expect(parseReceipt(CAFE)).toEqual({
      totalCents: 2370,
      date: '2026-12-19',
      merchant: 'Tealive Mid Valley',
    });
  });
});
