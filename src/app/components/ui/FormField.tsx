interface Props {
  label: string
  error?: string
  children: React.ReactNode
}

export default function FormField({ label, error, children }: Props) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm text-zinc-400">{label}</label>
      {children}
      {error && <p className="text-red-400 text-xs">{error}</p>}
    </div>
  )
}
