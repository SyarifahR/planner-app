import {
  bestStreak,
  currentStreak,
  doneInLastDays,
  habitStatsLabel,
  lastDays,
  normalizeHabitInput,
  streakLabel,
  todaySummary,
  toggleDoneDate,
  validateHabitInput,
} from '../habitLogic';
import type { Habit } from '../types';

const TODAY = '2026-12-19';

function habit(doneDates: string[]): Habit {
  return { id: 'h', name: 'Read', icon: 'menu-book', doneDates, createdAt: 1, updatedAt: 1 };
}

describe('habit input', () => {
  it('needs a name and tidies spaces', () => {
    expect(validateHabitInput({ name: '  ', icon: 'task-alt' }).name).toBe('Enter a habit name.');
    expect(validateHabitInput({ name: 'Read', icon: 'task-alt' })).toEqual({});
    expect(normalizeHabitInput({ name: '  Drink   water ', icon: 'water-drop' }).name).toBe(
      'Drink water',
    );
  });
});

describe('done dates', () => {
  it('toggles a date on and off and keeps them sorted', () => {
    const once = toggleDoneDate(['2026-12-18'], '2026-12-17');
    expect(once).toEqual(['2026-12-17', '2026-12-18']);
    expect(toggleDoneDate(once, '2026-12-17')).toEqual(['2026-12-18']);
  });

  it('lists the last 7 days ending today', () => {
    expect(lastDays(TODAY)).toEqual([
      '2026-12-13',
      '2026-12-14',
      '2026-12-15',
      '2026-12-16',
      '2026-12-17',
      '2026-12-18',
      '2026-12-19',
    ]);
  });

  it('counts days done in the last week', () => {
    expect(doneInLastDays(['2026-12-01', '2026-12-13', '2026-12-19'], TODAY)).toBe(2);
  });
});

describe('streaks', () => {
  it('counts back from today when today is done', () => {
    expect(currentStreak(['2026-12-17', '2026-12-18', '2026-12-19'], TODAY)).toBe(3);
  });

  it('keeps yesterday’s streak alive until today ends', () => {
    expect(currentStreak(['2026-12-17', '2026-12-18'], TODAY)).toBe(2);
  });

  it('resets after a missed day', () => {
    expect(currentStreak(['2026-12-15', '2026-12-16', '2026-12-17'], TODAY)).toBe(0);
    expect(streakLabel([], TODAY)).toBe('No streak yet');
    expect(streakLabel(['2026-12-19'], TODAY)).toBe('1-day streak');
  });

  it('finds the best streak across month ends', () => {
    expect(bestStreak(['2026-11-29', '2026-11-30', '2026-12-01', '2026-12-05', '2026-12-06'])).toBe(
      3,
    );
    expect(bestStreak([])).toBe(0);
  });

  it('describes a habit’s history', () => {
    expect(habitStatsLabel(['2026-12-18', '2026-12-19'], TODAY)).toBe(
      'Current streak 2 days · best 2 days · done 2 times in total',
    );
    expect(habitStatsLabel(['2026-12-10'], TODAY)).toBe(
      'Current streak 0 days · best 1 day · done 1 time in total',
    );
  });
});

describe('todaySummary', () => {
  it('counts habits done today', () => {
    expect(todaySummary([habit([TODAY]), habit([]), habit(['2026-12-18'])], TODAY)).toEqual({
      done: 1,
      total: 3,
    });
  });
});
