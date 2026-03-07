'use client'

interface Props {
  title: string
  onClose: () => void
  children: React.ReactNode
  size?: 'sm' | 'lg'
}

export default function Modal({ title, onClose, children, size = 'sm' }: Props) {
  const maxWidth = size === 'lg' ? 'max-w-2xl' : 'max-w-sm'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className={`bg-zinc-900 border border-zinc-700 rounded-xl p-6 w-full ${maxWidth} flex flex-col gap-4 max-h-[90vh] overflow-y-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold text-white mb-2">{title}</h2>
        {children}
      </div>
    </div>
  )
}
