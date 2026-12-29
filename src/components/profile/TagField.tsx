import React, { useState } from 'react'
import { Plus, X } from 'lucide-react'

interface TagFieldProps {
  label: string
  value: string[]
  options: string[]
  onChange: (value: string[]) => void
  description?: string
}

export const TagField: React.FC<TagFieldProps> = ({
  label,
  value,
  options,
  onChange,
  description,
}) => {
  const [newValue, setNewValue] = useState('')

  const toggleValue = (option: string) => {
    onChange(
      value.includes(option)
        ? value.filter((item) => item !== option)
        : [...value, option],
    )
  }

  const addValue = () => {
    const trimmed = newValue.trim().replace(/,+$/, '')
    if (!trimmed || value.some((item) => item.toLowerCase() === trimmed.toLowerCase())) {
      setNewValue('')
      return
    }
    onChange([...value, trimmed])
    setNewValue('')
  }

  return (
    <fieldset className="min-w-0 space-y-3">
      <legend className="text-sm font-semibold text-theme-text">
        {label}{' '}<span className="text-xs font-normal text-stone-400">Optional</span>
      </legend>
      {description && <p className="text-xs text-stone-500">{description}</p>}
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const selected = value.includes(option)
          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              onClick={() => toggleValue(option)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                selected
                  ? 'border-theme-teal bg-theme-teal text-theme-text'
                  : 'border-theme-border bg-white text-stone-700 hover:border-theme-teal/50'
              }`}
            >
              {option}
            </button>
          )
        })}
        {value
          .filter((item) => !options.includes(item))
          .map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed="true"
              onClick={() => toggleValue(item)}
              className="inline-flex items-center gap-1 rounded-full border border-theme-teal bg-theme-teal px-3 py-1.5 text-xs font-medium text-theme-text"
            >
              {item}
              <X className="h-3 w-3" />
            </button>
          ))}
      </div>
      <div className="flex gap-2">
        <input
          value={newValue}
          onChange={(event) => setNewValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ',') {
              event.preventDefault()
              addValue()
            }
          }}
          aria-label={`Add a custom ${label.toLowerCase()}`}
          placeholder={`Add another ${label.toLowerCase()}`}
          maxLength={60}
          className="min-w-0 flex-1 rounded-xl border border-theme-border bg-white px-3 py-2 text-sm outline-none transition focus:border-theme-teal focus:ring-2 focus:ring-theme-teal/15"
        />
        <button
          type="button"
          onClick={addValue}
          aria-label={`Add ${label.toLowerCase()}`}
          className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-theme-border px-3 py-2 text-sm font-semibold text-theme-teal transition hover:bg-theme-soft-teal/50"
        >
          <Plus className="h-4 w-4" />
          Add
        </button>
      </div>
    </fieldset>
  )
}
