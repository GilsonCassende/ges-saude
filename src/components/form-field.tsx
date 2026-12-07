import type { InputHTMLAttributes } from 'react'

type Props = InputHTMLAttributes<HTMLInputElement> & {
  id: string
  label: string
  hint?: string
  error?: string
}

// Fundação reutilizável; não constitui um fluxo de submissão pública.
export function FormField({ id, label, hint, error, ...props }: Props) {
  const descriptions =
    [props['aria-describedby'], hint && `${id}-hint`, error && `${id}-error`]
      .filter(Boolean)
      .join(' ') || undefined
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {props.required ? ' (obrigatório)' : ''}
      </label>
      <input {...props} id={id} aria-invalid={Boolean(error)} aria-describedby={descriptions} />
      {hint && <p id={`${id}-hint`}>{hint}</p>}
      {error && (
        <p className="field-error" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
