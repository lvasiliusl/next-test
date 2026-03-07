import { logout } from '@/actions/auth'

interface Props {
  gameCount: number
  onAddGame: () => void
}

export default function LibraryHeader({ gameCount, onAddGame }: Props) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
          Моя бібліотека
        </h1>
        <p className="text-zinc-500 mt-1">Знайдена {gameCount} ігор</p>
      </div>
      <div className="flex items-center gap-3 w-full sm:w-auto">
        <button
          onClick={onAddGame}
          className="flex-1 sm:flex-none rounded-xl bg-violet-600 hover:bg-violet-500 transition px-5 py-2.5 text-white font-medium shadow-lg shadow-violet-500/20"
        >
          + Додати Гру
        </button>
        <form action={logout}>
          <button
            type="submit"
            className="rounded-xl border border-zinc-800 hover:bg-zinc-800 transition px-5 py-2.5 text-zinc-400 font-medium"
          >
            Вийти
          </button>
        </form>
      </div>
    </div>
  )
}
