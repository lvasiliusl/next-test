import { auth } from '@/lib/auth'
import { connectDB } from '@/lib/mongoose'
import Game from '@/models/Game'
import Platform from '@/models/Platform'
import MasterGame from '@/models/MasterGame'
import LibraryClient from './components/LibraryClient'
import { redirect } from 'next/navigation'

export const metadata = {
  title: 'My Library | MyPlayFolio',
}

export default async function LibraryPage() {
  const session = await auth()
  if (!session?.user?.id) {
    redirect('/login')
  }

  await connectDB()

  // Fetch all platforms (needed for filters and adding/editing games)
  const dbPlatforms = await Platform.find().sort({ name: 1 }).lean()
  const platforms = dbPlatforms.map(p => ({
    _id: p._id.toString(),
    name: p.name,
    icon: p.icon,
  }))

  // Fetch games belonging to the logged-in user, and populate masterGame and platform details
  const dbGames = await Game.find({ user: session.user.id })
    .populate({ path: 'masterGame', model: MasterGame })
    .populate('platforms')
    .sort({ createdAt: -1 })
    .lean()

  const games = dbGames.map((g: any) => ({
    _id: g._id.toString(),
    title: g.masterGame.title,
    coverUrl: g.masterGame.coverUrl,
    description: g.masterGame.description,
    rawgId: g.masterGame.rawgId,
    platforms: g.platforms.map((p: any) => ({
      _id: p._id.toString(),
      name: p.name,
      icon: p.icon,
    })),
  }))

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <LibraryClient games={games} platforms={platforms} />
    </div>
  )
}
