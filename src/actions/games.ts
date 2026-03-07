'use server'

import { revalidatePath } from 'next/cache'
import { auth } from '@/lib/auth'
import { connectDB } from '@/lib/mongoose'
import Game from '@/models/Game'
import MasterGame from '@/models/MasterGame'

export interface GameActionResult {
  success: boolean
  fieldErrors?: { rawgId?: string; platforms?: string }
}

function validateGameData(raw: { rawgId: unknown; platforms: unknown }) {
  const errors: { rawgId?: string; platforms?: string } = {}

  if (!raw.rawgId || isNaN(Number(raw.rawgId))) {
    errors.rawgId = 'Game selection is required'
  }

  if (!Array.isArray(raw.platforms) || raw.platforms.length === 0) {
    errors.platforms = 'Select at least one platform'
  }

  return Object.keys(errors).length > 0 ? errors : null
}

export async function addGame(formData: FormData): Promise<GameActionResult> {
  try {
    const session = await auth()
    if (!session?.user?.id) return { success: false, fieldErrors: { rawgId: 'Unauthorized' } }

    const raw = {
      rawgId: formData.get('rawgId'),
      platforms: formData.getAll('platforms'),
      title: formData.get('title'),
      coverUrl: formData.get('coverUrl'),
      description: formData.get('description'),
    }

    const errors = validateGameData(raw)
    if (errors) return { success: false, fieldErrors: errors }

    await connectDB()

    let masterGame = await MasterGame.findOne({ rawgId: Number(raw.rawgId) })
    if (!masterGame) {
      masterGame = await new MasterGame({
        rawgId: Number(raw.rawgId),
        title: (raw.title as string).trim(),
        coverUrl: raw.coverUrl as string,
        description: raw.description as string,
      }).save()
    }

    // Check if user already has this game
    const existing = await Game.findOne({ user: session.user.id, masterGame: masterGame._id })
    if (existing) {
      existing.platforms = raw.platforms as string[]
      await existing.save()
    } else {
      await new Game({
        user: session.user.id,
        masterGame: masterGame._id,
        platforms: raw.platforms as string[],
      }).save()
    }

    revalidatePath('/library')
    return { success: true }
  } catch (error) {
    console.error('Add Game Error:', error)
    return { success: false, fieldErrors: { rawgId: 'Internal Server Error' } }
  }
}

export async function updateGame(id: string, formData: FormData): Promise<GameActionResult> {
  try {
    const session = await auth()
    if (!session?.user?.id) return { success: false, fieldErrors: { rawgId: 'Unauthorized' } }

    const raw = {
      rawgId: formData.get('rawgId'),
      platforms: formData.getAll('platforms'),
    }

    const errors = validateGameData(raw)
    if (errors) return { success: false, fieldErrors: errors }

    await connectDB()

    const game = await Game.findOne({ _id: id, user: session.user.id })
    if (!game) return { success: false, fieldErrors: { rawgId: 'Game not found' } }

    game.platforms = raw.platforms as string[]
    await game.save()

    revalidatePath('/library')
    return { success: true }
  } catch (error) {
    console.error('Update Game Error:', error)
    return { success: false, fieldErrors: { rawgId: 'Internal Server Error' } }
  }
}

export async function deleteGame(id: string): Promise<void> {
  try {
    const session = await auth()
    if (!session?.user?.id) return

    await connectDB()
    await Game.findOneAndDelete({ _id: id, user: session.user.id })
    revalidatePath('/library')
  } catch (error) {
    console.error('Delete Game Error:', error)
  }
}
