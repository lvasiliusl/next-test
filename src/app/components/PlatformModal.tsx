'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { createPlatform, updatePlatform, PlatformActionResult } from '@/actions/platforms'
import { IPlatform } from '@/models/Platform'
import { ALLOWED_MIME_TYPES, ICON_MAX_SIZE } from '@/lib/iconConfig'
import Modal from '@/app/components/ui/Modal'
import Button from '@/app/components/ui/Button'
import FormField from '@/app/components/ui/FormField'

interface Props {
  platform?: IPlatform
  onClose: () => void
}

function isEmoji(str: string): boolean {
  return str.trim().length > 0 && !str.startsWith('http') && !str.startsWith('data:')
}

function isUrl(str: string): boolean {
  return str.startsWith('http://') || str.startsWith('https://')
}

export default function PlatformModal({ platform, onClose }: Props) {
  const formRef = useRef<HTMLFormElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const isEditing = !!platform

  const [fieldErrors, setFieldErrors] = useState<{ name?: string; icon?: string }>({})
  const [pending, setPending] = useState(false)
  const [iconInput, setIconInput] = useState(
    platform?.icon && !platform.icon.startsWith('data:') ? platform.icon : ''
  )
  const [preview, setPreview] = useState<string>(platform?.icon ?? '')
  const [fileName, setFileName] = useState<string>('')

  const inputCls =
    'rounded-lg bg-zinc-800 border border-zinc-700 px-4 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500 transition text-sm'

  function handleIconInputChange(value: string) {
    setIconInput(value)
    setFileName('')
    if (fileInputRef.current) fileInputRef.current.value = ''

    if (isEmoji(value) || isUrl(value)) {
      setPreview(value)
    } else {
      setPreview('')
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      setFieldErrors((prev) => ({ ...prev, icon: 'Only png, jpg, webp, svg allowed' }))
      return
    }
    if (file.size > ICON_MAX_SIZE) {
      setFieldErrors((prev) => ({ ...prev, icon: 'File too large (max 512KB)' }))
      return
    }

    setFieldErrors((prev) => ({ ...prev, icon: undefined }))
    setIconInput('')
    setFileName(file.name)

    const reader = new FileReader()
    reader.onload = (ev) => setPreview(ev.target?.result as string)
    reader.readAsDataURL(file)
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const file = fileInputRef.current?.files?.[0]
    if (!file || file.size === 0) {
      formData.set('icon', iconInput)
    }

    setPending(true)
    setFieldErrors({})

    let result: PlatformActionResult
    if (isEditing) {
      result = await updatePlatform(platform._id, formData)
    } else {
      result = await createPlatform(formData)
    }

    setPending(false)

    if (!result.success) {
      setFieldErrors(result.fieldErrors ?? {})
      return
    }

    onClose()
  }

  return (
    <Modal title={isEditing ? 'Edit Platform' : 'Create Platform'} onClose={onClose}>
      <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-3">

        <FormField label="Name *" error={fieldErrors.name}>
          <input
            name="name"
            type="text"
            defaultValue={platform?.name ?? ''}
            placeholder="e.g. Steam"
            className={inputCls}
          />
        </FormField>

        <FormField label="Icon *" error={fieldErrors.icon}>
          {/* Preview */}
          <div className="flex items-center gap-3 mb-1">
            <div className="w-12 h-12 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center shrink-0 overflow-hidden">
              {preview ? (
                isEmoji(preview) ? (
                  <span className="text-2xl">{preview}</span>
                ) : (
                  <Image
                    src={preview}
                    alt="icon preview"
                    width={48}
                    height={48}
                    className="object-contain w-full h-full"
                    unoptimized
                  />
                )
              ) : (
                <span className="text-zinc-600 text-xs">No icon</span>
              )}
            </div>
            <div className="flex flex-col gap-1 flex-1 min-w-0">
              <p className="text-xs text-zinc-500">
                {fileName ? `📎 ${fileName}` : 'No file selected'}
              </p>
              <Button
                type="button"
                variant="secondary"
                className="px-3 py-1 text-xs text-left"
                onClick={() => fileInputRef.current?.click()}
              >
                Upload file
              </Button>
            </div>
          </div>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            name="icon"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            className="hidden"
            onChange={handleFileChange}
          />

          {/* Text input для emoji / URL */}
          <input
            type="text"
            value={iconInput}
            onChange={(e) => handleIconInputChange(e.target.value)}
            placeholder="or paste emoji 🎮 / image URL"
            className={inputCls}
          />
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