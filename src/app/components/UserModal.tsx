'use client'

import { useRef, useState } from 'react'
import { ValidationErrors } from '@/lib/validation'
import { createUser, updateUser, ActionResult } from '@/actions/users'
import { IUser } from '@/models/User'
import Modal from '@/app/components/ui/Modal'
import Button from '@/app/components/ui/Button'
import FormField from '@/app/components/ui/FormField'

interface Props {
  user?: IUser
  onClose: () => void
  onCreated?: (username: string, password: string) => void
}

function generatePassword(length = 12): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  const lower = 'abcdefghjkmnpqrstuvwxyz'
  const digits = '23456789'
  const all = upper + lower + digits

  // Гарантуємо по одному символу кожного типу
  const required = [
    upper[Math.floor(Math.random() * upper.length)],
    lower[Math.floor(Math.random() * lower.length)],
    digits[Math.floor(Math.random() * digits.length)],
  ]

  const rest = Array.from(
    { length: length - required.length },
    () => all[Math.floor(Math.random() * all.length)]
  )

  // Перемішуємо щоб required символи не були завжди на початку
  return [...required, ...rest]
    .sort(() => Math.random() - 0.5)
    .join('')
}


export default function UserModal({ user, onClose, onCreated }: Props) {
  const formRef = useRef<HTMLFormElement>(null)
  const isEditing = !!user

  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({})
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)

  const inputCls =
    'rounded-lg bg-zinc-800 border border-zinc-700 px-4 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500 transition text-sm'

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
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
    <Modal title={isEditing ? 'Edit User' : 'Create User'} onClose={onClose}>
      <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-3">

        <FormField label="Username *" error={fieldErrors.username}>
          <input
            name="username"
            type="text"
            defaultValue={user?.username ?? ''}
            placeholder="e.g. john_doe"
            className={inputCls}
          />
        </FormField>

        <FormField label="First Name *" error={fieldErrors.firstName}>
          <input
            name="firstName"
            type="text"
            defaultValue={user?.firstName ?? ''}
            placeholder="John"
            className={inputCls}
          />
        </FormField>

        <FormField label="Last Name *" error={fieldErrors.lastName}>
          <input
            name="lastName"
            type="text"
            defaultValue={user?.lastName ?? ''}
            placeholder="Doe"
            className={inputCls}
          />
        </FormField>

        <FormField label="Role" error={fieldErrors.role}>
          <select
            name="role"
            defaultValue={user?.role ?? 'user'}
            className={inputCls}
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </FormField>

        <FormField
          label={isEditing ? 'New Password (leave blank to keep current)' : 'Password *'}
          error={fieldErrors.password}
        >
          <div className="flex gap-2">
            <input
              name="password"
              type="text"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isEditing ? 'Leave blank to keep' : 'Min 8 characters'}
              className={`flex-1 ${inputCls}`}
            />
            <Button
              type="button"
              variant="secondary"
              className="shrink-0 px-3 py-2 text-xs"
              onClick={() => setPassword(generatePassword())}
            >
              Generate
            </Button>
          </div>
        </FormField>

        <div className="flex gap-2 justify-end pt-1">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={pending} loadingText="Saving...">
            {isEditing ? 'Save changes' : 'Create'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}