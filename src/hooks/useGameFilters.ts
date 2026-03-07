import { useState, useMemo, useEffect } from 'react'
import { GameDTO } from '@/types'

export function useGameFilters(initialGames: GameDTO[]) {
  const [search, setSearch] = useState('')
  const [platformFilter, setPlatformFilter] = useState<string>('all')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  useEffect(() => {
    const saved = localStorage.getItem('library_view_mode') as 'grid' | 'list'
    if (saved) {
      setViewMode(saved)
    } else {
      localStorage.setItem('library_view_mode', 'grid')
    }
  }, [])

  const handleToggleView = (mode: 'grid' | 'list') => {
    setViewMode(mode)
    localStorage.setItem('library_view_mode', mode)
  }

  const filteredGames = useMemo(() => {
    return initialGames.filter(game => {
      const matchesSearch = game.title.toLowerCase().includes(search.toLowerCase())
      const matchesPlatform = platformFilter === 'all' || game.platforms.some(p => p._id === platformFilter)
      return matchesSearch && matchesPlatform
    })
  }, [initialGames, search, platformFilter])

  return {
    search,
    setSearch,
    platformFilter,
    setPlatformFilter,
    viewMode,
    handleToggleView,
    filteredGames,
  }
}
