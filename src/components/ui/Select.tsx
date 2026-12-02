import type { SelectHTMLAttributes } from "react";
import { FieldFrame, controlClasses, describedBy } from "@/components/ui/Field";

export type SelectOption = { value: string; label: string };

type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "name"> & {
  name: string;
  label: string;
  options: readonly SelectOption[];
  placeholder?: string;
  hint?: string;
  error?: string;
  optionalNote?: boolean;
};

export function Select({
  name,
  label,
  options,
  placeholder,
  hint,
  error,
  id,
  required,
  optionalNote,
  className,
  ...props
}: SelectProps) {
  const fieldId = id ?? name;
  return (
    <FieldFrame id={fieldId} label={label} hint={hint} error={error} required={required} optionalNote={optionalNote}>
      <div className="relative">
        <select
          id={fieldId}
          name={name}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(fieldId, hint, error)}
          className={`${controlClasses} appearance-none pr-10 ${className ?? ""}`}
          {...props}
        >
          {placeholder ? <option value="">{placeholder}</option> : null}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {/* Сумны дүрс (чимэглэл) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink"
        >
          <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      </div>
    </FieldFrame>
  );
}
