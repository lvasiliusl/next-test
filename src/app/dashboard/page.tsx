import { connectDB } from '@/lib/mongoose'
import User from '@/models/User'
import Platform from '@/models/Platform'

export default async function DashboardPage() {
  await connectDB()

  const [userCount, platformCount] = await Promise.all([
    User.countDocuments(),
    Platform.countDocuments(),
  ])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold">Overview</h1>
        <p className="text-zinc-400 mt-1">Welcome to your dashboard</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 px-6 py-5">
          <p className="text-zinc-400 text-sm">Total Users</p>
          <p className="text-3xl font-bold mt-1">{userCount}</p>
        </div>
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 px-6 py-5">
          <p className="text-zinc-400 text-sm">Platforms</p>
          <p className="text-3xl font-bold mt-1">{platformCount}</p>
        </div>
      </div>
    </div>
  )
}
