import mongoose, { Model, Schema } from 'mongoose'
import { randomUUID } from 'crypto'
import { IPlatform } from '@/models/Platform'
import MasterGame, { IMasterGame } from '@/models/MasterGame'

export interface IGame {
  _id: string
  user: string
  masterGame: string | IMasterGame
  platforms: string[] | IPlatform[]
  createdAt: Date
  updatedAt: Date
}

const GameSchema = new Schema<IGame>(
  {
    _id: {
      type: String,
      default: () => randomUUID(),
    },
    user: { type: String, ref: 'User', required: true, index: true },
    masterGame: { type: String, ref: 'MasterGame', required: true, index: true },
    platforms: [{ type: String, ref: 'Platform' }],
  },
  { timestamps: true }
)

const Game: Model<IGame> =
  (mongoose.models.Game as Model<IGame>) ||
  mongoose.model<IGame>('Game', GameSchema)

export default Game
