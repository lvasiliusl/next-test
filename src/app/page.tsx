import { auth } from '@/lib/auth'
import HomeClient from '@/app/components/HomeClient'
import { connectDB } from '@/lib/mongoose'
import Platform from '@/models/Platform'

export default async function RootPage() {
  const session = await auth()
  
  await connectDB()
  const dbPlatforms = await Platform.find().sort({ name: 1 }).lean()
  const platforms = dbPlatforms.map(p => ({
    name: p.name,
    icon: p.icon
  }))

  return <HomeClient session={session} platforms={platforms} />
}