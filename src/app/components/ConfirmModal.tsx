'use client'

interface Props {
  message: string
  onConfirm: () => void
  onClose: () => void
}

export default function ConfirmModal({ message, onConfirm, onClose }: Props) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 w-full max-w-sm flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-semibold text-white">Are you sure?</h2>
        <p className="text-zinc-400 text-sm">{message}</p>

        <div className="flex gap-2 justify-end">
          <button
            onClick={onClose}
            className="rounded-lg border border-zinc-700 hover:bg-zinc-800 transition px-4 py-2 text-zinc-300 text-sm"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="rounded-lg bg-red-600 hover:bg-red-500 transition px-4 py-2 text-white font-medium text-sm"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}