import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";

// Оролтын хүрээ field өнгө (3.38:1, WCAG 1.4.11), радиус 6px.
export const controlClasses =
  "w-full rounded-input border border-field bg-white px-3 py-2.5 text-body text-ink " +
  "placeholder:text-muted aria-invalid:border-2 aria-invalid:border-danger " +
  "disabled:cursor-not-allowed disabled:opacity-60";

type FieldFrameProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  /** false бол "(заавал биш)" тэмдэглэгээг харуулахгүй (жишээ нь шүүлтийн select). */
  optionalNote?: boolean;
  children: ReactNode;
};

/** Label, тайлбар, алдааг нэг загвараар байрлуулна. */
export function FieldFrame({ id, label, hint, error, required, optionalNote = true, children }: FieldFrameProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-medium">
        {label}
        {required || !optionalNote ? null : <span className="font-normal text-muted"> (заавал биш)</span>}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="text-muted">
          {hint}
        </p>
      ) : null}
      {children}
      {error ? (
        <p id={`${id}-error`} className="font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** aria-describedby-д тайлбар болон алдааны id-г холбоно. */
export function describedBy(id: string, hint?: string, error?: string) {
  const ids = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean);
  return ids.length ? ids.join(" ") : undefined;
}

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "name"> & {
  name: string;
  label: string;
  hint?: string;
  error?: string;
};

export function Field({ name, label, hint, error, id, required, className, ...props }: FieldProps) {
  const fieldId = id ?? name;
  return (
    <FieldFrame id={fieldId} label={label} hint={hint} error={error} required={required}>
      <input
        id={fieldId}
        name={name}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, hint, error)}
        className={`${controlClasses} ${className ?? ""}`}
        {...props}
      />
    </FieldFrame>
  );
}

type TextareaFieldProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "name"> & {
  name: string;
  label: string;
  hint?: string;
  error?: string;
};

export function TextareaField({
  name,
  label,
  hint,
  error,
  id,
  required,
  className,
  rows = 4,
  ...props
}: TextareaFieldProps) {
  const fieldId = id ?? name;
  return (
    <FieldFrame id={fieldId} label={label} hint={hint} error={error} required={required}>
      <textarea
        id={fieldId}
        name={name}
        rows={rows}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, hint, error)}
        className={`${controlClasses} ${className ?? ""}`}
        {...props}
      />
    </FieldFrame>
  );
}
