import { router, useLocalSearchParams } from 'expo-router';

import { AppText } from '@/components/AppText';
import { FormScreen } from '@/components/FormScreen';
import { deleteAppointmentWithUndo } from '@/features/undo/deleteWithUndo';
import { AppointmentForm } from '@/features/appointments/AppointmentForm';
import {
  appointmentToInput,
  emptyAppointmentInput,
} from '@/features/appointments/appointmentLogic';
import { isDateKey, todayKey } from '@/lib/dates';
import { useAppointmentsStore } from '@/store/appointmentsStore';

export default function AppointmentScreen() {
  const { id, date } = useLocalSearchParams<{ id: string; date?: string }>();
  const isNew = id === 'new';
  const appointment = useAppointmentsStore((s) =>
    isNew ? undefined : s.appointments.find((item) => item.id === id),
  );
  const addAppointment = useAppointmentsStore((s) => s.addAppointment);
  const updateAppointment = useAppointmentsStore((s) => s.updateAppointment);

  const close = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  if (!isNew && !appointment) {
    return (
      <FormScreen title="Appointment not found" onClose={close}>
        <AppText color="textSecondary">This appointment was deleted or no longer exists.</AppText>
      </FormScreen>
    );
  }

  const initial = appointment
    ? appointmentToInput(appointment)
    : emptyAppointmentInput(date && isDateKey(date) ? date : todayKey());

  return (
    <AppointmentForm
      mode={isNew ? 'create' : 'edit'}
      initial={initial}
      onClose={close}
      onSubmit={(input) => {
        if (appointment) {
          updateAppointment(appointment.id, input);
        } else {
          addAppointment(input);
        }
        close();
      }}
      onDelete={
        appointment
          ? () => {
              deleteAppointmentWithUndo(appointment.id);
              close();
            }
          : undefined
      }
    />
  );
}
