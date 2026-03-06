import mongoose, { Model, Schema } from 'mongoose'
import { randomUUID } from 'crypto'
import bcrypt from 'bcryptjs'

export type UserRole = 'admin' | 'user'

export interface IUser {
  _id: string
  username: string
  firstName: string
  lastName: string
  password: string
  role: UserRole
  createdAt: Date
  updatedAt: Date
}

const UserSchema = new Schema<IUser>(
  {
    _id: {
      type: String,
      default: () => randomUUID(),
    },
    username: { type: String, required: true, unique: true, trim: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['admin', 'user'], default: 'user' },
  },
  { timestamps: true }
)

UserSchema.pre('save', async function () {
  if (!this.isModified('password')) return
  this.password = await bcrypt.hash(this.password, 10)
})

UserSchema.pre('findOneAndUpdate', async function () {
  const update = this.getUpdate() as Partial<IUser> | null
  if (!update?.password) return
  update.password = await bcrypt.hash(update.password, 10)
})

const User: Model<IUser> =
  (mongoose.models.User as Model<IUser>) ||
  mongoose.model<IUser>('User', UserSchema)

export default User