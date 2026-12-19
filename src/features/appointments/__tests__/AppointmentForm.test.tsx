import { fireEvent, screen } from '@testing-library/react-native';

import { renderWithTheme } from '@/test/renderWithTheme';

import { AppointmentForm } from '../AppointmentForm';
import { emptyAppointmentInput } from '../appointmentLogic';

jest.mock('@/lib/confirm', () => ({
  confirmAction: jest.fn(() => Promise.resolve(true)),
}));

const initial = emptyAppointmentInput('2026-12-22', new Date(2026, 11, 19, 10, 0));

describe('AppointmentForm', () => {
  it('does not save without a title', async () => {
    const onSubmit = jest.fn();
    await renderWithTheme(
      <AppointmentForm mode="create" initial={initial} onSubmit={onSubmit} onClose={jest.fn()} />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Add appointment' }));
    expect(screen.getByText('Enter a title.')).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('saves the entered appointment', async () => {
    const onSubmit = jest.fn();
    await renderWithTheme(
      <AppointmentForm mode="create" initial={initial} onSubmit={onSubmit} onClose={jest.fn()} />,
    );
    await fireEvent.changeText(screen.getByLabelText('Title'), 'Annual check-up');
    await fireEvent.changeText(screen.getByLabelText('With (optional)'), 'Dr Lim');
    await fireEvent.changeText(screen.getByLabelText('Location (optional)'), 'KL Clinic');
    await fireEvent.press(screen.getByRole('radio', { name: 'Hospital/Medical' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Add appointment' }));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Annual check-up',
        withWhom: 'Dr Lim',
        location: 'KL Clinic',
        type: 'medical',
        date: '2026-12-22',
        startTime: '09:00',
        endTime: '10:00',
      }),
    );
  });

  it('deletes after confirming in edit mode', async () => {
    const onDelete = jest.fn();
    await renderWithTheme(
      <AppointmentForm
        mode="edit"
        initial={{ ...initial, title: 'Lunch with Aina' }}
        onSubmit={jest.fn()}
        onDelete={onDelete}
        onClose={jest.fn()}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Delete appointment' }));
    expect(onDelete).toHaveBeenCalled();
  });
});
