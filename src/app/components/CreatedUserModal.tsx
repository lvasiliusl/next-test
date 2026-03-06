'use client'

interface Props {
  username: string
  password: string
  onClose: () => void
}

export default function CreatedUserModal({ username, password, onClose }: Props) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 w-full max-w-sm flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center text-lg shrink-0">
            ✓
          </div>
          <h2 className="text-lg font-semibold text-white">User Created</h2>
        </div>

        <p className="text-zinc-400 text-sm">
          Save these credentials — the password will not be shown again.
        </p>

        <div className="flex flex-col gap-2 rounded-lg bg-zinc-800 border border-zinc-700 px-4 py-3">
          <div className="flex justify-between items-center text-sm gap-4">
            <span className="text-zinc-400 shrink-0">Username</span>
            <span className="text-white font-mono truncate">{username}</span>
          </div>
          <div className="border-t border-zinc-700" />
          <div className="flex justify-between items-center text-sm gap-4">
            <span className="text-zinc-400 shrink-0">Password</span>
            <span className="text-white font-mono truncate">{password}</span>
          </div>
        </div>

        <button
          onClick={onClose}
          className="rounded-lg bg-zinc-700 hover:bg-zinc-600 transition px-4 py-2 text-white font-medium text-sm"
        >
          Close
        </button>
      </div>
    </div>
  )
}