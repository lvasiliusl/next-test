'use client'

type Variant = 'primary' | 'secondary' | 'danger'

const variantClasses: Record<Variant, string> = {
  primary:
    'bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium',
  secondary:
    'border border-zinc-700 hover:bg-zinc-800 text-zinc-300',
  danger:
    'bg-red-600 hover:bg-red-500 text-white font-medium',
}

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  loading?: boolean
  loadingText?: string
}

export default function Button({
  variant = 'primary',
  loading = false,
  loadingText = 'Saving...',
  disabled,
  children,
  className = '',
  ...rest
}: Props) {
  return (
    <button
      disabled={disabled || loading}
      className={`rounded-lg px-4 py-2 text-sm transition ${variantClasses[variant]} ${className}`}
      {...rest}
    >
      {loading ? loadingText : children}
    </button>
  )
}
