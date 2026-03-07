'use client'

import { useState } from 'react'
import Image from 'next/image'
import { deletePlatform } from '@/actions/platforms'
import { IPlatform } from '@/models/Platform'
import PlatformModal from '@/app/components/PlatformModal'
import ConfirmModal from '@/app/components/ConfirmModal'

interface Props {
  platforms: IPlatform[]
}

function PlatformIcon({ icon }: { icon: string }) {
  const isImage = icon.startsWith('data:') || icon.startsWith('http')

  if (isImage) {
    return (
      <div className="w-full h-full rounded bg-white p-1 flex items-center justify-center">
        <Image
          src={icon}
          alt="platform icon"
          width={28}
          height={28}
          className="object-contain w-full h-full"
          unoptimized
        />
      </div>
    )
  }

  return <span className="text-xl">{icon}</span>
}

export default function PlatformList({ platforms }: Props) {
  const [search, setSearch] = useState('')
  const [modalPlatform, setModalPlatform] = useState<IPlatform | undefined>(undefined)
  const [modalOpen, setModalOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<IPlatform | null>(null)

  const filtered = platforms.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  )

  function openCreate() {
    setModalPlatform(undefined)
    setModalOpen(true)
  }

  function openEdit(platform: IPlatform) {
    setModalPlatform(platform)
    setModalOpen(true)
  }

  function closeModal() {
    setModalOpen(false)
    setModalPlatform(undefined)
  }

  async function handleDelete() {
    if (!deleteTarget) return
    await deletePlatform(deleteTarget._id)
    setDeleteTarget(null)
  }

  return (
    <>
      {modalOpen && (
        <PlatformModal platform={modalPlatform} onClose={closeModal} />
      )}

      {deleteTarget && (
        <ConfirmModal
          message={`Delete platform "${deleteTarget.name}"? This action cannot be undone.`}
          onConfirm={handleDelete}
          onClose={() => setDeleteTarget(null)}
        />
      )}

      <div className="flex gap-3 items-center">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name..."
          className="flex-1 rounded-lg bg-zinc-800 border border-zinc-700 px-4 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500 transition text-sm"
        />
        <button
          onClick={openCreate}
          className="shrink-0 rounded-lg bg-blue-600 hover:bg-blue-500 transition px-4 py-2 text-white font-medium text-sm"
        >
          + Create Platform
        </button>
      </div>

      {filtered.length === 0 ? (
        <p className="text-zinc-500 text-center py-12">
          {search ? `No platforms matching "${search}"` : 'No platforms yet.'}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {filtered.map((p) => (
            <li
              key={p._id}
              className="flex items-center gap-3 rounded-lg bg-zinc-900 border border-zinc-800 px-4 py-3"
            >
              <div className="w-9 h-9 flex items-center justify-center shrink-0 overflow-hidden">
                <PlatformIcon icon={p.icon} />
              </div>

              <div className="flex-1 min-w-0">
                <span className="text-zinc-100 text-sm font-medium">{p.name}</span>
              </div>

              <button
                onClick={() => openEdit(p)}
                className="text-sm text-zinc-400 hover:text-white border border-zinc-700 hover:border-zinc-500 rounded-lg px-3 py-1 transition"
              >
                Edit
              </button>

              <button
                onClick={() => setDeleteTarget(p)}
                className="text-sm text-red-400 hover:text-red-300 border border-red-900 hover:border-red-700 rounded-lg px-3 py-1 transition"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}