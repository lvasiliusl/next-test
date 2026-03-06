'use client'

import { useState } from 'react'
import { deleteUser } from '@/actions/users'
import { IUser } from '@/models/User'
import UserModal from '@/app/components/UserModal'
import ConfirmModal from '@/app/components/ConfirmModal'
import CreatedUserModal from '@/app/components/CreatedUserModal'

interface Props {
  users: IUser[]
}

interface CreatedUser {
  username: string
  password: string
}

export default function UserList({ users }: Props) {
  const [search, setSearch] = useState('')
  const [modalUser, setModalUser] = useState<IUser | undefined>(undefined)
  const [modalOpen, setModalOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<IUser | null>(null)
  const [createdUser, setCreatedUser] = useState<CreatedUser | null>(null)

  const filtered = users.filter(
    (u) =>
      u.username.toLowerCase().includes(search.toLowerCase()) ||
      u.firstName.toLowerCase().includes(search.toLowerCase()) ||
      u.lastName.toLowerCase().includes(search.toLowerCase())
  )

  function openCreate() {
    setModalUser(undefined)
    setModalOpen(true)
  }

  function openEdit(user: IUser) {
    setModalUser(user)
    setModalOpen(true)
  }

  function closeModal() {
    setModalOpen(false)
    setModalUser(undefined)
  }

  function handleCreated(username: string, password: string) {
    setCreatedUser({ username, password })
  }

  async function handleDelete() {
    if (!deleteTarget) return
    await deleteUser(deleteTarget._id)
    setDeleteTarget(null)
  }

  return (
    <>
      {modalOpen && (
        <UserModal user={modalUser} onClose={closeModal} onCreated={handleCreated} />
      )}

      {deleteTarget && (
        <ConfirmModal
          message={`Delete user "${deleteTarget.username}"? This action cannot be undone.`}
          onConfirm={handleDelete}
          onClose={() => setDeleteTarget(null)}
        />
      )}

      {createdUser && (
        <CreatedUserModal
          username={createdUser.username}
          password={createdUser.password}
          onClose={() => setCreatedUser(null)}
        />
      )}

      <div className="flex gap-3 items-center">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by username, first or last name..."
          className="flex-1 rounded-lg bg-zinc-800 border border-zinc-700 px-4 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500 transition text-sm"
        />
        <button
          onClick={openCreate}
          className="shrink-0 rounded-lg bg-blue-600 hover:bg-blue-500 transition px-4 py-2 text-white font-medium text-sm"
        >
          + Create User
        </button>
      </div>

      {filtered.length === 0 ? (
        <p className="text-zinc-500 text-center py-12">
          {search ? `No users matching "${search}"` : 'No users yet.'}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {filtered.map((u) => (
            <li
              key={u._id}
              className="flex items-center gap-3 rounded-lg bg-zinc-900 border border-zinc-800 px-4 py-3"
            >
              <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-sm font-bold shrink-0">
                {u.firstName.charAt(0).toUpperCase()}
              </div>

              <div className="flex flex-col flex-1 min-w-0">
                <span className="text-zinc-100 text-sm font-medium">
                  {u.firstName} {u.lastName}
                </span>
                <span className="text-zinc-500 text-xs">@{u.username}</span>
              </div>

              <button
                onClick={() => openEdit(u)}
                className="text-sm text-zinc-400 hover:text-white border border-zinc-700 hover:border-zinc-500 rounded-lg px-3 py-1 transition"
              >
                Edit
              </button>

              <button
                onClick={() => setDeleteTarget(u)}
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