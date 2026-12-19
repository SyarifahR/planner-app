import {
  addMinutesToTime,
  appointmentsForDate,
  defaultStartTime,
  emptyAppointmentInput,
  formatTimeRange,
  isAppointmentNow,
  isAppointmentOver,
  normalizeAppointmentInput,
  upcomingAppointments,
  validateAppointmentInput,
} from '../appointmentLogic';
import type { Appointment } from '../types';

const NOW = new Date(2026, 11, 19, 14, 20);

let seq = 0;
function makeAppointment(overrides: Partial<Appointment>): Appointment {
  seq += 1;
  return {
    id: `a${seq}`,
    title: `Appointment ${seq}`,
    withWhom: '',
    type: 'client',
    date: '2026-12-19',
    startTime: '10:00',
    endTime: '11:00',
    location: '',
    notes: '',
    reminder: 'none',
    createdAt: seq,
    updatedAt: seq,
    ...overrides,
  };
}

describe('time helpers', () => {
  it('adds minutes within the same day only', () => {
    expect(addMinutesToTime('09:30', 45)).toBe('10:15');
    expect(addMinutesToTime('23:30', 60)).toBeNull();
  });

  it('suggests the next full hour today and 9 am on other days', () => {
    expect(defaultStartTime('2026-12-19', NOW)).toBe('15:00');
    expect(defaultStartTime('2026-12-19', new Date(2026, 11, 19, 23, 10))).toBe('23:00');
    expect(defaultStartTime('2026-12-22', NOW)).toBe('09:00');
  });

  it('starts a new appointment one hour long', () => {
    const input = emptyAppointmentInput('2026-12-22', NOW);
    expect(input).toMatchObject({
      startTime: '09:00',
      endTime: '10:00',
      type: 'client',
    });
  });

  it('formats a time range', () => {
    expect(formatTimeRange('14:00', '15:30')).toBe('2:00 pm – 3:30 pm');
    expect(formatTimeRange('09:00', null)).toBe('9:00 am');
  });
});

describe('validateAppointmentInput', () => {
  const base = {
    ...emptyAppointmentInput('2026-12-19', NOW),
    title: 'Dentist',
  };

  it('accepts a complete appointment', () => {
    expect(validateAppointmentInput(base)).toEqual({});
  });

  it('needs a title and a start time', () => {
    expect(validateAppointmentInput({ ...base, title: ' ' }).title).toBe('Enter a title.');
    expect(validateAppointmentInput({ ...base, startTime: '' }).startTime).toBeDefined();
  });

  it('needs the end to be after the start', () => {
    const errors = validateAppointmentInput({
      ...base,
      startTime: '15:00',
      endTime: '14:00',
    });
    expect(errors.endTime).toBe('End after the start.');
    expect(validateAppointmentInput({ ...base, endTime: null })).toEqual({});
  });
});

describe('normalizeAppointmentInput', () => {
  it('trims text fields', () => {
    const result = normalizeAppointmentInput({
      ...emptyAppointmentInput('2026-12-19', NOW),
      title: ' Check-up ',
      withWhom: ' Dr Lim ',
      location: ' Clinic ',
    });
    expect(result).toMatchObject({
      title: 'Check-up',
      withWhom: 'Dr Lim',
      location: 'Clinic',
    });
  });
});

describe('upcoming and current appointments', () => {
  it('drops finished appointments and sorts the rest', () => {
    const morning = makeAppointment({
      title: 'morning',
      startTime: '09:00',
      endTime: '10:00',
    });
    const current = makeAppointment({
      title: 'current',
      startTime: '14:00',
      endTime: '15:00',
    });
    const tomorrow = makeAppointment({
      title: 'tomorrow',
      date: '2026-12-20',
      startTime: '08:00',
    });
    const later = makeAppointment({
      title: 'later',
      startTime: '16:00',
      endTime: null,
    });
    const lastWeek = makeAppointment({ title: 'old', date: '2026-12-12' });

    const titles = upcomingAppointments([tomorrow, later, morning, lastWeek, current], NOW).map(
      (item) => item.title,
    );
    expect(titles).toEqual(['current', 'later', 'tomorrow']);
  });

  it('knows when an appointment is happening now or over', () => {
    const current = makeAppointment({ startTime: '14:00', endTime: '15:00' });
    const done = makeAppointment({ startTime: '09:00', endTime: '10:00' });
    expect(isAppointmentNow(current, NOW)).toBe(true);
    expect(isAppointmentNow(done, NOW)).toBe(false);
    expect(isAppointmentOver(done, NOW)).toBe(true);
    expect(isAppointmentOver(current, NOW)).toBe(false);
  });

  it('lists a day in time order', () => {
    const late = makeAppointment({ startTime: '17:00' });
    const early = makeAppointment({ startTime: '08:00' });
    const otherDay = makeAppointment({ date: '2026-12-21' });
    expect(appointmentsForDate([late, otherDay, early], '2026-12-19')).toEqual([early, late]);
  });
});
