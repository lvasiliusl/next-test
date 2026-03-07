'use client'

import { useState } from 'react'
import GameModal from './GameModal'
import { PlatformDTO, GameDTO } from '@/types'
import { useGameFilters } from '@/hooks/useGameFilters'
import LibraryHeader from './LibraryHeader'
import LibraryFilters from './LibraryFilters'
import GameList from './GameList'

interface Props {
  games: GameDTO[]
  platforms: PlatformDTO[]
}

export default function LibraryClient({ games, platforms }: Props) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editingGame, setEditingGame] = useState<GameDTO | null>(null)

  const {
    search,
    setSearch,
    platformFilter,
    setPlatformFilter,
    viewMode,
    handleToggleView,
    filteredGames,
  } = useGameFilters(games)

  function handleEdit(game: GameDTO) {
    setEditingGame(game)
    setModalOpen(true)
  }

  function handleAdd() {
    setEditingGame(null)
    setModalOpen(true)
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <LibraryHeader gameCount={filteredGames.length} onAddGame={handleAdd} />

      <LibraryFilters
        search={search}
        setSearch={setSearch}
        platformFilter={platformFilter}
        setPlatformFilter={setPlatformFilter}
        platforms={platforms}
        viewMode={viewMode}
        onToggleView={handleToggleView}
      />

      <GameList
        games={filteredGames}
        viewMode={viewMode}
        onEditGame={handleEdit}
        search={search}
        platformFilter={platformFilter}
        onAddGame={handleAdd}
      />

      {modalOpen && (
        <GameModal
          game={editingGame}
          platforms={platforms}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  )
}
