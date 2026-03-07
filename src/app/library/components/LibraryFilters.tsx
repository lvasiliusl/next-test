import { PlatformDTO } from '@/types'

interface Props {
  search: string
  setSearch: (value: string) => void
  platformFilter: string
  setPlatformFilter: (value: string) => void
  platforms: PlatformDTO[]
  viewMode: 'grid' | 'list'
  onToggleView: (mode: 'grid' | 'list') => void
}

export default function LibraryFilters({
  search,
  setSearch,
  platformFilter,
  setPlatformFilter,
  platforms,
  viewMode,
  onToggleView,
}: Props) {
  return (
    <div className="flex flex-col sm:flex-row gap-4 mb-8">
      <div className="flex-1 relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500">🔍</span>
        <input
          type="text"
          placeholder="Пошук за назвою..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full rounded-xl bg-zinc-900 border border-zinc-800 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 focus:outline-none py-2.5 pl-10 pr-4 text-white placeholder-zinc-500 transition"
        />
      </div>
      <div className="flex gap-2">
        <select
          value={platformFilter}
          onChange={e => setPlatformFilter(e.target.value)}
          className="flex-1 sm:w-64 rounded-xl bg-zinc-900 border border-zinc-800 focus:border-violet-500 focus:outline-none py-2.5 px-4 text-white appearance-none cursor-pointer"
        >
          <option value="all">Всі платформи</option>
          {platforms.map(p => (
            <option key={p._id} value={p._id}>{p.name}</option>
          ))}
        </select>
        <div className="flex bg-zinc-900 border border-zinc-800 rounded-xl p-1 gap-1">
          <button
            onClick={() => onToggleView('grid')}
            className={`p-2 rounded-lg transition-all ${
              viewMode === 'grid' ? 'bg-zinc-800 text-violet-400 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'
            }`}
            title="Плитка"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="7" x="3" y="3" rx="1" /><rect width="7" height="7" x="14" y="3" rx="1" /><rect width="7" height="7" x="14" y="14" rx="1" /><rect width="7" height="7" x="3" y="14" rx="1" /></svg>
          </button>
          <button
            onClick={() => onToggleView('list')}
            className={`p-2 rounded-lg transition-all ${
              viewMode === 'list' ? 'bg-zinc-800 text-violet-400 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'
            }`}
            title="Список"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" x2="21" y1="6" y2="6" /><line x1="3" x2="21" y1="12" y2="12" /><line x1="3" x2="21" y1="18" y2="18" /></svg>
          </button>
        </div>
      </div>
    </div>
  )
}
