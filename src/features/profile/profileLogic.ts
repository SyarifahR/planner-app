export const NAME_MAX_LENGTH = 30;

export function cleanName(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, NAME_MAX_LENGTH).trim();
}

export function isValidName(raw: string): boolean {
  return /\p{L}|\p{N}/u.test(cleanName(raw));
}

export function firstName(name: string): string {
  return cleanName(name).split(' ')[0] ?? '';
}

export function initialOf(name: string): string {
  const first = Array.from(cleanName(name))[0];
  return first ? first.toUpperCase() : '?';
}

export function greetingFor(date: Date): string {
  const hour = date.getHours();
  if (hour < 5) return 'Good night';
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function greetingTitle(name: string | null, date: Date): string {
  const short = name ? firstName(name) : '';
  return short ? `${greetingFor(date)}, ${short}` : 'Today';
}
