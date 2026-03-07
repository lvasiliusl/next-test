import Image from 'next/image'
import { GameDTO } from '@/types'

function PlatformIcon({ icon }: { icon: string }) {
  const isImage = icon.startsWith('data:') || icon.startsWith('http')
  if (isImage) {
    return (
      <div className="w-5 h-5 rounded bg-white flex items-center justify-center p-0.5 shrink-0 shadow-sm">
        <Image
          src={icon}
          alt="platform"
          width={16}
          height={16}
          className="object-contain w-full h-full"
          unoptimized
        />
      </div>
    )
  }
  return <span className="flex items-center justify-center text-sm">{icon}</span>
}

interface Props {
  games: GameDTO[]
  viewMode: 'grid' | 'list'
  onEditGame: (game: GameDTO) => void
  search: string
  platformFilter: string
  onAddGame: () => void
}

export default function GameList({
  games,
  viewMode,
  onEditGame,
  search,
  platformFilter,
  onAddGame,
}: Props) {
  if (games.length === 0) {
    return (
      <div className="rounded-3xl border border-zinc-800 border-dashed bg-zinc-900/20 py-24 flex flex-col items-center justify-center text-center px-4">
        <div className="w-16 h-16 rounded-2xl bg-zinc-800 flex items-center justify-center text-3xl mb-4">
          👻
        </div>
        <h3 className="text-xl font-semibold text-white mb-2">Ігор не знайдено</h3>
        <p className="text-zinc-500 max-w-sm">
          {search || platformFilter !== 'all'
            ? 'За вашими фільтрами нічого не знайдено. Спробуйте змінити умови пошуку.'
            : 'Ваша бібліотека поки що порожня. Додайте свою першу гру!'}
        </p>
        {!search && platformFilter === 'all' && (
          <button
            onClick={onAddGame}
            className="mt-6 text-violet-400 hover:text-violet-300 transition font-medium"
          >
            + Додати Гру
          </button>
        )}
      </div>
    )
  }

  return (
    <div
      className={
        viewMode === 'grid'
          ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'
          : 'flex flex-col gap-3'
      }
    >
      {games.map(game => (
        <div
          key={game._id}
          onClick={() => onEditGame(game)}
          className={`group cursor-pointer rounded-2xl bg-zinc-900/50 border border-zinc-800 hover:bg-zinc-800/80 hover:border-violet-500/50 transition-all flex items-center gap-4 ${
            viewMode === 'grid' ? 'p-5 flex-col items-start' : 'p-3 pr-5'
          }`}
        >
          <div
            className={`rounded-xl bg-zinc-800 flex items-center justify-center overflow-hidden shrink-0 group-hover:scale-105 transition-transform ${
              viewMode === 'grid' ? 'w-full aspect-video mb-2' : 'w-16 h-16'
            }`}
          >
            {game.coverUrl ? (
              <Image
                src={game.coverUrl}
                alt={game.title}
                width={viewMode === 'grid' ? 400 : 64}
                height={viewMode === 'grid' ? 225 : 64}
                className="object-cover w-full h-full"
                unoptimized
              />
            ) : (
              <span className={viewMode === 'grid' ? 'text-5xl' : 'text-3xl'}>🎮</span>
            )}
          </div>
          <div className="flex-1 min-w-0 w-full">
            <h3
              className={`text-white font-semibold ${
                viewMode === 'grid' ? 'text-lg line-clamp-1' : 'text-base truncate'
              }`}
              title={game.title}
            >
              {game.title}
            </h3>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {game.platforms.map(p => (
                <span
                  key={p._id}
                  className="inline-flex items-center gap-1.5 rounded-md bg-zinc-800 px-2 py-1 text-xs text-zinc-300 border border-zinc-700/50"
                  title={p.name}
                >
                  <PlatformIcon icon={p.icon} />
                  {p.name}
                </span>
              ))}
            </div>
          </div>
          {viewMode === 'list' && (
            <div className="text-zinc-600 group-hover:text-violet-500 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
