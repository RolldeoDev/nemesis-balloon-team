// ========================================
// Salt Lake Soaring - Admin FormField Component
// ========================================

import Label from './Label';
import Input from './Input';
import Textarea from './Textarea';
import Select from './Select';

interface BaseFieldProps {
  label: string;
  name: string;
  required?: boolean;
  error?: string;
  helpText?: string;
}

interface InputFieldProps extends BaseFieldProps {
  type: 'text' | 'email' | 'password' | 'number' | 'url' | 'tel' | 'date';
  value: string | number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
}

interface TextareaFieldProps extends BaseFieldProps {
  type: 'textarea';
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  rows?: number;
}

interface SelectFieldProps extends BaseFieldProps {
  type: 'select';
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
}

type FormFieldProps = InputFieldProps | TextareaFieldProps | SelectFieldProps;

export default function FormField(props: FormFieldProps) {
  const { label, name, required, error, helpText } = props;

  return (
    <div className="space-y-1">
      <Label htmlFor={name} required={required}>
        {label}
      </Label>

      {props.type === 'textarea' ? (
        <Textarea
          id={name}
          name={name}
          value={props.value}
          onChange={props.onChange}
          placeholder={props.placeholder}
          rows={props.rows}
          error={error}
        />
      ) : props.type === 'select' ? (
        <Select
          id={name}
          name={name}
          value={props.value}
          onChange={props.onChange}
          options={props.options}
          placeholder={props.placeholder}
          error={error}
        />
      ) : (
        <Input
          id={name}
          name={name}
          type={props.type}
          value={props.value}
          onChange={props.onChange}
          placeholder={props.placeholder}
          error={error}
        />
      )}

      {helpText && !error && (
        <p className="text-sm text-earth-500">{helpText}</p>
      )}
    </div>
  );
}
