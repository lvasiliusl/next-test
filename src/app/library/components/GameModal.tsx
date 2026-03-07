'use client'

import { useState, useRef, useEffect } from 'react'
import { useDebounce } from '@/hooks/useDebounce'
import Modal from '@/app/components/ui/Modal'
import Button from '@/app/components/ui/Button'
import FormField from '@/app/components/ui/FormField'
import { PlatformDTO, GameDTO } from '@/types'
import { addGame, updateGame, deleteGame } from '@/actions/games'
import { searchGames, getGameDetails, RawgGame } from '@/actions/rawg'
import ConfirmModal from '@/app/components/ConfirmModal'
import Image from 'next/image'

interface Props {
  game: GameDTO | null
  platforms: PlatformDTO[]
  onClose: () => void
}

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

export default function GameModal({ game, platforms, onClose }: Props) {
  const isEditing = !!game
  const [pending, setPending] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<{ rawgId?: string; platforms?: string }>({})
  const [selectedPlatforms, setSelectedPlatforms] = useState<Set<string>>(
    new Set(game?.platforms.map(p => p._id) ?? [])
  )
  const [showConfirmDelete, setShowConfirmDelete] = useState(false)

  // Search state
  const [search, setSearch] = useState(game?.title ?? '')
  const debouncedSearch = useDebounce(search, 500)
  const [results, setResults] = useState<RawgGame[]>([])
  const [searching, setSearching] = useState(false)
  const [selectedGame, setSelectedGame] = useState<RawgGame | null>(
    game ? {
      id: game.rawgId!,
      name: game.title,
      background_image: game.coverUrl,
      description_raw: game.description
    } : null
  )

  useEffect(() => {
    if (isEditing) return
    if (!debouncedSearch || debouncedSearch.length < 2 || selectedGame?.name === debouncedSearch) {
      setResults([])
      return
    }

    const fetchGames = async () => {
      setSearching(true)
      const data = await searchGames(debouncedSearch)
      setResults(data)
      setSearching(false)
    }
    
    fetchGames()
  }, [debouncedSearch, selectedGame, isEditing])

  async function handleSelect(g: RawgGame) {
    setSearch(g.name)
    setResults([])
    setSearching(true)
    const details = await getGameDetails(g.id)
    setSelectedGame(details || g)
    setSearching(false)
  }

  function togglePlatform(id: string) {
    const next = new Set(selectedPlatforms)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelectedPlatforms(next)
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!selectedGame) {
      setFieldErrors({ rawgId: 'Будь ласка, оберіть гру зі списку' })
      return
    }

    const formData = new FormData()
    formData.append('rawgId', selectedGame.id.toString())
    formData.append('title', selectedGame.name)
    if (selectedGame.background_image) formData.append('coverUrl', selectedGame.background_image)
    if (selectedGame.description_raw) formData.append('description', selectedGame.description_raw)

    selectedPlatforms.forEach(id => formData.append('platforms', id))

    setPending(true)
    setFieldErrors({})

    let result
    if (isEditing) {
      result = await updateGame(game._id, formData)
    } else {
      result = await addGame(formData)
    }

    setPending(false)

    if (!result.success && result.fieldErrors) {
      setFieldErrors(result.fieldErrors)
      return
    }

    onClose()
  }

  async function handleDelete() {
    if (!game) return
    setPending(true)
    await deleteGame(game._id)
    onClose()
  }

  return (
    <>
      <Modal
        title={isEditing ? 'Редагувати Гру' : 'Додати Гру'}
        onClose={onClose}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">

          {/* Left Column: Search & Platforms */}
          <div className="flex flex-col gap-6">
            {!isEditing ? (
              <div className="relative">
                <FormField label="Пошук гри (RAWG)" error={fieldErrors.rawgId}>
                  <div className="relative">
                    <input
                      type="text"
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                      placeholder="Введіть назву гри..."
                      className="w-full rounded-xl bg-zinc-800 border border-zinc-700 px-4 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition"
                    />
                    {searching && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <div className="w-4 h-4 border-2 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
                      </div>
                    )}
                  </div>
                </FormField>

                {results.length > 0 && (
                  <div className="absolute z-10 w-full mt-2 bg-zinc-800 border border-zinc-700 rounded-xl shadow-2xl overflow-hidden max-h-60 overflow-y-auto">
                    {results.map(r => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => handleSelect(r)}
                        className="w-full flex items-center gap-3 p-3 hover:bg-zinc-700 transition text-left"
                      >
                        {r.background_image ? (
                          <Image
                            src={r.background_image}
                            alt=""
                            width={40}
                            height={40}
                            className="w-10 h-10 rounded object-cover shrink-0"
                            unoptimized
                          />
                        ) : (
                          <div className="w-10 h-10 rounded bg-zinc-900 flex items-center justify-center shrink-0">🎮</div>
                        )}
                        <span className="text-sm font-medium text-white truncate">{r.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-violet-600/10 border border-violet-600/20 text-violet-400 font-medium">
                {game.title}
              </div>
            )}

            <FormField label="Платформи *" error={fieldErrors.platforms}>
              <div className="grid grid-cols-2 gap-2 mt-1">
                {platforms.map(p => {
                  const isSelected = selectedPlatforms.has(p._id)
                  return (
                    <button
                      key={p._id}
                      type="button"
                      onClick={() => togglePlatform(p._id)}
                      className={`flex items-center gap-2 p-2 rounded-xl border text-sm transition-all ${isSelected
                        ? 'border-violet-600 bg-violet-600/10 text-white shadow-sm shadow-violet-500/10'
                        : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:bg-zinc-800'
                        }`}
                    >
                      <PlatformIcon icon={p.icon} />
                      {p.name}
                    </button>
                  )
                })}
              </div>
            </FormField>
          </div>

          {/* Right Column: Preview */}
          <div className="flex flex-col gap-4">
            {selectedGame ? (
              <div className="flex flex-col gap-4 p-4 rounded-2xl bg-zinc-800/50 border border-zinc-700/50 animate-in fade-in slide-in-from-right-4 duration-300">
                {selectedGame.background_image && (
                  <div className="relative aspect-video rounded-xl overflow-hidden bg-zinc-900">
                    <Image
                      src={selectedGame.background_image}
                      alt={selectedGame.name}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                )}
                <h3 className="text-xl font-bold text-white leading-tight">{selectedGame.name}</h3>
                <div className="text-sm text-zinc-400 line-clamp-6 leading-relaxed">
                  {selectedGame.description_raw || 'Завантаження опису...'}
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 rounded-2xl border border-zinc-800 border-dashed text-zinc-500">
                <div className="text-4xl mb-4">👾</div>
                <p>Оберіть гру, щоб побачити деталі</p>
              </div>
            )}
          </div>

          <div className="md:col-span-2 flex gap-2 justify-end mt-4 pt-4 border-t border-zinc-800">
            {isEditing && (
              <Button
                variant="danger"
                type="button"
                onClick={() => setShowConfirmDelete(true)}
                disabled={pending}
                className="mr-auto"
              >
                Видалити
              </Button>
            )}
            <Button variant="secondary" type="button" onClick={onClose} disabled={pending}>
              Скасувати
            </Button>
            <Button variant="primary" type="submit" loading={pending} disabled={!selectedGame}>
              Зберегти
            </Button>
          </div>
        </form>
      </Modal>

      {showConfirmDelete && (
        <ConfirmModal
          message={`Ви дійсно хочете видалити "${game?.title}" з бібліотеки?`}
          onConfirm={handleDelete}
          onClose={() => setShowConfirmDelete(false)}
        />
      )}
    </>
  )
}
