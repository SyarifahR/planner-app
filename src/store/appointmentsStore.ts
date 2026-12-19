import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { normalizeAppointmentInput } from '@/features/appointments/appointmentLogic';
import type { Appointment, AppointmentInput } from '@/features/appointments/types';
import { createId } from '@/lib/id';
import { insertAt } from '@/lib/list';

type AppointmentsState = {
  appointments: Appointment[];
  addAppointment: (input: AppointmentInput) => Appointment;
  updateAppointment: (id: string, input: AppointmentInput) => void;
  deleteAppointment: (id: string) => void;
  restoreAppointment: (item: Appointment, index: number) => void;
  clearAppointments: () => void;
};

export const useAppointmentsStore = create<AppointmentsState>()(
  persist(
    (set) => ({
      appointments: [],
      addAppointment: (input) => {
        const now = Date.now();
        const appointment: Appointment = {
          ...normalizeAppointmentInput(input),
          id: createId(),
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ appointments: [...state.appointments, appointment] }));
        return appointment;
      },
      updateAppointment: (id, input) =>
        set((state) => ({
          appointments: state.appointments.map((item) =>
            item.id === id
              ? { ...item, ...normalizeAppointmentInput(input), updatedAt: Date.now() }
              : item,
          ),
        })),
      deleteAppointment: (id) =>
        set((state) => ({ appointments: state.appointments.filter((item) => item.id !== id) })),
      restoreAppointment: (item, index) =>
        set((state) =>
          state.appointments.some((existing) => existing.id === item.id)
            ? state
            : { appointments: insertAt(state.appointments, item, index) },
        ),
      clearAppointments: () => set({ appointments: [] }),
    }),
    {
      name: 'planner-appointments',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ appointments }) => ({ appointments }),
    },
  ),
);
