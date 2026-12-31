'use client'

import { FieldError, FieldLabel, useField } from '@payloadcms/ui'

import type { SelectFieldClientProps } from 'payload'

/** The days of the week as seven buttons in a row, all in sight, instead of a list to open and search. */
export function WeekdaysField({ field, path, readOnly }: SelectFieldClientProps) {
  const { errorMessage, setValue, showError, value } = useField<string[] | null>({ path })
  const chosenDays = value ?? []

  function toggle(day: string) {
    setValue(chosenDays.includes(day) ? chosenDays.filter((chosen) => chosen !== day) : [...chosenDays, day])
  }

  return (
    <div className="field-type weekdays-field">
      <FieldLabel label={field.label} path={path} required={field.required} />
      <div className="field-type__wrap">
        <FieldError message={errorMessage} path={path} showError={showError} />
        <div className="weekdays-field__days" role="group" aria-label={typeof field.label === 'string' ? field.label : undefined}>
          {field.options.map((option) => {
            const { label, value: day } = typeof option === 'string' ? { label: option, value: option } : option
            return (
              <button
                key={day}
                type="button"
                className="weekdays-field__day"
                aria-pressed={chosenDays.includes(day)}
                disabled={readOnly}
                onClick={() => toggle(day)}
              >
                {typeof label === 'string' ? label : day}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
