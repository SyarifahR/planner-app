import type { IconName } from '@/components/IconCircle';
import type { ReminderOffset } from '@/features/reminders/types';
import type { DateKey, TimeKey } from '@/lib/dates';

export type AppointmentType = 'client' | 'friend' | 'family' | 'medical' | 'other';

export type AppointmentInput = {
  title: string;
  withWhom: string;
  type: AppointmentType;
  date: DateKey;
  startTime: TimeKey;
  endTime: TimeKey | null;
  location: string;
  notes: string;
  reminder: ReminderOffset;
};

export type Appointment = AppointmentInput & {
  id: string;
  createdAt: number;
  updatedAt: number;
};

export const APPOINTMENT_TYPES: AppointmentType[] = [
  'client',
  'friend',
  'family',
  'medical',
  'other',
];

export const APPOINTMENT_TYPE_LABELS: Record<AppointmentType, string> = {
  client: 'Client',
  friend: 'Friend',
  family: 'Family',
  medical: 'Hospital/Medical',
  other: 'Other',
};

export const APPOINTMENT_TYPE_ICONS: Record<AppointmentType, IconName> = {
  client: 'business-center',
  friend: 'people',
  family: 'family-restroom',
  medical: 'local-hospital',
  other: 'event',
};
