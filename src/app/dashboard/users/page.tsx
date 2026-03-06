import { connectDB } from '@/lib/mongoose'
import User, { IUser } from '@/models/User'
import UserList from '@/app/components/UserList'

export default async function UsersPage() {
  await connectDB()
  const raw = await User.find().lean<IUser[]>()
  const users: IUser[] = JSON.parse(JSON.stringify(raw))

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold">Users</h1>
        <p className="text-zinc-400 mt-1">Total: {users.length}</p>
      </div>
      <UserList users={users} />
    </div>
  )
}