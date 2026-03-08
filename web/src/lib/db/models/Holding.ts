import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IHolding extends Document {
  _id: mongoose.Types.ObjectId
  portfolioId: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  ticker: string
  shares: number
  averageCostBasis?: number
  notes?: string
  addedAt: Date
  updatedAt: Date
}

const HoldingSchema = new Schema<IHolding>(
  {
    portfolioId: {
      type: Schema.Types.ObjectId,
      ref: 'Portfolio',
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    ticker: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      maxlength: 10,
    },
    shares: {
      type: Number,
      required: true,
      min: 0.0001,
    },
    averageCostBasis: {
      type: Number,
      min: 0,
    },
    notes: {
      type: String,
      maxlength: 500,
    },
  },
  {
    timestamps: { createdAt: 'addedAt', updatedAt: 'updatedAt' },
  }
)

HoldingSchema.index({ portfolioId: 1, ticker: 1 }, { unique: true })

export const Holding: Model<IHolding> =
  (() => { try { return mongoose.model<IHolding>("Holding") } catch { return mongoose.model<IHolding>("Holding", HoldingSchema) } })()
