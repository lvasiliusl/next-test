import { connectDB } from '@/lib/mongoose'
import Platform, { IPlatform } from '@/models/Platform'
import PlatformList from '@/app/components/PlatformList'

export default async function PlatformsPage() {
  await connectDB()
  const raw = await Platform.find().lean<IPlatform[]>()
  const platforms: IPlatform[] = JSON.parse(JSON.stringify(raw))

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold">Platforms</h1>
        <p className="text-zinc-400 mt-1">Total: {platforms.length}</p>
      </div>
      <PlatformList platforms={platforms} />
    </div>
  )
}