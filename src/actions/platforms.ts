'use server'

import { revalidatePath } from 'next/cache'
import { auth } from '@/lib/auth'
import { connectDB } from '@/lib/mongoose'
import Platform from '@/models/Platform'
import { validatePlatform, PlatformValidationErrors } from '@/lib/validation'
import { ALLOWED_MIME_TYPES, ICON_MAX_SIZE } from '@/lib/iconConfig'

export interface PlatformActionResult {
  success: boolean
  fieldErrors?: PlatformValidationErrors
}

async function resolveIcon(raw: FormDataEntryValue | null): Promise<string | null> {
  // File upload
  if (raw instanceof File && raw.size > 0) {
    if (!ALLOWED_MIME_TYPES.includes(raw.type))
      return null
    if (raw.size > ICON_MAX_SIZE)
      return null
    const buffer = await raw.arrayBuffer()
    const base64 = Buffer.from(buffer).toString('base64')
    return `data:${raw.type};base64,${base64}`
  }

  if (typeof raw !== 'string') return null

  const value = raw.trim()

  // Emoji — просто рядок без http
  if (!value.startsWith('http')) return value

  // URL — завантажуємо і конвертуємо в base64
  const res = await fetch(value)
  if (!res.ok) return null

  const contentType = res.headers.get('content-type') ?? ''
  if (!ALLOWED_MIME_TYPES.some((t) => contentType.includes(t))) return null

  const buffer = await res.arrayBuffer()
  if (buffer.byteLength > ICON_MAX_SIZE) return null

  const base64 = Buffer.from(buffer).toString('base64')
  return `data:${contentType.split(';')[0]};base64,${base64}`
}

export async function createPlatform(formData: FormData): Promise<PlatformActionResult> {
  try {
    const session = await auth()
    if (session?.user?.role !== 'admin') return { success: false, fieldErrors: { name: 'Unauthorized' } }

    const raw = {
      name: formData.get('name'),
      icon: formData.get('icon'),
    }

    const errors = validatePlatform({ name: raw.name, icon: typeof raw.icon === 'string' ? raw.icon : (raw.icon as File)?.name })
    if (errors) return { success: false, fieldErrors: errors }

    const icon = await resolveIcon(raw.icon)
    if (!icon) return { success: false, fieldErrors: { icon: 'Invalid icon — use emoji, valid URL or upload a file (png, jpg, webp, svg, max 512KB)' } }

    await connectDB()

    const existing = await Platform.findOne({ name: (raw.name as string).trim() })
    if (existing) return { success: false, fieldErrors: { name: 'Platform already exists' } }

    await new Platform({ name: (raw.name as string).trim(), icon }).save()
    revalidatePath('/dashboard/platforms')

    return { success: true }
  } catch (error) {
    console.error('Create Platform Error:', error)
    return { success: false, fieldErrors: { name: 'Internal Server Error' } }
  }
}

export async function updatePlatform(id: string, formData: FormData): Promise<PlatformActionResult> {
  try {
    const session = await auth()
    if (session?.user?.role !== 'admin') return { success: false, fieldErrors: { name: 'Unauthorized' } }

    const raw = {
      name: formData.get('name'),
      icon: formData.get('icon'),
    }

    const errors = validatePlatform({ name: raw.name, icon: typeof raw.icon === 'string' ? raw.icon : (raw.icon as File)?.name })
    if (errors) return { success: false, fieldErrors: errors }

    const icon = await resolveIcon(raw.icon)
    if (!icon) return { success: false, fieldErrors: { icon: 'Invalid icon — use emoji, valid URL or upload a file (png, jpg, webp, svg, max 512KB)' } }

    await connectDB()

    const existing = await Platform.findOne({ name: (raw.name as string).trim(), _id: { $ne: id } })
    if (existing) return { success: false, fieldErrors: { name: 'Platform already exists' } }

    await Platform.findByIdAndUpdate(id, { name: (raw.name as string).trim(), icon })
    revalidatePath('/dashboard/platforms')

    return { success: true }
  } catch (error) {
    console.error('Update Platform Error:', error)
    return { success: false, fieldErrors: { name: 'Internal Server Error' } }
  }
}

export async function deletePlatform(id: string): Promise<void> {
  try {
    const session = await auth()
    if (session?.user?.role !== 'admin') return

    await connectDB()
    await Platform.findByIdAndDelete(id)
    revalidatePath('/dashboard/platforms')
  } catch (error) {
    console.error('Delete Platform Error:', error)
  }
}