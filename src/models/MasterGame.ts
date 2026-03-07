import mongoose, { Model, Schema } from 'mongoose'
import { randomUUID } from 'crypto'

export interface IMasterGame {
  _id: string
  rawgId: number
  title: string
  coverUrl?: string
  description?: string
  createdAt: Date
  updatedAt: Date
}

const MasterGameSchema = new Schema<IMasterGame>(
  {
    _id: {
      type: String,
      default: () => randomUUID(),
    },
    rawgId: { type: Number, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    coverUrl: { type: String, trim: true },
    description: { type: String, trim: true },
  },
  { timestamps: true }
)

const MasterGame: Model<IMasterGame> =
  (mongoose.models.MasterGame as Model<IMasterGame>) ||
  mongoose.model<IMasterGame>('MasterGame', MasterGameSchema)

export default MasterGame
