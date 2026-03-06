import { config } from 'dotenv'
import { resolve } from 'path'

config({ path: resolve(process.cwd(), '.env.local') })

import mongoose from 'mongoose'
import { randomUUID } from 'crypto'
import bcrypt from 'bcryptjs'

const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
  console.error('MONGODB_URI is not defined in .env.local')
  process.exit(1)
}

const UserSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    username: { type: String, required: true, unique: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    password: { type: String, required: true },
    role: { type: String, default: 'admin' },
  },
  { timestamps: true }
)

const User = mongoose.models.User || mongoose.model('User', UserSchema)

async function createAdmin() {
  const username = 'john_doe'
  const password = 'Qq123123123'
  const firstName = 'John'
  const lastName = 'Doe'

  await mongoose.connect(MONGODB_URI as string)

  const existing = await User.findOne({ username })
  if (existing) {
    console.error(`User "${username}" already exists`)
    await mongoose.disconnect()
    process.exit(1)
  }

  const hashed = await bcrypt.hash(password, 10)
  await User.create({ username, password: hashed, firstName, lastName, role: 'admin' })

  console.log(`Admin user "${username}" created successfully`)
  await mongoose.disconnect()
}

createAdmin().catch((err) => {
  console.error(err)
  process.exit(1)
})