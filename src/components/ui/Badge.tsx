import React from 'react'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'burgundy' | 'coral' | 'cream' | 'slate' | 'indigo' | 'emerald' | 'amber'
  className?: string
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'burgundy',
  className = '',
}) => {
  const variantStyles = {
    burgundy: 'bg-theme-soft-teal text-theme-teal border-theme-teal/25',
    coral: 'bg-theme-soft-lemon text-theme-teal border-theme-border',
    cream: 'bg-theme-soft-lemon text-theme-text border-theme-border',
    slate: 'bg-stone-100 text-stone-700 border-stone-200',
    indigo: 'bg-theme-soft-teal text-theme-teal border-theme-teal/20',
    emerald: 'bg-emerald-50 text-emerald-800 border-emerald-200/60',
    amber: 'bg-amber-50 text-amber-800 border-amber-200/60',
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full border ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  )
}
