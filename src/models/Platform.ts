import mongoose, { Model, Schema } from 'mongoose'
import { randomUUID } from 'crypto'

export interface IPlatform {
  _id: string
  name: string
  icon: string
  createdAt: Date
  updatedAt: Date
}

const PlatformSchema = new Schema<IPlatform>(
  {
    _id: {
      type: String,
      default: () => randomUUID(),
    },
    name: { type: String, required: true, unique: true, trim: true },
    icon: { type: String, required: true, trim: true },
  },
  { timestamps: true }
)

const Platform: Model<IPlatform> =
  (mongoose.models.Platform as Model<IPlatform>) ||
  mongoose.model<IPlatform>('Platform', PlatformSchema)

export default Platform