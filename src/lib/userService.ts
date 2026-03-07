import { connectDB } from '@/lib/mongoose'
import User from '@/models/User'
import { ROLES, UserRole } from '@/lib/roles'

export interface CreateUserData {
  username: string
  firstName: string
  lastName: string
  password: string
  role?: UserRole
}

export class UsernameConflictError extends Error {
  constructor() {
    super('Username already taken')
    this.name = 'UsernameConflictError'
  }
}

export async function createUserInDb(data: CreateUserData): Promise<void> {
  await connectDB()

  const existing = await User.findOne({ username: data.username })
  if (existing) throw new UsernameConflictError()

  const user = new User({
    username: data.username,
    firstName: data.firstName,
    lastName: data.lastName,
    password: data.password,
    role: data.role ?? ROLES.USER,
  })
  await user.save()
}
