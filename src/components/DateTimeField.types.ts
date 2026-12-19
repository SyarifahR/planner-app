export type DateTimeFieldProps = {
  mode: 'date' | 'time';
  label: string;
  value: string | null;
  onChange: (value: string | null) => void;
  placeholder?: string;
  error?: string;
  clearable?: boolean;
};
