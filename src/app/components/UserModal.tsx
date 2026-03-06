'use client'

import { useRef, useState } from 'react'
import { ValidationErrors } from '@/lib/validation'
import { createUser, updateUser, ActionResult } from '@/actions/users'
import { IUser } from '@/models/User'

interface Props {
  user?: IUser
  onClose: () => void
  onCreated?: (username: string, password: string) => void
}

function generatePassword(length = 12): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%'
  return Array.from(
    { length },
    () => chars[Math.floor(Math.random() * chars.length)]
  ).join('')
}

export default function UserModal({ user, onClose, onCreated }: Props) {
  const formRef = useRef<HTMLFormElement>(null)
  const isEditing = !!user

  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({})
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)

  async function handleSubmit(formData: FormData) {
    setPending(true)
    setFieldErrors({})

    let result: ActionResult
    if (isEditing) {
      result = await updateUser(user._id, formData)
    } else {
      result = await createUser(formData)
    }

    setPending(false)

    if (!result.success) {
      setFieldErrors(result.fieldErrors ?? {})
      return
    }

    if (result.data) {
      onCreated?.(result.data.username, result.data.password)
    }

    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 w-full max-w-sm flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-semibold text-white">
          {isEditing ? 'Edit User' : 'Create User'}
        </h2>

        <form ref={formRef} action={handleSubmit} className="flex flex-col gap-3">

          <div className="flex flex-col gap-1">
            <label className="text-sm text-zinc-400">Username *</label>
            <input
              name="username"
              type="text"
              defaultValue={user?.username ?? ''}
              placeholder="e.g. john_doe"
              className="rounded-lg bg-zinc-800 border border-zinc-700 px-4 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500 transition text-sm"
            />
            {fieldErrors.username && (
              <p className="text-red-400 text-xs">{fieldErrors.username}</p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm text-zinc-400">First Name *</label>
            <input
              name="firstName"
              type="text"
              defaultValue={user?.firstName ?? ''}
              placeholder="John"
              className="rounded-lg bg-zinc-800 border border-zinc-700 px-4 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500 transition text-sm"
            />
            {fieldErrors.firstName && (
              <p className="text-red-400 text-xs">{fieldErrors.firstName}</p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm text-zinc-400">Last Name *</label>
            <input
              name="lastName"
              type="text"
              defaultValue={user?.lastName ?? ''}
              placeholder="Doe"
              className="rounded-lg bg-zinc-800 border border-zinc-700 px-4 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500 transition text-sm"
            />
            {fieldErrors.lastName && (
              <p className="text-red-400 text-xs">{fieldErrors.lastName}</p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm text-zinc-400">Role</label>
            <select
              name="role"
              defaultValue={user?.role ?? 'user'}
              className="rounded-lg bg-zinc-800 border border-zinc-700 px-4 py-2 text-white focus:outline-none focus:border-blue-500 transition text-sm"
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm text-zinc-400">
              {isEditing ? 'New Password (leave blank to keep current)' : 'Password *'}
            </label>
            <div className="flex gap-2">
              <input
                name="password"
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isEditing ? 'Leave blank to keep' : 'Min 8 characters'}
                className="flex-1 rounded-lg bg-zinc-800 border border-zinc-700 px-4 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500 transition text-sm"
              />
              <button
                type="button"
                onClick={() => setPassword(generatePassword())}
                className="shrink-0 rounded-lg border border-zinc-700 hover:bg-zinc-800 transition px-3 py-2 text-zinc-300 text-xs"
              >
                Generate
              </button>
            </div>
            {fieldErrors.password && (
              <p className="text-red-400 text-xs">{fieldErrors.password}</p>
            )}
          </div>

          <div className="flex gap-2 justify-end pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-zinc-700 hover:bg-zinc-800 transition px-4 py-2 text-zinc-300 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={pending}
              className="rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 transition px-4 py-2 text-white font-medium text-sm"
            >
              {pending ? 'Saving...' : isEditing ? 'Save changes' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}